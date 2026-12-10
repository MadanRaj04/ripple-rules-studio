import type { Basis, Drawable, Item, V3 } from "../stage";
import { box, drawOne, lit, project, quad } from "../stage";
import { item, rnd } from "./kit";

/**
 * FURNITURE shared by the EP04 rooms (boardroom, diner, apartment, train, lobby).
 * 200 units = 1 m. Facing directions are the way a sitter looks: "+z" away from the default camera, "-z" toward it.
 */
export type Dir = "+x" | "-x" | "+z" | "-z";
const DV: Record<Dir, V3> = { "+x": [1, 0, 0], "-x": [-1, 0, 0], "+z": [0, 0, 1], "-z": [0, 0, -1] };

/**
 * A chair whose sitter faces `faces`: the cushion (seat "base") and the backrest behind the sitter (seat normal =
 * out through the back), as two items so a sitter layers right against both. Seat top y 82: sit with seatY 86.
 */
export const chair = (x: number, z: number, faces: Dir, col: string, backTop = 250, metal = "#3A3A3E"): Item[] => {
  const d = DV[faces];
  const bx = x - d[0] * 50;
  const bz = z - d[2] * 50;
  const along = d[0] !== 0; // the backrest spans z when the sitter faces along x
  const back = along ? box([bx - 5, backTop - 150, z - 46], [bx + 5, backTop, z + 46], col) : box([x - 46, backTop - 150, bz - 5], [x + 46, backTop, bz + 5], col);
  const post = along ? box([bx - 3, 82, z - 4], [bx + 3, backTop - 150, z + 4], metal) : box([x - 4, 82, bz - 3], [x + 4, backTop - 150, bz + 3], metal);
  return [
    item([x, 41, z], [...box([x - 8, 0, z - 8], [x + 8, 70, z + 8], metal), ...box([x - 46, 70, z - 46], [x + 46, 82, z + 46], col)], { seat: "base" }),
    item([bx, backTop - 75, bz], [...post, ...back], { seat: [-d[0], 0, -d[2]] }),
  ];
};

/** a table: top and legs as one item drawn legs far to near then the top (knees go under it) */
export const table = (x0: number, x1: number, z0: number, z1: number, top: number, col: string, legCol: string, topCol?: string, inset = 14): Item => {
  const legs = ([[x0 + inset, z0 + inset], [x1 - inset, z0 + inset], [x0 + inset, z1 - inset], [x1 - inset, z1 - inset]] as [number, number][]).map(([x, z]) => ({
    at: [x, top / 2, z] as V3,
    polys: box([x - 7, 0, z - 7], [x + 7, top - 8, z + 7], legCol),
  }));
  const slab = box([x0, top - 8, z0], [x1, top, z1], col, { top: topCol ?? col });
  return item([(x0 + x1) / 2, top - 4, (z0 + z1) / 2], [{
    kind: "custom",
    render: (B) => {
      const dd = (p: V3) => Math.hypot(p[0] - B.cam.x, p[1] - B.cam.y, p[2] - B.cam.z);
      const order = [...legs].sort((a, b) => dd(b.at) - dd(a.at));
      return <g>{[...order.flatMap((l) => l.polys), ...slab].map((p, i) => drawOne(B, p, `tb${i}`))}</g>;
    },
  }], { bounds: [[x0, 0, z0], [x1, top, z1]], table: true });
};

/**
 * A laptop on a surface at height y, its screen facing `faces` (toward the person using it). `off` blacks the
 * screen; `glow` 0..1 brightens it (a slide on). The base, then the lid leaning back 14 degrees from the hinge.
 */
export const laptop = (cx: number, y: number, cz: number, faces: Dir, off: boolean, screen = "#A9D2E6"): Item => {
  const d = DV[faces];
  const side: V3 = [d[2], 0, -d[0]]; // along the hinge
  const w = 33;
  const lean = (14 * Math.PI) / 180;
  const LH = 44;
  const hinge: V3 = [cx - d[0] * 23, y + 3, cz - d[2] * 23];
  const P = (u: number, v: number, off2 = 0): V3 => [
    hinge[0] + side[0] * u - d[0] * (v * Math.sin(lean)) + d[0] * off2,
    hinge[1] + v * Math.cos(lean),
    hinge[2] + side[2] * u - d[2] * (v * Math.sin(lean)) + d[2] * off2,
  ];
  const n: V3 = [d[0] * Math.cos(lean), Math.sin(lean), d[2] * Math.cos(lean)];
  const bn: V3 = [-n[0], -n[1], -n[2]];
  const minX = Math.min(cx - 33, cx + 33);
  return item([cx, y + 20, cz], [
    ...box([Math.min(cx - w * Math.abs(side[0]) - 23 * Math.abs(d[0]), minX), y, Math.min(cz - w * Math.abs(side[2]) - 23 * Math.abs(d[2]), cz)], [Math.max(cx + w * Math.abs(side[0]) + 23 * Math.abs(d[0]), cx), y + 3, Math.max(cz + w * Math.abs(side[2]) + 23 * Math.abs(d[2]), cz)], "#9EA4AC", { top: "#B4BAC2" }),
    { kind: "poly", pts: [P(w, 0, -1.5), P(-w, 0, -1.5), P(-w, LH, -1.5), P(w, LH, -1.5)], fill: lit("#9EA4AC", bn), normal: bn },
    { kind: "poly", pts: [P(-w, 0, 0.5), P(w, 0, 0.5), P(w, LH, 0.5), P(-w, LH, 0.5)], fill: "#1C1E22", normal: n },
    { kind: "poly", pts: [P(-w + 3, 3, 0.8), P(w - 3, 3, 0.8), P(w - 3, LH - 3, 0.8), P(-w + 3, LH - 3, 0.8)], fill: off ? "#0B0D14" : screen, normal: n },
  ], { bounds: [[cx - 50, y, cz - 50], [cx + 50, y + 50, cz + 50]] });
};

/** a mug at (x, y top of surface, z); `note` sticks a yellow sticky note on the side facing `noteFaces` */
export const mug = (x: number, y: number, z: number, col: string, note?: Dir): Item => {
  // the body with coffee in it, and a handle on the +x side
  const draw: Drawable[] = [...box([x - 15, y, z - 15], [x + 15, y + 30, z + 15], col, { top: "#5A3A26" }), ...box([x + 15, y + 8, z - 3], [x + 24, y + 24, z + 3], col)];
  if (note) {
    const d = DV[note];
    const c: V3 = [x + d[0] * 15.8, y + 15, z + d[2] * 15.8];
    const s: V3 = [d[2], 0, d[0]];
    draw.push(quad([c[0] - s[0] * 12, c[1] - 9, c[2] - s[2] * 12], [c[0] + s[0] * 12, c[1] - 9, c[2] + s[2] * 12], [c[0] + s[0] * 12, c[1] + 9, c[2] + s[2] * 12], [c[0] - s[0] * 12, c[1] + 9, c[2] - s[2] * 12], "#FFE066", { normal: d }));
  }
  return item([x, y + 15, z], draw, { bounds: [[x - 17, y, z - 17], [x + 17, y + 31, z + 17]] });
};

/** a potted plant: pot solid plus a leafy billboard */
export const plant = (x: number, z: number, pot: string, h = 260, leaf = "#4F8F52"): Item[] => [
  item([x, 45, z], box([x - 40, 0, z - 40], [x + 40, 90, z + 40], pot)),
  item([x, 90 + h / 2, z], [{
    kind: "bill",
    at: [x, 90, z],
    render: (sx, sy, k) => (
      <g>
        {[-60, -35, -12, 12, 35, 60].map((a, i) => {
          const cx = sx + Math.sin((a * Math.PI) / 180) * h * 0.26 * k;
          const cy = sy - h * 0.5 * k - Math.cos((a * Math.PI) / 180) * h * 0.2 * k;
          return <ellipse key={i} cx={cx} cy={cy} rx={h * 0.07 * k} ry={h * 0.24 * k} transform={`rotate(${a} ${cx} ${cy})`} fill={i % 2 ? leaf : "#3F7A45"} />;
        })}
        <line x1={sx} y1={sy} x2={sx} y2={sy - h * 0.4 * k} stroke="#3F6A35" strokeWidth={5 * k} />
      </g>
    ),
  }], { bounds: [[x - 70, 90, z - 70], [x + 70, 90 + h, z + 70]] }),
];

/**
 * Rain running down a window: streaks and beads on the glass plane. `plane` gives the window's rectangle by its
 * corner, the across and up vectors (lengths = size) and the outward normal (toward the room).
 */
export const rainOnGlass = (o: V3, across: V3, upH: number, n: V3, t: number, seed: number, count = 26, col = "#CFE3F2"): Drawable[] => {
  const out: Drawable[] = [];
  const L = Math.hypot(across[0], across[2]);
  for (let i = 0; i < count; i++) {
    const u = rnd(seed + i, 1);
    const speed = 40 + rnd(seed + i, 2) * 90;
    const len = 18 + rnd(seed + i, 3) * 40;
    const v = upH - (((t * speed + rnd(seed + i, 4) * upH) % (upH + len)) - len);
    const p = (vv: number): V3 => [o[0] + across[0] * u + n[0] * 1.5, o[1] + Math.max(0, Math.min(upH, vv)), o[2] + across[2] * u + n[2] * 1.5];
    out.push({ kind: "line", a: p(v), b: p(v + len), stroke: col, width: 1.6, opacity: 0.5 });
  }
  for (let i = 0; i < count; i++) {
    const u = rnd(seed + 50 + i, 5);
    const v = rnd(seed + 50 + i, 6) * upH;
    const c: V3 = [o[0] + across[0] * u + n[0] * 1.5, o[1] + v, o[2] + across[2] * u + n[2] * 1.5];
    out.push({ kind: "line", a: c, b: [c[0], c[1] + 3, c[2]], stroke: col, width: 3.2, opacity: 0.45 });
  }
  void L;
  return out;
};

/** rain falling outdoors in a box: streak lines (call each frame with t) */
export const rainVolume = (min: V3, max: V3, t: number, count: number, seed = 7, col = "#C9D8E8"): Drawable[] => {
  const out: Drawable[] = [];
  const H = max[1] - min[1];
  for (let i = 0; i < count; i++) {
    const x = min[0] + rnd(seed + i, 1) * (max[0] - min[0]);
    const z = min[2] + rnd(seed + i, 2) * (max[2] - min[2]);
    const y = max[1] - ((t * 1600 + rnd(seed + i, 3) * H) % H);
    out.push({ kind: "line", a: [x, y, z], b: [x - 6, y + 70, z], stroke: col, width: 1.5, opacity: 0.45 });
  }
  return out;
};

/** ceiling light panel: a pale quad just under the ceiling */
export const ceilingLight = (x0: number, x1: number, z0: number, z1: number, H: number, col = "#FFF6E2"): Drawable =>
  quad([x0, H - 1, z0], [x1, H - 1, z0], [x1, H - 1, z1], [x0, H - 1, z1], col, { normal: [0, -1, 0] });

/** a pendant lamp hanging from the ceiling: cord and a shade, drawn as one item, plus its screen glow (see glowAt) */
export const pendant = (x: number, z: number, H: number, drop: number, shade: string): Item => {
  const y = H - drop;
  return item([x, y, z], [
    { kind: "line", a: [x, H, z], b: [x, y + 30, z], stroke: "#2B2B2B", width: 2 },
    ...box([x - 34, y, z - 34], [x + 34, y + 30, z + 34], shade, { top: shade, bottom: true }),
    quad([x - 30, y - 0.5, z - 30], [x + 30, y - 0.5, z - 30], [x + 30, y - 0.5, z + 30], [x - 30, y - 0.5, z + 30], "#FFE6B0", { normal: [0, -1, 0] }),
  ], { bounds: [[x - 34, y, z - 34], [x + 34, H, z + 34]] });
};

/** a soft screen-space glow at a 3D point (lamp halos); use inside a room's `glow` */
export const glowAt = (B: Basis, p: V3, r: number, col: string, op: number, key: string) => {
  const q = project(B, p);
  if (!q || q.z < 30) return null;
  const rr = (r * B.f) / q.z;
  return (
    <g key={key}>
      <defs>
        <radialGradient id={`gl${key}`}>
          <stop offset="0%" stopColor={col} stopOpacity={op} />
          <stop offset="100%" stopColor={col} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={q.s[0]} cy={q.s[1]} r={rr} fill={`url(#gl${key})`} style={{ mixBlendMode: "screen" }} />
    </g>
  );
};
