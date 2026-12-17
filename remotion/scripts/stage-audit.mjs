#!/usr/bin/env node
/**
 * Stage audit for 3D scenes (motion-audit steps the 2D actors; this one reads the stage3d keys and the cameras).
 * x, z and yaw are tracks: a value eases from one key to the next over the WHOLE gap between them. Written as
 * "stands here, then on this word he is there", that comes out as a slow slide or a slow turn. It lists:
 *
 *   slow-turn   the yaw drifts more than 25 degrees over more than 0.9 s (add a hold key just before the turn)
 *   slide       the body moves more than 5 cm with no walk or run under it
 *   too-fast    it moves faster than a person could (walk 420, run 1100 units a second; 200 units = 1 m)
 *   crab        walking or running one way while the body faces another (more than 35 degrees off, for more than a frame):
 *               usually the next shot's yaw leaking back before the cut; put the yaw on the key that ends the walk
 *   cam-order   a camera key that comes before the one written above it (the lens then goes the wrong way)
 *   late-prop   a set option jumps 0 to 0.12 s AFTER a cut: the new shot opens for a frame or two on the old set. Give the
 *               jump the cut's own time ("L2-0.05", not "L2")
 *   early-prop  the same jump, seen in the last frame of the OLD shot (it eases over its last 0.02 s): use "L2-0.04"
 *   late-pose   the arms come DOWN (or go up) in the first frames after a cut, so a limb sweeps through the new shot: put the
 *               pose on TWO keys just before the cut ("L1-0.06" and "L1-0.055"): the second one has nothing left to blend. Only listed when the lens is within 1.3 m of the body: from further off it is just somebody moving
 *   cam-whip    the camera turns faster than 70 degrees a second without a cut
 *
 *   node scripts/stage-audit.mjs age-in-reverse [--scene=id]
 *
 * Only what is on screen counts: gaps that fall outside the actor's from/until are skipped.
 */
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const epId = process.argv[2];
const only = process.argv.find((a) => a.startsWith("--scene="))?.split("=")[1];
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".sta-"));
const out = path.join(tmp, "a.mjs");
await build({
  stdin: { contents: `import { EPISODES } from "./src/episodes/index"; import { resolveTiming, resolveAt } from "./src/engine/timing"; import { actorPlace } from "./src/stage3d/actor3d"; export { EPISODES, resolveTiming, resolveAt, actorPlace };`, resolveDir: root, loader: "ts" },
  bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error", jsx: "automatic",
  external: ["remotion", "@remotion/*", "react", "react-dom", "react/jsx-runtime"],
});
const E = await import(pathToFileURL(out).href);
fs.rmSync(tmp, { recursive: true, force: true });
const ep = E.EPISODES[epId];
if (!ep) throw new Error(`no episode ${epId}`);
const mf = path.join(root, "public", "episodes", epId, "vo", "manifest.json");
const timing = E.resolveTiming(ep, fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : null);
const found = [];
ep.scenes.forEach((spec, si) => {
  if (!spec.stage3d || (only && spec.id !== only)) return;
  const scene = timing.scenes[si];
  const at = (a) => E.resolveAt(a, scene);
  const add = (kind, who, a, b, note) => found.push(`${spec.id.padEnd(14)} ${kind.padEnd(10)} ${who.padEnd(8)} ${a.toFixed(2)}-${b.toFixed(2)}  ${note}`);
  const cam = spec.stage3d.cam;
  cam.forEach((k, i) => {
    if (!i) return;
    const [a, b] = [at(cam[i - 1].at), at(k.at)];
    if (b < a - 1e-3) add("cam-order", "camera", a, b, `key ${i + 1} (${k.at}) comes before key ${i} (${cam[i - 1].at})`);
    else if (!k.cut && b > a) {
      const turn = Math.abs((k.yaw ?? 0) - (cam[i - 1].yaw ?? 0));
      if (turn / (b - a) > 70) add("cam-whip", "camera", a, b, `${turn.toFixed(0)} degrees`);
    }
  });
  const cuts = cam.filter((k) => k.cut).map((k) => ({ t: at(k.at), k }));
  // only when a real frame falls in the gap (30 fps)
  const frameIn = (a, b) => Math.ceil(a * 30 - 1e-6) / 30 < b - 1e-6;
  const after = (t) => cuts.find((c) => t > c.t && t <= c.t + 0.12 && frameIn(c.t, t));
  const props = {};
  for (const k of spec.setKeys ?? []) {
    const t = at(k.at);
    for (const [key, v] of Object.entries(k)) {
      if (typeof v !== "number") continue;
      const p = props[key];
      const c = p && Math.abs(v - p.v) > 1e-6 && t - p.t < 0.06 ? after(t) : null;
      if (c) add("late-prop", key, c.t, t, `${p.v} -> ${v} comes ${((t - c.t) * 1000).toFixed(0)} ms after the cut`);
      const e = p && Math.abs(v - p.v) > 1e-6 && t - p.t < 0.06 ? cuts.find((x) => Math.abs(x.t - t) < 0.05 && frameIn(p.t + 0.001, Math.min(t, x.t))) : null;
      if (e) add("early-prop", key, p.t, e.t, `${p.v} -> ${v} already shows in the last frame before the cut`);
      props[key] = { t, v };
    }
  }
  for (const ac of spec.stage3d.actors ?? []) {
    let pose;
    for (const [i, k] of ac.keys.entries()) {
      if (!k.pose) continue;
      const twin = ac.keys.slice(i + 1).find((q) => q.pose);
      if (twin?.pose === k.pose && at(twin.at) - at(k.at) < 0.03) { pose = k.pose; continue; }
      const t = at(k.at), c = cuts.find((x) => t >= x.t - 0.03 && t <= x.t + 0.15 && t + Math.max(0.04, k.blend ?? 0.5) > x.t + 0.02);
      const me = c && E.actorPlace({ keys: ac.keys.map((q) => ({ ...q, t: at(q.at) })) }, c.t + 0.02);
      const near = me && Math.hypot((c.k.x ?? 0) - me.x, (c.k.z ?? 0) - me.z) < 260;
      if (pose && k.pose !== pose && !k.jump && near) add("late-pose", ac.id, c.t, t + (k.blend ?? 0.5), `${pose} -> ${k.pose} blends across the cut`);
      pose = k.pose;
    }
  }
  for (const ac of spec.stage3d.actors ?? []) {
    const from = ac.from !== undefined ? at(ac.from) : 0;
    const until = ac.until !== undefined ? at(ac.until) : scene.seconds;
    const keys = ac.keys;
    const motionAt = (t) => { let m; for (const k of keys) if (at(k.at) <= t + 1e-3 && k.motion) m = k.motion; return m ?? "idle"; };
    const seg = (has) => keys.filter(has).map((k) => ({ t: at(k.at), k }));
    const on = (a, b) => Math.min(b, until) - Math.max(a, from);
    const yaw = seg((k) => k.yaw !== undefined);
    for (let i = 1; i < yaw.length; i++) {
      const [p, q] = [yaw[i - 1], yaw[i]];
      const d = Math.abs(q.k.yaw - p.k.yaw);
      const m = motionAt(p.t);
      if (d > 25 && on(p.t, q.t) > 0.9 && m !== "walk" && m !== "run") add("slow-turn", ac.id, p.t, q.t, `${p.k.yaw} -> ${q.k.yaw} over ${(q.t - p.t).toFixed(1)} s`);
    }
    const pos = seg((k) => k.x !== undefined || k.z !== undefined);
    for (let i = 1; i < pos.length; i++) {
      const [p, q] = [pos[i - 1], pos[i]];
      const d = Math.hypot((q.k.x ?? p.k.x ?? 0) - (p.k.x ?? 0), (q.k.z ?? p.k.z ?? 0) - (p.k.z ?? 0));
      if (d < 10 || on(p.t, q.t) <= 0.08) continue;
      const m = motionAt(p.t);
      const v = d / Math.max(0.01, q.t - p.t);
      if (m !== "walk" && m !== "run") add("slide", ac.id, p.t, q.t, `${d.toFixed(0)} units, motion ${m}`);
      else if (v > (m === "run" ? 1100 : 420)) add("too-fast", ac.id, p.t, q.t, `${v.toFixed(0)} units/s, ${m}`);
    }
    // where the body really faces against where it goes, sampled (a jump between two shots is not a walk)
    const num = { keys: keys.map((k) => ({ ...k, t: at(k.at) })) };
    const STEP = 0.02;
    let run0 = null, worst = 0;
    const flush = (t) => { if (run0 !== null && t - run0 >= 0.04 - 1e-6) add("crab", ac.id, run0, t, `up to ${worst.toFixed(0)} degrees off its own path`); run0 = null; worst = 0; };
    for (let t = Math.max(0, from); t <= Math.min(scene.seconds, until) - STEP; t += STEP) {
      const m = motionAt(t);
      const [p, q] = [E.actorPlace(num, t), E.actorPlace(num, t + STEP)];
      const v = Math.hypot(q.x - p.x, q.z - p.z) / STEP;
      const off = Math.abs((((Math.atan2(q.x - p.x, q.z - p.z) * 180) / Math.PI - p.yaw + 900) % 360) - 180);
      if ((m === "walk" || m === "run") && v > 60 && v < 1500 && off > 35) { run0 ??= t; worst = Math.max(worst, off); } else flush(t);
    }
    flush(Math.min(scene.seconds, until));
  }
});
console.log(found.length ? found.join("\n") : "clean");
console.log(`\n${found.length} finding(s) in ${epId}`);
process.exit(found.length ? 1 : 0);
