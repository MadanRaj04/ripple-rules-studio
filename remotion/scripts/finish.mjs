#!/usr/bin/env node
/**
 * Finish a render for upload: loudness limiter, optional re-rendered frame ranges spliced in, exact colours, HD and 4K.
 *
 *   node scripts/finish.mjs <name> --gain=0.5 [--patch=256-272:path/to/256-272.mp4 ...] [--no-4k]
 *
 * Reads the RAW Remotion render out/<name>.mp4, writes out/<name>-final.mp4 (1080p, or the Short's own size) and
 * out/<name>-4K.mp4. --gain is the dB before the limiter: the target loudness minus the measured one (lesson 182).
 * A patch is a muted render of exactly those frames: npx remotion render <bundle> <Comp> x.mp4 --frames=256-272 --muted
 * Start and end each patch on frames that did not change, and it can't be seen (lesson 181).
 *
 * Colours: Remotion writes full-range BT.601; YouTube expects limited-range BT.709. zscale converts exactly. ffmpeg's
 * plain `scale` does the same step 4-5 levels too dark.
 */
import { execFileSync, spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const name = args.find((a) => !a.startsWith("--"));
const gain = Number(args.find((a) => a.startsWith("--gain="))?.split("=")[1] ?? 0);
if (!name) throw new Error("usage: node scripts/finish.mjs <name> --gain=0.5 [--patch=a-b:file] [--no-4k]");
const raw = `out/${name}.mp4`;
const probe = (f, what) => execFileSync("ffprobe", ["-v", "error", "-select_streams", "v", "-show_entries", `stream=${what}`, "-of", "csv=p=0", f], { encoding: "utf8" }).trim().replace(/,$/, "");
const [w, h] = probe(raw, "width,height").split(",").map(Number);
const total = Number(probe(raw, "nb_frames"));
const patches = args.filter((a) => a.startsWith("--patch=")).map((a) => {
  const [, from, to, file] = a.match(/^--patch=(\d+)-(\d+):(.+)$/);
  const n = Number(probe(file, "nb_frames"));
  if (n !== to - from + 1) throw new Error(`${file} has ${n} frames, ${from}-${to} needs ${to - from + 1}`);
  return { from: +from, to: +to, file };
}).sort((a, b) => a.from - b.from);
patches.forEach((p, i) => { if (i && p.from <= patches[i - 1].to + 1) throw new Error("patches touch or overlap: render them as one"); });

const fourK = w > h && !args.includes("--no-4k");
const segs = [];
let cur = 0;
patches.forEach((p, i) => {
  if (p.from > cur) segs.push([0, cur, p.from]);
  segs.push([i + 1, 0, p.to - p.from + 1]);
  cur = p.to + 1;
});
if (cur < total) segs.push([0, cur, total]);
const mains = segs.filter((s) => s[0] === 0).length;
let k = 0;
const conv = (W, H) => `zscale=w=${W}:h=${H}:filter=lanczos:matrixin=470bg:rangein=full:matrix=709:range=limited:dither=error_diffusion,format=yuv420p`;
const graph = [
  `[0:v]split=${mains}${Array.from({ length: mains }, (_, i) => `[m${i}]`).join("")}`,
  ...segs.map(([inp, a, b], i) => `${inp ? `[${inp}:v]` : `[m${k++}]`}trim=start_frame=${a}:end_frame=${b},setpts=PTS-STARTPTS[s${i}]`),
  `${segs.map((_, i) => `[s${i}]`).join("")}concat=n=${segs.length}:v=1:a=0${fourK ? ",split=2[x][y]" : "[x]"}`,
  `[x]${conv(w, h)}[v1]`,
  ...(fourK ? [`[y]${conv(w * 2, h * 2)}[v4]`] : []),
  `[0:a]volume=${gain}dB,aresample=192000,alimiter=limit=0.84:attack=5:release=60:level=disabled,aresample=48000${fourK ? ",asplit=2[a1][a4]" : "[a1]"}`,
].join(";");
const tag = ["-c:a", "aac", "-b:a", "320k", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", "-movflags", "+faststart"];
const outs = [`out/${name}-final.mp4`, ...(fourK ? [`out/${name}-4K.mp4`] : [])];
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, ...patches.flatMap((p) => ["-i", p.file]), "-filter_complex", graph,
  "-map", "[v1]", "-map", "[a1]", "-c:v", "libx264", "-preset", "slow", "-crf", fourK ? "16" : "14", ...tag, outs[0],
  ...(fourK ? ["-map", "[v4]", "-map", "[a4]", "-c:v", "h264_nvenc", "-preset", "p7", "-tune", "hq", "-rc", "vbr", "-cq", "18", "-b:v", "0", "-maxrate", "80M", "-bufsize", "160M", "-profile:v", "high", ...tag, outs[1]] : []),
], { stdio: "inherit" });
for (const f of outs) {
  const loud = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-map", "0:a", "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const I = loud.match(/Integrated loudness:\s+I:\s+(-?[\d.]+)/)?.[1];
  const P = loud.match(/True peak:\s+Peak:\s+(-?[\d.]+)/)?.[1];
  console.log(`${f}  ${probe(f, "width,height,pix_fmt,color_space")}  ${probe(f, "nb_frames")}/${total} frames  ${I} LUFS  ${P} dBFS`);
}
