/**
 * PHYSICS — one field per scene that everything reads: gravity (0 = weightless … 1 = Earth) and wind
 * (an air velocity in px/s, gusting). Scarves, hair, clothes, floating limbs, ropes, rain, crowds and
 * falling props all respond to the same field, so a scene reads as one consistent world.
 *
 * Everything is a pure function of time (closed form, no simulation state), so any frame renders
 * identically on its own. Cloth "memory" comes from sampling the field and the body's velocity a little
 * in the past for each segment further down the cloth: a change travels down a scarf like a wave.
 *
 * Scene options (`physics` on SceneSpec):
 *   gravity: number | [{ at, g, ease? }]   default: 0 when setProps.zeroG or weather zeroG, else 1
 *   wind:    number (−1 … 1, + = blowing right)   default: from `weather` (wind kind strongest)
 *   gust:    0 … 1 how much the wind varies (default 0.35)
 */
import type { SceneSpec, TimedScene } from "./types";
import { sampleNumber } from "./timing";

type Pt = { x: number; y: number };

/** gravity strength at t: 0 … 1 */
export const gravityAt = (spec: SceneSpec, scene: TimedScene, t: number): number => {
  const g = spec.physics?.gravity;
  if (typeof g === "number") return g;
  if (Array.isArray(g)) return sampleNumber(g as never[], "g" as never, t, scene, 1);
  if (spec.setProps?.zeroG || spec.weather?.kind === "zeroG") return 0;
  return 1;
};

const INDOOR = new Set(["kitchen", "bedroom"]);

/** steady wind speed (px/s, signed) for a scene */
export const windSpeed = (spec: SceneSpec): number => {
  const w = spec.weather;
  const kind = w?.kind;
  const i = w?.intensity ?? 1;
  if (spec.physics?.wind !== undefined) return spec.physics.wind * 900;
  if (!kind || kind === "clear") return INDOOR.has(spec.set) || spec.set === "orbit" || spec.set === "void" ? 0 : 50;
  const dir = w?.wind ?? (kind === "wind" ? 0.8 : kind === "storm" ? 0.45 : 0.25);
  if (kind === "wind") return dir * i * 900;
  if (kind === "storm") return dir * i * 700;
  if (kind === "rain" || kind === "snow") return dir * i * 260;
  return INDOOR.has(spec.set) ? 0 : dir * i * 120;
};

/** air velocity at time t (px/s): steady wind with gusts, plus a slight vertical swirl */
export const windAt = (spec: SceneSpec, t: number, scene?: TimedScene): Pt => {
  const base = windSpeed(spec);
  // updraft: air flowing straight up (e.g. the atmosphere leaving), keyed 0 … 1
  const up = spec.physics?.updraft && scene ? sampleNumber(spec.physics.updraft as never[], "v" as never, t, scene, 0) * 900 : 0;
  if (!base) return { x: 0, y: -up };
  const gust = spec.physics?.gust ?? 0.35;
  const n = Math.sin(t * 1.7) * 0.5 + Math.sin(t * 0.63 + 1.3) * 0.35 + Math.sin(t * 3.9 + 0.4) * 0.15;
  return { x: base * (1 + gust * n) * (1 - Math.min(0.7, up / 1300)), y: Math.abs(base) * 0.06 * Math.sin(t * 2.3) - up * (1 + gust * 0.5 * n) };
};

/** physical constants of the cloth model */
const G_PX = 1; // gravity as a unit force
const AIR_REF = 420; // air speed (px/s) that pulls as hard as gravity
const SEG_LAG = 0.045; // s of delay per segment down the cloth

const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
const lerpAngle = (a: number, b: number, k: number) => a + wrap(b - a) * k;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type ClothInput = {
  t: number;
  seed: number;
  /** gravity 0 … 1 at time t */
  g: (t: number) => number;
  /** air velocity at time t (px/s) */
  wind: (t: number) => Pt;
  /** the attachment point's world velocity at time t (px/s) */
  vel: (t: number) => Pt;
  /** body rotation (deg) and facing, to turn world directions into figure space */
  rot: number;
  facing: 1 | -1;
  segs?: number;
};

/**
 * Scarf / ribbon: figure-space angle (deg, 0 = down, + = forward) for each segment.
 * Force on a segment = gravity + drag from the air moving past it (wind minus the body's own motion).
 * With no force (weightless, still air) the cloth floats loosely and curls behind the head.
 */
export const clothAngles = (c: ClothInput): number[] => {
  const segs = c.segs ?? 6;
  const out: number[] = [];
  for (let i = 0; i < segs; i++) {
    const ti = c.t - i * SEG_LAG;
    const w = c.wind(ti);
    const v = c.vel(ti);
    const air = { x: w.x - v.x, y: w.y - v.y };
    const g = c.g(ti);
    const F = { x: air.x / AIR_REF, y: g * G_PX + air.y / AIR_REF };
    const m = Math.hypot(F.x, F.y);
    const airSpeed = Math.hypot(air.x, air.y);
    // world direction of the force (0 = down, + = toward +x), into figure space
    const worldAng = (Math.atan2(F.x, F.y) * 180) / Math.PI;
    let a = wrap(c.facing * (worldAng + c.rot));
    // weightless and still: float up behind the head, slowly undulating
    const rest = -150 + Math.sin(c.t * 0.35 + c.seed + i * 0.45) * 22;
    a = lerpAngle(rest, a, clamp01(m / 0.35));
    // the cloth can't pass through the face: keep it out of the front arc near the neck
    if (i < 3 && a > 30 && a < 150) a = a < 90 ? 30 : 150;
    // flutter: slow wave in calm air, fast tight flapping in strong air; grows toward the tail
    const q = clamp01(airSpeed / 900);
    const along = 0.3 + i / segs;
    const slow = Math.sin(c.t * Math.PI * 2 * 0.9 - i * 0.8 + c.seed) * (6 + 10 * (1 - clamp01(m)));
    const fast = Math.sin(c.t * Math.PI * 2 * 4.2 - i * 1.1 + c.seed) * 26;
    out.push(a + (slow * (1 - q) + fast * q) * along);
  }
  return out;
};

/** world vector → body frame (x = forward, y = down), unit scale */
export const worldToBody = (v: Pt, rotDeg: number, facing: 1 | -1): Pt => {
  const r = (-rotDeg * Math.PI) / 180;
  return { x: (v.x * Math.cos(r) - v.y * Math.sin(r)) * facing, y: v.x * Math.sin(r) + v.y * Math.cos(r) };
};

export { dropEase } from "./timing";
