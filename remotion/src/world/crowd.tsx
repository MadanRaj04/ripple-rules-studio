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
const Person: React.FC<{ seed: number; phase: number; mode: CrowdMode; t: number }> = ({ seed, phase, mode, t }) => {
  const skin = SKINS[Math.floor(random(`cs${seed}`) * SKINS.length)];
  const top = TOPS[Math.floor(random(`ct${seed}`) * TOPS.length)];
  const bottom = BOTTOMS[Math.floor(random(`cb${seed}`) * BOTTOMS.length)];
  const tall = 0.85 + random(`ch${seed}`) * 0.3;
  const swing = mode === "walk" ? Math.sin(phase) * 24 : mode === "float" ? Math.sin(t * 1.3 + seed) * 30 + 30 : mode === "hold" ? Math.sin(t * 5 + seed) * 10 : Math.sin(t * 0.8 + seed) * 3;
  const bob = mode === "walk" ? Math.abs(Math.cos(phase)) * 4 : 0;
  const leg = (dir: number) => {
    const a = ((dir * swing) * Math.PI) / 180;
    return `M 0 -64 L ${Math.sin(a) * 64} ${-64 + Math.cos(a) * 64}`;
  };
  const arm = (dir: number) => {
    const base = mode === "float" ? 120 : mode === "hold" ? 170 : 8;
    const a = (((base + dir * swing * (mode === "walk" ? -0.8 : 0.6)) * dir) * Math.PI) / 180;
    return `M 0 -118 L ${Math.sin(a) * 52 * (mode === "walk" ? 1 : dir)} ${-118 + Math.cos(a) * 52}`;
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

export const Crowd: React.FC<{ w: number; groundY: number; depth?: number; seed?: string }> = ({ w, groundY, depth = 0.82, seed = "crowd" }) => {
  const { t, setValues, spec } = useScene();
  const wind = windAt(spec, t).x;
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
    let pole: React.ReactNode = null;
    if (mode === "hold") {
      // clinging to a pole, body streaming out sideways like a flag (hands at the pole)
      const px = x;
      const py = groundY - 150 - r("y") * 70;
      const strength = Math.min(1, 0.55 + Math.abs(wind) / 900);
      rot = -80 * face * strength + Math.sin(t * (2 + Math.abs(wind) / 300) + i) * (4 + Math.abs(wind) / 90);
      x = px + 148 * s * face;
      y = py;
      pole = <rect key={`p${i}`} x={px - 6} y={groundY - 330} width={12} height={334} rx={4} fill="#3D4552" />;
    }
    if (pole) people.push(pole);
    people.push(
      <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * face} ${s})`}>
        {mode !== "float" && mode !== "hold" ? <ellipse cx={0} cy={2} rx={34} ry={7} fill="#000000" opacity={0.2} /> : null}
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
