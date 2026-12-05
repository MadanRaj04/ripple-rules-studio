import React from "react";
import { useUid } from "./uid";
import { useScene } from "../engine/SceneContext";
import type { Cam } from "../engine/SceneContext";

/**
 * 2.5D GROUND PLANES — the trick that makes a flat 2D set feel like a 3D space.
 *
 * Floors, roads and roofs are drawn as a real perspective plane: lines along the floor converge
 * toward a horizon, rows closer to the camera are wider apart, and when the camera pans the near
 * edge slides faster than the far edge, so the whole floor shears like a 3D camera move.
 *
 * Coordinates: x is a world x (as on the actor plane), d is depth along the floor
 * (d = 1 is the line where actors stand, d < 1 farther back, d > 1 closer to the lens).
 * The math matches Layer's parallax, so at d = 1 a point sits exactly where an actor's feet would.
 */
export type Project = (x: number, d: number, lift?: number) => [number, number];

export const makeProject = (cam: Cam, _setW: number, setH: number, horizon: number, gy: number): Project => {
  const cy = setH / 2;
  return (x, d, lift = 0) => {
    const z = 1 + (cam.zoom - 1) * d;
    const oy = cy + (cam.y - cy) * d;
    // the y this floor row has on its own depth layer (horizon at d=0, gy at d=1); lift raises a point off the floor
    const yd = horizon + (gy - horizon) * d - lift * d;
    return [960 + z * d * (x - cam.x), 540 + z * (yd - oy)];
  };
};

/** depth at which the floor row reaches world y (on the d = 1 layer) — to place things you know in y */
export const depthAtY = (horizon: number, gy: number, y: number) => (y - horizon) / (gy - horizon);

const pt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** Ground: render a perspective plane. children gets the projector and helpers. */
export const Ground: React.FC<{
  horizon: number;
  /** world y of the actors' feet line (d = 1) */
  gy: number;
  children: (g: GroundKit) => React.ReactNode;
}> = ({ horizon, gy, children }) => {
  const { cam, setW, setH } = useScene();
  const u = useUid();
  const P = makeProject(cam, setW, setH, horizon, gy);
  const kit = groundKit(P, cam, horizon, gy, u);
  return <g transform={`rotate(${cam.roll} 960 540)`}>{children(kit)}</g>;
};

export type GroundKit = ReturnType<typeof groundKit>;

const groundKit = (P: Project, cam: Cam, horizon: number, gy: number, u: string) => {
  const span = 6000 / Math.max(0.5, cam.zoom);
  const x0 = cam.x - span;
  const x1 = cam.x + span;
  /** a full-width band of floor between two depths */
  const band = (dA: number, dB: number, fill: string, opacity = 1) => (
    <polygon points={[P(x0, dA), P(x1, dA), P(x1, dB), P(x0, dB)].map(pt).join(" ")} fill={fill} opacity={opacity} />
  );
  /** a quad on the floor: x range × depth range */
  const quad = (xa: number, xb: number, dA: number, dB: number, fill: string, opacity = 1, key?: React.Key) => (
    <polygon key={key} points={[P(xa, dA), P(xb, dA), P(xb, dB), P(xa, dB)].map(pt).join(" ")} fill={fill} opacity={opacity} />
  );
  /** lines running INTO the screen (they converge), every `step` world px */
  const rails = (step: number, dA: number, dB: number, stroke: string, width = 3, opacity = 0.6, offset = 0) => {
    const first = Math.floor((cam.x - span - offset) / step) * step + offset;
    const out: React.ReactNode[] = [];
    for (let x = first; x < cam.x + span; x += step) {
      const a = P(x, dA);
      const b = P(x, dB);
      if (Math.max(a[0], b[0]) < -400 || Math.min(a[0], b[0]) > 2320) continue;
      out.push(<line key={x} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={stroke} strokeWidth={width} opacity={opacity} />);
    }
    return <g>{out}</g>;
  };
  /** lines ACROSS the screen at given depths (rows of tiles/planks) */
  const rows = (ds: number[], stroke: string, width = 3, opacity = 0.5) => (
    <g>
      {ds.map((d) => {
        const a = P(x0, d);
        const b = P(x1, d);
        return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={stroke} strokeWidth={width * Math.min(2, d)} opacity={opacity} />;
      })}
    </g>
  );
  /** a soft gradient shadow where the floor meets the back wall (ambient occlusion) */
  const contactShade = (dA: number, dB: number, color: string, opacity = 0.35, id = "gAO") => {
    const a = P(cam.x, dA);
    const b = P(cam.x, dB);
    return (
      <g>
        <defs>
          <linearGradient id={id + u} gradientUnits="userSpaceOnUse" x1={0} y1={a[1]} x2={0} y2={b[1]}>
            <stop offset="0%" stopColor={color} stopOpacity={opacity} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <polygon points={[P(x0, dA), P(x1, dA), P(x1, dB), P(x0, dB)].map(pt).join(" ")} fill={`url(#${id}${u})`} />
      </g>
    );
  };
  return { P, band, quad, rails, rows, contactShade, x0, x1, horizon, gy, depthAt: (y: number) => depthAtY(horizon, gy, y) };
};

/**
 * ROOM SHELL — ceiling + side walls that share the floor's vanishing point, so an interior reads as a
 * box you are standing inside (not a backdrop). Mount it after the back wall and the floor.
 *
 *   horizon, gy : the floor's Ground params (gy = actors' feet line)
 *   baseY       : y where the back wall meets the floor (at rest)
 *   ceilY       : y where the back wall meets the ceiling (at rest)
 *   left/right  : screen x of the two back corners at rest (omit one to leave that side open)
 */
export const RoomShell: React.FC<{
  horizon: number;
  gy: number;
  baseY: number;
  ceilY: number;
  left?: number;
  right?: number;
  wall: string;
  ceiling: string;
  trim: string;
  /** recessed light panels: x positions on the back wall line */
  lights?: number[];
  lightColor?: string;
}> = ({ horizon, gy, baseY, ceilY, left, right, wall, ceiling, trim, lights = [], lightColor = "#FFF6DF" }) => {
  const { cam, setW, setH } = useScene();
  const u = useUid();
  const d0 = depthAtY(horizon, gy, baseY);
  const Pf = makeProject(cam, setW, setH, horizon, gy);
  const gyC = horizon + (ceilY - horizon) / d0;
  const Pc = makeProject(cam, setW, setH, horizon, gyC);
  const toWorldX = (sx: number) => 960 + (sx - 960) / d0; // world x whose back corner sits at screen x (camera at rest)
  const dN = 3.2;
  const span = 6000;
  const xs = [cam.x - span, cam.x + span];
  const poly = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const rows = [1.1, 1.3, 1.6, 2.0, 2.6].map((k) => d0 * k);
  const wallFace = (sx: number, side: -1 | 1) => {
    const X = toWorldX(sx);
    const far = side < 0 ? -6000 : 8000;
    const id = `rsw${side}`;
    const a = Pc(X, d0);
    const b = Pf(X, d0);
    const cN = Pc(X, dN);
    const fN = Pf(X, dN);
    return (
      <g key={side}>
        <defs>
          <linearGradient id={id + u} gradientUnits="userSpaceOnUse" x1={a[0]} y1={0} x2={fN[0]} y2={0}>
            <stop offset="0%" stopColor={wall} />
            <stop offset="100%" stopColor="#000000" stopOpacity={1} />
          </linearGradient>
        </defs>
        <polygon points={poly([a, b, fN, [far, fN[1] + 4000], [far, cN[1] - 4000], cN])} fill={wall} />
        <polygon points={poly([a, b, fN, [far, fN[1] + 4000], [far, cN[1] - 4000], cN])} fill={`url(#${id}${u})`} opacity={0.22} />
        {/* skirting along the floor edge + crown along the ceiling edge */}
        <line x1={b[0]} y1={b[1]} x2={fN[0]} y2={fN[1]} stroke={trim} strokeWidth={10} />
        <line x1={a[0]} y1={a[1]} x2={cN[0]} y2={cN[1]} stroke={trim} strokeWidth={6} opacity={0.8} />
        {/* the corner itself: a soft vertical shadow */}
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#000000" strokeOpacity={0.18} strokeWidth={8} />
      </g>
    );
  };
  return (
    <g transform={`rotate(${cam.roll} 960 540)`}>
      {/* ceiling plane */}
      <polygon points={poly([Pc(xs[0], d0), Pc(xs[1], d0), Pc(xs[1], dN), Pc(xs[0], dN)])} fill={ceiling} />
      {rows.map((d) => {
        const a = Pc(xs[0], d);
        const b = Pc(xs[1], d);
        return <line key={d} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={trim} strokeOpacity={0.35} strokeWidth={2} />;
      })}
      {lights.map((sx, i) => {
        const X = toWorldX(sx);
        const dA = d0 * 1.25;
        const dB = d0 * 1.55;
        const q = [Pc(X - 90, dA), Pc(X + 90, dA), Pc(X + 90, dB), Pc(X - 90, dB)] as [number, number][];
        const c = Pc(X, (dA + dB) / 2);
        return (
          <g key={i}>
            <ellipse cx={c[0]} cy={c[1] + 30} rx={260} ry={90} fill={lightColor} opacity={0.1} />
            <polygon points={poly(q)} fill={lightColor} />
          </g>
        );
      })}
      {/* crown line where back wall meets ceiling */}
      <line x1={Pc(xs[0], d0)[0]} y1={Pc(xs[0], d0)[1]} x2={Pc(xs[1], d0)[0]} y2={Pc(xs[1], d0)[1]} stroke={trim} strokeWidth={8} />
      {left !== undefined ? wallFace(left, -1) : null}
      {right !== undefined ? wallFace(right, 1) : null}
    </g>
  );
};
