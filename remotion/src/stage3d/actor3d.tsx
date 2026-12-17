import React from "react";
import { shade, tint } from "../brand/color";
import { StickFigure, CharacterVisualState, Joints } from "../character/StickFigure";
import { BUILDS, POSES, PoseName, Motion, addPose, ageBuild, lerpPose, motionLayer, solve } from "../character/rig";
import { ExpressionName } from "../character/expressions";
import { LOOKS, Look, LookName } from "../character/looks";
import { blinkAmount, breathing, saccade } from "../character/motion";
import type { HandProp } from "../engine/types";
import { Basis, Ease, Item, V3, floorEllipse, project, track } from "./stage";
import { Held3, RoundHand, penGrip } from "./hold3d";
import { PhasePlane, PhaseSeam, phaseClip, phaseId, phaseSide } from "./phase";

/**
 * A character on the 3D stage, rigged in 3D.
 *
 * The rig's pose (joint angles) gives each joint in the body's own plane; the skeleton is then built in
 * the world: limbs on their own side of a body with real width and depth (shoulders at the edges of the
 * torso, hips apart), turned to the actor's yaw, feet on the floor or hip on the seat. Seated, the arms
 * are solved by 3D IK so the hands rest on the knees. Every joint goes through the real camera and the
 * body is drawn in a fixed LAYER ORDER worked out from which way the body faces the lens (never re-sorted
 * per frame by depth, which made hands and legs flicker in front of and behind the body):
 *   facing the lens:  far arm, far leg, hood, torso, near leg, head, near arm
 *   seated, facing:   hood, (far upper arm when turned well away), torso, far leg, near leg, far arm, head, near arm
 *   back to the lens: far arm, legs, torso, hood, head, near arm
 * Only the head is drawn by StickFigure (face, cap, hair).
 */
export type Actor3Key = {
  t: number;
  x?: number;
  z?: number;
  /** direction the body faces, degrees: 0 = away from the default camera (+z), 180 = toward it, 90 = +x */
  yaw?: number;
  /** the body is simply here from this key on (a camera cut): a walker's direction is not read across the jump. Without
   *  it the engine looks 0.08 s ahead, sees the next shot's place and spins a walker round for the last frames */
  jump?: boolean;
  /** lean back from upright about the hip, degrees: 90 = lying flat on the back (in a bed) */
  tilt?: number;
  pose?: PoseName;
  /** seconds the pose takes to blend in (default 0.5) */
  blend?: number;
  expr?: ExpressionName;
  motion?: Motion;
  ease?: Ease;
  visualState?: CharacterVisualState;
  speak?: boolean;
};
export type Actor3 = {
  id: string;
  look: LookName;
  keys: Actor3Key[];
  seed?: number;
  scale?: number;
  /** this person's age in years (EP06). Under twenty it sets the body: real height for the age, a nearly grown head on
   *  a small body, thin limbs, while the scarf stays the adult's. From the mid-thirties it greys the hair and draws
   *  lines (not on Pip, who has none). Leave it out for the look's own build. */
  age?: number;
  /** dialogue-synced mouth energy (0..1) and head nod delta (deg) passed from SceneStage */
  speaking?: number;
  headNod?: number;
  /** height of the hip joint when seated. Sitting actors' x/z is where the hip rests on the seat, so it must
   *  be over the seat, not in front of it. Default: the height that puts the feet flat on the floor (about
   *  86 for adults, a sofa cushion). */
  seatY?: number;
  /** hip height when lying (tilt 90): the top of a mattress, about 62 for a bed */
  bedY?: number;
  /** height of the floor under the actor (a lawn below a window); default 0 */
  ground?: number;
  /** draw only the head (the body is under a duvet) */
  headOnly?: boolean;
  /** the head is through a row of bars (plane point p, normal n toward the head): staged as two items, the head on
   *  one side and the body on the other, so the bars are drawn between them (SceneStage makes both) */
  split?: { part: "head" | "body"; p: V3; n: V3 };
  /** forearms and hands on a table top at this height: an extra item with only them, drawn over the table and what lies
   *  on it (a person sitting beyond a table is drawn under it as a whole, hands and all). SceneStage adds it */
  armsOver?: number;
  /** hands on a table: the elbows go out to the sides, above its top, instead of hanging down through it */
  elbowsOut?: boolean;
  /** an object held in one hand (hold3d.tsx) */
  carry?: { kind: HandProp; hand?: "F" | "B"; tip?: V3 };
  /** the palm's radius in units (default 9, the small round hands of EP04 and EP05; 11.5 from EP06 on) */
  palm?: number;
  /** a note pinned to the scarf, on the chest */
  note?: boolean;
  /** both hands hold a bar in front of the body (a mower's or a pram's handle): `f` ahead of the hip, `y` above
   *  the ground, hands `w` apart. The arms reach for it by IK, whatever the pose or the walk swing. */
  grip?: { f: number; y: number; w: number; c?: V3; r?: V3 };
  /** one hand on a world point (a pole, a rail), blended in by k */
  hold?: { p: V3; k: number; /** p is where the pen in this hand writes: the tip goes there */ pen?: boolean; /** the other hand lies here (it keeps the paper still) */ other?: V3 };
  /** both hands on a keyboard, going up and down by turns */
  typing?: boolean;
  /** the hand that keeps the phone or the pen whichever side the lens is on: 1 = right, -1 = left. Used while the camera
   *  sees the body's front or back; in profile the arm near the lens has it (SceneStage sets 1 for anyone who carries) */
  handed?: 1 | -1;
  /** passing through a surface: whatever is past this plane is hidden (head first into a wall), with a seam */
  phase?: PhasePlane;
};

/** the seated pose on the 3D stage: a slight forward lean, thighs sloping gently down to the knee (a person
 *  sinks into a sofa at the hip), shins straight down to the floor */
const SIT3 = { ...POSES.sit, lean: 6, hB: 72, kB: -76, hF: 70, kF: -73 };
/** poses drawn seated (the seat's hip height and SIT3's legs); only "sit" and "sitSleep" rest the hands on the knees */
const SEATED = new Set<PoseName>(["sit", "sitWatch", "sitPoint", "sitSleep", "sitDrive", "sitTable", "sitPhone"]);
const RESTING = new Set<PoseName>(["sit", "sitSleep"]);
/** poses that hold a phone to the ear */
/** poses that clutch the raised front knee with both hands */
const AT_KNEE = new Set<PoseName>(["kneeGrab"]);
const AT_EAR = new Set<PoseName>(["phoneEar", "sitPhone", "pistol"]);
const poseOf = (n: PoseName) => (n === "sit" ? SIT3 : SEATED.has(n) ? { ...POSES[n], hB: SIT3.hB, kB: SIT3.kB, hF: SIT3.hF, kF: SIT3.kF } : POSES[n]);

const num = (keys: Actor3Key[], k: "x" | "z" | "yaw" | "tilt", t: number, dflt: number) => {
  const ks = keys.filter((q) => q[k] !== undefined).map((q) => [q.t, q[k] as number, q.ease] as [number, number, Ease?]);
  return ks.length ? track(t, ks) : dflt;
};
const step = <T,>(keys: Actor3Key[], k: "pose" | "expr" | "motion", t: number, dflt: T): { v: T; prev: T; since: number; dur: number } => {
  let v = dflt;
  let prev = dflt;
  let since = -1e9;
  let dur = 0.5;
  for (const q of keys) {
    if (q[k] === undefined || q.t > t) continue;
    prev = v;
    v = q[k] as T;
    since = q.t;
    dur = q.blend ?? 0.5;
  }
  return { v, prev, since, dur };
};

export type Light3 = { x: number; color: string; strength?: number };

/* ---------------------------------------------------------------- small 3D vector kit */
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
const lerp3 = (a: V3, b: V3, k: number): V3 => add(a, mul(sub(b, a), k));

/** hands that can't reach the prop they hold (the hand stops short, in the air beside it). Filled while actors are
 *  built; scripts/sort-debug.mjs --scan (preflight) reads and clears it (lesson 143) */
export const REACH_MISSES: { id: string; kind: "hold" | "grip"; short: number; S: V3; T: V3 }[] = [];
const noteReach = (id: string, kind: "hold" | "grip", S: V3, T: V3, reach: number) => {
  const d = len(sub(T, S)) - reach;
  if (d > 6) REACH_MISSES.push({ id, kind, short: d, S, T });
};

/** two-bone IK: elbow and hand for a shoulder reaching for a target, the elbow bending toward `pole` */
const ik2 = (S: V3, T: V3, a: number, b: number, pole: V3): { elbow: V3; hand: V3 } => {
  const to = sub(T, S);
  const d = Math.max(Math.abs(a - b) + 1, Math.min(a + b - 0.5, len(to)));
  const dir = norm(to);
  const x = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a * a - x * x));
  const pn = norm(sub(pole, mul(dir, dot(pole, dir))));
  return { elbow: add(add(S, mul(dir, x)), mul(pn, h)), hand: add(S, mul(dir, d)) };
};

/** body proportions in 3D: dressed figures have a real torso; Pip is a stick figure (limbs off a line) */
const bodyOf = (look: Look) =>
  look.outfit ? { sw: 27, hw: 14, topW: 31, botW: 26, depth: 13, splay: 5 } : { sw: 7, hw: 6, topW: 0, botW: 0, depth: 0, splay: 3 };

type S2 = { x: number; y: number; z: number };
const f1 = (n: number) => n.toFixed(1);
const poly = (pts: { x: number; y: number }[]) => pts.map((c, j) => `${j ? "L" : "M"} ${f1(c.x)} ${f1(c.y)}`).join(" ");
/** the head is drawn this much lower than the rig's head joint, so it sits on the collar instead of floating */
const HEAD_DROP = 8;

/** where the body faces, and which of its sides (1 right, -1 left) the rig's front limbs are on for this camera */
export const nearSide = (x: number, z: number, yaw: number, cam: { x: number; z: number }, handed?: 1 | -1): 1 | -1 => {
  const ry = (yaw * Math.PI) / 180;
  const side = Math.cos(ry) * (cam.x - x) - Math.sin(ry) * (cam.z - z);
  const d = Math.hypot(cam.x - x, cam.z - z) || 1;
  if (handed && Math.abs(side / d) < 0.88) return handed;
  return side >= 0 ? 1 : -1;
};

/** the body's place and heading at time t */
export const actorPlace = (a: Pick<Actor3, "keys">, t: number): { x: number; z: number; yaw: number } => {
  const x = num(a.keys, "x", t, 0);
  const z = num(a.keys, "z", t, 0);
  // walking or running, the body faces where it is going: keyed yaw is only a guide (a yaw lerping from a start
  // key to an end key turned people sideways mid-run, "running the wrong way"); stopped, the key's yaw takes over
  const yawKey = num(a.keys, "yaw", t, 180);
  const travelMotion = step<Motion>(a.keys, "motion", t, "idle").v;
  const yaw = (() => {
    if (travelMotion !== "walk" && travelMotion !== "run") return yawKey;
    const dt = 0.08;
    let [t0, t1] = [t - dt, t + dt];
    a.keys.forEach((q, i) => {
      if (!q.jump) return;
      if (t >= q.t) t0 = Math.max(t0, q.t);
      else t1 = Math.min(t1, Math.max(t, a.keys[i - 1]?.t ?? t));
    });
    if (t1 - t0 < 1e-3) return yawKey;
    const dx = num(a.keys, "x", t1, 0) - num(a.keys, "x", t0, 0);
    const dz = num(a.keys, "z", t1, 0) - num(a.keys, "z", t0, 0);
    const speed = Math.hypot(dx, dz) / (t1 - t0);
    if (speed < 25) return yawKey;
    const heading = (Math.atan2(dx, dz) * 180) / Math.PI;
    const kk = Math.min(1, (speed - 25) / 50);
    const d = ((heading - yawKey + 540) % 360) - 180;
    return yawKey + d * kk;
  })();
  return { x, z, yaw };
};

export const actorItem = (a: Actor3, t: number, light?: Light3): Item => {
  const { x, z, yaw } = actorPlace(a, t);
  const seed = a.seed ?? 1;
  const look = LOOKS[a.look] as Look;
  const aged = a.age !== undefined ? ageBuild(a.age) : undefined;
  const L = aged ?? BUILDS[look.build ?? "adult"];
  const girth = aged?.girth ?? 1;
  // sleeves, trousers, hands and shoes shrink with a young body (1 for every fixed build)
  const lw = aged ? L.limbWidth / BUILDS.adult.limbWidth : 1;
  const o = look.outfit;
  const body0 = bodyOf(look);
  const body = girth === 1 ? body0 : { sw: body0.sw * girth, hw: body0.hw * girth, topW: body0.topW * girth, botW: body0.botW * girth, depth: body0.depth * girth, splay: body0.splay };
  const pose = step<PoseName>(a.keys, "pose", t, "stand");
  const motion = step<Motion>(a.keys, "motion", t, "idle").v;
  const expr = step<ExpressionName>(a.keys, "expr", t, "neutral").v;
  // pose changes blend over 0.5 s (stand -> sit is a sit-down, not a jump cut)
  const u = Math.max(0, Math.min(1, (t - pose.since) / Math.max(0.04, pose.dur)));
  const k = u * u * (3 - 2 * u);
  let p = lerpPose(poseOf(pose.prev), poseOf(pose.v), k);
  p = addPose(p, motionLayer(motion, t, seed).d);
  p = addPose(p, breathing(t, seed, motion === "idle" ? 1 : 0.3));
  // progressive visual state (exhaustion, frost, ageLevel) + speech head-nod micro-life
  const visField = (field: keyof CharacterVisualState) => {
    const ks = a.keys
      .filter((q) => typeof q.visualState?.[field] === "number")
      .map((q) => [q.t, q.visualState![field] as number, q.ease] as [number, number, Ease?]);
    return ks.length ? track(t, ks) : 0;
  };
  const exhaustion = visField("exhaustion");
  const frost = visField("frost");
  const ageLevel0 = visField("ageLevel");
  // greying and lines from the age: none at 33, all grey at 52
  const ageLevel = Math.max(ageLevel0, a.age !== undefined && o ? Math.max(0, Math.min(1, (a.age - 33) / 19)) : 0);
  const visualState: CharacterVisualState | undefined =
    exhaustion > 0 || frost > 0 || ageLevel > 0 ? { exhaustion, frost, ageLevel } : undefined;
  const headNod = a.headNod ?? 0;
  if (exhaustion > 0 || ageLevel > 0 || headNod !== 0) {
    // (the stoop is the keyed state's; a man in his fifties doesn't stoop because of his `age`)
    p = addPose(p, { lean: exhaustion * 5 + ageLevel0 * 7, head: exhaustion * 6 + ageLevel0 * 4 + headNod });
  }
  const inSet = (set: Set<PoseName>) => (set.has(pose.v) ? (set.has(pose.prev) ? 1 : k) : set.has(pose.prev) ? 1 - k : 0);
  const sitK = inSet(SEATED);
  const restK = inSet(RESTING);
  const earK = inSet(AT_EAR);
  const kneeK = inSet(AT_KNEE);
  const s = a.scale ?? 1;

  // body-plane skeleton, hip at the origin, y down
  const sk = solve(p, false, L);
  const standHip = Math.max(sk.footB.y, sk.footF.y);
  const sitSk = solve(SIT3, false, L);
  const seatHip = a.seatY ?? Math.max(sitSk.footB.y, sitSk.footF.y);
  const tilt = num(a.keys, "tilt", t, 0);
  const lieK = Math.max(0, Math.min(1, Math.abs(tilt) / 90));
  const g0 = a.ground ?? 0;
  const hipY0 = (standHip + (seatHip - standHip) * sitK) * s;
  const hipY = g0 + hipY0 + ((a.bedY ?? 62) - hipY0) * lieK;
  const ry = (yaw * Math.PI) / 180;
  const f: V3 = [Math.sin(ry), 0, Math.cos(ry)]; // forward
  const r: V3 = [Math.cos(ry), 0, -Math.sin(ry)]; // the body's right

  /** the skeleton in the world; `near` puts the rig's front limbs on the camera's side of the body */
  const build = (near: number, profile = 0) => {
    const W = (q: { x: number; y: number }, lat: number): V3 => [
      x + (f[0] * q.x + r[0] * lat * near) * s,
      hipY - q.y * s,
      z + (f[2] * q.x + r[2] * lat * near) * s,
    ];
    // seated knees part a little wider than the hips, feet tucked just inside the knees
    const kl = (q: { x: number; y: number }) => body.hw + Math.max(0, q.x) * (0.08 + 0.22 * sitK);
    const neck = W(sk.neck, 0);
    const headJ = W(sk.headC, 0);
    const pts = {
      hip: W(sk.hip, 0),
      neck,
      shoulder: W(sk.shoulder, 0),
      headC: add(headJ, mul(norm(sub(headJ, neck)), -HEAD_DROP * s)),
      shF: W(sk.shoulder, body.sw),
      shB: W(sk.shoulder, -body.sw),
      hipF: W(sk.hip, body.hw),
      hipB: W(sk.hip, -body.hw),
      kneeF: W(sk.kneeF, kl(sk.kneeF)),
      kneeB: W(sk.kneeB, -kl(sk.kneeB)),
      footF: W(sk.footF, kl(sk.kneeF) * (1 - 0.15 * sitK)),
      footB: W(sk.footB, -kl(sk.kneeB) * (1 - 0.15 * sitK)),
      // arms as posed by the rig, hanging a little out from the body
      elF: W(sk.elbowF, body.sw + body.splay),
      haF: W(sk.handF, body.sw + body.splay * 1.6),
      elB: W(sk.elbowB, -body.sw - body.splay),
      haB: W(sk.handB, -body.sw - body.splay * 1.6),
    };
    // seated and idle: hands rest on the knees (3D IK, elbows out and back)
    if (restK > 0 && (motion === "idle" || motion === "swing")) {
      const reach = (sh: V3, hp: V3, kn: V3, side: number) => {
        const target = add(lerp3(hp, kn, 0.78), [0, 9 * s, 0]);
        return ik2(sh, target, L.upperArm * s, L.foreArm * s, add(add(mul(r, side * near), mul(f, -0.6)), [0, -0.2, 0]));
      };
      const rf = reach(pts.shF, pts.hipF, pts.kneeF, 1);
      const rb = reach(pts.shB, pts.hipB, pts.kneeB, -1);
      pts.elF = lerp3(pts.elF, rf.elbow, restK);
      pts.haF = lerp3(pts.haF, rf.hand, restK);
      pts.elB = lerp3(pts.elB, rb.elbow, restK);
      pts.haB = lerp3(pts.haB, rb.hand, restK);
    }
    // lying back: the whole skeleton turns about the hip on the body's left-right axis (up tips to -forward)
    if (tilt) {
      const th = (tilt * Math.PI) / 180;
      const k: V3 = mul(r, -1);
      const c = Math.cos(th);
      const sn = Math.sin(th);
      const piv = pts.hip;
      for (const key of Object.keys(pts) as (keyof typeof pts)[]) {
        const v = sub(pts[key], piv);
        const kv = cross(k, v);
        const kd = dot(k, v) * (1 - c);
        pts[key] = add(piv, add(add(mul(v, c), mul(kv, sn)), mul(k, kd)));
      }
    }
    // a phone at the ear is held at the SIDE of the head (straight up from the shoulder it would cover the mouth)
    if (earK > 0) {
      const off = a.palm ? (a.palm + 1) * lw * s : 0;
      const ear = add(add(pts.headC, mul(r, near * (L.headR * 1.02 * s + off))), add(mul(f, (a.palm ? 2 - 34 * profile : -14) * s), [0, -(a.palm ? 18 : 12) * s, 0]));
      const q = ik2(pts.shF, ear, L.upperArm * s, L.foreArm * s, add(add(mul(r, near), mul(f, 0.5)), [0, -1.2, 0]));
      pts.elF = lerp3(pts.elF, q.elbow, earK);
      pts.haF = lerp3(pts.haF, q.hand, earK);
    }
    // both hands on the sore knee, one over the other
    if (kneeK > 0)
      for (const side of [1, -1]) {
        const tgt = add(pts.kneeF, add(mul(f, (side > 0 ? 6 : -2) * s), [0, (side > 0 ? 12 : 4) * s, 0]));
        const q = ik2(side > 0 ? pts.shF : pts.shB, tgt, L.upperArm * s, L.foreArm * s, add(mul(r, side * near), mul(f, -0.4)));
        if (side > 0) { pts.elF = lerp3(pts.elF, q.elbow, kneeK); pts.haF = lerp3(pts.haF, q.hand, kneeK); }
        else { pts.elB = lerp3(pts.elB, q.elbow, kneeK); pts.haB = lerp3(pts.haB, q.hand, kneeK); }
      }
    const pole = (sd: number): V3 => (a.elbowsOut ? add(mul(r, sd * near), add(mul(f, -0.35), [0, -0.3, 0])) : add(mul(r, sd * near), [0, -1, 0]));
    // hands on props are solved AFTER the tilt, from the tilted shoulders to the WORLD point, so a leaning body keeps
    // its grip (lesson 133: Theo leaning back against the pull had his hands rotated up off the suitcase handle)
    // holding a bar: each hand on it, elbows bent down and out
    if (a.grip) {
      const c: V3 = a.grip.c ?? [x + f[0] * a.grip.f * s, g0 + a.grip.y * s, z + f[2] * a.grip.f * s];
      // on a prop's bar (anchor): each hand takes the end of the bar on its own side
      const bar: V3 = a.grip.r ? mul(a.grip.r, dot(a.grip.r, r) >= 0 ? 1 : -1) : r;
      for (const side of [1, -1]) {
        const target = add(c, mul(bar, (side * near * a.grip.w * s) / 2));
        noteReach(a.id, "grip", side > 0 ? pts.shF : pts.shB, target, (L.upperArm + L.foreArm) * s);
        const q = ik2(side > 0 ? pts.shF : pts.shB, target, L.upperArm * s, L.foreArm * s, pole(side));
        if (side > 0) { pts.elF = q.elbow; pts.haF = q.hand; } else { pts.elB = q.elbow; pts.haB = q.hand; }
      }
    }
    if (a.typing && a.grip) {
      pts.haF = add(pts.haF, [0, Math.max(0, Math.sin(t * 17)) * 2.4 * s, 0]);
      pts.haB = add(pts.haB, [0, Math.max(0, Math.sin(t * 17 + 2.6)) * 2.4 * s, 0]);
    }
    // one hand holding a point in the room: the hand on that side reaches it
    if (a.hold) {
      const pen = a.hold.pen && a.carry && (a.carry.kind === "pen" || a.carry.kind === "pencil");
      const side = a.carry ? (a.carry.hand === "B" ? -1 : 1) : dot(r, sub(a.hold.p, [x, 0, z])) * near >= 0 ? 1 : -1;
      const T = pen ? sub(a.hold.p, mul(penGrip(f, mul(r, side * near), lw, a.carry!.tip).tip, s)) : a.hold.p;
      if (a.hold.k > 0.6) noteReach(a.id, "hold", side > 0 ? pts.shF : pts.shB, T, (L.upperArm + L.foreArm) * s);
      if (a.hold.other) {
        noteReach(a.id, "hold", side > 0 ? pts.shB : pts.shF, a.hold.other, (L.upperArm + L.foreArm) * s);
        const q2 = ik2(side > 0 ? pts.shB : pts.shF, a.hold.other, L.upperArm * s, L.foreArm * s, pole(-side));
        if (side > 0) { pts.elB = lerp3(pts.elB, q2.elbow, a.hold.k); pts.haB = lerp3(pts.haB, q2.hand, a.hold.k); }
        else { pts.elF = lerp3(pts.elF, q2.elbow, a.hold.k); pts.haF = lerp3(pts.haF, q2.hand, a.hold.k); }
      }
      const q = ik2(side > 0 ? pts.shF : pts.shB, T, L.upperArm * s, L.foreArm * s, pole(side));
      if (side > 0) { pts.elF = lerp3(pts.elF, q.elbow, a.hold.k); pts.haF = lerp3(pts.haF, q.hand, a.hold.k); }
      else { pts.elB = lerp3(pts.elB, q.elbow, a.hold.k); pts.haB = lerp3(pts.haB, q.hand, a.hold.k); }
    }
    return pts;
  };

  // the space the body takes up, for the stage's depth sort against furniture (head kept slim in depth so a
  // sitter's head doesn't count as "inside" the sofa back)
  const bp = build(1);
  const lo: V3 = [Infinity, g0, Infinity];
  const hi: V3 = [-Infinity, -Infinity, -Infinity];
  for (const [key, q] of Object.entries(bp)) {
    if (a.split && (key === "headC") !== (a.split.part === "head")) continue;
    const m = key === "headC" ? L.headR * s : 14 * s;
    const mz = key === "headC" ? 18 * s : 14 * s;
    lo[0] = Math.min(lo[0], q[0] - m);
    lo[2] = Math.min(lo[2], q[2] - mz);
    hi[0] = Math.max(hi[0], q[0] + m);
    hi[1] = Math.max(hi[1], q[1] + (key === "headC" ? L.headR * s : 10));
    hi[2] = Math.max(hi[2], q[2] + mz);
  }
  // head through the bars: each half stays on its own side of them
  if (a.split) {
    const { p: q, n, part } = a.split;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(n[i]) < 0.99) continue;
      if (n[i] > 0 === (part === "head")) { lo[i] = Math.max(lo[i], q[i] + 0.5); hi[i] = Math.max(hi[i], lo[i] + 1); }
      else { hi[i] = Math.min(hi[i], q[i] - 0.5); lo[i] = Math.min(lo[i], hi[i] - 1); }
    }
  }
  if (a.armsOver !== undefined) {
    const arms = [bp.haF, bp.haB, bp.elF, bp.elB].filter((q) => q[1] > a.armsOver!);
    for (let i = 0; i < 3; i++) {
      lo[i] = Math.min(...arms.map((q) => q[i] - 12), Infinity);
      hi[i] = Math.max(...arms.map((q) => q[i] + 12), -Infinity);
    }
    if (!arms.length) { lo.splice(0, 3, x, a.armsOver + 2, z); hi.splice(0, 3, x + 1, a.armsOver + 3, z + 1); }
    lo[1] = a.armsOver + 2;
  }
  // passing through a wall: only the part on this side is drawn, so only that part counts for the depth sort
  // (the whole body's box straddled the wall and the wall was painted over him)
  if (a.phase) {
    const pl = a.phase;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(pl.n[i]) < 0.99) continue;
      if (pl.n[i] > 0) {
        lo[i] = Math.max(lo[i], pl.p[i] + 0.5);
        hi[i] = Math.max(hi[i], lo[i] + 1);
      } else {
        hi[i] = Math.min(hi[i], pl.p[i] - 0.5);
        lo[i] = Math.min(lo[i], hi[i] - 1);
      }
    }
  }

  return {
    at: [x, hipY, z],
    actor: true,
    bias: 40,
    bounds: [lo, hi],
    draw: [
      floorEllipse(x + f[0] * 34 * sitK, z + f[2] * 34 * sitK, 50 * s * girth, 32 * s * girth, "#1A1410", a.split?.part === "head" || a.armsOver !== undefined ? 0 : 0.3 * (1 - lieK), g0 + 0.5),
      {
        kind: "custom",
        render: (B: Basis) => {
          const camP: V3 = [B.cam.x, B.cam.y, B.cam.z];
          const near = nearSide(x, z, yaw, B.cam, a.handed);
          // seen from the side the face is turned ahead, so the ear (and a phone on it) is at the back half of the head
          const prof = Math.abs(Math.sin(ry - Math.atan2(x - B.cam.x, z - B.cam.z)));
          const pts = build(near, prof * prof);
          // only what is above the table top: a forearm comes over its edge from there
          if (a.armsOver !== undefined)
            for (const [el, ha] of [["elF", "haF"], ["elB", "haB"]] as const)
              if (pts[el][1] < a.armsOver + 4 && pts[ha][1] > a.armsOver + 4) pts[el] = lerp3(pts[el], pts[ha], (a.armsOver + 4 - pts[el][1]) / (pts[ha][1] - pts[el][1]));
          const pr = (q: V3): S2 | null => {
            const c = project(B, q);
            return c ? { x: c.s[0], y: c.s[1], z: c.z } : null;
          };
          const S = {} as Record<keyof typeof pts, S2>;
          for (const key of Object.keys(pts) as (keyof typeof pts)[]) {
            const q = pr(pts[key]);
            if (!q) return null;
            S[key] = q;
          }
          const kk = (B.f / S.hip.z) * s;

          // which way the body faces the lens
          const viewYaw = Math.atan2(x - B.cam.x, z - B.cam.z);
          const rel = ry - viewYaw;
          const fx = Math.sin(rel);
          const fz = Math.cos(rel);
          const front = fz < 0.1; // the camera sees the front (or the body is near profile)
          const sideways = Math.abs(fx);
          const seated = sitK > 0.5;

          // the lap "cheated" to the lens: a thigh pointing at the camera is foreshortened to a stub, so show at
          // least ~60% of its length (knee and foot slide down the screen together, which reads as feet set a
          // little further forward; the hand resting on that knee rides along)
          if (seated && front) {
            const w = Math.min(1, (sitK - 0.5) * 2);
            for (const [h, kn, ft, ha, el] of [["hipF", "kneeF", "footF", "haF", "elF"], ["hipB", "kneeB", "footB", "haB", "elB"]] as const) {
              const v = { x: S[kn].x - S[h].x, y: S[kn].y - S[h].y };
              const l = Math.hypot(v.x, v.y);
              const m = 0.6 * L.thigh * kk;
              if (l >= m) continue;
              let d = l > 1 ? { x: v.x / l, y: v.y / l + 0.6 } : { x: 0, y: 1 };
              const dl = Math.hypot(d.x, d.y);
              d = { x: d.x / dl, y: d.y / dl };
              const dx = (S[h].x + d.x * m - S[kn].x) * w;
              const dy = (S[h].y + d.y * m - S[kn].y) * w;
              const mv = (key: keyof typeof S, q: number) => (S[key] = { ...S[key], x: S[key].x + dx * q, y: S[key].y + dy * q });
              mv(kn, 1);
              mv(ft, 1);
              if (motion === "idle" || motion === "swing") {
                mv(ha, 0.78 * restK);
                mv(el, 0.35 * restK);
              }
            }
          }

          // a limb is one piece (no seam at the elbow or knee), drawn as layers: [points, colour, width], each
          // with a thin darker outline that keeps limbs of one colour apart where they cross (arms over a lap)
          type Layer = [S2[], string, number];
          const limb = (layers: Layer[], extra: React.ReactNode = null) => (
            <g>
              {layers.map(([q, c, w], i) => (
                <g key={i}>
                  <path d={poly(q)} stroke={shade(c, 0.28)} strokeWidth={(w + 3) * kk} strokeLinecap={a.armsOver !== undefined ? "butt" : "round"} strokeLinejoin="round" fill="none" />
                  <path d={poly(q)} stroke={c} strokeWidth={w * kk} strokeLinecap={a.armsOver !== undefined ? "butt" : "round"} strokeLinejoin="round" fill="none" />
                </g>
              ))}
              {extra}
            </g>
          );
          const back = (key: "F" | "B") => key === "B" && sideways > 0.25; // the far limbs sit in shade

          /* arms (and the far arm split at the elbow, for when its shoulder is behind the body and its hand in front) */
          const arm = (side: "F" | "B", part: "all" | "upper" | "fore" = "all") => {
            const [sh, el, ha] = side === "F" ? (["shF", "elF", "haF"] as const) : (["shB", "elB", "haB"] as const);
            const skin = back(side) ? look.limbBack : look.limb;
            const top = o ? (back(side) ? shade(o.topColor, 0.14) : tint(o.topColor, 0.08)) : skin;
            const chain = part === "upper" ? [S[sh], S[el]] : part === "fore" ? [S[el], S[ha]] : [S[sh], S[el], S[ha]];
            const layers: Layer[] = !o
              ? [[chain, skin, L.limbWidth]]
              : o.longSleeves
                ? [[chain, top, 18 * lw]]
                : part === "fore"
                  ? [[chain, skin, L.limbWidth]]
                  : [[chain, skin, L.limbWidth], [[S[sh], S[el]], top, 19 * lw]];
            const held = a.carry && (a.carry.hand ?? "F") === side && part !== "upper";
            const palm = a.palm ?? 9;
            const round = <RoundHand x={S[ha].x} y={S[ha].y} r={palm * lw * kk} k={kk} skin={skin} />;
            const hand = part === "upper" ? null : held ? (
              <Held3 kind={a.carry!.kind} ha={pts[ha]} el={pts[el]} head={pts.headC} headR={L.headR * s} f={f} r={r} side={(side === "F" ? near : -near) as 1 | -1} ear={side === "F" ? earK : 0} tip={a.carry!.tip} cam={camP} pr={pr} k={kk} hs={lw} hand={round} palm={palm} />
            ) : (
              round
            );
            return limb(layers, hand);
          };
          if (a.armsOver !== undefined) return <g>{pts.haB[1] > a.armsOver ? arm("B", "fore") : null}{pts.haF[1] > a.armsOver ? arm("F", "fore") : null}</g>;
          /* legs: trousers over skin; the shoe points the way the foot points */
          const leg = (side: "F" | "B") => {
            const [hp2, kn, ft] = side === "F" ? (["hipF", "kneeF", "footF"] as const) : (["hipB", "kneeB", "footB"] as const);
            const skin = back(side) ? look.limbBack : look.limb;
            const pants = o && o.bottom !== "none" && o.bottom !== "skirt" ? (back(side) ? shade(o.bottomColor, 0.16) : o.bottomColor) : null;
            const shorts = o?.bottom === "shorts";
            const chain = [S[hp2], S[kn], S[ft]];
            const layers: Layer[] = !pants ? [[chain, skin, L.limbWidth]] : shorts ? [[chain, skin, L.limbWidth], [[S[hp2], S[kn]], pants, 19 * lw]] : [[chain, pants, 19 * lw]];
            let shoe: React.ReactNode = null;
            if (o) {
              const base = pr(pts[ft]);
              const toe = pr(add(pts[ft], mul(f, 16 * s * lw)));
              if (base && toe) {
                const vx = toe.x - base.x;
                const vy = toe.y - base.y;
                const vl = Math.hypot(vx, vy);
                const cx = S[ft].x + vx * 0.45;
                const cy = S[ft].y + vy * 0.45 + 2 * kk;
                const kw = kk * lw;
                const ang = vl > 0.5 ? (Math.atan2(vy, vx) * 180) / Math.PI : 0;
                shoe = (
                  <ellipse cx={cx} cy={cy} rx={Math.max(vl * 0.75, 9 * kw)} ry={7.5 * kw} fill={back(side) ? shade(o.shoes, 0.2) : o.shoes} transform={`rotate(${ang.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`} />
                );
              }
            }
            // seen from the front a shoe is in front of its own trouser leg; from behind it is under it
            return front ? limb(layers, shoe) : <g>{shoe}{limb(layers)}</g>;
          };

          /* torso: a box with real width and depth, so turning the body shows its side */
          const upv = norm(sub(pts.shoulder, pts.hip));
          const fwd0 = norm(cross(r, upv));
          const fw = dot(fwd0, f) < 0 ? mul(fwd0, -1) : fwd0;
          let torso: React.ReactNode = null;
          let hood: React.ReactNode = null;
          if (o) {
            const ext = seated ? 4 : 12;
            const topC = pts.neck;
            const botC = add(pts.hip, mul(upv, -ext * s));
            const corner = (c: V3, wdt: number, lat: number, dp: number): V3 => add(add(c, mul(r, lat * wdt * s)), mul(fw, dp * body.depth * s));
            const box = {
              tlf: corner(topC, body.topW, -1, 1),
              trf: corner(topC, body.topW, 1, 1),
              brf: corner(botC, body.botW, 1, 1),
              blf: corner(botC, body.botW, -1, 1),
              tlb: corner(topC, body.topW, -1, -1),
              trb: corner(topC, body.topW, 1, -1),
              brb: corner(botC, body.botW, 1, -1),
              blb: corner(botC, body.botW, -1, -1),
            };
            type BK = keyof typeof box;
            const faces: { q: BK[]; n: V3; color: string; front?: boolean }[] = [
              { q: ["tlf", "trf", "brf", "blf"], n: fw, color: o.topColor, front: true },
              { q: ["trb", "tlb", "blb", "brb"], n: mul(fw, -1), color: shade(o.topColor, 0.12) },
              { q: ["trf", "trb", "brb", "brf"], n: r, color: shade(o.topColor, 0.2) },
              { q: ["tlb", "tlf", "blf", "blb"], n: mul(r, -1), color: shade(o.topColor, 0.2) },
              { q: ["tlb", "trb", "trf", "tlf"], n: upv, color: shade(o.topColor, 0.06) },
            ];
            const center = lerp3(topC, botC, 0.5);
            const camDir = norm(sub(camP, center));
            const sp = {} as Record<BK, S2>;
            for (const key of Object.keys(box) as BK[]) {
              const q = pr(box[key]);
              if (!q) return null;
              sp[key] = q;
            }
            const nodes: React.ReactNode[] = [];
            for (const [i, fc] of faces.entries()) {
              if (dot(fc.n, camDir) <= 0) continue;
              nodes.push(<path key={`f${i}`} d={poly(fc.q.map((c) => sp[c])) + " Z"} fill={fc.color} stroke={fc.color} strokeWidth={9 * kk} strokeLinejoin="round" />);
              if (fc.front && o.top === "hoodie") {
                // drawstrings and the front pocket, laid on the front face
                const at = (u2: number, v2: number) => pr(lerp3(lerp3(box.tlf, box.trf, u2), lerp3(box.blf, box.brf, u2), v2));
                const acc = o.accent ?? tint(o.topColor, 0.5);
                const st = [at(0.42, 0.08), at(0.42, 0.32), at(0.56, 0.08), at(0.55, 0.3)];
                const pk = [at(0.24, 0.62), at(0.76, 0.62), at(0.8, 0.86), at(0.2, 0.86)];
                if (st.every(Boolean)) nodes.push(<path key="str" d={`${poly([st[0]!, st[1]!])} ${poly([st[2]!, st[3]!])}`} stroke={acc} strokeWidth={2.6 * kk} strokeLinecap="round" />);
                if (pk.every(Boolean)) nodes.push(<path key="pk" d={poly(pk as S2[]) + " Z"} fill={shade(o.topColor, 0.16)} />);
              }
              if (fc.front && o.uniform) {
                // a work uniform: a shirt collar, a tie and a name badge on the chest
                const at = (u2: number, v2: number) => pr(lerp3(lerp3(box.tlf, box.trf, u2), lerp3(box.blf, box.brf, u2), v2));
                const draw = (key: string, pts2: (S2 | null)[], fill: string) => {
                  if (pts2.every(Boolean)) nodes.push(<path key={key} d={poly(pts2 as S2[]) + " Z"} fill={fill} />);
                };
                draw("col", [at(0.26, -0.02), at(0.5, 0.2), at(0.74, -0.02)], o.uniform.shirt);
                draw("tie", [at(0.46, 0.06), at(0.54, 0.06), at(0.56, 0.34), at(0.5, 0.4), at(0.44, 0.34)], o.uniform.tie);
                draw("bdg", [at(0.68, 0.3), at(0.9, 0.3), at(0.9, 0.4), at(0.68, 0.4)], o.uniform.badge);
              }
            }
            torso = <g>{nodes}</g>;
            if (o.top === "hoodie") {
              // the hood bunched at the back of the neck
              const hd = pr(add(add(pts.neck, mul(fw, -14 * s)), mul(upv, -2 * s)));
              if (hd) hood = <ellipse cx={hd.x} cy={hd.y} rx={24 * kk} ry={12 * kk} fill={shade(o.topColor, 0.22)} />;
            }
          } else {
            torso = limb([[[S.hip, S.neck], look.limb, L.torsoWidth]]);
          }
          let scarfBand: React.ReactNode = null;
          let scarfTail: React.ReactNode = null;
          if (look.scarf) {
            const a1 = pr(add(pts.neck, mul(r, -15 * s)));
            const b1 = pr(add(pts.neck, mul(r, 15 * s)));
            const t0 = pr(add(add(pts.neck, mul(r, -9 * s)), mul(fw, 6 * s)));
            // (a child wears the same adult scarf: its tail hangs down the small body, nearly to the floor)
            const t1 = pr(add(add(add(pts.neck, mul(r, -16 * s)), mul(fw, 9 * s)), [0, -(40 + (BUILDS.adult.torso - L.torso) * (aged ? 1.1 : 0)) * s, 0]));
            if (a1 && b1 && t0 && t1) {
              scarfTail = <path d={poly([t0, t1])} stroke={shade(look.scarf, 0.12)} strokeWidth={13 * kk} strokeLinecap="round" />;
              scarfBand = <path d={poly([a1, b1])} stroke={look.scarf} strokeWidth={17 * kk} strokeLinecap="round" />;
            }
          }

          // the note he pinned to his own scarf: a folded sheet on the chest, a pin through it
          if (a.note && front) {
            const c0 = add(add(pts.neck, mul(fw, 13 * s)), [0, -30 * s, 0]);
            const q = ([[-17, 13], [17, 15], [18, -13], [-16, -14]] as const).map(([u, v]) => pr(add(add(c0, mul(r, (u + 5) * s)), [0, v * s, 0])));
            const pin = [pr(add(add(c0, mul(r, -2 * s)), [0, 14 * s, 0])), pr(add(add(c0, mul(r, 10 * s)), [0, 13 * s, 0]))];
            const ln = [4, -3].map((v) => [pr(add(add(c0, mul(r, -8 * s)), [0, v * s, 0])), pr(add(add(c0, mul(r, 17 * s)), [0, v * s, 0]))]);
            if (q.every(Boolean) && pin.every(Boolean) && ln.flat().every(Boolean)) {
              const band = scarfBand;
              scarfBand = (
                <g>
                  {band}
                  <path d={poly(q as S2[]) + " Z"} fill="#FFFBEF" stroke="#8E8674" strokeWidth={1.6 * kk} strokeLinejoin="round" />
                  {ln.map((l, i) => <path key={i} d={poly(l as S2[])} stroke="#8A8A90" strokeWidth={1.6 * kk} strokeLinecap="round" />)}
                  <path d={poly(pin as S2[])} stroke="#7A828A" strokeWidth={3 * kk} strokeLinecap="round" />
                </g>
              );
            }
          }

          /* head: StickFigure draws it (face, cap, hair), turned by the angle between yaw and the lens */
          const facing: 1 | -1 = fx >= 0 ? 1 : -1;
          const turn = fz < 0 ? Math.min(1, Math.atan2(-fz, Math.abs(fx)) / (Math.PI / 2)) : 0;
          const map: Record<keyof Joints, keyof typeof S> = {
            hip: "hip", neck: "neck", shoulder: "shoulder", headC: "headC", elbowB: "elB", handB: "haB", elbowF: "elF", handF: "haF",
            kneeB: "kneeB", footB: "footB", kneeF: "kneeF", footF: "footF", shoulderB: "shB", shoulderF: "shF", hipB: "hipB", hipF: "hipF",
          };
          const joints = {} as Joints;
          for (const key of Object.keys(map) as (keyof Joints)[]) {
            const q = S[map[key]];
            joints[key] = { x: (facing * (q.x - S.hip.x)) / kk, y: (q.y - S.hip.y) / kk };
          }
          const side = light ? (((light.x > S.hip.x ? 1 : -1) * facing) as 1 | -1) : null;
          const head = (
            <g transform={`translate(${f1(S.hip.x)} ${f1(S.hip.y)}) scale(${(kk * facing).toFixed(4)} ${kk.toFixed(4)})`}>
              <StickFigure
                part="head"
                // (bent forward through the bars and seen from the front, the lean is toward the lens, not a roll)
                pose={a.split ? { ...p, head: p.head - (p.lean + p.head) * turn * 0.88 } : p}
                expression={expr}
                look={a.look}
                t={t}
                seed={seed}
                grounded={false}
                turn={turn}
                away={Math.max(0, Math.min(1, (fz - 0.15) / 0.5))}
                joints={joints}
                speaking={a.speaking}
                visualState={visualState}
                headScale={aged ? L.headR / BUILDS.adult.headR : 1}
                light={light && side ? { side, color: light.color, strength: light.strength ?? 0.8 } : null}
                life={{ blink: blinkAmount(t, seed), look: saccade(t, seed) }}
              />
            </g>
          );

          /* the layer order (see the note at the top) */
          let order: React.ReactNode[];
          if (a.headOnly || a.split?.part === "head") {
            order = [head];
          } else if (front && seated) {
            const splitFar = sideways > 0.55; // turned well away: the far shoulder is behind the body
            order = [
              hood,
              splitFar ? arm("B", "upper") : null,
              torso,
              scarfTail,
              leg("B"),
              leg("F"),
              splitFar ? arm("B", "fore") : arm("B"),
              scarfBand,
              head,
              arm("F"),
            ];
          } else if (front) {
            order = [arm("B"), leg("B"), hood, scarfTail, torso, leg("F"), scarfBand, head, arm("F")];
          } else {
            order = [arm("B"), leg("B"), leg("F"), scarfTail, torso, hood, scarfBand, head, arm("F")];
          }
          if (a.split?.part === "body") order = order.filter((n) => n !== head);
          const figure = (
            <g>
              {order.map((n, i) => (
                <React.Fragment key={i}>{n}</React.Fragment>
              ))}
            </g>
          );
          if (!a.phase) return figure;
          // through a wall: cut by its plane (lesson 126)
          const pl = a.phase;
          const wj = Object.values(pts) as V3[];
          const sides = wj.map((q) => phaseSide(pl, q));
          const headIn = phaseSide(pl, pts.headC) - L.headR * s;
          if (Math.min(...sides) > 0 && headIn > 0) return figure;
          if (Math.max(...sides) < -L.headR * s) return null;
          const cut = phaseClip(B, pl, [x, hipY, z], f);
          if (!cut) return figure;
          let lo = Infinity;
          let hi = -Infinity;
          wj.forEach((q, i) => {
            if (Math.abs(sides[i]) > 60 * s) return;
            const u = (q[0] - cut.q[0]) * cut.d[0] + (q[1] - cut.q[1]) * cut.d[1] + (q[2] - cut.q[2]) * cut.d[2];
            lo = Math.min(lo, u);
            hi = Math.max(hi, u);
          });
          const cid = phaseId();
          const at = (u: number): V3 => [cut.q[0] + cut.d[0] * u, cut.q[1] + cut.d[1] * u, cut.q[2] + cut.d[2] * u];
          return (
            <g>
              <defs>
                <clipPath id={cid}>
                  <polygon points={cut.poly} />
                </clipPath>
              </defs>
              <g clipPath={`url(#${cid})`}>{figure}</g>
              {hi > lo ? <PhaseSeam B={B} a={at(lo - 22 * s)} b={at(hi + 22 * s)} k={kk / s} t={t} /> : null}
            </g>
          );
        },
      },
    ],
  };
};
