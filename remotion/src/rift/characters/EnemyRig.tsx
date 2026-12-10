import React from "react";
import { clamp, type Vec2 } from "../engine/math";
import { solveStickWorld, type StickJoints, type StickPose } from "../combat/spline";
import { CombatSlashRibbon, FLINT_COLORS, WorldCelLimb } from "./FlintRig";

/**
 * Modular Cel-Shaded 2D Puppet Rig for DARK SPEARMAN (`EnemyRig`),
 * mirroring `<FlintRig />`'s exact 3-layer closed-path architecture and matching
 * `ENEMY PARTS BREAKDOWN (DARK SPEARMAN)` from the Remotion 2D Character Animation Guide:
 *   - Head & Curved Bull Horns (obsidian dome + glowing slanted crimson eyes)
 *   - Armored Torso & Belt (crimson shoulder pauldrons, crimson V-trim, segmented fauld skirt, gold buckle)
 *   - Broad Flowing Red Cape (`#C82333` with `#7F1120` inner lining & velocity-lagged Bézier flow)
 *   - Seamless 2-Pass Cel-Shaded Armored Limbs & Chunky Boots (ZERO stick limbs!)
 *   - Blooming Arcane Violet Dark Spear anchored strictly to `solveStickWorld()` for exact 0.0 px clashes!
 */

export const ENEMY_COLORS = {
  headBase: "#2E2845",
  headShadow: "#18142B",
  headHighlight: "#5C5382",
  hornBase: "#3A3354",
  hornShadow: "#1B172E",
  eyeGlow: "#FF3B5C",
  eyeCore: "#FFE4EA",
  capeBase: "#C82333",
  capeShadow: "#7A1220",
  capeHighlight: "#F05252",
  armorBase: "#322D45",
  armorShadow: "#1D192B",
  armorTrim: "#D12B3E",
  beltBase: "#4F3733",
  buckleGold: "#DFA02A",
  limbBase: "#423D59",
  limbShadow: "#252136",
  limbBackBase: "#302B45",
  limbBackShadow: "#1B1829",
  spearShaft: "#3E3859",
  spearCore: "#A855F7",
  spearEdge: "#E879F9",
  ink: FLINT_COLORS.ink,
} as const;

const INK = ENEMY_COLORS.ink;
const SW = 4.2;

/* ============================================================ BLOOMING DARK SPEAR */
export const DarkSpear: React.FC<{
  joints: StickJoints;
  uid: string;
  glow?: number;
}> = ({ joints: j, uid, glow = 0.9 }) => {
  const dx = j.weaponEnd.x - j.weaponStart.x;
  const dy = j.weaponEnd.y - j.weaponStart.y;
  const totalLen = Math.max(80, Math.hypot(dx, dy));
  const angDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const g = clamp(glow);

  // Closed faceted spearhead extending from totalLen - 14 to totalLen + 36 (exact tip matches collision geometry!)
  const headOuter = `M ${(totalLen - 16).toFixed(1)},0 L ${(totalLen - 4).toFixed(1)},-17 L ${(totalLen + 36).toFixed(1)},0 L ${(totalLen - 4).toFixed(1)},17 Z`;
  const headCore = `M ${(totalLen - 10).toFixed(1)},0 L ${(totalLen - 2).toFixed(1)},-9 L ${(totalLen + 25).toFixed(1)},0 L ${(totalLen - 2).toFixed(1)},9 Z`;
  const shaftPath = `M 0,-4.2 L ${(totalLen - 10).toFixed(1)},-4.2 L ${(totalLen - 10).toFixed(1)},4.2 L 0,4.2 Z`;
  const guardPath = `M ${(totalLen - 22).toFixed(1)},-6 L ${(totalLen - 14).toFixed(1)},-18 L ${(totalLen - 8).toFixed(1)},-6 L ${(totalLen - 8).toFixed(1)},6 L ${(totalLen - 14).toFixed(1)},18 L ${(totalLen - 22).toFixed(1)},6 Z`;
  const buttSpike = "M -18,0 L 2,-6 L 2,6 Z";

  return (
    <g transform={`translate(${j.weaponStart.x.toFixed(1)} ${j.weaponStart.y.toFixed(1)}) rotate(${angDeg.toFixed(2)})`}>
      <defs>
        <linearGradient id={`${uid}-sp-head`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6B21A8" />
          <stop offset="45%" stopColor={ENEMY_COLORS.spearCore} />
          <stop offset="82%" stopColor={ENEMY_COLORS.spearEdge} />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <filter id={`${uid}-sp-bloom`} x="-40%" y="-80%" width="200%" height="260%">
          <feGaussianBlur stdDeviation={4 + g * 5} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer purple arcane bloom behind spearhead */}
      {g > 0.05 ? (
        <path d={headOuter} fill={ENEMY_COLORS.spearEdge} opacity={0.34 + g * 0.4} filter={`url(#${uid}-sp-bloom)`} />
      ) : null}

      {/* Rear iron counter-spike */}
      <path d={buttSpike} fill={ENEMY_COLORS.armorBase} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />

      {/* Forged dark-steel shaft (closed rectangle path + metallic rim highlight) */}
      <path d={shaftPath} fill={ENEMY_COLORS.spearShaft} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <path d={`M 8,-1.8 L ${(totalLen - 18).toFixed(1)},-1.8`} fill="none" stroke="#6E6594" strokeWidth={1.6} opacity={0.7} />

      {/* Crimson grip wrap bands */}
      <path
        d={`M ${(totalLen * 0.36).toFixed(1)},-4.4 L ${(totalLen * 0.52).toFixed(1)},-4.4 L ${(totalLen * 0.52).toFixed(1)},4.4 L ${(totalLen * 0.36).toFixed(1)},4.4 Z`}
        fill={ENEMY_COLORS.armorTrim}
        stroke={INK}
        strokeWidth={2.6}
      />

      {/* Crescent winged collar guard */}
      <path d={guardPath} fill={ENEMY_COLORS.armorBase} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />

      {/* Faceted Blooming Arcane Violet Spearhead */}
      <path d={headOuter} fill={`url(#${uid}-sp-head)`} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
      <path d={headCore} fill="#F5D0FE" opacity={0.65} />
      <path
        d={`M ${(totalLen - 10).toFixed(1)},0 L ${(totalLen + 28).toFixed(1)},0`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.95}
      />
    </g>
  );
};

/* ============================================================ JOINT-DRIVEN DARK SPEARMAN PUPPET */
export const JointDrivenEnemy: React.FC<{
  pose: StickPose;
  velocity: Vec2;
  t: number;
  eyeFlare?: number;
  spearGlow?: number;
  scale?: number;
  subHistory?: { start: Vec2; end: Vec2; hilt: Vec2; upright: boolean }[];
  uid?: string;
}> = ({
  pose,
  velocity,
  t,
  eyeFlare = 0.4,
  spearGlow = 0.9,
  scale = 1.15,
  subHistory = [],
  uid = "enemy-combat",
}) => {
  const j: StickJoints = solveStickWorld(pose, "spear", scale);
  const faceSign = pose.facing >= 0 ? 1 : -1;
  const fScale = Math.max(0.48, Math.abs(pose.facing));
  const modRot = ((pose.bodyRot % 360) + 360) % 360;
  const isGrounded = pose.y >= 776 && (modRot < 10 || modRot > 350);

  const torsoAngleDeg = (Math.atan2(j.chest.y - j.pelvis.y, j.chest.x - j.pelvis.x) * 180) / Math.PI + 90;
  const torsoLen = Math.hypot(j.chest.x - j.pelvis.x, j.chest.y - j.pelvis.y);
  const headAngleDeg = (Math.atan2(j.head.y - j.chest.y, j.head.x - j.chest.x) * 180) / Math.PI + 90;
  const torsoSy = torsoLen / 88;
  const torsoSx = 0.98 * fScale;

  // Broad Flowing Crimson Red Cape (`#C82333` + `#7A1220` dark lining) with 3.5-frame delayed wave!
  const tLag = Math.max(0, t - 3.5 / 24);
  const spineDownX = j.pelvis.x - j.chest.x;
  const spineDownY = j.pelvis.y - j.chest.y;
  const rawTrailX = -velocity.x * 0.22 - faceSign * 102 + spineDownX * 0.55;
  const rawTrailY = -velocity.y * 0.16 + spineDownY * 1.25 + (isGrounded ? 58 : 0);
  const trailLen = Math.hypot(rawTrailX, rawTrailY);
  const capLen = clamp(trailLen, 152, 212);
  const tx = (rawTrailX / Math.max(1, trailLen)) * capLen;
  const ty = (rawTrailY / Math.max(1, trailLen)) * capLen;
  const px = -ty / capLen;
  const py = tx / capLen;
  const w1 = Math.sin(tLag * 13 + 1.2) * 9;
  const w2 = Math.cos(tLag * 18) * 8;

  const c0 = { x: j.chest.x - faceSign * 5, y: j.chest.y - 2 };
  const cMid = { x: c0.x + tx * 0.52 + px * w1 * 0.6, y: c0.y + ty * 0.52 + py * w1 * 0.6 };
  const cTipOuter = { x: c0.x + tx + px * (48 + w1), y: c0.y + ty + py * (48 + w1) };
  const cTipMid = { x: c0.x + tx * 1.05 + px * (4 + w2), y: c0.y + ty * 1.05 + py * (4 + w2) };
  const cTipInner = { x: c0.x + tx * 0.92 - px * (42 - w1), y: c0.y + ty * 0.92 - py * (42 - w1) };

  // Smooth scalloped dark-knight red cape silhouette (matching ENEMY PARTS BREAKDOWN RED CAPE!)
  const capeSil = `M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${(cMid.x + px * 34).toFixed(1)},${(cMid.y + py * 34).toFixed(1)} ${cTipOuter.x.toFixed(1)},${cTipOuter.y.toFixed(1)} Q ${(cTipMid.x + px * 20).toFixed(1)},${(cTipMid.y + py * 20).toFixed(1)} ${cTipMid.x.toFixed(1)},${cTipMid.y.toFixed(1)} Q ${(cTipInner.x + px * 16).toFixed(1)},${(cTipInner.y + py * 16).toFixed(1)} ${cTipInner.x.toFixed(1)},${cTipInner.y.toFixed(1)} Q ${(cMid.x - px * 24).toFixed(1)},${(cMid.y - py * 24).toFixed(1)} ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Z`;
  const capeLining = `M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${(cMid.x - px * 2).toFixed(1)},${(cMid.y - py * 2).toFixed(1)} ${cTipMid.x.toFixed(1)},${cTipMid.y.toFixed(1)} Q ${(cTipInner.x + px * 16).toFixed(1)},${(cTipInner.y + py * 16).toFixed(1)} ${cTipInner.x.toFixed(1)},${cTipInner.y.toFixed(1)} Q ${(cMid.x - px * 24).toFixed(1)},${(cMid.y - py * 24).toFixed(1)} ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Z`;

  // Dark Spearman Armored Torso & Segmented Fauld Skirt (exact ENEMY PARTS BREAKDOWN!)
  const armorChestSil = "M -30,-84 C -12,-90 12,-90 30,-84 L 26,-6 C 10,-2 -10,-2 -26,-6 Z";
  const fauldSkirtSil = "M -26,-10 L 26,-10 L 35,24 C 24,28 14,27 8,24 L 0,10 L -8,24 C -14,27 -24,28 -35,24 Z";
  const pauldronL = "M -38,-82 C -34,-96 -14,-94 -12,-78 C -16,-70 -34,-70 -38,-82 Z";
  const pauldronR = "M 38,-82 C 34,-96 14,-94 12,-78 C 16,-70 34,-70 38,-82 Z";

  // Head & Curved Bull Horns (local (0,0) = neck pivot; dome center at (0, -46)!)
  const headDomeSil = "M 0,-88 C 24,-88 42,-68 42,-44 C 42,-18 24,-2 0,-2 C -24,-2 -42,-18 -42,-44 C -42,-68 -24,-88 0,-88 Z";
  const hornBackSil = "M -18,-74 C -36,-92 -42,-116 -30,-136 C -30,-118 -20,-102 -6,-84 Z";
  const hornFrontSil = "M 14,-76 C 32,-94 38,-118 24,-138 C 24,-118 14,-102 2,-84 Z";

  return (
    <g>
      {/* 1. Sakuga Tapered Violet-Crimson Spear Ribbon */}
      <CombatSlashRibbon
        pose={pose}
        subHistory={subHistory}
        coreColor="#FFFFFF"
        midColor="#E879F9"
        outerColor="#D12B3E"
        gradId={`${uid}-rib`}
      />

      {/* 2. Broad Flowing Crimson Red Cape */}
      <g>
        <defs>
          <clipPath id={`${uid}-cape-clip`}>
            <path d={capeSil} />
          </clipPath>
        </defs>
        <path d={capeSil} fill={ENEMY_COLORS.capeBase} />
        <g clipPath={`url(#${uid}-cape-clip)`}>
          <path d={capeLining} fill={ENEMY_COLORS.capeShadow} />
          <path
            d={`M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${(cMid.x + px * 16).toFixed(1)},${(cMid.y + py * 16).toFixed(1)} ${cTipOuter.x.toFixed(1)},${cTipOuter.y.toFixed(1)}`}
            fill="none"
            stroke={ENEMY_COLORS.capeHighlight}
            strokeWidth={4.2}
            strokeLinecap="round"
            opacity={0.5}
          />
        </g>
        <path d={capeSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round" />
      </g>

      {/* 3. Back Leg + Front Leg (BOTH under armored fauld skirt, 2-pass seamless cel-shaded armored limbs!) */}
      <WorldCelLimb
        id={`${uid}-bleg`}
        a={j.pelvis}
        b={j.kneeB}
        c={j.footB}
        rTop={12.4}
        rMid={10.6}
        rBot={8.8}
        baseFill={ENEMY_COLORS.limbBackBase}
        shadowFill={ENEMY_COLORS.limbBackShadow}
        facing={faceSign}
        endCap="foot"
        grounded={isGrounded}
      />
      <WorldCelLimb
        id={`${uid}-fleg`}
        a={j.pelvis}
        b={j.kneeF}
        c={j.footF}
        rTop={12.8}
        rMid={11}
        rBot={9.2}
        baseFill={ENEMY_COLORS.limbBase}
        shadowFill={ENEMY_COLORS.limbShadow}
        facing={faceSign}
        endCap="foot"
        grounded={isGrounded}
      />

      {/* 4. Back Arm */}
      <WorldCelLimb
        id={`${uid}-barm`}
        a={j.chest}
        b={j.elbowB}
        c={j.handB}
        rTop={9.8}
        rMid={8.4}
        rBot={7.4}
        baseFill={ENEMY_COLORS.limbBackBase}
        shadowFill={ENEMY_COLORS.limbBackShadow}
        facing={faceSign}
        cuffAtEnd
        endCap="hand"
      />

      {/* 5. Dark Spearman Armored Torso, Crimson Pauldrons, Belt + Gold Buckle & Segmented Fauld Skirt */}
      <g
        transform={`translate(${j.pelvis.x.toFixed(1)} ${j.pelvis.y.toFixed(1)}) rotate(${torsoAngleDeg.toFixed(1)}) scale(${(faceSign * torsoSx).toFixed(3)} ${torsoSy.toFixed(3)})`}
      >
        <defs>
          <clipPath id={`${uid}-armor-clip`}>
            <path d={armorChestSil} />
          </clipPath>
          <clipPath id={`${uid}-fauld-clip`}>
            <path d={fauldSkirtSil} />
          </clipPath>
        </defs>

        {/* Segmented Armored Fauld Skirt with Crimson Trim */}
        <path d={fauldSkirtSil} fill={ENEMY_COLORS.armorBase} />
        <g clipPath={`url(#${uid}-fauld-clip)`}>
          <path d="M -40,-14 L -6,-14 L -8,32 L -40,32 Z" fill={ENEMY_COLORS.armorShadow} />
          <path d="M -36,18 L -8,18 L 0,5 L 8,18 L 36,18" fill="none" stroke={ENEMY_COLORS.armorTrim} strokeWidth={6} strokeLinejoin="round" />
        </g>
        <path d={fauldSkirtSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />

        {/* Gunmetal Chestplate + Side Shadow + Bold Crimson V-Trim */}
        <path d={armorChestSil} fill={ENEMY_COLORS.armorBase} />
        <g clipPath={`url(#${uid}-armor-clip)`}>
          <path d="M -36,-94 L -6,-94 L -8,4 L -36,4 Z" fill={ENEMY_COLORS.armorShadow} />
          {/* Crimson V-shaped breastplate trim matching reference guide */}
          <path
            d="M -26,-76 L 0,-42 L 26,-76"
            fill="none"
            stroke={ENEMY_COLORS.armorTrim}
            strokeWidth={6.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M -26,-76 L 0,-42 L 26,-76"
            fill="none"
            stroke="#FF6B7D"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.7}
          />
          {/* Subtle metallic chest plate line */}
          <path d="M -22,-32 Q 0,-26 22,-32" fill="none" stroke={INK} strokeWidth={2.8} opacity={0.65} />
        </g>
        <path d={armorChestSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />

        {/* Heavy Belt + Gold Buckle */}
        <path d="M -28,-18 L 28,-18 L 27,-5 L -27,-5 Z" fill={ENEMY_COLORS.beltBase} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
        <path d="M -9,-20 L 11,-20 L 11,-3 L -9,-3 Z" fill={ENEMY_COLORS.buckleGold} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
        <path d="M -3,-15 L 5,-15 L 5,-8 L -3,-8 Z" fill={ENEMY_COLORS.armorShadow} stroke={INK} strokeWidth={2} />

        {/* Crimson-Trimmed Armored Shoulder Pauldrons + Red Cape Collar Clasp */}
        <path d={pauldronL} fill={ENEMY_COLORS.armorBase} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
        <path d="M -34,-82 C -30,-90 -18,-90 -16,-80" fill="none" stroke={ENEMY_COLORS.armorTrim} strokeWidth={4} strokeLinecap="round" />
        <path d={pauldronR} fill={ENEMY_COLORS.armorBase} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
        <path d="M 34,-82 C 30,-90 18,-90 16,-80" fill="none" stroke={ENEMY_COLORS.armorTrim} strokeWidth={4} strokeLinecap="round" />
        {/* Red cape collar drape + metallic clasp */}
        <path
          d="M -26,-84 Q 0,-66 26,-84 Q 18,-94 0,-91 Q -18,-94 -26,-84 Z"
          fill={ENEMY_COLORS.capeBase}
          stroke={INK}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <path d="M 0,-84 L 7,-77 L 0,-70 L -7,-77 Z" fill={ENEMY_COLORS.buckleGold} stroke={INK} strokeWidth={2.4} />
      </g>

      {/* Dark Spearman Head & Curved Horns + Glowing Slanted Crimson Eyes */}
      <g
        transform={`translate(${j.chest.x.toFixed(1)} ${j.chest.y.toFixed(1)}) rotate(${headAngleDeg.toFixed(1)}) scale(${(faceSign * fScale * 0.92).toFixed(3)} 0.92)`}
      >
        <defs>
          <clipPath id={`${uid}-hd-clip`}>
            <path d={headDomeSil} />
          </clipPath>
          <filter id={`${uid}-eye-glow`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={3 + eyeFlare * 4} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Back & Front Curved Bull Horns (closed cel-shaded paths!) */}
        <path d={hornBackSil} fill={ENEMY_COLORS.hornShadow} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d={hornFrontSil} fill={ENEMY_COLORS.hornBase} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M 16,-84 C 25,-98 29,-112 24,-128" fill="none" stroke={ENEMY_COLORS.headHighlight} strokeWidth={2.8} strokeLinecap="round" opacity={0.65} />

        {/* Obsidian Head Dome: Base -> Clipped Crescent Cel-Shadow & Rim -> Contour */}
        <path d={headDomeSil} fill={ENEMY_COLORS.headBase} />
        <g clipPath={`url(#${uid}-hd-clip)`}>
          <path d="M -46,-40 C -26,-10 18,-6 38,-36 C 46,-50 44,-82 52,-82 L 52,10 L -46,10 Z" fill={ENEMY_COLORS.headShadow} />
          <path
            d="M -26,-56 C -22,-74 -4,-82 12,-78"
            fill="none"
            stroke={ENEMY_COLORS.headHighlight}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.75}
          />
        </g>
        <path d={headDomeSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />

        {/* Glowing Slanted Crimson Eyes (menacing narrow predator slits with bloom!) */}
        <g transform="translate(4 -42)" filter={`url(#${uid}-eye-glow)`}>
          <path d="M -12,-7 L 6,0 L 3,7 L -13,2 Z" fill={ENEMY_COLORS.eyeGlow} />
          <path d="M -8,-3.5 L 3,0.5 L 1.5,3.8 L -9,1 Z" fill={ENEMY_COLORS.eyeCore} />
          <path d="M 13,0 L 30,-7 L 29,2 L 15,7 Z" fill={ENEMY_COLORS.eyeGlow} />
          <path d="M 16,0.5 L 26,-3.5 L 25.5,1 L 17,3.8 Z" fill={ENEMY_COLORS.eyeCore} />
        </g>
      </g>

      {/* 6. Blooming Arcane Violet Dark Spear anchored strictly to `j.weaponStart -> j.weaponEnd` */}
      <DarkSpear joints={j} uid={`${uid}-spear`} glow={spearGlow} />

      {/* 7. Front Arm + Gripping Gauntlet */}
      <WorldCelLimb
        id={`${uid}-farm`}
        a={j.chest}
        b={j.elbowF}
        c={j.handF}
        rTop={10.2}
        rMid={8.8}
        rBot={7.6}
        baseFill={ENEMY_COLORS.limbBase}
        shadowFill={ENEMY_COLORS.limbShadow}
        facing={faceSign}
        cuffAtEnd
        endCap="hand"
      />
    </g>
  );
};
