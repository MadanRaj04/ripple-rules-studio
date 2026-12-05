"""
Scored music cues on the local GPU with ACE-Step 1.5 (MIT licence; free to monetise). Called by
scripts/music-score.mjs with a JSON job list; loads the model once and writes one wav per job.

  <ace-step venv python> scripts/music_acestep.py jobs.json

jobs.json: [{"id": "news", "caption": "...", "seconds": 37, "bpm": 120, "seed": 7, "out": "C:/.../news.raw.wav"}, ...]

Setup (HANDOFF.md): ACE-Step 1.5 cloned to D:/AI/What If/ace-step-1.5 (uv, Python 3.11); weights download into its
checkpoints/ on first run. The 8 GB laptop GPU runs the 2B turbo DiT with the 0.6B planner LM on the PyTorch
backend, offloading to the CPU between stages. Close VoiceStudio / the narrator model first.
"""
import json
import os
import shutil
import sys
import time

ACE = os.environ.get("RR_ACESTEP_DIR", r"D:/AI/What If/ace-step-1.5")
sys.path.insert(0, ACE)

from acestep.handler import AceStepHandler  # noqa: E402
from acestep.inference import GenerationConfig, GenerationParams, generate_music  # noqa: E402
from acestep.llm_inference import LLMHandler  # noqa: E402


def main() -> None:
    jobs = json.load(open(sys.argv[1], encoding="utf-8"))
    use_lm = os.environ.get("RR_ACESTEP_LM", "1") != "0"
    dit = AceStepHandler()
    msg, ok = dit.initialize_service(project_root=ACE, config_path="acestep-v15-turbo", device="auto", offload_to_cpu=True)
    if not ok:
        sys.exit(f"DiT init failed: {msg}")
    lm = LLMHandler()
    # the planner LM: the 0.6B (the 1.7B the main download brings ran out of memory on the 8 GB GPU);
    # RR_ACESTEP_LM_MODEL picks another on a bigger card
    ckpt = os.path.join(ACE, "checkpoints")
    lm_name = os.environ.get("RR_ACESTEP_LM_MODEL") or next((m for m in ("acestep-5Hz-lm-0.6B",) if os.path.isdir(os.path.join(ckpt, m))), None)
    if use_lm and not lm_name:
        print("no planner LM downloaded; going on without it", flush=True)
        use_lm = False
    if use_lm:
        msg, ok = lm.initialize(checkpoint_dir=ckpt, lm_model_path=lm_name, backend="pt", device="auto", offload_to_cpu=True, dtype=None)
        if not ok:
            print(f"LM init failed ({msg}); going on without the planner", flush=True)
            use_lm = False
    tmp = os.path.join(ACE, "output", "rr-cues")
    os.makedirs(tmp, exist_ok=True)
    for j in jobs:
        t0 = time.time()
        params = GenerationParams(
            task_type="text2music",
            thinking=use_lm,
            caption=j["caption"],
            lyrics="[Instrumental]",
            instrumental=True,
            bpm=j.get("bpm"),
            keyscale=j.get("key") or "",
            duration=float(j["seconds"]),
            inference_steps=8,
            seed=int(j.get("seed", 7)),
            use_cot_caption=False,  # keep our caption: it carries the mood the scene needs
        )
        config = GenerationConfig(batch_size=1, use_random_seed=False, seeds=[int(j.get("seed", 7))], audio_format="wav")
        res = generate_music(dit, lm if use_lm else None, params=params, config=config, save_dir=tmp)
        if not res.success or not res.audios:
            sys.exit(f"{j['id']}: failed: {res.error or res.status_message}")
        os.makedirs(os.path.dirname(j["out"]), exist_ok=True)
        shutil.move(res.audios[0]["path"], j["out"])
        print(f"{j['id']}: {j['seconds']} s in {time.time() - t0:.0f} s -> {j['out']}", flush=True)


if __name__ == "__main__":
    main()
