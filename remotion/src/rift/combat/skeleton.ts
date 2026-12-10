import { applyEase, clamp, mix, type EaseKind, type Vec2 } from "../engine/math";

/**
 * 12-Joint Forward-Kinematics Martial Skeleton (Stick Nodes / Alan Becker Combat Grade).
 *
 * Angles are in DEGREES in the fighter's facing-right local frame:
 *   0° = straight UP (-Y) for spine/head;
 *   0° = straight DOWN (+Y) for legs/arms, +angle swings FORWARD (+X), -angle swings BACKWARD (-X).
 *
 * Using explicit FK bone angles (instead of rigid box torsos or awkward IK flips) allows:
 *   - razor-low horizontal ninja dashes (spine 75° forward!)
 *   - dramatic 50° back-arch dodges
 *   - crisp 360° tucked aerial somersaults & high kicks
 *   - millimeter-exact sword & spear clashes!
 */
export type MartialPose = {
  /** World root X, Y (Y = ground line 840 when grounded; lower Y = airborne!) */
  x: number;
  y: number;
  facing: 1 | -1;
  /** Pelvis height above ground (negative = up; ~ -118 standing, -62 deep crouch, -35 ground roll) */
  pelvisY: number;
  /** Whole-body rotation around pelvis (for airborne somersaults & flips!) */
  bodyRot: number;
  /** Lower spine lean forward from vertical (+ = leaning forward into attack, - = leaning back) */
  lowerSpine: number;
  /** Upper chest/shoulder lean relative to lower spine (+ = hunched/coiled forward, - = chest arched back) */
  upperSpine: number;
  /** Head tilt relative to chest */
  headTilt: number;
  /** Front leg: thigh angle from straight-down (+ = forward), knee bend (always >= 0, bends shin BACKWARD naturally!) */
  thighF: number;
  kneeF: number;
  /** Back leg: thigh angle from straight-down (+ = forward), knee bend (>= 0, bends shin BACKWARD naturally!) */
  thighB: number;
  kneeB: number;
  /** Front arm: upper arm angle from straight-down (+ = forward/up), elbow bend (>= 0, bends forearm FORWARD/UP naturally!) */
  armF: number;
  elbowF: number;
  /** Back arm: upper arm angle from straight-down (+ = forward/up), elbow bend (>= 0) */
  armB: number;
  elbowB: number;
  /** Weapon angle relative to forearmF (0 = aligned straight out of forearm, + = angled down/forward, - = angled up/back) */
  weaponAng: number;
  /** Optional grip slide along spear shaft (-1..1, 0 = center) */
  weaponSlide: number;
  /** 0..1 weapon charge glow */
  weaponGlow: number;
  /** 0..1 ghost afterimage trail intensity during supersonic dashes & kicks */
  afterimage: number;
  /** Squash/stretch on impact */
  scaleX: number;
  scaleY: number;
  expr: "calm" | "determined" | "fierce" | "smug" | "shocked";
};

export type MartialKey = { t: number; ease?: EaseKind } & Partial<MartialPose>;

export const BASE_POSE: MartialPose = {
  x: 600,
  y: 840,
  facing: 1,
  pelvisY: -112,
  bodyRot: 0,
  lowerSpine: 12,
  upperSpine: 8,
  headTilt: -10,
  thighF: 32,
  kneeF: 38,
  thighB: -30,
  kneeB: 20,
  armF: 52,
  elbowF: 58,
  armB: -22,
  elbowB: 32,
  weaponAng: -36,
  weaponSlide: 0,
  weaponGlow: 0.6,
  afterimage: 0,
  scaleX: 1,
  scaleY: 1,
  expr: "determined",
};

export type ResolvedTimeline = (MartialPose & { t: number; ease: EaseKind })[];

export const compileTimeline = (keys: MartialKey[], base: MartialPose = BASE_POSE): ResolvedTimeline => {
  let cur: MartialPose = { ...base };
  return keys.map((k) => {
    cur = { ...cur, ...k };
    return { ...cur, t: k.t, ease: k.ease ?? "inOut" };
  });
};

export const sampleTimeline = (tl: ResolvedTimeline, t: number): MartialPose => {
  if (t <= tl[0].t) return tl[0];
  for (let i = 1; i < tl.length; i++) {
    const b = tl[i];
    if (t <= b.t) {
      const a = tl[i - 1];
      const u = applyEase((t - a.t) / Math.max(1e-5, b.t - a.t), b.ease);
      return {
        x: mix(a.x, b.x, u),
        y: mix(a.y, b.y, u),
        facing: u < 0.5 ? a.facing : b.facing,
        pelvisY: mix(a.pelvisY, b.pelvisY, u),
        bodyRot: mix(a.bodyRot, b.bodyRot, u),
        lowerSpine: mix(a.lowerSpine, b.lowerSpine, u),
        upperSpine: mix(a.upperSpine, b.upperSpine, u),
        headTilt: mix(a.headTilt, b.headTilt, u),
        thighF: mix(a.thighF, b.thighF, u),
        kneeF: mix(a.kneeF, b.kneeF, u),
        thighB: mix(a.thighB, b.thighB, u),
        kneeB: mix(a.kneeB, b.kneeB, u),
        armF: mix(a.armF, b.armF, u),
        elbowF: mix(a.elbowF, b.elbowF, u),
        armB: mix(a.armB, b.armB, u),
        elbowB: mix(a.elbowB, b.elbowB, u),
        weaponAng: mix(a.weaponAng, b.weaponAng, u),
        weaponSlide: mix(a.weaponSlide, b.weaponSlide, u),
        weaponGlow: mix(a.weaponGlow, b.weaponGlow, u),
        afterimage: mix(a.afterimage, b.afterimage, u),
        scaleX: mix(a.scaleX, b.scaleX, u),
        scaleY: mix(a.scaleY, b.scaleY, u),
        expr: u < 0.5 ? a.expr : b.expr,
      };
    }
  }
  return tl[tl.length - 1];
};

/**
 * True Hit-Stop Time Warper (essential to Stick Nodes / Alan Becker sword impact feel!).
 * Freezes combat animation time for `dur` seconds on each clash timestamp while camera shake,
 * sparks, and impact flashes still run at full 30fps!
 */
export type HitStop = { at: number; dur: number };
export const warpCombatTime = (rawT: number, stops: HitStop[]): { t: number; inHitStop: boolean } => {
  let acc = 0;
  for (const s of stops) {
    const start = s.at + acc;
    if (rawT >= start && rawT < start + s.dur) {
      return { t: s.at, inHitStop: true };
    }
    if (rawT >= start + s.dur) {
      acc += s.dur;
    }
  }
  return { t: rawT - acc, inHitStop: false };
};

export type SolvedSkeleton = {
  pelvis: Vec2;
  waist: Vec2;
  chest: Vec2;
  head: Vec2;
  headRot: number;
  kneeF: Vec2;
  footF: Vec2;
  kneeB: Vec2;
  footB: Vec2;
  elbowF: Vec2;
  handF: Vec2;
  elbowB: Vec2;
  handB: Vec2;
  /** World-space weapon angle in degrees (in local facing-right coords, 0 = straight up) */
  weaponLocalDeg: number;
};

const RAD = Math.PI / 180;

/**
 * Agile Martial Proportions (inspired directly by Zen Vs Pish & Sword/Spear Practice):
 * Compact head (r=28), articulated 2-segment spine (44+44 = 88), athletic thighs (60) + shins (60),
 * nimble arms (48+46). Gives razor-clean silhouettes in crouches, leaps, kicks, and clashes!
 */
export const solveSkeleton = (p: MartialPose): SolvedSkeleton => {
  const pelvis: Vec2 = { x: 0, y: p.pelvisY };

  // Spine goes UP (-Y) rotated clockwise by +angle (forward +X)
  const a1 = p.lowerSpine * RAD;
  const waist: Vec2 = { x: pelvis.x + Math.sin(a1) * 42, y: pelvis.y - Math.cos(a1) * 42 };
  const a2 = (p.lowerSpine + p.upperSpine) * RAD;
  const chest: Vec2 = { x: waist.x + Math.sin(a2) * 44, y: waist.y - Math.cos(a2) * 44 };
  const headRot = p.lowerSpine + p.upperSpine + p.headTilt;
  const aH = headRot * RAD;
  const head: Vec2 = { x: chest.x + Math.sin(aH) * 36, y: chest.y - Math.cos(aH) * 36 };

  // Legs go DOWN (+Y); +angle swings forward (+X); knee >= 0 bends shin BACKWARD (-angle)!
  const down = (origin: Vec2, deg: number, len: number): Vec2 => {
    const r = deg * RAD;
    return { x: origin.x + Math.sin(r) * len, y: origin.y + Math.cos(r) * len };
  };

  const kneeF = down(pelvis, p.thighF, 60);
  const footF = down(kneeF, p.thighF - Math.max(0, p.kneeF), 60);
  const kneeB = down(pelvis, p.thighB, 60);
  const footB = down(kneeB, p.thighB - Math.max(0, p.kneeB), 60);

  // Arms go DOWN (+Y); +angle swings forward (+X); elbow >= 0 bends forearm FORWARD/UP (+angle)!
  const elbowF = down(chest, p.armF, 48);
  const handF = down(elbowF, p.armF + Math.max(0, p.elbowF), 46);
  const elbowB = down(chest, p.armB, 48);
  const handB = down(elbowB, p.armB + Math.max(0, p.elbowB), 46);

  // Forearm direction in SVG "0 = UP, +90 = RIGHT" space:
  // A vector pointing down at `deg` from +Y has (sin(deg), cos(deg)), which in "0=UP" space is (180 - deg).
  const forearmUpDeg = 180 - (p.armF + Math.max(0, p.elbowF));
  const weaponLocalDeg = forearmUpDeg + p.weaponAng;

  return { pelvis, waist, chest, head, headRot, kneeF, footF, kneeB, footB, elbowF, handF, elbowB, handB, weaponLocalDeg };
};

export const localToWorld = (p: MartialPose, pt: Vec2, scale = 1.15): Vec2 => {
  const px = pt.x * p.facing * scale * p.scaleX;
  const py = (pt.y - p.pelvisY) * scale * p.scaleY;
  const br = p.bodyRot * RAD;
  const c = Math.cos(br);
  const s = Math.sin(br);
  const rx = px * c - py * s;
  const ry = px * s + py * c;
  return {
    x: p.x + rx,
    y: p.y + p.pelvisY * scale + ry,
  };
};

export const clamp01 = clamp;
