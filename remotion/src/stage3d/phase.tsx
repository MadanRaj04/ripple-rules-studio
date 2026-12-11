import React from "react";
import { Basis, V3, project } from "./stage";

/**
 * PHASING THROUGH A SURFACE (EP05): a body, a ball or a hand passing through a wall is CUT by the wall's plane.
 * The part already through is hidden: the head goes in first, then the shoulders, then the rest. It must never
 * fall and fade. Where it crosses, the surface ripples like water (mint rings, a glow, sparkles), and a bright
 * seam runs along the cut.
 *
 * `phaseClip` turns the plane into a screen half-plane for a thin thing at A moving or facing along f. The cut
 * is exact in the thing's own vertical plane (the plane containing f and up). That is right for a body or a
 * ball crossing a wall, whatever the camera angle.
 */
export type PhasePlane = { p: V3; n: V3 };

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

let PH = 0;
/** a fresh id for a clipPath (scenes overlap in transitions, so ids must never repeat) */
export const phaseId = () => `phase${++PH}`;

export type PhaseCut = {
  /** the visible side as an SVG polygon (screen pixels) */
  poly: string;
  /** a point on the cut line in the world, and the line's direction */
  q: V3;
  d: V3;
};

export const phaseClip = (B: Basis, pl: PhasePlane, A: V3, f0: V3): PhaseCut | null => {
  const n = norm(pl.n);
  let f = norm([f0[0], 0, f0[2]]);
  let dn = dot(n, f);
  if (Math.abs(dn) < 0.08) {
    f = mul(n, -1);
    dn = -1;
  }
  const s = dot(n, add(pl.p, mul(A, -1))) / dn;
  const q = add(A, mul(f, s));
  const side = norm(cross(f, [0, 1, 0]));
  const d = norm(cross(n, side));
  const a = project(B, add(q, mul(d, -500)));
  const b = project(B, add(q, mul(d, 500)));
  const v = project(B, add(q, mul(f, 150 * Math.sign(dn))));
  if (!a || !b || !v) return null;
  let lx = b.s[0] - a.s[0];
  let ly = b.s[1] - a.s[1];
  const ll = Math.hypot(lx, ly) || 1;
  lx /= ll;
  ly /= ll;
  let nx = -ly;
  let ny = lx;
  if (nx * (v.s[0] - a.s[0]) + ny * (v.s[1] - a.s[1]) < 0) {
    nx = -nx;
    ny = -ny;
  }
  const F = 8000;
  const p1 = [a.s[0] - lx * F, a.s[1] - ly * F];
  const p2 = [b.s[0] + lx * F, b.s[1] + ly * F];
  const pts = [p1, p2, [p2[0] + nx * F, p2[1] + ny * F], [p1[0] + nx * F, p1[1] + ny * F]];
  return { poly: pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" "), q, d };
};

/** signed distance of a world point in front of the plane (> 0: still on this side) */
export const phaseSide = (pl: PhasePlane, P: V3) => dot(norm(pl.n), add(P, mul(pl.p, -1)));

const MINT = "#7FF0C8";
const hash = (i: number, s: number) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * The surface rippling where something passes through, drawn in a w x h box (lay it on the wall with `plane`,
 * or centre it on a billboard). p 0..1 runs the effect once: a glow swells and fades, three rings spread out
 * one after another, and sparkles drift outward. `seed` varies the sparkles.
 */
export const PhaseRipple: React.FC<{ w: number; h: number; p: number; t: number; seed?: number; id: string }> = ({ w, h, p, t, seed = 1, id }) => {
  if (p <= 0 || p >= 1) return null;
  const cx = w / 2;
  const cy = h / 2;
  const R = Math.min(w, h) / 2;
  const glow = Math.sin(Math.PI * Math.min(1, p * 1.6));
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} />
          <stop offset="35%" stopColor={MINT} stopOpacity={0.7} />
          <stop offset="100%" stopColor={MINT} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={R * (0.35 + p * 0.5)} ry={R * (0.35 + p * 0.5)} fill={`url(#${id}g)`} opacity={glow * 0.8} />
      {[0, 1, 2].map((i) => {
        const q = Math.max(0, Math.min(1, (p - i * 0.16) / 0.68));
        if (q <= 0 || q >= 1) return null;
        const r = R * (0.12 + q * 0.88);
        // the ring wobbles a little, like a disturbed liquid surface
        const wob = Math.sin(t * 18 + i * 2) * 0.04;
        return (
          <g key={i} opacity={(1 - q) * (i === 0 ? 1 : 0.75)}>
            <ellipse cx={cx} cy={cy} rx={r * (1 + wob)} ry={r * (1 - wob)} fill="none" stroke={MINT} strokeWidth={R * 0.07 * (1 - q * 0.6)} />
            <ellipse cx={cx} cy={cy} rx={r * (1 + wob)} ry={r * (1 - wob)} fill="none" stroke="#FFFFFF" strokeWidth={R * 0.02} opacity={0.8} />
          </g>
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = hash(i, seed) * Math.PI * 2;
        const d = R * (0.2 + p * (0.6 + hash(i, seed + 3) * 0.5));
        const sz = R * (0.035 + hash(i, seed + 7) * 0.04) * (1 - p);
        const x = cx + Math.cos(a) * d;
        const y = cy + Math.sin(a) * d;
        return <path key={i} d={`M ${x} ${y - sz * 2} L ${x + sz * 0.6} ${y} L ${x} ${y + sz * 2} L ${x - sz * 0.6} ${y} Z M ${x - sz * 2} ${y} L ${x} ${y + sz * 0.6} L ${x + sz * 2} ${y} L ${x} ${y - sz * 0.6} Z`} fill="#FFFFFF" opacity={0.9} />;
      })}
    </g>
  );
};

/** the bright seam along a cut: from world point a to b (the body's extent along the cut line) */
export const PhaseSeam: React.FC<{ B: Basis; a: V3; b: V3; k: number; t: number }> = ({ B, a, b, k, t }) => {
  const A = project(B, a);
  const C = project(B, b);
  if (!A || !C) return null;
  const flick = 0.85 + Math.sin(t * 40) * 0.15;
  const d = `M ${A.s[0].toFixed(1)} ${A.s[1].toFixed(1)} L ${C.s[0].toFixed(1)} ${C.s[1].toFixed(1)}`;
  return (
    <g opacity={flick}>
      <path d={d} stroke={MINT} strokeWidth={34 * k} strokeLinecap="round" opacity={0.25} />
      <path d={d} stroke={MINT} strokeWidth={16 * k} strokeLinecap="round" opacity={0.55} />
      <path d={d} stroke="#FFFFFF" strokeWidth={4 * k} strokeLinecap="round" />
    </g>
  );
};
