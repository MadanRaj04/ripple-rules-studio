import React from "react";
import { palette } from "../brand/tokens";
import { StickFigure, CharacterVisualState, ScarfMode } from "../character/StickFigure";
import { HandPose, handAnchor } from "../character/hands";
import { BUILDS, Pose, PoseName, Motion, addPose, motionLayer, overFace, reachArm, solve } from "../character/rig";
import { clothAngles, gravityAt, windAt, worldToBody } from "./physics";
import { ExprKey, Kinematics, PoseKey, blinkAmount, breathing, evalPose, exprChange, impactSquash, saccade, secondaryMotion, speechEnergy, toBody } from "../character/motion";
import { ExpressionName } from "../character/expressions";
import { LOOKS, Look, SKIN, crowdHair, crowdOutfit, crowdSkin } from "../character/looks";
import { SETS } from "../world/sets";
import { PropShape } from "../world/props";
import { RippleRing } from "../world/fx";
import { easeFn, resolveAt, sampleNumber, sampleStep } from "./timing";
import { useScene } from "./SceneContext";
import type { ActorSpec, GripSpec, GripTarget, PropSpec, RopeEnd, SceneSpec, TimedScene } from "./types";

/** Resolve the scene key light (scene override > set default). */
export const sceneLight = (spec: SceneSpec) => {
  if (spec.light === false) return null;
  const def = SETS[spec.set].light;
  const l = spec.light ?? def;
  if (!l) return null;
  return { side: l.side === "left" ? -1 : 1, color: l.color ?? palette.sun, strength: l.strength ?? 0.85 };
};

/** Where an actor is at time t (world coords, actor plane). Shared with overlays (name tags). */
export const actorState = (a: ActorSpec, t: number, scene: TimedScene) => {
  const k = a.keys;
  return {
    x: sampleNumber(k, "x", t, scene, 960),
    y: sampleNumber(k, "y", t, scene, 900),
    scale: sampleNumber(k, "scale", t, scene, 1),
    rot: sampleNumber(k, "rot", t, scene, 0),
    opacity: sampleNumber(k, "opacity", t, scene, 1),
  };
};

type Pt = { x: number; y: number };
/** an actor's or prop's placement: world = (x,y) + rotate(rot) · (sx·lx, sy·ly) */
type Frame = { x: number; y: number; rot: number; sx: number; sy: number };
const rad = (d: number) => (d * Math.PI) / 180;
const vecToWorld = (f: Frame, v: Pt): Pt => {
  const lx = v.x * f.sx;
  const ly = v.y * f.sy;
  const c = Math.cos(rad(f.rot));
  const s = Math.sin(rad(f.rot));
  return { x: lx * c - ly * s, y: lx * s + ly * c };
};
const toWorld = (f: Frame, p: Pt): Pt => {
  const v = vecToWorld(f, p);
  return { x: f.x + v.x, y: f.y + v.y };
};
const toLocal = (f: Frame, p: Pt): Pt => {
  const dx = p.x - f.x;
  const dy = p.y - f.y;
  const c = Math.cos(rad(-f.rot));
  const s = Math.sin(rad(-f.rot));
  return { x: (dx * c - dy * s) / f.sx, y: (dx * s + dy * c) / f.sy };
};
const lerpPt = (a: Pt, b: Pt, k: number): Pt => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

/** where a prop is drawn (shared by Prop and grips, so hands land exactly on it) */
export const propFrame = (p: PropSpec, seed: number, t: number, scene: TimedScene): Frame => {
  const k = p.keys;
  const x = sampleNumber(k, "x", t, scene, 0);
  const y = sampleNumber(k, "y", t, scene, 0);
  const rot = sampleNumber(k, "rot", t, scene, 0);
  const scale = sampleNumber(k, "scale", t, scene, 1);
  const sd = p.seed ?? seed;
  const driftStart = p.drift === undefined || p.drift === false ? null : p.drift === true ? 0 : resolveAt(p.drift, scene);
  const dt = driftStart === null ? 0 : Math.max(0, t - driftStart);
  const ramp = Math.min(1, dt / 1.5);
  const bob = driftStart === null ? 0 : Math.sin(dt * 0.9 + sd) * 10 * ramp;
  const spin = driftStart === null ? 0 : dt * (p.spin ?? 8 + (sd % 5) * 4) * (sd % 2 ? 1 : -1) * ramp;
  return { x, y: y + bob, rot: rot + spin, sx: scale * (p.flip ? -1 : 1), sy: scale };
};

/** seconds for a grip to close / an arm to swing onto its target */
const GRIP_BLEND = 0.45;
/** hang pull: the body is hauled toward a new grip at about this speed (px/s), within these times */
const HANG_SPEED = 420;
const HANG_MIN = 0.5;
const HANG_MAX = 1.6;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** seconds to cross-fade from one motion cycle to the next */
const MOTION_BLEND = 0.8;
/** seconds to turn around */
const TURN_TIME = 0.35;

export type ActorRig = {
  /** body turn toward the camera, 0 profile … 1 facing the camera */
  turn: number;
  frame: Frame;
  pose: Pose;
  grounded: boolean;
  facing: 1 | -1;
  layer: { bob: number; spin: number };
  st: ReturnType<typeof actorState>;
  mo: Motion;
  expr: ExpressionName;
  scarfKey: ScarfMode | undefined;
  arms: { elbowF?: Pt; handF?: Pt; elbowB?: Pt; handB?: Pt };
  fists: { F?: boolean; B?: boolean };
  handPose?: { F?: HandPose; B?: HandPose };
  /** world positions of both hands after grips */
  hands: { F: Pt; B: Pt };
  /** world prop-attachment anchors aligned to each forearm */
  handAnchors: { F: { x: number; y: number; angleDeg: number }; B: { x: number; y: number; angleDeg: number } };
  /** dialogue-synced mouth energy (0..1) */
  speaking: number;
  /** progressive visual state (exhaustion, frost, ageLevel) */
  visualState?: CharacterVisualState;
  /** head centre (world) and its radius on screen */
  headW: Pt;
  headRW: number;
  /** hands drawn behind the head and covered by it (the figure would read as armless) */
  hidden: { F: boolean; B: boolean };
  kin: Kinematics;
  squash: number;
  face: ReturnType<typeof exprChange>;
  seed: number;
  /** how far the hang pulled the body off its keyed position (for the motion audit) */
  pull?: Pt;
  /** shoulder and hip in world space (for the motion audit) */
  shoulderL: Pt;
  /** world y of the lower foot */
  footY: number;
  /** px a fully closed grip falls short of its target (arm too short): the hand floats beside it */
  short: { F?: number; B?: number };
  shoulderW: Pt;
  hipW: Pt;
};

/**
 * Solve one actor for time t: pose + motion, then grips (arm IK), then the hang pull that keeps a
 * gripping hand on its target. Grips on other actors' hands resolve recursively (depth-limited).
 */
export const solveActor = (a: ActorSpec, spec: SceneSpec, t: number, scene: TimedScene, depth = 0, opts: { frame?: Frame; noPull?: boolean } = {}): ActorRig => {
  const seed = (spec.actors ?? []).indexOf(a) + 1;
  const grounded = a.grounded ?? true;
  const st = actorState(a, t, scene);
  const faceS = sampleStep(a.keys, "facing", t, scene, 1 as 1 | -1);
  const facing = faceS.value;
  // turning around: the figure narrows and opens out the other way (≈0.35 s) instead of mirroring
  // in a single frame. Never quite zero width, so arm IK in body space stays solvable.
  const turnU = faceS.prev !== facing && faceS.since > 1e-3 ? clamp01((t - faceS.since) / TURN_TIME) : 1;
  const turnK = turnU * turnU * (3 - 2 * turnU);
  let faceX: number = faceS.prev + (facing - faceS.prev) * turnK;
  if (Math.abs(faceX) < 0.12) faceX = (turnK < 0.5 ? faceS.prev : facing) * 0.12;
  const moS = sampleStep<typeof a.keys[number], Motion>(a.keys, "motion", t, scene, grounded ? "idle" : "float");
  const mo = moS.value;
  const expr = sampleStep<typeof a.keys[number], ExpressionName>(a.keys, "expr", t, scene, "neutral").value;
  const scarfKey = sampleStep<typeof a.keys[number], ScarfMode | undefined>(a.keys, "scarf", t, scene, undefined).value;
  const L = BUILDS[(LOOKS[a.look] as Look).build ?? "adult"];
  const s = st.scale * actorSize(a, spec);

  // 1. keyed poses through springs (overlap, overshoot, anticipation)
  const poseKeys: PoseKey[] = a.keys
    .filter((k) => k.pose !== undefined)
    .map((k) => ({ t: resolveAt(k.at, scene), pose: k.pose as PoseName }))
    .sort((x, y) => x.t - y.t);
  const ev = evalPose(poseKeys, t, grounded ? "stand" : "float");
  // 2. procedural cycle (walk, float, flail ...)
  // cross-fade from the previous cycle so a change of motion (idle → float, flail → none) never pops
  const layer = (() => {
    const cur = motionLayer(mo, t, seed);
    const u = clamp01((t - moS.since) / MOTION_BLEND);
    if (moS.prev === mo || u >= 1 || moS.since <= 1e-3) return cur;
    const was = motionLayer(moS.prev, t, seed);
    const k = u * u * (3 - 2 * u);
    const d: Partial<Pose> = {};
    new Set([...Object.keys(cur.d), ...Object.keys(was.d)]).forEach((j) => {
      const jj = j as keyof Pose;
      d[jj] = (was.d[jj] ?? 0) * (1 - k) + (cur.d[jj] ?? 0) * k;
    });
    return { d, bob: was.bob * (1 - k) + cur.bob * k, spin: was.spin * (1 - k) + cur.spin * k };
  })();
  // 3. secondary motion from how the body travels
  const kin = kinematics(a, t, scene);
  const vb = toBody(kin.vx, kin.vy, st.rot, facing, s);
  const ab = toBody(kin.ax, kin.ay, st.rot, facing, s);
  const withCycle = addPose(ev.pose, layer.d);
  // physics: the air moving past the body (wind minus own motion) and gravity, in body space
  const wind = windAt(spec, t, scene);
  const g = gravityAt(spec, scene, t);
  const airB = toBody(wind.x - kin.vx, wind.y - kin.vy, st.rot, facing, s);
  const gB = worldToBody({ x: 0, y: g }, st.rot, facing);
  const sec = secondaryMotion(withCycle, vb, ab, grounded, { air: airB, g: gB });
  // 4. breathing / head drift + progressive fatigue/age slump + dialogue-synced head nod
  const br = breathing(t, seed, mo === "walk" || mo === "run" || mo === "flail" ? 0.25 : 1);
  const sampleVisual = (field: keyof CharacterVisualState): number => {
    const pts = a.keys
      .filter((k) => typeof k.visualState?.[field] === "number")
      .map((k) => ({ at: k.at, ease: k.ease, v: k.visualState![field] as number }));
    return pts.length ? sampleNumber(pts, "v", t, scene, 0) : 0;
  };
  const exhaustion = sampleVisual("exhaustion");
  const frost = sampleVisual("frost");
  const ageLevel = sampleVisual("ageLevel");
  const visualState: CharacterVisualState | undefined =
    exhaustion > 0 || frost > 0 || ageLevel > 0 ? { exhaustion, frost, ageLevel } : undefined;

  const speakKey = sampleStep<typeof a.keys[number], boolean | undefined>(a.keys, "speak", t, scene, undefined, false).value;
  const activeLine =
    scene.lines.find((l) => {
      const spk = (l as { speaker?: string }).speaker;
      const matchesActor = speakKey === true || (spk !== undefined && spk === a.id);
      return matchesActor && t >= l.start && t <= l.start + l.dur;
    }) ?? null;
  const spEnergy = speechEnergy(t, activeLine, seed);
  const slump: Partial<Pose> =
    exhaustion > 0 || ageLevel > 0 || spEnergy.headNod !== 0
      ? { lean: exhaustion * 6 + ageLevel * 8, head: exhaustion * 7 + ageLevel * 5 + spEnergy.headNod }
      : {};
  const pose = addPose(addPose(addPose(withCycle, sec), br), slump);
  const handPoseStep = sampleStep<typeof a.keys[number], { F?: HandPose; B?: HandPose } | undefined>(a.keys, "handPose", t, scene, undefined).value;
  const squash = impactSquash(
    Array.from({ length: 14 }, (_, i) => kinematics(a, t - i * KIN_DT, scene).speed),
    KIN_DT,
  );
  const exprKeys: ExprKey[] = a.keys
    .filter((k) => k.expr !== undefined)
    .map((k) => ({ t: resolveAt(k.at, scene), expr: k.expr as ExpressionName }))
    .sort((x, y) => x.t - y.t);
  const face = exprChange(exprKeys, t);
  const frame: Frame = opts.frame ? { ...opts.frame } : { x: st.x, y: st.y + layer.bob * s, rot: st.rot + layer.spin, sx: s * faceX, sy: s };
  const sk = solve(pose, grounded, L);
  // the pose exactly as keyed (no head clearance): what a hanging grip pulls the body against
  const skKeyed = solve(pose, grounded, L, false);

  const gs = sampleStep<typeof a.keys[number], GripSpec | null>(a.keys, "grip", t, scene, null, false);
  const arms: ActorRig["arms"] = {};
  const fists: ActorRig["fists"] = {};
  const short: { F?: number; B?: number } = {};
  // hang pull: a weighted sum, so a grip that is closing or letting go moves the body gradually
  let pullX = 0;
  let pullY = 0;
  let pullW = 0;
  const since = t - gs.since;

  (["F", "B"] as const).forEach((h) => {
    const cur = gs.value?.[h] ?? null;
    const prev = gs.prev?.[h] ?? null;
    // a grip keyed at the very start of the scene is already closed (no grab animation on frame 0)
    const changed = gs.since > 1e-3 && JSON.stringify(cur) !== JSON.stringify(prev);
    const k = changed ? easeFn("smooth")(clamp01(since / GRIP_BLEND)) : 1;
    // the target we're moving toward, and the one we're leaving (for a smooth hand-over)
    const tgt = cur ? gripWorld(cur, spec, t, scene, depth) : null;
    const from = changed && prev ? gripWorld(prev, spec, t, scene, depth) : null;
    const fkElbow = h === "F" ? sk.elbowF : sk.elbowB;
    const fkHand = h === "F" ? sk.handF : sk.handB;
    const solveTo = (w: Pt) => reachArm(sk.shoulder, toLocal(frame, w), h === "F" ? -1 : 1, L);
    const fkWorld = toWorld(frame, h === "F" ? skKeyed.handF : skKeyed.handB);
    // how far the body has to travel to put the posed hand on the target: big moves take longer,
    // so the body is hauled in at a believable speed instead of jumping
    const pTo = tgt ? { x: tgt.x - fkWorld.x, y: tgt.y - fkWorld.y } : null;
    const pFrom = from ? { x: from.x - fkWorld.x, y: from.y - fkWorld.y } : null;
    const dist = Math.max(pTo ? Math.hypot(pTo.x, pTo.y) : 0, pFrom ? Math.hypot(pFrom.x, pFrom.y) : 0);
    const hangDur = Math.min(HANG_MAX, Math.max(HANG_MIN, dist / HANG_SPEED));
    const kh = changed ? easeFn("smooth")(clamp01(since / hangDur)) : 1;
    let elbow = fkElbow;
    let hand = fkHand;
    if (from) {
      const r = solveTo(from);
      elbow = r.elbow;
      hand = r.hand;
    }
    if (tgt) {
      const r = solveTo(tgt);
      if (k >= 1) short[h] = r.short * Math.abs(frame.sy);
      elbow = lerpPt(elbow, r.elbow, k);
      hand = lerpPt(hand, r.hand, k);
      fists[h] = k > 0.6;
      // hanging: move the body so the POSED hand sits on the target (the pose decides how they
      // hang); the IK above then only makes the small final correction
      pullX += pTo!.x * kh;
      pullY += pTo!.y * kh;
      pullW += kh;
    } else if (from) {
      elbow = lerpPt(elbow, fkElbow, k);
      hand = lerpPt(hand, fkHand, k);
    }
    if (from && pFrom) {
      // letting go: the body drifts back to its keyed path instead of snapping there
      pullX += pFrom.x * (1 - kh);
      pullY += pFrom.y * (1 - kh);
      pullW += 1 - kh;
    }
    if (tgt || from) {
      if (h === "F") {
        arms.elbowF = elbow;
        arms.handF = hand;
      } else {
        arms.elbowB = elbow;
        arms.handB = hand;
      }
    }
  });

  const hang = sampleStep<typeof a.keys[number], boolean | undefined>(a.keys, "hang", t, scene, undefined, false).value ?? a.hang ?? !grounded;
  if (hang && pullW > 1e-4 && !opts.noPull) {
    const n = Math.max(1, pullW);
    frame.x += pullX / n;
    frame.y += pullY / n;
    // re-solve the arms from the new body position
    const again = solveActor(a, spec, t, scene, depth, { frame, noPull: true });
    return { ...again, pull: { x: pullX / n, y: pullY / n } };
  }
  const lhF = arms.handF ?? sk.handF;
  const lhB = arms.handB ?? sk.handB;
  const near = (q: Pt) => Math.hypot(q.x - sk.headC.x, q.y - sk.headC.y) < L.headR + 4;
  const hidden = { F: !fists.F && near(lhF) && overFace(sk, lhF, L.headR), B: near(lhB) };
  const hands = {
    F: toWorld(frame, arms.handF ?? sk.handF),
    B: toWorld(frame, arms.handB ?? sk.handB),
  };
  const toWorldAnchor = (elbow: Pt, hand: Pt, hp?: HandPose) => {
    const loc = handAnchor(elbow, hand, hp ?? "grip");
    const w = toWorld(frame, { x: loc.x, y: loc.y });
    const dirW = vecToWorld(frame, { x: hand.x - elbow.x, y: hand.y - elbow.y });
    return { x: w.x, y: w.y, angleDeg: (Math.atan2(dirW.y, dirW.x) * 180) / Math.PI };
  };
  const handAnchors = {
    F: toWorldAnchor(arms.elbowF ?? sk.elbowF, arms.handF ?? sk.handF, handPoseStep?.F),
    B: toWorldAnchor(arms.elbowB ?? sk.elbowB, arms.handB ?? sk.handB, handPoseStep?.B),
  };
  return { turn: sampleNumber(a.keys, "turn", t, scene, 0), frame, pose, grounded, facing, layer, st, mo, expr, scarfKey, arms, fists, handPose: handPoseStep, hands, handAnchors, speaking: spEnergy.mouth, visualState, kin, squash, face, seed, short, footY: Math.max(toWorld(frame, sk.footF).y, toWorld(frame, sk.footB).y), shoulderL: sk.shoulder, shoulderW: toWorld(frame, sk.shoulder), hipW: toWorld(frame, sk.hip), headW: toWorld(frame, sk.headC), headRW: L.headR * Math.abs(frame.sy), hidden };
};

/** an actor's overall size: keyed scale is applied on top of this (look size × the set's actorScale) */
export const actorSize = (a: ActorSpec, spec: SceneSpec) => LOOKS[a.look].size * (SETS[spec.set].actorScale ?? 1);

/** world velocity and acceleration of an actor's keyed position (finite differences) */
const KIN_DT = 1 / 30;
export const kinematics = (a: ActorSpec, t: number, scene: TimedScene): Kinematics => {
  const p0 = actorState(a, t, scene);
  const p1 = actorState(a, t - KIN_DT, scene);
  const p2 = actorState(a, t - 2 * KIN_DT, scene);
  const vx = (p0.x - p1.x) / KIN_DT;
  const vy = (p0.y - p1.y) / KIN_DT;
  const ax = (p0.x - 2 * p1.x + p2.x) / (KIN_DT * KIN_DT);
  const ay = (p0.y - 2 * p1.y + p2.y) / (KIN_DT * KIN_DT);
  return { vx, vy, ax, ay, speed: Math.hypot(vx, vy) };
};

const gripWorld = (g: GripTarget, spec: SceneSpec, t: number, scene: TimedScene, depth: number): Pt | null => {
  if ("x" in g) return { x: g.x, y: g.y };
  if ("prop" in g) {
    const props = spec.props ?? [];
    const p = props.find((q) => q.id === g.prop);
    if (!p) return null;
    return toWorld(propFrame(p, props.indexOf(p) + 1, t, scene), { x: g.dx ?? 0, y: g.dy ?? 0 });
  }
  const other = (spec.actors ?? []).find((q) => q.id === g.actor);
  if (!other || depth > 12) return null;
  return solveActor(other, spec, t, scene, depth + 1).hands[g.hand ?? "B"];
};

/** an actor's contact shadow on the floor (null when it has none) */
const contactShadow = (a: ActorSpec, rig: ActorRig): React.ReactNode => {
  if (a.shadowY === null) return null;
  const st = { ...rig.st, x: rig.frame.x, y: rig.frame.y - rig.layer.bob * rig.frame.sy };
  const s = rig.frame.sy;
  const sy = a.shadowY ?? (rig.grounded ? st.y : undefined);
  if (sy === undefined) return null;
  const lift = Math.max(0, sy - st.y - (rig.grounded ? 0 : 110 * s));
  const k = Math.max(0.15, 1 - lift / 600);
  return (
    <g opacity={st.opacity}>
      <ellipse cx={st.x} cy={sy + 2} rx={48 * s * k} ry={9 * s * k} fill={palette.ink} opacity={0.45 * k * st.opacity} />
    </g>
  );
};

/** Floor shadows are drawn in their own pass, before the props of their layer: a shadow lies on the
 *  floor, so a car or table standing in front of it covers it (it used to be drawn over the car). */
export const ActorShadow: React.FC<{ a: ActorSpec }> = ({ a }) => {
  const { t, scene, spec } = useScene();
  return <>{contactShadow(a, solveActor(a, spec, t, scene))}</>;
};

export const Actor: React.FC<{ a: ActorSpec; seed: number }> = ({ a, seed }) => {
  const { t, scene, spec, rimBoost = false } = useScene();
  const rig = solveActor(a, spec, t, scene);
  const { grounded, layer, mo, scarfKey, frame } = rig;
  const st = { ...rig.st, x: frame.x, y: frame.y - layer.bob * frame.sy };

  const scarf: ScarfMode = scarfKey ?? (mo === "run" ? "trail" : !grounded || mo === "float" || mo === "flail" ? "up" : mo === "walk" ? "flutter" : "hang");
  const look = LOOKS[a.look];
  const baseLight = sceneLight(spec);
  const light = rimBoost && a.lit !== false
    ? baseLight
      ? { ...baseLight, strength: Math.max(baseLight.strength, 0.95) }
      : { side: 1, color: palette.cream, strength: 0.92 }
    : baseLight;
  const s = frame.sy;
  // physics: the scarf hangs, streams and flaps from gravity + the air moving past (unless keyed)
  const scarfAngles = look.scarf && !scarfKey
    ? clothAngles({
        t,
        seed,
        g: (tt) => gravityAt(spec, scene, tt),
        wind: (tt) => windAt(spec, tt, scene),
        vel: (tt) => {
          const k = kinematics(a, tt, scene);
          return { x: k.vx, y: k.vy };
        },
        rot: frame.rot,
        facing: rig.facing,
      })
    : undefined;
  const g = gravityAt(spec, scene, t);
  const w = windAt(spec, t, scene);
  const airLocal = worldToBody({ x: w.x - rig.kin.vx, y: w.y - rig.kin.vy }, frame.rot, rig.facing);

  const ripples = (a.ripples ?? []).map((r, i) => {
    const rt = t - resolveAt(r, scene);
    return <RippleRing key={i} x={st.x} y={grounded ? st.y : st.y - 20 * s} t={rt} scale={s} flat={grounded} />;
  });

  const lookFor = typeof a.outfit === "number" && a.look !== "pip" ? { ...LOOKS[a.look], ...SKIN[crowdSkin(a.outfit)] } : a.look;
  const figure = (r: ActorRig, key: string, opacity = 1) => {
    const f = r.frame;
    // squash on hard stops: wider + shorter in the body frame, from the feet (grounded) or hip
    const sq = r.squash;
    const blink = Math.max(blinkAmount(t, r.seed), r.face.blink);
    return (
      <g key={key} opacity={opacity} transform={`translate(${f.x} ${f.y}) rotate(${f.rot}) scale(${f.sx * (1 + sq * 0.7)} ${f.sy * (1 - sq)})`}>
        <StickFigure
          pose={r.pose}
          expression={r.face.cur ?? r.expr}
          look={lookFor}
          outfit={typeof a.outfit === "number" ? crowdOutfit(a.outfit) : a.outfit}
          hair={a.hair ?? (typeof a.outfit === "number" ? crowdHair(a.outfit) : undefined)}
          t={t}
          seed={seed}
          grounded={r.grounded}
          scarf={scarf}
          scarfAngles={scarfAngles}
          build={(look as Look).build}
          physics={{ g, air: airLocal }}
          light={light && a.lit !== false ? { side: (light.side * r.facing) as 1 | -1, color: light.color, strength: light.strength } : null}
          arms={r.arms}
          fists={r.fists}
          handPose={r.handPose}
          speaking={r.speaking}
          visualState={r.visualState}
          turn={r.turn}
          life={{ blink, look: saccade(t, r.seed), prevExpression: r.face.prev ?? undefined, exprBlend: r.face.blend, pop: r.face.pop }}
        />
      </g>
    );
  };

  // speed trails: faint copies a moment behind very fast movers
  const ghosts: React.ReactNode[] = [];
  if (rig.kin.speed > 1100) {
    const k = Math.min(1, (rig.kin.speed - 1100) / 900);
    [
      [1 / 30, 0.22],
      [2 / 30, 0.1],
    ].forEach(([dt, op], i) => ghosts.push(figure(solveActor(a, spec, t - dt, scene), `g${i}`, op * k)));
  }

  return (
    <g opacity={st.opacity}>
      {ripples}
      {ghosts}
      {figure(rig, "main")}
    </g>
  );
};

/** world point of a rope end (an actor's hand height, or a fixed point) */
const ropePoint = (e: RopeEnd, spec: SceneSpec, t: number, scene: TimedScene) => {
  if ("x" in e) return { x: e.x, y: e.y };
  const a = (spec.actors ?? []).find((x) => x.id === e.actor);
  if (!a) return { x: 0, y: 0 };
  // a rope ends in the actor's front hand
  return solveActor(a, spec, t, scene).hands.F;
};

const Rope: React.FC<{ p: PropSpec }> = ({ p }) => {
  const { t, scene, spec } = useScene();
  if (!p.from || !p.to) return null;
  const a = ropePoint(p.from, spec, t, scene);
  const b = ropePoint(p.to, spec, t, scene);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  // physics: slack hangs in a catenary under gravity and is pushed by the wind; weightless slack
  // drifts in a lazy S instead of hanging
  const g = gravityAt(spec, scene, t);
  const wind = windAt(spec, t, scene);
  const slack = Math.max(10, 80 - len * 0.05);
  const nx = -(b.y - a.y) / (len || 1);
  const ny = (b.x - a.x) / (len || 1);
  const s1 = (1 - g) * Math.sin(t * 0.9) * 46;
  const s2 = (1 - g) * Math.sin(t * 0.9 + 2.2) * 46;
  const push = { x: Math.max(-40, Math.min(40, wind.x * 0.05)), y: 0 };
  const sagY = g * (slack + Math.sin(t * 2) * 6);
  const c1 = { x: a.x + (b.x - a.x) / 3 + nx * s1 + push.x, y: a.y + (b.y - a.y) / 3 + ny * s1 + sagY * 1.33 };
  const c2 = { x: a.x + ((b.x - a.x) * 2) / 3 + nx * s2 + push.x, y: a.y + ((b.y - a.y) * 2) / 3 + ny * s2 + sagY * 1.33 };
  const d = `M ${a.x} ${a.y} C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${b.x} ${b.y}`;
  return (
    <g>
      <path d={d} stroke={palette.ink} strokeOpacity={0.5} strokeWidth={10} fill="none" strokeLinecap="round" transform="translate(0 4)" />
      <path d={d} stroke={p.color ?? palette.creamDim} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={d} stroke={palette.indigo300} strokeWidth={7} strokeDasharray="4 10" fill="none" strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

export const Prop: React.FC<{ p: PropSpec; seed: number }> = ({ p, seed }) => {
  const { t, scene, spec } = useScene();
  if (p.kind === "rope") return <Rope p={p} />;
  const f = propFrame(p, seed, t, scene);
  const opacity = sampleNumber(p.keys, "opacity", t, scene, 1);
  let x = f.x;
  let y = f.y;
  let rot = f.rot;
  if (p.handProp) {
    const actor = (spec.actors ?? []).find((a) => a.id === p.handProp!.actor);
    if (actor) {
      const rig = solveActor(actor, spec, t, scene);
      const anc = rig.handAnchors[p.handProp.hand ?? "F"];
      x = anc.x + (p.handProp.dx ?? 0);
      y = anc.y + (p.handProp.dy ?? 0);
      if (p.handProp.alignAngle !== false) rot = anc.angleDeg + f.rot;
    }
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${f.sx} ${f.sy})`} opacity={opacity}>
      <PropShape kind={p.kind} t={t} seed={p.seed ?? seed} color={p.color} v={sampleNumber(p.keys, "v", t, scene, 0)} />
    </g>
  );
};
