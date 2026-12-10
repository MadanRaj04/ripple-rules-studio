import React from "react";
import { rift } from "../brand/tokens";
import { angleDeg, clamp, solveIK2, useUid, type Vec2 } from "../engine/math";
import type { FlintState } from "../engine/keyframes";
import { RiftBlade } from "./RiftBlade";

/**
 * Flint — The Rift-Strider (Visual Overhaul v2).
 * Faithfully matches brand/assets/flint-character-sheet.jpg:
 *  - Razor-clean spherical Solar Gold head with 3-tone cel shading + smooth twin swept flame crest
 *  - Bold anime eyes with double highlights, sculpted eyebrows, and all 6 sheet expressions
 *  - Thick cel-shaded silver-lavender limbs with true 2-bone IK + angled boots
 *  - Fitted obsidian tunic, white inner hem slit, diagonal baldric strap, gleaming gold buckle
 *  - Velocity-lagging 3-layer draped tattered Arcane-Violet cape + twin flowing gold ribbons
 */
export const FlintRig: React.FC<{
  state: FlintState;
  scale?: number;
  t: number;
  /** Optional world-space motion velocity (dx, dy in px/s) for authentic cape & ribbon trail lag! */
  vel?: Vec2;
  /** Ground shadow opacity (fades out cleanly when airborne) */
  shadowOpacity?: number;
}> = ({ state, scale = 1.08, t, vel = { x: 0, y: 0 }, shadowOpacity = 0.55 }) => {
  const u = useUid();
  if (!state.visible) return null;

  // Living breath micro-motion
  const breathe = Math.sin(t * 3.8) * 2.2;
  const hip: Vec2 = { x: state.hipX, y: state.hipY + breathe * 0.35 };
  const leanRad = (state.torsoLean * Math.PI) / 180;
  const torsoLen = 82;
  const shoulder: Vec2 = {
    x: hip.x + Math.sin(leanRad) * torsoLen,
    y: hip.y - Math.cos(leanRad) * torsoLen,
  };
  const headCenter: Vec2 = {
    x: shoulder.x + Math.sin(leanRad) * 53,
    y: shoulder.y - Math.cos(leanRad) * 53,
  };

  // Analytic 2-bone IK for legs (thigh 66, shin 68; bendDir -1 bends knees cleanly forward +X!)
  const legF = solveIK2({ x: hip.x + 12, y: hip.y + 6 }, state.frontFoot, 66, 68, -1);
  const legB = solveIK2({ x: hip.x - 12, y: hip.y + 6 }, state.backFoot, 66, 68, -1);

  // Analytic 2-bone IK for arms (upper 52, forearm 52)
  const fHand = state.frontHand;
  const swRad = (state.swordAngle * Math.PI) / 180;
  const bHand = state.twoHandGrip
    ? { x: fHand.x - Math.sin(swRad) * 16, y: fHand.y + Math.cos(swRad) * 16 }
    : state.backHand;
  const armF = solveIK2({ x: shoulder.x + 10, y: shoulder.y + 10 }, fHand, 52, 52, 1);
  const armB = solveIK2({ x: shoulder.x - 10, y: shoulder.y + 10 }, bHand, 52, 52, 1);

  // Velocity-coupled tattered cape + twin gold ribbons!
  // Moving right (+vel.x) streams cape left (-X); falling (+vel.y) whips cape UP (-Y)!
  const localVx = clamp((vel.x * state.facing) / 480, -1.6, 2.2);
  const localVy = clamp(vel.y / 520, -1.5, 1.8);
  const wave1 = Math.sin(t * 9.5) * (10 + Math.abs(localVx) * 10);
  const wave2 = Math.sin(t * 9.5 - 1.4) * (18 + Math.abs(localVx) * 12);
  const wave3 = Math.cos(t * 7.8 - 2.3) * 16;

  const cRootX = shoulder.x - 10;
  const cRootY = shoulder.y - 2;
  const trailX = -108 - clamp(localVx, -0.4, 2.2) * 58;
  const trailY = 128 - localVy * 78 - clamp(localVx, 0, 2) * 28;

  const cMidX = cRootX + trailX * 0.52;
  const cMidY = cRootY + trailY * 0.44 + wave1 * 0.55;
  const cEndX = cRootX + trailX;
  const cEndY = cRootY + trailY + wave2 * 0.6;

  // Inner dark shadow lining (gives real 3D cloth volume like flint-character-sheet.jpg!)
  const capeInnerPath = `
    M ${cRootX + 14} ${cRootY + 12}
    Q ${cMidX + 26} ${cMidY + 16}, ${cEndX + 26} ${cEndY + 26 + wave1 * 0.35}
    L ${cEndX + 74} ${cEndY + 18}
    Q ${hip.x + 28} ${hip.y + 22}, ${hip.x + 12} ${hip.y + 8}
    Z
  `;

  // Main tattered outer violet cape with bold jagged notches
  const capeOuterPath = `
    M ${cRootX + 18} ${cRootY + 2}
    C ${cRootX - 24} ${cRootY - 12}, ${cMidX - 8} ${cMidY - 26}, ${cEndX - 16} ${cEndY - 22 + wave3 * 0.4}
    L ${cEndX + 14} ${cEndY + 2}
    L ${cEndX + 2} ${cEndY + 28 + wave2 * 0.3}
    L ${cEndX + 36} ${cEndY + 6}
    L ${cEndX + 52} ${cEndY + 32 + wave1 * 0.4}
    L ${cEndX + 82} ${cEndY + 8}
    Q ${cMidX + 54} ${cMidY + 26}, ${hip.x + 8} ${hip.y + 12}
    Z
  `;
  const capeGoldTrim = `
    M ${cEndX - 16} ${cEndY - 22 + wave3 * 0.4}
    L ${cEndX + 14} ${cEndY + 2}
    L ${cEndX + 2} ${cEndY + 28 + wave2 * 0.3}
    L ${cEndX + 36} ${cEndY + 6}
    L ${cEndX + 52} ${cEndY + 32 + wave1 * 0.4}
    L ${cEndX + 82} ${cEndY + 8}
  `;
  // Sunlit violet fold crease inside the cape
  const capeHighlightFold = `
    M ${cRootX + 6} ${cRootY + 4}
    Q ${cMidX + 6} ${cMidY - 10}, ${cEndX + 16} ${cEndY - 4 + wave2 * 0.25}
  `;

  // Twin flowing golden neck ribbons
  const rib1 = `M ${cRootX - 4} ${cRootY + 6} Q ${cRootX + trailX * 0.42} ${cRootY + trailY * 0.14 + wave1 * 0.7}, ${cRootX + trailX * 0.86} ${cRootY + trailY * 0.24 + wave2 * 0.85}`;
  const rib2 = `M ${cRootX - 6} ${cRootY + 13} Q ${cRootX + trailX * 0.32} ${cRootY + trailY * 0.28 + wave2 * 0.55}, ${cRootX + trailX * 0.68} ${cRootY + trailY * 0.46 + wave3 * 0.75}`;

  const blink = state.expr !== "shocked" && state.expr !== "battleFierce" && t % 4.1 > 3.98;
  const tunicAngle = angleDeg(hip, shoulder) + 90;

  // Cel-shaded smooth rounded limb with subtle shadow stroke for 3D anime volume
  const celLimb = (a: Vec2, b: Vec2, cPt: Vec2, baseCol: string, shadeCol: string, w: number) => (
    <g>
      <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${cPt.x} ${cPt.y}`} fill="none" stroke={rift.ink} strokeWidth={w + 8} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${cPt.x} ${cPt.y}`} fill="none" stroke={shadeCol} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${cPt.x} ${cPt.y}`} fill="none" stroke={baseCol} strokeWidth={w * 0.62} strokeLinecap="round" strokeLinejoin="round" transform="translate(-2.2 -1.5)" />
    </g>
  );

  // Sleek contoured hero boot rotated cleanly to match foot angle
  const heroBoot = (foot: Vec2, ang: number, col: string) => (
    <g transform={`translate(${foot.x.toFixed(1)} ${foot.y.toFixed(1)}) rotate(${ang.toFixed(1)})`}>
      <path
        d="M -13,-8 L 16,-7 C 28,-7 34,2 28,8 L -14,8 C -18,8 -18,-8 -13,-8 Z"
        fill={col}
        stroke={rift.ink}
        strokeWidth={3.8}
        strokeLinejoin="round"
      />
      <line x1={-8} y1={4} x2={24} y2={4} stroke="#9D92C9" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );

  return (
    <g
      transform={`translate(${state.x.toFixed(1)} ${state.y.toFixed(1)}) rotate(${state.bodyRot.toFixed(1)}) scale(${(state.facing * scale * state.scaleX).toFixed(3)} ${(scale * state.scaleY).toFixed(3)})`}
    >
      <defs>
        <radialGradient id={`flHead${u}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="32%" stopColor={rift.solarGoldLight} />
          <stop offset="68%" stopColor={rift.solarGold} />
          <stop offset="100%" stopColor={rift.solarGoldShade} />
        </radialGradient>
        <linearGradient id={`flCape${u}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={rift.arcaneVioletLight} />
          <stop offset="46%" stopColor={rift.arcaneViolet} />
          <stop offset="100%" stopColor={rift.arcaneVioletDeep} />
        </linearGradient>
        <linearGradient id={`flTunic${u}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B365E" />
          <stop offset="55%" stopColor={rift.obsidianTunic} />
          <stop offset="100%" stopColor="#141126" />
        </linearGradient>
        <filter id={`flRim${u}`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={rift.solarGold} floodOpacity="0.48" />
        </filter>
      </defs>

      {/* Ground contact shadow */}
      {shadowOpacity > 0.02 ? <ellipse cx={0} cy={8} rx={78} ry={14} fill="#06040F" opacity={shadowOpacity} /> : null}

      {/* 1. Back Scabbard */}
      <g transform={`translate(${shoulder.x - 10} ${shoulder.y + 22}) rotate(${state.torsoLean - 36})`}>
        <rect x={-9} y={-24} width={18} height={114} rx={5} fill="#25223B" stroke={rift.ink} strokeWidth={3.8} />
        <polygon points="-9,82 9,82 0,100" fill={rift.solarGold} stroke={rift.ink} strokeWidth={2.8} />
      </g>

      {/* 2. Layered Velocity-Lagging Tattered Arcane-Violet Cape + Gold Trim + Twin Ribbons */}
      <path d={capeInnerPath} fill="#2F1061" stroke={rift.ink} strokeWidth={3.6} strokeLinejoin="round" />
      <path d={capeOuterPath} fill={`url(#flCape${u})`} stroke={rift.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d={capeHighlightFold} fill="none" stroke={rift.arcaneVioletGlow} strokeWidth={6} strokeLinecap="round" opacity={0.42} />
      <path d={capeGoldTrim} fill="none" stroke={rift.solarGold} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={rib1} fill="none" stroke={rift.ink} strokeWidth={11} strokeLinecap="round" />
      <path d={rib1} fill="none" stroke={rift.solarGold} strokeWidth={6} strokeLinecap="round" />
      <path d={rib2} fill="none" stroke={rift.ink} strokeWidth={9} strokeLinecap="round" />
      <path d={rib2} fill="none" stroke={rift.solarGoldLight} strokeWidth={4.5} strokeLinecap="round" />

      {/* 3. Back Leg & Back Arm (depth shaded) */}
      {celLimb({ x: hip.x - 12, y: hip.y + 6 }, legB.mid, legB.end, rift.silverLimbBack, "#A495DC", 21)}
      {heroBoot(legB.end, state.backFootAng, rift.silverLimbBack)}
      {celLimb({ x: shoulder.x - 10, y: shoulder.y + 10 }, armB.mid, armB.end, rift.silverLimbBack, "#A495DC", 18)}

      {/* 4. Front Leg */}
      {celLimb({ x: hip.x + 12, y: hip.y + 6 }, legF.mid, legF.end, "#F7F4FF", "#CFC5F2", 22)}
      {heroBoot(legF.end, state.frontFootAng, "#F7F4FF")}

      {/* 5. Fitted Obsidian Tunic + White Inner Slit + Baldric Strap + Gold Belt Buckle */}
      <g transform={`translate(${hip.x} ${hip.y}) rotate(${tunicAngle})`}>
        {/* White under-tunic peek at bottom slit (straight from flint-character-sheet.jpg!) */}
        <polygon points="-14,-8 14,-8 10,20 -10,20" fill="#EAE6FA" stroke={rift.ink} strokeWidth={3} />
        {/* Sculpted fitted obsidian tunic */}
        <path
          d="M -29,-84 L 29,-84 L 33,18 L 12,8 L 4,22 L -8,10 L -32,20 Z"
          fill={`url(#flTunic${u})`}
          stroke={rift.ink}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {/* Diagonal dark baldric strap */}
        <path d="M -25,-78 L 26,-16" stroke="#141126" strokeWidth={11} strokeLinecap="round" />
        <path d="M -25,-78 L 26,-16" stroke="#363157" strokeWidth={3.5} strokeLinecap="round" opacity={0.6} />
        {/* Waist belt + gleaming Solar Gold buckle */}
        <rect x={-31} y={-20} width={62} height={15} rx={4} fill="#18152C" stroke={rift.ink} strokeWidth={3.2} />
        <rect x={-9} y={-23} width={23} height={20} rx={4} fill={rift.solarGold} stroke={rift.ink} strokeWidth={3.2} />
        <rect x={-3} y={-17} width={11} height={8} rx={1.5} fill="#18152C" />
      </g>

      {/* 6. Layered Folded Arcane-Violet Neck Cowl */}
      <path
        d={`M ${shoulder.x - 36} ${shoulder.y - 4} C ${shoulder.x - 16} ${shoulder.y - 22}, ${shoulder.x + 22} ${shoulder.y - 20}, ${shoulder.x + 36} ${shoulder.y - 2} C ${shoulder.x + 18} ${shoulder.y + 22}, ${shoulder.x - 18} ${shoulder.y + 22}, ${shoulder.x - 36} ${shoulder.y - 4} Z`}
        fill={rift.arcaneViolet}
        stroke={rift.ink}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d={`M ${shoulder.x - 24} ${shoulder.y + 3} Q ${shoulder.x + 2} ${shoulder.y + 15}, ${shoulder.x + 28} ${shoulder.y + 2}`}
        fill="none"
        stroke={rift.arcaneVioletLight}
        strokeWidth={4}
        strokeLinecap="round"
      />

      {/* 7. Glowing Rift Blade anchored solidly in Flint's hand */}
      <RiftBlade
        x={armF.end.x}
        y={armF.end.y}
        angle={state.swordAngle}
        scale={0.98}
        t={t}
        glow={state.bladeGlow}
        phase={state.bladePhase}
      />

      {/* 8. Front Arm & Fist gripping the Rift Blade hilt */}
      {celLimb({ x: shoulder.x + 10, y: shoulder.y + 10 }, armF.mid, armF.end, "#F7F4FF", "#CFC5F2", 19)}
      <circle cx={armF.end.x} cy={armF.end.y} r={11.5} fill="#F7F4FF" stroke={rift.ink} strokeWidth={3.8} />
      {state.twoHandGrip ? (
        <circle cx={armB.end.x} cy={armB.end.y} r={10.5} fill={rift.silverLimbBack} stroke={rift.ink} strokeWidth={3.5} />
      ) : null}

      {/* 9. Character-Sheet-Faithful Cel-Shaded Solar-Gold Head + Swept Twin Flame Crest */}
      <g transform={`translate(${headCenter.x.toFixed(1)} ${headCenter.y.toFixed(1)}) rotate(${state.headTilt.toFixed(1)})`} filter={`url(#flRim${u})`}>
        {/* Clean circular head + sleek swept twin flame crest */}
        <path
          d="M -31,-36 C -45,-48 -46,-65 -34,-73 C -28,-61 -18,-56 -8,-53 C -12,-66 -4,-79 8,-77 C 13,-63 23,-50 35,-36 C 53,-16 52,18 35,36 C 17,53 -17,53 -35,36 C -52,18 -51,-16 -31,-36 Z"
          fill={`url(#flHead${u})`}
          stroke={rift.ink}
          strokeWidth={4.2}
          strokeLinejoin="round"
        />
        {/* Crisp anime cel-shaded bottom-right shadow crescent */}
        <path
          d="M 38,-14 C 46,8 37,30 18,41 C 0,50 -20,46 -32,34 C -12,42 12,38 26,22 C 36,11 40,-2 38,-14 Z"
          fill={rift.solarGoldShade}
          opacity={0.48}
        />
        {/* Glossy curved highlight arc top-left */}
        <ellipse cx={-16} cy={-26} rx={13} ry={6} transform="rotate(-34 -16 -26)" fill={rift.pureWhite} opacity={0.68} />

        {/* Expressive Character-Sheet Face */}
        <g transform="translate(8 3)">
          {state.expr === "shocked" ? (
            <>
              <circle cx={-14} cy={-4} r={12} fill={rift.pureWhite} stroke={rift.ink} strokeWidth={3.2} />
              <circle cx={15} cy={-4} r={12} fill={rift.pureWhite} stroke={rift.ink} strokeWidth={3.2} />
              <circle cx={-12} cy={-4} r={4.8} fill={rift.ink} />
              <circle cx={17} cy={-4} r={4.8} fill={rift.ink} />
              <ellipse cx={2} cy={20} rx={8.5} ry={12} fill={rift.ink} />
              <ellipse cx={2} cy={25} rx={5} ry={4.2} fill={rift.coral} />
            </>
          ) : state.expr === "awe" ? (
            <>
              <circle cx={-14} cy={-4} r={11.5} fill={rift.ink} />
              <circle cx={15} cy={-4} r={11.5} fill={rift.ink} />
              <polygon points="-14,-12 -11.5,-6 -6,-4 -11.5,-2 -14,4 -16.5,-2 -22,-4 -16.5,-6" fill={rift.solarGoldLight} />
              <polygon points="15,-12 17.5,-6 23,-4 17.5,-2 15,4 12.5,-2 7,-4 12.5,-6" fill={rift.solarGoldLight} />
              <path d="M -11,16 Q 2,30 15,16 Z" fill={rift.ink} />
            </>
          ) : (
            <>
              {blink ? (
                <>
                  <line x1={-22} y1={-2} x2={-6} y2={-2} stroke={rift.ink} strokeWidth={4.8} strokeLinecap="round" />
                  <line x1={7} y1={-2} x2={23} y2={-2} stroke={rift.ink} strokeWidth={4.8} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <ellipse cx={-14} cy={-3} rx={7.5} ry={state.expr === "smug" ? 6.5 : 9.2} fill={rift.ink} />
                  <ellipse cx={15} cy={-3} rx={7.5} ry={state.expr === "smug" ? 6.5 : 9.2} fill={rift.ink} />
                  <circle cx={-16.5} cy={-6.5} r={2.9} fill={rift.pureWhite} />
                  <circle cx={12.5} cy={-6.5} r={2.9} fill={rift.pureWhite} />
                  <circle cx={-11.5} cy={1.5} r={1.4} fill={rift.pureWhite} opacity={0.8} />
                  <circle cx={17.5} cy={1.5} r={1.4} fill={rift.pureWhite} opacity={0.8} />
                </>
              )}

              {/* Sculpted Tapered Eyebrows */}
              {state.expr === "determined" || state.expr === "battleFierce" ? (
                <>
                  <polygon points="-26,-21 -3,-13 -5,-8 -25,-15" fill={rift.ink} />
                  <polygon points="27,-21 4,-13 6,-8 26,-15" fill={rift.ink} />
                </>
              ) : state.expr === "smug" ? (
                <>
                  <polygon points="-25,-16 -4,-15 -5,-11 -24,-12" fill={rift.ink} />
                  <path d="M 6,-16 Q 16,-24 27,-16" fill="none" stroke={rift.ink} strokeWidth={5.2} strokeLinecap="round" />
                </>
              ) : (
                <>
                  <line x1={-24} y1={-11} x2={-6} y2={-17} stroke={rift.ink} strokeWidth={4.8} strokeLinecap="round" />
                  <line x1={25} y1={-11} x2={7} y2={-17} stroke={rift.ink} strokeWidth={4.8} strokeLinecap="round" />
                </>
              )}

              {/* Mouths */}
              {state.expr === "battleFierce" ? (
                <g>
                  <path d="M -13,14 Q 2,10 17,14 L 15,26 Q 2,30 -11,26 Z" fill={rift.pureWhite} stroke={rift.ink} strokeWidth={3.5} strokeLinejoin="round" />
                  <line x1={-10} y1={20} x2={14} y2={20} stroke={rift.ink} strokeWidth={2.2} opacity={0.65} />
                </g>
              ) : state.expr === "smug" ? (
                <path d="M -6,17 Q 9,22 21,12" fill="none" stroke={rift.ink} strokeWidth={4.8} strokeLinecap="round" />
              ) : state.expr === "battered" ? (
                <path d="M -8,23 Q 2,15 12,23" fill="none" stroke={rift.ink} strokeWidth={4.6} strokeLinecap="round" />
              ) : (
                <path d="M -8,17 Q 5,22 17,14" fill="none" stroke={rift.ink} strokeWidth={4.8} strokeLinecap="round" />
              )}
            </>
          )}
        </g>
      </g>
    </g>
  );
};
