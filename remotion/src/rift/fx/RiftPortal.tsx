import React from "react";
import { staticFile } from "remotion";
import { rift } from "../brand/tokens";
import { clamp, hash, mix, useUid } from "../engine/math";

/**
 * Jagged Crystalline Dimensional Rift Portal.
 * Renders:
 *  - Volumetric outer arcane-violet & solar-gold bloom aura
 *  - Rotating faceted polygonal shard rings (matching rift-realms-logo.jpg)
 *  - Live masked window straight into `public/realms/rift-realm-vista.jpg`
 *  - Crackling jagged dimensional lightning bolts along the tear rim
 *  - Optional shattering mint-ripple transition ring (for the initial fracture beat)
 */
/** the tear's opening as drawn (12 jagged points): clip what is seen THROUGH it to this, so the view inside
 *  takes the portal's own shape (an ellipse inside a crystal read as a window, not a tear) */
export const riftPolyPts = (t: number, x: number, y: number, open: number, scale = 1): [number, number][] => {
  const op = clamp(open);
  const rw = mix(10, 265, Math.pow(op, 0.85)) * scale;
  const rh = mix(130, 390, Math.pow(op, 0.65)) * scale;
  return Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const jag = (i % 2 === 0 ? 1.06 : 0.86) + Math.sin(t * 5.2 + i * 1.9) * 0.045;
    return [x + Math.cos(a) * rw * jag, y + Math.sin(a) * rh * jag];
  });
};

export const RiftPortal: React.FC<{
  t: number;
  x?: number;
  y?: number;
  /** 0 = hairline closed crack, 1 = towering 10-ft dimensional portal */
  open: number;
  scale?: number;
  /** 0..1 mint-to-rift fracture intensity */
  mintCrack?: number;
  /** 0..1 surge glow when Flint or Shadow Warden emerges */
  surge?: number;
}> = ({ t, x = 960, y = 470, open, scale = 1, mintCrack = 0, surge = 0 }) => {
  const u = useUid();
  const op = clamp(open);
  if (op <= 0.005) return null;

  // Jagged tear polygon width & height driven by `open`
  const rw = mix(10, 265, Math.pow(op, 0.85)) * scale;
  const rh = mix(130, 390, Math.pow(op, 0.65)) * scale;

  // Build jagged angular 12-vertex crystal opening (organic subtle energy breathe)
  const pts: [number, number][] = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const jag = (i % 2 === 0 ? 1.06 : 0.86) + Math.sin(t * 5.2 + i * 1.9) * 0.045;
    return [x + Math.cos(a) * rw * jag, y + Math.sin(a) * rh * jag];
  });
  const polyStr = pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");

  // Outer angular faceted ring (like the Rift Realms logo!)
  const ringPts = (mul: number, rotSpeed: number, phase: number): string =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + t * rotSpeed + phase;
      const r = (i % 2 === 0 ? 1.08 : 0.94) * mul;
      return `${(x + Math.cos(a) * rw * r).toFixed(1)},${(y + Math.sin(a) * rh * r).toFixed(1)}`;
    }).join(" ");

  // Procedural jagged lightning bolts flickering on the portal rim
  const fi = Math.floor(t * 18);
  const bolts = Array.from({ length: 6 }, (_, b) => {
    const a0 = hash(fi * 7 + b, 1) * Math.PI * 2;
    const r0 = 0.88;
    const r1 = 1.45 + hash(fi * 7 + b, 2) * 0.4;
    const segs = 5;
    const path: string[] = [];
    for (let s = 0; s <= segs; s++) {
      const f = s / segs;
      const r = mix(r0, r1, f);
      const jitter = s === 0 || s === segs ? 0 : (hash(fi * 13 + b * 9 + s, 3) - 0.5) * 42 * scale;
      const px = x + Math.cos(a0 + f * 0.22) * rw * r + jitter;
      const py = y + Math.sin(a0 + f * 0.22) * rh * r + jitter;
      path.push(`${s === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return path.join(" ");
  });

  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <radialGradient id={`rpAura${u}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={rift.solarGoldLight} stopOpacity={0.65 + surge * 0.3} />
          <stop offset="38%" stopColor={rift.arcaneViolet} stopOpacity={0.55 + surge * 0.25} />
          <stop offset="72%" stopColor={rift.arcaneVioletDeep} stopOpacity={0.22} />
          <stop offset="100%" stopColor={rift.riftVoid} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`rpEdge${u}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={rift.solarGoldLight} />
          <stop offset="45%" stopColor={rift.solarGold} />
          <stop offset="75%" stopColor={rift.arcaneVioletLight} />
          <stop offset="100%" stopColor={rift.arcaneViolet} />
        </linearGradient>
        <clipPath id={`rpClip${u}`}>
          <polygon points={polyStr} />
        </clipPath>
        <filter id={`rpBloom${u}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={12 + surge * 8} result="b1" />
          <feGaussianBlur stdDeviation="4" result="b2" />
          <feMerge>
            <feMergeNode in="b1" />
            <feMergeNode in="b2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Volumetric ambient glow spilled into the street */}
      <ellipse
        cx={x}
        cy={y}
        rx={rw * 2.55}
        ry={rh * 1.9}
        fill={`url(#rpAura${u})`}
        style={{ mixBlendMode: "screen" }}
      />

      {/* Optional shattering mint ripple ring during the initial rule fracture */}
      {mintCrack > 0.02 ? (
        <g opacity={mintCrack}>
          <circle
            cx={x}
            cy={y}
            r={mix(90, 320, 1 - mintCrack)}
            fill="none"
            stroke={rift.mintBright}
            strokeWidth={6}
            strokeDasharray="34 18 14 22"
            transform={`rotate(${t * 45} ${x} ${y})`}
          />
        </g>
      ) : null}

      {/* Rotating angular Rift Realms outer facet rings */}
      <g filter={`url(#rpBloom${u})`} opacity={0.85 * op}>
        <polygon points={ringPts(1.36, 0.25, 0.2)} fill="none" stroke={rift.arcaneViolet} strokeWidth={5 * scale} opacity={0.75} />
        <polygon points={ringPts(1.18, -0.35, 0.6)} fill="none" stroke={rift.solarGold} strokeWidth={4 * scale} opacity={0.85} />
      </g>

      {/* Inner masked Fantasy Realm vista (drifts slowly inside the tear!) */}
      <g clipPath={`url(#rpClip${u})`}>
        <rect x={x - rw * 1.3} y={y - rh * 1.3} width={rw * 2.6} height={rh * 2.6} fill={rift.riftVoidDeep} />
        <image
          href={staticFile("realms/rift-realm-vista.jpg")}
          x={x + (-620 + Math.sin(t * 0.45) * 38) * scale}
          y={y + (-420 + Math.cos(t * 0.35) * 18) * scale}
          width={1240 * scale}
          height={760 * scale}
          preserveAspectRatio="xMidYMid slice"
          opacity={0.95}
        />
        {/* Inner glowing energy rim vignette */}
        <polygon points={polyStr} fill="none" stroke={rift.arcaneVioletLight} strokeWidth={28 * scale} opacity={0.45} />
        {surge > 0.05 ? <polygon points={polyStr} fill={rift.solarGoldLight} opacity={surge * 0.65} /> : null}
      </g>

      {/* Razor-bright crystalline golden-violet portal edge */}
      <g filter={`url(#rpBloom${u})`}>
        <polygon points={polyStr} fill="none" stroke={`url(#rpEdge${u})`} strokeWidth={9 * scale} strokeLinejoin="miter" />
        <polygon points={polyStr} fill="none" stroke={rift.pureWhite} strokeWidth={2.8 * scale} opacity={0.9} />
      </g>

      {/* Floating shard fragments orbiting the tear */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + t * (0.45 + (i % 3) * 0.15);
        const dist = 1.24 + (i % 3) * 0.16;
        const sx = x + Math.cos(a) * rw * dist;
        const sy = y + Math.sin(a) * rh * dist;
        const sz = (10 + (i % 4) * 5) * scale * op;
        const col = i % 2 === 0 ? rift.solarGold : rift.arcaneVioletLight;
        return (
          <polygon
            key={i}
            points={`0,${-sz * 1.7} ${sz * 0.65},0 0,${sz * 1.7} ${-sz * 0.65},0`}
            fill={col}
            stroke={rift.pureWhite}
            strokeWidth={1.5}
            opacity={0.9 * op}
            transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${(a * 180) / Math.PI + 90})`}
          />
        );
      })}

      {/* Crackling dimensional lightning */}
      <g filter={`url(#rpBloom${u})`} opacity={op * (0.7 + surge * 0.3)}>
        {bolts.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={i % 2 ? rift.solarGoldLight : rift.arcaneVioletGlow} strokeWidth={i % 2 ? 3.5 : 2.5} strokeLinecap="round" />
        ))}
      </g>
    </svg>
  );
};
