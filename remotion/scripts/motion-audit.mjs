#!/usr/bin/env node
/**
 * Motion audit: steps every actor and keyed prop of an episode at 30 fps through the real engine
 * (poses, springs, grips, hang pull) and lists anything a viewer would read as a glitch:
 *
 *   teleport   body moves faster than anyone could (or jumps between frames)
 *   jerk       velocity changes abruptly (a move that starts/stops with no ease)
 *   spin       body rotates too fast
 *   arm-snap   a hand whips toward or away from something
 *   elbow-flip an elbow pops to the other side of the arm
 *   arm-hidden a hand sits behind the head, so the figure reads as armless
 *   pulled     a grip drags the body far from where it was keyed (the keys are in the wrong place)
 *   sit-air    sitting pose while not on the floor, or while moving up/down
 *   walk-air   walking/running motion while floating or weightless
 *   prop-jump  a prop jumps or changes speed abruptly
 *   no-reach   a grip's target is farther than the arm: the fist hangs in the air next to it
 *
 *   node scripts/motion-audit.mjs gravity-off-24h [--scene=id] [--all]
 *
 * Landings keyed with the `drop` ease are expected to stop hard and are not reported as jerks.
 * Exit code 1 when anything is found (so it can gate a render).
 */
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const epId = process.argv[2] ?? "gravity-off-24h";
const only = process.argv.find((a) => a.startsWith("--scene="))?.split("=")[1];
const gripsMode = process.argv.includes("--grips");

const entry = `
import { EPISODES } from "./src/episodes/index";
import { resolveTiming, resolveAt, sampleNumber } from "./src/engine/timing";
import { solveActor, propFrame } from "./src/engine/Entities";
import { gravityAt } from "./src/engine/physics";
import { SETS } from "./src/world/sets";
export { EPISODES, resolveTiming, resolveAt, sampleNumber, solveActor, propFrame, gravityAt, SETS };
`;
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".aud-"));
const out = path.join(tmp, "aud.mjs");
await build({
  stdin: { contents: entry, resolveDir: root, loader: "ts" },
  bundle: true,
  format: "esm",
  platform: "node",
  outfile: out,
  logLevel: "error",
  jsx: "automatic",
  external: ["remotion", "@remotion/*", "react", "react-dom", "react/jsx-runtime"],
});
const E = await import(pathToFileURL(out).href);
fs.rmSync(tmp, { recursive: true, force: true });

const mf = path.join(root, "public", "episodes", epId, "vo", "manifest.json");
const manifest = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : null;
const ep = E.EPISODES[epId];
const timing = E.resolveTiming(ep, manifest);

const FPS = 30;
const DT = 1 / FPS;
// thresholds, in set pixels (1920×1080 frame at zoom 1)
const T = {
  teleport: 2400, // px/s
  jerk: 380, // change of velocity in one frame (px/s)
  spin: 320, // deg/s
  spinJerk: 160, // change of angular velocity in one frame (deg/s)
  arm: 1500, // hand speed relative to the shoulder (px/s)
  pull: 90, // px off the keyed path
  sitAir: 45, // hip above the floor (px)
  propJerk: 450,
};
const SIT = new Set(["floorSit", "sitKnees"]);
const WALK = new Set(["walk", "run"]);

const hyp = (x, y) => Math.hypot(x, y);
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
const fmtT = (t) => t.toFixed(2);

const findings = [];
let clock = 0;
ep.scenes.forEach((spec, si) => {
  const scene = timing.scenes[si];
  const start = clock;
  clock += scene.seconds;
  if (only && spec.id !== only) return;
  const n = Math.floor(scene.seconds * FPS);
  const set = E.SETS[spec.set];
  const lineAt = (t) => {
    const i = scene.lines.findIndex((l) => l.start <= t + 1e-3 && l.start + l.dur > t);
    return i;
  };
  const add = (who, kind, t, val, note = "") => findings.push({ scene: spec.id, start, who, kind, t, val, note, line: lineAt(t) });

  // windows where a drop ease lands (hard stops are expected there)
  const dropWindows = (keys) => {
    const w = [];
    keys.forEach((k, i) => {
      if (k.ease === "drop") {
        const a = i > 0 ? E.resolveAt(keys[i - 1].at, scene) : 0;
        const b = E.resolveAt(k.at, scene);
        w.push([a, b + 0.15]);
      }
    });
    return w;
  };
  const inside = (w, t) => w.some(([a, b]) => t >= a && t <= b);
  // a shake or burst hook marks an impact: a hard stop / bounce there is expected
  const impacts = (spec.hooks ?? []).filter((h) => h.type === "shake" || h.type === "burst").map((h) => {
    const a = E.resolveAt(h.at, scene);
    return [a - 0.12, a + 0.25];
  });

  if (gripsMode) {
    // where the body must be keyed so each hanging grip needs no pull
    for (const a of spec.actors ?? []) {
      const gk = a.keys.map((k) => ({ k, t: E.resolveAt(k.at, scene) })).filter((x) => x.k.grip !== undefined).sort((p, q) => p.t - q.t);
      gk.forEach((g, i) => {
        if (!g.k.grip) return;
        const next = gk[i + 1]?.t ?? scene.seconds;
        const t1 = Math.min(next - 0.02, g.t + 1.7);
        const r = E.solveActor(a, spec, t1, scene);
        const st = r.st;
        const p = r.pull ?? { x: 0, y: 0 };
        const off = Math.hypot(p.x, p.y);
        console.log(`  ${spec.id.padEnd(10)} ${a.id.padEnd(8)} grip@${String(g.k.at).padEnd(16)} t=${t1.toFixed(2)} keyed ${st.x.toFixed(0)},${st.y.toFixed(0)}  pull ${p.x.toFixed(0)},${p.y.toFixed(0)}${off > 25 ? "  → key x " + (st.x + p.x).toFixed(0) + ", y " + (st.y + p.y).toFixed(0) : "  ok"}`);
      });
    }
    return;
  }
  for (const a of spec.actors ?? []) {
    const drops = dropWindows(a.keys);
    const poseAt = (t) => {
      let p = null;
      let best = -1e9;
      for (const k of a.keys) {
        if (k.pose === undefined) continue;
        const kt = E.resolveAt(k.at, scene);
        if (kt <= t && kt >= best) {
          best = kt;
          p = k.pose;
        }
      }
      return p;
    };
    let prev = null;
    let prevV = null;
    let prevW = null;
    let prevCross = { F: 0, B: 0 };
    const hidN = { F: 0, B: 0 };
    for (let f = 0; f <= n; f++) {
      const t = f * DT;
      let r;
      try {
        r = E.solveActor(a, spec, t, scene);
      } catch (e) {
        add(a.id, "error", t, 0, String(e.message ?? e));
        break;
      }
      const op = a.keys.length ? E.sampleNumber(a.keys, "opacity", t, scene, 1) : 1;
      if (op < 0.2) {
        prev = null;
        prevV = null;
        continue;
      }
      const cur = { x: r.hipW.x, y: r.hipW.y, rot: r.frame.rot, sh: r.shoulderW, hF: r.hands.F, hB: r.hands.B };
      if (prev) {
        const v = { x: (cur.x - prev.x) / DT, y: (cur.y - prev.y) / DT };
        const w = wrap(cur.rot - prev.rot) / DT;
        const sp = hyp(v.x, v.y);
        if (sp > T.teleport) add(a.id, "teleport", t, sp);
        if (prevV && !inside(drops, t) && !inside(impacts, t)) {
          const dv = hyp(v.x - prevV.x, v.y - prevV.y);
          if (dv > T.jerk) add(a.id, "jerk", t, dv);
        }
        if (Math.abs(w) > T.spin) add(a.id, "spin", t, Math.abs(w));
        if (prevW !== null && Math.abs(w - prevW) > T.spinJerk) add(a.id, "spin", t, Math.abs(w - prevW), "sudden");
        for (const h of ["F", "B"]) {
          const hk = h === "F" ? "hF" : "hB";
          const rel = hyp(cur[hk].x - cur.sh.x - (prev[hk].x - prev.sh.x), cur[hk].y - cur.sh.y - (prev[hk].y - prev.sh.y)) / DT;
          if (rel > T.arm) add(a.id, "arm-snap", t, rel, h);
        }
        prevV = v;
        prevW = w;
        // sitting
        const pose = poseAt(t);
        const sitKey = a.keys.filter((k) => k.pose !== undefined && E.resolveAt(k.at, scene) <= t).map((k) => E.resolveAt(k.at, scene)).sort((p, q) => q - p)[0] ?? -9;
        if (SIT.has(pose) && t - sitKey > 1.0) {
          const floor = a.shadowY ?? set.floor ?? 1e9;
          const above = floor - cur.y;
          if (above > T.sitAir * r.frame.sy) add(a.id, "sit-air", t, above, pose);
          if (Math.abs(v.y) > 120) add(a.id, "sit-air", t, Math.abs(v.y), pose + " while moving");
        }
        const g = E.gravityAt(spec, scene, t);
        if (WALK.has(r.mo) && (!r.grounded || g < 0.3)) add(a.id, "walk-air", t, g, r.mo);
      }
      // elbows (IK arms only): which side of the shoulder→hand line the elbow is on
      for (const h of ["F", "B"]) {
        const el = h === "F" ? r.arms.elbowF : r.arms.elbowB;
        const hd = h === "F" ? r.arms.handF : r.arms.handB;
        if (!el || !hd) {
          prevCross[h] = 0;
          continue;
        }
        const sh = r.shoulderL;
        const ax = hd.x - sh.x;
        const ay = hd.y - sh.y;
        // signed distance of the elbow from the shoulder→hand line (a straight arm flips harmlessly)
        const d = (ax * (el.y - sh.y) - ay * (el.x - sh.x)) / (Math.hypot(ax, ay) || 1);
        const c = Math.abs(d) > 18 ? Math.sign(d) : 0;
        if (prevCross[h] && c && c !== prevCross[h]) add(a.id, "elbow-flip", t, Math.abs(d), h);
        if (c) prevCross[h] = c;
      }
      // a hand hidden behind the head reads as a missing arm
      // (an arm swinging past the face for a moment is fine; one parked there for 0.4 s is not)
      for (const h of ["F", "B"]) {
        hidN[h] = r.hidden?.[h] ? hidN[h] + 1 : 0;
        if (hidN[h] * DT > 0.4) add(a.id, "arm-hidden", t, hidN[h] * DT, h);
      }
      if (r.pull && hyp(r.pull.x, r.pull.y) > T.pull) add(a.id, "pulled", t, hyp(r.pull.x, r.pull.y));
      for (const h of ["F", "B"]) if ((r.short?.[h] ?? 0) > 20) add(a.id, "no-reach", t, r.short[h], h);
      prev = cur;
    }
  }

  // catching / letting go of a prop stops or starts it hard: expected (so does a landing marked by a burst or shake)
  const gripTimes = (id) => {
    const out = [];
    for (const a of spec.actors ?? []) for (const k of a.keys) {
      if (k.grip === undefined) continue;
      const t = E.resolveAt(k.at, scene);
      out.push([t - 0.15, t + 0.15]);
    }
    return id ? out : [];
  };
  (spec.props ?? []).forEach((p, i) => {
    if (!p.keys || p.keys.length < 2) return;
    const catches = gripTimes(p.id);
    let prev = null;
    let prevV = null;
    for (let f = 0; f <= n; f++) {
      const t = f * DT;
      const fr = E.propFrame(p, i + 1, t, scene);
      if (prev) {
        const v = { x: (fr.x - prev.x) / DT, y: (fr.y - prev.y) / DT };
        if (prevV) {
          const dv = hyp(v.x - prevV.x, v.y - prevV.y);
          const isDrop = p.keys.some((k) => k.ease === "drop");
          if (dv > T.propJerk && !isDrop && !inside(catches, t) && !inside(impacts, t)) add(p.id ?? `${p.kind}#${i}`, "prop-jump", t, dv);
        }
        prevV = v;
      }
      prev = fr;
    }
  });
  void start;
});

if (gripsMode) process.exit(0);
// group consecutive frames of the same issue
const groups = [];
for (const f of findings) {
  const g = groups.find((x) => x.scene === f.scene && x.who === f.who && x.kind === f.kind && x.note === f.note && f.t - x.to <= 0.15);
  if (g) {
    g.to = f.t;
    g.peak = Math.max(g.peak, f.val);
    g.frames++;
  } else groups.push({ ...f, from: f.t, to: f.t, peak: f.val, frames: 1 });
}
groups.sort((a, b) => a.start + a.from - (b.start + b.from));
const fmtClock = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
console.log(`Motion audit: ${epId}${manifest ? "" : " (estimated timing)"}\n`);
for (const g of groups) {
  console.log(
    `  ${fmtClock(g.start + g.from)}  ${g.scene.padEnd(12)} ${g.who.padEnd(11)} ${g.kind.padEnd(10)} ${fmtT(g.from)}–${fmtT(g.to)}s  peak ${g.peak.toFixed(0)}${g.note ? "  " + g.note : ""}${g.line >= 0 ? "  (L" + g.line + ")" : ""}`,
  );
}
const by = {};
for (const g of groups) by[g.kind] = (by[g.kind] ?? 0) + 1;
console.log(groups.length ? `\n${groups.length} issues: ${Object.entries(by).map(([k, v]) => `${k} ${v}`).join(", ")}` : "Clean: no glitches found.");
process.exit(groups.length ? 1 : 0);
