import React from "react";
import { useUid } from "./uid";
import { random } from "remotion";
import { Layer, useScene } from "../engine/SceneContext";
import { gravityAt } from "../engine/physics";
import type { TimeOfDay } from "../engine/types";

/**
 * AMBIENT LIFE — the things that make a set feel inhabited: flocks of birds crossing the sky,
 * a plane drawing a contrail, steam from rooftop vents, blurred foreground framing.
 * Everything is periodic and seeded, so it is a pure function of time (any frame renders alone),
 * and it lives on its own depth layer, so it parallaxes with the camera.
 *
 * Turn things off per scene with setProps: { birds: false, plane: false, steam: false, fg: false }.
 */

/* ------------------------------------------------------------------ birds */

/** one bird: a soft "M" whose wings beat; size ≈ 1 → 30 px wingspan */
const Bird: React.FC<{ x: number; y: number; s: number; phase: number; color: string; dir: 1 | -1; rot?: number }> = ({ x, y, s, phase, color, dir, rot = 0 }) => {
  const flap = Math.sin(phase); // -1..1
  const tip = -10 * flap; // wing tip height
  const mid = 3 + 2 * flap; // wing elbow
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * dir} ${s})`}>
      <path
        d={`M -15 ${tip} Q -8 ${mid - 4} 0 2 Q 8 ${mid - 4} 15 ${tip}`}
        stroke={color}
        strokeWidth={3.2}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={1.5} cy={2} r={2.4} fill={color} />
    </g>
  );
};

/**
 * Flocks crossing the sky. A new flock starts every `every` seconds (seeded), flies in a loose V,
 * each bird bobbing and flapping on its own phase, with glides between bursts of flapping.
 */
export const Birds: React.FC<{ w: number; yTop?: number; yBand?: number; every?: number; seed?: string; color?: string; scale?: number; weightless?: number }> = ({
  w,
  yTop = 90,
  yBand = 320,
  every = 7,
  seed = "b",
  color = "#2E3440",
  scale = 1,
  weightless = 0,
}) => {
  const { t } = useScene();
  const zw = Math.max(0, Math.min(1, weightless));
  const out: React.ReactNode[] = [];
  const now = Math.floor(t / every);
  // flocks that started recently are still crossing; offset so one is already mid-sky at t=0
  for (let k = now - 3; k <= now; k++) {
    const key = `${seed}${k}`;
    const start = k * every - every * 1.2 + random(`${key}st`) * every * 0.6;
    const life = t - start;
    if (life < 0) continue;
    const dir: 1 | -1 = random(`${key}d`) < 0.5 ? 1 : -1;
    const speed = (70 + random(`${key}v`) * 60) * scale;
    const span = w + 1200;
    const head = life * speed;
    if (head > span + 600) continue;
    const baseY = yTop + random(`${key}y`) * yBand;
    const climb = (random(`${key}c`) - 0.5) * 0.12; // slight climb or descent
    const n = 3 + Math.floor(random(`${key}n`) * 6);
    for (let i = 0; i < n; i++) {
      const row = Math.ceil(i / 2);
      const side = i % 2 ? 1 : -1;
      const back = row * (26 + random(`${key}b${i}`) * 14) * scale;
      const off = i === 0 ? 0 : side * row * (14 + random(`${key}o${i}`) * 10) * scale;
      const px = head - back;
      const x = dir > 0 ? -600 + px : w + 600 - px;
      const y = baseY + off + px * climb + Math.sin(t * 1.3 + i * 1.9) * 5 * scale;
      // burst-flap then glide
      const cycle = (t * 0.45 + random(`${key}g${i}`)) % 1;
      const phase = cycle < 0.55 ? t * (13 + i * 0.7) + i : Math.PI * 0.35;
      const s = (0.55 + random(`${key}s${i}`) * 0.25) * scale;
      const rot = 0;
      out.push(<Bird key={`${k}-${i}`} x={x} y={y} s={s} phase={phase} color={color} dir={dir} rot={rot} />);
    }
  }
  // without gravity a bird has no "down" to fly against: lift pushes it wherever its body points.
  // Flocks break up; stranded birds hang in the sky tumbling slowly, flapping in panic, getting nowhere.
  const stranded: React.ReactNode[] = [];
  if (zw > 0) {
    const n = Math.max(2, Math.round((w / 1920) * 4));
    for (let i = 0; i < n; i++) {
      const key = `${seed}z${i}`;
      const x = random(`${key}x`) * w + t * (random(`${key}vx`) - 0.5) * 30 * scale;
      const y = yTop + random(`${key}y`) * yBand - t * (4 + random(`${key}vy`) * 8) * scale + Math.sin(t * 0.8 + i * 2) * 10 * scale;
      const spin = (random(`${key}sp`) < 0.5 ? -1 : 1) * (40 + random(`${key}sv`) * 90);
      const rot = random(`${key}r`) * 360 + t * spin + Math.sin(t * 2.1 + i) * 20;
      // frantic bursts with short stalls
      const burst = (t * 0.7 + random(`${key}b`)) % 1 < 0.7;
      const phase = burst ? t * (19 + i) + i : Math.PI * 0.6;
      const sz = (0.6 + random(`${key}s`) * 0.3) * scale;
      const dir: 1 | -1 = random(`${key}d`) < 0.5 ? 1 : -1;
      stranded.push(<Bird key={key} x={x} y={y} s={sz} phase={phase} color={color} dir={dir} rot={rot} />);
    }
  }
  return (
    <g>
      {zw < 1 ? <g opacity={1 - zw}>{out}</g> : null}
      {zw > 0 ? <g opacity={zw}>{stranded}</g> : null}
    </g>
  );
};

/* ------------------------------------------------------------------ plane + contrail */

export const Plane: React.FC<{ w: number; y?: number; every?: number; tod?: TimeOfDay; seed?: string }> = ({ w, y = 150, every = 26, tod = "day", seed = "pl" }) => {
  const { t } = useScene();
  const u = useUid();
  const k = Math.floor((t + every * 0.6) / every);
  const start = k * every - every * 0.6 + random(`${seed}${k}`) * 4;
  const life = t - start;
  const speed = 110;
  const dir = random(`${seed}d${k}`) < 0.5 ? 1 : -1;
  const px = life * speed;
  if (life < 0 || px > w + 1600) return null;
  const x = dir > 0 ? -300 + px : w + 300 - px;
  const yy = y + random(`${seed}y${k}`) * 120 - px * 0.03;
  const trail = Math.min(px, 900);
  const night = tod === "night";
  const blink = Math.floor(t * 1.6) % 2 === 0;
  return (
    <g>
      <defs>
        <linearGradient id={`trail${seed}${u}`} x1={dir > 0 ? "1" : "0"} y1="0" x2={dir > 0 ? "0" : "1"} y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={night ? 0.15 : 0.75} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path
        d={`M ${x} ${yy} L ${x - dir * trail} ${yy + trail * 0.03}`}
        stroke={`url(#trail${seed}${u})`}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <g transform={`translate(${x} ${yy}) scale(${dir} 1)`}>
        <path d="M -16 0 L 14 -1 Q 18 0 14 2 L -16 2 Z" fill={night ? "#1C2230" : "#E9EEF3"} />
        <path d="M -2 0 L -10 -8 L -6 -8 L 4 0 Z" fill={night ? "#1C2230" : "#C9D2DC"} />
        <path d="M -14 0 L -18 -6 L -15 -6 L -11 0 Z" fill={night ? "#1C2230" : "#C9D2DC"} />
        {night && blink ? <circle cx={-2} cy={-6} r={2.4} fill="#FF5A4E" /> : null}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ steam */

/** soft puffs rising from a vent; drift with the wind */
export const Steam: React.FC<{ x: number; y: number; scale?: number; seed?: number; wind?: number; color?: string }> = ({ x, y, scale = 1, seed = 0, wind = 0.4, color = "#F4F1EA" }) => {
  const { t } = useScene();
  return (
    <g>
      {Array.from({ length: 6 }).map((_, i) => {
        const life = ((t * 0.32 + i / 6 + random(`stm${seed}`)) % 1);
        const r = (10 + life * 34) * scale;
        const px = x + (wind * life * 90 + Math.sin(t * 1.2 + i * 2) * 6) * scale;
        const py = y - life * 140 * scale;
        return <circle key={i} cx={px} cy={py} r={r} fill={color} opacity={0.32 * (1 - life) * Math.min(1, life * 6)} />;
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ sky life wrapper */

/** birds at two depths + an occasional plane. Put it right after the sky in an outdoor set. */
export const SkyLife: React.FC<{ w: number; tod: TimeOfDay; seed: string; yTop?: number }> = ({ w, tod, seed, yTop = 80 }) => {
  const { setValues, spec, scene, t } = useScene();
  const birds = setValues.birds !== false && tod !== "night";
  const weightless = 1 - gravityAt(spec, scene, t);
  const plane = setValues.plane !== false;
  const birdCol = tod === "dusk" || tod === "dawn" ? "#3A2E36" : "#2E3440";
  return (
    <>
      {plane ? (
        <Layer depth={0.1}>
          <Plane w={w} y={yTop + 20} tod={tod} seed={`${seed}p`} />
        </Layer>
      ) : null}
      {birds ? (
        <>
          <Layer depth={0.3} opacity={0.6}>
            <Birds w={w} yTop={yTop + 40} yBand={220} every={9} seed={`${seed}far`} color={birdCol} scale={0.6} weightless={weightless} />
          </Layer>
          <Layer depth={0.55} opacity={0.9}>
            <Birds w={w} yTop={yTop} yBand={260} every={11} seed={`${seed}near`} color={birdCol} scale={1.05} weightless={weightless} />
          </Layer>
        </>
      ) : null}
    </>
  );
};

/* ------------------------------------------------------------------ foreground framing */

/**
 * Blurred, dark shapes very close to the lens, peeking in from the bottom of frame.
 * They slide past fast when the camera pans (depth 1.5), which sells the depth more than anything.
 */
export const Foreground: React.FC<{ kind: "bushes" | "grass" | "plant" | "rail"; w: number; color: string; every?: number; seed?: string; xs?: number[] }> = ({
  kind,
  w,
  color,
  every = 1500,
  seed = "fg",
  xs,
}) => {
  const { setValues, t } = useScene();
  if (setValues.fg === false) return null;
  const items: React.ReactNode[] = [];
  const spots = xs ?? Array.from({ length: Math.ceil((w + 1200) / every) }, (_, i) => -600 + i * every + random(`${seed}${i}`) * every * 0.4);
  spots.forEach((xx, i) => {
    const s = 0.8 + random(`${seed}s${i}`) * 0.5;
    const sway = Math.sin(t * 0.9 + i) * 3;
    if (kind === "bushes")
      items.push(
        <g key={i} transform={`translate(${xx} 1150) scale(${s})`}>
          <circle cx={-90} cy={-40} r={110} fill={color} />
          <circle cx={40} cy={-80} r={130} fill={color} />
          <circle cx={170} cy={-30} r={100} fill={color} />
        </g>,
      );
    if (kind === "grass")
      items.push(
        <g key={i} transform={`translate(${xx} 1110) scale(${s})`}>
          {Array.from({ length: 9 }).map((_, k) => (
            <path key={k} d={`M ${k * 22 - 90} 40 q ${6 + sway} -80 ${18 + sway * 2} -${130 + (k % 3) * 40}`} stroke={color} strokeWidth={16} fill="none" strokeLinecap="round" />
          ))}
        </g>,
      );
    if (kind === "plant")
      items.push(
        <g key={i} transform={`translate(${xx} 1120) scale(${s}) rotate(${sway})`}>
          {[-60, -30, 0, 30, 60].map((a, k) => (
            <ellipse key={k} cx={0} cy={-120} rx={34} ry={130} fill={color} transform={`rotate(${a} 0 0)`} />
          ))}
        </g>,
      );
    if (kind === "rail")
      items.push(
        <g key={i}>
          <rect x={xx} y={760} width={34} height={500} fill={color} />
        </g>,
      );
  });
  return (
    <Layer depth={1.5} blur={9}>
      {items}
    </Layer>
  );
};
