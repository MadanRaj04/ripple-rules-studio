"""Second opinion on an episode's VO: transcribe every take with Whisper and print the lines it hears differently.

    <python with faster-whisper> scripts/listen.py <episode> [sceneId:line ...]

The aligner's "transcript match" scores a short line low when it only swallows a letter, and it cannot hear a wrong
heteronym; this reads the takes cold (no script as a prompt), on the CPU. Model: RR_WHISPER_MODEL or small.en from
the local Hugging Face cache (nothing is downloaded).
"""
import difflib, glob, json, os, re, sys
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel

ep, only = sys.argv[1], set(sys.argv[2:])
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "episodes", ep, "vo")
man = json.load(open(os.path.join(root, "manifest.json"), encoding="utf8"))
model = os.environ.get("RR_WHISPER_MODEL") or next(iter(glob.glob(os.path.expanduser("~/.cache/huggingface/hub/models--Systran--faster-whisper-small.en/snapshots/*"))))
asr = WhisperModel(model, device="cpu", compute_type="int8", local_files_only=True)
def padded(f):
    """16 kHz with silence round it: a take starts on its first sound, and Whisper loses a first word without a run-up
    ("Theo" came back as "CEO", "But" as nothing)"""
    w, sr = sf.read(f, dtype="float32")
    w = w if w.ndim == 1 else w.mean(1)
    n = int(len(w) * 16000 / sr)
    w = np.interp(np.arange(n) * sr / 16000, np.arange(len(w)), w).astype("float32")
    return np.concatenate([np.zeros(9600, "float32"), w, np.zeros(6400, "float32")])


norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()
for key, v in man["lines"].items():
    if only and key not in only:
        continue
    said = " ".join(w["w"] for w in v.get("words", [])) or v.get("text", "")
    heard = " ".join(s.text.strip() for s in asr.transcribe(padded(os.path.join(root, os.path.basename(v["file"]))), language="en", beam_size=5)[0])
    m = difflib.SequenceMatcher(None, " ".join(norm(said)), " ".join(norm(heard))).ratio()
    if only or m < 0.97:
        print(f"{key:18} {m:.0%}  script: {said}\n{'':24}heard:  {heard}", flush=True)
