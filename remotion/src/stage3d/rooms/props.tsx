import React from "react";
import { mix, shade, tint } from "../../brand/color";
import type { Basis, Drawable, Item, Poly, V3 } from "../stage";
import { drawOne, lit, project } from "../stage";
import { item } from "./kit";

/**
 * HIGH-QUALITY PROPS (EP05 on): modelled pieces for close shots, not boxes standing in for things.
 * The rules they follow (references/scene-verification.md, "Props"):
 *  - real size (200 = 1 m) and real parts: a car has a bonnet, a cabin with glass, wheel arches, round wheels on
 *    axles, lights, plates and mirrors; a key has a bow with a hole, a blade with teeth and a ring;
 *  - every face has its outward normal: faces turned away from the camera are culled and the rest are drawn far
 *    to near, so a prop reads right from every side (`solid`);
 *  - text sits ON the surface (`plane`), fitted to its width (`textLength`), never a screen sticker.
 */

type P3 = Poly;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const crossV = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normz = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const centroid = (pts: V3[]): V3 => {
  const c: V3 = [0, 0, 0];
  for (const p of pts) {
    c[0] += p[0];
    c[1] += p[1];
    c[2] += p[2];
  }
  return [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length];
};

/** a shaded face; `n` its outward normal (lit by the room's key light) */
export const face = (pts: V3[], color: string, n: V3, extra: Partial<Poly> = {}): P3 => ({ kind: "poly", pts, fill: lit(color, n), normal: n, ...extra });

/** many faces drawn as one solid: back faces culled, the rest painted far to near (right for convex parts and
 *  for parts that sit on a convex body: wheels, lights, mirrors). Lines/bills go last. */
export const solid = (parts: Drawable[]): Drawable => ({
  kind: "custom",
  render: (B: Basis) => {
    const cam: V3 = [B.cam.x, B.cam.y, B.cam.z];
    const polys: { d: Drawable; dist: number }[] = [];
    const rest: Drawable[] = [];
    for (const d of parts) {
      if (d.kind !== "poly") {
        rest.push(d);
        continue;
      }
      const c = centroid(d.pts);
      if (d.normal) {
        const v = sub(c, cam);
        if (d.normal[0] * v[0] + d.normal[1] * v[1] + d.normal[2] * v[2] > 0) continue;
      }
      polys.push({ d, dist: Math.hypot(c[0] - cam[0], c[1] - cam[1], c[2] - cam[2]) - ((d as P3 & { lift?: number }).lift ?? 0) });
    }
    polys.sort((a, b) => b.dist - a.dist);
    return (
      <g>
        {polys.map((p, i) => drawOne(B, p.d, `s${i}`))}
        {rest.map((d, i) => drawOne(B, d, `r${i}`))}
      </g>
    );
  },
});

/** a flat drawing on ANY plane (a key lying on a worktop, a ticket on a fridge door): `o` the top-left corner,
 *  `u` the unit direction of the drawing's x (width w), `v` the unit direction of its y (down, height h). The
 *  SVG children use 0..w across and 0..h down. Seen from behind (against `n` = u × v… pass `twoSided` for paper)
 *  it is hidden. Cut into strips like `decal` so a steep view doesn't drift; `cell` cuts it both ways into cells of that
 *  size instead (use it for anything with writing that is seen close: plain strips leave steps in the lettering). */
export const plane = (id: string, o: V3, u: V3, v: V3, w: number, h: number, children: React.ReactNode, opts: { twoSided?: boolean; n?: V3; cell?: number } = {}): Drawable => ({
  kind: "custom",
  render: (B: Basis) => {
    // the drawing's front: u × v (x across, y down: a wall facing +x reads with u = +z, v = -y)
    const n = opts.n ?? normz(crossV(u, v));
    const c: V3 = [o[0] + u[0] * w * 0.5 + v[0] * h * 0.5, o[1] + u[1] * w * 0.5 + v[1] * h * 0.5, o[2] + u[2] * w * 0.5 + v[2] * h * 0.5];
    const view = sub(c, [B.cam.x, B.cam.y, B.cam.z]);
    if (!opts.twoSided && n[0] * view[0] + n[1] * view[1] + n[2] * view[2] >= 0) return null;
    const P = (x: number, y: number) => project(B, [o[0] + u[0] * x + v[0] * y, o[1] + u[1] * x + v[1] * y, o[2] + u[2] * x + v[2] * y]);
    if (opts.cell) {
      const nx = Math.max(1, Math.ceil(w / opts.cell));
      const ny = Math.max(1, Math.ceil(h / opts.cell));
      const cells: React.ReactNode[] = [];
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const [x0, x1, y0, y1] = [(w / nx) * i, (w / nx) * (i + 1), (h / ny) * j, (h / ny) * (j + 1)];
        const [p, q, r, s] = [P(x0, y0), P(x1, y0), P(x0, y1), P(x1, y1)];
        if (!p || !q || !r || !s) continue;
        // the best straight fit to the cell's four corners
        const a = (q.s[0] - p.s[0] + s.s[0] - r.s[0]) / 2 / (x1 - x0);
        const b = (q.s[1] - p.s[1] + s.s[1] - r.s[1]) / 2 / (x1 - x0);
        const c2 = (r.s[0] - p.s[0] + s.s[0] - q.s[0]) / 2 / (y1 - y0);
        const d = (r.s[1] - p.s[1] + s.s[1] - q.s[1]) / 2 / (y1 - y0);
        const mx = (p.s[0] + q.s[0] + r.s[0] + s.s[0]) / 4 - (a * (x0 + x1)) / 2 - (c2 * (y0 + y1)) / 2;
        const my = (p.s[1] + q.s[1] + r.s[1] + s.s[1]) / 4 - (b * (x0 + x1)) / 2 - (d * (y0 + y1)) / 2;
        cells.push(
          <g key={`${i}_${j}`} transform={`matrix(${a} ${b} ${c2} ${d} ${mx} ${my})`}>
            <clipPath id={`${id}_${i}_${j}`}><rect x={x0 - 0.5} y={y0 - 0.5} width={x1 - x0 + 1} height={y1 - y0 + 1} /></clipPath>
            <g clipPath={`url(#${id}_${i}_${j})`}>{children}</g>
          </g>,
        );
      }
      return <g>{cells}</g>;
    }
    const strips = Math.max(1, Math.min(24, Math.ceil(w / 30)));
    const out: React.ReactNode[] = [];
    for (let i = 0; i < strips; i++) {
      const x0 = (w / strips) * i;
      const x1 = (w / strips) * (i + 1);
      const T = P(x0, 0);
      const R = P(x1, 0);
      const L = P(x0, h);
      if (!T || !R || !L) continue;
      const sw = x1 - x0;
      const a = (R.s[0] - T.s[0]) / sw;
      const b = (R.s[1] - T.s[1]) / sw;
      const cc = (L.s[0] - T.s[0]) / h;
      const d = (L.s[1] - T.s[1]) / h;
      out.push(
        <g key={i} transform={`matrix(${a} ${b} ${cc} ${d} ${T.s[0] - a * x0} ${T.s[1] - b * x0})`}>
          <clipPath id={`${id}_${i}`}>
            <rect x={x0 - 0.4} y={-2} width={sw + 0.8} height={h + 4} />
          </clipPath>
          <g clipPath={`url(#${id}_${i})`}>{children}</g>
        </g>,
      );
    }
    return <g>{out}</g>;
  },
});

/** a cylinder (a lamp column, a wheel, a mug) between two points, `n` sides, radius r0 at a and r1 at b, with caps */
export const cylinder = (a: V3, b: V3, r0: number, r1: number, color: string, opts: { n?: number; capA?: string | null; capB?: string | null } = {}): P3[] => {
  const N = opts.n ?? 14;
  const ax = normz(sub(b, a));
  const ref: V3 = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1 = normz(crossV(ax, ref));
  const e2 = crossV(ax, e1);
  const ring = (c: V3, r: number) => Array.from({ length: N }, (_, i) => {
    const th = (i / N) * Math.PI * 2;
    return [c[0] + (e1[0] * Math.cos(th) + e2[0] * Math.sin(th)) * r, c[1] + (e1[1] * Math.cos(th) + e2[1] * Math.sin(th)) * r, c[2] + (e1[2] * Math.cos(th) + e2[2] * Math.sin(th)) * r] as V3;
  });
  const A = ring(a, r0);
  const Bv = ring(b, r1);
  const out: P3[] = [];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    const th = ((i + 0.5) / N) * Math.PI * 2;
    const n: V3 = normz([e1[0] * Math.cos(th) + e2[0] * Math.sin(th), e1[1] * Math.cos(th) + e2[1] * Math.sin(th), e1[2] * Math.cos(th) + e2[2] * Math.sin(th)]);
    out.push(face([A[i], A[j], Bv[j], Bv[i]], color, n));
  }
  if (opts.capA !== null) out.push(face(A, opts.capA ?? color, [-ax[0], -ax[1], -ax[2]]));
  if (opts.capB !== null) out.push(face(Bv, opts.capB ?? color, ax));
  return out;
};

/** a prism: a side profile (in the plane spanned by `along` and up, given as [s, y] points, counter-clockwise seen
 *  from the +side) pushed across from side -half to +half along `across`. Faces carry their normals. */
const prism = (origin: V3, along: V3, across: V3, profile: [number, number][], half: number, color: string, sideColor?: string, faceColor?: (i: number) => string | null): P3[] => {
  const W = (s: number, y: number, c: number): V3 => [origin[0] + along[0] * s + across[0] * c, origin[1] + y, origin[2] + along[2] * s + across[2] * c];
  const out: P3[] = [];
  const L = profile.map(([s, y]) => W(s, y, -half));
  const R = profile.map(([s, y]) => W(s, y, half));
  out.push(face(R, sideColor ?? color, across));
  out.push(face([...L].reverse(), sideColor ?? color, [-across[0], -across[1], -across[2]]));
  for (let i = 0; i < profile.length; i++) {
    const j = (i + 1) % profile.length;
    const col = faceColor ? faceColor(i) : color;
    if (col === null) continue;
    const ds = profile[j][0] - profile[i][0];
    const dy = profile[j][1] - profile[i][1];
    // outward normal of a counter-clockwise profile edge: (dy, -ds) in (s, y)
    const l = Math.hypot(ds, dy) || 1;
    const ns = dy / l;
    const ny = -ds / l;
    const n: V3 = [along[0] * ns, ny, along[2] * ns];
    out.push(face([L[i], L[j], R[j], R[i]], col, n));
  }
  return out;
};

/* ======================================================================== CAR */
export type CarOpts = { color: string; dir?: 1 | -1; kind?: "hatch" | "saloon"; seed?: number; lights?: boolean; axis?: "z" | "x"; tidy?: boolean };
/**
 * A small family car along z (a 4.1 m hatchback or a 4.5 m saloon), front toward +z (dir 1) or -z; `axis: "x"` turns it to
 * run along x (front toward +x or -x). Real
 * size (use `tidy: true` in new work: the far side's door seams no longer show through):
 * 1.75 m wide, 1.5 m tall, wheels 0.64 m across on a 2.6 m wheelbase, tucked under arches. Ground at y 0.
 */
export const car = (x: number, z: number, o: CarOpts): Item[] => {
  const d = o.dir ?? 1;
  const along: V3 = [0, 0, d];
  const across: V3 = [d, 0, 0];
  const org: V3 = [x, 0, z];
  const len = o.kind === "saloon" ? 900 : 820;
  const hl = len / 2;
  const half = 175;
  const col = o.color;
  // lower body (sill to shoulder), counter-clockwise from rear-bottom, seen from the car's right (+across)
  const lower: [number, number][] = [
    [-hl + 12, 34], [hl - 18, 34], [hl, 60], [hl, 112], [hl - 30, 140], [hl - 260, 168], [-hl + 70, 172], [-hl + 4, 160], [-hl, 120], [-hl, 52],
  ];
  const parts: Drawable[] = [];
  parts.push(...prism(org, along, across, lower, half, col, undefined, (i) => (i === 0 ? shade(col, 0.5) : col)));
  // cabin (greenhouse) narrower than the body, glass all round: windscreen, side windows, rear window
  const cs = o.kind === "saloon" ? -hl + 150 : -hl + 46;
  const cabin: [number, number][] = [
    [cs, 168], [hl - 262, 168], [hl - 420, 292], [cs + 120, 298], [cs + 10, 196],
  ];
  const ch = half - 26;
  const GL = "#3E5466";
  parts.push(...prism(org, along, across, cabin, ch, col, col, (i) => (i === 0 ? null : i === 2 ? col : GL)));
  // a door seam or handle: a thin strip on the body side that is hidden when that side looks away (`tidy`); as bare
  // lines, which have no outside, the far side's seams showed through the bonnet of a car close to the lens
  const seam = (a: V3, b: V3, stroke: string, w: number, n: V3) => {
    if (!o.tidy) return void parts.push({ kind: "line", a, b, stroke, width: w });
    const h = w * 0.6;
    const pts: V3[] = Math.abs(a[1] - b[1]) > 1 ? [[a[0], a[1], a[2] - h], [b[0], b[1], b[2] - h], [b[0], b[1], b[2] + h], [a[0], a[1], a[2] + h]] : [[a[0], a[1] - h, a[2]], [b[0], b[1] - h, b[2]], [b[0], b[1] + h, b[2]], [a[0], a[1] + h, a[2]]];
    parts.push({ kind: "poly", pts, fill: stroke, normal: n, lift: 2 } as P3);
  };
  // side windows on both sides: front door glass and rear glass split by the B-pillar, inset from the frame
  for (const sgn of [1, -1]) {
    const W = (s: number, y: number): V3 => [x + across[0] * (ch + 0.8) * sgn, y, z + along[2] * s];
    const n: V3 = [across[0] * sgn, 0, 0];
    const bp = hl - 520;
    parts.push(face([W(hl - 280, 176), W(bp + 14, 176), W(bp + 14, 286), W(hl - 412, 286)], GL, n, { stroke: shade(col, 0.4), strokeWidth: 1 } as Partial<Poly>));
    parts.push(face([W(bp - 14, 176), W(cs + 26, 176), W(cs + 26, 200), W(cs + 122, 288), W(bp - 14, 288)], GL, n));
    // door seams, handles, sill shadow
    const S = (s: number, y: number): V3 => [x + across[0] * (half + 0.8) * sgn, y, z + along[2] * s];
    seam(S(hl - 270, 48), S(hl - 270, 166), shade(col, 0.45), 1.6, n);
    seam(S(bp, 44), S(bp, 168), shade(col, 0.45), 1.6, n);
    seam(S(bp - 300, 50), S(bp - 300, 166), shade(col, 0.45), 1.6, n);
    seam(S(bp + 40, 142), S(bp + 72, 142), shade(col, 0.55), 3, n);
    seam(S(bp - 260, 142), S(bp - 228, 142), shade(col, 0.55), 3, n);
    // wing mirror
    const mz = hl - 300;
    parts.push(...cylinder([x + across[0] * (half - 4) * sgn, 178, z + along[2] * mz], [x + across[0] * (half + 26) * sgn, 184, z + along[2] * mz], 9, 12, col, { n: 8 }));
  }
  // wheels: discs in the car's sides (the y-z plane) under arches, 64 radius, tyre 44 wide; the arch is a dark
  // half-disc on the body side behind the tyre
  const R = 64;
  for (const ws of [hl - 150, -hl + 140]) {
    for (const sgn of [1, -1]) {
      const xo = x + across[0] * (half - 6) * sgn;
      const xi = x + across[0] * (half - 50) * sgn;
      const wz = z + along[2] * ws;
      const n: V3 = [across[0] * sgn, 0, 0];
      // arch shadow on the body side
      parts.push({ ...face(Array.from({ length: 13 }, (_, i) => {
        const th = (i / 12) * Math.PI;
        return [x + across[0] * (half + 0.6) * sgn, 34 + Math.sin(th) * (R + 12), wz + Math.cos(th) * (R + 12)] as V3;
      }), "#141518", n), fill: "#141518" });
      parts.push(...cylinder([xi, R, wz], [xo, R, wz], R, R, "#1B1C20", { n: 16, capA: null, capB: "#232428" }).map((p) => ({ ...p, lift: 2 }) as P3));
      // the hub: a silver disc and five bolts
      parts.push({ ...face(Array.from({ length: 12 }, (_, i) => {
        const th = (i / 12) * Math.PI * 2;
        return [xo + across[0] * 1.2 * sgn, R + Math.sin(th) * 38, wz + Math.cos(th) * 38] as V3;
      }), "#A8ADB4", n), lift: 4 } as P3);
      parts.push({ ...face(Array.from({ length: 8 }, (_, i) => {
        const th = (i / 8) * Math.PI * 2;
        return [xo + across[0] * 2 * sgn, R + Math.sin(th) * 11, wz + Math.cos(th) * 11] as V3;
      }), "#6E737A", n), lift: 6 } as P3);
    }
  }
  // lights, grille, plates on the ends
  const endF = z + along[2] * (hl + 0.8);
  const endR = z - along[2] * (hl + 0.8);
  const nF: V3 = [0, 0, d];
  const nR: V3 = [0, 0, -d];
  const E = (zz: number, xx: number, y: number): V3 => [x + across[0] * xx, y, zz];
  for (const sgn of [1, -1]) {
    parts.push({ ...face([E(endF, sgn * 150, 92), E(endF, sgn * 92, 92), E(endF, sgn * 96, 118), E(endF, sgn * 146, 120)], o.lights ? "#FFF6D0" : "#E9EEF2", nF), lift: 3 } as P3);
    parts.push({ ...face([E(endR, sgn * 160, 112), E(endR, sgn * 110, 112), E(endR, sgn * 112, 142), E(endR, sgn * 158, 144)], "#C2312A", nR), lift: 3 } as P3);
  }
  parts.push({ ...face([E(endF, -70, 74), E(endF, 70, 74), E(endF, 70, 108), E(endF, -70, 108)], "#1E2126", nF), lift: 3 } as P3);
  parts.push({ ...face([E(endF, -52, 48), E(endF, 52, 48), E(endF, 52, 68), E(endF, -52, 68)], "#F2F2EE", nF), lift: 4 } as P3);
  parts.push({ ...face([E(endR, -52, 86), E(endR, 52, 86), E(endR, 52, 106), E(endR, -52, 106)], "#F2C230", nR), lift: 4 } as P3);
  // bumpers: a darker band across each end
  parts.push({ ...face([E(endF + d * 0.4, -172, 36), E(endF + d * 0.4, 172, 36), E(endF + d * 0.4, 172, 58), E(endF + d * 0.4, -172, 58)], "#2A2C31", nF), lift: 2 } as P3);
  parts.push({ ...face([E(endR - d * 0.4, -172, 40), E(endR - d * 0.4, 172, 40), E(endR - d * 0.4, 172, 64), E(endR - d * 0.4, -172, 64)], "#2A2C31", nR), lift: 2 } as P3);
  if (o.axis === "x") {
    // the same car turned a quarter: +z becomes +x (a car crossing the end of the street)
    const T = (p: V3): V3 => [x + (p[2] - z), p[1], z - (p[0] - x)];
    const turned = parts.map((p) => {
      const q = p as P3 & { a?: V3; b?: V3; pts?: V3[]; normal?: V3 };
      return { ...q, ...(q.pts ? { pts: q.pts.map(T) } : {}), ...(q.a ? { a: T(q.a) } : {}), ...(q.b ? { b: T(q.b) } : {}), ...(q.normal ? { normal: [q.normal[2], q.normal[1], -q.normal[0]] as V3 } : {}) } as Drawable;
    });
    return [
      item([x, 0.5, z], [{ kind: "poly", pts: [[x - hl - 10, 0.6, z - half - 20], [x + hl + 10, 0.6, z - half - 20], [x + hl + 10, 0.6, z + half + 20], [x - hl - 10, 0.6, z + half + 20]], fill: "#000000", opacity: 0.22 }], { bounds: [[x - hl - 10, 0, z - half - 20], [x + hl + 10, 1, z + half + 20]] }),
      item([x, 150, z], [solid(turned)], { bounds: [[x - hl - 2, 0, z - half - 30], [x + hl + 2, 300, z + half + 30]] }),
    ];
  }
  const items: Item[] = [
    // a soft contact shadow under it
    item([x, 0.5, z], [{ kind: "poly", pts: [[x - half - 20, 0.6, z - hl - 10], [x + half + 20, 0.6, z - hl - 10], [x + half + 20, 0.6, z + hl + 10], [x - half - 20, 0.6, z + hl + 10]], fill: "#000000", opacity: 0.22 }], { bounds: [[x - half - 20, 0, z - hl - 10], [x + half + 20, 1, z + hl + 10]] }),
    item([x, 150, z], [solid(parts)], { bounds: [[x - half - 30, 0, z - hl - 2], [x + half + 30, 300, z + hl + 2]] }),
  ];
  return items;
};

/* ======================================================================== LAMPPOST */
/** a 5 m street lamp: a cast-iron base, a tapered round column 0.18 m thick at the foot, a curved arm and a lantern
 *  over the road side (`side` +1: the arm reaches toward -x… the road is toward -side) */
export const lamppost = (x: number, z: number, side: 1 | -1, on = 0): Item => {
  const IRON = "#2B2E35";
  const parts: Drawable[] = [];
  parts.push(...cylinder([x, 0, z], [x, 90, z], 30, 24, IRON, { n: 10, capA: null }));
  parts.push(...cylinder([x, 90, z], [x, 112, z], 20, 20, shade(IRON, 0.1), { n: 10, capA: null }));
  parts.push(...cylinder([x, 112, z], [x, 960, z], 18, 11, IRON, { n: 10, capA: null }));
  // the arm: three short tubes curving out over the road
  const arm: V3[] = [[x, 940, z], [x - side * 40, 990, z], [x - side * 110, 1010, z], [x - side * 170, 1000, z]];
  for (let i = 0; i < arm.length - 1; i++) parts.push(...cylinder(arm[i], arm[i + 1], 8, 7, IRON, { n: 8, capA: null, capB: null }));
  // the lantern: a dark hood over a glowing glass box
  const lx = x - side * 170;
  parts.push(...cylinder([lx, 1004, z], [lx, 1022, z], 34, 14, IRON, { n: 10 }));
  parts.push(...cylinder([lx, 966, z], [lx, 1004, z], 26, 30, on > 0 ? "#FFE9B0" : "#E8EEF0", { n: 10, capA: "#FFF1D6" }));
  return item([x, 500, z], [solid(parts)], { bounds: [[x - 30, 0, z - 30], [x + 30, 1030, z + 30]] });
};

/* ======================================================================== FOOTBALL */
/** a real football (0.22 m across): white panels, black pentagons, seams, shaded like a ball, spinning `spin` */
export const footballSvg = (sx: number, sy: number, r: number, spin: number, id: string) => {
  const pent = (cx: number, cy: number, rr: number, rot: number) =>
    Array.from({ length: 5 }, (_, i) => {
      const a = rot + (i / 5) * Math.PI * 2 - Math.PI / 2;
      return `${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`;
    }).join(" ");
  const ring = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2 + Math.PI / 5;
    return [Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78] as [number, number];
  });
  return (
    <g transform={`translate(${sx} ${sy})`}>
      <defs>
        <radialGradient id={`${id}g`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#E9E6DE" />
          <stop offset="100%" stopColor="#A9A49A" />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle r={r} />
        </clipPath>
      </defs>
      <circle r={r} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`} transform={`rotate(${spin})`}>
        <polygon points={pent(0, 0, r * 0.34, 0)} fill="#1F1F22" />
        {ring.map(([px, py], i) => (
          <g key={i}>
            <line x1={Math.cos((i / 5) * Math.PI * 2 - Math.PI / 2) * r * 0.34} y1={Math.sin((i / 5) * Math.PI * 2 - Math.PI / 2) * r * 0.34} x2={px * 0.78} y2={py * 0.78} stroke="#8E8A82" strokeWidth={Math.max(0.6, r * 0.04)} />
            <polygon points={pent(px * 1.18, py * 1.18, r * 0.3, (i / 5) * Math.PI * 2 + Math.PI / 5)} fill="#1F1F22" />
          </g>
        ))}
      </g>
      <circle r={r} fill="none" stroke="#6E6A62" strokeWidth={Math.max(0.6, r * 0.05)} />
      <ellipse cx={-r * 0.32} cy={-r * 0.38} rx={r * 0.22} ry={r * 0.12} fill="#FFFFFF" opacity={0.55} transform={`rotate(-30 ${-r * 0.32} ${-r * 0.38})`} />
    </g>
  );
};

/* ======================================================================== KEYS */
/** a bunch of house keys as a drawing 40 x 30 (world units: 20 x 15 cm) to lay on a surface with `plane`: a split
 *  ring, a brass Yale key (round bow with a hole, a toothed blade), a silver mortice key, a leather fob */
export const keysSvg = (
  <g>
    {/* leather fob */}
    <g transform="translate(6 4) rotate(-24)">
      <rect x={-5} y={0} width={10} height={16} rx={3.5} fill="#2E6B5C" stroke="#1E4A40" strokeWidth={0.6} />
      <line x1={-3} y1={3} x2={3} y2={3} stroke="#7FB8A8" strokeWidth={0.5} strokeDasharray="1 0.8" />
    </g>
    {/* split ring */}
    <circle cx={12} cy={9} r={4.2} fill="none" stroke="#B9BEC4" strokeWidth={1.4} />
    <circle cx={12} cy={9} r={4.2} fill="none" stroke="#6E747C" strokeWidth={0.4} />
    {/* brass Yale key: bow with a hole, shoulder, toothed blade */}
    <g transform="translate(14 11) rotate(18)">
      <path d="M 2 -4.6 A 4.6 4.6 0 1 0 2 4.6 L 5 3.2 L 5 -3.2 Z" fill="#D8B85A" stroke="#8C7330" strokeWidth={0.5} />
      <circle cx={-1.4} cy={0} r={1.5} fill="#E8E2D2" stroke="#8C7330" strokeWidth={0.4} />
      <path d="M 5 -2.4 L 22 -2.4 L 24 -0.6 L 24 1.2 L 21.5 1.2 L 20.5 2.6 L 19 1.2 L 17.6 2.8 L 16 1.2 L 14.4 2.6 L 13 1.2 L 11.5 2.4 L 10 1.2 L 5 1.2 Z" fill="#E2C46A" stroke="#8C7330" strokeWidth={0.5} />
      <line x1={6} y1={-0.6} x2={22} y2={-0.6} stroke="#A88B3C" strokeWidth={0.4} />
    </g>
    {/* silver mortice key: ring bow, long shank, a bit with wards */}
    <g transform="translate(12 13) rotate(72)">
      <circle cx={0} cy={0} r={3.6} fill="none" stroke="#B9C2CC" strokeWidth={1.6} />
      <rect x={3.4} y={-0.9} width={13} height={1.8} rx={0.6} fill="#C9D0D8" stroke="#6C7682" strokeWidth={0.4} />
      <path d="M 14 0.9 L 14 4.4 L 15.2 4.4 L 15.2 3 L 16.4 3 L 16.4 0.9 Z" fill="#C9D0D8" stroke="#6C7682" strokeWidth={0.4} />
    </g>
  </g>
);

/* ======================================================================== SUITCASE */
/** a hard-shell wheeled suitcase (0.42 x 0.26 x 0.68 m) standing at (x, y, z) turned by `yaw` (degrees, 0: its
 *  wide side faces +z), the telescopic handle out to `handle` (0..1) */
/** the suitcase's frame: P(across, front, up) from the middle of its base. `tilt` turns it about its width, the
 *  top going back toward -D (the telescopic handle's side); at 90-110 it lies in the air, handle pointing back */
const suitFrame = (x: number, y: number, z: number, yaw: number, tilt: number) => {
  const ry = (yaw * Math.PI) / 180;
  const tl = (tilt * Math.PI) / 180;
  const W: V3 = [Math.cos(ry), 0, -Math.sin(ry)];
  const D: V3 = [Math.sin(ry), 0, Math.cos(ry)];
  const UP: V3 = [-Math.sin(tl) * D[0], Math.cos(tl), -Math.sin(tl) * D[2]];
  const Dt: V3 = [D[0] * Math.cos(tl), Math.sin(tl), D[2] * Math.cos(tl)];
  const P = (a: number, b: number, c: number): V3 => [x + W[0] * a + Dt[0] * b + UP[0] * c, y + Dt[1] * b + UP[1] * c, z + W[2] * a + Dt[2] * b + UP[2] * c];
  return { W, D, UP, Dt, P };
};
const SUIT = { hw: 42, hd: 26, H: 136, reach: 90 };
/** the telescopic handle's grip bar (`handle` 0..1 out) and the case's box, for a hand to hold and the sort */
export const suitcaseHandle = (x: number, y: number, z: number, yaw: number, handle: number, tilt = 0) => {
  const { W, P } = suitFrame(x, y, z, yaw, tilt);
  const ht = 14 + SUIT.H + handle * SUIT.reach;
  const pts = [P(0, -SUIT.hd + 4, ht)];
  for (const a of [-SUIT.hw, SUIT.hw]) for (const b of [-SUIT.hd, SUIT.hd]) for (const c of [0, 14 + SUIT.H]) pts.push(P(a, b, c));
  const lo: V3 = [0, 1, 2].map((i) => Math.min(...pts.map((q) => q[i]))) as V3;
  const hi: V3 = [0, 1, 2].map((i) => Math.max(...pts.map((q) => q[i]))) as V3;
  return { p: pts[0], r: W, center: P(0, 0, (14 + SUIT.H) / 2), box: [lo, hi] as [V3, V3] };
};

export const suitcase = (x: number, y: number, z: number, yaw: number, color: string, handle = 1, tilt = 0): Drawable => {
  const { W, UP, Dt, P } = suitFrame(x, y, z, yaw, tilt);
  const { hw, hd, H } = SUIT;
  const parts: Drawable[] = [];
  const corners = (c: number) => [P(-hw, -hd, c), P(hw, -hd, c), P(hw, hd, c), P(-hw, hd, c)];
  const lo = corners(14);
  const hi = corners(14 + H);
  const nW: V3 = W;
  const nD: V3 = Dt;
  parts.push(face(hi, tint(color, 0.08), UP));
  parts.push(face([lo[0], lo[1], hi[1], hi[0]], color, [-nD[0], -nD[1], -nD[2]]));
  parts.push(face([lo[3], lo[2], hi[2], hi[3]].reverse(), color, nD));
  parts.push(face([lo[0], lo[3], hi[3], hi[0]].reverse(), shade(color, 0.08), [-nW[0], -nW[1], -nW[2]]));
  parts.push(face([lo[1], lo[2], hi[2], hi[1]], shade(color, 0.08), nW));
  // ridges on the front shell, the zip line round the middle
  for (const a of [-24, 0, 24]) parts.push({ kind: "line", a: P(a, hd + 0.8, 24), b: P(a, hd + 0.8, 14 + H - 10), stroke: shade(color, 0.22), width: 2 });
  for (const s of [-1, 1]) parts.push({ kind: "line", a: P(s * (hw + 0.6), -hd + 6, 16), b: P(s * (hw + 0.6), -hd + 6, 14 + H), stroke: shade(color, 0.4), width: 1.6 });
  // wheels at the four bottom corners
  for (const [a, b] of [[-hw + 8, -hd + 8], [hw - 8, -hd + 8], [-hw + 8, hd - 8], [hw - 8, hd - 8]] as [number, number][]) {
    parts.push(...cylinder(P(a - 4, b, 7), P(a + 4, b, 7), 7, 7, "#1B1C20", { n: 8 }));
  }
  // carry handle on top and the telescopic handle at the back
  parts.push({ kind: "line", a: P(-14, 0, 14 + H + 6), b: P(14, 0, 14 + H + 6), stroke: "#1B1C20", width: 4 });
  if (handle > 0) {
    const ht = 14 + H + handle * SUIT.reach;
    for (const s of [-1, 1]) parts.push({ kind: "line", a: P(s * 22, -hd + 4, 14 + H), b: P(s * 22, -hd + 4, ht), stroke: "#8A8F96", width: 3.4 });
    parts.push({ kind: "line", a: P(-24, -hd + 4, ht), b: P(24, -hd + 4, ht), stroke: "#1B1C20", width: 6 });
  }
  return solid(parts);
};

/* ======================================================================== CAP */
/** a baseball cap (crown + peak) at p, peak toward yaw, tumbling by `spin` degrees about its side axis */
export const capProp = (p: V3, yaw: number, spin: number, color: string): Drawable => {
  const ry = (yaw * Math.PI) / 180;
  const sp = (spin * Math.PI) / 180;
  const f: V3 = [Math.sin(ry), 0, Math.cos(ry)];
  const r: V3 = [Math.cos(ry), 0, -Math.sin(ry)];
  const upv: V3 = [-Math.sin(sp) * f[0], Math.cos(sp), -Math.sin(sp) * f[2]];
  const fw: V3 = [f[0] * Math.cos(sp), Math.sin(sp), f[2] * Math.cos(sp)];
  const Q = (a: number, b: number, c: number): V3 => [p[0] + r[0] * a + fw[0] * b + upv[0] * c, p[1] + fw[1] * b + upv[1] * c, p[2] + r[2] * a + fw[2] * b + upv[2] * c];
  const parts: Drawable[] = [];
  const N = 10;
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2;
    const a1 = ((i + 1) / N) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const n: V3 = normz([r[0] * Math.cos(am) + fw[0] * Math.sin(am) + upv[0] * 0.6, fw[1] * Math.sin(am) + upv[1] * 0.6, r[2] * Math.cos(am) + fw[2] * Math.sin(am) + upv[2] * 0.6]);
    parts.push(face([Q(Math.cos(a0) * 20, Math.sin(a0) * 22, 0), Q(Math.cos(a1) * 20, Math.sin(a1) * 22, 0), Q(0, 0, 18)], color, n));
  }
  parts.push(face([Q(-16, 14, 0.5), Q(16, 14, 0.5), Q(18, 40, -2), Q(-18, 40, -2)], shade(color, 0.15), upv));
  return solid(parts);
};

/* ======================================================================== HOLDALL */
/** a big soft bag lying along x on the floor at x, z (70 cm long, 40 cm thick), its strap standing up at y 102 */
export const holdall = (x: number, z: number, dk: (c: string) => string = (c) => c, color = "#B4553F"): Item =>
  item([x, 44, z], [
    ...cylinder([x - 66, 40, z], [x + 68, 40, z], 39, 39, dk(color), { n: 16, capA: dk(mix(color, "#000000", 0.2)), capB: dk(mix(color, "#000000", 0.2)) }),
    { kind: "line", a: [x - 32, 76, z - 10], b: [x - 14, 102, z], stroke: dk("#F1E4C6"), width: 5 },
    { kind: "line", a: [x - 14, 102, z], b: [x + 16, 102, z], stroke: dk("#F1E4C6"), width: 5 },
    { kind: "line", a: [x + 16, 102, z], b: [x + 34, 76, z - 10], stroke: dk("#F1E4C6"), width: 5 },
  ], { bounds: [[x - 68, 0, z - 40], [x + 70, 104, z + 40]] });

/* ======================================================================== BUS */
/** a 12 m single-deck city bus (2.5 m wide, 3.1 m tall) on the road between x0 and x0 + 2·half, its front at zf
 *  facing +z (dir 1) or -z: glass windscreen, a row of side windows, two doors on the kerb side (+x), round
 *  wheels under arches, a lit destination display with the route number laid on it */
export const bus = (id: string, cx: number, zf: number, color: string, route: string, dir: 1 | -1 = 1, tiltDeg = 0): Item[] => {
  const half = 230;
  const L = 2400;
  const along: V3 = [0, 0, dir];
  const across: V3 = [dir, 0, 0];
  const zc = zf - dir * (L / 2);
  const org: V3 = [cx, 0, zc];
  const hl = L / 2;
  const profile: [number, number][] = [[-hl, 44], [hl, 44], [hl, 560], [hl - 30, 612], [-hl + 20, 616], [-hl, 590]];
  const parts: Drawable[] = [];
  parts.push(...prism(org, along, across, profile, half, color, undefined, (i) => (i === 0 ? "#1B1C20" : i === 3 ? "#E9E6DE" : color)));
  const S = (sgn: number, s: number, y: number): V3 => [cx + across[0] * (half + 0.8) * sgn, y, zc + along[2] * s];
  const GL = "#2E3D50";
  for (const sgn of [1, -1]) {
    const n: V3 = [across[0] * sgn, 0, 0];
    // window band and windows
    for (let s = -hl + 120; s < hl - 380; s += 300) parts.push({ ...face([S(sgn, s, 300), S(sgn, s + 270, 300), S(sgn, s + 270, 540), S(sgn, s, 540)], GL, n), lift: 2 } as Poly);
    // a livery stripe under the windows
    parts.push({ ...face([S(sgn, -hl, 250), S(sgn, hl, 250), S(sgn, hl, 280), S(sgn, -hl, 280)], "#2E7D6B", n), lift: 1 } as Poly);
    // wheels
    for (const ws of [hl - 420, -hl + 520]) {
      const wz = zc + along[2] * ws;
      parts.push({ ...face(Array.from({ length: 13 }, (_, i) => {
        const th = (i / 12) * Math.PI;
        return [cx + across[0] * (half + 0.6) * sgn, 44 + Math.sin(th) * 118, wz + Math.cos(th) * 118] as V3;
      }), "#141518", n), lift: 1 } as Poly);
      const xo = cx + across[0] * (half - 8) * sgn;
      const xi = cx + across[0] * (half - 70) * sgn;
      parts.push(...cylinder([xi, 100, wz], [xo, 100, wz], 100, 100, "#1B1C20", { n: 16, capA: null, capB: "#26272C" }).map((p) => ({ ...p, lift: 3 }) as Poly));
      parts.push({ ...face(Array.from({ length: 12 }, (_, i) => {
        const th = (i / 12) * Math.PI * 2;
        return [xo + across[0] * 1.5 * sgn, 100 + Math.sin(th) * 52, wz + Math.cos(th) * 52] as V3;
      }), "#9EA3AA", n), lift: 5 } as Poly);
    }
  }
  // doors on the kerb side (+x in the bus's frame)
  for (const ds of [hl - 260, -hl + 1100]) {
    const n: V3 = [across[0], 0, 0];
    parts.push({ ...face([S(1, ds - 110, 50), S(1, ds + 110, 50), S(1, ds + 110, 540), S(1, ds - 110, 540)], "#3A4B5E", n), lift: 3 } as Poly);
    parts.push({ kind: "line", a: S(1, ds, 52), b: S(1, ds, 538), stroke: "#1B1C20", width: 3 });
  }
  // the front: windscreen, destination display, lights, plate
  const zF = zf + dir * 0.8;
  const nF: V3 = [0, 0, dir];
  const F = (xx: number, y: number): V3 => [cx + across[0] * xx, y, zF];
  parts.push({ ...face([F(-half + 20, 200), F(half - 20, 200), F(half - 20, 520), F(-half + 20, 520)], GL, nF), lift: 2 } as Poly);
  parts.push({ ...face([F(-half + 30, 532), F(half - 30, 532), F(half - 30, 590), F(-half + 30, 590)], "#14161B", nF), lift: 2 } as Poly);
  for (const sgn of [1, -1]) parts.push({ ...face([F(sgn * (half - 20), 90), F(sgn * (half - 70), 90), F(sgn * (half - 70), 126), F(sgn * (half - 20), 126)], "#FFF4D0", nF), lift: 3 } as Poly);
  parts.push({ ...face([F(-56, 60), F(56, 60), F(56, 84), F(-56, 84)], "#F2F2EE", nF), lift: 3 } as Poly);
  const dispW = 2 * half - 60;
  parts.push(plane(`${id}dest`, [cx - across[0] * (half - 30), 590, zF + dir * 0.6], across, [0, -1, 0], dispW, 58, (
    <g>
      <text x={34} y={46} fontFamily="Inter, Arial, sans-serif" fontWeight={800} fontSize={44} fill="#FFB347">{route}</text>
      <text x={96} y={44} fontFamily="Inter, Arial, sans-serif" fontWeight={700} fontSize={30} fill="#FFB347" textLength={dispW - 130} lengthAdjust="spacingAndGlyphs">TOWN CENTRE</text>
    </g>
  ), { n: nF }));
  // tilt about the near-side wheels (x) when the bus is lifted by the wind: rotate every point about the kerb edge
  const rot = (d: Drawable): Drawable => {
    if (!tiltDeg) return d;
    const th = (tiltDeg * Math.PI) / 180;
    const px = cx - half;
    const R = (p: V3): V3 => {
      const dx = p[0] - px;
      return [px + dx * Math.cos(th) - p[1] * Math.sin(th), dx * Math.sin(th) + p[1] * Math.cos(th), p[2]];
    };
    if (d.kind === "poly") return { ...d, pts: d.pts.map(R), normal: d.normal ? R([d.normal[0] + px, d.normal[1], d.normal[2]]).map((v, i) => (i === 0 ? v - px : v)) as V3 : undefined };
    if (d.kind === "line") return { ...d, a: R(d.a), b: R(d.b) };
    return d;
  };
  const z0 = Math.min(zf, zf - dir * L);
  const z1 = Math.max(zf, zf - dir * L);
  return [
    item([cx, 0.5, zc], [{ kind: "poly", pts: [[cx - half - 20, 0.6, z0 - 10], [cx + half + 20, 0.6, z0 - 10], [cx + half + 20, 0.6, z1 + 10], [cx - half - 20, 0.6, z1 + 10]], fill: "#000000", opacity: 0.24 }], { bounds: [[cx - half - 20, 0, z0 - 10], [cx + half + 20, 1, z1 + 10]] }),
    item([cx, 320, zc], [solid(parts.map(rot))], { bounds: [[cx - half - 10, 0, z0 - 2], [cx + half + 10, 620 + (tiltDeg ? 200 : 0), z1 + 2]] }),
  ];
};
