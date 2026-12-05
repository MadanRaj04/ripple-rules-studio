#!/usr/bin/env node
/** Print an actor's solved rig (body, shoulder, hands, grip reach, hang pull) at given scene times:
 *   node scripts/probe.mjs <scene> <actor> 1.5 2 2.5 */
import { build } from "esbuild";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [sceneId, actorId, ...ts] = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".pr-")); const out = path.join(tmp, "p.mjs");
await build({ stdin: { contents: `export { EPISODES } from "./src/episodes/index"; export { resolveTiming } from "./src/engine/timing"; export { solveActor } from "./src/engine/Entities";`, resolveDir: root, loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error", jsx: "automatic", external: ["remotion", "@remotion/*", "react", "react-dom", "react/jsx-runtime"] });
const E = await import(pathToFileURL(out).href); fs.rmSync(tmp, { recursive: true, force: true });
const ep = E.EPISODES["gravity-off-24h"]; const tm = E.resolveTiming(ep, null);
const i = ep.scenes.findIndex((s) => s.id === sceneId); const spec = ep.scenes[i]; const a = spec.actors.find((x) => x.id === actorId);
for (const t of ts.map(Number)) { const r = E.solveActor(a, spec, t, tm.scenes[i]); const f = (p) => p ? `${p.x.toFixed(0)},${p.y.toFixed(0)}` : "-";
  console.log(`t=${t} frame ${f(r.frame)} rot ${r.frame.rot.toFixed(0)} sx ${r.frame.sx.toFixed(2)} hip ${f(r.hipW)} foot ${r.footY.toFixed(0)} sh ${f(r.shoulderW)} hF ${f(r.hands.F)} hB ${f(r.hands.B)} short ${JSON.stringify(r.short)} pull ${f(r.pull)} head ${f(r.headW)} r ${r.headRW?.toFixed(0)} pose ${JSON.stringify(r.pose)}`); }
