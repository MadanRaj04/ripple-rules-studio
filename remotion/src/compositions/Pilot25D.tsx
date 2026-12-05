import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { mix, shade, tint } from "../brand/color";
import { fonts } from "../brand/fonts";
import { mat, NATURAL_SKY, DISTANT_CITY } from "../world/palettes";
import { useUid } from "../world/uid";
import { Actor3, actorItem } from "../stage3d/actor3d";
import { Cam3, Drawable, Item, Poly, Stage, V3, basis, box, floorEllipse, haze, lit, project, quad, track } from "../stage3d/stage";

/**
 * 2.5D PILOT: one room, seen the way a camera crew would shoot it.
 *  1. fly-in: from the street, the camera pushes through a lit window on floor 3 into the lounge
 *  2. wide one-point view, slow push with a drift (the furniture parallaxes); Theo walks in and sits
 *  3. tilted 3/4 angle, slowly orbiting (the sofa and both of them seen at an angle)
 *  4. close-up on Pip, background thrown out of focus
 *  5. crane up and back to a high wide angle
 * Characters sit facing out of the sofa: the sofa faces the camera, so they do too.
 */

const W = 1000; // half width of the room
const D = 1800; // depth (z 0 = window wall, z D = back wall)
const H = 640; // ceiling
const FF = 760; // floor to floor
const BX = 1700; // half width of the building

const C = {
  floor: "#9C7352",
  plank: "#7E5A3E",
  wall: "#D8C7A6",
  wainscot: "#5F7A64",
  ceiling: "#C9BA9C",
  sofa: "#B5893F",
  rug: "#8C5845",
  facade: "#B6826A",
  facadeDark: "#8E5E4B",
  glassDark: "#2E3A4A",
  lamp: "#FFD9A0",
};
const SKY = NATURAL_SKY.dusk;

/* ------------------------------------------------------------------ set */

const shell = (): Drawable[] => {
  const out: Drawable[] = [];
  // floor + planks
  out.push(quad([-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D], C.floor, { normal: [0, 1, 0] }));
  for (let x = -W + 90; x < W; x += 90) out.push({ kind: "line", a: [x, 0.3, 0], b: [x, 0.3, D], stroke: C.plank, width: 2.2, opacity: 0.55 });
  for (let i = 0; i < 40; i++) {
    const x = -W + 90 * Math.floor(((i * 37) % 22) + 0);
    const z = ((i * 613) % 1700) + 50;
    out.push({ kind: "line", a: [x, 0.3, z], b: [x + 90, 0.3, z], stroke: C.plank, width: 2, opacity: 0.45 });
  }
  // ceiling + light panels
  out.push(quad([-W, H, 0], [W, H, 0], [W, H, D], [-W, H, D], C.ceiling, { normal: [0, -1, 0] }));
  for (const [x, z] of [[-500, 500], [500, 500], [-500, 1300], [500, 1300]] as [number, number][])
    out.push(quad([x - 160, H - 0.5, z - 90], [x + 160, H - 0.5, z - 90], [x + 160, H - 0.5, z + 90], [x - 160, H - 0.5, z + 90], "#FFF1D2", { normal: [0, -1, 0] }));
  // back wall with two big windows
  const win = (x0: number, x1: number): V3[] => [[x0, 230, D], [x1, 230, D], [x1, 580, D], [x0, 580, D]];
  out.push({ kind: "poly", pts: [[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], holes: [win(-860, -140), win(140, 860)], fill: lit(C.wall, [0, 0, -1]), normal: [0, 0, -1] });
  out.push(quad([-W, 0, D - 1], [W, 0, D - 1], [W, 200, D - 1], [-W, 200, D - 1], lit(C.wainscot, [0, 0, -1]), { normal: [0, 0, -1] }));
  for (const [x0, x1] of [[-860, -140], [140, 860]]) {
    const mid = (x0 + x1) / 2;
    out.push(quad([mid - 6, 230, D - 2], [mid + 6, 230, D - 2], [mid + 6, 580, D - 2], [mid - 6, 580, D - 2], "#3B3530", { normal: [0, 0, -1] }));
    out.push(quad([x0, 400, D - 2], [x1, 400, D - 2], [x1, 410, D - 2], [x0, 410, D - 2], "#3B3530", { normal: [0, 0, -1] }));
    out.push(...box([x0 - 20, 214, D - 30], [x1 + 20, 232, D], "#E9DFCB"));
  }
  // side walls
  out.push(quad([-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0], lit(C.wall, [1, 0, 0]), { normal: [1, 0, 0] }));
  out.push(quad([-W + 1, 0, 0], [-W + 1, 0, D], [-W + 1, 200, D], [-W + 1, 200, 0], lit(C.wainscot, [1, 0, 0]), { normal: [1, 0, 0] }));
  out.push(quad([W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0], lit(C.wall, [-1, 0, 0]), { normal: [-1, 0, 0] }));
  out.push(quad([W - 1, 0, 0], [W - 1, 0, D], [W - 1, 200, D], [W - 1, 200, 0], lit(C.wainscot, [-1, 0, 0]), { normal: [-1, 0, 0] }));
  // the door Theo comes in through (right wall)
  out.push(quad([W - 2, 0, 1060], [W - 2, 0, 1300], [W - 2, 470, 1300], [W - 2, 470, 1060], "#5A3F2E", { normal: [-1, 0, 0] }));
  out.push(quad([W - 3, 0, 1080], [W - 3, 0, 1280], [W - 3, 450, 1280], [W - 3, 450, 1080], "#2A1F18", { normal: [-1, 0, 0] }));
  // wall panel seams
  for (let z = 200; z < D; z += 400) {
    out.push({ kind: "line", a: [-W + 1, 200, z], b: [-W + 1, H, z], stroke: shade(C.wall, 0.15), width: 2, opacity: 0.6 });
    if (z < 1000 || z > 1400) out.push({ kind: "line", a: [W - 1, 200, z], b: [W - 1, H, z], stroke: shade(C.wall, 0.15), width: 2, opacity: 0.6 });
  }
  // rug
  out.push(quad([-600, 0.8, 640], [300, 0.8, 640], [300, 0.8, 1330], [-600, 0.8, 1330], C.rug));
  out.push(quad([-570, 1, 670], [270, 1, 670], [270, 1, 1300], [-570, 1, 1300], "none", { stroke: tint(C.rug, 0.35), strokeWidth: 3 }));
  return out;
};

/** the city behind the building (seen through the back windows) and around it (seen from outside) */
const city = (): Drawable[] => {
  const out: Drawable[] = [];
  const hz = SKY[2];
  for (let i = 0; i < 46; i++) {
    const r = (k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
    const z = 4200 + r(1) * 9000;
    const x = -9000 + r(2) * 18000;
    if (Math.abs(x) < BX + 300 && z < D + 400) continue;
    const w = 500 + r(3) * 900;
    const h = 1200 + r(4) * 3800;
    const col = haze(DISTANT_CITY.dusk, hz, z, 2500, 16000);
    out.push(quad([x, -2 * FF, z], [x + w, -2 * FF, z], [x + w, h, z], [x, h, z], col));
    for (let k = 0; k < 10; k++) {
      const wx = x + 40 + r(10 + k) * (w - 80);
      const wy = -2 * FF + 200 + r(30 + k) * (h + 2 * FF - 400);
      out.push(quad([wx, wy, z - 1], [wx + 50, wy, z - 1], [wx + 50, wy + 70, z - 1], [wx, wy + 70, z - 1], mix("#FFD58A", col, 0.35)));
    }
  }
  // street far below
  out.push(quad([-12000, -2 * FF, -9000], [12000, -2 * FF, -9000], [12000, -2 * FF, 14000], [-12000, -2 * FF, 14000], "#4A4C50", { normal: [0, 1, 0] }));
  out.push(quad([-12000, -2 * FF + 1, -1400], [12000, -2 * FF + 1, -1400], [12000, -2 * FF + 1, 0], [-12000, -2 * FF + 1, 0], "#8E8C84", { normal: [0, 1, 0] }));
  return out;
};

/** the front of the building; our room's window is an opening the camera flies through */
const facade = (): Drawable[] => {
  const out: Drawable[] = [];
  const opening: V3[] = [[-330, 120, 0], [330, 120, 0], [330, 540, 0], [-330, 540, 0]];
  out.push({ kind: "poly", pts: [[-BX, -2 * FF, 0], [BX, -2 * FF, 0], [BX, 3 * FF, 0], [-BX, 3 * FF, 0]], holes: [opening], fill: C.facade, normal: [0, 0, -1] });
  for (let f = -2; f <= 2; f++) {
    const y0 = f * FF;
    out.push(quad([-BX, y0 - 14, -1], [BX, y0 - 14, -1], [BX, y0 + 6, -1], [-BX, y0 + 6, -1], C.facadeDark, { normal: [0, 0, -1] }));
    for (const cx of [-1250, -620, 0, 620, 1250]) {
      if (f === 0 && cx === 0) continue;
      const lit = ((f + 3) * 7 + cx / 10) % 3 !== 0;
      const g = lit ? "#F2C77A" : C.glassDark;
      out.push(quad([cx - 230, y0 + 120, -1], [cx + 230, y0 + 120, -1], [cx + 230, y0 + 540, -1], [cx - 230, y0 + 540, -1], g, { normal: [0, 0, -1] }));
      out.push(quad([cx - 4, y0 + 120, -2], [cx + 4, y0 + 120, -2], [cx + 4, y0 + 540, -2], [cx - 4, y0 + 540, -2], C.facadeDark, { normal: [0, 0, -1] }));
      out.push(quad([cx - 250, y0 + 100, -3], [cx + 250, y0 + 100, -3], [cx + 250, y0 + 120, -3], [cx - 250, y0 + 120, -3], "#E4D6BE", { normal: [0, 0, -1] }));
    }
  }
  // our window: frame + sill (the camera passes through the middle)
  out.push(quad([-350, 100, -3], [350, 100, -3], [350, 122, -3], [-350, 122, -3], "#E4D6BE", { normal: [0, 0, -1] }));
  out.push({ kind: "poly", pts: [[-345, 115, -2], [345, 115, -2], [345, 545, -2], [-345, 545, -2]], holes: [opening.map(([x, y]) => [x, y, -2] as V3)], fill: C.facadeDark, normal: [0, 0, -1] });
  out.push(quad([-BX - 30, 3 * FF, -30], [BX + 30, 3 * FF, -30], [BX + 30, 3 * FF + 60, -30], [-BX - 30, 3 * FF + 60, -30], "#7E7D77", { normal: [0, 0, -1] }));
  return out;
};

/* ------------------------------------------------------------------ furniture */

const furniture = (t: number, u: string): Item[] => {
  const items: Item[] = [];
  // sofa facing the camera
  const sx0 = -400;
  const sx1 = 100;
  // seat (top at 84: a sitter's feet reach the floor) and backrest are separate solids, so the stage can layer
  // each against the sitters and the table; sitters sort from the backrest, so they draw in front of the sofa
  items.push({ at: [(sx0 + sx1) / 2, 50, 1190], draw: box([sx0, 14, 1130], [sx1, 84, 1250], C.sofa, { top: tint(C.sofa, 0.12) }) });
  items.push({ at: [(sx0 + sx1) / 2, 160, 1245], draw: box([sx0, 84, 1210], [sx1, 236, 1260], shade(C.sofa, 0.05)) });
  items.push({ at: [sx0 - 20, 70, 1190], draw: box([sx0 - 44, 0, 1120], [sx0, 160, 1262], shade(C.sofa, 0.08)) });
  items.push({ at: [sx1 + 20, 70, 1190], draw: box([sx1, 0, 1120], [sx1 + 44, 160, 1262], shade(C.sofa, 0.08)) });
  // seat cushions seam
  items.push({ at: [-150, 81, 1240], draw: [{ kind: "line", a: [-150, 84.5, 1132], b: [-150, 84.5, 1210], stroke: shade(C.sofa, 0.3), width: 3 }] });
  // coffee table
  // coffee table: the top and each leg are their own solids (legs are under the top from any angle)
  items.push({ at: [-150, 63, 900], draw: box([-360, 56, 820], [60, 70, 980], mat.walnut, { top: mat.oak }) });
  for (const [x, z] of [[-340, 840], [40, 840], [-340, 960], [40, 960]] as [number, number][]) items.push({ at: [x, 28, z], draw: box([x - 8, 0, z - 8], [x + 8, 56, z + 8], mat.walnutDark) });
  // two mugs on the table
  items.push({ at: [-255, 87, 884], draw: box([-270, 70, 870], [-240, 104, 898], "#E9E4DA") });
  items.push({ at: [-75, 85, 913], draw: box([-90, 70, 900], [-60, 100, 926], "#5F7A64") });
  // cabinet on the left wall + lamp on it
  items.push({ at: [-960, 190, 600], draw: box([-1000, 0, 320], [-920, 380, 880], mat.walnut, { top: mat.oak }) });
  items.push({ at: [-960, 425, 760], draw: box([-980, 380, 740], [-940, 470, 780], "#E9DFCB") });
  items.push({ at: [-960, 495, 760], draw: box([-990, 470, 728], [-930, 520, 792], "#F2D9A4") });
  // kitchenette counter (back right) + coffee machine
  items.push({ at: [780, 95, 1660], draw: box([560, 0, 1520], [1000, 190, 1800], "#E9E4DA", { top: "#A9A9A2" }) });
  items.push({ at: [750, 245, 1730], draw: box([700, 190, 1690], [800, 300, 1770], "#36383C") });
  // plants in pots (billboards)
  for (const [x, z, s] of [[-860, 1640, 1.2], [860, 1300, 1.0], [-820, 300, 1.4]] as [number, number, number][]) items.push({ at: [x, 80, z], bounds: [[x - 60 * s, 0, z - 36 * s], [x + 60 * s, 230 * s, z + 36 * s]], draw: [floorEllipse(x, z, 70 * s, 36 * s, "#1A1410", 0.3), plantBill([x, 0, z], s, t)] });
  // pendant lamps: cord, shade, warm glow
  for (const x of [-450, 450]) {
    const z = 950;
    items.push({
      at: [x, H - 120, z],
      draw: [
        { kind: "line", a: [x, H, z], b: [x, H - 120, z], stroke: "#2A2420", width: 3 },
        {
          kind: "bill",
          at: [x, H - 120, z],
          render: (sx, sy, k) => (
            <g transform={`translate(${sx} ${sy}) scale(${k})`}>
              <circle cx={0} cy={36} r={150} fill={`url(#lampGlow${u})`} opacity={0.55} />
              <path d="M -46 40 Q -40 -4 0 -6 Q 40 -4 46 40 Z" fill="#2F3A34" />
              <ellipse cx={0} cy={40} rx={46} ry={9} fill="#FFE6B0" />
            </g>
          ),
        },
      ],
    });
  }
  return items;
};

/**
 * A potted plant (billboard): every leaf grows out of the soil on its own stem, so nothing floats above the
 * pot. Drawn back to front: pot body, soil, stems and leaves (tallest first), then the pot's rim over the
 * stem bases.
 */
const plantBill = (at: V3, s: number, t: number): Drawable => ({
  kind: "bill",
  at,
  render: (sx, sy, k) => {
    const SOIL = -82;
    // [angle from upright in degrees, stem length, leaf length, leaf width, x where the stem leaves the soil]
    const leaves: [number, number, number, number, number][] = [
      [-8, 70, 118, 48, -6],
      [16, 60, 110, 46, 8],
      [-34, 46, 108, 44, -14],
      [40, 42, 102, 42, 14],
      [-60, 26, 96, 40, -20],
      [64, 24, 92, 40, 20],
      [2, 30, 96, 42, 0],
    ];
    const P = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    return (
      <g transform={`translate(${sx} ${sy}) scale(${k * s})`}>
        <path d="M -44 -78 L 44 -78 L 34 0 L -34 0 Z" fill="#B0624A" />
        <ellipse cx={0} cy={SOIL} rx={42} ry={8} fill="#4A3426" />
        {leaves.map(([deg, stem, ll, lw, x0], i) => {
          const sway = Math.sin(t * 0.8 + i * 1.7) * 2.5;
          const r = ((deg + sway) * Math.PI) / 180;
          const dx = Math.sin(r);
          const dy = -Math.cos(r);
          // the stem bends outward a little: base in the soil, tip where the leaf starts
          const bx = x0 + dx * stem;
          const by = SOIL + dy * stem;
          const cx = x0 + dx * stem * 0.25;
          const cy = SOIL + dy * stem * 0.7;
          // leaf: a pointed lens along the stem's direction
          const tx = bx + dx * ll;
          const ty = by + dy * ll;
          const nx = -dy * lw * 0.5;
          const ny = dx * lw * 0.5;
          const m1x = bx + dx * ll * 0.45 + nx;
          const m1y = by + dy * ll * 0.45 + ny;
          const m2x = bx + dx * ll * 0.45 - nx;
          const m2y = by + dy * ll * 0.45 - ny;
          const col = i % 2 ? "#4E7A45" : "#3E6638";
          return (
            <g key={i}>
              <path d={`M ${P(x0, SOIL)} Q ${P(cx, cy)} ${P(bx, by)}`} stroke="#3B5A33" strokeWidth={5} fill="none" strokeLinecap="round" />
              <path d={`M ${P(bx, by)} Q ${P(m1x, m1y)} ${P(tx, ty)} Q ${P(m2x, m2y)} ${P(bx, by)} Z`} fill={col} />
              <path d={`M ${P(bx, by)} L ${P(bx + dx * ll * 0.85, by + dy * ll * 0.85)}`} stroke="#6E9A5E" strokeWidth={2.2} strokeOpacity={0.7} strokeLinecap="round" />
            </g>
          );
        })}
        <rect x={-48} y={-88} width={96} height={14} rx={4} fill="#C2725A" />
      </g>
    );
  },
});

/* ------------------------------------------------------------------ cast */

const PIP: Actor3 = {
  id: "pip",
  look: "pip",
  seed: 1,
  keys: [
    // x/z = where the hip rests on the cushion. People on a sofa sit a little turned toward each other
    { t: 0, x: -270, z: 1182, yaw: 132, pose: "sit", expr: "calm", motion: "idle" },
    // looks round at the door when Theo comes in, then settles back
    { t: 7.4, yaw: 132 },
    { t: 8.2, yaw: 125 },
    { t: 10.6, yaw: 125 },
    { t: 11.4, yaw: 128, expr: "happy" },
    { t: 17.2, expr: "awe" },
    { t: 18.6, expr: "happy" },
  ],
};
const THEO: Actor3 = {
  id: "theo",
  look: "theo",
  seed: 2,
  keys: [
    { t: 0, x: 1060, z: 1180, yaw: -106, pose: "stand", motion: "walk" },
    { t: 6.6, x: 930, z: 1180, ease: "linear" },
    { t: 8.6, yaw: -106 },
    { t: 8.7, x: 300, z: 1000, ease: "linear" },
    { t: 9.0, yaw: -77 },
    { t: 9.9, x: -30, z: 1095, ease: "out" },
    { t: 9.9, motion: "idle", yaw: -77 },
    // turns to face out of the sofa and sits, in the wide, before the cut
    { t: 10.35, yaw: -138, pose: "sit" },
    { t: 10.85, z: 1182, x: -20 },
    { t: 11.6, expr: "happy" },
  ],
};

/* ------------------------------------------------------------------ camera */

type Shot = { from: number; to: number; cam: (t: number) => Cam3; dof?: (t: number) => { focus: number; blur: number } };
/**
 * The room is a cutaway set: once the camera is past the window frame, the front wall is left out (it is
 * behind or outside the frame anyway), so later shots can stand back far enough for real wides, the way
 * a film set drops its fourth wall. The fly-in ends with the window opening filling the whole frame, so
 * the switch is invisible.
 */
const SHOTS: Shot[] = [
  {
    // 1-2: in from the street through the lit window on floor 3, and on into the room, as ONE move that
    // keeps decelerating (a stop between them reads as a hiccup). The window opening fills the frame
    // by 6 s, then the drift makes the furniture parallax against the back wall.
    from: 0,
    to: 11,
    cam: (t) => ({
      x: track(t, [[0, 40], [11, 130]]),
      y: track(t, [[0, 380], [11, 320]]),
      z: track(t, [[0, -3000], [11, -260, "out"]]),
      yaw: track(t, [[0, 0], [11, -3]]),
      pitch: track(t, [[0, -3], [11, 4]]),
      fov: 44,
    }),
  },
  {
    // 3: tilted 3/4 angle from the front left, orbiting slowly
    from: 11,
    to: 16,
    cam: (t) => ({ x: track(t, [[11, -820], [16, -700]]), y: 300, z: track(t, [[11, -320], [16, -180]]), yaw: track(t, [[11, 30], [16, 22]]), pitch: 7, fov: 42 }),
  },
  {
    // 4: medium close-up on Pip, the room falls out of focus
    from: 16,
    to: 20,
    cam: (t) => ({ x: -200, y: 215, z: track(t, [[16, 170], [20, 250]]), yaw: -4, pitch: 0, fov: 40 }),
    dof: (t) => ({ focus: 1182 - track(t, [[16, 170], [20, 250]]), blur: 6 }),
  },
  {
    // 5: crane up and back to a high wide view
    from: 20,
    to: 24,
    cam: (t) => ({ x: track(t, [[20, -80], [24, 0]]), y: track(t, [[20, 320], [24, 590]]), z: track(t, [[20, -380], [24, -620]]), yaw: 0, pitch: track(t, [[20, 4], [24, 21]]), fov: 46 }),
  },
];

/* ------------------------------------------------------------------ composition */

export const PILOT_SECONDS = 24;

export const Pilot25D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const u = useUid();
  const shot = SHOTS.find((s) => t >= s.from && t < s.to) ?? SHOTS[SHOTS.length - 1];
  const cam = shot.cam(t);
  const B = basis(cam);
  // the sky: a gradient pinned to the true horizon, so it moves with tilt
  const horizon = 540 - B.f * Math.tan((cam.pitch * Math.PI) / 180);
  const backdrop = (
    <>
      <defs>
        <linearGradient id={`psky${u}`} gradientUnits="userSpaceOnUse" x1={0} y1={horizon - 1400} x2={0} y2={horizon + 60}>
          <stop offset="0%" stopColor={SKY[0]} />
          <stop offset="62%" stopColor={SKY[1]} />
          <stop offset="100%" stopColor={SKY[2]} />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={2320} height={1480} fill={`url(#psky${u})`} />
    </>
  );
  const light = { x: project(B, [-450, H - 120, 950])?.s[0] ?? -4000, color: C.lamp, strength: 0.75 };
  const items = [...furniture(t, u), actorItem(PIP, t, light), actorItem(THEO, t, light)];
  // Theo is only in the room once he is through the door
  if (t < 6.6) items.pop();
  const under: Drawable[] = [...city(), ...shell(), ...lightPools(u)];
  const fade = interpolate(t, [0, 0.6, PILOT_SECONDS - 0.7, PILOT_SECONDS], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lbl = shotLabel(t);
  return (
    <AbsoluteFill style={{ background: "#14161A" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id={`lampGlow${u}`}>
            <stop offset="0%" stopColor="#FFE2A8" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#FFE2A8" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`pool${u}`}>
            <stop offset="0%" stopColor="#FFE2A8" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#FFE2A8" stopOpacity={0} />
          </radialGradient>
        </defs>
      </svg>
      <Stage cam={cam} backdrop={backdrop} under={under} items={items} over={t < 6.3 ? facade() : []} dof={shot.dof?.(t)} />
      {/* grade: warm interior, soft vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,8,6,0.45) 100%)" }} />
      <div style={{ position: "absolute", left: 56, top: 44, fontFamily: fonts.display, fontWeight: 700, color: "#FFF4E0", fontSize: 30, letterSpacing: 1, textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}>
        2.5D PILOT <span style={{ opacity: 0.75, fontWeight: 500 }}>· {lbl}</span>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <Audio src={staticFile("music/wander.wav")} volume={(f) => interpolate(f / fps, [0, 1, PILOT_SECONDS - 1.5, PILOT_SECONDS], [0, 0.45, 0.45, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    </AbsoluteFill>
  );
};

const lightPools = (u: string): Poly[] => [-450, 450].map((x) => ({ ...floorEllipse(x, 950, 420, 300, `url(#pool${u})`, 0.9, 1.2) }));

const shotLabel = (t: number) => (t < 6 ? "FLY-IN THROUGH THE WINDOW" : t < 11 ? "WIDE · SLOW PUSH" : t < 16 ? "TILTED 3/4 ORBIT" : t < 20 ? "MEDIUM CLOSE-UP · DEPTH OF FIELD" : "CRANE UP");
