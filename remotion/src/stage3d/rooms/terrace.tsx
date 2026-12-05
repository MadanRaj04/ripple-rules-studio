import React from "react";
import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import type { Basis, Drawable, Item, V3 } from "../stage";
import { box, floorEllipse, project, quad } from "../stage";
import { item, num, rnd, solid, str, type Room } from "./kit";
import { starDome } from "./sky";

/**
 * TERRACE (EP03 "No Sleep"): a quiet residential street of terraced brick houses, where Theo lives, in the
 * blackout: no streetlight, no lit window, only stars, the moon and the odd candle. A crossroads at the far end.
 *
 * Real proportions at 200 units = 1 m (an adult is ~356): a 5 m road (x -500..500), 2 m pavements to the house
 * fronts at x ±900, houses 5 m wide and two storeys (2.8 m each) under slate roofs, doors 1 x 2.2 m up one step.
 *
 * Options (setProps / setKeys):
 *   power      0..1 streetlights and windows (default 0: the blackout)
 *   candles    0..1 the few candlelit windows (default 1)
 *   stars      0..1 (default 1);  milky 0..1 the Milky Way;  moon 0..1 the moon over the far end (default 1)
 *   theoDoor   0..1 Theo's front door: 0 shut, 1 open (swung into the hall). Key it to slam it.
 *   hall       0..1 the candle in Theo's hall (default 1): warm light through the open door, spilling onto the step
 *   sign       the street-name plate at the corner (default "MAPLE ROAD");  signFade 0..1 its letters scramble
 *              and fade (a street you can't remember)
 *
 * Marks: Theo's house is on the right, z 0..1000; its door z 250..450 (centre 350), the hall floor y 60 behind
 * it (x 900..1700). Theo stands in the doorway at x 960, z 350 (ground 60); Pip on the pavement just short
 * of the door at x 700, z 140, so the two face each other at an angle (Pip yaw 51, Theo yaw -129) and a
 * camera on the road doesn't see one straight behind the other. Houses run z -6000..4800 on both sides; the cross street is z 4800..5800
 * (road z 5000..5600); the street-name plate stands low on two legs on the right-hand corner, on the cross
 * street's pavement clear of the corner house (x 550..890, z 4870, plate y 160..250, chest height), readable
 * both ways along the street. Pip stops at the kerb beside it at x 480, z 4560. Lamps: x ±560, z -4700 + 1400 n.
 */
const FRONT = 900;
const KERB = 500;
const HOUSE_W = 1000;
const DEPTH = 1100;
const STOREY = 560;
const STEP = 60;
const H = STEP + 2 * STOREY + 80; // to the eaves
const Z0 = -6000;
const CROSS0 = 4800;
const CROSS1 = 5800;
const ZEND = 16000;
const THEO_Z0 = 0;

const BRICK = ["#7A4A3A", "#8A5A44", "#6E5244", "#9A6A4E", "#5E4A42", "#7D5E4C", "#B9A98E", "#7F918C"];
const DOORS = ["#8E3B2F", "#C98A2E", "#3F6B5C", "#2E3F5C", "#1E2024", "#6B4A33"];

type House = { p0: V3; a: V3; n: V3; w: number; col: string; door: string; du: number; theo?: boolean; seed: number; end?: boolean };

export const terrace: Room = (o, t, u) => {
  const power = Math.max(0, Math.min(1, num(o, "power", 0)));
  const candles = num(o, "candles", 1);
  const open = Math.max(0, Math.min(1, num(o, "theoDoor", 0)));
  const hallC = num(o, "hall", 1);
  // moonlight keeps the brick readable: dark, but never black
  const dk = 0.52 + (1 - power) * 0.12;
  const night = (c: string, k = dk) => mix(c, "#0B1020", k);
  const sky: [string, string, string] = power > 0.5 ? ["#0A1130", "#1C2A52", "#6A4E48"] : ["#03061A", "#0A1534", "#1F2E4E"];
  const flick = (i: number) => 0.8 + 0.2 * Math.sin(t * 9 + i * 3.1) * Math.sin(t * 5.3 + i);

  const under: Drawable[] = [];
  const stars = num(o, "stars", 1);
  if (stars > 0) under.push(starDome(t, stars, num(o, "milky", 0)));
  const moon = num(o, "moon", 1);
  if (moon > 0)
    under.push({
      kind: "custom",
      render: (B: Basis) => {
        const d: V3 = [0.2, 0.3, 0.93];
        const p = project(B, [B.cam.x + d[0] * 90000, B.cam.y + d[1] * 90000, B.cam.z + d[2] * 90000]);
        if (!p) return null;
        const r = B.f * 0.028;
        return (
          <g opacity={moon}>
            <circle cx={p.s[0]} cy={p.s[1]} r={r * 5} fill={`url(#moonGlow${u})`} />
            <circle cx={p.s[0]} cy={p.s[1]} r={r} fill="#F4EEDC" />
            <circle cx={p.s[0] - r * 0.3} cy={p.s[1] - r * 0.2} r={r * 0.22} fill="#DCD4BE" />
            <circle cx={p.s[0] + r * 0.35} cy={p.s[1] + r * 0.3} r={r * 0.15} fill="#DCD4BE" />
          </g>
        );
      },
    });
  // ground: road, kerbs, pavements (and the cross street)
  // the ground, the road and the cross street run on to the horizon; fog takes them before they end
  under.push(quad([-90000, 0, -90000], [90000, 0, -90000], [90000, 0, 90000], [-90000, 0, 90000], night("#3A3C42"), { normal: [0, 1, 0] }));
  under.push(quad([-KERB, 0.5, -60000], [KERB, 0.5, -60000], [KERB, 0.5, 70000], [-KERB, 0.5, 70000], night("#2C2F36"), { normal: [0, 1, 0] }));
  under.push(quad([-70000, 0.6, CROSS0 + 200], [70000, 0.6, CROSS0 + 200], [70000, 0.6, CROSS1 - 200], [-70000, 0.6, CROSS1 - 200], night("#2C2F36"), { normal: [0, 1, 0] }));
  for (const s of [-1, 1]) {
    for (const [za, zb] of [[-60000, CROSS0 + 200], [CROSS1 - 200, 70000]])
      under.push(quad([s * KERB, 0.8, za], [s * (KERB + 26), 0.8, za], [s * (KERB + 26), 0.8, zb], [s * KERB, 0.8, zb], night("#8A8C92"), { normal: [0, 1, 0] }));
    for (let z = Z0; z < ZEND; z += 260) if (z < CROSS0 || z > CROSS1) under.push({ kind: "line", a: [s * (KERB + 26), 0.9, z], b: [s * FRONT, 0.9, z], stroke: night("#2E3036"), width: 3, opacity: 0.5 });
  }
  for (let z = Z0; z < ZEND; z += 500) if (z < CROSS0 || z > CROSS1) under.push(quad([-10, 0.9, z], [10, 0.9, z], [10, 0.9, z + 250], [-10, 0.9, z + 250], night("#C9C4B4", 0.45), { normal: [0, 1, 0] }));

  const items: Item[] = [];

  /* ---------------- houses */
  const houses: House[] = [];
  let seed = 0;
  // along the street: both sides, before and after the cross street
  for (const s of [-1, 1] as const)
    for (const [za, zb] of [[Z0, CROSS0], [CROSS1, ZEND]]) {
      for (let z = za; z < zb; z += HOUSE_W) {
        const i = seed++;
        // the front reads left to right as seen from the road
        const p0: V3 = s > 0 ? [FRONT, 0, z + HOUSE_W] : [-FRONT, 0, z];
        const a: V3 = s > 0 ? [0, 0, -1] : [0, 0, 1];
        const theo = s > 0 && z === THEO_Z0;
        houses.push({ p0, a, n: [-s, 0, 0], w: HOUSE_W, col: BRICK[i % BRICK.length], door: theo ? "#2F5D62" : DOORS[(i * 7) % DOORS.length], du: theo ? HOUSE_W - 450 : i % 2 ? 140 : 660, theo, seed: i, end: z + HOUSE_W === CROSS0 || z === CROSS1 });
      }
    }
  // along the cross street, facing it (beyond the corner houses)
  for (const s of [-1, 1] as const)
    for (const [zf, nz] of [[CROSS0, 1], [CROSS1, -1]] as [number, 1 | -1][])
      for (let x = FRONT + DEPTH; x < 9000; x += HOUSE_W) {
        const i = seed++;
        const xa = s * x;
        const xb = s * (x + HOUSE_W);
        // left to right as seen from the cross street
        const [l, r] = nz > 0 ? [Math.min(xa, xb), Math.max(xa, xb)] : [Math.max(xa, xb), Math.min(xa, xb)];
        houses.push({ p0: [l, 0, zf], a: [Math.sign(r - l), 0, 0], n: [0, 0, nz], w: HOUSE_W, col: BRICK[(i * 3) % BRICK.length], door: DOORS[(i * 5) % DOORS.length], du: i % 2 ? 140 : 660, seed: i });
      }

  for (const h of houses) {
    const { p0, a, n } = h;
    // local (along, up, depth into the house) to world
    const W = (uu: number, y: number, d = 0): V3 => [p0[0] + a[0] * uu - n[0] * d, y, p0[2] + a[2] * uu - n[2] * d];
    const rect = (u0: number, u1: number, y0: number, y1: number, d = 0): V3[] => [W(u0, y0, d), W(u1, y0, d), W(u1, y1, d), W(u0, y1, d)];
    const doorU = h.du;
    const bayU = h.du < 400 ? 520 : 120;
    const holes: V3[][] = [rect(doorU, doorU + 200, STEP, STEP + 440), rect(bayU, bayU + 340, STEP + 120, STEP + 500)];
    const ups = [130, 600].map((x) => [x, x + 260] as [number, number]);
    for (const [u0, u1] of ups) holes.push(rect(u0, u1, STEP + STOREY + 120, STEP + STOREY + 460));
    const draw: Drawable[] = [];
    // behind the windows: rooms (back wall, side walls, floor and ceiling, a curtain), dark, a few with a candle.
    // The front wall is drawn after them, so they show only through its openings, from any angle. The houses on
    // the cross street, only ever seen far off, keep a flat dark pane.
    const lit = rnd(h.seed, 61) < 0.18 && !h.theo ? candles : 0;
    const P = (pts: V3[], fill: string, nn: V3, extra: Partial<Drawable> = {}): Drawable => ({ kind: "poly", pts, fill, normal: nn, ...extra }) as Drawable;
    const na: V3 = [a[0], 0, a[2]];
    const room = (u0: number, u1: number, y0: number, y1: number, k: number, fl: number, ce: number, si: number) => {
      const glow = k > 0 ? 0.55 * k * flick(h.seed) : 0;
      const wall = mix(mix("#1C1A22", "#E89A4A", glow), "#FFD58A", 0.7 * power);
      if (n[0] === 0) return void draw.push(quad(...(rect(u0, u1, y0, y1, 70) as [V3, V3, V3, V3]), mix("#0E1220", "#FFD58A", 0.8 * power), { normal: n }));
      const D0 = 30; // the wall's thickness: the window sits in its reveal
      const D1 = 420; // the room's back wall
      const r0 = u0 - 120;
      const r1 = u1 + 120;
      draw.push(P(rect(r0, r1, fl, ce, D1), wall, n));
      draw.push(P([W(r0, fl, D0), W(r0, fl, D1), W(r0, ce, D1), W(r0, ce, D0)], mix(wall, "#000000", 0.25), na));
      draw.push(P([W(r1, fl, D1), W(r1, fl, D0), W(r1, ce, D0), W(r1, ce, D1)], mix(wall, "#000000", 0.25), [-na[0], 0, -na[2]]));
      draw.push(P([W(r0, fl, D0), W(r1, fl, D0), W(r1, fl, D1), W(r0, fl, D1)], mix(wall, "#000000", 0.4), [0, 1, 0]));
      draw.push(P([W(r0, ce, D1), W(r1, ce, D1), W(r1, ce, D0), W(r0, ce, D0)], mix(wall, "#000000", 0.15), [0, -1, 0]));
      // a curtain drawn half across, on one side or the other
      const cw = (u1 - u0) * (0.25 + 0.3 * rnd(si, 63));
      const cc = mix(["#6E3B3B", "#3F5A6B", "#8A7A5A", "#4E5E4A"][si % 4], "#0B1020", 0.55 - glow * 0.3);
      if (rnd(si, 64) < 0.7) draw.push(P(rnd(si, 65) < 0.5 ? rect(u0, u0 + cw, y0, y1, D0 + 14) : rect(u1 - cw, u1, y0, y1, D0 + 14), cc, n));
      // the reveal round the opening
      const rv = night(mix(h.col, "#000000", 0.2));
      draw.push(P([W(u0, y0, 0), W(u0, y0, D0), W(u0, y1, D0), W(u0, y1, 0)], rv, na));
      draw.push(P([W(u1, y0, D0), W(u1, y0, 0), W(u1, y1, 0), W(u1, y1, D0)], rv, [-na[0], 0, -na[2]]));
      draw.push(P([W(u0, y0, 0), W(u1, y0, 0), W(u1, y0, D0), W(u0, y0, D0)], night("#C9C1B0"), [0, 1, 0]));
      draw.push(P([W(u0, y1, D0), W(u1, y1, D0), W(u1, y1, 0), W(u0, y1, 0)], mix(rv, "#000000", 0.3), [0, -1, 0]));
      // the glass: a faint sheen of the moonlit sky
      draw.push(P(rect(u0, u1, y0, y1, D0), "#9FB0D0", n, { opacity: 0.08 }));
    };
    room(bayU, bayU + 340, STEP + 120, STEP + 500, lit, STEP, STEP + STOREY - 10, h.seed * 3);
    ups.forEach(([u0, u1], k) => room(u0, u1, STEP + STOREY + 120, STEP + STOREY + 460, k === 0 ? lit * 0.6 : 0, STEP + STOREY + 20, H - 10, h.seed * 3 + 1 + k));
    // a shut door (Theo's is its own item: it swings)
    if (!h.theo) draw.push(quad(...(rect(doorU, doorU + 200, STEP, STEP + 440, 24) as [V3, V3, V3, V3]), night(h.door, dk - 0.06), { normal: n }));
    // the doorway's reveals (seen at an angle, the house's inside showed past a door set into a wall of no thickness)
    {
      const rv = night(mix(h.col, "#000000", 0.2));
      const dd = h.theo ? 40 : 24;
      draw.push(P([W(doorU, STEP, 0), W(doorU, STEP, dd), W(doorU, STEP + 440, dd), W(doorU, STEP + 440, 0)], rv, na));
      draw.push(P([W(doorU + 200, STEP, dd), W(doorU + 200, STEP, 0), W(doorU + 200, STEP + 440, 0), W(doorU + 200, STEP + 440, dd)], rv, [-na[0], 0, -na[2]]));
      draw.push(P([W(doorU, STEP + 440, dd), W(doorU + 200, STEP + 440, dd), W(doorU + 200, STEP + 440, 0), W(doorU, STEP + 440, 0)], mix(rv, "#000000", 0.3), [0, -1, 0]));
    }
    // the front, with its openings; sills, a lintel band, the door step
    draw.push({ kind: "poly", pts: rect(0, h.w, 0, H), holes, fill: night(h.col), normal: n });
    draw.push(quad(...(rect(bayU - 20, bayU + 360, STEP + 100, STEP + 120, -2) as [V3, V3, V3, V3]), night("#C9C1B0"), { normal: n }));
    for (const [u0, u1] of ups) draw.push(quad(...(rect(u0 - 14, u1 + 14, STEP + STOREY + 100, STEP + STOREY + 120, -2) as [V3, V3, V3, V3]), night("#C9C1B0"), { normal: n }));
    draw.push(quad(...(rect(0, h.w, STEP + STOREY - 10, STEP + STOREY + 20, -1) as [V3, V3, V3, V3]), night(mix(h.col, "#000000", 0.25)), { normal: n }));
    // window bars (glazing)
    draw.push({ kind: "line", a: W(bayU + 170, STEP + 120, -1), b: W(bayU + 170, STEP + 500, -1), stroke: night("#D8D2C4"), width: 6 });
    for (const [u0, u1] of ups) draw.push({ kind: "line", a: W((u0 + u1) / 2, STEP + STOREY + 120, -1), b: W((u0 + u1) / 2, STEP + STOREY + 460, -1), stroke: night("#D8D2C4"), width: 6 });
    const c0 = W(0, 0, 0);
    const c1 = W(h.w, H, 0);
    items.push(item(W(h.w / 2, H / 2, 0), draw, { bounds: [[Math.min(c0[0], c1[0]) - Math.abs(n[0]) * 2, 0, Math.min(c0[2], c1[2]) - Math.abs(n[2]) * 2], [Math.max(c0[0], c1[0]) + Math.abs(n[0]) * 2, H, Math.max(c0[2], c1[2]) + Math.abs(n[2]) * 2]] }));
    // the step: a slab in front of the door
    const s0 = W(doorU - 20, 0, -70);
    const s1 = W(doorU + 220, STEP, 0);
    items.push(solid([Math.min(s0[0], s1[0]), 0, Math.min(s0[2], s1[2])], [Math.max(s0[0], s1[0]), STEP, Math.max(s0[2], s1[2])], night("#9A958A")));
    // the slate roof, pitched up to a ridge halfway back, and a chimney
    const roof = night("#3A3F48", dk - 0.05);
    const ridge = H + 330;
    items.push(item(W(h.w / 2, H / 2, DEPTH), [P(rect(0, h.w, 0, H, DEPTH).reverse(), night(mix(h.col, "#000000", 0.2)), [-n[0], 0, -n[2]])], { bounds: (() => { const q0 = W(0, 0, DEPTH - 1); const q1 = W(h.w, H, DEPTH + 1); return [[Math.min(q0[0], q1[0]), 0, Math.min(q0[2], q1[2])], [Math.max(q0[0], q1[0]), H, Math.max(q0[2], q1[2])]] as [V3, V3]; })() }));
    items.push(item(W(h.w / 2, H + 160, DEPTH / 2), [
      quad(W(h.w, H, DEPTH + 20), W(0, H, DEPTH + 20), W(0, ridge, DEPTH / 2), W(h.w, ridge, DEPTH / 2), mix(roof, "#000000", 0.15)),
      quad(W(0, H, -20), W(h.w, H, -20), W(h.w, ridge, DEPTH / 2), W(0, ridge, DEPTH / 2), roof),
      ...(h.seed % 2 === 0 ? (() => { const q0 = W(h.w - 180, ridge - 120, DEPTH / 2 - 60); const q1 = W(h.w - 60, ridge + 140, DEPTH / 2 + 60); return box([Math.min(q0[0], q1[0]), q0[1], Math.min(q0[2], q1[2])], [Math.max(q0[0], q1[0]), q1[1], Math.max(q0[2], q1[2])], night(h.col)); })() : []),
    ], { bounds: (() => { const q0 = W(0, H, -20); const q1 = W(h.w, ridge + 140, DEPTH + 20); return [[Math.min(q0[0], q1[0]), H, Math.min(q0[2], q1[2])], [Math.max(q0[0], q1[0]), ridge + 140, Math.max(q0[2], q1[2])]] as [V3, V3]; })() }));
    // a corner house shows its brick end wall to the cross street
    if (h.end) {
      const zEnd = h.p0[2] === CROSS1 || h.p0[2] + h.a[2] * h.w === CROSS1 ? CROSS1 : CROSS0;
      const x0 = h.n[0] < 0 ? FRONT : -FRONT - DEPTH;
      const x1 = x0 + DEPTH;
      const nz = zEnd === CROSS0 ? 1 : -1;
      items.push(item([(x0 + x1) / 2, H / 2, zEnd], [
        quad([x0, 0, zEnd], [x1, 0, zEnd], [x1, H, zEnd], [x0, H, zEnd], night(mix(h.col, "#000000", 0.12)), { normal: [0, 0, nz] }),
        { kind: "poly", pts: [[x0, H, zEnd], [x1, H, zEnd], [(x0 + x1) / 2, ridge, zEnd]], fill: night(mix(h.col, "#000000", 0.12)), normal: [0, 0, nz] },
      ], { bounds: [[x0, 0, zEnd - 1], [x1, ridge, zEnd + 1]] }));
    }
  }

  /* ---------------- the next streets: terraces back to back with these over 7 m of gardens, rooftops past the
     roofs (the houses had nothing behind them: past their ridges was the void) */
  for (const sd of [-1, 1])
    for (const [za, zb] of [[Z0, CROSS0], [CROSS1, ZEND]]) {
      const xa = sd * (FRONT + DEPTH + 1400);
      const xb = sd * (FRONT + 2 * DEPTH + 1400);
      const lo = Math.min(xa, xb);
      const hi = Math.max(xa, xb);
      const mx = (lo + hi) / 2;
      const col = night("#5E4A42", dk + 0.06);
      const rf = night("#33383F", dk);
      items.push(item([mx, H / 2, (za + zb) / 2], [
        ...box([lo, 0, za], [hi, H, zb], col),
        quad([lo - 20, H, zb], [lo - 20, H, za], [mx, H + 330, za], [mx, H + 330, zb], rf, { normal: [-0.7, 0.7, 0] }),
        quad([hi + 20, H, za], [hi + 20, H, zb], [mx, H + 330, zb], [mx, H + 330, za], mix(rf, "#000000", 0.15), { normal: [0.7, 0.7, 0] }),
        ...Array.from({ length: Math.floor((zb - za) / 2000) }, (_, i) => box([mx - 60, H + 200, za + 600 + i * 2000], [mx + 60, H + 480, za + 720 + i * 2000], col)).flat(),
      ], { bounds: [[lo - 20, 0, za], [hi + 20, H + 480, zb]] }));
    }

  /* ---------------- Theo's hall: candlelit, seen through the open door */
  const hz0 = THEO_Z0 + 220;
  const hz1 = THEO_Z0 + 480;
  const warm = (c: string, k = 1) => mix(night(c, 0.7), mix(c, "#FFB86A", 0.25), Math.min(1, hallC * (0.75 + 0.25 * flick(5)) * k));
  items.push(solid([FRONT, 0, hz0], [FRONT + 900, STEP, hz1], warm("#6B4A33")));
  items.push(item([FRONT + 450, 330, hz0], [quad([FRONT, STEP, hz0], [FRONT + 900, STEP, hz0], [FRONT + 900, 640, hz0], [FRONT, 640, hz0], warm("#D9C29A", 0.9), { normal: [0, 0, 1] })], { bounds: [[FRONT, STEP, hz0 - 1], [FRONT + 900, 640, hz0]] }));
  items.push(item([FRONT + 450, 330, hz1], [quad([FRONT, STEP, hz1], [FRONT + 900, STEP, hz1], [FRONT + 900, 640, hz1], [FRONT, 640, hz1], warm("#D9C29A", 0.8), { normal: [0, 0, -1] })], { bounds: [[FRONT, STEP, hz1], [FRONT + 900, 640, hz1 + 1]] }));
  items.push(item([FRONT + 900, 330, (hz0 + hz1) / 2], [
    quad([FRONT + 900, STEP, hz0], [FRONT + 900, STEP, hz1], [FRONT + 900, 640, hz1], [FRONT + 900, 640, hz0], warm("#C9AE84", 0.7), { normal: [-1, 0, 0] }),
    // a picture on the back wall
    quad([FRONT + 898, 300, hz0 + 70], [FRONT + 898, 300, hz1 - 70], [FRONT + 898, 440, hz1 - 70], [FRONT + 898, 440, hz0 + 70], warm("#5A6E78", 0.7), { normal: [-1, 0, 0] }),
  ], { bounds: [[FRONT + 899, STEP, hz0], [FRONT + 901, 640, hz1]] }));
  items.push(item([FRONT + 450, 640, (hz0 + hz1) / 2], [quad([FRONT, 640, hz0], [FRONT + 900, 640, hz0], [FRONT + 900, 640, hz1], [FRONT, 640, hz1], warm("#BFA27A", 0.6), { normal: [0, -1, 0] })], { bounds: [[FRONT, 640, hz0], [FRONT + 900, 641, hz1]] }));
  // the candle on a little table at the back of the hall
  items.push(solid([FRONT + 700, STEP, hz0 + 20], [FRONT + 820, STEP + 160, hz0 + 110], warm("#5A3E2A")));
  items.push(item([FRONT + 760, STEP + 200, hz0 + 65], [{
    kind: "bill",
    at: [FRONT + 760, STEP + 196, hz0 + 65],
    render: (sx, sy, k) => (
      <g opacity={hallC}>
        <circle cx={sx} cy={sy - 30 * k} r={260 * k} fill={`url(#candle${u})`} />
        <rect x={sx - 8 * k} y={sy - 30 * k} width={16 * k} height={34 * k} fill="#F2E8D2" />
        <ellipse cx={sx} cy={sy - 44 * k * (1 + 0.08 * Math.sin(t * 17))} rx={6 * k} ry={13 * k} fill="#FFD27A" />
      </g>
    ),
  }], { bounds: [[FRONT + 740, STEP + 160, hz0 + 50], [FRONT + 780, STEP + 250, hz0 + 80]] }));
  // the door: hinged on its far edge (z 450), swinging into the hall
  {
    const th = (open * 84 * Math.PI) / 180;
    const hingeZ = THEO_Z0 + 450;
    const hx = FRONT + 24;
    const ex = hx + 200 * Math.sin(th);
    const ez = hingeZ - 200 * Math.cos(th);
    const col = mix(night("#2F5D62", 0.5), "#2F5D62", 0.35 * open * hallC);
    items.push(item([(hx + ex) / 2, 280, (hingeZ + ez) / 2], [
      quad([hx, STEP, hingeZ], [ex, STEP, ez], [ex, STEP + 440, ez], [hx, STEP + 440, hingeZ], col),
      { kind: "bill", at: [hx + 160 * Math.sin(th) - 6, STEP + 220, hingeZ - 160 * Math.cos(th)], render: (sx, sy, k) => <circle cx={sx} cy={sy} r={9 * k} fill="#C9A24A" /> },
    ], { bounds: [[Math.min(hx, ex), STEP, Math.min(hingeZ, ez)], [Math.max(hx, ex) + 2, STEP + 440, Math.max(hingeZ, ez)]] }));
  }
  // the candlelight through the open door, on the step and the pavement
  const spill = open * hallC;
  if (spill > 0.02) under.push({ ...floorEllipse(FRONT - 160, THEO_Z0 + 350, 260, 220, `url(#spill${u})`, spill, 1.1, 28), blend: "screen" });

  /* ---------------- streetlights (dark in the blackout) */
  for (const s of [-1, 1])
    // spaced so none stands in front of Theo's door (z 250..450) or the corner
    for (let z = Z0 + 1300; z < ZEND; z += 1400) {
      // none in the last block before the corner (the dolly-zoom shot pulls back through it) or across the cross street
      if (z > CROSS0 - 1500 && z < CROSS1 + 100) continue;
      const x = s * (KERB + 60);
      items.push(solid([x - 9, 0, z - 9], [x + 9, 1000, z + 9], night("#2E3238", 0.3)));
      items.push(item([x, 1020, z], [
        ...box([x - 34, 990, z - 34], [x + 34, 1060, z + 34], power > 0.05 ? mix("#2E3238", "#FFE2A8", power) : night("#3A3F46", 0.3), { bottom: true }),
        ...box([x - 40, 1060, z - 40], [x + 40, 1080, z + 40], night("#2E3238", 0.3)),
      ], { bounds: [[x - 40, 990, z - 40], [x + 40, 1080, z + 40]] }));
    }

  /* ---------------- the street sign on the corner */
  {
    const sx = 720;
    const sz = 4870;
    const name = str(o, "sign", "MAPLE ROAD");
    const fade = Math.max(0, Math.min(1, num(o, "signFade", 0)));
    const glyphs = "ABCDEFGHKLMNPRSTWXYZ";
    const fi = Math.floor(t * 8);
    const letters = name.split("").map((ch, i) => (ch === " " || rnd(i, 71) >= fade * 1.15 ? ch : glyphs[Math.floor(rnd(i + fi * 13, 72) * glyphs.length)]));
    const pw = 340;
    for (const lx of [sx - pw / 2 + 20, sx + pw / 2 - 20]) items.push(solid([lx - 7, 0, sz - 7], [lx + 7, 168, sz + 7], night("#2E3238", 0.3)));
    const plate = night("#ECE8DE", 0.42);
    const ink = night("#1C1C20", 0.2);
    const text = (
      <g>
        <rect x={6} y={6} width={pw - 12} height={78} rx={8} fill="none" stroke={ink} strokeWidth={5} />
        <text x={pw / 2} y={60} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={46} letterSpacing={4} fill={ink} opacity={1 - fade * 0.75} style={fade > 0.05 ? { filter: `blur(${(fade * 2.2).toFixed(2)}px)` } : undefined}>
          {letters.join("")}
        </text>
      </g>
    );
    items.push(item([sx, 205, sz], [
      ...box([sx - pw / 2, 160, sz - 6], [sx + pw / 2, 250, sz + 6], plate),
      plateDecal(`${u}sgn`, [sx - pw / 2, 160, sz - 7], [1, 0, 0], pw, 90, [0, 0, -1], text),
      plateDecal(`${u}sgb`, [sx + pw / 2, 160, sz + 7], [-1, 0, 0], pw, 90, [0, 0, 1], text),
    ], { bounds: [[sx - pw / 2, 160, sz - 8], [sx + pw / 2, 250, sz + 8]] }));
  }

  return {
    sky,
    under,
    items,
    fog: { color: sky[2], start: 9000, end: 36000 },
    lamp: { at: [FRONT + 200, 300, THEO_Z0 + 350], color: "#FFB86A", strength: 0.5 * spill },
    defs: (
      <>
        <radialGradient id={`moonGlow${u}`}>
          <stop offset="0%" stopColor="#DDE6FF" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#DDE6FF" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`candle${u}`}>
          <stop offset="0%" stopColor="#FFC877" stopOpacity={0.55} />
          <stop offset="50%" stopColor="#FFA24A" stopOpacity={0.15} />
          <stop offset="100%" stopColor="#FFA24A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`spill${u}`}>
          <stop offset="0%" stopColor="#FFB86A" stopOpacity={0.4} />
          <stop offset="100%" stopColor="#FFB86A" stopOpacity={0} />
        </radialGradient>
      </>
    ),
  };
};

/** text on a flat plate (one affine map is fine at this size: see street.tsx `decal` for wide ones) */
const plateDecal = (id: string, o: V3, uv: V3, w: number, h: number, normal: V3, children: React.ReactNode): Drawable => ({
  kind: "custom",
  render: (B: Basis) => {
    const view = [o[0] - B.cam.x, o[1] - B.cam.y, o[2] - B.cam.z];
    if (normal[0] * view[0] + normal[1] * view[1] + normal[2] * view[2] >= 0) return null;
    const T = project(B, [o[0], o[1] + h, o[2]]);
    const R = project(B, [o[0] + uv[0] * w, o[1] + h, o[2] + uv[2] * w]);
    const L = project(B, [o[0], o[1], o[2]]);
    if (!T || !R || !L) return null;
    const a = (R.s[0] - T.s[0]) / w;
    const b = (R.s[1] - T.s[1]) / w;
    const c = (L.s[0] - T.s[0]) / h;
    const d = (L.s[1] - T.s[1]) / h;
    return (
      <g key={id} transform={`matrix(${a} ${b} ${c} ${d} ${T.s[0]} ${T.s[1]})`}>
        {children}
      </g>
    );
  },
});
