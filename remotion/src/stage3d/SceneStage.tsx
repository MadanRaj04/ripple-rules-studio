import React from "react";
import { easeFn, resolveAt } from "../engine/timing";
import { speechEnergy } from "../character/motion";
import type { At, Cam3Key, SceneSpec, TimedScene } from "../engine/types";
import { useUid } from "../world/uid";
import { actorItem, type Actor3 } from "./actor3d";
import { ROOMS } from "./rooms";
import type { RoomBuild, RoomOpts } from "./rooms/kit";
import { Stage, basis, project, track, type Cam3, type Ease, type V3 } from "./stage";
import { recallOver, ReplayFrame, RecallPopsLayer } from "./recall";

/**
 * A 3D episode scene (`scene.stage3d`): the room, the keyed camera and the 3D-rigged actors, all timed by the
 * scene's word anchors. The 2D engine still draws the HUD, overlays, inserts, captions and audio on top.
 *
 * Camera keys ease from one to the next (each move eases with the key it ends on); a key with `cut: true` is a
 * hard cut: the camera holds the previous key until then and jumps. `zoom` (the 2D camera's zoom, which carries
 * punch-ins and the slow retention creep) narrows the field of view.
 */
type Props = { spec: SceneSpec; timing: TimedScene; t: number; opts: RoomOpts; zoom: number };

/** speakers that are another age of the same person (EP06): their lines move that actor's mouth too */
const SPEAKS_AS: Record<string, string> = { pip_kid: "pip", theo_old: "npc_a" };

const FIELDS = ["x", "y", "z", "yaw", "pitch", "fov", "roll"] as const;

type Anchors = NonNullable<RoomBuild["anchors"]>;
/** a two-hand grip at time t (with its keyed height, or on a prop's bar), or undefined outside its from..until
 *  window or when the prop it holds isn't there */
export const gripAt = (grip: NonNullable<NonNullable<NonNullable<SceneSpec["stage3d"]>["actors"]>[number]["grip"]>, timing: TimedScene, t: number, anchors?: Anchors): { f: number; w: number; y: number; c?: V3; r?: V3 } | undefined => {
  const a = { grip };
  const g0 = a.grip.from !== undefined ? resolveAt(a.grip.from, timing) : -Infinity;
  const g1 = a.grip.until !== undefined ? resolveAt(a.grip.until, timing) : Infinity;
  if (t < g0 || t >= g1) return undefined;
  if (a.grip.anchor) {
    const an = anchors?.[a.grip.anchor];
    return an ? { f: 0, w: a.grip.w, y: 0, c: an.p, r: an.r ?? [1, 0, 0] } : undefined;
  }
  const yk = a.grip.y ?? 200;
  let y = typeof yk === "number" ? yk : yk[0]?.v ?? 200;
  if (typeof yk !== "number") {
    const ks = yk.map((q) => ({ s: resolveAt(q.at, timing), v: q.v })).sort((p, q) => p.s - q.s);
    for (let i = 0; i < ks.length; i++) {
      if (t >= ks[i].s) y = ks[i].v;
      if (i + 1 < ks.length && t >= ks[i].s && t < ks[i + 1].s) {
        const u = (t - ks[i].s) / Math.max(0.01, ks[i + 1].s - ks[i].s);
        y = ks[i].v + (ks[i + 1].v - ks[i].v) * u * u * (3 - 2 * u);
      }
    }
  }
  return { f: a.grip.f ?? 0, w: a.grip.w, y };
};

/** where a hold's hand is at time t (and how far it has reached, k 0..1), or undefined when it isn't holding:
 *  a fixed point, a moving one (`to`), keyed waypoints (`keys`) or a prop's grab point (`anchor`) */
export const holdAt = (hold: NonNullable<NonNullable<SceneSpec["stage3d"]>["actors"]>[number]["hold"], timing: TimedScene, t: number, anchors?: Anchors): { p: [number, number, number]; k: number } | undefined => {
  const a = { hold: hold! };
  const h0 = a.hold.from !== undefined ? resolveAt(a.hold.from, timing) : -Infinity;
  const h1 = a.hold.until !== undefined ? resolveAt(a.hold.until, timing) : Infinity;
  const k = Math.max(0, Math.min(1, Math.min((t - h0) / 0.25, (h1 - t) / 0.25)));
  if (k <= 0) return undefined;
  if (a.hold.anchor) {
    const an = anchors?.[a.hold.anchor];
    return an ? { p: an.p, k } : undefined;
  }
  const at = a.hold.at ?? [0, 0, 0];
  // keyed waypoints: rest, move on a word, rest (the hand pushing through a mug and back)
  if (a.hold.keys?.length) {
    const ks = a.hold.keys.map((q) => ({ t: resolveAt(q.at, timing), p: q.p, ease: q.ease }));
    let p = ks[0].p;
    for (let i = 1; i < ks.length; i++) {
      if (t <= ks[i - 1].t) break;
      if (t >= ks[i].t) { p = ks[i].p; continue; }
      const e = easeFn(ks[i].ease)((t - ks[i - 1].t) / Math.max(0.01, ks[i].t - ks[i - 1].t));
      const A = ks[i - 1].p;
      const Bp = ks[i].p;
      p = [A[0] + (Bp[0] - A[0]) * e, A[1] + (Bp[1] - A[1]) * e, A[2] + (Bp[2] - A[2]) * e];
      break;
    }
    return { p, k };
  }
  // a moving hold: the hand travels from `at` to `to` between from and until (a hand pushing through)
  const to = a.hold.to;
  if (!to || !isFinite(h0) || !isFinite(h1)) return { p: at, k };
  const u = Math.max(0, Math.min(1, (t - h0) / Math.max(0.01, h1 - h0)));
  const e = a.hold.linear ? u : u * u * (3 - 2 * u);
  const p: [number, number, number] = [at[0] + (to[0] - at[0]) * e, at[1] + (to[1] - at[1]) * e, at[2] + (to[2] - at[2]) * e];
  return { p, k };
};

export const sampleCam3 = (keys: Cam3Key[], timing: TimedScene, t: number, opts: RoomOpts = {}): { cam: Cam3; dof?: { focus: number; blur: number } } => {
  // a riding key's z is relative to a moving set value, read now (so the camera travels with the vehicle)
  const ks = keys.map((k, i) => ({ ...k, z: k.z + (k.ride ? Number(opts[k.ride] ?? 0) : 0), t: resolveAt(k.at, timing), i })).sort((a, b) => a.t - b.t || a.i - b.i);
  let i = 0;
  while (i + 1 < ks.length && ks[i + 1].t <= t) i++;
  const a = ks[i];
  const b = ks[i + 1];
  const moving = b && !b.cut && t > a.t;
  const val = (k: (typeof ks)[number], f: (typeof FIELDS)[number]) => (f === "fov" ? (k.fov ?? 45) : f === "roll" ? (k.roll ?? 0) : k[f]);
  const cam = {} as Cam3;
  for (const f of FIELDS) cam[f] = moving ? track(t, [[a.t, val(a, f)], [b.t, val(b, f), b.ease ?? "inOut"]]) : val(a, f);
  let dof: { focus: number; blur: number } | undefined;
  if (a.focus !== undefined) {
    const fb = moving && b.focus !== undefined ? track(t, [[a.t, a.focus], [b.t, b.focus, b.ease ?? "inOut"]]) : a.focus;
    const bb = moving && b.blur !== undefined ? track(t, [[a.t, a.blur ?? 0], [b.t, b.blur, b.ease ?? "inOut"]]) : (a.blur ?? 5);
    dof = { focus: fb, blur: bb };
  }
  return { cam, dof };
};

/** everyone on stage at time t, with their ages, holds and props resolved (a head stuck through bars is two items). The
 *  picture and the layering check (scripts/sort-debug.mjs) both use this, so the check sees what is drawn */
export const stageActors = (s3: NonNullable<SceneSpec["stage3d"]>, timing: TimedScene, t: number, opts: RoomOpts, anchors?: Anchors): Actor3[] => {
  const when = (w: At | undefined, dflt: number) => (w !== undefined ? resolveAt(w, timing) : dflt);
  const during = (w: { from?: At; until?: At }) => t >= when(w.from, -Infinity) && t < when(w.until, Infinity);
  // from EP06 on hands are drawn at a person's real size (11.5 units to the edge of the palm); EP04 and EP05 are out already
  const palm = (s3.actors ?? []).some((a) => a.age !== undefined || a.carry) ? 11.5 : undefined;
  return (s3.actors ?? []).filter(during).flatMap((a, idx) => {
    const keys = a.keys.map(({ at, ride, ...k }) => ({ ...k, z: k.z !== undefined && ride ? k.z + Number(opts[ride] ?? 0) : k.z, t: resolveAt(at, timing) }));
    let speakFlag = false;
    for (const rk of keys) if (rk.speak !== undefined && rk.t <= t) speakFlag = rk.speak;
    const activeLine =
      timing.lines.find((l) => (speakFlag || (l.speaker !== undefined && (l.speaker === a.id || SPEAKS_AS[l.speaker] === a.id))) && t >= l.start && t <= l.start + l.dur) ?? null;
    const sp = speechEnergy(t, activeLine, a.seed ?? idx + 1);
    const keyed = (v: number | { at: At; v: number; ease?: Ease }[] | undefined) =>
      typeof v === "object" ? track(t, v.map((k) => [resolveAt(k.at, timing), k.v, k.ease ?? "linear"])) : v;
    const hold = a.hold ? holdAt(a.hold, timing, t, anchors) : undefined;
    const actor: Actor3 = {
      id: a.id,
      look: a.look,
      seed: a.seed,
      scale: a.scale,
      age: keyed(a.age),
      seatY: a.seatY,
      bedY: a.bedY,
      ground: keyed(a.ground),
      headOnly: a.headOnly,
      carry: a.carry?.find(during),
      palm,
      elbowsOut: a.onTable !== undefined,
      handed: a.handed ?? (a.carry ? 1 : undefined),
      note: a.note !== undefined && t >= resolveAt(a.note, timing),
      hold: hold ? { ...hold, pen: a.hold!.pen, other: a.hold!.other } : undefined,
      typing: a.typing ? during(a.typing) : undefined,
      phase: a.phase && during(a.phase) ? { p: a.phase.p, n: a.phase.n } : undefined,
      grip: a.grip ? gripAt(a.grip, timing, t, anchors) : undefined,
      speaking: sp.mouth,
      headNod: sp.headNod,
      keys,
    };
    const bars = a.stuck && during(a.stuck) ? a.stuck : null;
    return bars ? (["body", "head"] as const).map((part) => ({ ...actor, split: { part, p: bars.p, n: bars.n } })) : a.onTable !== undefined ? [actor, { ...actor, armsOver: a.onTable }] : [actor];
  });
};

export const SceneStage: React.FC<Props> = ({ spec, timing, t, opts, zoom }) => {
  const u = useUid();
  const s3 = spec.stage3d!;
  const room = ROOMS[s3.room];
  if (!room) throw new Error(`stage3d: no room "${s3.room}" (src/stage3d/rooms)`);
  const built = room(opts, t, u);
  const { cam: c0, dof } = sampleCam3(s3.cam, timing, t, opts);
  // a hand-held operator: slow, layered, never a loop
  const h = s3.handheld ?? 1;
  const cam: Cam3 = {
    ...c0,
    x: c0.x + (Math.sin(t * 0.47) * 3 + Math.sin(t * 1.21 + 1.3) * 1.2) * h,
    y: c0.y + (Math.cos(t * 0.39) * 2.2 + Math.sin(t * 1.07 + 0.4) * 0.8) * h,
    yaw: c0.yaw + (Math.sin(t * 0.31 + 0.7) * 0.22 + Math.sin(t * 0.83) * 0.08) * h,
    pitch: c0.pitch + (Math.cos(t * 0.27 + 1.9) * 0.18 + Math.sin(t * 0.91 + 2.2) * 0.06) * h,
    // zoom (punch-ins, retention creep) narrows the lens
    fov: (2 * Math.atan(Math.tan(((c0.fov ?? 45) * Math.PI) / 360) / Math.max(0.2, zoom)) * 180) / Math.PI,
  };
  const B = basis(cam);
  const lampP = built.lamp ? project(B, built.lamp.at) : null;
  const light = built.lamp ? { x: lampP?.s[0] ?? (built.lamp.at[0] < cam.x ? -4000 : 6000), color: built.lamp.color, strength: built.lamp.strength } : undefined;

  const items = [...built.items, ...stageActors(s3, timing, t, opts, built.anchors).map((a) => actorItem(a, t, light))];

  // the sky: a gradient pinned to the true horizon, so it moves with every tilt
  const horizon = 540 - B.f * Math.tan((cam.pitch * Math.PI) / 180);
  const [s0, s1, s2] = built.sky;
  const backdrop = (
    <>
      <defs>
        <linearGradient id={`s3sky${u}`} gradientUnits="userSpaceOnUse" x1={0} y1={horizon - 1400} x2={0} y2={horizon + 60}>
          <stop offset="0%" stopColor={s0} />
          <stop offset="62%" stopColor={s1} />
          <stop offset="100%" stopColor={s2} />
        </linearGradient>
        {built.defs}
      </defs>
      <rect x={-300} y={-300} width={2520} height={1680} fill={`url(#s3sky${u})`} />
    </>
  );
  const over = [...(built.over ?? []), ...recallOver(s3, timing, t)];
  const overlay = (
    <>
      {built.glow?.(B)}
      <ReplayFrame s3={s3} timing={timing} t={t} />
      <RecallPopsLayer s3={s3} timing={timing} t={t} />
    </>
  );
  return <Stage cam={cam} backdrop={backdrop} under={built.under} items={items} over={over} dof={dof} overlay={overlay} fog={built.fog} />;
};
