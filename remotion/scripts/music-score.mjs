#!/usr/bin/env node
/**
 * Scored music for an episode (instrumental), made locally with ACE-Step 1.5 (default) or by ElevenLabs Music, one cue per stretch of
 * scenes, each made to
 * the length of its stretch (plus a tail for the crossfade) so it plays through once instead of looping.
 *
 * The cues are the episode's `music.beds` that carry a `prompt`: their `src` is where the cue is written
 * (public/<src>, a wav at -16 LUFS like the in-house beds, so one `music.volume` suits all of them).
 *
 *   node scripts/music-score.mjs no-sleep --dry      list the cues, their lengths and the total minutes
 *   node scripts/music-score.mjs no-sleep            make every cue not made yet (cached by prompt + length)
 *   node scripts/music-score.mjs no-sleep --only=news,run   remake just these cues
 *
 *   --provider=acestep (default: the local GPU, free, MIT licence; setup in HANDOFF.md) | elevenlabs (needs
 *   ELEVENLABS_API_KEY and, for commercial use, a paid plan). A bed may also set `bpm` and `seed` (default 7).
 * Prompts: mood, instruments, tempo, "instrumental underscore for narration"; never an artist or a song name.
 */
import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const epId = process.argv[2];
const dry = process.argv.includes("--dry");
const only = process.argv.find((a) => a.startsWith("--only="))?.split("=")[1].split(",");
if (!epId) {
  console.error("usage: node scripts/music-score.mjs <episodeId> [--dry] [--only=from1,from2]");
  process.exit(1);
}
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".me-"));
const out = path.join(tmp, "m.mjs");
await build({
  stdin: { contents: `export { EPISODES } from "./src/episodes/index"; export { resolveTiming } from "./src/engine/timing";`, resolveDir: root, loader: "ts" },
  bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error",
  external: ["remotion", "@remotion/*", "react", "react-dom"],
});
const E = await import(pathToFileURL(out).href);
fs.rmSync(tmp, { recursive: true, force: true });
const ep = E.EPISODES[epId];
const mf = path.join(root, "public", "episodes", epId, "vo", "manifest.json");
const timing = E.resolveTiming(ep, fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : null);
const fps = 30;
// the same start frames Episode.tsx works out (non-cut entries overlap the previous scene by the transition)
const tf = Math.round(timing.transitionSeconds * fps);
let frames = 0;
ep.scenes.forEach((s, i) => {
  if (i > 0 && (s.enter ?? "cut") !== "cut") frames -= tf;
  timing.scenes[i].startFrame = frames;
  frames += Math.ceil(timing.scenes[i].seconds * fps);
});
const beds = ep.music?.beds ?? [];
const start = (id) => {
  const i = ep.scenes.findIndex((s) => s.id === id);
  if (i < 0) throw new Error(`bed from "${id}": no such scene`);
  return (timing.scenes[i].startFrame ?? 0) / fps;
};
const end = frames / fps;
const cues = beds
  .map((b, k) => {
    if (!b.prompt) return null;
    const a = start(b.from);
    const z = k + 1 < beds.length ? start(beds[k + 1].from) : end;
    // the stretch, the next bed's crossfade, and a little spare
    const sec = Math.min(300, Math.max(10, Math.ceil(z - a + (beds[k + 1]?.fade ?? 1.5) + 3)));
    return { ...b, sec, at: a };
  })
  .filter(Boolean);
const total = cues.reduce((s, c) => s + c.sec, 0);
for (const c of cues) console.log(`${c.from.padEnd(10)} ${String(Math.floor(c.at / 60)).padStart(2)}:${(c.at % 60).toFixed(0).padStart(2, "0")}  ${String(c.sec).padStart(3)} s  ${c.src}`);
console.log(`${cues.length} cues, ${(total / 60).toFixed(1)} min of music`);
if (dry) process.exit(0);

const provider = process.argv.find((a) => a.startsWith("--provider="))?.split("=")[1] ?? "acestep";
const cacheFile = path.join(root, "public", "episodes", epId, "music", "cues.json");
fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, "utf8")) : {};
const hashOf = (c) => crypto.createHash("sha1").update(`${provider}|${c.prompt}|${c.sec}|${c.bpm ?? ""}|${c.key ?? ""}|${c.seed ?? 7}`).digest("hex").slice(0, 12);
const todo = cues.filter((c) => (only ? only.includes(c.from) : !(cache[c.from] === hashOf(c) && fs.existsSync(path.join(root, "public", c.src)))));
if (!todo.length) {
  console.log("every cue is up to date");
  process.exit(0);
}
const raw = (c) => path.join(root, "public", c.src).replace(/.wav$/, `.${provider === "elevenlabs" ? "mp3" : "raw.wav"}`);
// -16 LUFS like the in-house beds (one music.volume suits all), 44.1 kHz stereo, a short fade at each end
const finish = (c) => {
  const dst = path.join(root, "public", c.src);
  const r = spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-i", raw(c), "-af", `afade=t=in:d=0.3,afade=t=out:st=${c.sec - 1.5}:d=1.5,loudnorm=I=-16:TP=-1.5:LRA=11`, "-ar", "44100", "-ac", "2", dst]);
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
  // the raw take goes (public/ is copied into every render bundle); an ElevenLabs mp3 is kept: it cost credits
  if (provider === "acestep") fs.rmSync(raw(c), { force: true });
  cache[c.from] = hashOf(c);
  fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 2));
};
for (const c of todo) fs.mkdirSync(path.dirname(path.join(root, "public", c.src)), { recursive: true });

if (provider === "acestep") {
  // ACE-Step 1.5 on the local GPU (MIT licence): one Python run makes every cue (the model loads once)
  const py = process.env.RR_ACESTEP_PYTHON ?? "D:/AI/What If/ace-step-1.5/.venv/Scripts/python.exe";
  const jobsFile = path.join(path.dirname(cacheFile), "jobs.json");
  fs.writeFileSync(jobsFile, JSON.stringify(todo.map((c) => ({ id: c.from, caption: c.prompt, seconds: c.sec, bpm: c.bpm, key: c.key, seed: c.seed ?? 7, out: raw(c) })), null, 2));
  const r = spawnSync(py, [path.join(root, "scripts", "music_acestep.py"), jobsFile], { stdio: "inherit", env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
  if (r.status !== 0) throw new Error("ACE-Step failed");
  for (const c of todo) finish(c);
} else if (provider === "elevenlabs") {
  // ElevenLabs Music (paid; commercial use needs a paid plan)
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("Set ELEVENLABS_API_KEY");
  for (const c of todo) {
    process.stdout.write(`${c.from}: composing ${c.sec} s ... `);
    const res = await fetch("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192", {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: c.prompt, music_length_ms: c.sec * 1000, model_id: "music_v1", force_instrumental: true }),
      signal: AbortSignal.timeout(10 * 60 * 1000),
    });
    if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
    fs.writeFileSync(raw(c), Buffer.from(await res.arrayBuffer()));
    finish(c);
    console.log("ok");
  }
} else throw new Error(`unknown provider ${provider}`);
console.log("done");
