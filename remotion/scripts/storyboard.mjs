#!/usr/bin/env node
/**
 * Render a contact sheet: a few frames from every scene of an episode.
 * The fastest way to review an episode without watching it.
 *
 *   node scripts/storyboard.mjs EP01-GravityOff                 # 3 frames per scene
 *   node scripts/storyboard.mjs EP01-GravityOff --per=5
 *   node scripts/storyboard.mjs EP01-GravityOff --scene=street --per=8 --scale=0.6
 *
 * Output: out/storyboard/<comp>/sheet.jpg (+ the individual frames)
 */
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const compId = process.argv[2] ?? "EP01-GravityOff";
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? d;
const per = Number(arg("per", 3));
const scale = Number(arg("scale", 0.4));
const only = arg("scene", null);
// optional: use an installed Chrome instead of letting Remotion download one (cloud/offline machines)
const browserExecutable = process.env.REMOTION_BROWSER || null;

const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts"), publicDir: path.join(root, "public") });
// the bundle is a full copy of the project (public/ included) in the temp folder: remove it when done, or every
// run leaves one behind (188 of them filled the C: drive, 2026-12-06)
process.on("exit", () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const comp = await selectComposition({ serveUrl, id: compId, inputProps: {}, browserExecutable });
const { timing } = comp.props;
console.log(`${compId}: ${comp.durationInFrames} frames = ${(comp.durationInFrames / comp.fps).toFixed(1)}s, ${timing.scenes.length} scenes`);

const outDir = path.join(root, "out", "storyboard", compId);
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

let k = 0;
for (const s of timing.scenes) {
  if (only && s.id !== only) continue;
  console.log(`  ${s.id.padEnd(10)} starts ${(s.startFrame / comp.fps).toFixed(1)}s  length ${s.seconds.toFixed(1)}s`);
  for (let j = 0; j < per; j++) {
    const f = Math.min(comp.durationInFrames - 1, Math.round(s.startFrame + ((j + 0.7) / per) * s.frames));
    await renderStill({ composition: comp, serveUrl, output: path.join(outDir, `${String(k).padStart(3, "0")}.png`), frame: f, scale, inputProps: comp.props, browserExecutable });
    k++;
  }
}

const cols = Math.min(per, 4);
const rows = Math.ceil(k / cols);
execFileSync(
  "ffmpeg",
  ["-y", "-loglevel", "error", "-i", path.join(outDir, "%03d.png"), "-vf", `tile=${cols}x${rows}:padding=6:color=0x12112A`, "-frames:v", "1", "-q:v", "3", path.join(outDir, "sheet.jpg")],
  { stdio: "inherit" },
);
console.log("contact sheet:", path.join(outDir, "sheet.jpg"));
