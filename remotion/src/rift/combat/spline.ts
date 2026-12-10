import { clamp, type Vec2 } from "../engine/math";

/**
 * Continuous C¹ Spline Martial Rig (24 fps Stick Nodes Blocking Grade).
 *
 * WHY THIS FIXES THE "PAUSE AT EVERY MOVE":
 * Standard piecewise easeInOut forces velocity = 0 at EVERY keyframe, making attacks stop-start.
 * This evaluator uses non-uniform Catmull-Rom / Hermite splines so every joint keeps continuous
 * momentum straight through anticipation -> wind-up -> swing -> follow-through!
 * Only keys marked `sharp: true` (hard steel clashes / ground impacts) break tangent continuity.
 */
export type StickPose = {
  x: number;
  y: number;
  /** Smooth horizontal facing (+1 right, -1 left); interpolates smoothly ONLY across grounded pivot turns! */
  facing: number;
  pelvisY: number;
  bodyRot: number;
  lowerSpine: number;
  upperSpine: number;
  headTilt: number;
  thighF: number;
  kneeF: number;
  thighB: number;
  kneeB: number;
  armF: number;
  elbowF: number;
  armB: number;
  elbowB: number;
  /** Weapon angle in LOCAL facing-right degrees (0 = straight UP, +90 = straight RIGHT/FORWARD, +180 = DOWN) */
  weaponWorldLocalDeg: number;
  /** Spear shaft offset along its own axis (px, 0 = centered grip) */
  weaponSlide: number;
};

export type SplineKey = {
  t: number;
  /** Set true ONLY on a hard impact/clash/contact to allow an instant velocity change; omit for smooth C1 flow! */
  sharp?: boolean;
} & Partial<StickPose>;

const NUM_FIELDS = [
  "x",
  "y",
  "pelvisY",
  "bodyRot",
  "lowerSpine",
  "upperSpine",
  "headTilt",
  "thighF",
  "kneeF",
  "thighB",
  "kneeB",
  "armF",
  "elbowF",
  "armB",
  "elbowB",
  "weaponWorldLocalDeg",
  "weaponSlide",
] as const;

export const STICK_BASE: StickPose = {
  x: 600,
  y: 780,
  facing: 1,
  pelvisY: -116,
  bodyRot: 0,
  lowerSpine: 8,
  upperSpine: 6,
  headTilt: -6,
  thighF: 24,
  kneeF: 22,
  thighB: -24,
  kneeB: 16,
  armF: 44,
  elbowF: 48,
  armB: -22,
  elbowB: 28,
  weaponWorldLocalDeg: 35,
  weaponSlide: 0,
};

export type CompiledSpline = (StickPose & { t: number; sharp: boolean })[];

export const compileSpline = (keys: SplineKey[], base: StickPose = STICK_BASE): CompiledSpline => {
  let cur: StickPose = { ...base };
  return keys.map((k) => {
    cur = { ...cur, ...k };
    return { ...cur, t: k.t, sharp: Boolean(k.sharp) };
  });
};

/**
 * Evaluate a continuous C¹ cubic Hermite / Catmull-Rom spline with finite-difference tangents.
 * Prevents overshoot (monotone clamping on extreme spikes) while keeping smooth flow through all
 * non-sharp keyframes — ZERO artificial stops between moves!
 */
const evalScalarSpline = (tl: CompiledSpline, field: (typeof NUM_FIELDS)[number], i: number, t: number): number => {
  const k0 = tl[i];
  const k1 = tl[i + 1];
  const dt = Math.max(1e-5, k1.t - k0.t);
  const u = clamp((t - k0.t) / dt);

  const p0 = k0[field];
  const p1 = k1[field];
  const secant = (p1 - p0) / dt;

  // Compute tangent m0 at k0
  let m0: number;
  if (i === 0 || k0.sharp) {
    m0 = secant;
  } else {
    const km = tl[i - 1];
    const dtPrev = Math.max(1e-5, k0.t - km.t);
    const sPrev = (p0 - km[field]) / dtPrev;
    // Weighted Catmull-Rom tangent (zero only if reversing direction cleanly!)
    m0 = sPrev * secant <= 0 ? 0 : (sPrev * dt + secant * dtPrev) / (dt + dtPrev);
  }

  // Compute tangent m1 at k1
  let m1: number;
  if (i + 2 >= tl.length || k1.sharp) {
    m1 = secant;
  } else {
    const kp = tl[i + 2];
    const dtNext = Math.max(1e-5, kp.t - k1.t);
    const sNext = (kp[field] - p1) / dtNext;
    m1 = secant * sNext <= 0 ? 0 : (secant * dtNext + sNext * dt) / (dt + dtNext);
  }

  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  return h00 * p0 + h10 * dt * m0 + h01 * p1 + h11 * dt * m1;
};

export const sampleSpline = (tl: CompiledSpline, t: number): StickPose => {
  if (t <= tl[0].t) return tl[0];
  if (t >= tl[tl.length - 1].t) return tl[tl.length - 1];
  let i = 0;
  while (i + 1 < tl.length && tl[i + 1].t < t) i++;
  if (i + 1 >= tl.length) return tl[tl.length - 1];

  const a = tl[i];
  const b = tl[i + 1];
  const u = clamp((t - a.t) / Math.max(1e-5, b.t - a.t));
  // Smooth 3/4-profile grounded turn when facing flips (never collapses to 0.0 paper-thin lollipop!)
  const facing =
    a.facing === b.facing
      ? a.facing
      : u < 0.5
        ? a.facing * (1 - 0.52 * (u * 2))
        : b.facing * (0.48 + 0.52 * ((u - 0.5) * 2));
  const out: StickPose = {
    ...a,
    facing,
  };
  for (const f of NUM_FIELDS) {
    out[f] = evalScalarSpline(tl, f, i, t);
  }
  return out;
};

/* ============================================================ FK SKELETON & EXACT WEAPON GEOMETRY */

const RAD = Math.PI / 180;

export type StickJoints = {
  pelvis: Vec2;
  waist: Vec2;
  chest: Vec2;
  head: Vec2;
  kneeF: Vec2;
  footF: Vec2;
  kneeB: Vec2;
  footB: Vec2;
  elbowF: Vec2;
  handF: Vec2;
  elbowB: Vec2;
  handB: Vec2;
  weaponStart: Vec2;
  weaponEnd: Vec2;
  weaponHilt: Vec2;
};

const toWorld = (p: StickPose, pt: Vec2, scale: number): Vec2 => {
  const px = pt.x * p.facing * scale;
  const py = (pt.y - p.pelvisY) * scale;
  const br = p.bodyRot * RAD;
  const c = Math.cos(br);
  const s = Math.sin(br);
  return {
    x: p.x + px * c - py * s,
    y: p.y + p.pelvisY * scale + px * s + py * c,
  };
};

/**
 * Solve exact world-space joint coordinates AND exact world-space weapon line segment.
 *   weaponKind = "sword": hilt at handF, blade extends 175px along weaponWorldLocalDeg!
 *   weaponKind = "spear": shaft extends from -155px to +195px centered at handF + weaponSlide!
 */
export const solveStickWorld = (p: StickPose, weaponKind: "sword" | "spear", scale = 1.15): StickJoints => {
  const pelvis: Vec2 = { x: 0, y: p.pelvisY };
  const a1 = p.lowerSpine * RAD;
  const waist: Vec2 = { x: pelvis.x + Math.sin(a1) * 44, y: pelvis.y - Math.cos(a1) * 44 };
  const a2 = (p.lowerSpine + p.upperSpine) * RAD;
  const chest: Vec2 = { x: waist.x + Math.sin(a2) * 44, y: waist.y - Math.cos(a2) * 44 };
  const aH = (p.lowerSpine + p.upperSpine + p.headTilt) * RAD;
  const head: Vec2 = { x: chest.x + Math.sin(aH) * 32, y: chest.y - Math.cos(aH) * 32 };

  const down = (o: Vec2, deg: number, len: number): Vec2 => {
    const r = deg * RAD;
    return { x: o.x + Math.sin(r) * len, y: o.y + Math.cos(r) * len };
  };

  let kneeF = down(pelvis, p.thighF, 60);
  let footF = down(kneeF, p.thighF - Math.max(0, p.kneeF), 60);
  let kneeB = down(pelvis, p.thighB, 60);
  let footB = down(kneeB, p.thighB - Math.max(0, p.kneeB), 60);

  // Analytical 2-Bone Leg IK for Grounded Stances:
  // Plants BOTH feet cleanly onto the ground plane (local y = 0 -> world y = 780) whenever upright & grounded,
  // eliminating the "one back leg always floating in the air" FK artifact while keeping flips/leaps/dashes 100% free!
  const modRot = ((p.bodyRot % 360) + 360) % 360;
  const upright = modRot < 8 || modRot > 352;
  const groundBlend = upright ? clamp(1 - (780 - p.y) / 20) : 0;

  if (groundBlend > 0.001) {
    const L = 60;
    const maxReach = 2 * L - 1.5; // 118.5 px (keeps slight natural athletic bend, never hyperextends)
    const solveLegIK = (fkFootX: number, fkKnee: Vec2, fkFoot: Vec2): { knee: Vec2; foot: Vec2 } => {
      const py = -pelvis.y; // height of pelvis above ground (local y = 0)
      const maxX = Math.sqrt(Math.max(0, maxReach * maxReach - py * py));
      const tx = clamp(fkFootX, -maxX, maxX);
      const target: Vec2 = { x: tx, y: 0 };
      const vx = target.x - pelvis.x;
      const vy = target.y - pelvis.y;
      const d = clamp(Math.hypot(vx, vy), 16, maxReach);
      const baseAng = Math.atan2(vx, vy); // angle from straight down (+Y) toward forward (+X)
      const alpha = Math.acos(clamp(d / (2 * L), -1, 1));
      // Knee bends naturally FORWARD (+X) in local facing-right coordinates!
      const thighAng = baseAng + alpha;
      const ikKnee: Vec2 = { x: pelvis.x + Math.sin(thighAng) * L, y: pelvis.y + Math.cos(thighAng) * L };
      const ikFoot: Vec2 = target;
      return {
        knee: { x: fkKnee.x + (ikKnee.x - fkKnee.x) * groundBlend, y: fkKnee.y + (ikKnee.y - fkKnee.y) * groundBlend },
        foot: { x: fkFoot.x + (ikFoot.x - fkFoot.x) * groundBlend, y: fkFoot.y + (ikFoot.y - fkFoot.y) * groundBlend },
      };
    };

    // Derive horizontal foot stance targets cleanly from pose thigh spread so wide lunges stay wide & ready stances stay balanced
    const strideF = clamp(Math.sin(p.thighF * RAD) * 86, -68, 72);
    const strideB = clamp(Math.sin(p.thighB * RAD) * 92, -74, 68);
    const fIK = solveLegIK(strideF, kneeF, footF);
    const bIK = solveLegIK(strideB, kneeB, footB);
    kneeF = fIK.knee;
    footF = fIK.foot;
    kneeB = bIK.knee;
    footB = bIK.foot;
  }

  const elbowF = down(chest, p.armF, 48);
  const handF = down(elbowF, p.armF + Math.max(0, p.elbowF), 46);
  const elbowB = down(chest, p.armB, 48);
  const handB = down(elbowB, p.armB + Math.max(0, p.elbowB), 46);

  // Weapon direction vector in local coords (0 = straight UP -Y, +90 = straight FORWARD +X)
  const wr = p.weaponWorldLocalDeg * RAD;
  const wx = Math.sin(wr);
  const wy = -Math.cos(wr);

  const backLen = weaponKind === "sword" ? -28 : -150 + p.weaponSlide;
  const tipLen = weaponKind === "sword" ? 176 : 195 + p.weaponSlide;

  const wStartLocal: Vec2 = { x: handF.x + wx * backLen, y: handF.y + wy * backLen };
  const wEndLocal: Vec2 = { x: handF.x + wx * tipLen, y: handF.y + wy * tipLen };

  return {
    pelvis: toWorld(p, pelvis, scale),
    waist: toWorld(p, waist, scale),
    chest: toWorld(p, chest, scale),
    head: toWorld(p, head, scale),
    kneeF: toWorld(p, kneeF, scale),
    footF: toWorld(p, footF, scale),
    kneeB: toWorld(p, kneeB, scale),
    footB: toWorld(p, footB, scale),
    elbowF: toWorld(p, elbowF, scale),
    handF: toWorld(p, handF, scale),
    elbowB: toWorld(p, elbowB, scale),
    handB: toWorld(p, handB, scale),
    weaponStart: toWorld(p, wStartLocal, scale),
    weaponEnd: toWorld(p, wEndLocal, scale),
    weaponHilt: toWorld(p, handF, scale),
  };
};

/** Exact 2D segment-to-segment intersection & minimum distance (proves Sword and Spear truly meet!). */
export const segmentContact = (
  a1: Vec2,
  a2: Vec2,
  b1: Vec2,
  b2: Vec2,
): { intersects: boolean; point: Vec2; distance: number } => {
  const r = { x: a2.x - a1.x, y: a2.y - a1.y };
  const s = { x: b2.x - b1.x, y: b2.y - b1.y };
  const rxs = r.x * s.y - r.y * s.x;
  const qp = { x: b1.x - a1.x, y: b1.y - a1.y };

  if (Math.abs(rxs) > 1e-6) {
    const t = (qp.x * s.y - qp.y * s.x) / rxs;
    const u = (qp.x * r.y - qp.y * r.x) / rxs;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
      return {
        intersects: true,
        point: { x: a1.x + t * r.x, y: a1.y + t * r.y },
        distance: 0,
      };
    }
  }

  // Closest point distance fallback (when not intersecting)
  const ptSeg = (p: Vec2, v: Vec2, w: Vec2): Vec2 => {
    const l2 = (w.x - v.x) ** 2 + (w.y - v.y) ** 2;
    if (l2 < 1e-6) return v;
    const k = clamp(((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2);
    return { x: v.x + k * (w.x - v.x), y: v.y + k * (w.y - v.y) };
  };
  const pairs: [Vec2, Vec2][] = [
    [a1, ptSeg(a1, b1, b2)],
    [a2, ptSeg(a2, b1, b2)],
    [ptSeg(b1, a1, a2), b1],
    [ptSeg(b2, a1, a2), b2],
  ];
  let bestD = Infinity;
  let bestMid: Vec2 = { x: (a1.x + b1.x) * 0.5, y: (a1.y + b1.y) * 0.5 };
  for (const [p, q] of pairs) {
    const d = Math.hypot(p.x - q.x, p.y - q.y);
    if (d < bestD) {
      bestD = d;
      bestMid = { x: (p.x + q.x) * 0.5, y: (p.y + q.y) * 0.5 };
    }
  }
  return { intersects: false, point: bestMid, distance: bestD };
};
