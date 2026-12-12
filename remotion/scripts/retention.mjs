#!/usr/bin/env node
/**
 * Retention check: where would a viewer get bored and skip?
 * Lists every stretch longer than --max seconds (default 6) in which nothing new happens on screen
 * (no camera key, pose/expression/position key, prop key, overlay, hook or ripple).
 *
 *   node scripts/retention.mjs gravity-off-24h
 *   node scripts/retention.mjs gravity-off-24h --max=5
 *
 * The engine already fills these with a slow automatic push-in. For the long or important ones,
 * add a real beat: a `meter` on a character, a `burst`, a `punch`, a `focus` pull, a new camera key,
 * a stat or callout, or an expression change.
 * Uses real VO timing if public/episodes/<id>/vo/manifest.json exists, otherwise estimated timing.
 */
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const epId = process.argv[2] ?? "gravity-off-24h";
const max = Number(process.argv.find((a) => a.startsWith("--max="))?.split("=")[1] ?? 6);

const entry = `
import { EPISODES } from "./src/episodes/index";
import { resolveTiming } from "./src/engine/timing";
import { deadStretches } from "./src/engine/retention";
export const run = (id, manifest, max) => {
  const ep = EPISODES[id];
  if (!ep) throw new Error("No episode " + id + ". Have: " + Object.keys(EPISODES).join(", "));
  const timing = resolveTiming(ep, manifest);
  let clock = 0;
  return ep.scenes.map((s, i) => {
    const tt = timing.scenes[i];
    const start = clock;
    clock += tt.seconds;
    return { id: s.id, start, seconds: tt.seconds, gaps: deadStretches(s, tt, max, true), lines: tt.lines };
  });
};`;
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".ret-"));
const out = path.join(tmp, "ret.mjs");
await build({
  stdin: { contents: entry, resolveDir: root, loader: "ts" },
  bundle: true,
  format: "esm",
  platform: "node",
  outfile: out,
  logLevel: "error",
  external: ["remotion", "@remotion/*", "react", "react-dom"],
});
const { run } = await import(pathToFileURL(out).href);
const mf = path.join(root, "public", "episodes", epId, "vo", "manifest.json");
const manifest = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : null;
const scenes = run(epId, manifest, max);

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
let total = 0;
let n = 0;
console.log(`Dead stretches > ${max}s in ${epId}${manifest ? "" : " (estimated timing, no VO yet)"}:\n`);
for (const s of scenes) {
  for (const g of s.gaps) {
    const len = g.to - g.from;
    total += len;
    n++;
    const line = s.lines.findIndex((l) => l.start <= g.from + 0.01 && l.start + l.dur > g.from);
    console.log(
      `  ${s.id.padEnd(12)} ${fmt(s.start + g.from)}  ${g.from.toFixed(1).padStart(5)}s → ${g.to.toFixed(1).padStart(5)}s  (${len.toFixed(1)}s)` +
        (line >= 0 ? `  during L${line}: "${s.lines[line].text.slice(0, 60)}"` : ""),
    );
  }
}
console.log(n ? `\n${n} stretches, ${total.toFixed(0)}s in total.` : "None. Every moment has something new on screen.");
fs.rmSync(tmp, { recursive: true, force: true });
