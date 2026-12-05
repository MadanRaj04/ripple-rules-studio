#!/usr/bin/env node
/**
 * Anchor check: resolves every word anchor (`at`, `until`, `from`, diagram `beats`) in an episode against the real VO timing,
 * so a typo ("L2:lasts" when the line says "last") fails here instead of mid-render.
 *
 *   node scripts/check-anchors.mjs no-sleep [--scene=id]
 *
 * It also checks KEY ORDER: in every list of keys (actor keys, camera keys, setKeys) the times must not go
 * backwards in the order the keys are written. The engine sorts keys by time, so a key whose word lands earlier
 * than the one written above it silently jumps the queue (EP03: Pip's sit key at "It's+0.3" fell before his walk
 * key at "hop+2.3", so he sat down, stood up and walked back to the tram door).
 *
 * Exit code 1 when an anchor does not resolve or keys are out of order.
 */
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const epId = process.argv[2] ?? "no-sleep";
const only = process.argv.find((a) => a.startsWith("--scene="))?.split("=")[1];
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".ac-"));
const out = path.join(tmp, "a.mjs");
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
let bad = 0;
let n = 0;
const safeAt = (x, sc) => {
  try {
    const r = E.resolveAt(x, sc);
    return typeof r === "number" && Number.isFinite(r) ? r : null;
  } catch {
    return null;
  }
};
let order = 0;
const walk = (v, where, sc, sid) => {
  if (Array.isArray(v)) {
    // a list of keys: for each value they set (x, z, pose, tramZ ...), the keys that set it must run forward in
    // time in the order they are written (keys for different values may interleave: the engine samples each value
    // from the keys that carry it)
    if (/\.(keys|setKeys|cam)$/.test(where) && v.length > 1 && v.every((x) => x && typeof x === "object" && "at" in x)) {
      const meta = new Set(["at", "ease", "cut", "ride", "until", "from"]);
      const props = new Set(v.flatMap((x) => Object.keys(x).filter((k) => !meta.has(k))));
      const seen = new Set();
      for (const p of props) {
        let prev = -Infinity;
        let prevAt = null;
        v.forEach((x, i) => {
          if (!(p in x)) return;
          const t = safeAt(x.at, sc);
          if (t === null) return;
          if (t < prev - 1e-6 && !seen.has(i)) {
            seen.add(i);
            bad++;
            order++;
            console.log(`✗ ${sid} ${where}[${i}] at ${JSON.stringify(x.at)} = ${t.toFixed(2)} s sets "${p}" BEFORE the key written above it (${JSON.stringify(prevAt)} = ${prev.toFixed(2)} s): keys play in time order, so it jumps the queue`);
          }
          if (t >= prev) {
            prev = t;
            prevAt = x.at;
          }
        });
      }
    }
    return v.forEach((x, i) => walk(x, `${where}[${i}]`, sc, sid));
  }
  if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) {
      if ((k === "at" || k === "until" || k === "from") && (typeof x === "string" || typeof x === "number")) {
        n++;
        const li = typeof x === "string" ? x.match(/^\s*L(\d+)/) : null;
        if (li && +li[1] >= sc.lines.length) {
          bad++;
          console.log(`✗ ${sid} ${where}.${k} = ${JSON.stringify(x)}: line ${li[1]} does not exist (the scene has ${sc.lines.length})`);
          continue;
        }
        let r;
        try {
          r = E.resolveAt(x, sc);
        } catch (e) {
          r = e;
        }
        if (r instanceof Error || typeof r !== "number" || !Number.isFinite(r)) {
          bad++;
          console.log(`✗ ${sid} ${where}.${k} = ${JSON.stringify(x)}  ${r instanceof Error ? r.message : r}`);
        } else if (typeof x === "string" && r > sc.seconds + 0.01) {
          // (a plain number past the end is deliberate: a walker keyed to keep moving through the cut)
          bad++;
          console.log(`✗ ${sid} ${where}.${k} = ${JSON.stringify(x)} resolves to ${r.toFixed(2)} s, after the scene ends (${sc.seconds.toFixed(2)} s)`);
        }
      } else if (k === "beats" && x && typeof x === "object") {
        // a science diagram's named beats are anchors too
        for (const [bk, bv] of Object.entries(x)) walk({ at: bv }, `${where}.beats.${bk}`, sc, sid);
      } else if (k === "montage" && Array.isArray(x)) {
        // a montage slice's `at` is a time in the scene it shows, not in this one
        x.forEach((m, mi) => {
          const ti = ep.scenes.findIndex((s) => s.id === m.scene);
          if (ti < 0) {
            bad++;
            console.log(`✗ ${sid} ${where}.montage[${mi}]: no scene "${m.scene}"`);
          } else walk({ at: m.at }, `${where}.montage[${mi}]→${m.scene}`, timing.scenes[ti], sid);
        });
      } else if (k !== "lines") walk(x, `${where}.${k}`, sc, sid);
    }
  }
};
ep.scenes.forEach((s, i) => {
  if (only && s.id !== only) return;
  walk(s, "", timing.scenes[i], s.id);
});
console.log(`${n} anchors checked, ${bad} bad${order ? ` (${order} keys out of order)` : ""}`);
process.exit(bad ? 1 : 0);
