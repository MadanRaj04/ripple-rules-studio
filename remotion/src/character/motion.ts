/**
 * MOTION BRAIN — the animation principles, applied automatically to every actor.
 *
 *  1. Spring pose changes with overlapping action: each joint has its own delay and damping,
 *     so the torso leads, arms follow, forearms trail and everything overshoots a touch and settles.
 *  2. Anticipation: big arm/torso changes wind up in the opposite direction for a moment first.
 *  3. Secondary motion from movement: actors lean into travel, floating limbs drag behind the
 *     body like they're moving through air, and hard stops squash the body.
 *  4. Life: breathing, head drift, eye darts and natural blinks, so nothing ever freezes.
 *
 * Everything is a pure function of time (no state), so any frame renders identically on its own.
 */
import { random } from "remotion";
import type { ExpressionName } from "./expressions";
import { POSES, Pose, PoseName } from "./rig";

type Joint = keyof Pose;
const JOINTS: Joint[] = ["lean", "head", "sB", "eB", "sF", "eF", "hB", "kB", "hF", "kF", "hc"];

/** per-joint timing: delay (s) after the key, damping ratio (lower = more overshoot), frequency (Hz) */
const JOINT_DYN: Record<Joint, { delay: number; zeta: number; hz: number }> = {
  // ~0.6–0.8 s to settle, a small overshoot on the arms only: weighty, never snappy
  lean: { delay: 0, zeta: 0.85, hz: 1.25 },
  head: { delay: 0.06, zeta: 0.72, hz: 1.35 },
  sB: { delay: 0.05, zeta: 0.7, hz: 1.4 },
  sF: { delay: 0.04, zeta: 0.7, hz: 1.4 },
  eB: { delay: 0.11, zeta: 0.66, hz: 1.5 },
  eF: { delay: 0.1, zeta: 0.66, hz: 1.5 },
  hB: { delay: 0.03, zeta: 0.88, hz: 1.3 },
  hF: { delay: 0.02, zeta: 0.88, hz: 1.3 },
  kB: { delay: 0.07, zeta: 0.85, hz: 1.4 },
  kF: { delay: 0.06, zeta: 0.85, hz: 1.4 },
  hc: { delay: 0.04, zeta: 1, hz: 1.4 },
};

/** step response of a damped spring: 0 → 1 with a little overshoot (closed form, deterministic) */
export const springStep = (tau: number, zeta: number, hz: number) => {
  if (tau <= 0) return 0;
  const w = 2 * Math.PI * hz;
  if (zeta >= 1) return 1 - Math.exp(-w * tau) * (1 + w * tau);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * tau) * (Math.cos(wd * tau) + ((zeta * w) / wd) * Math.sin(wd * tau));
};

/** anticipation: a quick dip the opposite way before a big move (fraction of the change) */
const ANTIC_DUR = 0.2;
const anticipation = (tau: number) => (tau > 0 && tau < ANTIC_DUR ? -0.06 * Math.sin((Math.PI * tau) / ANTIC_DUR) : 0);

export type PoseKey = { t: number; pose: PoseName };

/**
 * The animated pose at time t. Each key starts from wherever the previous motion actually was
 * at that moment (so fast key sequences chain smoothly instead of popping).
 */
export const evalPose = (keys: PoseKey[], t: number, fallback: PoseName): { pose: Pose; since: number; settle: number } => {
  if (!keys.length) return { pose: { ...POSES[fallback] }, since: -1e9, settle: 1 };
  const at = (k: number, time: number): Pose => {
    // pose of the chain that ends with key k, evaluated at `time`
    const target = POSES[keys[k].pose] ?? POSES[fallback];
    if (k === 0) return { ...target };
    const from = at(k - 1, keys[k].t);
    const tau = time - keys[k].t;
    const out = {} as Pose;
    for (const j of JOINTS) {
      const d = JOINT_DYN[j];
      const delta = target[j] - from[j];
      const big = Math.abs(delta) > 30 && (j === "lean" || j === "sB" || j === "sF");
      const lag = d.delay + (big ? ANTIC_DUR * 0.5 : 0);
      // bigger moves take longer (a 180° arm swing can't take as long as a 20° one)
      const hz = d.hz * Math.max(0.5, Math.min(1, 70 / (Math.abs(delta) || 1)));
      out[j] = from[j] + delta * (springStep(tau - lag, d.zeta, hz) + (big ? anticipation(tau) : 0));
    }
    return out;
  };
  let k = -1;
  for (let i = 0; i < keys.length; i++) if (keys[i].t <= t) k = i;
  if (k < 0) return { pose: { ...(POSES[keys[0].pose] ?? POSES[fallback]) }, since: -1e9, settle: 1 };
  const since = keys[k].t;
  return { pose: at(k, t), since, settle: Math.min(1, (t - since) / 1.2) };
};

/* ---------------------------------------------------------------- secondary motion */

export type Kinematics = { vx: number; vy: number; ax: number; ay: number; speed: number };

/** rotate a world vector into the actor's body frame (x = forward, y = down), per unit of scale */
export const toBody = (vx: number, vy: number, rotDeg: number, facing: 1 | -1, scale: number) => {
  const r = (-rotDeg * Math.PI) / 180;
  const x = (vx * Math.cos(r) - vy * Math.sin(r)) / scale;
  const y = (vx * Math.sin(r) + vy * Math.cos(r)) / scale;
  return { x: x * facing, y };
};

const clampN = (v: number, m: number) => Math.max(-m, Math.min(m, v));

/**
 * Pose offsets from how the body is moving.
 * v, a: body-frame velocity (px/s) and acceleration (px/s²).
 */
export const secondaryMotion = (
  pose: Pose,
  v: { x: number; y: number },
  a: { x: number; y: number },
  grounded: boolean,
  /** physics in body space: air = air velocity past the body (wind − own motion), g = gravity vector (0 … 1) */
  phys: { air: { x: number; y: number }; g: { x: number; y: number } } = { air: { x: -v.x, y: -v.y }, g: { x: 0, y: 1 } },
): Partial<Pose> => {
  if (grounded) {
    // lean into travel; inertia pitches the torso on starts and stops; brace into a strong head wind
    const wind = phys.air.x + v.x; // the wind part alone (own motion removed)
    const lean = clampN(v.x * 0.011, 10) + clampN(-a.x * 0.0016, 7) + clampN(-wind * 0.012, 9);
    const flap = clampN(Math.abs(wind) * 0.01, 8);
    return { lean, head: -lean * 0.4, sB: clampN(-v.x * 0.01, 8) - flap, sF: clampN(-v.x * 0.01, 8) - flap };
  }
  // floating: air drag pulls every limb downwind (the side the air is going), gravity pulls them down
  const fx = clampN(phys.air.x * 0.03, 26) + phys.g.x * 16;
  const fy = clampN(phys.air.y * 0.03, 26) + phys.g.y * 16;
  const drag = (absDeg: number, k: number) => {
    const r = (absDeg * Math.PI) / 180;
    return k * (fx * Math.cos(r) - fy * Math.sin(r));
  };
  return {
    sB: drag(pose.lean + pose.sB, 1),
    sF: drag(pose.lean + pose.sF, 1),
    eB: drag(pose.lean + pose.sB + pose.eB, 0.5),
    eF: drag(pose.lean + pose.sF + pose.eF, 0.5),
    hB: drag(pose.hB, 0.8),
    hF: drag(pose.hF, 0.8),
    kB: drag(pose.hB + pose.kB, 0.4),
    kF: drag(pose.hF + pose.kF, 0.4),
    head: clampN(phys.air.x * 0.012, 10),
  };
};

/**
 * Squash & stretch after a hard stop. `speeds` are the actor's speeds (px/s) at t, t-dt, t-2dt ...
 * Finds the most recent sudden drop in speed (a landing, a slam) and plays a damped response:
 * squash first, a smaller stretch on the rebound, then settle. Returns + = squash, - = stretch.
 */
export const impactSquash = (speeds: number[], dt: number) => {
  for (let i = 0; i < speeds.length - 1; i++) {
    const drop = speeds[i + 1] - speeds[i];
    if (drop > 450) {
      const tau = i * dt;
      const m = Math.min(0.2, drop / 4500);
      return m * Math.exp(-tau * 7) * Math.cos(tau * Math.PI * 2 * 2.8);
    }
  }
  return 0;
};

/* ---------------------------------------------------------------- life */

/** breathing + tiny head drift (scaled down while walking/running) */
export const breathing = (t: number, seed: number, amount: number): Partial<Pose> => {
  const b = Math.sin((t / 3.6) * Math.PI * 2 + seed);
  const n = Math.sin(t * 0.73 + seed * 1.3) * 1.4 + Math.sin(t * 1.91 + seed * 2.1) * 0.7;
  return { lean: b * 0.7 * amount, sB: b * 2 * amount, sF: -b * 1.6 * amount, head: (b * 1 + n) * amount };
};

/** how closed the eyes are (0 open … 1 shut): soft blinks, sometimes a double blink */
export const blinkAmount = (t: number, seed: number) => {
  const period = 3.1 + (seed % 5) * 0.41;
  const ph = (t + seed * 0.93) % period;
  const n = Math.floor((t + seed * 0.93) / period);
  const one = (x: number) => (x < 0 || x > 0.16 ? 0 : x < 0.05 ? x / 0.05 : x < 0.08 ? 1 : 1 - (x - 0.08) / 0.08);
  const dbl = random(`dbl${seed}-${n}`) < 0.25 ? one(ph - 0.24) : 0;
  return Math.max(one(ph), dbl);
};

/** eye darts: the gaze hops to a nearby point every 1.5–3 s */
export const saccade = (t: number, seed: number): [number, number] => {
  const seg = 1.5 + (seed % 3) * 0.5;
  const n = Math.floor((t + seed) / seg);
  const into = (t + seed) % seg;
  const p = (i: number): [number, number] => [(random(`sx${seed}-${i}`) - 0.5) * 4.5, (random(`sy${seed}-${i}`) - 0.5) * 3];
  const a = p(n - 1);
  const b = p(n);
  const k = Math.min(1, into / 0.07);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
};

export type ExprKey = { t: number; expr: ExpressionName };

/** expression change: blend factor for brows, a forced blink, and a little head pop */
export const exprChange = (keys: ExprKey[], t: number) => {
  let k = -1;
  for (let i = 0; i < keys.length; i++) if (keys[i].t <= t) k = i;
  if (k <= 0) return { prev: keys[0]?.expr ?? null, cur: keys[0]?.expr ?? null, blend: 1, blink: 0, pop: 0 };
  const dt = t - keys[k].t;
  const blend = Math.min(1, Math.max(0, dt / 0.18));
  const blink = dt >= 0 && dt < 0.14 ? Math.sin((Math.PI * dt) / 0.14) : 0;
  const pop = dt >= 0 && dt < 0.4 ? Math.sin((Math.PI * dt) / 0.4) * Math.exp(-dt * 4) : 0;
  return { prev: keys[k - 1].expr, cur: keys[k].expr, blend, blink, pop };
};

export type ActiveSpeechWindow = {
  start: number;
  dur: number;
  words?: { w: string; t: number }[];
};

/**
 * Deterministic mouth openness (0..1) and subtle head-nod delta (deg) synced to active dialogue frames.
 * Uses real word timestamps when present, or a non-repeating syllable wave inside `[start, start + dur]`.
 */
export const speechEnergy = (t: number, line: ActiveSpeechWindow | null, seed: number): { mouth: number; headNod: number } => {
  if (!line) return { mouth: 0, headNod: 0 };
  const lt = t - line.start;
  if (lt < 0 || lt > line.dur) return { mouth: 0, headNod: 0 };

  // fade cleanly in/out at line boundaries
  const edge = Math.min(1, lt / 0.08, (line.dur - lt) / 0.1);
  let syllable = 0;
  let emphasis = 0;

  if (line.words?.length) {
    // pulse on each spoken word onset
    let wIdx = 0;
    for (let i = 0; i < line.words.length; i++) {
      if (line.words[i].t <= lt) wIdx = i;
    }
    const w = line.words[wIdx];
    const nextT = line.words[wIdx + 1]?.t ?? line.dur;
    const span = Math.max(0.12, Math.min(0.45, nextT - w.t));
    const u = Math.max(0, Math.min(1, (lt - w.t) / span));
    // bell curve over the word + crisp syllable flutter for longer words
    const multi = w.w.length > 5 ? 0.72 + 0.28 * Math.sin(u * Math.PI * 3) : 1;
    syllable = Math.sin(u * Math.PI) * multi;
    emphasis = Math.sin(u * Math.PI) * (wIdx % 2 === 0 ? 1 : 0.45);
  } else {
    // deterministic multi-frequency speech cadence (~4–6 syllables/sec)
    const s = seed * 1.37;
    const raw = 0.52 + 0.32 * Math.sin(lt * 23 + s) + 0.16 * Math.sin(lt * 37 + s * 2.1);
    const pause = Math.sin(lt * 4.2 + s) > -0.75 ? 1 : 0.18;
    syllable = Math.max(0, Math.min(1, raw * pause));
    emphasis = Math.sin(lt * 6.5 + s) * 0.5 + 0.5;
  }

  return {
    mouth: Math.max(0, Math.min(1, syllable * edge)),
    headNod: Math.sin(lt * 7.2 + seed) * 2.4 * emphasis * edge,
  };
};
