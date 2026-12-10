import React from "react";
import { AbsoluteFill } from "remotion";
import { rift } from "../brand/tokens";
import { clamp, hash, mix, useUid } from "../engine/math";

/**
 * Radial anime-style action speedlines (centered on focal combat target).
 */
export const SpeedLines: React.FC<{
  t: number;
  intensity: number;
  cx?: number;
  cy?: number;
  color?: string;
}> = ({ t, intensity, cx = 960, cy = 540, color = rift.solarGoldLight }) => {
  if (intensity <= 0.02) return null;
  const fi = Math.floor(t * 24);
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <g opacity={clamp(intensity) * 0.82}>
        {Array.from({ length: 58 }, (_, i) => {
          const ang = (i / 58) * Math.PI * 2 + (hash(fi + i, 5) - 0.5) * 0.04;
          const inner = 340 + hash(fi * 3 + i, 2) * 260;
          const outer = 1350;
          const w = 1.5 + hash(i, 7) * 5.5;
          const x1 = cx + Math.cos(ang) * inner;
          const y1 = cy + Math.sin(ang) * inner;
          const x2 = cx + Math.cos(ang) * outer;
          const y2 = cy + Math.sin(ang) * outer;
          const stroke = i % 4 === 0 ? rift.arcaneVioletLight : i % 7 === 0 ? rift.pureWhite : color;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={w} strokeLinecap="round" />;
        })}
      </g>
    </svg>
  );
};

/**
 * True Anime Sakuga Impact Frame + Flash + Shockwave Ring.
 * For 2–3 frames on a lethal strike, drops the scene into razor-sharp high-contrast
 * obsidian/gold/white impact graphics with radial ink slashes and shockwaves.
 */
export const ImpactOverlay: React.FC<{
  t: number;
  /** Exact timestamp of the strike impact. */
  at: number;
  cx?: number;
  cy?: number;
  /** 2-frame inverted sakuga burst duration (default 0.08s = ~2.4 frames at 30fps). */
  impactFramesDur?: number;
  color?: string;
}> = ({ t, at, cx = 960, cy = 500, impactFramesDur = 0.085, color = rift.solarGold }) => {
  const u = useUid();
  const lt = t - at;
  if (lt < 0 || lt > 0.7) return null;

  const isImpactFrame = lt < impactFramesDur;
  const flashOp = lt >= impactFramesDur ? clamp(1 - (lt - impactFramesDur) / 0.22) : 0;
  const waveP = clamp(lt / 0.55);
  const waveE = 1 - Math.pow(1 - waveP, 3);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {isImpactFrame ? (
        <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
          {/* Frame 1: stark obsidian void with blazing gold/white radial slash rays; Frame 2: inverted pure gold/white */}
          <rect width={1920} height={1080} fill={lt < impactFramesDur * 0.55 ? "#080614" : rift.solarGoldLight} />
          {Array.from({ length: 42 }, (_, i) => {
            const ang = (i / 42) * Math.PI * 2 + (hash(i, 19) - 0.5) * 0.09;
            const spread = 0.02 + hash(i, 21) * 0.045;
            const rIn = 80 + hash(i, 23) * 140;
            const rOut = 1500;
            const x0 = cx + Math.cos(ang) * rIn;
            const y0 = cy + Math.sin(ang) * rIn;
            const x1 = cx + Math.cos(ang - spread) * rOut;
            const y1 = cy + Math.sin(ang - spread) * rOut;
            const x2 = cx + Math.cos(ang + spread) * rOut;
            const y2 = cy + Math.sin(ang + spread) * rOut;
            const fill =
              lt < impactFramesDur * 0.55
                ? i % 3 === 0
                  ? rift.pureWhite
                  : i % 2 === 0
                    ? rift.solarGold
                    : rift.arcaneVioletLight
                : "#0B081B";
            return <polygon key={i} points={`${x0},${y0} ${x1},${y1} ${x2},${y2}`} fill={fill} />;
          })}
          {/* Diagonal colossal blade slash tear across the entire screen */}
          <polygon
            points={`${cx - 1100},${cy + 420} ${cx + 1100},${cy - 460} ${cx + 1100},${cy - 390} ${cx - 1100},${cy + 490}`}
            fill={lt < impactFramesDur * 0.55 ? rift.pureWhite : "#080614"}
          />
          <circle cx={cx} cy={cy} r={140} fill={lt < impactFramesDur * 0.55 ? rift.pureWhite : "#080614"} />
        </svg>
      ) : null}

      {/* Post-impact bloom flash */}
      {flashOp > 0.01 ? (
        <AbsoluteFill style={{ background: color, opacity: flashOp * 0.65, mixBlendMode: "screen" }} />
      ) : null}

      {/* Expanding dual crystalline shockwaves */}
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={`imGlow${u}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter={`url(#imGlow${u})`} opacity={1 - waveP}>
          <circle cx={cx} cy={cy} r={mix(60, 1280, waveE)} fill="none" stroke={rift.solarGoldLight} strokeWidth={mix(22, 2, waveP)} />
          <circle cx={cx} cy={cy} r={mix(30, 980, waveE)} fill="none" stroke={rift.arcaneVioletLight} strokeWidth={mix(14, 1.5, waveP)} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
