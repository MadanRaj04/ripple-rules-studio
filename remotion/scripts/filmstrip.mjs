#!/usr/bin/env node
/**
 * Filmstrip: a run of consecutive frames from one moment of a scene, tiled into one image.
 * The quickest way to check MOTION (springs, overlap, anticipation, blinks) without rendering video.
 *
 *   node scripts/filmstrip.mjs EP02-GravityOff24h --scene=anchor --at=1.5
 *   node scripts/filmstrip.mjs EP02-GravityOff24h --scene=street --at=4 --n=16 --step=2 --scale=0.35
 *
 *   --at     seconds from the scene start, or a line anchor like L1, L2.end, L1+0.6 (default 0)
 *   --n      frames (default 12)       --step  frames between them (default 3 = 0.1 s)
 *   --scale  render scale (default 0.33)
 *   --crop   x,y,w,h in 1920x1080 frame pixels, to zoom on a character (optional)
 *
 * Output: out/filmstrip/<comp>-<scene>-<at>.jpg
 * Set REMOTION_BROWSER=<path> to use an installed Chrome (cloud / offline machines).
 */
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const compId = process.argv[2] ?? "EP02-GravityOff24h";
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? d;
const sceneId = arg("scene", null);
const atArg = arg("at", "0");
const n = Number(arg("n", 12));
const step = Number(arg("step", 3));
const crop = arg("crop", null);
const scale = Number(arg("scale", crop ? 1 : 0.33));
const browserExecutable = process.env.REMOTION_BROWSER || null;

const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts"), publicDir: path.join(root, "public") });
// the bundle is a full copy of the project (public/ included) in the temp folder: remove it when done, or every
// run leaves one behind (188 of them filled the C: drive, 2026-12-06)
process.on("exit", () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const comp = await selectComposition({ serveUrl, id: compId, inputProps: {}, browserExecutable });
const scenes = comp.props.timing.scenes;
const s = sceneId ? scenes.find((x) => x.id === sceneId) : scenes[0];
if (!s) throw new Error(`No scene "${sceneId}". Scenes: ${scenes.map((x) => x.id).join(", ")}`);

// resolve --at: a number, or a narration-line anchor (same syntax as episode keys)
const m = atArg.match(/^L(\d+)(\.end)?([+-]\d*\.?\d+)?$/);
const at = m
  ? (() => {
      const line = s.lines[Math.min(Number(m[1]), s.lines.length - 1)];
      return (m[2] ? line.start + line.dur : line.start) + (m[3] ? Number(m[3]) : 0);
    })()
  : Number(atArg);
// anchors like "L2:word" or "day6@end" hold characters Windows paths refuse (":"), so make the tag file-safe
const tag = `${compId}-${s.id}-${atArg}`.replace(/[^A-Za-z0-9._-]+/g, "_");
const outDir = path.join(root, "out", "filmstrip", tag);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const first = Math.round(s.startFrame + at * comp.fps);
for (let i = 0; i < n; i++) {
  const frame = Math.min(comp.durationInFrames - 1, first + i * step);
  await renderStill({ composition: comp, serveUrl, output: path.join(outDir, `${String(i).padStart(3, "0")}.png`), frame, scale, inputProps: comp.props, browserExecutable });
}

const cols = Math.min(n, 4);
const rows = Math.ceil(n / cols);
const filters = [];
if (crop) {
  const [x, y, w, h] = crop.split(",").map((v) => Math.round(Number(v) * scale));
  filters.push(`crop=${w}:${h}:${x}:${y}`);
}
filters.push(`drawtext=text='%{frame_num}':start_number=0:x=8:y=8:fontcolor=yellow:fontsize=18`.replace("%{frame_num}", "%{n}"));
filters.push(`tile=${cols}x${rows}:padding=4:color=0x12112A`);
const out = path.join(root, "out", "filmstrip", `${tag}.jpg`);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(outDir, "%03d.png"), "-vf", filters.join(","), "-frames:v", "1", "-q:v", "3", out], { stdio: "inherit" });
console.log(`${n} frames from ${s.id} @ ${at}s (every ${step} frames):`, out);
