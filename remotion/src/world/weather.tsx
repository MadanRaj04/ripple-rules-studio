import React from "react";
import { random } from "remotion";
import { Layer, layerTransform, useScene } from "../engine/SceneContext";
import type { BurstKind, WeatherKind, WeatherSpec } from "../engine/types";

/**
 * WEATHER & PARTICLES — rendered in three depth passes so the air itself has volume:
 *   back  (depth 0.55, small, soft)   — behind the actors
 *   mid   (depth 1, crisp)            — around the actors
 *   front (depth 1.7, big, very soft) — a few out-of-focus particles right on the lens
 * Particles are anchored in world space and wrap around the visible window, so they parallax
 * correctly when the camera moves. Everything is a pure function of time.
 */

export type Pass = "back" | "mid" | "front";
const PASS = {
  back: { depth: 0.55, blur: 1.2, size: 0.6, count: 0.9, speed: 0.7, opacity: 0.55 },
  mid: { depth: 1, blur: 0, size: 1, count: 0.7, speed: 1, opacity: 0.85 },
  front: { depth: 1.7, blur: 7, size: 2.6, count: 0.12, speed: 1.5, opacity: 0.7 },
} as const;

const BASE_COUNT: Record<WeatherKind, number> = { clear: 0, rain: 170, storm: 420, snow: 110, wind: 60, fog: 7, dust: 70, zeroG: 46 };

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** visible window of a layer in its own coordinates */
const useWindow = (depth: number) => {
  const { cam, setW, setH } = useScene();
  const ox = setW / 2 + (cam.x - setW / 2) * depth;
  const oy = setH / 2 + (cam.y - setH / 2) * depth;
  const z = 1 + (cam.zoom - 1) * depth;
  const W = 1920 / z + 400;
  const H = 1080 / z + 400;
  return { left: ox - W / 2, top: oy - H / 2, W, H };
};

const Field: React.FC<{ kind: WeatherKind; pass: Pass; intensity: number; wind: number }> = ({ kind, pass, intensity, wind }) => {
  const { t, setValues } = useScene();
  const P = PASS[pass];
  const win = useWindow(P.depth);
  const n = Math.round(BASE_COUNT[kind] * P.count * intensity);
  const tod = String(setValues.tod ?? "day");
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const k = `${kind}${pass}${i}`;
    const r1 = random(`${k}a`);
    const r2 = random(`${k}b`);
    const r3 = random(`${k}c`);
    const sz = P.size * (0.7 + r3 * 0.6);
    if (kind === "rain" || kind === "storm") {
      const vy = (1500 + r2 * 600) * P.speed;
      const vx = wind * 520 * P.speed;
      const x = win.left + mod(r1 * win.W + vx * t, win.W);
      const y = win.top + mod(r2 * win.H + vy * t, win.H);
      const len = (30 + r3 * 26) * sz * (kind === "storm" ? 1.6 : 1);
      const dx = (vx / vy) * len;
      items.push(<line key={i} x1={x} y1={y} x2={x - dx} y2={y - len} stroke="#E4EEF6" strokeWidth={(kind === "storm" ? 2.6 : 2) * sz} strokeLinecap="round" opacity={0.55 + r3 * 0.4} />);
    } else if (kind === "snow") {
      const vy = (60 + r2 * 60) * P.speed;
      const sway = Math.sin(t * (0.8 + r3) + i) * 30 * sz;
      const x = win.left + mod(r1 * win.W + wind * 120 * t + sway, win.W);
      const y = win.top + mod(r2 * win.H + vy * t, win.H);
      items.push(<circle key={i} cx={x} cy={y} r={4 * sz} fill="#FFFFFF" opacity={0.85} />);
    } else if (kind === "wind") {
      const vx = (700 + r2 * 500) * Math.sign(wind || 1) * P.speed;
      const x = win.left + mod(r1 * win.W + vx * t, win.W + 600) - 300;
      const y = win.top + r2 * win.H + Math.sin(t * 2 + i) * 14;
      if (i % 3 === 0) {
        // tumbling leaf
        const col = ["#5E8F3A", "#C9A24A", "#B5622E"][i % 3 === 0 ? (i / 3) % 3 : 0];
        items.push(
          <g key={i} transform={`translate(${x} ${y}) rotate(${t * 400 * (r3 - 0.5) + i * 50}) scale(${sz})`}>
            <path d="M -12 0 Q 0 -10 12 0 Q 0 10 -12 0 Z" fill={col} />
          </g>,
        );
      } else {
        const len = (120 + r3 * 220) * sz;
        items.push(<path key={i} d={`M ${x} ${y} q ${len / 2} ${-8 * sz} ${len} 0`} stroke="#FFFFFF" strokeWidth={2.2 * sz} fill="none" strokeLinecap="round" opacity={0.28} />);
      }
    } else if (kind === "fog") {
      const x = win.left + mod(r1 * win.W + (wind * 40 + 12) * t, win.W + 1200) - 600;
      const y = win.top + win.H * (0.35 + r2 * 0.55);
      items.push(<ellipse key={i} cx={x} cy={y} rx={520 * sz} ry={120 * sz} fill={tod === "night" ? "#6B7590" : "#EEF1F4"} opacity={0.16} />);
    } else if (kind === "dust") {
      const x = win.left + mod(r1 * win.W + Math.sin(t * 0.3 + i) * 40 + t * (10 + wind * 30), win.W);
      const y = win.top + mod(r2 * win.H - t * (8 + r3 * 14), win.H);
      const glint = 0.4 + 0.6 * Math.max(0, Math.sin(t * (1.5 + r3 * 2) + i * 3));
      items.push(<circle key={i} cx={x} cy={y} r={2.6 * sz} fill="#FFF1D0" opacity={0.25 + glint * 0.45} />);
    } else if (kind === "zeroG") {
      // weightless debris: papers, leaves, droplets, pebbles rising slowly and tumbling
      const x = win.left + mod(r1 * win.W + wind * 50 * t + Math.sin(t * 0.4 + i) * 40, win.W);
      const y = win.top + mod(r2 * win.H - t * (16 + r3 * 26) * P.speed, win.H);
      const rot = t * (r3 - 0.5) * 90 + i * 37;
      // close to the lens: a paper or a leaf sailing past. (Blurred droplets there read as rain on a
      // window pane between the viewer and the world.)
      const type = pass === "front" ? (i % 2 ? 1 : 0) : i % 5;
      const node =
        type === 0 ? (
          <rect x={-14} y={-10} width={28} height={20} rx={2} fill="#F4F1EA" />
        ) : type === 1 ? (
          <path d="M -12 0 Q 0 -10 12 0 Q 0 10 -12 0 Z" fill={["#5E8F3A", "#C9A24A"][i % 2]} />
        ) : type === 2 ? (
          <circle r={6} fill="#9FD1F0" opacity={0.85} />
        ) : type === 3 ? (
          <rect x={-6} y={-6} width={12} height={12} rx={2} fill="#8A7F72" />
        ) : (
          <circle r={4} fill="#C7BEB2" />
        );
      items.push(
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${sz})`}>
          {node}
        </g>,
      );
    }
  }
  return <g opacity={P.opacity}>{items}</g>;
};

/** ground splashes for rain (on the actor plane, along the floor) */
const Splashes: React.FC<{ intensity: number; floorY: number }> = ({ intensity, floorY }) => {
  const { t } = useScene();
  const win = useWindow(1);
  const n = Math.round(40 * intensity);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const period = 0.5 + random(`spP${i}`) * 0.5;
        const cyc = Math.floor((t + random(`spO${i}`) * period) / period);
        const life = ((t + random(`spO${i}`) * period) % period) / period;
        const x = win.left + random(`spX${i}-${cyc}`) * win.W;
        const y = floorY + random(`spY${i}-${cyc}`) * 120;
        const r = 4 + life * 18;
        return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.3} fill="none" stroke="#DDEAF3" strokeWidth={2} opacity={0.55 * (1 - life)} />;
      })}
    </g>
  );
};

/** periodic lightning in storms (plus any `lightning` hooks) */
export const lightningAt = (t: number, auto: boolean, hooks: number[]) => {
  let k = 0;
  const strike = (a: number) => {
    const d = t - a;
    if (d < 0 || d > 0.6) return 0;
    // double flicker
    return Math.max(0, 1 - d / 0.12) + (d > 0.16 ? Math.max(0, 0.7 - (d - 0.16) / 0.35) : 0);
  };
  for (const h of hooks) k = Math.max(k, strike(h));
  if (auto) {
    const n = Math.floor(t / 6.5);
    for (let i = n - 1; i <= n; i++) k = Math.max(k, strike(i * 6.5 + 2 + random(`ltn${i}`) * 3));
  }
  return Math.min(1, k);
};

const Bolt: React.FC<{ x: number; seed: number; k: number }> = ({ x, seed, k }) => {
  let d = `M ${x} -100`;
  let px = x;
  for (let i = 1; i <= 9; i++) {
    px += (random(`bolt${seed}${i}`) - 0.5) * 120;
    d += ` L ${px} ${-100 + i * 80}`;
  }
  return (
    <g opacity={k}>
      <path d={d} stroke="#E8F0FF" strokeWidth={14} fill="none" opacity={0.35} strokeLinejoin="round" />
      <path d={d} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinejoin="round" />
    </g>
  );
};

/** the weather pass. Mount "back" after the set background, "mid" + "front" after the actors. */
export const Weather: React.FC<{ spec?: WeatherSpec; pass: Pass; lightningHooks?: number[]; floorY?: number }> = ({ spec, pass, lightningHooks = [], floorY = 900 }) => {
  const { t, cam, setW, setH } = useScene();
  const kind = spec?.kind ?? "clear";
  const intensity = spec?.intensity ?? 0.6;
  const wind = spec?.wind ?? (kind === "wind" ? 0.8 : kind === "storm" ? 0.45 : 0.25);
  const P = PASS[pass];
  const storm = kind === "storm";
  const flash = lightningAt(t, storm, lightningHooks);
  const nodes: React.ReactNode[] = [];
  if (pass === "back") {
    if (storm || kind === "rain") nodes.push(<rect key="dim" x={-4000} y={-4000} width={12000} height={12000} fill="#1E2838" opacity={storm ? 0.32 : 0.14} />);
    if (flash > 0) {
      const n = Math.floor(t / 6.5);
      nodes.push(
        <g key="bolt" transform={layerTransform(cam, setW, setH, 0.2)}>
          <Bolt x={setW / 2 + (random(`bx${n}`) - 0.5) * 1400} seed={n} k={flash} />
        </g>,
      );
    }
  }
  return (
    <>
      {nodes}
      {kind !== "clear" ? (
        <Layer depth={P.depth} blur={pass === "front" && kind === "zeroG" ? 3.5 : P.blur}>
          <Field kind={kind} pass={pass} intensity={intensity} wind={wind} />
          {pass === "mid" && (kind === "rain" || storm) ? <Splashes intensity={intensity} floorY={floorY} /> : null}
        </Layer>
      ) : null}
      {pass === "front" && flash > 0 ? <rect width={1920} height={1080} fill="#EAF2FF" opacity={flash * 0.55} /> : null}
      {pass === "front" && (kind === "rain" || storm || kind === "fog") ? (
        // wet/foggy air: a soft veil that lowers contrast in the distance
        <rect width={1920} height={1080} fill={kind === "fog" ? "#E6EAEE" : "#9AAABB"} opacity={kind === "fog" ? 0.12 * intensity : 0.06} />
      ) : null}
    </>
  );
};

/* ------------------------------------------------------------------ bursts */

const BURST_COLORS: Record<BurstKind, string[]> = {
  sparks: ["#FFE08A", "#FFB347", "#FFFFFF"],
  debris: ["#8A7F72", "#B8AA98", "#5E554B"],
  confetti: ["#FF5A4E", "#4FD6B0", "#FFD25A", "#6B8BFF", "#FFFFFF"],
  dust: ["#D9CFC1", "#C2B6A6"],
  splash: ["#BFE3F7", "#E6F4FC", "#7FC4EA"],
  glass: ["#DDF2FF", "#FFFFFF", "#A9D8F0"],
};

/** a one-shot particle burst in world space (t = seconds since the burst) */
export const Burst: React.FC<{ x: number; y: number; t: number; kind?: BurstKind; count?: number; scale?: number; seed?: number }> = ({
  x,
  y,
  t,
  kind = "sparks",
  count = 26,
  scale = 1,
  seed = 0,
}) => {
  if (t < 0 || t > 2.2) return null;
  const cols = BURST_COLORS[kind];
  const grav = kind === "dust" ? -40 : kind === "confetti" ? 260 : 600;
  return (
    <g>
      {kind === "dust" || kind === "splash" ? (
        <ellipse cx={x} cy={y} rx={(40 + t * 220) * scale} ry={(14 + t * 60) * scale} fill={cols[0]} opacity={Math.max(0, 0.45 - t * 0.4)} />
      ) : null}
      {Array.from({ length: count }).map((_, i) => {
        const a = (random(`ba${seed}${i}`) - 0.5) * Math.PI * (kind === "splash" ? 0.9 : 2) - Math.PI / 2 * (kind === "splash" ? 1 : 0);
        const sp = (220 + random(`bs${seed}${i}`) * 620) * scale * (kind === "dust" ? 0.35 : 1);
        const drag = Math.exp(-t * (kind === "confetti" ? 1.6 : 2.4));
        const px = x + Math.cos(a) * sp * (1 - drag) / 2.4;
        const py = y + Math.sin(a) * sp * (1 - drag) / 2.4 + 0.5 * grav * t * t * 0.4;
        const life = 1 - t / (kind === "confetti" ? 2.2 : 1.3);
        if (life <= 0) return null;
        const col = cols[i % cols.length];
        const s = (0.6 + random(`bz${seed}${i}`) * 0.8) * scale;
        const rot = t * 600 * (random(`br${seed}${i}`) - 0.5);
        if (kind === "sparks")
          return <line key={i} x1={px} y1={py} x2={px - Math.cos(a) * 18 * s * life} y2={py - Math.sin(a) * 18 * s * life} stroke={col} strokeWidth={4 * s} strokeLinecap="round" opacity={life} />;
        if (kind === "confetti")
          return <rect key={i} x={px - 6 * s} y={py - 3 * s} width={12 * s} height={6 * s} fill={col} transform={`rotate(${rot} ${px} ${py})`} opacity={Math.min(1, life * 2)} />;
        if (kind === "glass")
          return <path key={i} d={`M ${px} ${py} l ${8 * s} ${-4 * s} l ${-3 * s} ${10 * s} Z`} fill={col} transform={`rotate(${rot} ${px} ${py})`} opacity={life} />;
        return <circle key={i} cx={px} cy={py} r={(kind === "dust" ? 14 : 6) * s * (kind === "dust" ? 1 + t : 1)} fill={col} opacity={life * (kind === "dust" ? 0.5 : 0.9)} />;
      })}
    </g>
  );
};
