#!/usr/bin/env node
/**
 * Episode frame numbers for scene moments, to feed stills.mjs:
 *   node scripts/frames.mjs no-sleep interview@L1:smiles contract@L3+0.5 birthday@end-0.2
 * Prints the frames space-separated on the last line (and each one labelled above it).
 */
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [epId, ...asks] = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".fr-"));
const out = path.join(tmp, "f.mjs");
await build({
  stdin: { contents: `export { EPISODES } from "./src/episodes/index"; export { resolveTiming, resolveAt } from "./src/engine/timing";`, resolveDir: root, loader: "ts" },
  bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error",
  external: ["remotion", "@remotion/*", "react", "react-dom"],
});
const E = await import(pathToFileURL(out).href);
fs.rmSync(tmp, { recursive: true, force: true });
const mf = path.join(root, "public", "episodes", epId, "vo", "manifest.json");
const manifest = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : null;
const ep = E.EPISODES[epId];
const timing = E.resolveTiming(ep, manifest);
const fps = 30;
// the same start frames Episode.tsx works out (non-cut entries overlap the previous scene by the transition)
const tf = Math.round(timing.transitionSeconds * fps);
let total = 0;
ep.scenes.forEach((s, i) => {
  if (i > 0 && (s.enter ?? "cut") !== "cut") total -= tf;
  timing.scenes[i].startFrame = total;
  total += Math.ceil(timing.scenes[i].seconds * fps);
});
const res = asks.map((a) => {
  const [sid, at = "0"] = a.split("@");
  const i = ep.scenes.findIndex((s) => s.id === sid);
  if (i < 0) throw new Error(`no scene ${sid}`);
  const sc = timing.scenes[i];
  const t = E.resolveAt(/^[\d.]+$/.test(at) ? Number(at) : at, sc);
  const f = (sc.startFrame ?? 0) + Math.round(t * fps);
  console.log(`${a.padEnd(36)} ${t.toFixed(2)} s  frame ${f}`);
  return f;
});
console.log(res.join(" "));
