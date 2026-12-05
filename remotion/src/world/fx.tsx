import React from "react";
import { useUid } from "./uid";
import { Easing, random, useCurrentFrame } from "remotion";
import type { LayerWindow } from "../engine/SceneContext";
import { palette } from "../brand/tokens";

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/**
 * THE trademark: mint rings spreading out whenever a rule changes.
 * flat=true squashes them into floor ellipses (perspective), false = full circles in the air.
 */
export const RippleRing: React.FC<{ x: number; y: number; t: number; scale?: number; flat?: boolean; color?: string; rings?: number }> = ({
  x,
  y,
  t,
  scale = 1,
  flat = true,
  color = palette.mint,
  rings = 3,
}) => {
  if (t < 0 || t > 2.4) return null;
  return (
    <g>
      {Array.from({ length: rings }).map((_, i) => {
        const lt = t - i * 0.22;
        if (lt < 0 || lt > 1.6) return null;
        const p = easeOut(Math.min(1, lt / 1.6));
        const r = (30 + p * 260) * scale;
        const op = (1 - p) * (i === 0 ? 1 : 0.7);
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={r}
            ry={flat ? r * 0.28 : r}
            fill="none"
            stroke={color}
            strokeWidth={(9 - i * 2) * scale * (1 - p * 0.5)}
            opacity={op}
          />
        );
      })}
    </g>
  );
};

/** Rain streaks in screen space. */
export const Rain: React.FC<{ t: number; count?: number; opacity?: number }> = ({ t, count = 120, opacity = 0.35 }) => (
  <g opacity={opacity}>
    {Array.from({ length: count }).map((_, i) => {
      const sx = random(`rx${i}`) * 2100 - 90;
      const speed = 1400 + random(`rs${i}`) * 700;
      const y = ((random(`ry${i}`) * 1200 + t * speed) % 1240) - 120;
      const len = 26 + random(`rl${i}`) * 26;
      return <line key={i} x1={sx} y1={y} x2={sx - len * 0.18} y2={y + len} stroke="#CFE3F2" strokeWidth={2} strokeLinecap="round" />;
    })}
  </g>
);

/** Slow dust motes / bubbles, the "something is in the air" texture of the format.
 * Pass `win` (layerWindow) when it sits inside a parallax Layer, so the motes belong to the world
 * and slide past as the camera moves instead of sticking to the screen like dirt on glass. */
export const Dust: React.FC<{ t: number; count?: number; color?: string; rings?: boolean; win?: LayerWindow }> = ({ t, count = 40, color = "#EDE6D6", rings = false, win }) => {
  const W = win ? win.W : 2000;
  const H = win ? win.H : 1140;
  const L = win ? win.left : -40;
  const T = win ? win.top : -30;
  const md = (a: number, n: number) => ((a % n) + n) % n;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const r = 2 + random(`dr${i}`) * (rings ? 26 : 4);
        const x = L + md(random(`dx${i}`) * 2000 + Math.sin(t * 0.3 + i) * 30 + t * (8 + random(`dv${i}`) * 10) - L, W);
        const y = T + md(random(`dy${i}`) * 1140 - t * (6 + random(`du${i}`) * 14) - T, H);
        const op = 0.15 + random(`do${i}`) * 0.35;
        return rings ? (
          <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={2} opacity={op} />
        ) : (
          <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={op} />
        );
      })}
    </g>
  );
};

export const Stars: React.FC<{ t: number; count?: number; opacity?: number; height?: number }> = ({ t, count = 90, opacity = 1, height = 1080 }) => (
  <g opacity={opacity}>
    {Array.from({ length: count }).map((_, i) => {
      const x = random(`sx${i}`) * 1920;
      const y = random(`sy${i}`) * height;
      const tw = 0.5 + 0.5 * Math.sin(t * (1 + random(`st${i}`) * 2) + i);
      const r = 1 + random(`sr${i}`) * 2.2;
      return <circle key={i} cx={x} cy={y} r={r} fill={palette.cream} opacity={0.3 + tw * 0.6} />;
    })}
  </g>
);

/** Film grain + vignette: the finishing layer on every frame. The grain is re-seeded every frame
 * (living film grain); a frozen noise pattern reads as a dirty pane of glass over the picture. */
export const Finish: React.FC<{ vignette?: number }> = ({ vignette = 0.42 }) => {
  const u = useUid();
  const frame = useCurrentFrame();
  const gid = `grain${frame % 8}${useUid()}`;
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`vig${u}`} cx="50%" cy="50%" r="75%">
          <stop offset="60%" stopColor={palette.ink} stopOpacity={0} />
          <stop offset="100%" stopColor={palette.ink} stopOpacity={vignette} />
        </radialGradient>
        <filter id={gid}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={3 + (frame % 8) * 17} />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0.04" />
          </feComponentTransfer>
        </filter>
      </defs>
      <rect width={1920} height={1080} fill={`url(#vig${u})`} />
      <rect width={1920} height={1080} filter={`url(#${gid})`} />
    </g>
  );
};

/* ------------------------------------------------------------------ ATMOSPHERE (screen space) */

/** soft god rays fanning from a corner (side of the key light) */
export const GodRays: React.FC<{ t: number; side: -1 | 1; color?: string; opacity?: number }> = ({ t, side, color = palette.sun, opacity = 0.1 }) => {
  const u = useUid();
  const ox = side > 0 ? 1700 : 220;
  const oy = -120;
  return (
    <g style={{ mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id={`rayG${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={1} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {Array.from({ length: 7 }).map((_, i) => {
        const base = (side > 0 ? 35 : -35) + (i - 3) * 9 + Math.sin(t * 0.25 + i * 1.7) * 2.5;
        const wdt = 2.2 + random(`ray${i}`) * 3.5;
        const len = 1500;
        const a1 = ((base - wdt) * Math.PI) / 180;
        const a2 = ((base + wdt) * Math.PI) / 180;
        const op = opacity * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.6 + i * 2.1)));
        return (
          <path
            key={i}
            d={`M ${ox} ${oy} L ${ox + Math.sin(a1) * len} ${oy + Math.cos(a1) * len} L ${ox + Math.sin(a2) * len} ${oy + Math.cos(a2) * len} Z`}
            fill={`url(#rayG${u})`}
            opacity={op}
          />
        );
      })}
    </g>
  );
};

/** out-of-focus foreground light discs drifting across the lens */
export const Bokeh: React.FC<{ t: number; count?: number; color?: string }> = ({ t, count = 14, color = palette.creamGlow }) => {
  const u = useUid();
  return (
  <g>
    <defs>
      <radialGradient id={`bokehG${u}`}>
        <stop offset="0%" stopColor={color} stopOpacity={0.5} />
        <stop offset="70%" stopColor={color} stopOpacity={0.25} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    {Array.from({ length: count }).map((_, i) => {
      const r = 30 + random(`bk${i}`) * 80;
      const x = ((random(`bx${i}`) * 2400 + t * (6 + random(`bv${i}`) * 14)) % 2400) - 240;
      const edge = random(`be${i}`) < 0.5 ? random(`by${i}`) * 220 : 860 + random(`by${i}`) * 220;
      const y = edge + Math.sin(t * 0.4 + i) * 20;
      return <circle key={i} cx={x} cy={y} r={r} fill={`url(#bokehG${u})`} opacity={0.25 + random(`bo${i}`) * 0.35} />;
    })}
  </g>
  );
};

/** falling / drifting particles: leaves (zero-g drift upwards), snow, bubbles. `win` as for Dust. */
export const Particles: React.FC<{ t: number; kind: "leaves" | "snow" | "bubbles"; count?: number; up?: boolean; win?: LayerWindow }> = ({ t, kind, count = 34, up = false, win }) => {
  const W = win ? win.W : 2100;
  const H = win ? win.H : 1240;
  const L = win ? win.left : -90;
  const T = win ? win.top : -80;
  const md = (a: number, n: number) => ((a % n) + n) % n;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const speed = 30 + random(`pv${i}`) * 50;
        const dir = up ? -1 : 1;
        const x = L + md(random(`px${i}`) * 2100 + Math.sin(t * 0.7 + i) * 40 + t * 12 - L, W);
        const y = T + md(random(`py${i}`) * 1240 + dir * t * speed - T, H);
        const s = 0.6 + random(`ps${i}`) * 0.9;
        if (kind === "leaves") {
          const col = ["#4F8F3A", "#7BAE48", wardrobeLeaf][i % 3];
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${t * 60 * (i % 2 ? 1 : -1) + i * 40}) scale(${s})`}>
              <path d="M -16 0 Q 0 -14 16 0 Q 0 14 -16 0 Z" fill={col} />
            </g>
          );
        }
        if (kind === "snow") return <circle key={i} cx={x} cy={y} r={3 * s + 1} fill={palette.cream} opacity={0.75} />;
        return <circle key={i} cx={x} cy={y} r={8 * s + 2} fill="none" stroke="#D4ECF8" strokeWidth={2} opacity={0.5} />;
      })}
    </g>
  );
};
const wardrobeLeaf = "#C9B26B";

/** speed lines radiating from the centre (comic "WHOOSH") */
export const SpeedLines: React.FC<{ t: number; opacity?: number }> = ({ t, opacity = 1 }) => (
  <g opacity={opacity}>
    {Array.from({ length: 46 }).map((_, i) => {
      const a = random(`sl${i}`) * Math.PI * 2;
      const flick = Math.floor(t * 20 + i) % 3 === 0 ? 0 : 1;
      const r1 = 380 + random(`sr${i}`) * 200;
      const r2 = 1300;
      const wd = 2 + random(`sw${i}`) * 5;
      return (
        <line
          key={i}
          x1={960 + Math.cos(a) * r1}
          y1={540 + Math.sin(a) * r1}
          x2={960 + Math.cos(a) * r2}
          y2={540 + Math.sin(a) * r2}
          stroke={palette.cream}
          strokeWidth={wd}
          opacity={0.35 * flick}
          strokeLinecap="round"
        />
      );
    })}
  </g>
);

export type Grade = "none" | "warm" | "cool" | "alarm" | "night" | "dream";
const GRADES: Record<Exclude<Grade, "none">, { color: string; blend: string; op: number }> = {
  warm: { color: "#FFB07A", blend: "soft-light", op: 0.28 },
  cool: { color: "#7AA8FF", blend: "soft-light", op: 0.25 },
  alarm: { color: "#D2463A", blend: "soft-light", op: 0.45 },
  night: { color: "#1C2E55", blend: "multiply", op: 0.45 },
  dream: { color: palette.mint, blend: "soft-light", op: 0.3 },
};

/** full-frame colour grade + drifting light leak */
export const ColorGrade: React.FC<{ grade: Grade; t: number; leak?: boolean }> = ({ grade, t, leak = true }) => {
  const u = useUid();
  const g = grade === "none" ? null : GRADES[grade];
  const pulse = grade === "alarm" ? 0.75 + 0.25 * Math.sin(t * 5) : 1;
  return (
    <g pointerEvents="none">
      {g ? <rect width={1920} height={1080} fill={g.color} opacity={g.op * pulse} style={{ mixBlendMode: g.blend as React.CSSProperties["mixBlendMode"] }} /> : null}
      {leak ? (
        <>
          <defs>
            <radialGradient id={`leak${u}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={palette.sun} stopOpacity={0.5} />
              <stop offset="100%" stopColor={palette.sun} stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse
            cx={-120 + Math.sin(t * 0.13) * 160}
            cy={120 + Math.cos(t * 0.11) * 120}
            rx={700}
            ry={520}
            fill={`url(#leak${u})`}
            opacity={0.18 + 0.06 * Math.sin(t * 0.5)}
            style={{ mixBlendMode: "screen" }}
          />
        </>
      ) : null}
    </g>
  );
};
