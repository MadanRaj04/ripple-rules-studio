/**
 * Test reel: short clips from chosen scene moments, rendered with sound and joined into one mp4.
 *   node scripts/reel.mjs [Comp] --clips=scene@at@seconds,... [--scale=0.5] [--out=out/reel.mp4]
 * `at` is seconds or a line anchor (L1, L2+0.5). Much faster than a full render for checking changes.
 */
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const compId = process.argv[2]?.startsWith("--") ? "EP02-GravityOff24h" : process.argv[2] ?? "EP02-GravityOff24h";
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const clips = arg("clips", "").split(",").filter(Boolean).map((c) => c.split("@"));
const scale = Number(arg("scale", 0.5));
const out = path.resolve(root, arg("out", "out/reel.mp4"));
const browserExecutable = process.env.REMOTION_BROWSER || null;

const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts"), publicDir: path.join(root, "public") });
// the bundle is a full copy of the project (public/ included) in the temp folder: remove it when done, or every
// run leaves one behind (188 of them filled the C: drive, 2026-12-06)
process.on("exit", () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const comp = await selectComposition({ serveUrl, id: compId, inputProps: {}, browserExecutable });
const scenes = comp.props.timing.scenes;
const tmp = path.join(root, "out", "reel-parts");
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
const parts = [];
for (const [i, [id, atArg = "0", secs = "5"]] of clips.entries()) {
  const s = scenes.find((x) => x.id === id);
  if (!s) throw new Error(`No scene "${id}"`);
  const m = atArg.match(/^L(\d+)(\.end)?([+-]\d*\.?\d+)?$/);
  const at = m ? (() => { const l = s.lines[Math.min(Number(m[1]), s.lines.length - 1)]; return (m[2] ? l.start + l.dur : l.start) + (m[3] ? Number(m[3]) : 0); })() : Number(atArg);
  const a = Math.max(0, Math.round(s.startFrame + at * comp.fps));
  const b = Math.min(comp.durationInFrames - 1, a + Math.round(Number(secs) * comp.fps) - 1);
  const file = path.join(tmp, `${String(i).padStart(2, "0")}.mp4`);
  const t0 = Date.now();
  await renderMedia({ composition: comp, serveUrl, codec: "h264", outputLocation: file, frameRange: [a, b], scale, inputProps: comp.props, browserExecutable });
  console.log(`${id}@${atArg} frames ${a}-${b} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  parts.push(file);
}
const list = path.join(tmp, "list.txt");
fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join("\n"));
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c:v", "libx264", "-crf", "20", "-c:a", "aac", "-b:a", "160k", out], { stdio: "inherit" });
console.log("reel:", out);
