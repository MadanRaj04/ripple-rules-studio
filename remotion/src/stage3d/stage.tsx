import React from "react";
import { mix, shade, tint } from "../brand/color";
import { useUid } from "../world/uid";

/**
 * STAGE 3D: the real 2.5D view.
 *
 * Sets are built from flat-coloured 3D polygons (rooms, furniture, facades) and seen through a true
 * perspective camera with a position, yaw (turn left/right), pitch (tilt up/down) and field of view.
 * Characters stay 2D: each one is a billboard stood on the floor at its feet, scaled by distance and
 * drawn in depth order with the furniture, and turned toward or away from the camera by the angle
 * between where it faces and where the camera looks. So the camera can dolly through a window,
 * orbit a room or look down from the ceiling and everything keeps its true perspective and parallax,
 * while the drawing stays the channel's flat style.
 *
 * World units: rig pixels (an adult is ~356 tall, so 1 unit ≈ 0.5 cm). y is up, the floor is y = 0,
 * z runs away from the default camera. Yaw 0 looks along +z; positive pitch looks down.
 */

export type V3 = [number, number, number];
export type Cam3 = { x: number; y: number; z: number; yaw: number; pitch: number; fov: number; roll?: number };

const DEG = Math.PI / 180;
export const NEAR = 6;

export type Basis = { cam: Cam3; cy: number; sy: number; cp: number; sp: number; f: number };
export const basis = (cam: Cam3): Basis => ({
  cam,
  cy: Math.cos(cam.yaw * DEG),
  sy: Math.sin(cam.yaw * DEG),
  cp: Math.cos(cam.pitch * DEG),
  sp: Math.sin(cam.pitch * DEG),
  f: 960 / Math.tan((cam.fov * DEG) / 2),
});

/** world -> camera space (x right, y up, z forward) */
export const toCam = (B: Basis, p: V3): V3 => {
  const x = p[0] - B.cam.x;
  const y = p[1] - B.cam.y;
  const z = p[2] - B.cam.z;
  const x1 = x * B.cy - z * B.sy;
  const z1 = x * B.sy + z * B.cy;
  return [x1, y * B.cp + z1 * B.sp, -y * B.sp + z1 * B.cp];
};
/** camera space -> screen px */
export const toScreen = (B: Basis, c: V3): [number, number] => [960 + (B.f * c[0]) / c[2], 540 - (B.f * c[1]) / c[2]];
export const project = (B: Basis, p: V3): { s: [number, number]; z: number } | null => {
  const c = toCam(B, p);
  if (c[2] < NEAR) return null;
  return { s: toScreen(B, c), z: c[2] };
};
export const dist = (B: Basis, p: V3) => Math.hypot(p[0] - B.cam.x, p[1] - B.cam.y, p[2] - B.cam.z);

/** Sutherland–Hodgman against the near plane, in camera space */
const clipNear = (pts: V3[]): V3[] => {
  const out: V3[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const ain = a[2] >= NEAR;
    const bin = b[2] >= NEAR;
    if (ain) out.push(a);
    if (ain !== bin) {
      const t = (NEAR - a[2]) / (b[2] - a[2]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]);
    }
  }
  return out;
};

const ringPath = (B: Basis, pts: V3[]) => {
  const c = clipNear(pts.map((p) => toCam(B, p)));
  if (c.length < 3) return "";
  return c.map((q, i) => {
    const s = toScreen(B, q);
    return `${i ? "L" : "M"}${s[0].toFixed(1)} ${s[1].toFixed(1)}`;
  }).join(" ") + " Z";
};

/* ------------------------------------------------------------------ drawables */

export type Poly = {
  kind: "poly";
  pts: V3[];
  fill: string;
  opacity?: number;
  /** openings cut through the polygon (windows in a wall) */
  holes?: V3[][];
  /** outward normal: the face is skipped when it looks away from the camera */
  normal?: V3;
  stroke?: string;
  strokeWidth?: number;
  blend?: "screen" | "multiply";
};
export type Line3 = { kind: "line"; a: V3; b: V3; stroke: string; width: number; opacity?: number };
/** a 2D drawing stood in the world: render gets the screen point and the scale at that depth */
export type Bill = { kind: "bill"; at: V3; render: (sx: number, sy: number, k: number, d: number) => React.ReactNode };
/** anything that needs the camera itself (a character posed in 3D, joint by joint) */
export type Custom3 = { kind: "custom"; render: (B: Basis) => React.ReactNode };
export type Drawable = Poly | Line3 | Bill | Custom3;
/**
 * A piece of the set drawn as one unit. Items are layered by their 3D bounds (worked out from their polygons,
 * or given): when two boxes are apart along some axis and the camera is on one side, the box on the camera's
 * side is drawn later, so a mug on a table, a table in front of a sofa or a leg under a table top are always
 * right whatever the camera does. Items whose bounds overlap (a sitter in a sofa) fall back to distance.
 * Keep each item a simple solid (a table top and its legs are separate items).
 */
export type Item = {
  at: V3;
  draw: Drawable[];
  /** drawn as if this much nearer when the bounds can't decide (sitters in front of their seat) */
  bias?: number;
  /** min and max corners of the space it takes up; needed for custom/billboard drawables, else worked out */
  bounds?: [V3, V3];
  /** a person (actorItem sets it): seats are layered against people by the rule in `seat` */
  actor?: boolean;
  /** part of something people sit on, for when a sitter's box overlaps it (it always does: the legs hang in front
   *  of the cushion, the back leans on the backrest). "base": the cushion, always under the sitter. A vector: a
   *  backrest's outward normal (from the sitter out through the back): in front of the sitter when the camera is on
   *  that side, behind otherwise. Without this the pair fell back to distance and swapped as the camera moved. */
  seat?: "base" | V3;
};

/** draws one drawable (also for a custom drawable that orders its own parts by the camera) */
export const drawOne = (B: Basis, d: Drawable, key: string): React.ReactNode => {
  if (d.kind === "poly") {
    if (d.normal) {
      const c = d.pts.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]] as V3, [0, 0, 0] as V3).map((v) => v / d.pts.length) as V3;
      const view = [c[0] - B.cam.x, c[1] - B.cam.y, c[2] - B.cam.z];
      if (d.normal[0] * view[0] + d.normal[1] * view[1] + d.normal[2] * view[2] >= 0) return null;
    }
    const outer = ringPath(B, d.pts);
    if (!outer) return null;
    const holes = (d.holes ?? []).map((h) => ringPath(B, h)).filter(Boolean).join(" ");
    return (
      <path
        key={key}
        d={holes ? `${outer} ${holes}` : outer}
        fillRule="evenodd"
        fill={d.fill}
        opacity={d.opacity}
        stroke={d.stroke}
        strokeWidth={d.strokeWidth}
        strokeLinejoin="round"
        style={d.blend ? { mixBlendMode: d.blend } : undefined}
      />
    );
  }
  if (d.kind === "line") {
    const c = clipNear([toCam(B, d.a), toCam(B, d.b)]);
    if (c.length < 2) return null;
    const a = toScreen(B, c[0]);
    const b = toScreen(B, c[1]);
    const z = (c[0][2] + c[1][2]) / 2;
    return <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={d.stroke} strokeWidth={(d.width * B.f) / z} opacity={d.opacity} strokeLinecap="round" />;
  }
  if (d.kind === "custom") return <React.Fragment key={key}>{d.render(B)}</React.Fragment>;
  const p = project(B, d.at);
  if (!p) return null;
  return <React.Fragment key={key}>{d.render(p.s[0], p.s[1], B.f / p.z, p.z)}</React.Fragment>;
};

/**
 * Ground fog: a screen-space band at the horizon that hides where the world ends (the far edge of the ground, the
 * end of a road, cars driving off it). Opaque from the horizon down to where the ground is `end` away, clear again
 * where it is `start` away, and fading out a little above the horizon (over far rooftops). Its colour should be the
 * sky's horizon colour, so fog and sky meet without a seam. Draw it after the far world and before anything nearer
 * than `start` (the stage does this for a room's `fog`; a room can also put fogBand() in its own draw order).
 */
export type Fog = {
  color: string;
  start: number;
  end: number;
  ground?: number;
  /** drawn just after the fog band: a distant skyline that should rise out of the fog, not drown in it */
  after?: Drawable[];
};
const fogNode = (B: Basis, fog: Fog, key: string): React.ReactNode => {
  const h = Math.max(1, B.cam.y - (fog.ground ?? 0));
  const groundY = (d: number) => 540 - (B.f * (-h * B.cp + d * B.sp)) / (h * B.sp + d * B.cp);
  const hz = 540 - (B.f * B.sp) / B.cp;
  const yEnd = groundY(fog.end);
  const yStart = Math.max(yEnd + 2, groundY(fog.start));
  const up = Math.max(20, Math.min(80, 0.25 * (yStart - hz)));
  const top = hz - up;
  if (top > 1400 || yStart < -300) return null;
  const span = yStart - top;
  const id = `fog${key}`;
  return (
    <g key={key}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={top} x2={0} y2={yStart}>
          <stop offset={0} stopColor={fog.color} stopOpacity={0} />
          <stop offset={(hz - top) / span} stopColor={fog.color} stopOpacity={0.96} />
          <stop offset={Math.max((hz - top) / span, (yEnd - top) / span)} stopColor={fog.color} stopOpacity={1} />
          <stop offset={1} stopColor={fog.color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-400} y={top} width={2720} height={span} fill={`url(#${id})`} />
    </g>
  );
};
/** the fog as a drawable, for a room that places it in its own draw order (outside a window, before the room) */
export const fogBand = (fog: Fog, key = "fb"): Drawable => ({ kind: "custom", render: (B) => fogNode(B, fog, key) });

export type StageProps = {
  /** ground fog at the horizon, drawn after the far world (see Fog) */
  fog?: Fog;
  cam: Cam3;
  /** screen-space backdrop (sky) */
  backdrop?: React.ReactNode;
  /** drawn in order, before everything else (room shell, far city, floor decals, shadows) */
  under: Drawable[];
  /** furniture, props and characters, sorted far to near */
  items: Item[];
  /** drawn last, in order (an exterior wall the camera flies through) */
  over?: Drawable[];
  /** depth of field: things farther than focus + range are blurred by `blur` px */
  dof?: { focus: number; range?: number; blur: number };
  /** screen-space overlay (light glows, grade) */
  overlay?: React.ReactNode;
};

/** bounds from an item's own polygons and lines (none if it has billboards or custom drawings) */
const autoBounds = (it: Item): [V3, V3] | undefined => {
  if (it.bounds) return it.bounds;
  const lo: V3 = [Infinity, Infinity, Infinity];
  const hi: V3 = [-Infinity, -Infinity, -Infinity];
  for (const d of it.draw) {
    const pts = d.kind === "poly" ? d.pts : d.kind === "line" ? [d.a, d.b] : null;
    if (!pts) return undefined;
    for (const q of pts) for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], q[k]);
      hi[k] = Math.max(hi[k], q[k]);
    }
  }
  return lo[0] <= hi[0] ? [lo, hi] : undefined;
};

/** +1: a is in front of b (drawn after it), -1: behind, 0: the boxes can't tell (they overlap) */
const frontOf = (a: [V3, V3], b: [V3, V3], c: V3): number => {
  // Boxes can be apart on more than one axis (a desk's modesty panel is below a chair seat AND nearer the lens).
  // Each such axis gives a true answer for the pair, but they can disagree, and the answer also feeds the
  // topological sort, so the wrong one drags a third item along: the seat drew over its sitter. Use the axis
  // with the widest gap (the clearest separation); touching faces only decide when nothing else does.
  const EPS = 0.5;
  let best = 0;
  let bestGap = -Infinity;
  for (let k = 0; k < 3; k++) {
    let r = 0;
    let gap = -Infinity;
    if (a[1][k] <= b[0][k] + EPS) {
      gap = b[0][k] - a[1][k];
      if (c[k] <= a[1][k]) r = 1;
      else if (c[k] >= b[0][k]) r = -1;
    } else if (b[1][k] <= a[0][k] + EPS) {
      gap = a[0][k] - b[1][k];
      if (c[k] >= a[0][k]) r = 1;
      else if (c[k] <= b[1][k]) r = -1;
    }
    if (r !== 0 && gap > bestGap) {
      best = r;
      bestGap = gap;
    }
  }
  return best;
};

/** +1 / -1: seat part `s` (box sb) drawn in front of / behind the person `p`; 0: not a seat-and-sitter pair */
const seatOrder = (s: Item, sb: [V3, V3], p: Item, c: V3): number => {
  if (!s.seat || !p.actor) return 0;
  if (s.seat === "base") return -1;
  const n = s.seat;
  const m: V3 = [(sb[0][0] + sb[1][0]) / 2, (sb[0][1] + sb[1][1]) / 2, (sb[0][2] + sb[1][2]) / 2];
  return (c[0] - m[0]) * n[0] + (c[1] - m[1]) * n[1] + (c[2] - m[2]) * n[2] > 0 ? 1 : -1;
};

/** screen rectangle of a box (null when part of it is behind the camera: treat as overlapping everything) */
const screenRect = (B: Basis, bx: [V3, V3]): [number, number, number, number] | null => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < 8; i++) {
    const p = project(B, [bx[i & 1][0], bx[(i >> 1) & 1][1], bx[(i >> 2) & 1][2]]);
    if (!p) return null;
    x0 = Math.min(x0, p.s[0]);
    y0 = Math.min(y0, p.s[1]);
    x1 = Math.max(x1, p.s[0]);
    y1 = Math.max(y1, p.s[1]);
  }
  return [x0, y0, x1, y1];
};

/** painter's order from box separation, falling back to distance; cycles broken by distance */
export const orderItems = (B: Basis, items: Item[]) => {
  const c: V3 = [B.cam.x, B.cam.y, B.cam.z];
  // Items wholly behind the camera can't be seen: drop them. Left in, an item straddling the lens has no screen
  // rectangle, so it "overlaps" everything and its box tests chain unrelated items into cycles (a street's
  // buildings behind the camera put the florist's side wall over the gym window).
  const behind = (b: [V3, V3]) => {
    for (let i = 0; i < 8; i++) if (toCam(B, [b[i & 1][0], b[(i >> 1) & 1][1], b[(i >> 2) & 1][2]])[2] >= NEAR) return false;
    return true;
  };
  const es = items
    .map((it) => {
      const b = autoBounds(it);
      return { it, d: dist(B, it.at) - (it.bias ?? 0), b, rect: b ? screenRect(B, b) : null };
    })
    .filter((e) => !(e.b && behind(e.b)));
  const n = es.length;
  const after: number[][] = es.map(() => []);
  const indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const A = es[i];
      const Bj = es[j];
      if (!A.b || !Bj.b) continue;
      if (A.rect && Bj.rect && (A.rect[2] < Bj.rect[0] || Bj.rect[2] < A.rect[0] || A.rect[3] < Bj.rect[1] || Bj.rect[3] < A.rect[1])) continue;
      let f = frontOf(A.b, Bj.b, c);
      if (f === 0) f = seatOrder(A.it, A.b, Bj.it, c) || -seatOrder(Bj.it, Bj.b, A.it, c);
      if (f > 0) {
        after[j].push(i);
        indeg[i]++;
      } else if (f < 0) {
        after[i].push(j);
        indeg[j]++;
      }
    }
  const done = new Array(n).fill(false);
  const out: typeof es = [];
  for (let step = 0; step < n; step++) {
    let pick = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (pick < 0 || es[i].d > es[pick].d)) pick = i;
    if (pick < 0) for (let i = 0; i < n; i++) if (!done[i] && (pick < 0 || es[i].d > es[pick].d)) pick = i;
    done[pick] = true;
    out.push(es[pick]);
    for (const j of after[pick]) indeg[j]--;
  }
  // items without bounds (billboards) have no constraints: they come out when they are the farthest left
  return out;
};

export const Stage: React.FC<StageProps> = ({ cam, backdrop, under, items, over = [], dof, overlay, fog }) => {
  const u = useUid();
  const B = basis(cam);
  const sorted = orderItems(B, items);
  const far = dof && dof.blur > 0.3 ? dof.focus + (dof.range ?? 250) : Infinity;
  // depth of field: the leading run of far items goes under the blur with the room; any far item that has to
  // be drawn after a sharp one (it stands in front of it) gets its own blurred group, so the layering holds
  let lead = 0;
  while (lead < sorted.length && sorted[lead].d > far) lead++;
  const one = (s: (typeof sorted)[number], i: number) => <g key={`i${i}`}>{s.it.draw.map((d, j) => drawOne(B, d, `i${i}_${j}`))}</g>;
  const blurF = `url(#stageDof${u})`;
  const bg = (
    <>
      {backdrop}
      {under.map((d, i) => drawOne(B, d, `u${i}`))}
      {sorted.slice(0, lead).map(one)}
    </>
  );
  const rest0 = sorted.slice(lead).map((s, i) => (s.d > far ? <g key={`r${i}`} filter={blurF}>{one(s, i + lead)}</g> : one(s, i + lead)));
  // the fog goes in after the leading run of items beyond its start (far buildings, cars off in the distance)
  let fogAt = 0;
  if (fog) while (fogAt < rest0.length && sorted[lead + fogAt].d > fog.start) fogAt++;
  const rest = fog ? [...rest0.slice(0, fogAt), fogNode(B, fog, `fg${u}`), ...(fog.after ?? []).map((d, i) => drawOne(B, d, `fa${i}`)), ...rest0.slice(fogAt)] : rest0;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id={`stageDof${u}`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={dof?.blur ?? 0} />
        </filter>
      </defs>
      <g transform={cam.roll ? `rotate(${cam.roll} 960 540)` : undefined}>
        {far < Infinity ? <g filter={blurF}>{bg}</g> : bg}
        {rest}
        {over.map((d, i) => drawOne(B, d, `o${i}`))}
      </g>
      {overlay}
    </svg>
  );
};

/* ------------------------------------------------------------------ building kit */

/** flat shading from one key light: faces turned to the light keep their colour, the rest darken */
const LIGHT: V3 = (() => {
  const v: V3 = [0.35, 0.8, -0.45];
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
})();
export const lit = (color: string, n: V3, strength = 0.32) => {
  const k = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
  return k > 0.75 ? tint(color, (k - 0.75) * 0.3) : shade(color, (0.75 - k) * strength);
};

export const quad = (a: V3, b: V3, c: V3, d: V3, fill: string, extra: Partial<Poly> = {}): Poly => ({ kind: "poly", pts: [a, b, c, d], fill, ...extra });

/** an axis-aligned box from min to max corner; each visible face shaded by its normal */
export const box = (min: V3, max: V3, color: string, opts: { top?: string; bottom?: boolean; shadeK?: number } = {}): Poly[] => {
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  const s = opts.shadeK ?? 0.32;
  const F = (pts: V3[], n: V3, c = color): Poly => ({ kind: "poly", pts, fill: lit(c, n, s), normal: n });
  const faces = [
    F([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], opts.top ?? color),
    F([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]),
    F([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]),
    F([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]),
    F([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]),
  ];
  if (opts.bottom) faces.push(F([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]));
  return faces;
};

/** a floor ellipse (contact shadow, light pool, rug) as a polygon on y = h */
export const floorEllipse = (cx: number, cz: number, rx: number, rz: number, fill: string, opacity = 1, h = 0.5, n = 24): Poly => ({
  kind: "poly",
  pts: Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, h, cz + Math.sin(a) * rz] as V3;
  }),
  fill,
  opacity,
});

/** fade a colour toward the haze with distance (aerial perspective) */
export const haze = (color: string, hazeColor: string, d: number, start = 3000, end = 14000) =>
  mix(color, hazeColor, Math.max(0, Math.min(0.85, (d - start) / (end - start))));

/* ------------------------------------------------------------------ camera tracks */

export type Ease = "linear" | "inOut" | "in" | "out";
const ease = (e: Ease, u: number) =>
  e === "linear" ? u : e === "in" ? u * u * u : e === "out" ? 1 - (1 - u) ** 3 : u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;

/** sample keyed values: keys are [time, value]; each segment eases with the key it ends on */
export const track = (t: number, keys: [number, number, Ease?][]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e = "inOut"] = keys[i];
    const [t0, v0] = keys[i - 1];
    if (t <= t1) return v0 + (v1 - v0) * ease(e, (t - t0) / Math.max(1e-6, t1 - t0));
  }
  return keys[keys.length - 1][1];
};
