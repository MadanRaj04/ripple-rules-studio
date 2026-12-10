import React from "react";
import { rift } from "../brand/tokens";
import { clamp, hash, mix, useUid } from "../engine/math";

export type SmearSpec = {
  /** Combat time (warped) when the smear flashes! */
  at: number;
  /** Short crisp Stick-Nodes flash duration (0.10–0.22s!) */
  dur?: number;
  cx: number;
  cy: number;
  radius: number;
  /** Degrees in standard SVG polar coordinates (0 = right, 90 = down, -90 = up, 180 = left) */
  startDeg: number;
  endDeg: number;
  thickness?: number;
  color: string;
  core?: string;
  /** Optional radial inner hollow ratio (0.35 = fat solid fan like Zen's green katana smear; 0.72 = sleek somersault arc like Spear 00:03!) */
  innerRatio?: number;
};

/**
 * Bold Solid Stick-Nodes / Anime Smear Fan Arc.
 * Directly modeled on `Practice sword spear fight.mp4` (00:03 & 00:15) and `Zen Vs Pish` (00:12 & 00:25):
 * sweeping, razor-sharp solid curved crescents that flash for 3–5 frames and snap cleanly away!
 */
export const SmearFans: React.FC<{ t: number; smears: SmearSpec[] }> = ({ t, smears }) => {
  const u = useUid();
  const active = smears.filter((s) => t >= s.at && t <= s.at + (s.dur ?? 0.16));
  if (!active.length) return null;

  return (
    <g>
      <defs>
        <filter id={`smGlow${u}`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {active.map((s, si) => {
        const dur = s.dur ?? 0.16;
        const p = clamp((t - s.at) / dur);
        // Fast head whip + snappy tail catch-up (classic 4-frame sakuga arc!)
        const headP = Math.min(1, p * 2.2);
        const tailP = Math.max(0, (p - 0.25) / 0.75);
        const a0 = mix(s.startDeg, s.endDeg, tailP);
        const a1 = mix(s.startDeg, s.endDeg, headP);
        if (Math.abs(a1 - a0) < 2) return null;

        const steps = 20;
        const outer: string[] = [];
        const inner: string[] = [];
        const ir = s.innerRatio ?? 0.52;
        const thick = s.thickness ?? s.radius * (1 - ir);

        for (let i = 0; i <= steps; i++) {
          const f = i / steps;
          const rad = (mix(a0, a1, f) * Math.PI) / 180;
          // Sharp point at the trailing tail (f=0), fat bold leading blade edge near f=0.85!
          const taper = Math.pow(f, 0.75) * (1 - Math.pow(Math.max(0, f - 0.85) / 0.15, 2) * 0.45) * (1 - p * 0.35);
          const rOut = s.radius;
          const rIn = Math.max(12, s.radius - thick * taper);
          outer.push(`${(s.cx + Math.cos(rad) * rOut).toFixed(1)},${(s.cy + Math.sin(rad) * rOut).toFixed(1)}`);
          inner.unshift(`${(s.cx + Math.cos(rad) * rIn).toFixed(1)},${(s.cy + Math.sin(rad) * rIn).toFixed(1)}`);
        }

        // Secondary crisp inner motion streak
        const midStreak: string[] = [];
        for (let i = 2; i <= steps; i++) {
          const f = i / steps;
          const rad = (mix(a0, a1, f) * Math.PI) / 180;
          const rMid = s.radius - thick * 0.22 * f;
          midStreak.push(`${(s.cx + Math.cos(rad) * rMid).toFixed(1)},${(s.cy + Math.sin(rad) * rMid).toFixed(1)}`);
        }

        return (
          <g key={si} opacity={1 - Math.pow(p, 2.4)} filter={`url(#smGlow${u})`}>
            <polygon points={[...outer, ...inner].join(" ")} fill={s.color} opacity={0.88} />
            <polyline points={outer.join(" ")} fill="none" stroke={s.core ?? rift.pureWhite} strokeWidth={7 * (1 - p * 0.5)} strokeLinecap="round" />
            <polyline points={midStreak.join(" ")} fill="none" stroke={s.core ?? rift.pureWhite} strokeWidth={2.8} opacity={0.75} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

export type ClashFlareSpec = {
  /** Raw (unwarped) timestamp so the clash flare explodes LIVE during hit-stop! */
  at: number;
  x: number;
  y: number;
  scale?: number;
  color?: string;
  secondary?: string;
  /** True = massive shockwave halo like Zen 00:01 & Spear 00:02! */
  shockwave?: boolean;
  seed?: number;
};

/**
 * Razor-Sharp Weapon Clash Cross-Flare + Metallic Sparks + Shockwave Halo
 * Modeled directly on `Practice sword spear fight.mp4` (00:02 cross flare!) & `Zen Vs Pish` (00:01 shockwave!).
 */
export const ClashFlares: React.FC<{ rawT: number; flares: ClashFlareSpec[] }> = ({ rawT, flares }) => {
  const u = useUid();
  const active = flares.filter((f) => rawT >= f.at && rawT <= f.at + 0.55);
  if (!active.length) return null;

  return (
    <g>
      <defs>
        <filter id={`cfGlow${u}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {active.map((f, fi) => {
        const lt = rawT - f.at;
        const p = clamp(lt / 0.52);
        const e = 1 - Math.pow(1 - p, 3);
        const sc = f.scale ?? 1;
        const c1 = f.color ?? rift.solarGoldLight;
        const c2 = f.secondary ?? rift.arcaneVioletLight;
        const seed = f.seed ?? fi * 31 + 7;

        return (
          <g key={fi} filter={`url(#cfGlow${u})`}>
            {/* Blazing Diagonal Cross-Flare (first 0.16s — signature Spear 00:02 steel clash!) */}
            {lt < 0.18 ? (
              <g transform={`translate(${f.x} ${f.y}) rotate(${-18 + (fi % 3) * 16}) scale(${sc * (1 - lt / 0.22)})`}>
                {/* Huge asymmetric needle flare */}
                <polygon points="0,-240 16,-16 170,0 16,16 0,240 -16,16 -170,0 -16,-16" fill={c1} opacity={0.95} />
                <polygon points="0,-185 8,-8 125,0 8,8 0,185 -8,8 -125,0 -8,-8" fill={rift.pureWhite} />
                <circle r={42} fill={c1} opacity={0.7} />
                <circle r={20} fill={rift.pureWhite} />
              </g>
            ) : null}

            {/* Shockwave Burst Ring (like Zen 00:01 clash!) */}
            {f.shockwave ? (
              <g opacity={(1 - p) * 0.85}>
                <circle cx={f.x} cy={f.y} r={mix(28, 360 * sc, e)} fill="none" stroke={c1} strokeWidth={mix(16, 2, p)} />
                <circle cx={f.x} cy={f.y} r={mix(18, 260 * sc, e)} fill="none" stroke={rift.pureWhite} strokeWidth={mix(8, 1, p)} />
              </g>
            ) : null}

            {/* Flying Sharp Metallic Sparks */}
            <g opacity={1 - p * p}>
              {Array.from({ length: 18 }, (_, i) => {
                const ang = (i / 18) * Math.PI * 2 + (hash(seed + i, 1) - 0.5) * 0.4;
                const dist = (110 + hash(seed + i, 2) * 240) * sc * e;
                const len = mix(42, 8, p) * (0.6 + hash(seed + i, 3) * 0.6);
                const x1 = f.x + Math.cos(ang) * dist;
                const y1 = f.y + Math.sin(ang) * dist;
                const x0 = f.x + Math.cos(ang) * Math.max(0, dist - len);
                const y0 = f.y + Math.sin(ang) * Math.max(0, dist - len);
                return (
                  <line
                    key={i}
                    x1={x0}
                    y1={y0}
                    x2={x1}
                    y2={y1}
                    stroke={i % 4 === 0 ? c2 : i % 3 === 0 ? rift.pureWhite : c1}
                    strokeWidth={mix(4.5, 1.5, p)}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          </g>
        );
      })}
    </g>
  );
};

export type SkidDustSpec = { at: number; x: number; y: number; dir: 1 | -1 | 0; size?: number; seed: number };

/** Ground skid, roll, and dash launch dust clouds (Zen 00:02!). */
export const SkidDust: React.FC<{ rawT: number; events: SkidDustSpec[] }> = ({ rawT, events }) => (
  <g>
    {events.map((d, di) => {
      if (rawT < d.at || rawT > d.at + 0.5) return null;
      const p = clamp((rawT - d.at) / 0.5);
      const e = 1 - Math.pow(1 - p, 3);
      const sz = d.size ?? 1;
      return (
        <g key={di} opacity={(1 - p) * 0.78}>
          {Array.from({ length: 7 }, (_, i) => {
            const side = d.dir === 0 ? (i % 2 === 0 ? 1 : -1) : d.dir;
            const px = d.x + side * (24 + hash(d.seed * 17 + i, 1) * 130) * sz * e;
            const py = d.y - (8 + hash(d.seed * 17 + i, 2) * 44) * sz * e;
            const r = (10 + hash(d.seed * 17 + i, 3) * 18) * sz * (0.6 + e * 0.65);
            return <circle key={i} cx={px} cy={py} r={r} fill={i % 2 === 0 ? "#8E7DB3" : "#3E345A"} />;
          })}
        </g>
      );
    })}
  </g>
);
