import React from "react";
import { rift } from "../brand/tokens";
import { clamp, hash, mix, useUid } from "../engine/math";

export type SparkBurst = {
  /** Timestamp in seconds when the burst ignites. */
  at: number;
  x: number;
  y: number;
  count?: number;
  color?: string;
  secondary?: string;
  radius?: number;
  duration?: number;
  seed?: number;
};

/**
 * Ambient magical atmosphere: rising solar-gold embers, floating violet diamond shards,
 * and glowing arcane dust wisps — 100% deterministic for frame-accurate Remotion rendering.
 */
export const MagicParticles: React.FC<{
  t: number;
  count?: number;
  windX?: number;
  intensity?: number;
  mode?: "embers" | "vortex" | "foreground";
  vortexCenter?: { x: number; y: number };
  seed?: number;
}> = ({
  t,
  count = 46,
  windX = 45,
  intensity = 1,
  mode = "embers",
  vortexCenter = { x: 960, y: 480 },
  seed = 1,
}) => {
  const u = useUid();
  if (intensity <= 0.01) return null;

  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id={`mpGlow${u}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g opacity={clamp(intensity)} filter={`url(#mpGlow${u})`}>
        {Array.from({ length: count }, (_, i) => {
          const s = i + seed * 131;
          const speed = 0.25 + hash(s, 1) * 0.75;
          const phase = hash(s, 2);
          const life = (t * speed * 0.35 + phase) % 1;
          const fade = Math.sin(life * Math.PI);
          const isGold = hash(s, 3) > 0.42;
          const isMint = !isGold && hash(s, 4) > 0.78;
          const col = isGold ? rift.solarGoldLight : isMint ? rift.mintBright : rift.arcaneVioletLight;
          const size = (mode === "foreground" ? 7 : 4) + hash(s, 5) * (mode === "foreground" ? 11 : 7);

          let x = 0;
          let y = 0;
          if (mode === "vortex") {
            const r0 = 760 * (1 - life * 0.85) + 40;
            const ang = hash(s, 6) * Math.PI * 2 + t * (1.2 + speed * 1.4) + life * 2.2;
            x = vortexCenter.x + Math.cos(ang) * r0 * 1.25;
            y = vortexCenter.y + Math.sin(ang) * r0 * 0.78;
          } else {
            const x0 = hash(s, 6) * 2120 - 100;
            const y0 = hash(s, 7) * 1200;
            x = ((x0 + t * windX * (0.6 + speed) + Math.sin(t * 2.2 + i) * 34) % 2120 + 2120) % 2120 - 100;
            y = ((y0 - t * (90 + speed * 150)) % 1200 + 1200) % 1200 - 60;
          }

          const rot = t * (40 + hash(s, 8) * 120) * (i % 2 ? 1 : -1);
          const isShard = hash(s, 9) > 0.55;

          return isShard ? (
            <polygon
              key={i}
              points={`0,${-size * 1.4} ${size * 0.65},0 0,${size * 1.4} ${-size * 0.65},0`}
              fill={col}
              opacity={fade * (mode === "foreground" ? 0.85 : 0.75)}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
            />
          ) : (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={size * 0.45}
              fill={col}
              opacity={fade * 0.85}
            />
          );
        })}
      </g>
    </svg>
  );
};

/**
 * High-energy radial spark & shard bursts triggered on exact combat clash timestamps.
 */
export const ClashSparks: React.FC<{ t: number; bursts: SparkBurst[] }> = ({ t, bursts }) => {
  const u = useUid();
  const active = bursts.filter((b) => t >= b.at && t <= b.at + (b.duration ?? 0.65));
  if (!active.length) return null;

  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id={`spGlow${u}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#spGlow${u})`}>
        {active.map((b, bi) => {
          const dur = b.duration ?? 0.65;
          const p = clamp((t - b.at) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const n = b.count ?? 26;
          const maxR = b.radius ?? 340;
          const col1 = b.color ?? rift.solarGoldLight;
          const col2 = b.secondary ?? rift.arcaneVioletLight;
          const seed = b.seed ?? bi * 41 + 7;

          return (
            <g key={bi} opacity={1 - p * p}>
              {/* Core flash star on initial frames */}
              {p < 0.28 ? (
                <g transform={`translate(${b.x} ${b.y}) scale(${(1 - p / 0.28) * 1.4})`}>
                  <polygon
                    points="0,-95 16,-16 95,0 16,16 0,95 -16,16 -95,0 -16,-16"
                    fill={rift.pureWhite}
                    opacity={0.95}
                  />
                  <circle r={48} fill={col1} opacity={0.55} />
                </g>
              ) : null}

              {/* Expanding energy shockwave ring */}
              <circle
                cx={b.x}
                cy={b.y}
                r={mix(24, maxR * 0.85, eased)}
                fill="none"
                stroke={col1}
                strokeWidth={mix(12, 1.5, p)}
                opacity={(1 - p) * 0.85}
              />

              {/* Flying velocity streaks + crystal shards */}
              {Array.from({ length: n }, (_, i) => {
                const ang = (i / n) * Math.PI * 2 + (hash(seed + i, 1) - 0.5) * 0.45;
                const dist = maxR * (0.4 + hash(seed + i, 2) * 0.85) * eased;
                const len = mix(54, 10, p) * (0.5 + hash(seed + i, 3) * 0.7);
                const x1 = b.x + Math.cos(ang) * dist;
                const y1 = b.y + Math.sin(ang) * dist;
                const x0 = b.x + Math.cos(ang) * Math.max(0, dist - len);
                const y0 = b.y + Math.sin(ang) * Math.max(0, dist - len);
                const c = i % 3 === 0 ? col2 : i % 5 === 0 ? rift.pureWhite : col1;
                return (
                  <line
                    key={i}
                    x1={x0}
                    y1={y0}
                    x2={x1}
                    y2={y1}
                    stroke={c}
                    strokeWidth={mix(6, 1.5, p)}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          );
        })}
      </g>
    </svg>
  );
};
