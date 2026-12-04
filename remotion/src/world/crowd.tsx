import React from "react";
import { random } from "remotion";
import { Layer, useScene } from "../engine/SceneContext";
import { windAt } from "../engine/physics";
import { SKIN } from "../character/looks";

/**
 * BACKGROUND CROWDS — small, simple people behind the main cast so a street or park feels populated.
 * They are deliberately low-detail (no faces) and sit on a farther depth layer, so they read as
 * "the rest of the city" and never compete with the actors. Depth of field softens them on close-ups.
 *
 * setProps.crowd: "walk" | "stand" | "float" | "hold" | "none"   (default: none)
 * setProps.crowdCount: number of people (default 14)
 */
export type CrowdMode = "walk" | "stand" | "float" | "hold";

const SKINS = Object.values(SKIN).map((s) => s.head);
const TOPS = ["#4A5578", "#B0503E", "#3F7A4A", "#2E3560", "#C9A24A", "#7A4A8A", "#2F7F86", "#8A8F98", "#D9D2C4", "#5B3A2E"];
const BOTTOMS = ["#2E3560", "#3A3A44", "#5E554B", "#1F2430", "#6B6F7A"];

/** one tiny person, ~150 px tall at scale 1, feet at (0,0). phase drives the walk cycle */
type Pose = CrowdMode | "flag" | "hug";
const Person: React.FC<{ seed: number; phase: number; mode: Pose; t: number; w?: number }> = ({ seed, phase, mode, t, w = 0 }) => {
  const skin = SKINS[Math.floor(random(`cs${seed}`) * SKINS.length)];
  const top = TOPS[Math.floor(random(`ct${seed}`) * TOPS.length)];
  const bottom = BOTTOMS[Math.floor(random(`cb${seed}`) * BOTTOMS.length)];
  const tall = 0.85 + random(`ch${seed}`) * 0.3;
  // per-leg angle (deg from straight down, + = forward)
  const legA = (dir: number) => {
    switch (mode) {
      case "walk":
        return dir * Math.sin(phase) * 24;
      case "float":
        return dir * (Math.sin(t * 1.3 + seed) * 30 + 30);
      case "flag":
        // legs together, trailing; they ripple as one with the body (no walking)
        return dir * 5 + Math.sin(t * (3 + w * 5) + seed) * (3 + w * 6);
      case "hug":
        // legs wrapped round the pole: one hooked forward, one back
        return dir > 0 ? 38 : -14;
      default:
        return dir * Math.sin(t * 0.8 + seed) * 3;
    }
  };
  const armA = (dir: number) => {
    switch (mode) {
      case "walk":
        return -dir * Math.sin(phase) * 20 * dir;
      case "float":
        return (120 + dir * Math.sin(t * 1.3 + seed) * 18) * dir;
      case "flag":
        return 176 + dir * 4; // both hands up on the pole
      case "hug":
        return 92 + dir * 8; // both arms forward round the pole
      default:
        return 8 * dir;
    }
  };
  const bob = mode === "walk" ? Math.abs(Math.cos(phase)) * 4 : 0;
  const leg = (dir: number) => {
    const a = (legA(dir) * Math.PI) / 180;
    return `M 0 -64 L ${Math.sin(a) * 64} ${-64 + Math.cos(a) * 64}`;
  };
  const arm = (dir: number) => {
    const a = (armA(dir) * Math.PI) / 180;
    return `M 0 -118 L ${Math.sin(a) * 52} ${-118 + Math.cos(a) * 52}`;
  };
  return (
    <g transform={`translate(0 ${-bob}) scale(${tall})`}>
      <path d={leg(1)} stroke={bottom} strokeWidth={13} strokeLinecap="round" />
      <path d={leg(-1)} stroke={bottom} strokeWidth={13} strokeLinecap="round" />
      <path d={arm(-1)} stroke={top} strokeWidth={11} strokeLinecap="round" opacity={0.85} />
      <rect x={-17} y={-128} width={34} height={70} rx={14} fill={top} />
      <path d={arm(1)} stroke={top} strokeWidth={11} strokeLinecap="round" />
      <circle cx={0} cy={-150} r={20} fill={skin} />
      {random(`hair${seed}`) < 0.6 ? <path d="M -20 -152 Q 0 -178 20 -152 Q 10 -166 -20 -152 Z" fill="#2A1E1A" /> : null}
    </g>
  );
};

/** a street pole with a lamp head, so it is obvious what people are holding on to */
const Pole: React.FC<{ x: number; groundY: number }> = ({ x, groundY }) => (
  <g>
    <rect x={x - 8} y={groundY - 360} width={16} height={364} rx={5} fill="#353C48" />
    <rect x={x - 14} y={groundY - 22} width={28} height={24} rx={4} fill="#2A303A" />
    <path d={`M ${x} ${groundY - 356} q 0 -22 30 -22 l 22 0`} stroke="#353C48" strokeWidth={10} fill="none" strokeLinecap="round" />
    <rect x={x + 40} y={groundY - 384} width={34} height={12} rx={5} fill="#2A303A" />
  </g>
);

export const Crowd: React.FC<{ w: number; groundY: number; depth?: number; seed?: string }> = ({ w, groundY, depth = 0.82, seed = "crowd" }) => {
  const { t, setValues, spec, scene } = useScene();
  const windV = windAt(spec, t, scene);
  const wind = windV.x;
  const mode = (setValues.crowd as CrowdMode | "none" | undefined) ?? "none";
  if (mode === "none") return null;
  const n = Number(setValues.crowdCount ?? 14);
  const people: React.ReactNode[] = [];
  const span = w + 1600;
  for (let i = 0; i < n; i++) {
    const r = (k: string) => random(`${seed}${k}${i}`);
    const s = 0.55 + r("z") * 0.3;
    let x = -800 + r("x") * span;
    let y = groundY + r("y") * 30;
    let rot = 0;
    let phase = t * 6 + i;
    // people holding on stream downwind; with no wind they face either way
    const face = mode === "hold" && Math.abs(wind) > 80 ? (wind > 0 ? 1 : -1) : r("f") < 0.5 ? 1 : -1;
    if (mode === "walk") {
      const v = (60 + r("v") * 50) * face;
      x = -800 + (((r("x") * span + v * t) % span) + span) % span;
      phase = t * (5 + r("v") * 2) + i;
    } else if (mode === "float") {
      // rising slowly, tumbling, from the ground up out of frame, then again
      const rise = (t * (18 + r("v") * 22) + r("y") * 900) % 1300;
      y = groundY - rise;
      x += Math.sin(t * 0.4 + i) * 30;
      rot = t * (r("r") - 0.5) * 40 + r("r") * 360;
    }
    if (mode === "hold") {
      // holding a pole: either streaming out from it like a flag (hands on the pole, body downwind,
      // legs together) or wrapped round it. Wind sets how flat the flag flies; with no wind
      // weightless people drift up from their hands.
      const px = x;
      const w = Math.min(1, Math.hypot(windV.x, windV.y) / 700);
      const dir = Math.abs(wind) > 60 ? Math.sign(wind) : face;
      people.push(<Pole key={`p${i}`} x={px} groundY={groundY} />);
      const hugger = r("act") < 0.4;
      if (hugger) {
        const lean = 14 * w * dir + Math.sin(t * 2.2 + i) * 3;
        const fy = groundY - 40 - r("y") * 120;
        people.push(
          <g key={i} transform={`translate(${px - 14 * dir} ${fy}) rotate(${lean}) scale(${s * dir} ${s})`}>
            <Person seed={i + seed.length * 13} phase={0} mode="hug" t={t} w={w} />
          </g>,
        );
        // the pole in front of the body: the arms and a leg disappear behind it, so it reads as a hug
        people.push(<rect key={`pf${i}`} x={px - 8} y={fy - 170 * s} width={16} height={170 * s} rx={5} fill="#353C48" />);
      } else {
        const hy = groundY - 170 - r("y") * 120;
        // body direction from the hands: downwind (incl. updraft); weightless still air = drifting up
        const ax = windV.x / 700;
        const ay = windV.y / 700;
        const m = Math.min(1, Math.hypot(ax, ay));
        const D = { x: ax + 0.35 * dir * (1 - m), y: ay - (1 - m) };
        const dl = Math.hypot(D.x, D.y) || 1;
        const ux = D.x / dl;
        const uy = D.y / dl;
        const ang = (Math.atan2(-ux, uy) * 180) / Math.PI + Math.sin(t * (2 + w * 4) + i) * (3 + w * 7);
        const len = 170 * s;
        people.push(
          <g key={i} transform={`translate(${px + ux * len} ${hy + uy * len}) rotate(${ang}) scale(${s})`}>
            <Person seed={i + seed.length * 13} phase={0} mode="flag" t={t} w={w} />
          </g>,
        );
      }
      continue;
    }
    people.push(
      <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * face} ${s})`}>
        {mode !== "float" ? <ellipse cx={0} cy={2} rx={34} ry={7} fill="#000000" opacity={0.2} /> : null}
        <Person seed={i + seed.length * 13} phase={phase} mode={mode} t={t} />
      </g>,
    );
  }
  return (
    <Layer depth={depth} blur={0.8}>
      {people}
    </Layer>
  );
};
