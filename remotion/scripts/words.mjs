#!/usr/bin/env node
/**
 * Word times for a scene, to place actions on the word:  node scripts/words.mjs gravity-off-24h seal
 * Prints each line's start/end and the scene-local time each word starts (real VO timing if present).
 */
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [epId = "gravity-off-24h", sceneId] = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".wd-"));
const out = path.join(tmp, "w.mjs");
await build({
  stdin: { contents: `export { EPISODES } from "./src/episodes/index"; export { resolveTiming, wordTime } from "./src/engine/timing";`, resolveDir: root, loader: "ts" },
  bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error",
  external: ["remotion", "@remotion/*", "react", "react-dom"],
});
const E = await import(pathToFileURL(out).href);
fs.rmSync(tmp, { recursive: true, force: true });
const mf = path.join(root, "public", "episodes", epId, "vo", "manifest.json");
const manifest = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : null;
const ep = E.EPISODES[epId];
const timing = E.resolveTiming(ep, manifest);
ep.scenes.forEach((s, i) => {
  if (sceneId && s.id !== sceneId) return;
  const sc = timing.scenes[i];
  console.log(`${s.id}  (${sc.seconds.toFixed(2)} s)`);
  sc.lines.forEach((l, li) => {
    const seen = {};
    const words = l.text.replace(/\*/g, "").split(/\s+/).filter(Boolean).map((w) => {
      const c = w.replace(/[^A-Za-z0-9'-]/g, "");
      seen[c.toLowerCase()] = (seen[c.toLowerCase()] ?? 0) + 1;
      const tt = E.wordTime(l, c, seen[c.toLowerCase()]);
      return `${c}@${tt === null ? "?" : tt.toFixed(2)}`;
    });
    console.log(`  L${li} ${l.start.toFixed(2)}–${(l.start + l.dur).toFixed(2)}  ${words.join(" ")}`);
  });
});
