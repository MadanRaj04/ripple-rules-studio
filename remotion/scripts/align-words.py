"""Per-word timings for VO takes, so word anchors ("L2:phone") land on the real spoken word.

    python align-words.py <jobs.json> <out.json>

jobs.json: [{"key": "wake:0", "file": "<abs wav>", "text": "<script line>"}]
out.json:  {"wake:0": [{"w": "You", "t": 0.0}, ...]}   t = seconds from the start of the take

Runs faster-whisper (word timestamps) on each take, then maps the timings back onto the SCRIPT's
own words: whisper may write "1,670" or "doorframe" where the script says "one thousand six
hundred and seventy" or "door frame", and an anchor must still find its word. Script words that
whisper did not match get a time interpolated between their matched neighbours.
Model: RR_WHISPER_MODEL (a faster-whisper model dir or name), default the copy VoiceStudio caches.
Called by voice.mjs; runs on CPU so it never fights the TTS engine for the GPU.
"""
import difflib, glob, json, os, re, sys

from faster_whisper import WhisperModel

jobs = json.load(open(sys.argv[1], encoding="utf-8"))
model_path = os.environ.get("RR_WHISPER_MODEL") or next(
    iter(glob.glob(r"D:\voicestudio\models\models--deepdml--faster-whisper-large-v3-turbo-ct2\snapshots\*")), "large-v3-turbo"
)
asr = WhisperModel(model_path, device="cpu", compute_type="int8")


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


out = {}
for n, job in enumerate(jobs, 1):
    toks = job["text"].replace("*", "").split()
    a = [norm(t) for t in toks]

    def listen(prompt):
        segs, info = asr.transcribe(job["file"], language="en", word_timestamps=True, beam_size=5,
                                    vad_filter=False, initial_prompt=prompt)
        heard = [w for s in segs for w in (s.words or [])]
        sm = difflib.SequenceMatcher(a=a, b=[norm(w.word) for w in heard], autojunk=False)
        return heard, info.duration, sm, sum(blk.size for blk in sm.get_matching_blocks())

    # the script as a prompt usually helps; when it derails whisper, listen again without it
    heard, dur, sm, matched = listen(job["text"].replace("*", ""))
    if matched < 0.8 * len(toks):
        alt = listen(None)
        if alt[3] > matched:
            heard, dur, sm, matched = alt
    times = [None] * len(toks)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = float(heard[blk.b + k].start)
    # unmatched words: interpolate by character position between matched neighbours
    anchors = [(-1, 0.0)] + [(i, t) for i, t in enumerate(times) if t is not None] + [(len(toks), max(0.0, dur - 0.15))]
    pos = [0]
    for t in toks:
        pos.append(pos[-1] + len(t) + 1)
    for (i0, t0), (i1, t1) in zip(anchors, anchors[1:]):
        p0 = pos[i0] if i0 >= 0 else 0
        p1 = pos[i1] if i1 < len(toks) else pos[-1]
        for i in range(i0 + 1, i1):
            times[i] = t0 + (t1 - t0) * (pos[i] - p0) / max(1, p1 - p0)
    # keep monotonic
    for i in range(1, len(times)):
        times[i] = max(times[i], times[i - 1])
    out[job["key"]] = [{"w": t, "t": round(x, 3)} for t, x in zip(toks, times)]
    heard_text = " ".join(w.word.strip() for w in heard)
    warn = f"  WARNING: take may be garbled, heard \"{heard_text}\": re-roll it with voice.seeds" if matched < 0.7 * len(toks) else ""
    print(f"[{n}/{len(jobs)}] {job['key']}  {matched}/{len(toks)} words matched{warn}", flush=True)

json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), indent=1)
