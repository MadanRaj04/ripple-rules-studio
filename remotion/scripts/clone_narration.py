"""Accelerated VoxCPM2 voice cloning (nano-vllm-voxcpm: Triton + FlashAttention) for Ripple Rules.

Two ways to run it, both with the accelerated env's python (see HANDOFF.md, "Accelerated VoxCPM2"):

  Standalone, one long narration -> one file:
    python clone_narration.py --profile "What if 2" --script script.txt --out final_narration.wav
    python clone_narration.py --ref ref.wav --ref-text ref.txt --script script.txt --out final_narration.wav

  Design a new voice from a description (one request, so the sample is one consistent voice):
    python clone_narration.py --design "A friendly science explainer in his twenties, relaxed pace"         --script sample.txt --seed 21 --out voices/<name>/ref.flac      (then copy sample.txt to ref.txt)

  Pipeline, one take per line (what scripts/voice.mjs calls for provider "voxcpm"):
    python clone_narration.py --profile "What if 2" --jobs jobs.json
    jobs.json: [{"key": "wake:0", "text": "...", "out": "<abs .wav>", "seed": 7}]

The voice is cloned the way VoiceStudio does it: the reference clip is both the reference-audio
condition and a prompt continued from its transcript; guidance 2.0, 10 diffusion steps.
The channel's narrators are designed voices kept in remotion/voices/<name>/ (ref.flac, ref.txt,
voice.json with the description + seed that made them); --profile reads a VoiceStudio voice instead.
Cloning copies the reference's pace, so a voice designed to speak unhurriedly narrates unhurriedly. The script is split by paragraph, then sentence, so every request stays
short and the whole run fits in 8 GB of VRAM; requests run a few at a time (batched on the GPU).
Output is 48 kHz mono. Close VoiceStudio's engine first (one TTS model on an 8 GB GPU at a time).
"""
import argparse, asyncio, glob, hashlib, json, multiprocessing as mp, os, re, sqlite3, sys, time

# KV cache size, set instead of auto-sized: the auto budget counts warmup's peak against it and
# comes out negative on an 8 GB card. 32 blocks x 256 tokens = 2x what 4 requests of 1024 need
# (with exactly enough, a long take ran out of blocks and the worker crashed).
os.environ.setdefault("NANOVLLM_SERVERPOOL_NUM_KVCACHE_BLOCKS", "32")

import numpy as np
import soundfile as sf

VS_DATA = os.environ.get("RR_VOICESTUDIO_DATA", r"D:\voicestudio\data")
VS_MODELS = os.environ.get("RR_VOICESTUDIO_MODELS", r"D:\voicestudio\models")


def default_model():
    if os.environ.get("RR_VOXCPM_MODEL"):
        return os.environ["RR_VOXCPM_MODEL"]
    repo = os.path.join(VS_MODELS, "models--openbmb--VoxCPM2")
    ref = os.path.join(repo, "refs", "main")
    if os.path.exists(ref):
        snap = os.path.join(repo, "snapshots", open(ref).read().strip())
        if os.path.isdir(snap):
            return snap
    snaps = sorted(glob.glob(os.path.join(repo, "snapshots", "*")), key=os.path.getmtime)
    if snaps:
        return snaps[-1]
    return "openbmb/VoxCPM2"  # downloads via huggingface_hub


def profile_ref(name):
    db = sqlite3.connect(os.path.join(VS_DATA, "omnivoice.db"))
    row = db.execute("select ref_audio_path, ref_text from voice_profiles where id = ? or lower(name) = lower(?)",
                     (name, name)).fetchone()
    if not row or not row[0]:
        names = [r[0] for r in db.execute("select name from voice_profiles")]
        sys.exit(f'No VoiceStudio voice "{name}" with reference audio. Voices: {", ".join(names)}')
    path = row[0] if os.path.isabs(row[0]) else os.path.join(VS_DATA, "voices", row[0])
    return path, (row[1] or "").strip()


def _encode_ref_child(model_path, ref_path, out_path):
    """Encode a reference clip with the audio VAE alone (0.4 GB), in its own process.

    The engine's built-in encode runs the VAE next to the 5 GB model and its caches; on an 8 GB card
    a reference longer than ~11 s runs out of memory there. Same padding as the engine."""
    import librosa, torch
    from nanovllm_voxcpm.layers.audio_vae_v2 import AudioVAEV2
    from nanovllm_voxcpm.models.voxcpm2.config import AudioVAEV2Config
    cfg = json.load(open(os.path.join(model_path, "config.json")))
    vae = AudioVAEV2(config=AudioVAEV2Config(**cfg["audio_vae_config"]))
    vae.load_state_dict(torch.load(os.path.join(model_path, "audiovae.pth"), map_location="cpu")["state_dict"])
    vae = vae.float().eval().cuda()
    wav, _ = librosa.load(ref_path, sr=vae.sample_rate, mono=True)
    wav = torch.from_numpy(wav).unsqueeze(0)
    align = cfg["patch_size"] * vae.encoder_chunk_size
    if wav.size(1) % align:
        wav = torch.nn.functional.pad(wav, (align - wav.size(1) % align, 0))
    with torch.no_grad():
        lat = vae.encode(wav.cuda(), vae.sample_rate).permute(0, 2, 1).reshape(-1, cfg["feat_dim"]).float().cpu().numpy()
    np.save(out_path, lat)


def ref_latents(model_path, ref_path):
    """Reference latents as bytes, cached per (clip, model) so a run only encodes once."""
    h = hashlib.sha1(open(ref_path, "rb").read() + model_path.encode()).hexdigest()[:16]
    cache = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "ripple-rules", "voxcpm2-latents")
    os.makedirs(cache, exist_ok=True)
    out = os.path.join(cache, f"{h}.npy")
    if not os.path.exists(out):
        p = mp.get_context("spawn").Process(target=_encode_ref_child, args=(model_path, ref_path, out))
        p.start()
        p.join()
        if p.exitcode != 0 or not os.path.exists(out):
            sys.exit(f"encoding the reference clip failed ({ref_path})")
    return np.load(out).astype(np.float32).tobytes()


def trim(wav, sr, db=-45.0):
    """Cut leading/trailing silence (10 ms frames under db), keeping 30 ms of air on each side."""
    win = max(1, int(sr * 0.01))
    fr = wav[: len(wav) // win * win].reshape(-1, win)
    loud = np.where(20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9) > db)[0]
    if not len(loud):
        return wav
    a = max(0, loud[0] * win - int(sr * 0.03))
    b = min(len(wav), (loud[-1] + 1) * win + int(sr * 0.03))
    return wav[a:b]


def sentences(text):
    """Split a line at sentence ends ("Fourth floor. Fifth. Sixth.") for --sentence-pause."""
    return [p for p in re.split(r"(?<=[.!?])\s+", text.strip()) if p]


def split_script(text, max_chars=300):
    """Paragraphs, then sentences; long sentences are cut at commas. Returns [(chunk, pause_after_s)]."""
    out = []
    for para in [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]:
        sents = re.split(r"(?<=[.!?])\s+", " ".join(para.split()))
        for i, s in enumerate(sents):
            while len(s) > max_chars:
                cut = s.rfind(",", 0, max_chars)
                cut = cut if cut > 40 else s.rfind(" ", 0, max_chars)
                out.append((s[: cut + 1].strip(), 0.15))
                s = s[cut + 1 :].strip()
            out.append((s, 0.6 if i == len(sents) - 1 else 0.28))
    return out


async def run(args):
    from nanovllm_voxcpm import VoxCPM

    if args.design:
        ref_path, ref_text = None, ""
    elif args.profile:
        ref_path, ref_text = profile_ref(args.profile)
    else:
        ref_path = args.ref
        ref_text = open(args.ref_text, encoding="utf-8").read().strip() if args.ref_text else ""
    if args.jobs:
        jobs = json.load(open(args.jobs, encoding="utf-8"))
    elif args.design:  # the whole sample in one request: one consistent voice
        text = " ".join(open(args.script, encoding="utf-8").read().split())
        jobs = [{"key": "design", "text": f"({args.design}){text}", "pause": 0, "seed": args.seed}]
    else:
        chunks = split_script(open(args.script, encoding="utf-8").read())
        jobs = [{"key": f"chunk{i}", "text": t, "pause": p, "seed": args.seed} for i, (t, p) in enumerate(chunks)]

    ref_lat = ref_latents(args.model, ref_path) if ref_path else None  # before the engine takes the GPU

    import torch
    free, total = torch.cuda.mem_get_info()
    print(f"GPU: {free / 2**30:.1f} of {total / 2**30:.1f} GiB free", flush=True)
    if free < 5.5 * 2**30:
        print("  warning: under 5.5 GiB free. Unload the engine in VoiceStudio (or close it) first.", flush=True)

    t0 = time.time()
    server = VoxCPM.from_pretrained(
        model=args.model, devices=[0], inference_timesteps=args.steps,
        max_num_batched_tokens=args.max_len, max_num_seqs=args.concurrency, max_model_len=args.max_len,
        gpu_memory_utilization=args.gpu_mem, enforce_eager=args.eager,
    )
    await server.wait_for_ready()
    sr = int((await server.get_model_info())["output_sample_rate"])
    print(f"model ready in {time.time() - t0:.0f}s, {sr} Hz", flush=True)

    sem = asyncio.Semaphore(args.concurrency)
    done = 0
    t1 = time.time()
    audio_total = 0.0

    async def say(text, seed):
        # ~6.25 tokens per second of audio and ~15 characters per second of speech: 2 tokens per
        # character is ~2.5x the expected length, enough for slow takes, short enough to stop runaways
        limit = args.max_len - 100 if args.design else min(args.max_len // 2, max(64, len(text) * 2))
        async with sem:
            parts = []
            async for chunk in server.generate(
                target_text=text,
                prompt_latents=ref_lat if ref_text and ref_lat else None,
                prompt_text=ref_text if ref_lat else "",
                ref_audio_latents=ref_lat,
                max_generate_length=limit,
                cfg_value=args.cfg,
                temperature=args.temperature,
                seed=seed,
            ):
                parts.append(chunk)
        return np.concatenate(parts).astype(np.float32) if parts else np.zeros(1, np.float32)

    async def one(job):
        nonlocal done, audio_total
        text = job["text"].replace("*", "").strip()
        seed = job.get("seed", args.seed)
        parts = sentences(text) if args.sentence_pause and not args.design else [text]
        if len(parts) > 1:
            # each sentence on its own, edges trimmed, joined by a real pause
            wavs = await asyncio.gather(*(say(p, seed) for p in parts))
            gap = np.zeros(int(sr * args.sentence_pause), np.float32)
            pieces = []
            for i, w in enumerate(wavs):
                pieces += ([gap] if i else []) + [trim(w, sr)]
            wav = np.concatenate(pieces)
        else:
            wav = await say(text, seed)
        job["wav"] = wav
        if job.get("out"):
            os.makedirs(os.path.dirname(job["out"]) or ".", exist_ok=True)
            sf.write(job["out"], wav, sr)
        done += 1
        audio_total += len(wav) / sr
        rtf = (time.time() - t1) / max(0.01, audio_total)
        print(f"[{done}/{len(jobs)}] {job['key']}  {len(wav) / sr:.2f}s  (rtf {rtf:.2f})", flush=True)

    try:
        await asyncio.gather(*(one(j) for j in jobs))
    finally:
        await server.stop()
    print(f"generated {audio_total:.1f}s of audio in {time.time() - t1:.0f}s "
          f"(rtf {(time.time() - t1) / max(0.01, audio_total):.2f})", flush=True)

    if not args.jobs:
        pieces = []
        for j in jobs:
            pieces += [j["wav"], np.zeros(int(sr * j["pause"]), np.float32)]
        sf.write(args.out, np.concatenate(pieces), sr)
        print(f"wrote {args.out}", flush=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--profile", help='VoiceStudio voice name or id, e.g. "What if 2"')
    src.add_argument("--ref", help="reference clip (wav/flac/mp3)")
    src.add_argument("--design", help="voice description: design a new voice instead of cloning (use with --script)")
    ap.add_argument("--ref-text", help="file with the reference clip's transcript (needed with --ref)")
    what = ap.add_mutually_exclusive_group(required=True)
    what.add_argument("--script", help="narration text file (paragraphs separated by blank lines)")
    what.add_argument("--jobs", help="JSON list of {key, text, out, seed} (one take per line)")
    ap.add_argument("--out", default="final_narration.wav")
    ap.add_argument("--model", default=default_model())
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--cfg", type=float, default=2.0)
    ap.add_argument("--temperature", type=float, default=1.0)
    ap.add_argument("--steps", type=int, default=10)
    ap.add_argument("--concurrency", type=int, default=4)
    ap.add_argument("--sentence-pause", type=float, default=0.0,
                    help="seconds between the sentences of one line; each sentence is voiced on its own")
    ap.add_argument("--max-len", type=int, default=1024,
                    help="context per request (tokens; ~6 per second of audio); the engine warms up at this size")
    ap.add_argument("--eager", action="store_true",
                    help="skip CUDA graphs: slower, but ~2.5 GB less VRAM")
    ap.add_argument("--gpu-mem", type=float, default=0.95, help="fraction of VRAM the engine may take")
    args = ap.parse_args()
    asyncio.run(run(args))


if __name__ == "__main__":
    main()
