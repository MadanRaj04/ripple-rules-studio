import React from "react";
import { rift } from "../brand/tokens";
import { clamp, mix, useUid } from "../engine/math";

/**
 * Fallen Cracked Concrete Overpass Barrier — used in Beat 7 when Flint sprints straight at it
 * and quantum-tunnels the Rift Blade cleanly THROUGH solid stone into the Shadow Warden's heart!
 */
export const ConcreteOverpass: React.FC<{
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  t: number;
  /** 0..1 quantum-tunnel phase ring glowing directly on the solid concrete face */
  phaseRing?: number;
}> = ({ x, y, scale = 1, opacity = 1, t, phaseRing = 0 }) => {
  const u = useUid();
  if (opacity <= 0.01) return null;
  const pr = clamp(phaseRing);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <defs>
        <linearGradient id={`coFace${u}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4A4A62" />
          <stop offset="55%" stopColor="#2D2B42" />
          <stop offset="100%" stopColor="#19172B" />
        </linearGradient>
        <filter id={`coGlow${u}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Ground contact shadow */}
      <ellipse cx={0} cy={14} rx={125} ry={22} fill="#06040F" opacity={0.65} />

      {/* Exposed bent rebar rods sticking out top */}
      <path d="M -42,-285 L -54,-338 M -18,-295 L -22,-348 M 36,-276 L 54,-324" stroke="#6E6B8C" strokeWidth={5} strokeLinecap="round" />

      {/* Thick Solid Fallen Concrete Slab (angled monolith) */}
      <polygon
        points="-78,10 -56,-290 52,-276 86,10"
        fill={`url(#coFace${u})`}
        stroke={rift.ink}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      {/* Rim-lit right bevel (catches the golden/violet Rift light!) */}
      <polygon points="52,-276 86,10 108,2 72,-268" fill="#3F395C" stroke={rift.ink} strokeWidth={4} />
      <line x1={52} y1={-276} x2={86} y2={10} stroke={rift.solarGoldLight} strokeWidth={3} opacity={0.55} />

      {/* Structural surface cracks */}
      <path d="M -42,-220 L -8,-182 L -24,-120 M 32,-160 L 8,-132 L 22,-78" fill="none" stroke="#151326" strokeWidth={3.5} />

      {/* Glowing Quantum-Tunneling Phase Ripple Ring (when Flint's blade phases cleanly through!) */}
      {pr > 0.02 ? (
        <g transform="translate(8 -175)" filter={`url(#coGlow${u})`} opacity={pr}>
          <ellipse cx={0} cy={0} rx={mix(12, 42, pr)} ry={mix(34, 96, pr)} fill={rift.mintBright} opacity={0.28} />
          <ellipse cx={0} cy={0} rx={mix(10, 38, pr)} ry={mix(30, 88, pr)} fill="none" stroke={rift.mintBright} strokeWidth={6} />
          <ellipse
            cx={0}
            cy={0}
            rx={mix(18, 56, pr)}
            ry={mix(46, 122, pr)}
            fill="none"
            stroke={rift.solarGoldLight}
            strokeWidth={3.5}
            strokeDasharray="16 10"
            transform={`rotate(${t * 90})`}
          />
        </g>
      ) : null}
    </g>
  );
};
