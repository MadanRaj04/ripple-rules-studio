#!/usr/bin/env node
/**
 * Generate voice-over for an episode and write public/episodes/<id>/vo/manifest.json.
 * The renderer reads the manifest to time every scene to the real audio.
 *
 *   node scripts/voice.mjs gravity-off            # uses the episode's voice config
 *   node scripts/voice.mjs gravity-off --force    # regenerate every line
 *
 * Providers (episode.voice.provider):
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

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
const force = process.argv.includes("--force");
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

const voiceTag = `${voice.provider}|${voice.voice ?? ""}|${voice.rate ?? 0}`;
const jobs = [];
const manifest = { voice: voiceTag, lines: {} };

for (const scene of ep.scenes) {
  scene.lines.forEach((text, i) => {
    const hash = createHash("sha1").update(`${voiceTag}|${text}`).digest("hex").slice(0, 8);
    const file = `${scene.id}-${i}-${hash}.wav`;
    const abs = path.join(outDir, file);
    const key = `${scene.id}:${i}`;
    manifest.lines[key] = { file: `episodes/${ep.id}/vo/${file}`, seconds: 0, text };
    // *emphasis* markers are for captions only — never spoken
    if (force || !fs.existsSync(abs)) jobs.push({ key, text: text.split("*").join(""), abs });
  });
}

console.log(`${jobs.length} line(s) to voice, ${Object.keys(manifest.lines).length - jobs.length} cached`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rr-vo-"));
const raw = (j) => path.join(tmp, `${j.key.replace(/[^\w]/g, "_")}.raw`);

if (jobs.length) {
  if (voice.provider === "sapi") {
    const jobFile = path.join(tmp, "jobs.json");
    fs.writeFileSync(jobFile, JSON.stringify(jobs.map((j) => ({ text: j.text, out: raw(j) + ".wav", voice: voice.voice ?? "", rate: voice.rate ?? 0 }))));
    execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", path.join(root, "scripts", "sapi.ps1"), "-Jobs", jobFile], { stdio: "inherit" });
    jobs.forEach((j) => (j.src = raw(j) + ".wav"));
  } else if (voice.provider === "elevenlabs") {
    const key = process.env.ELEVENLABS_API_KEY;
    if (!key) throw new Error("Set ELEVENLABS_API_KEY");
    for (const j of jobs) {
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice.voice}?output_format=mp3_44100_128`, {
        method: "POST",
        headers: { "xi-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify({ text: j.text, model_id: "eleven_multilingual_v2" }),
      });
      if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
      j.src = raw(j) + ".mp3";
      fs.writeFileSync(j.src, Buffer.from(await res.arrayBuffer()));
      console.log("ok", j.key);
    }
  } else {
    throw new Error(`Unknown voice provider ${voice.provider}`);
  }

  // clean-up pass: trim silence at both ends, gentle EQ, loudness-normalise to -16 LUFS
  for (const j of jobs) {
    execFileSync(
      "ffmpeg",
      [
        "-y", "-loglevel", "error", "-i", j.src,
        "-af",
        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ar", "44100", "-ac", "1", j.abs,
      ],
      { stdio: "inherit" },
    );
  }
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
  line.seconds = Number(wavSeconds(path.join(root, "public", line.file)).toFixed(3));
  if (!old.lines?.[key] || old.lines[key].text !== line.text) console.log(`${key}  ${line.seconds}s  ${line.text}`);
}

// drop stale takes
const keep = new Set(Object.values(manifest.lines).map((l) => path.basename(l.file)));
for (const f of fs.readdirSync(outDir)) if (f.endsWith(".wav") && !keep.has(f)) fs.rmSync(path.join(outDir, f));

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
const total = Object.values(manifest.lines).reduce((a, l) => a + l.seconds, 0);
console.log(`manifest written: ${Object.keys(manifest.lines).length} lines, ${total.toFixed(1)}s of narration`);
