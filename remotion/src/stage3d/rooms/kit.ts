import type React from "react";
import { mix } from "../../brand/color";
import type { Basis, Drawable, Fog, Item, V3 } from "../stage";
import { box, haze, lit, quad } from "../stage";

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
 * The city seen from a window: tower blocks from z0 to z1 across a band of x, standing on ground at `groundY`,
 * with lit windows. `lit` 0..1 is the share of windows on (every one, at 3 a.m. in a world without sleep).
 */
export const cityBand = (opts: { z0: number; z1: number; x0: number; x1: number; groundY: number; base: string; hazeColor: string; lit: number; seed?: number; n?: number; keepOut?: (x: number, z: number, w: number) => boolean }): Drawable[] => {
  const out: Drawable[] = [];
  const seed = opts.seed ?? 3;
  const n = opts.n ?? 60;
  const blocks = Array.from({ length: n }, (_, i) => {
    const z = opts.z0 + rnd(i + seed, 1) * (opts.z1 - opts.z0);
    return { i, z, x: opts.x0 + rnd(i + seed, 2) * (opts.x1 - opts.x0), w: 420 + rnd(i + seed, 3) * 900, h: 700 + rnd(i + seed, 4) * 3400 };
  }).sort((a, b) => b.z - a.z); // far first
  for (const b of blocks) {
    if (opts.keepOut?.(b.x, b.z, b.w)) continue;
    const col = haze(opts.base, opts.hazeColor, b.z, 1500, 14000);
    const y0 = opts.groundY;
    out.push(quad([b.x, y0, b.z], [b.x + b.w, y0, b.z], [b.x + b.w, y0 + b.h, b.z], [b.x, y0 + b.h, b.z], col));
    // a side face for the nearer blocks, so they read as solids
    if (b.z < opts.z0 + (opts.z1 - opts.z0) * 0.35) out.push(quad([b.x + b.w, y0, b.z], [b.x + b.w, y0, b.z + 300], [b.x + b.w, y0 + b.h, b.z + 300], [b.x + b.w, y0 + b.h, b.z], mix(col, "#000000", 0.25)));
    const cols = Math.max(2, Math.floor(b.w / 110));
    const rows = Math.max(3, Math.floor(b.h / 150));
    const win = mix("#FFD58A", col, Math.min(0.55, 0.15 + b.z / 30000));
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        if (rnd(b.i * 97 + r * 13 + c, 7) > opts.lit) continue;
        const wx = b.x + 40 + c * ((b.w - 80) / cols);
        const wy = y0 + 90 + r * ((b.h - 140) / rows);
        out.push(quad([wx, wy, b.z - 1], [wx + 46, wy, b.z - 1], [wx + 46, wy + 64, b.z - 1], [wx, wy + 64, b.z - 1], win));
      }
  }
  return out;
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
