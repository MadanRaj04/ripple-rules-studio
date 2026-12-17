#!/usr/bin/env node
/**
 * The last frame before every cut and the first frame after it, from a FINISHED video (lesson 180).
 * One still per shot never shows a prop that arrives a frame late, an arm that sweeps through a close-up, or the next
 * shot's set flashing up before the cut. Those live in exactly these two frames.
 *
 *   node scripts/cut-sheet.mjs out/EP06-AgeInReverse.mp4 [outDir=out/check/cuts] [--threshold=0.18]
 *
 * Writes sheet-00.jpg ... (25 pairs each, read left to right) and cuts.json (frame numbers). Look at every sheet.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const [video, outDir = "out/check/cuts"] = args.filter((a) => !a.startsWith("--"));
const th = Number(args.find((a) => a.startsWith("--threshold="))?.split("=")[1] ?? 0.18);
if (!video) throw new Error("usage: node scripts/cut-sheet.mjs <video.mp4> [outDir] [--threshold=0.18]");
const FPS = 30;
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const log = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", video, "-vf", `scale=320:-1,select='gt(scene,${th})',metadata=print:file=-`, "-an", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 28 }).stdout;
const all = [...log.matchAll(/pts_time:([\d.]+)/g)].map((m) => Math.round(Number(m[1]) * FPS));
const cuts = all.filter((f, i) => !i || f - all[i - 1] > 1);
fs.writeFileSync(path.join(outDir, "cuts.json"), JSON.stringify(cuts));
const want = [...new Set(cuts.flatMap((f) => [f - 1, f]))].sort((a, b) => a - b);
for (let i = 0, p = 0; i < want.length; i += 50, p++) {
  const w = want.slice(i, i + 50);
  const a = Math.max(0, w[0] - 30);
  const sel = w.map((f) => `eq(n,${f - a})`).join("+");
  const ss = Math.max(0, (a - 0.5) / FPS).toFixed(4);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", ss, "-t", ((w.at(-1) - a + 3) / FPS).toFixed(3), "-i", video, "-vf", `select='${sel}',scale=480:-2,tile=6x9`, "-fps_mode", "passthrough", "-an", "-q:v", "3", "-frames:v", "1", path.join(outDir, `sheet-${String(p).padStart(2, "0")}.jpg`)], { stdio: "inherit" });
}
console.log(`${cuts.length} cuts, ${want.length} frames, ${Math.ceil(want.length / 50)} sheet(s) in ${outDir}`);
