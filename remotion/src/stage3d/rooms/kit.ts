import React from "react";
import { mix } from "../../brand/color";
import type { Basis, Drawable, Fog, Item, V3 } from "../stage";
import { box, drawOne, haze, lit, quad } from "../stage";

/**
 * ROOM KIT: what every 3D room builder shares.
 *
 * A room is a function of its options (the scene's setProps/setKeys, so a lamp, a curtain or a screen can change
 * on a spoken word), the scene time and a uid (for gradient ids). It returns:
 *   - sky:   the backdrop gradient (top, middle, horizon), pinned to the true horizon by the stage scene
 *   - under: the shell, drawn in order before anything else (outside world, floor, walls, ceiling, decals)
 *   - items: furniture and props, depth-sorted with the actors (keep each item one simple solid)
 *   - over:  drawn last (rarely needed)
 *   - lamp:  the key light's position, for rim-lighting the actors
 *   - glow:  screen-space light (lamp halos, window glow) drawn over the room
 *
 * Units are rig pixels (an adult is ~356 tall). y is up, the floor is y = 0, z runs away from the default camera.
 */
export type RoomOpts = Record<string, number | string | boolean>;
export type RoomBuild = {
  sky: [string, string, string];
  under: Drawable[];
  items: Item[];
  over?: Drawable[];
  lamp?: { at: V3; color: string; strength?: number };
  glow?: (B: Basis) => React.ReactNode;
  /** extra defs (gradients) the drawables refer to */
  defs?: React.ReactNode;
  /** ground fog at the horizon, hiding where the world ends (stage Fog; colour = the sky's horizon) */
  fog?: Fog;
  /** grab points on props (a suitcase handle): `p` the middle of the bar, `r` its direction (unit). Actors'
   *  grip/hold `anchor` lock onto them, so hands stay on a prop however it is keyed (lesson 145). */
  anchors?: Record<string, { p: V3; r?: V3 }>;
};
export type Room = (o: RoomOpts, t: number, u: string) => RoomBuild;

export const num = (o: RoomOpts, k: string, d: number) => (o[k] === undefined ? d : Number(o[k]));
export const str = (o: RoomOpts, k: string, d: string) => (o[k] === undefined ? d : String(o[k]));

/** a seeded 0..1 random */
export const rnd = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;

/** an item from a list of polygons (bounds worked out by the stage) */
export const item = (at: V3, draw: Drawable[], extra: Partial<Item> = {}): Item => ({ at, draw, ...extra });
export const solid = (min: V3, max: V3, color: string, opts: Parameters<typeof box>[3] = {}, extra: Partial<Item> = {}): Item =>
  item([(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], box(min, max, color, opts), extra);

/**
 * The city seen from a window: real blocks (solids with sides and roofs, lit windows on their fronts) in rows
 * along streets, fronts facing the viewer, row after row back to the horizon. They haze toward `hazeColor` with
 * distance; put the rows beyond the fog's start BEFORE the room's fogBand and the nearer rows after it, so the fog
 * takes the far end gradually.
 *
 * `facing` is the way the fronts look (toward the viewer): "-z" (default) for a viewer looking +z (rows run along
 * x, one behind the other in z, z0 nearest); "+x" for a viewer looking -x (rows run along z, one behind the other
 * toward -x, x1 nearest). `lit` 0..1 is the share of windows on.
 *
 * (It used to be flat cards scattered at random, all facing -z: from a window looking -x they stood side-on, and
 * at the end of the street they read as a wall of towers standing across the road.)
 */
export const cityBand = (opts: { z0: number; z1: number; x0: number; x1: number; groundY: number; base: string; hazeColor: string; lit: number; seed?: number; facing?: "-z" | "+x" | "-x"; hazeStart?: number; hazeEnd?: number; ref?: number }): Drawable[] => {
  const seed = opts.seed ?? 3;
  const fx = opts.facing === "+x";
  const mx = opts.facing === "-x"; // a viewer looking +x: rows along z, one behind the other toward +x, x0 nearest
  // depth d (away from the viewer) and position a along a row, in the band's own frame
  const [d0, d1] = fx ? [-opts.x1, -opts.x0] : mx ? [opts.x0, opts.x1] : [opts.z0, opts.z1];
  const [a0, a1] = fx || mx ? [opts.z0, opts.z1] : [opts.x0, opts.x1];
  const W = (a: number, y: number, d: number): V3 => (fx ? [-d, y, a] : mx ? [d, y, a] : [a, y, d]);
  const nFront: V3 = fx ? [1, 0, 0] : mx ? [-1, 0, 0] : [0, 0, -1];
  const y0 = opts.groundY;
  const ROW = 2600; // a block 1500 deep, then a street
  const DEPTH = 1500;
  type Blk = { c: V3; polys: Drawable[] };
  const blocks: Blk[] = [];
  let k = 0;
  for (let rd = d0, ri = 0; rd < d1; rd += ROW, ri++) {
    // the further the row, the wider the view takes in (so the rows don't end at the sides), and the fewer
    // windows still read (they thin out: the fog and the haze have the rest)
    const far = rd - (opts.ref ?? d0); // (ref: the nearest row of the whole city, when it is split around the fog)
    const spread = far * 0.6;
    const thin = Math.max(0.12, 1 - far / 16000);
    for (let a = a0 - spread + rnd(seed + ri, 8) * 400; a < a1 + spread; k++) {
      const i = seed * 1000 + k;
      const w = 500 + rnd(i, 3) * 900;
      // taller toward the middle distance: the centre of town
      const h = 700 + rnd(i, 4) * (1800 + Math.min(2600, far * 0.25));
      const col = haze(opts.base, opts.hazeColor, rd, opts.hazeStart ?? 1500, opts.hazeEnd ?? 22000);
      const lo = W(a, y0, rd);
      const hi = W(a + w, y0 + h, rd + DEPTH);
      const polys: Drawable[] = box([Math.min(lo[0], hi[0]), y0, Math.min(lo[2], hi[2])], [Math.max(lo[0], hi[0]), y0 + h, Math.max(lo[2], hi[2])], col, { shadeK: 0.4 });
      const cols = Math.max(2, Math.floor(w / 150));
      const rows = Math.max(3, Math.floor(h / 190));
      const win = mix("#FFD58A", col, Math.min(0.6, 0.15 + rd / 40000));
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          if (rnd(i * 97 + r * 13 + c, 7) > opts.lit * thin) continue;
          const wa = a + 45 + c * ((w - 90) / cols);
          const wy = y0 + 100 + r * ((h - 160) / rows);
          const f = rd - 2;
          polys.push(quad(W(wa, wy, f), W(wa + 62, wy, f), W(wa + 62, wy + 84, f), W(wa, wy + 84, f), win, { normal: nFront }));
        }
      blocks.push({ c: W(a + w / 2, y0 + h / 2, rd + DEPTH / 2), polys });
      a += w + 60 + rnd(i, 5) * 160; // an alley between blocks
    }
  }
  // far to near from wherever the camera is, so nearer blocks cover the ones behind
  return [{
    kind: "custom",
    render: (B: Basis) => {
      const dist = (p: V3) => Math.hypot(p[0] - B.cam.x, p[1] - B.cam.y, p[2] - B.cam.z);
      const order = [...blocks].sort((p, q) => dist(q.c) - dist(p.c));
      return React.createElement("g", null, order.flatMap((bk, bi) => bk.polys.map((p, pi) => drawOne(B, p, `cb${seed}-${bi}-${pi}`))));
    },
  }];
};

/**
 * A plain interior shell: floor, ceiling, back wall (with optional window openings), side walls, skirting.
 * W = half width, D = depth (z from 0 to D), H = ceiling height. The front (z = 0) is left open, like a film set.
 */
export const shell = (o: {
  W: number;
  D: number;
  H: number;
  floor: string;
  wall: string;
  ceiling: string;
  skirting?: string;
  /** window holes in the back wall: [x0, x1, y0, y1] */
  backWindows?: [number, number, number, number][];
  /** window holes in the left wall: [z0, z1, y0, y1] */
  leftWindows?: [number, number, number, number][];
  /** darken everything (night, lights off): 0..1 */
  dark?: number;
}): Drawable[] => {
  const { W, D, H } = o;
  const k = o.dark ?? 0;
  const dk = (c: string) => mix(c, "#0E1424", k);
  const out: Drawable[] = [];
  out.push(quad([-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D], dk(o.floor), { normal: [0, 1, 0] }));
  out.push(quad([-W, H, 0], [W, H, 0], [W, H, D], [-W, H, D], dk(o.ceiling), { normal: [0, -1, 0] }));
  const backHoles = (o.backWindows ?? []).map(([x0, x1, y0, y1]) => [[x0, y0, D], [x1, y0, D], [x1, y1, D], [x0, y1, D]] as V3[]);
  out.push({ kind: "poly", pts: [[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], holes: backHoles, fill: dk(lit(o.wall, [0, 0, -1])), normal: [0, 0, -1] });
  const leftHoles = (o.leftWindows ?? []).map(([z0, z1, y0, y1]) => [[-W, y0, z0], [-W, y0, z1], [-W, y1, z1], [-W, y1, z0]] as V3[]);
  out.push({ kind: "poly", pts: [[-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0]], holes: leftHoles, fill: dk(lit(o.wall, [1, 0, 0])), normal: [1, 0, 0] });
  out.push(quad([W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0], dk(lit(o.wall, [-1, 0, 0])), { normal: [-1, 0, 0] }));
  if (o.skirting) {
    const s = dk(o.skirting);
    out.push(quad([-W, 0, D - 1], [W, 0, D - 1], [W, 16, D - 1], [-W, 16, D - 1], s, { normal: [0, 0, -1] }));
    out.push(quad([-W + 1, 0, 0], [-W + 1, 0, D], [-W + 1, 16, D], [-W + 1, 16, 0], s, { normal: [1, 0, 0] }));
    out.push(quad([W - 1, 0, 0], [W - 1, 0, D], [W - 1, 16, D], [W - 1, 16, 0], s, { normal: [-1, 0, 0] }));
  }
  return out;
};
