import React from "react";

/** Sanitized per-mount SVG defs ID so Remotion premounted sequences never collide. */
export const useUid = (): string => React.useId().replace(/[^a-zA-Z0-9]/g, "");

export const clamp = (v: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const invMix = (a: number, b: number, v: number): number => (b === a ? 0 : clamp((v - a) / (b - a)));

export const easeOut = (t: number): number => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number): number => Math.pow(clamp(t), 3);
export const easeInOut = (t: number): number => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (t: number): number => {
  const x = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const easeOutExpo = (t: number): number => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));

export type EaseKind = "linear" | "out" | "in" | "inOut" | "back" | "expo";
export const applyEase = (t: number, kind: EaseKind = "inOut"): number => {
  switch (kind) {
    case "linear":
      return clamp(t);
    case "out":
      return easeOut(t);
    case "in":
      return easeIn(t);
    case "back":
      return easeOutBack(t);
    case "expo":
      return easeOutExpo(t);
    default:
      return easeInOut(t);
  }
};

export type Keyframe = [number, number, EaseKind?];

/** Sample a piecewise eased scalar track at time `t` (seconds). */
export const track = (t: number, keys: Keyframe[]): number => {
  if (!keys.length) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, ease] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      const u = (t - t0) / Math.max(1e-5, t1 - t0);
      return mix(v0, v1, applyEase(u, ease ?? "inOut"));
    }
  }
  return keys[keys.length - 1][1];
};

/** Deterministic hash 0..1 for procedural particles, lightning, and camera micro-shake. */
export const hash = (i: number, salt = 1): number => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export type Vec2 = { x: number; y: number };

/**
 * Analytic 2-bone inverse kinematics solver (shoulder -> elbow -> hand, or hip -> knee -> foot).
 * `bendDir` (+1 or -1) selects elbow/knee bend side so limbs never snap backward.
 */
export const solveIK2 = (root: Vec2, target: Vec2, L1: number, L2: number, bendDir: 1 | -1 = 1): { mid: Vec2; end: Vec2 } => {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy);
  const maxReach = Math.max(1, L1 + L2 - 0.5);
  const minReach = Math.abs(L1 - L2) + 0.5;
  const d = clamp(rawDist, minReach, maxReach);
  const baseAng = Math.atan2(dy, dx);
  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const angA = Math.acos(cosA);
  const shoulderAng = baseAng + bendDir * angA;
  const mid: Vec2 = {
    x: root.x + Math.cos(shoulderAng) * L1,
    y: root.y + Math.sin(shoulderAng) * L1,
  };
  const end: Vec2 =
    rawDist > maxReach
      ? { x: root.x + Math.cos(baseAng) * maxReach, y: root.y + Math.sin(baseAng) * maxReach }
      : target;
  return { mid, end };
};

/** Angle in degrees from point A to point B. */
export const angleDeg = (a: Vec2, b: Vec2): number => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
