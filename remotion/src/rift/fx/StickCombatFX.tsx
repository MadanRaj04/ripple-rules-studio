import React from "react";
import { clamp, hash, mix, type Vec2 } from "../engine/math";
import { solveStickWorld, type StickJoints, type StickPose } from "../combat/spline";

/**
 * High-Craft Anime / Stick Nodes Combat FX Layer for Step 3 (`Step3-EffectsAndJuice`).
 *
 * Pure vector sakuga effects engineered to amplify our verified 24 fps choreography
 * WITHOUT ever hiding silhouettes or cluttering weapon contacts:
 *  - Luminous tapered bezier slash ribbons (8 sub-frame spline samples, linear fade)
 *  - Translucent dash afterimage ghosts + horizontal wind-shear speed streaks
 *  - Ground launch/landing dust rings & skid streaks
 *  - Shockwave rings, 8-point star flares, gravity-curved bouncing floor embers & X-lock lightning arcs
 */

const segPath = (a: Vec2, b: Vec2, c: Vec2) =>
  `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)} L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;

/* ============================================================ 1. ENHANCED GLOWING STICKMAN + TAPERED SLASH RIBBON */
export const StyledStickman: React.FC<{
  pose: StickPose;
  weapon: "sword" | "spear";
  color: string;
  backColor: string;
  weaponColor: string;
  weaponCore: string;
  glowColor: string;
  scale?: number;
  /** Dense sub-frame weapon history (newest index 0 -> oldest) for silky curved slash ribbons */
  subHistory?: { start: Vec2; end: Vec2; hilt: Vec2; upright: boolean }[];
  gradId: string;
}> = ({ pose, weapon, color, backColor, weaponColor, weaponCore, glowColor, scale = 1.15, subHistory = [], gradId }) => {
  const j = solveStickWorld(pose, weapon, scale);

  // Build silky tapered sakuga slash ribbon ONLY on fast upright swings
  const ribbon = (() => {
    const modRot = ((pose.bodyRot % 360) + 360) % 360;
    const isFlipping = modRot > 12 && modRot < 348;
    const isTurning = Math.abs(pose.facing) < 0.92;
    if (isFlipping || isTurning || subHistory.length < 5) return null;
    if (subHistory.some((h) => !h.upright)) return null;

    const h0 = subHistory[0];
    const hLast = subHistory[subHistory.length - 1];
    const a0 = Math.atan2(h0.end.y - h0.hilt.y, h0.end.x - h0.hilt.x);
    const aL = Math.atan2(hLast.end.y - hLast.hilt.y, hLast.end.x - hLast.hilt.x);
    let dAng = Math.abs(a0 - aL);
    if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
    const degDelta = (dAng * 180) / Math.PI;
    if (degDelta < 25) return null;

    const intensity = clamp((degDelta - 25) / 55);
    // Outer edge: weapon tip along sub-frame path; Inner edge: tapers smoothly from 38% blade down to tip!
    const outerPts = subHistory.map((h) => h.end);
    const innerPts = subHistory.map((h, idx) => {
      const k = idx / (subHistory.length - 1); // 0 = leading edge, 1 = tail
      const frac = mix(0.32, 0.96, Math.pow(k, 1.35));
      return {
        x: h.hilt.x + (h.end.x - h.hilt.x) * frac,
        y: h.hilt.y + (h.end.y - h.hilt.y) * frac,
      };
    });

    const smoothCurve = (pts: Vec2[], moveFirst: boolean) => {
      let d = moveFirst ? `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}` : `L ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) * 0.5;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
      }
      const last = pts[pts.length - 1];
      d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
      return d;
    };

    const ribbonPath = `${smoothCurve(outerPts, true)} ${smoothCurve([...innerPts].reverse(), false)} Z`;
    const coreLine = smoothCurve(outerPts, true);
    return {
      ribbonPath,
      coreLine,
      head: outerPts[0],
      tail: outerPts[outerPts.length - 1],
      alpha: 0.35 + intensity * 0.52,
    };
  })();

  const dx = j.weaponEnd.x - j.weaponStart.x;
  const dy = j.weaponEnd.y - j.weaponStart.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  return (
    <g>
      {/* Tapered luminous sakuga slash ribbon */}
      {ribbon ? (
        <g>
          <defs>
            <linearGradient
              id={gradId}
              gradientUnits="userSpaceOnUse"
              x1={ribbon.head.x}
              y1={ribbon.head.y}
              x2={ribbon.tail.x}
              y2={ribbon.tail.y}
            >
              <stop offset="0%" stopColor={weaponCore} stopOpacity={ribbon.alpha} />
              <stop offset="32%" stopColor={weaponColor} stopOpacity={ribbon.alpha * 0.82} />
              <stop offset="78%" stopColor={glowColor} stopOpacity={ribbon.alpha * 0.28} />
              <stop offset="100%" stopColor={glowColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={ribbon.ribbonPath} fill={`url(#${gradId})`} />
          <path
            d={ribbon.coreLine}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={ribbon.alpha * 0.9}
          />
        </g>
      ) : null}

      {/* Back limbs */}
      <path d={segPath(j.pelvis, j.kneeB, j.footB)} fill="none" stroke={backColor} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
      <path d={segPath(j.chest, j.elbowB, j.handB)} fill="none" stroke={backColor} strokeWidth={11.5} strokeLinecap="round" strokeLinejoin="round" />

      {/* Flexible spine */}
      <path d={segPath(j.pelvis, j.waist, j.chest)} fill="none" stroke={color} strokeWidth={14.5} strokeLinecap="round" strokeLinejoin="round" />

      {/* Front leg */}
      <path d={segPath(j.pelvis, j.kneeF, j.footF)} fill="none" stroke={color} strokeWidth={13.5} strokeLinecap="round" strokeLinejoin="round" />

      {/* Luminous Weapon (outer soft aura + crisp weapon color + white-hot core edge) */}
      <g>
        <line
          x1={j.weaponStart.x}
          y1={j.weaponStart.y}
          x2={j.weaponEnd.x}
          y2={j.weaponEnd.y}
          stroke={glowColor}
          strokeWidth={weapon === "sword" ? 14 : 11}
          strokeLinecap="round"
          opacity={0.28}
        />
        <line
          x1={j.weaponStart.x}
          y1={j.weaponStart.y}
          x2={j.weaponEnd.x}
          y2={j.weaponEnd.y}
          stroke={weaponColor}
          strokeWidth={weapon === "sword" ? 6.5 : 5}
          strokeLinecap="round"
        />
        <line
          x1={j.weaponHilt.x + ux * 18}
          y1={j.weaponHilt.y + uy * 18}
          x2={j.weaponEnd.x}
          y2={j.weaponEnd.y}
          stroke={weaponCore}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={0.92}
        />
        {weapon === "sword" ? (
          <g>
            <line
              x1={j.weaponHilt.x + ux * 16 - nx * 18}
              y1={j.weaponHilt.y + uy * 16 - ny * 18}
              x2={j.weaponHilt.x + ux * 16 + nx * 18}
              y2={j.weaponHilt.y + uy * 16 + ny * 18}
              stroke={weaponColor}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
            <circle cx={j.weaponHilt.x + ux * 16} cy={j.weaponHilt.y + uy * 16} r={4.5} fill="#FFFFFF" />
          </g>
        ) : (
          <g>
            <polygon
              points={`${(j.weaponEnd.x + ux * 28).toFixed(1)},${(j.weaponEnd.y + uy * 28).toFixed(1)} ${(j.weaponEnd.x - ux * 10 + nx * 10).toFixed(1)},${(j.weaponEnd.y - uy * 10 + ny * 10).toFixed(1)} ${(j.weaponEnd.x - ux * 10 - nx * 10).toFixed(1)},${(j.weaponEnd.y - uy * 10 - ny * 10).toFixed(1)}`}
              fill={weaponColor}
            />
            <polygon
              points={`${(j.weaponEnd.x + ux * 24).toFixed(1)},${(j.weaponEnd.y + uy * 24).toFixed(1)} ${(j.weaponEnd.x - ux * 5 + nx * 4).toFixed(1)},${(j.weaponEnd.y - uy * 5 + ny * 4).toFixed(1)} ${(j.weaponEnd.x - ux * 5 - nx * 4).toFixed(1)},${(j.weaponEnd.y - uy * 5 - ny * 4).toFixed(1)}`}
              fill="#FFFFFF"
              opacity={0.88}
            />
          </g>
        )}
      </g>

      {/* Front arm */}
      <path d={segPath(j.chest, j.elbowF, j.handF)} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />

      {/* Crisp Head with subtle top rim */}
      <circle cx={j.head.x} cy={j.head.y} r={24 * scale} fill={color} />
    </g>
  );
};

/* ============================================================ 2. TRANSLUCENT STICKMAN AFTERIMAGE GHOST */
export const StickmanGhost: React.FC<{
  joints: StickJoints;
  tint: string;
  opacity: number;
  scale?: number;
}> = ({ joints: j, tint, opacity, scale = 1.15 }) => (
  <g opacity={opacity}>
    <path d={segPath(j.pelvis, j.kneeB, j.footB)} fill="none" stroke={tint} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    <path d={segPath(j.chest, j.elbowB, j.handB)} fill="none" stroke={tint} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    <path d={segPath(j.pelvis, j.waist, j.chest)} fill="none" stroke={tint} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
    <path d={segPath(j.pelvis, j.kneeF, j.footF)} fill="none" stroke={tint} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    <line x1={j.weaponStart.x} y1={j.weaponStart.y} x2={j.weaponEnd.x} y2={j.weaponEnd.y} stroke={tint} strokeWidth={4} strokeLinecap="round" />
    <path d={segPath(j.chest, j.elbowF, j.handF)} fill="none" stroke={tint} strokeWidth={10.5} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={j.head.x} cy={j.head.y} r={23 * scale} fill={tint} />
  </g>
);

/* ============================================================ 3. GROUND DUST PUFFS & LAUNCH SHOCK RINGS */
export const GroundDustBurst: React.FC<{
  x: number;
  y?: number;
  progress: number; // 0..1
  dir?: number; // +1 right, -1 left, 0 symmetric
  intensity?: number;
  seed: number;
}> = ({ x, y = 782, progress, dir = 0, intensity = 1, seed }) => {
  if (progress < 0 || progress > 1) return null;
  const e = 1 - Math.pow(1 - progress, 3);
  const fade = Math.pow(1 - progress, 1.35);

  return (
    <g opacity={fade * 0.72 * intensity}>
      {/* Flat elliptical ground shock ring */}
      <ellipse
        cx={x}
        cy={y}
        rx={(18 + 64 * e) * intensity}
        ry={(3 + 8 * e) * intensity}
        fill="none"
        stroke="#B8E4F0"
        strokeWidth={mix(3.2, 0.8, progress)}
        opacity={0.55}
      />
      {/* Crisp vector dust streaks kicking up from floor */}
      {Array.from({ length: 7 }, (_, i) => {
        const side = dir !== 0 ? dir : i % 2 === 0 ? 1 : -1;
        const spread = 0.25 + hash(i + seed, 11) * 0.85;
        const dist = (22 + 95 * spread) * e * intensity;
        const lift = (10 + hash(i + seed, 17) * 34) * Math.sin(progress * Math.PI * 0.82) * intensity;
        const r = mix(9, 2.5, progress) * (0.65 + hash(i + seed, 23) * 0.6) * intensity;
        return (
          <circle
            key={i}
            cx={x + side * dist}
            cy={y - lift}
            r={r}
            fill={i % 2 === 0 ? "#D6EEF5" : "#8BB8C7"}
            opacity={0.62}
          />
        );
      })}
    </g>
  );
};

/* ============================================================ 4. ANIME DASH WIND-SHEAR LINES */
export const DashSpeedLines: React.FC<{
  x: number;
  y: number;
  dir: number; // direction fighter is travelling (-1 left, +1 right)
  strength: number; // 0..1
  frame: number;
}> = ({ x, y, dir, strength, frame }) => {
  if (strength <= 0.02) return null;
  // Wind trails BEHIND direction of travel (-dir)
  const trail = -dir;
  return (
    <g opacity={strength * 0.78}>
      {Array.from({ length: 8 }, (_, i) => {
        const dy = (i - 3.5) * 26 + (hash(i, frame) - 0.5) * 14;
        const offset = 25 + hash(i + 7, Math.floor(frame / 2)) * 90;
        const len = 85 + hash(i + 3, 19) * 145;
        const x1 = x + trail * offset;
        const x2 = x1 + trail * len;
        return (
          <line
            key={i}
            x1={x1}
            y1={y + dy}
            x2={x2}
            y2={y + dy}
            stroke={i % 3 === 0 ? "#FFF4B8" : "#A8EEFF"}
            strokeWidth={i % 2 === 0 ? 3.2 : 1.8}
            strokeLinecap="round"
            opacity={0.45 + (i % 3) * 0.18}
          />
        );
      })}
    </g>
  );
};

/* ============================================================ 5. SAKUGA CLASH BURST + BOUNCING EMBERS */
export const ClashImpactFX: React.FC<{
  pt: Vec2;
  lt: number; // local seconds since clash (0..0.34)
  heavy?: boolean;
  seed: number;
}> = ({ pt, lt, heavy = false, seed }) => {
  if (lt < 0 || lt > 0.36) return null;
  const p = clamp(lt / 0.36);
  const e = 1 - Math.pow(1 - p, 3);
  const amp = heavy ? 1.32 : 1.0;

  return (
    <g>
      {/* Expanding shockwave ring */}
      {lt < 0.24 ? (
        <circle
          cx={pt.x}
          cy={pt.y}
          r={(24 + 145 * (1 - Math.pow(1 - lt / 0.24, 3))) * amp}
          fill="none"
          stroke={heavy ? "#FFF3B0" : "#FFE066"}
          strokeWidth={mix(heavy ? 6 : 4, 0.8, lt / 0.24)}
          opacity={(1 - lt / 0.24) * 0.75}
        />
      ) : null}

      {/* Razor-sharp 8-point anime star flare (first 3 frames!) */}
      {lt < 0.12 ? (
        <g
          transform={`translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${-18 + seed * 11}) scale(${(1.15 - lt / 0.14) * amp})`}
          opacity={1 - lt / 0.12}
        >
          <polygon points="0,-165 11,-11 122,0 11,11 0,165 -11,11 -122,0 -11,-11" fill="#FFB703" opacity={0.45} />
          <polygon points="0,-138 8,-8 104,0 8,8 0,138 -8,8 -104,0 -8,-8" fill="#FFE66D" />
          <polygon points="0,-96 4,-4 72,0 4,4 0,96 -4,4 -72,0 -4,-4" fill="#FFFFFF" />
          <circle cx={0} cy={0} r={18} fill="#FFFFFF" />
        </g>
      ) : null}

      {/* 16 hot metallic sparks with realistic gravity arc & floor bounce at y=782! */}
      {Array.from({ length: heavy ? 18 : 13 }, (_, i) => {
        const ang = (i / (heavy ? 18 : 13)) * Math.PI * 2 + (hash(i + seed, 5) - 0.5) * 0.45;
        const spd = (240 + hash(i + seed, 9) * 420) * amp;
        const vx = Math.cos(ang) * spd;
        const vy = Math.sin(ang) * spd - 90;
        const g = 980;
        const sx = pt.x + vx * lt;
        let sy = pt.y + vy * lt + 0.5 * g * lt * lt;
        // Bounce off obsidian floor!
        if (sy > 780) sy = 780 - (sy - 780) * 0.48;
        const prevT = Math.max(0, lt - 0.028);
        const px = pt.x + vx * prevT;
        let py = pt.y + vy * prevT + 0.5 * g * prevT * prevT;
        if (py > 780) py = 780 - (py - 780) * 0.48;

        return (
          <line
            key={i}
            x1={px}
            y1={py}
            x2={sx}
            y2={sy}
            stroke={i % 3 === 0 ? "#FFFFFF" : i % 3 === 1 ? "#FFE066" : "#FF8552"}
            strokeWidth={mix(heavy ? 4.2 : 3.2, 1.0, p)}
            strokeLinecap="round"
            opacity={(1 - p) * (0.75 + 0.25 * (1 - e))}
          />
        );
      })}
    </g>
  );
};

/* ============================================================ 6. BLADE-LOCK ELECTRIC LIGHTNING ARCS */
export const BladeLockLightning: React.FC<{
  pt: Vec2;
  frame: number;
  intensity: number;
}> = ({ pt, frame, intensity }) => {
  if (intensity <= 0.01) return null;
  return (
    <g opacity={intensity}>
      <circle cx={pt.x} cy={pt.y} r={26 + (frame % 2) * 8} fill="#FFE66D" opacity={0.32} />
      <circle cx={pt.x} cy={pt.y} r={11} fill="#FFFFFF" opacity={0.95} />
      {Array.from({ length: 5 }, (_, i) => {
        const baseAng = hash(i, frame) * Math.PI * 2;
        const pts: string[] = [`${pt.x.toFixed(1)},${pt.y.toFixed(1)}`];
        let cx = pt.x;
        let cy = pt.y;
        for (let s = 1; s <= 4; s++) {
          const step = 22 + hash(i * 7 + s, frame) * 26;
          const jitter = (hash(i * 13 + s, frame + 3) - 0.5) * 1.1;
          cx += Math.cos(baseAng + jitter) * step;
          cy += Math.sin(baseAng + jitter) * step;
          pts.push(`${cx.toFixed(1)},${cy.toFixed(1)}`);
        }
        return (
          <polyline
            key={i}
            points={pts.join(" ")}
            fill="none"
            stroke={i % 2 === 0 ? "#FFFFFF" : "#FFE066"}
            strokeWidth={i % 2 === 0 ? 2.8 : 2.0}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};
