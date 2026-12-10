import React from "react";
import { clamp, type Vec2 } from "../engine/math";
import { solveStickWorld, type StickPose } from "./spline";

/**
 * Pure Stick Nodes Simple Stickman + Simple Line Weapon.
 * Zero costumes, capes, or muddy polygons — engineered strictly for judging
 * anatomical fluidity, footwork weight, weapon swing arcs, and exact blade contact!
 */
export const SimpleStickman: React.FC<{
  pose: StickPose;
  weapon: "sword" | "spear";
  color: string;
  backColor: string;
  weaponColor: string;
  scale?: number;
  /** Optional historical weapon samples (last 3 frames) for crisp Stick Nodes curved slash arc */
  weaponHistory?: { start: Vec2; end: Vec2; hilt: Vec2; upright?: boolean }[];
}> = ({ pose, weapon, color, backColor, weaponColor, scale = 1.15, weaponHistory = [] }) => {
  const j = solveStickWorld(pose, weapon, scale);

  // Crisp Stick Nodes curved slash stroke ONLY during true high-speed angular weapon swings
  // (NEVER during airborne body flips, flip landings, or passive turns — keeps silhouette 100% crisp!)
  const slashArc = (() => {
    const modRot = ((pose.bodyRot % 360) + 360) % 360;
    const isFlipping = modRot > 12 && modRot < 348;
    const isTurning = Math.abs(pose.facing) < 0.92;
    if (isFlipping || isTurning || weaponHistory.length < 3) return null;
    if (weaponHistory.some((h) => h.upright === false)) return null;
    const h0 = weaponHistory[0];
    const h1 = weaponHistory[1];
    const h2 = weaponHistory[2];
    const a0 = Math.atan2(h0.end.y - h0.hilt.y, h0.end.x - h0.hilt.x);
    const a2 = Math.atan2(h2.end.y - h2.hilt.y, h2.end.x - h2.hilt.x);
    let dAng = Math.abs(a0 - a2);
    if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
    const degDelta = (dAng * 180) / Math.PI;
    // Only draw arc on fast intentional swings (>36 deg in 2 frames)
    if (degDelta < 36) return null;
    const alpha = clamp((degDelta - 36) / 55) * 0.72;
    const p0 = h0.end;
    const p1 = h1.end;
    const p2 = h2.end;
    const cx = 2 * p1.x - 0.5 * (p0.x + p2.x);
    const cy = 2 * p1.y - 0.5 * (p0.y + p2.y);
    return {
      d: `M ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`,
      alpha,
    };
  })();

  // Perpendicular vector for sword crossguard & spearhead
  const dx = j.weaponEnd.x - j.weaponStart.x;
  const dy = j.weaponEnd.y - j.weaponStart.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const seg = (a: Vec2, b: Vec2, c: Vec2, col: string, w: number) => (
    <path d={`M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)} L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  );

  return (
    <g>
      {/* Crisp white Stick Nodes slash arc ONLY on fast swings */}
      {slashArc ? (
        <path
          d={slashArc.d}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={11}
          strokeLinecap="round"
          opacity={slashArc.alpha}
        />
      ) : null}

      {/* Back limbs (slightly dimmer for instant depth readability) */}
      {seg(j.pelvis, j.kneeB, j.footB, backColor, 13)}
      {seg(j.chest, j.elbowB, j.handB, backColor, 11.5)}

      {/* Flexible 2-segment spine */}
      {seg(j.pelvis, j.waist, j.chest, color, 14.5)}

      {/* Front leg */}
      {seg(j.pelvis, j.kneeF, j.footF, color, 13.5)}

      {/* Simple crisp line weapon */}
      <g>
        <line
          x1={j.weaponStart.x}
          y1={j.weaponStart.y}
          x2={j.weaponEnd.x}
          y2={j.weaponEnd.y}
          stroke={weaponColor}
          strokeWidth={weapon === "sword" ? 5.5 : 4.5}
          strokeLinecap="round"
        />
        {weapon === "sword" ? (
          // Simple perpendicular crossguard right in front of hand!
          <line
            x1={j.weaponHilt.x + ux * 16 - nx * 16}
            y1={j.weaponHilt.y + uy * 16 - ny * 16}
            x2={j.weaponHilt.x + ux * 16 + nx * 16}
            y2={j.weaponHilt.y + uy * 16 + ny * 16}
            stroke={weaponColor}
            strokeWidth={5}
            strokeLinecap="round"
          />
        ) : (
          // Simple sharp triangular spearhead at tip!
          <polygon
            points={`${(j.weaponEnd.x + ux * 26).toFixed(1)},${(j.weaponEnd.y + uy * 26).toFixed(1)} ${(j.weaponEnd.x - ux * 10 + nx * 9).toFixed(1)},${(j.weaponEnd.y - uy * 10 + ny * 9).toFixed(1)} ${(j.weaponEnd.x - ux * 10 - nx * 9).toFixed(1)},${(j.weaponEnd.y - uy * 10 - ny * 9).toFixed(1)}`}
            fill={weaponColor}
          />
        )}
      </g>

      {/* Front arm holding weapon */}
      {seg(j.chest, j.elbowF, j.handF, color, 12)}

      {/* Clean simple head circle */}
      <circle cx={j.head.x} cy={j.head.y} r={24 * scale} fill={color} />
    </g>
  );
};
