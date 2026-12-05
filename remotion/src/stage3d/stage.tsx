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
/** a piece of the set drawn as one unit, sorted with the others by its distance from the camera */
export type Item = { at: V3; draw: Drawable[]; /** drawn as if this much nearer (sitters in front of their seat) */ bias?: number };

const drawOne = (B: Basis, d: Drawable, key: string): React.ReactNode => {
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

export type StageProps = {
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

export const Stage: React.FC<StageProps> = ({ cam, backdrop, under, items, over = [], dof, overlay }) => {
  const u = useUid();
  const B = basis(cam);
  const sorted = items.map((it) => ({ it, d: dist(B, it.at) - (it.bias ?? 0) })).sort((a, b) => b.d - a.d);
  const far = dof && dof.blur > 0.3 ? dof.focus + (dof.range ?? 250) : Infinity;
  const back = sorted.filter((s) => s.d > far);
  const front = sorted.filter((s) => s.d <= far);
  const draw = (list: typeof sorted, tag: string) =>
    list.map((s, i) => <g key={`${tag}${i}`}>{s.it.draw.map((d, j) => drawOne(B, d, `${tag}${i}_${j}`))}</g>);
  const bg = (
    <>
      {backdrop}
      {under.map((d, i) => drawOne(B, d, `u${i}`))}
      {draw(back, "b")}
    </>
  );
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id={`stageDof${u}`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation={dof?.blur ?? 0} />
        </filter>
      </defs>
      <g transform={cam.roll ? `rotate(${cam.roll} 960 540)` : undefined}>
        {far < Infinity ? <g filter={`url(#stageDof${u})`}>{bg}</g> : bg}
        {draw(front, "f")}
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
