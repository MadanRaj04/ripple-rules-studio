#!/usr/bin/env node
/**
 * Shot list in pictures: ONE still per camera shot (per cut), tiled and labelled, to review a staged episode.
 *   node scripts/shots.mjs EP06-AgeInReverse                      every scene
 *   node scripts/shots.mjs EP06-AgeInReverse --scenes=offer,rule  some scenes
 *   node scripts/shots.mjs EP06-AgeInReverse --ends               also the last frame of every shot
 *   --scale=0.34 --cols=3 --rows=4 --at=0.6 (how far into each shot)
 * A montage scene counts each slice as a shot; a board scene gets stills at 35 %, 70 % and 97 %.
 * Output: out/shots/<comp>/sheet-<n>.jpg + shots.txt (scene, shot, local time, global frame).
 */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const comp = process.argv[2];
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? d;
const only = arg("scenes", "").split(",").filter(Boolean);
const scale = arg("scale", "0.34"), cols = +arg("cols", 3), rows = +arg("rows", 4), into = +arg("at", 0.6);
const ends = process.argv.includes("--ends");
const epId = fs.readFileSync(path.join(root, "src/Root.tsx"), "utf8").match(new RegExp(`id="${comp}"[\\s\\S]{0,400}?episodeId: "([^"]+)"`))?.[1];
if (!epId) throw new Error(`no episode composition ${comp}`);
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".sh-"));
const bundle = path.join(tmp, "e.mjs");
await build({ stdin: { contents: `export { EPISODES } from "./src/episodes/index"; export { resolveTiming, resolveAt } from "./src/engine/timing";`, resolveDir: root, loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile: bundle, logLevel: "error", external: ["remotion", "@remotion/*", "react", "react-dom"] });
const E = await import(pathToFileURL(bundle).href);
fs.rmSync(tmp, { recursive: true, force: true });
const mf = path.join(root, "public", "episodes", epId, "vo", "manifest.json");
const ep = E.EPISODES[epId];
const timing = E.resolveTiming(ep, fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : null);
const fps = 30, list = [];
// the same start frames Episode.tsx works out (non-cut entries overlap the previous scene by the transition)
const tf = Math.round(timing.transitionSeconds * fps);
let total = 0;
const startF = ep.scenes.map((s, i) => { if (i > 0 && (s.enter ?? "cut") !== "cut") total -= tf; const a = total; total += Math.ceil(timing.scenes[i].seconds * fps); return a; });
ep.scenes.forEach((s, i) => {
  if (only.length && !only.includes(s.id)) return;
  const sc = timing.scenes[i], push = (shot, t) => list.push({ id: s.id, shot, t, f: startF[i] + Math.round(t * fps) });
  let starts = [0];
  if (s.montage) { let a = 0; starts = s.montage.map((m) => { const x = a; a += m.seconds; return x; }).filter((x) => x < sc.seconds); }
  else if (s.stage3d) starts = [0, ...s.stage3d.cam.filter((c) => c.cut).map((c) => E.resolveAt(c.at, sc)).filter((x) => x > 0.05 && x < sc.seconds)];
  else { [0.35, 0.7, 0.97].forEach((p, k) => push(k + 1, sc.seconds * p)); return; }
  starts.forEach((a, k) => { const b = starts[k + 1] ?? sc.seconds; push(k + 1, a + (b - a) * into); if (ends) push(`${k + 1}e`, b - 0.07); });
});
const out = path.join(root, "out", "shots", comp);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "shots.txt"), list.map((x) => `${x.id} ${x.shot}  ${x.t.toFixed(2)}s  f${x.f}`).join("\n"));
console.log(`${list.length} shots`);
for (let i = 0; i < list.length; i += 60) execFileSync("node", [path.join(root, "scripts/stills.mjs"), comp, out, ...list.slice(i, i + 60).map((x) => String(x.f)), `--scale=${scale}`], { stdio: "ignore", cwd: root });
const per = cols * rows, W = Math.round(1920 * +scale / 2) * 2, H = Math.round(1080 * +scale / 2) * 2;
for (let p = 0; p * per < list.length; p++) {
  const part = list.slice(p * per, (p + 1) * per);
  const inputs = part.flatMap((x) => ["-i", path.join(out, `f${x.f}.png`)]);
  const lab = part.map((x, k) => `[${k}]scale=${W}:${H},drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='${x.id} ${x.shot}  ${x.t.toFixed(1)}s':x=8:y=h-26:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=4[v${k}]`).join(";");
  const layout = part.map((_, k) => `${(k % cols) * W}_${Math.floor(k / cols) * H}`).join("|");
  const graph = part.length > 1 ? `${lab};${part.map((_, k) => `[v${k}]`).join("")}xstack=inputs=${part.length}:layout=${layout}:fill=black[o]` : lab.replace("[v0]", "[o]");
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...inputs, "-filter_complex", graph, "-map", "[o]", "-q:v", "3", path.join(out, `sheet-${p + 1}.jpg`)], { stdio: ["ignore", "ignore", "inherit"] });
  console.log(path.join(out, `sheet-${p + 1}.jpg`), part.map((x) => `${x.id}.${x.shot}`).join(" "));
}
