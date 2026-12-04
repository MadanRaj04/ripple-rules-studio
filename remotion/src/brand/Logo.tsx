import React from "react";
import { Easing } from "remotion";
import { palette as c } from "./tokens";

const out = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Ripple Rules mark: Pip's face at the centre of three mint ripples.
 * `p` 0→1 animates it (drop + ripples). p=1 is the static logo.
 */
export const LogoMark: React.FC<{ size?: number; p?: number; bg?: string | null; t?: number }> = ({ size = 400, p = 1, bg = null, t = 0 }) => {
  const drop = out(clamp(p / 0.35));
  const ringP = (i: number) => out(clamp((p - 0.25 - i * 0.12) / 0.5));
  const breathe = Math.sin(t * 2) * 1.5;
  return (
    <svg viewBox="0 0 400 400" width={size} height={size} style={{ overflow: "visible" }}>
      {bg ? <rect width={400} height={400} rx={0} fill={bg} /> : null}
      {[160, 120, 80].map((r, i) => (
        <circle
          key={r}
          cx={200}
          cy={200}
          r={r * ringP(2 - i) + breathe * (i + 1) * 0.5}
          fill="none"
          stroke={c.mint}
          strokeWidth={10}
          opacity={[0.35, 0.6, 1][i] * ringP(2 - i)}
        />
      ))}
      <g transform={`translate(200 ${200 - (1 - drop) * 220}) scale(${0.6 + drop * 0.4})`} opacity={clamp(p / 0.1)}>
        <circle r={38} fill={c.coralShade} />
        <circle cx={-4} cy={-4} r={36} fill={c.coral} />
        <circle cx={-12} cy={-6} r={6} fill={c.midnight} />
        <circle cx={12} cy={-6} r={6} fill={c.midnight} />
        <path d="M -14 12 Q 0 24 14 12" stroke={c.midnight} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};
