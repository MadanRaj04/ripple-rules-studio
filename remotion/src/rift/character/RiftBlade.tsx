import React from "react";
import { rift } from "../brand/tokens";
import { clamp, mix, useUid, type Vec2 } from "../engine/math";

/**
 * Flint's Crystalline Rift Blade — faithfully matched to brand/assets/flint-character-sheet.jpg.
 * Hilt origin at (0, 0), blade pointing along -Y.
 */
export const RiftBlade: React.FC<{
  x: number;
  y: number;
  angle: number;
  scale?: number;
  t: number;
  glow?: number;
  phase?: number;
}> = ({ x, y, angle, scale = 1, t, glow = 0.7, phase = 0 }) => {
  const u = useUid();
  const pulse = 0.88 + Math.sin(t * 11) * 0.12;
  const p = clamp(phase);

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale})`}>
      <defs>
        <linearGradient id={`rbCore${u}`} x1="0%" y1="100%" x2="10%" y2="0%">
          <stop offset="0%" stopColor={p > 0.2 ? rift.mint : "#6D28D9"} />
          <stop offset="34%" stopColor={p > 0.2 ? rift.mintBright : "#C084FC"} />
          <stop offset="68%" stopColor="#FF9E44" />
          <stop offset="92%" stopColor={rift.solarGoldLight} />
          <stop offset="100%" stopColor={rift.pureWhite} />
        </linearGradient>
        <linearGradient id={`rbLeft${u}`} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={p > 0.2 ? "#1FA88A" : "#4C1D95"} />
          <stop offset="55%" stopColor={p > 0.2 ? rift.mintBright : "#A855F7"} />
          <stop offset="100%" stopColor={rift.solarGold} />
        </linearGradient>
        <linearGradient id={`rbEdge${u}`} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={p > 0.2 ? rift.mintBright : rift.solarGold} />
          <stop offset="55%" stopColor={rift.solarGoldLight} />
          <stop offset="100%" stopColor={rift.pureWhite} />
        </linearGradient>
        <filter id={`rbBloom${u}`} x="-90%" y="-40%" width="280%" height="180%">
          <feGaussianBlur stdDeviation={8 + glow * 8 + p * 6} result="b1" />
          <feGaussianBlur stdDeviation="2.5" result="b2" />
          <feMerge>
            <feMergeNode in="b1" />
            <feMergeNode in="b2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer radiant energy halo */}
      <g filter={`url(#rbBloom${u})`} opacity={(0.55 + glow * 0.4) * pulse}>
        <polygon points="0,-226 27,-164 21,-38 -21,-38 -27,-164" fill={p > 0.2 ? rift.mintBright : rift.solarGold} opacity={0.42 + glow * 0.28} />
      </g>

      {/* Wrapped obsidian hilt + faceted pommel */}
      <rect x={-6.5} y={-24} width={13} height={54} rx={4} fill="#363254" stroke={rift.ink} strokeWidth={3.8} />
      {[-12, -2, 8, 18].map((hy, i) => (
        <line key={i} x1={-5.5} y1={hy} x2={5.5} y2={hy + 3.5} stroke="#6E6796" strokeWidth={2.5} />
      ))}
      <polygon points="0,38 11,26 0,16 -11,26" fill="#5D5782" stroke={rift.ink} strokeWidth={3.6} />

      {/* Sculpted curved dark-steel crossguard + glowing gold diamond gem */}
      <path
        d="M -38,-22 Q -22,-38 0,-38 Q 22,-38 38,-22 L 26,-14 Q 14,-23 0,-23 Q -14,-23 -26,-14 Z"
        fill="#4E4870"
        stroke={rift.ink}
        strokeWidth={3.8}
        strokeLinejoin="round"
      />
      <path d="M -28,-22 Q 0,-34 28,-22" fill="none" stroke="#8982B3" strokeWidth={2.2} opacity={0.8} />
      <polygon points="0,-35 8,-26 0,-17 -8,-26" fill={p > 0.2 ? rift.mintBright : rift.solarGoldLight} stroke={rift.ink} strokeWidth={2.2} />

      {/* Multi-Faceted Crystalline Blade */}
      <g filter={`url(#rbBloom${u})`} opacity={mix(1, 0.84, p)}>
        {/* Main faceted blade silhouette */}
        <polygon
          points="0,-224 23,-164 17,-36 -17,-36 -23,-164"
          fill={`url(#rbCore${u})`}
          stroke={`url(#rbEdge${u})`}
          strokeWidth={4.2}
          strokeLinejoin="miter"
        />
        {/* Left shaded crystal facet for 3D chisel depth */}
        <polygon points="0,-220 0,-38 -15,-38 -20,-162" fill={`url(#rbLeft${u})`} opacity={0.62} />
        {/* Luminous inner crystal fracture facets */}
        <polygon points="0,-212 12,-158 0,-102 -8,-154" fill={rift.pureWhite} opacity={0.85} />
        <polygon points="0,-140 13,-90 0,-44 -11,-96" fill={p > 0.2 ? rift.mintBright : "#F472B6"} opacity={0.42} />
        <line x1={0} y1={-216} x2={0} y2={-42} stroke={rift.pureWhite} strokeWidth={2.8} opacity={0.95} />
        <path d="M -10,-152 L 5,-126 L -7,-98 L 8,-68" fill="none" stroke={rift.solarGoldLight} strokeWidth={2.5} opacity={0.95} />
      </g>

      {/* Quantum-phase shimmering ghost aura when tunneling through solid matter */}
      {p > 0.05 ? (
        <g opacity={p * 0.92}>
          <polygon
            points="0,-230 28,-166 22,-36 -22,-36 -28,-166"
            fill="none"
            stroke={rift.mintBright}
            strokeWidth={3.5}
            strokeDasharray="12 6"
          />
        </g>
      ) : null}
    </g>
  );
};

/**
 * Automatic Motion-History Sword Ribbon Trail.
 * Connects exact historical world-space `(hilt, tip)` samples so every single slash, parry,
 * spin, and lunge leaves an authentic curved Alan Becker / Demon Slayer energy ribbon!
 */
export const BladeMotionTrail: React.FC<{
  samples: { hilt: Vec2; tip: Vec2 }[];
  boost?: number;
  phase?: number;
}> = ({ samples, boost = 0, phase = 0 }) => {
  const u = useUid();
  if (samples.length < 3) return null;

  // Only emit luminous sword ribbons during active slashes/parries/lunges (`boost > 0.15`) so passive landings never draw stray lines
  if (boost <= 0.15) return null;
  let totalTravel = 0;
  for (let i = 1; i < samples.length; i++) {
    totalTravel += Math.hypot(samples[i].tip.x - samples[i - 1].tip.x, samples[i].tip.y - samples[i - 1].tip.y);
  }
  const alpha = clamp(boost * clamp((totalTravel - 18) / 95));
  if (alpha <= 0.06) return null;

  const p = clamp(phase);
  const outerPts = samples.map((s) => `${s.tip.x.toFixed(1)},${s.tip.y.toFixed(1)}`);
  const innerPts = [...samples]
    .reverse()
    .map((s, ri) => {
      const idx = samples.length - 1 - ri;
      // Taper inner ribbon edge toward the tip on older frames for a sleek anime crescent!
      const f = idx / (samples.length - 1);
      const ix = mix(s.hilt.x, s.tip.x, 0.22 + f * 0.58);
      const iy = mix(s.hilt.y, s.tip.y, 0.22 + f * 0.58);
      return `${ix.toFixed(1)},${iy.toFixed(1)}`;
    });

  return (
    <g opacity={alpha * 0.92}>
      <defs>
        <linearGradient id={`mtGrad${u}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={p > 0.2 ? rift.mintBright : rift.solarGoldLight} stopOpacity={0.95} />
          <stop offset="48%" stopColor={p > 0.2 ? rift.mint : rift.solarGold} stopOpacity={0.78} />
          <stop offset="100%" stopColor={rift.arcaneViolet} stopOpacity={0.05} />
        </linearGradient>
        <filter id={`mtGlow${u}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#mtGlow${u})`}>
        <polygon points={[...outerPts, ...innerPts].join(" ")} fill={`url(#mtGrad${u})`} />
        <polyline
          points={outerPts.join(" ")}
          fill="none"
          stroke={rift.pureWhite}
          strokeWidth={7 * alpha}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.92}
        />
      </g>
    </g>
  );
};
