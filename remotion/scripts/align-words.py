"""Per-word timings for VO takes, so word anchors ("L2:phone") and the caption highlight land on the
real spoken word.

    python align-words.py <jobs.json> <out.json>
    python align-words.py --snap <manifest.json>     re-snap the words already in a VO manifest (in place)

jobs.json: [{"key": "wake:0", "file": "<abs wav>", "text": "<script line>"}]
out.json:  {"wake:0": [{"w": "You", "t": 0.0}, ...]}   t = seconds from the start of the take

Engine (RR_ALIGN_ENGINE):
  wav2vec2 (default)  forced alignment: torchaudio's WAV2VEC2_ASR_BASE_960H (English CTC, ~360 MB,
                      downloaded once into the torch hub cache) lines the script's own letters up with
                      the audio. Word starts within ~20-30 ms; the whole of EP02 aligns in ~30 s on CPU.
                      Its own greedy transcript is compared with the script to flag garbled takes.
  whisper             faster-whisper word timestamps mapped back onto the script's words (looser:
                      starts after a pause come out 0.3-0.5 s early). Used if torchaudio is missing.
                      Model: RR_WHISPER_MODEL, default the copy VoiceStudio caches.
Either way each start is then checked against the take's own audio (`snap`): a word right after a
pause starts where the sound starts.
Called by voice.mjs; runs on CPU so it never fights the TTS engine for the GPU.
"""
import difflib, glob, json, os, re, sys

import numpy as np
import soundfile as sf


def load(file):
    wav, sr = sf.read(file, dtype="float32")
    return (wav.mean(1) if wav.ndim > 1 else wav), sr


def speech_mask(wav, sr, hop=0.01):
    """10 ms frames, True where there is sound (relative to the take's own level)."""
    win = int(sr * hop)
    fr = wav[: len(wav) // win * win].reshape(-1, win)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    return db > max(-45.0, float(np.percentile(db, 95)) - 38)


def snap(times, file, hop=0.01, back=0.25, min_sil=0.1):
    """A word that follows a pause starts where the sound starts:
    - a start inside a silence moves forward to where sound resumes;
    - a start a little way into a run of sound (<= `back` s) that follows a real pause (>= `min_sil` s),
      with the previous word before that pause, moves back to the run's onset.
    Idempotent."""
    wav, sr = load(file)
    sp = speech_mask(wav, sr, hop)
    n, out = len(sp), list(times)
    for i, t in enumerate(times):
        f = min(n - 1, int(round(t / hop)))
        nxt = times[i + 1] if i + 1 < len(times) else n * hop
        prv = out[i - 1] if i else -1.0
        if not sp[f]:
            g = f
            while g < n and not sp[g]:
                g += 1
            if g < n and g * hop < nxt + 0.25:
                out[i] = g * hop
            continue
        o = f
        while o > 0 and sp[o - 1]:
            o -= 1
        s = o
        while s > 0 and not sp[s - 1]:
            s -= 1
        if o > 0 and (f - o) * hop <= back and (o - s) * hop >= min_sil and prv < s * hop:
            out[i] = o * hop
    for i in range(1, len(out)):
        out[i] = max(out[i], out[i - 1])
    return out


def fill(times, toks, dur):
    """Script words with no time get one interpolated by character position between timed neighbours;
    then keep the starts in order."""
    anchors = [(-1, 0.0)] + [(i, t) for i, t in enumerate(times) if t is not None] + [(len(toks), max(0.0, dur - 0.15))]
    pos = [0]
    for t in toks:
        pos.append(pos[-1] + len(t) + 1)
    for (i0, t0), (i1, t1) in zip(anchors, anchors[1:]):
        p0 = pos[i0] if i0 >= 0 else 0
        p1 = pos[i1] if i1 < len(toks) else pos[-1]
        for i in range(i0 + 1, i1):
            times[i] = t0 + (t1 - t0) * (pos[i] - p0) / max(1, p1 - p0)
    for i in range(1, len(times)):
        times[i] = max(times[i], times[i - 1])
    return times


if sys.argv[1] == "--snap":
    mf_path = sys.argv[2]
    mf = json.load(open(mf_path, encoding="utf-8"))
    public = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(mf_path)))))
    moved = 0
    for key, l in mf["lines"].items():
        if not l.get("words"):
            continue
        new = snap([w["t"] for w in l["words"]], os.path.join(public, l["file"]))
        for w, t in zip(l["words"], new):
            moved += abs(t - w["t"]) > 0.005
            w["t"] = round(t, 3)
    json.dump(mf, open(mf_path, "w", encoding="utf-8", newline="\n"), indent=2)
    print(f"snapped {moved} word starts onto the sound in {mf_path}")
    sys.exit(0)


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


class Wav2Vec2:
    """Forced alignment of the script's letters to the take (CTC), plus a greedy transcript for checking."""

    def __init__(self):
        import torch, torchaudio
        from torchaudio.functional import forced_align

        torch.set_num_threads(max(1, (os.cpu_count() or 4) - 2))
        self.torch, self.ta, self.forced_align = torch, torchaudio, forced_align
        self.bundle = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
        self.model = self.bundle.get_model().eval()
        self.labels = self.bundle.get_labels()
        self.idx = {c: i for i, c in enumerate(self.labels)}

    def __call__(self, file, toks):
        torch = self.torch
        wav, sr = load(file)
        x = self.ta.functional.resample(torch.from_numpy(wav)[None], sr, self.bundle.sample_rate)
        with torch.inference_mode():
            em, _ = self.model(x)
            em = torch.log_softmax(em, -1)
        hop = x.shape[1] / em.shape[1] / self.bundle.sample_rate  # ~0.02 s per frame
        # script letters (hyphens and other marks split words), and which script word each one belongs to
        target, owner = [], []
        for ti, t in enumerate(toks):
            for part in re.sub(r"[^A-Z']", "|", t.upper()).split("|"):
                if not part:
                    continue
                if target:
                    target.append(self.idx["|"])
                    owner.append(None)
                for c in part:
                    target.append(self.idx[c])
                    owner.append(ti)
        starts = [None] * len(toks)
        if target:
            ali, _ = self.forced_align(em, torch.tensor([target], dtype=torch.int32), blank=0)
            ci, prev = -1, 0
            for f, lab in enumerate(ali[0].tolist()):
                if lab != 0 and lab != prev:  # a new letter is emitted
                    ci += 1
                    o = owner[ci] if ci < len(owner) else None
                    if o is not None and starts[o] is None:
                        starts[o] = f * hop
                prev = lab
        heard, prev = [], 0
        for c in em[0].argmax(-1).tolist():
            if c != prev and c != 0:
                heard.append(self.labels[c])
            prev = c
        heard = "".join(heard).replace("|", " ").strip()
        want = re.sub(r"[^A-Z']", "", " ".join(toks).upper())
        match = difflib.SequenceMatcher(a=want, b=heard.replace(" ", ""), autojunk=False).ratio()
        return starts, len(wav) / sr, match, heard.lower()


class Whisper:
    """faster-whisper word timestamps, mapped onto the script's words."""

    def __init__(self):
        from faster_whisper import WhisperModel

        path = os.environ.get("RR_WHISPER_MODEL") or next(
            iter(glob.glob(r"D:\voicestudio\models\models--deepdml--faster-whisper-large-v3-turbo-ct2\snapshots\*")), "large-v3-turbo"
        )
        self.asr = WhisperModel(path, device="cpu", compute_type="int8")

    def __call__(self, file, toks):
        a = [norm(t) for t in toks]

        def listen(prompt):
            segs, info = self.asr.transcribe(file, language="en", word_timestamps=True, beam_size=5, vad_filter=False, initial_prompt=prompt)
            heard = [w for s in segs for w in (s.words or [])]
            sm = difflib.SequenceMatcher(a=a, b=[norm(w.word) for w in heard], autojunk=False)
            return heard, info.duration, sm, sum(blk.size for blk in sm.get_matching_blocks())

        # the script as a prompt usually helps; when it derails whisper, listen again without it
        heard, dur, sm, matched = listen(" ".join(toks))
        if matched < 0.8 * len(toks):
            alt = listen(None)
            if alt[3] > matched:
                heard, dur, sm, matched = alt
        starts = [None] * len(toks)
        for blk in sm.get_matching_blocks():
            for k in range(blk.size):
                starts[blk.a + k] = float(heard[blk.b + k].start)
        return starts, dur, matched / max(1, len(toks)), " ".join(w.word.strip() for w in heard)


jobs = json.load(open(sys.argv[1], encoding="utf-8"))
engine = os.environ.get("RR_ALIGN_ENGINE", "wav2vec2")
if engine == "wav2vec2":
    try:
        aligner = Wav2Vec2()
    except Exception as e:  # torchaudio missing or the model can't be fetched
        print(f"wav2vec2 aligner unavailable ({e}); using whisper", flush=True)
        engine, aligner = "whisper", Whisper()
else:
    aligner = Whisper()

out = {}
for n, job in enumerate(jobs, 1):
    toks = job["text"].replace("*", "").split()
    try:
        starts, dur, match, heard = aligner(job["file"], toks)
    except Exception as e:  # e.g. a take too short for its text
        print(f"[{n}/{len(jobs)}] {job['key']}  alignment failed ({e}); spreading words evenly", flush=True)
        wav, sr = load(job["file"])
        starts, dur, match, heard = [None] * len(toks), len(wav) / sr, 1.0, ""
    times = snap(fill(starts, toks, dur), job["file"])
    out[job["key"]] = [{"w": t, "t": round(x, 3)} for t, x in zip(toks, times)]
    # one- to three-word lines are too short for the transcript check to mean much
    warn = f"  WARNING: take may be garbled, heard \"{heard}\": re-roll it with voice.seeds" if match < 0.7 and len(toks) >= 4 else ""
    print(f"[{n}/{len(jobs)}] {job['key']}  {engine}, transcript match {match:.0%}{warn}", flush=True)

json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), indent=1)
