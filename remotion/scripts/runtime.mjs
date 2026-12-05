// Scene start times and total runtime of an episode, exactly as Episode.tsx computes them (uses the voiced
// manifest, so run it after `npm run voice`).
//   node scripts/runtime.mjs <episodeId>
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const [epId] = process.argv.slice(2);
if (!epId) {
  console.error("usage: node scripts/runtime.mjs <episodeId>");
  process.exit(1);
}
const entry = `
import { EPISODES } from "./src/episodes/index";
import { resolveTiming } from "./src/engine/timing";
const sceneFrames = (s, fps) => Math.ceil(s * fps);
export const run = (id, manifest) => {
  const ep = EPISODES[id]; const timing = resolveTiming(ep, manifest); const fps = 30;
  const tf = Math.round(timing.transitionSeconds * fps); let total = 0; const rows = [];
  ep.scenes.forEach((s, i) => { if (i > 0 && (s.enter ?? "cut") !== "cut") total -= tf;
    const f = sceneFrames(timing.scenes[i].seconds, fps); rows.push([s.id, total / fps, f / fps]); total += f; });
  const narr = timing.scenes.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.dur, 0), 0);
  return { seconds: total / fps, narr, rows };
};`;
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".rt-"));
const out = path.join(tmp, "rt.mjs");
await build({ stdin: { contents: entry, resolveDir: root, loader: "tsx" }, bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error", external: ["remotion", "@remotion/*", "react", "react-dom", "react/*"] });
const { run } = await import(pathToFileURL(out).href);
const manifest = JSON.parse(fs.readFileSync(path.join(root, "public", "episodes", epId, "vo", "manifest.json"), "utf8"));
const r = run(epId, manifest);
const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
for (const [id, start, sec] of r.rows) console.log(`${id.padEnd(12)} ${fmt(start)}  ${sec.toFixed(1)}s`);
console.log(`narration ${r.narr.toFixed(1)}s  total ${fmt(r.seconds)}`);
fs.rmSync(tmp, { recursive: true, force: true });
