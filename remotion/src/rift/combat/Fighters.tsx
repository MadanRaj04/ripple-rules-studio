import React from "react";
import { rift } from "../brand/tokens";
import { RiftBlade } from "../character/RiftBlade";
import { angleDeg, clamp, useUid, type Vec2 } from "../engine/math";
import { solveSkeleton, type MartialPose } from "./skeleton";

/**
 * Agile Martial Flint — Stick Nodes / Alan Becker Combat Proportions + Flint Brand Identity.
 * Compact athletic solar-gold crested head (r=29), flexible 2-segment spine, sleek dark-obsidian
 * sleeveless combat tunic + gold buckle, flowing velocity-lagging tattered Arcane-Violet cape,
 * cel-shaded silver limbs, and gleaming Rift Blade!
 */
export const FlintFighter: React.FC<{
  pose: MartialPose;
  scale?: number;
  t: number;
  vel?: Vec2;
  /** Render as translucent dash afterimage ghost (Zen Vs Pish style!) */
  ghostOpacity?: number;
}> = ({ pose, scale = 1.18, t, vel = { x: 0, y: 0 }, ghostOpacity }) => {
  const u = useUid();
  const sk = solveSkeleton(pose);
  const isGhost = ghostOpacity !== undefined;

  const localVx = clamp((vel.x * pose.facing) / 520, -2.0, 2.5);
  const localVy = clamp(vel.y / 520, -1.8, 1.8);
  const w1 = Math.sin(t * 11) * (9 + Math.abs(localVx) * 9);
  const w2 = Math.sin(t * 11 - 1.4) * (15 + Math.abs(localVx) * 12);

  // Flowing tattered Arcane-Violet cape anchored cleanly to Flint's agile chest/shoulders
  const cx0 = sk.chest.x - 4;
  const cy0 = sk.chest.y + 2;
  const tx = -92 - clamp(localVx, -0.5, 2.4) * 52;
  const ty = 104 - localVy * 68 - clamp(localVx, 0, 2) * 26;
  const cmx = cx0 + tx * 0.52;
  const cmy = cy0 + ty * 0.44 + w1 * 0.5;
  const cex = cx0 + tx;
  const cey = cy0 + ty + w2 * 0.55;

  const capePath = `M ${cx0 + 10} ${cy0} C ${cx0 - 18} ${cy0 - 10}, ${cmx - 8} ${cmy - 18}, ${cex - 12} ${cey - 16} L ${cex + 12} ${cey + 4} L ${cex + 4} ${cey + 24} L ${cex + 32} ${cey + 6} L ${cex + 46} ${cey + 24} L ${cex + 68} ${cey + 4} Q ${cmx + 36} ${cmy + 20}, ${sk.pelvis.x + 6} ${sk.pelvis.y + 4} Z`;
  const capeTrim = `M ${cex - 12} ${cey - 16} L ${cex + 12} ${cey + 4} L ${cex + 4} ${cey + 24} L ${cex + 32} ${cey + 6} L ${cex + 46} ${cey + 24} L ${cex + 68} ${cey + 4}`;
  const rib1 = `M ${cx0 - 4} ${cy0 + 4} Q ${cx0 + tx * 0.4} ${cy0 + ty * 0.14 + w1 * 0.7}, ${cx0 + tx * 0.85} ${cy0 + ty * 0.24 + w2 * 0.8}`;

  const limb = (a: Vec2, b: Vec2, c: Vec2, fill: string, w: number) => (
    <g>
      {!isGhost ? (
        <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`} fill="none" stroke={rift.ink} strokeWidth={w + 6.5} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

  // Tunic aligned dynamically along 2-segment spine (pelvis -> waist -> chest!)
  const torsoAng = angleDeg(sk.pelvis, sk.chest) + 90;

  return (
    <g
      opacity={ghostOpacity ?? 1}
      transform={`translate(${pose.x.toFixed(1)} ${(pose.y + pose.pelvisY * scale).toFixed(1)}) rotate(${pose.bodyRot.toFixed(1)}) scale(${(pose.facing * scale * pose.scaleX).toFixed(3)} ${(scale * pose.scaleY).toFixed(3)}) translate(0 ${(-pose.pelvisY).toFixed(1)})`}
    >
      <defs>
        <radialGradient id={`fmHead${u}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="38%" stopColor={rift.solarGoldLight} />
          <stop offset="72%" stopColor={rift.solarGold} />
          <stop offset="100%" stopColor={rift.solarGoldShade} />
        </radialGradient>
        <linearGradient id={`fmCape${u}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={rift.arcaneVioletLight} />
          <stop offset="48%" stopColor={rift.arcaneViolet} />
          <stop offset="100%" stopColor={rift.arcaneVioletDeep} />
        </linearGradient>
      </defs>

      {/* 1. Tattered Arcane-Violet Cape + Gold Ribbon */}
      <path d={capePath} fill={isGhost ? rift.solarGold : `url(#fmCape${u})`} stroke={isGhost ? "none" : rift.ink} strokeWidth={3.4} strokeLinejoin="round" />
      {!isGhost ? (
        <>
          <path d={capeTrim} fill="none" stroke={rift.solarGold} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          <path d={rib1} fill="none" stroke={rift.ink} strokeWidth={8.5} strokeLinecap="round" />
          <path d={rib1} fill="none" stroke={rift.solarGoldLight} strokeWidth={4.5} strokeLinecap="round" />
        </>
      ) : null}

      {/* 2. Back Leg & Back Arm */}
      {limb(sk.pelvis, sk.kneeB, sk.footB, isGhost ? rift.solarGoldLight : rift.silverLimbBack, 15.5)}
      {limb(sk.chest, sk.elbowB, sk.handB, isGhost ? rift.solarGoldLight : rift.silverLimbBack, 13.5)}

      {/* 3. Articulated 2-Segment Spine + Sleek Obsidian Battle Tunic */}
      {limb(sk.pelvis, sk.waist, sk.chest, isGhost ? rift.solarGold : rift.obsidianTunic, 22)}
      {!isGhost ? (
        <g transform={`translate(${sk.pelvis.x.toFixed(1)} ${sk.pelvis.y.toFixed(1)}) rotate(${torsoAng.toFixed(1)})`}>
          {/* Fitted tunic coat tail + gold belt buckle */}
          <path d="M -16,-54 L 16,-54 L 22,16 L 6,8 L -2,18 L -20,16 Z" fill={rift.obsidianTunic} stroke={rift.ink} strokeWidth={3.2} strokeLinejoin="round" />
          <rect x={-18} y={-14} width={36} height={10} rx={3} fill="#151226" stroke={rift.ink} strokeWidth={2.4} />
          <rect x={-5} y={-16} width={14} height={13} rx={2.5} fill={rift.solarGold} stroke={rift.ink} strokeWidth={2.4} />
        </g>
      ) : null}

      {/* 4. Front Leg */}
      {limb(sk.pelvis, sk.kneeF, sk.footF, isGhost ? rift.solarGoldLight : "#F5F2FF", 16.5)}

      {/* 5. Purple Shoulder Cowl */}
      {!isGhost ? (
        <ellipse cx={sk.chest.x} cy={sk.chest.y} rx={20} ry={10} fill={rift.arcaneViolet} stroke={rift.ink} strokeWidth={3.2} />
      ) : null}

      {/* 6. Rift Blade locked cleanly onto Flint's front hand */}
      {!isGhost ? (
        <RiftBlade
          x={sk.handF.x}
          y={sk.handF.y}
          angle={sk.weaponLocalDeg}
          scale={0.86}
          t={t}
          glow={pose.weaponGlow}
        />
      ) : null}

      {/* 7. Front Arm */}
      {limb(sk.chest, sk.elbowF, sk.handF, isGhost ? rift.solarGoldLight : "#F5F2FF", 14.5)}

      {/* 8. Compact Athletic Solar-Gold Crested Head (r=29 — true agile martial proportions!) */}
      <g transform={`translate(${sk.head.x.toFixed(1)} ${sk.head.y.toFixed(1)}) rotate(${sk.headRot.toFixed(1)})`}>
        <path
          d="M -20,-22 C -30,-31 -31,-42 -22,-47 C -18,-39 -11,-35 -4,-33 C -7,-42 -1,-50 6,-48 C 10,-39 16,-31 23,-22 C 34,-10 33,12 22,23 C 11,34 -11,34 -22,23 C -33,12 -32,-10 -20,-22 Z"
          fill={isGhost ? rift.solarGold : `url(#fmHead${u})`}
          stroke={isGhost ? "none" : rift.ink}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        {!isGhost ? (
          <>
            <ellipse cx={-10} cy={-16} rx={8} ry={3.8} transform="rotate(-32 -10 -16)" fill={rift.pureWhite} opacity={0.62} />
            {/* Sharp expressive martial eyes */}
            <g transform="translate(6 2)">
              <ellipse cx={-7} cy={-2} rx={4.2} ry={5.2} fill={rift.ink} />
              <ellipse cx={10} cy={-2} rx={4.2} ry={5.2} fill={rift.ink} />
              <circle cx={-8.5} cy={-4} r={1.6} fill={rift.pureWhite} />
              <circle cx={8.5} cy={-4} r={1.6} fill={rift.pureWhite} />
              {/* Fierce angled brows */}
              <polygon points="-15,-12 -1,-7 -2,-4 -14,-8" fill={rift.ink} />
              <polygon points="17,-12 3,-7 4,-4 16,-8" fill={rift.ink} />
              {pose.expr === "fierce" ? (
                <path d="M -6,10 Q 3,8 12,10 L 10,16 Q 3,18 -5,16 Z" fill={rift.pureWhite} stroke={rift.ink} strokeWidth={2.4} />
              ) : pose.expr === "smug" ? (
                <path d="M -3,11 Q 6,14 14,8" fill="none" stroke={rift.ink} strokeWidth={3.2} strokeLinecap="round" />
              ) : (
                <path d="M -4,11 Q 4,13 11,10" fill="none" stroke={rift.ink} strokeWidth={3} strokeLinecap="round" />
              )}
            </g>
          </>
        ) : null}
      </g>
    </g>
  );
};

/**
 * Rival Shadow Lancer — Agile Horned Rift Knight wielding a blazing Arcane Rift Spear!
 * Equal agile martial proportions to Flint so every parry, vault, kick, and dash clash reads
 * with crystal-clear Stick Nodes sword-vs-spear combat choreography!
 */
export const RiftLancer: React.FC<{
  pose: MartialPose;
  scale?: number;
  t: number;
  vel?: Vec2;
  ghostOpacity?: number;
}> = ({ pose, scale = 1.2, t, vel = { x: 0, y: 0 }, ghostOpacity }) => {
  const u = useUid();
  const sk = solveSkeleton(pose);
  const isGhost = ghostOpacity !== undefined;

  const localVx = clamp((vel.x * pose.facing) / 520, -2.0, 2.5);
  const w1 = Math.sin(t * 12 + 1) * (10 + Math.abs(localVx) * 9);
  const w2 = Math.sin(t * 12 - 0.5) * (16 + Math.abs(localVx) * 11);

  // Flowing crimson-violet tattered shadow scarf
  const scX = sk.chest.x - 4;
  const scY = sk.chest.y;
  const tx = -105 - clamp(localVx, -0.4, 2.4) * 48;
  const scarf1 = `M ${scX} ${scY} Q ${scX + tx * 0.45} ${scY - 12 + w1}, ${scX + tx} ${scY + 18 + w2}`;
  const scarf2 = `M ${scX} ${scY + 6} Q ${scX + tx * 0.35} ${scY + 18 + w2 * 0.7}, ${scX + tx * 0.8} ${scY + 42 - w1 * 0.8}`;

  const limb = (a: Vec2, b: Vec2, c: Vec2, fill: string, w: number) => (
    <g>
      {!isGhost ? (
        <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`} fill="none" stroke="#06040D" strokeWidth={w + 6} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

  // Arcane Rift Spear geometry (long agile shaft + glowing crimson-violet spearhead + counter-spike!)
  const slidePx = pose.weaponSlide * 80;

  return (
    <g
      opacity={ghostOpacity ?? 1}
      transform={`translate(${pose.x.toFixed(1)} ${(pose.y + pose.pelvisY * scale).toFixed(1)}) rotate(${pose.bodyRot.toFixed(1)}) scale(${(pose.facing * scale * pose.scaleX).toFixed(3)} ${(scale * pose.scaleY).toFixed(3)}) translate(0 ${(-pose.pelvisY).toFixed(1)})`}
    >
      <defs>
        <linearGradient id={`rlTip${u}`} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={rift.arcaneViolet} />
          <stop offset="55%" stopColor={rift.crimsonEye} />
          <stop offset="100%" stopColor={rift.pureWhite} />
        </linearGradient>
        <filter id={`rlGlow${u}`} x="-70%" y="-40%" width="240%" height="180%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 1. Flowing Shadow-Crimson Battle Scarf */}
      <path d={scarf1} fill="none" stroke={isGhost ? rift.crimsonEye : "#5B1B46"} strokeWidth={13} strokeLinecap="round" />
      {!isGhost ? (
        <>
          <path d={scarf1} fill="none" stroke={rift.crimsonEye} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
          <path d={scarf2} fill="none" stroke="#3B144A" strokeWidth={9} strokeLinecap="round" />
        </>
      ) : null}

      {/* 2. Back Leg & Back Arm */}
      {limb(sk.pelvis, sk.kneeB, sk.footB, isGhost ? rift.arcaneVioletLight : "#21183A", 16)}
      {limb(sk.chest, sk.elbowB, sk.handB, isGhost ? rift.arcaneVioletLight : "#21183A", 14)}

      {/* 3. Articulated Dark Obsidian Spine + Armored Chest Highlight */}
      {limb(sk.pelvis, sk.waist, sk.chest, isGhost ? rift.arcaneViolet : "#150F29", 22)}
      {!isGhost ? (
        <line x1={sk.waist.x} y1={sk.waist.y} x2={sk.chest.x} y2={sk.chest.y} stroke={rift.arcaneVioletLight} strokeWidth={4} opacity={0.55} strokeLinecap="round" />
      ) : null}

      {/* 4. Front Leg */}
      {limb(sk.pelvis, sk.kneeF, sk.footF, isGhost ? rift.arcaneVioletLight : "#2D2150", 17)}

      {/* 5. Arcane Rift Spear (long sleek weapon — creates classic Sword vs. Spear reach contrast!) */}
      {!isGhost ? (
        <g transform={`translate(${sk.handF.x.toFixed(1)} ${sk.handF.y.toFixed(1)}) rotate(${sk.weaponLocalDeg.toFixed(1)}) translate(0 ${slidePx.toFixed(1)})`}>
          {/* Dark obsidian shaft */}
          <line x1={0} y1={135} x2={0} y2={-165} stroke="#070512" strokeWidth={11} strokeLinecap="round" />
          <line x1={0} y1={135} x2={0} y2={-165} stroke="#473B6B" strokeWidth={5.5} strokeLinecap="round" />
          {/* Crimson grip wraps */}
          <line x1={0} y1={28} x2={0} y2={-28} stroke={rift.crimsonEye} strokeWidth={7} strokeDasharray="7 5" />
          {/* Tail counter-spike */}
          <polygon points="0,162 7,132 -7,132" fill="#6D5E9E" stroke="#070512" strokeWidth={2.5} />
          {/* Blazing Crystalline Spearhead */}
          <g filter={`url(#rlGlow${u})`}>
            <polygon points="0,-245 18,-178 0,-154 -18,-178" fill={`url(#rlTip${u})`} stroke={rift.pureWhite} strokeWidth={2.2} />
            <line x1={0} y1={-236} x2={0} y2={-164} stroke={rift.pureWhite} strokeWidth={2.5} />
          </g>
        </g>
      ) : null}

      {/* 6. Front Arm */}
      {limb(sk.chest, sk.elbowF, sk.handF, isGhost ? rift.arcaneVioletLight : "#2D2150", 15)}

      {/* 7. Sleek Horned Shadow Knight Helm + Blazing Crimson Visor Eyes */}
      <g transform={`translate(${sk.head.x.toFixed(1)} ${sk.head.y.toFixed(1)}) rotate(${sk.headRot.toFixed(1)})`}>
        {/* Swept dark knight horns */}
        <path d="M -12,-14 C -32,-26 -42,-46 -32,-60 C -26,-44 -18,-32 -4,-24 Z" fill="#1D1438" stroke={isGhost ? "none" : rift.arcaneVioletLight} strokeWidth={2} />
        <path d="M 6,-18 C 14,-34 16,-48 6,-56 C 4,-42 -2,-32 -10,-24 Z" fill="#1D1438" stroke={isGhost ? "none" : rift.arcaneVioletLight} strokeWidth={2} />
        <circle cx={0} cy={0} r={27} fill={isGhost ? rift.arcaneViolet : "#120C24"} stroke={isGhost ? "none" : rift.arcaneVioletLight} strokeWidth={2.8} />
        {!isGhost ? (
          <g filter={`url(#rlGlow${u})`}>
            {/* Razor glowing visor eye + flame trail */}
            <polygon points="2,-6 21,-1 16,6 4,3" fill={rift.crimsonEye} />
            <polygon points="6,-4 17,-1 14,3 7,1" fill={rift.pureWhite} />
            <path d="M 4,-2 Q -18,-14 -34,-12" fill="none" stroke={rift.crimsonEye} strokeWidth={3.5} strokeLinecap="round" opacity={0.75} />
          </g>
        ) : null}
      </g>
    </g>
  );
};
