#!/usr/bin/env node
/**
 * Why is something drawn over something it should be behind? The 3D stage's painter's sort, made visible.
 *
 *   node scripts/sort-debug.mjs no-sleep drop@L3+1.2 [--near=x,y,z,r]
 *     lists the items in the order they are drawn at that moment, every pair drawn against its box test (a cycle
 *     the sort had to break by distance), and the cycle behind each. --near keeps only items within r of a point.
 *   node scripts/sort-debug.mjs no-sleep --scan [--step=0.5] [--scene=tram]
 *     samples every stage3d scene (or one) every `step` seconds and prints the moments with broken pairs.
 *     Run it before rendering a 3D episode: any line it prints is a frame where something may draw in the wrong
 *     layer (a roof under the seats, a person behind a wall).
 *
 * Each item is shown by its bounds, its first drawable's kind and fill, and actor/seat flags.
 */
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const [epId, ask] = args.filter((a) => !a.startsWith("--"));
const opt = (k) => (args.find((a) => a.startsWith(`--${k}=`)) ?? "").slice(k.length + 3);
const near = opt("near").split(",").map(Number);
const scan = args.includes("--scan");
const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".sd-"));
const out = path.join(tmp, "s.mjs");
await build({
  stdin: {
    contents: `export { EPISODES } from "./src/episodes/index"; export { resolveTiming, resolveAt, sampleNumber } from "./src/engine/timing";
export { ROOMS } from "./src/stage3d/rooms"; export { sampleCam3, stageActors } from "./src/stage3d/SceneStage"; export { actorItem, actorPlace, nearSide, REACH_MISSES } from "./src/stage3d/actor3d";
export { basis, orderItems, sortInternals } from "./src/stage3d/stage";`,
    resolveDir: root,
    loader: "ts",
  },
  bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "error", jsx: "automatic",
  external: ["remotion", "@remotion/*", "react", "react-dom"],
});
const E = await import(pathToFileURL(out).href);
fs.rmSync(tmp, { recursive: true, force: true });
const mf = path.join(root, "public", "episodes", epId, "vo", "manifest.json");
const manifest = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : null;
const ep = E.EPISODES[epId];
const timing = E.resolveTiming(ep, manifest);
const { pairOrder, autoBounds, hullsOverlap } = E.sortInternals;
const r = (v) => Math.round(v);

const label = (it) => {
  const b = autoBounds(it);
  const d0 = it.draw[0] ?? {};
  return `${it.name ?? d0.kind ?? "?"}${d0.fill ? " " + d0.fill : ""}${it.seat ? " seat" : ""}${it.actor ? " actor" : ""} [${b ? b.map((p) => p.map(r).join(",")).join(" → ") : "no bounds"}]`;
};

/** the scene's items and camera at time t, sorted, with every "drawn before" test */
const analyse = (si, t) => {
  const spec = ep.scenes[si];
  const sc = timing.scenes[si];
  const opts = { ...(spec.setProps ?? {}) };
  const sk = spec.setKeys ?? [];
  const anim = new Set();
  sk.forEach((k) => Object.keys(k).forEach((p) => p !== "at" && p !== "ease" && anim.add(p)));
  anim.forEach((p) => (opts[p] = E.sampleNumber(sk, p, t, sc, Number(opts[p] ?? 0))));
  const s3 = spec.stage3d;
  const built = E.ROOMS[s3.room](opts, t, "d");
  const { cam } = E.sampleCam3(s3.cam, sc, t, opts);
  const B = E.basis(cam);
  const actors = E.stageActors(s3, sc, t, opts, built.anchors);
  const items = [...built.items, ...actors.map((a) => Object.assign(E.actorItem(a, t), { name: a.split ? `${a.id} (${a.split.part})` : a.armsOver !== undefined ? `${a.id} (hands)` : a.id }))];
  // which of the body's hands has the phone or the pen
  const hands = actors.filter((a) => a.carry).map((a) => {
    const p = E.actorPlace(a, t);
    return { id: a.id, kind: a.carry.kind, hand: E.nearSide(p.x, p.z, p.yaw, cam, a.handed) * (a.carry.hand === "B" ? -1 : 1) };
  });
  const sorted = E.orderItems(B, items);
  const c = [cam.x, cam.y, cam.z];
  const n = sorted.length;
  const before = sorted.map(() => []);
  const broken = [];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const A = sorted[i], Bj = sorted[j];
      if (!A.b || !Bj.b) continue;
      if (A.rect && Bj.rect && (A.rect[2] < Bj.rect[0] || Bj.rect[2] < A.rect[0] || A.rect[3] < Bj.rect[1] || Bj.rect[3] < A.rect[1])) continue;
      if (A.hull && Bj.hull && !hullsOverlap(A.hull, Bj.hull)) continue;
      const f = pairOrder(A.it, A.b, Bj.it, Bj.b, c);
      if (f > 0) {
        before[j].push(i);
        broken.push([i, j]);
      } else if (f < 0) before[i].push(j);
    }
  return { cam, sorted, before, broken, hands };
};

const at3 = (p) => `[${p.map((v) => Math.round(v)).join(", ")}]`;
if (scan) {
  const step = Number(opt("step") || 0.5);
  const only = opt("scene");
  let total = 0;
  ep.scenes.forEach((s, si) => {
    if (!s.stage3d || (only && s.id !== only)) return;
    const sc = timing.scenes[si];
    let hits = 0;
    const had = new Map();
    for (let t = 0; t < sc.seconds; t += step) {
      E.REACH_MISSES.length = 0;
      const { broken, sorted, hands } = analyse(si, t);
      for (const h of hands) {
        const was = had.get(h.id + h.kind);
        if (was !== undefined && was !== h.hand) {
          hits++;
          console.log(`${s.id}@${t.toFixed(2)}  ${h.id}'s ${h.kind} changes hands (${h.hand > 0 ? "left to right" : "right to left"}): keep the camera on the same side of the body, set \`handed\`, or the carry's \`hand\``);
        }
        had.set(h.id + h.kind, h.hand);
      }
      // a hand that can't reach what it holds hangs in the air beside it (lesson 143)
      const miss = new Map();
      for (const m of E.REACH_MISSES) if (!miss.has(m.id + m.kind) || miss.get(m.id + m.kind).short < m.short) miss.set(m.id + m.kind, m);
      for (const m of miss.values()) {
        hits++;
        console.log(`${s.id}@${t.toFixed(2)}  ${m.id}'s hand can't reach its ${m.kind}: short by ${m.short.toFixed(0)} (move the actor closer, lean him in, or move the prop); shoulder ${at3(m.S)}, arm ${(Math.hypot(m.T[0] - m.S[0], m.T[1] - m.S[1], m.T[2] - m.S[2]) - m.short).toFixed(0)}, reaching for ${at3(m.T)}`);
      }
      if (!broken.length) continue;
      hits++;
      const [i, j] = broken[0];
      console.log(`${s.id}@${t.toFixed(2)}  ${broken.length} broken pair(s), e.g. ${label(sorted[i].it)}  under  ${label(sorted[j].it)}`);
    }
    total += hits;
    if (!hits) console.log(`${s.id}: clean`);
  });
  console.log(total ? `\n${total} problem(s): broken pairs (inspect with  node scripts/sort-debug.mjs ${epId} <scene>@<t>) or hands out of reach` : "\nNo sort cycles, every hand reaches.");
  process.exit(total ? 1 : 0);
}

const [sid, at = "0"] = ask.split("@");
const si = ep.scenes.findIndex((s) => s.id === sid);
if (si < 0) throw new Error(`no scene ${sid}`);
const t = E.resolveAt(/^[\d.]+$/.test(at) ? Number(at) : at, timing.scenes[si]);
const { cam, sorted, before, broken } = analyse(si, t);
const keep = (it) => {
  if (near.length < 4) return true;
  const b = autoBounds(it);
  if (!b) return false;
  const dx = Math.max(b[0][0] - near[0], 0, near[0] - b[1][0]);
  const dy = Math.max(b[0][1] - near[1], 0, near[1] - b[1][1]);
  const dz = Math.max(b[0][2] - near[2], 0, near[2] - b[1][2]);
  return Math.hypot(dx, dy, dz) <= near[3];
};
console.log(`${ask}: t ${t.toFixed(2)} s, camera x ${r(cam.x)} y ${r(cam.y)} z ${r(cam.z)} yaw ${r(cam.yaw)} pitch ${r(cam.pitch)}`);
sorted.forEach((e, i) => keep(e.it) && console.log(String(i).padStart(4), label(e.it)));
console.log("\npairs drawn against their box test (cycles broken by distance):");
const shownB = broken.filter(([i, j]) => keep(sorted[i].it) || keep(sorted[j].it));
shownB.forEach(([i, j]) => console.log(`  #${i} drawn under #${j}, but it is in front:\n     ${label(sorted[i].it)}\n     ${label(sorted[j].it)}`));
if (!shownB.length) console.log("  none");
// the cycle behind the first few broken pairs: a chain of "drawn before" tests from #j back round to #i
shownB.slice(0, 4).forEach(([i, j]) => {
  const prev = new Map([[i, -1]]);
  const q = [i];
  // i must come after j (it is in front); find the chain i -> ... -> j of "before" edges that forced i first
  while (q.length && !prev.has(j)) {
    const u = q.shift();
    for (const v of before[u]) if (!prev.has(v)) { prev.set(v, u); q.push(v); }
  }
  if (!prev.has(j)) return console.log(`\nno cycle found for #${i} / #${j}`);
  const path = [];
  for (let v = j; v !== -1; v = prev.get(v)) path.push(v);
  console.log("\ncycle (each must be drawn before the next; the last is in front of the first):");
  path.reverse().forEach((v) => console.log("   #" + v, label(sorted[v].it)));
});
