#!/usr/bin/env node
/**
 * Generate voice-over for an episode and write public/episodes/<id>/vo/manifest.json.
 * The renderer reads the manifest to time every scene to the real audio.
 *
 *   node scripts/voice.mjs gravity-off            # uses the episode's voice config
 *   node scripts/voice.mjs gravity-off --force    # regenerate every line
 *   node scripts/voice.mjs gravity-off --limit=3  # voice only the next 3 missing lines (a test)
 *   node scripts/voice.mjs gravity-off --no-align # skip per-word timing (scripts/align-words.py)
 *   node scripts/voice.mjs gravity-off --realign  # align every take's words again (no re-voicing)
 *
 * After voicing, each new take is aligned word by word (wav2vec2 forced alignment) and the timings go into the
 * manifest as `words`, so word anchors hit the real spoken word, not an estimate.
 *
 * Providers (episode.voice.provider):
 *   voicestudio local VoiceStudio app (http://127.0.0.1:3900). episode.voice.voice = saved voice
 *               profile name or id (e.g. "What if 2"), .model = engine id ("omnivoice" or "voxcpm2").
 *               .durations = { "<sceneId>:<line>": seconds } stretches a line to a target length
 *               (OmniVoice), e.g. to space out a countdown. Keep it within ~1.07x of the line's
 *               natural length: past that OmniVoice can collapse the take and drop words.
 *               .seeds = { "<sceneId>:<line>": seed } re-rolls one take that came out garbled (the
 *               word-timing pass warns about those).
 *               .tempo (any provider) = time-stretch every take after cleaning, pitch kept
 *               (ffmpeg rubberband): 0.88 = 12% slower. Use it to match the narrator's pace.
 *               VoiceStudio must be running. Each take is cleaned and saved as soon as it is
 *               made, so a crash mid-run loses nothing: re-run and it resumes.
 *   voxcpm      VoxCPM2 run directly through the accelerated engine (nano-vllm-voxcpm: Triton +
 *               FlashAttention) by scripts/clone_narration.py, ~5x faster than through VoiceStudio.
 *               episode.voice.ref = a voice folder in voices/ (ref.flac + ref.txt, e.g. "voices/explainer":
 *               the channel's designed narrators), or .voice = a VoiceStudio voice name (clip + transcript
 *               read from VoiceStudio's library). .seed, .seeds, .tempo as above. .sentencePause = seconds
 *               of silence between the sentences of a line (each sentence voiced on its own). Needs the accelerated
 *               env (RR_VOXCPM_PYTHON, default D:/AI/What If/voxcpm-accel/.venv) and a free GPU:
 *               unload or close VoiceStudio first. .durations is not supported (VoxCPM2 paces itself).
 *   sapi        offline Windows voices (placeholder quality, zero setup)
 *   elevenlabs  set ELEVENLABS_API_KEY; episode.voice.voice = ElevenLabs voice id
 *   none        skip audio; scenes are timed from word counts
 *
 * Lines are cached by text hash, so editing one line only re-voices that line.
 * Needs Node >= 22.18 (runs the .ts episode file directly) and ffmpeg on PATH.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { auditWavFile, detectNarratorQuotes, sanitizeForTts } from "./tts-sanitize.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
const force = process.argv.includes("--force");
const limitArg = process.argv.find((a) => a.startsWith("--limit="));
const limit = limitArg ? Number(limitArg.split("=")[1]) : Infinity;
if (!id) {
  console.error("usage: node scripts/voice.mjs <episode-id> [--force]");
  process.exit(1);
}

const mod = await import(pathToFileURL(path.join(root, "src", "episodes", `${id}.ts`)).href);
const ep = Object.values(mod).find((v) => v && typeof v === "object" && Array.isArray(v.scenes));
if (!ep) throw new Error(`No EpisodeSpec export found in src/episodes/${id}.ts`);

const voice = ep.voice ?? { provider: "sapi" };
const outDir = path.join(root, "public", "episodes", ep.id, "vo");
fs.mkdirSync(outDir, { recursive: true });
const manifestPath = path.join(outDir, "manifest.json");
const old = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : { lines: {} };

if (voice.provider === "none") {
  fs.writeFileSync(manifestPath, JSON.stringify({ voice: "none", lines: {} }, null, 2));
  console.log("provider=none: wrote empty manifest (timing will be estimated)");
  process.exit(0);
}

// build a stable voice tag per resolved speaker profile (unchanged for legacy single-voice episodes)
const buildVoiceTag = (v) => {
  const rDir = v.ref ? path.resolve(root, v.ref) : null;
  if (rDir && !fs.existsSync(path.join(rDir, "ref.flac"))) throw new Error(`No voice at ${v.ref} (needs ref.flac + ref.txt)`);
  const rHash = rDir
    ? createHash("sha1").update(fs.readFileSync(path.join(rDir, "ref.flac"))).update(fs.readFileSync(path.join(rDir, "ref.txt"))).digest("hex").slice(0, 8)
    : "";
  const baseTag =
    v.provider === "voxcpm"
      ? `voxcpm|${rDir ? `ref:${rHash}` : v.voice ?? ""}|${v.seed ?? ""}|${v.cfg ?? 2}|${v.steps ?? 10}${v.sentencePause ? `|sp${v.sentencePause}` : ""}`
      : v.provider === "voicestudio"
      ? `voicestudio|${v.voice ?? ""}|${v.model ?? ""}|${v.seed ?? ""}|${v.speed ?? 1}`
      : `${v.provider}|${v.voice ?? ""}|${v.rate ?? 0}`;
  const t = v.tempo ?? 1;
  return { tag: t === 1 ? baseTag : `${baseTag}|tempo${t}`, refDir: rDir, tempo: t };
};

const baseVoiceInfo = buildVoiceTag(voice);
const voiceTagT = baseVoiceInfo.tag;
const jobs = [];
const manifest = { voice: voiceTagT, lines: {} };

for (const scene of ep.scenes) {
  scene.lines.forEach((entry, i) => {
    const rawText = typeof entry === "string" ? entry : entry.text;
    const speaker = typeof entry === "string" ? undefined : entry.speaker;
    const spOverride = speaker && voice.speakers?.[speaker] ? voice.speakers[speaker] : null;
    const spVoice = spOverride ? { ...voice, ...spOverride } : voice;
    const spInfo = spOverride ? buildVoiceTag(spVoice) : baseVoiceInfo;

    const quoteWarn = detectNarratorQuotes(rawText, speaker ?? "narrator");
    if (quoteWarn) console.warn(`  [voice] ${scene.id}:${i}: ${quoteWarn}`);

    const key = `${scene.id}:${i}`;
    const target = spVoice.durations?.[key] ?? voice.durations?.[key];
    const seed = spVoice.seeds?.[key] ?? voice.seeds?.[key];
    const hash = createHash("sha1")
      .update(`${spInfo.tag}|${rawText}${target ? `|${target}` : ""}${seed !== undefined ? `|seed${seed}` : ""}`)
      .digest("hex")
      .slice(0, 8);
    const file = `${scene.id}-${i}-${hash}.wav`;
    const abs = path.join(outDir, file);
    manifest.lines[key] = { file: `episodes/${ep.id}/vo/${file}`, seconds: 0, text: rawText, ...(speaker ? { speaker } : {}) };
    // pre-sanitize markdown emphasis, stray symbols, and broken punctuation before TTS synthesis
    const spokenText = sanitizeForTts(rawText);
    if (force || !fs.existsSync(abs)) {
      jobs.push({ key, text: spokenText, abs, target, seed: seed ?? spVoice.seed, speaker: speaker ?? "narrator", spVoice, spInfo });
    }
  });
}

console.log(`${jobs.length} line(s) to voice, ${Object.keys(manifest.lines).length - jobs.length} cached`);
if (jobs.length > limit) {
  jobs.splice(limit);
  console.log(`--limit: voicing ${limit} now; the rest stay on estimated timing`);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rr-vo-"));
const raw = (j) => path.join(tmp, `${j.key.replace(/[^\w]/g, "_")}.raw`);

// trim silence at both ends, gentle EQ, loudness-normalise to -16 LUFS, then post-check clipping/silence
const clean = (src, dst, jobTempo = baseVoiceInfo.tempo, label = dst) => {
  execFileSync(
    "ffmpeg",
    [
      "-y", "-loglevel", "error", "-i", src,
      "-af",
      `silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,highpass=f=70${jobTempo === 1 ? "" : `,rubberband=tempo=${jobTempo}:pitchq=quality`},loudnorm=I=-16:TP=-1.5:LRA=11`,
      "-ar", "44100", "-ac", "1", dst,
    ],
    { stdio: "inherit" },
  );
  const qa = auditWavFile(dst);
  if (!qa.ok) console.warn(`  [audio-check] ${label}: ${qa.warnings.join("; ")}`);
};

if (jobs.length && voice.provider === "voicestudio") {
  const base = (voice.url ?? "http://127.0.0.1:3900").replace(/\/+$/, "");
  let profiles;
  try {
    profiles = await (await fetch(`${base}/profiles`)).json();
  } catch {
    throw new Error(`VoiceStudio is not reachable at ${base}. Start the VoiceStudio app and try again.`);
  }
  const findProfile = (name) => {
    const want = String(name ?? "").toLowerCase();
    const p = profiles.find((x) => x.id === name) ?? profiles.find((x) => x.name.toLowerCase() === want);
    if (!p) throw new Error(`No VoiceStudio voice "${name}". Saved voices: ${profiles.map((x) => x.name).join(", ")}`);
    return p;
  };
  const t0 = Date.now();
  for (const [n, j] of jobs.entries()) {
    const v = j.spVoice;
    const profile = findProfile(v.voice);
    let wav = null;
    for (let attempt = 1; attempt <= 3 && !wav; attempt++) {
      const form = new FormData();
      form.set("text", j.text);
      form.set("profile_id", profile.id);
      form.set("language", v.language ?? "English");
      if (v.model) form.set("engine", v.model);
      if (j.seed !== undefined) form.set("seed", String(j.seed));
      if (v.speed !== undefined) form.set("speed", String(v.speed));
      if (j.target) form.set("duration", String(j.target));
      try {
        const res = await fetch(`${base}/generate`, { method: "POST", body: form, signal: AbortSignal.timeout(15 * 60 * 1000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
        wav = Buffer.from(await res.arrayBuffer());
      } catch (e) {
        console.warn(`  ${j.key} attempt ${attempt} failed: ${e.message}`);
        if (attempt === 3) throw new Error(`VoiceStudio failed on ${j.key} three times. Re-run to resume; finished lines are kept.`);
      }
    }
    j.src = raw(j) + ".wav";
    fs.writeFileSync(j.src, wav);
    clean(j.src, j.abs, j.spInfo.tempo, j.key);
    const done = n + 1;
    const eta = ((Date.now() - t0) / done) * (jobs.length - done) / 60000;
    console.log(`[${done}/${jobs.length}] ${j.key} (${j.speaker})  (about ${eta.toFixed(0)} min left)`);
  }
} else if (jobs.length && voice.provider === "voxcpm") {
  const py = voice.python ?? process.env.RR_VOXCPM_PYTHON ?? "D:/AI/What If/voxcpm-accel/.venv/Scripts/python.exe";
  if (!fs.existsSync(py)) throw new Error(`No accelerated VoxCPM2 env at ${py}. Set RR_VOXCPM_PYTHON (see HANDOFF.md).`);
  // group jobs by speaker voice profile so multi-speaker episodes clone each speaker with its own reference
  const groups = new Map();
  for (const j of jobs) {
    j.src = raw(j) + ".wav";
    const gk = j.spInfo.tag;
    if (!groups.has(gk)) groups.set(gk, { v: j.spVoice, info: j.spInfo, list: [] });
    groups.get(gk).list.push(j);
  }
  let failed = null;
  let gi = 0;
  for (const { v, info, list } of groups.values()) {
    const jobsFile = path.join(tmp, `vox-jobs-${gi++}.json`);
    fs.writeFileSync(jobsFile, JSON.stringify(list.map((j) => ({ key: j.key, text: j.text, out: j.src, seed: j.seed ?? 7 }))));
    const who = info.refDir
      ? ["--ref", path.join(info.refDir, "ref.flac"), "--ref-text", path.join(info.refDir, "ref.txt")]
      : ["--profile", String(v.voice ?? "What if 2")];
    const args = [path.join(root, "scripts", "clone_narration.py"), ...who, "--jobs", jobsFile];
    if (v.cfg !== undefined) args.push("--cfg", String(v.cfg));
    if (v.steps !== undefined) args.push("--steps", String(v.steps));
    if (v.sentencePause) args.push("--sentence-pause", String(v.sentencePause));
    try {
      execFileSync(py, args, { stdio: "inherit" });
    } catch (e) {
      failed = e;
      break;
    }
  }
  // keep every finished take even if the run died part-way: re-run to resume
  for (const j of jobs) if (fs.existsSync(j.src)) clean(j.src, j.abs, j.spInfo.tempo, j.key);
  if (failed) throw new Error(`clone_narration.py failed (${failed.message}); finished takes are kept, re-run to resume.`);
} else if (jobs.length) {
  if (voice.provider === "sapi") {
    const jobFile = path.join(tmp, "jobs.json");
    fs.writeFileSync(jobFile, JSON.stringify(jobs.map((j) => ({ text: j.text, out: raw(j) + ".wav", voice: j.spVoice.voice ?? "", rate: j.spVoice.rate ?? 0 }))));
    execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(root, "scripts", "sapi.ps1"), "-Jobs", jobFile], { stdio: "inherit" });
    jobs.forEach((j) => (j.src = raw(j) + ".wav"));
  } else if (voice.provider === "elevenlabs") {
    const key = process.env.ELEVENLABS_API_KEY;
    if (!key) throw new Error("Set ELEVENLABS_API_KEY");
    for (const j of jobs) {
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${j.spVoice.voice}?output_format=mp3_44100_128`, {
        method: "POST",
        headers: { "xi-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify({ text: j.text, model_id: "eleven_multilingual_v2" }),
      });
      if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
      j.src = raw(j) + ".mp3";
      fs.writeFileSync(j.src, Buffer.from(await res.arrayBuffer()));
      console.log("ok", j.key, `(${j.speaker})`);
    }
  } else {
    throw new Error(`Unknown voice provider ${voice.provider}`);
  }

  for (const j of jobs) clean(j.src, j.abs, j.spInfo.tempo, j.key);
}
fs.rmSync(tmp, { recursive: true, force: true });

// durations from the WAV header (no ffprobe needed)
const wavSeconds = (file) => {
  const b = fs.readFileSync(file);
  let off = 12;
  let byteRate = 0;
  while (off < b.length - 8) {
    const idc = b.toString("ascii", off, off + 4);
    const size = b.readUInt32LE(off + 4);
    if (idc === "fmt ") byteRate = b.readUInt32LE(off + 16);
    if (idc === "data") return size / byteRate;
    off += 8 + size + (size % 2);
  }
  throw new Error(`Bad WAV ${file}`);
};
for (const [key, line] of Object.entries(manifest.lines)) {
  if (!fs.existsSync(path.join(root, "public", line.file))) {
    delete manifest.lines[key]; // not voiced yet: the renderer estimates this line
    continue;
  }
  line.seconds = Number(wavSeconds(path.join(root, "public", line.file)).toFixed(3));
  if (!old.lines?.[key] || old.lines[key].text !== line.text) console.log(`${key}  ${line.seconds}s  ${line.text}`);
}

// per-word timings (word anchors and the caption highlight use them). Kept from the last run when the
// take is unchanged; new takes are aligned by scripts/align-words.py (wav2vec2 forced alignment).
// --realign aligns every take again (after the aligner changes). Python: RR_ALIGN_PYTHON, else
// VoiceStudio's own venv. Skipped (with a note) when neither exists.
const realign = process.argv.includes("--realign");
for (const [key, line] of Object.entries(manifest.lines)) {
  const prev = old.lines?.[key];
  if (!realign && prev?.file === line.file && prev.words?.length) line.words = prev.words;
}
const unaligned = Object.entries(manifest.lines).filter(([, l]) => !l.words);
const py = process.env.RR_ALIGN_PYTHON ?? "D:/voicestudio/project/.venv/Scripts/python.exe";
if (unaligned.length && !process.argv.includes("--no-align")) {
  if (!fs.existsSync(py)) {
    console.log(`word timing: no aligner python at ${py} (set RR_ALIGN_PYTHON); anchors use estimates`);
  } else {
    const aTmp = fs.mkdtempSync(path.join(os.tmpdir(), "rr-align-"));
    const jobsFile = path.join(aTmp, "jobs.json");
    const outFile = path.join(aTmp, "words.json");
    fs.writeFileSync(jobsFile, JSON.stringify(unaligned.map(([key, l]) => ({ key, file: path.join(root, "public", l.file), text: l.text }))));
    console.log(`word timing: aligning ${unaligned.length} take(s)`);
    try {
      execFileSync(py, [path.join(root, "scripts", "align-words.py"), jobsFile, outFile], { stdio: "inherit" });
      const words = JSON.parse(fs.readFileSync(outFile, "utf8"));
      for (const [key, w] of Object.entries(words)) if (manifest.lines[key]) manifest.lines[key].words = w;
    } catch (e) {
      console.warn(`word timing failed (${e.message}); anchors use estimates`);
    }
    fs.rmSync(aTmp, { recursive: true, force: true });
  }
}

// drop stale takes
const keep = new Set(Object.values(manifest.lines).map((l) => path.basename(l.file)));
for (const f of fs.readdirSync(outDir)) if (f.endsWith(".wav") && !keep.has(f)) fs.rmSync(path.join(outDir, f));

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
const total = Object.values(manifest.lines).reduce((a, l) => a + l.seconds, 0);
console.log(`manifest written: ${Object.keys(manifest.lines).length} lines, ${total.toFixed(1)}s of narration`);
