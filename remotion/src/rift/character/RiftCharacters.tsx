import React from "react";
import { clamp, mix, type Vec2 } from "../engine/math";
import { solveStickWorld, type StickJoints, type StickPose } from "../combat/spline";

/**
 * Character-Sheet-Faithful Vector Rigs for Stage 4 (`Step4-CharacterSwap`).
 *
 * Built directly on top of `solveStickWorld()` (verified 2-bone IK grounding + exact 0.0 px
 * weapon segments) in the exact cel-shaded vector style of Flint's Character Sheet:
 *   - Bold uniform `#14112B` ink outlines on limbs, tunic, cape, head & weapons
 *   - Exact brand palette: Solar Gold `#FFB020`, Arcane Violet `#7C3AED`,
 *     Obsidian Tunic `#26243D`, Silver Limb `#EDE9FE`, Rift Void `#14112B`
 *   - Dynamic expressions (`determined` | `fierce` | `smirk`) + velocity-driven tattered cape & twin gold ribbons!
 */

const INK = "#14112B";

export type FlintExpression = "determined" | "fierce" | "smirk";

const segPath = (a: Vec2, b: Vec2, c: Vec2) =>
  `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)} L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;

/** Draw a bold cel-shaded articulated limb (ink outer stroke + colored inner fill) */
const CelLimb: React.FC<{
  a: Vec2;
  b: Vec2;
  c: Vec2;
  fill: string;
  width: number;
  footDir?: number;
  grounded?: boolean;
}> = ({ a, b, c, fill, width, footDir, grounded = true }) => {
  const d = segPath(a, b, c);
  // Flat on floor when grounded; follows shin angle naturally during flips & jumps!
  const shinRot = grounded ? 0 : (Math.atan2(c.y - b.y, c.x - b.x) * 180) / Math.PI - 90;
  return (
    <g>
      {/* Crisp Rift Void outer outline */}
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 6.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={fill} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
      {footDir !== undefined ? (
        <g transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${shinRot.toFixed(1)}) scale(${footDir >= 0 ? 1 : -1} 1)`}>
          {/* Clean flat-soled cartoon foot matching character sheet */}
          <path
            d="M -7,-5 C -7,-9 2,-10 10,-6 C 15,-4 19,1 17,4 C 15,6 -6,6 -9,4 C -11,2 -9,-2 -7,-5 Z"
            fill={fill}
            stroke={INK}
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================ TAPERED SAKUGA SLASH RIBBON HELPER */
const SlashRibbon: React.FC<{
  pose: StickPose;
  subHistory: { start: Vec2; end: Vec2; hilt: Vec2; upright: boolean }[];
  coreColor: string;
  midColor: string;
  outerColor: string;
  gradId: string;
}> = ({ pose, subHistory, coreColor, midColor, outerColor, gradId }) => {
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
  const outerPts = subHistory.map((h) => h.end);
  const innerPts = subHistory.map((h, idx) => {
    const k = idx / (subHistory.length - 1);
    const frac = mix(0.28, 0.96, Math.pow(k, 1.35));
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
  const alpha = 0.38 + intensity * 0.52;

  return (
    <g>
      <defs>
        <linearGradient
          id={gradId}
          gradientUnits="userSpaceOnUse"
          x1={outerPts[0].x}
          y1={outerPts[0].y}
          x2={outerPts[outerPts.length - 1].x}
          y2={outerPts[outerPts.length - 1].y}
        >
          <stop offset="0%" stopColor={coreColor} stopOpacity={alpha} />
          <stop offset="30%" stopColor={midColor} stopOpacity={alpha * 0.85} />
          <stop offset="76%" stopColor={outerColor} stopOpacity={alpha * 0.32} />
          <stop offset="100%" stopColor={outerColor} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={ribbonPath} fill={`url(#${gradId})`} />
      <path d={coreLine} fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" opacity={alpha * 0.92} />
    </g>
  );
};

/* ============================================================ EXACT RIFT BLADE (CHARACTER SHEET STYLE!) */
const RiftBladeGraphic: React.FC<{ joints: StickJoints; uid: string; charge?: number }> = ({ joints: j, uid, charge = 0.85 }) => {
  const dx = j.weaponEnd.x - j.weaponStart.x;
  const dy = j.weaponEnd.y - j.weaponStart.y;
  const totalLen = Math.max(1, Math.hypot(dx, dy));
  const angDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const hiltOffset = Math.hypot(j.weaponHilt.x - j.weaponStart.x, j.weaponHilt.y - j.weaponStart.y);
  const bladeLen = Math.max(40, totalLen - hiltOffset);

  return (
    <g transform={`translate(${j.weaponHilt.x.toFixed(1)} ${j.weaponHilt.y.toFixed(1)}) rotate(${angDeg.toFixed(2)})`}>
      <defs>
        <linearGradient id={`${uid}-blade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="38%" stopColor="#C084FC" />
          <stop offset="72%" stopColor="#FFB020" />
          <stop offset="100%" stopColor="#FFF7CC" />
        </linearGradient>
        <linearGradient id={`${uid}-edge`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFB020" />
          <stop offset="65%" stopColor="#FFE066" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>

      {/* Soft solar-violet blade aura */}
      <polygon
        points={`14,-11 ${(bladeLen - 26).toFixed(1)},-14 ${(bladeLen + 6).toFixed(1)},0 ${(bladeLen - 26).toFixed(1)},14 14,11`}
        fill="#FFB020"
        opacity={0.22 + charge * 0.14}
      />

      {/* Grip + diamond pommel behind hand */}
      <rect x={-hiltOffset + 5} y={-4.5} width={hiltOffset + 8} height={9} rx={3} fill="#363152" stroke={INK} strokeWidth={3} />
      <polygon
        points={`${(-hiltOffset - 3).toFixed(1)},0 ${(-hiltOffset + 5).toFixed(1)},-7 ${(-hiltOffset + 12).toFixed(1)},0 ${(-hiltOffset + 5).toFixed(1)},7`}
        fill="#4E4773"
        stroke={INK}
        strokeWidth={2.8}
      />

      {/* Broad faceted crystalline Rift Blade (exact tip = bladeLen!) */}
      <polygon
        points={`16,-8 ${(bladeLen - 28).toFixed(1)},-11 ${bladeLen.toFixed(1)},0 ${(bladeLen - 28).toFixed(1)},11 16,8`}
        fill={`url(#${uid}-edge)`}
        stroke={INK}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />
      {/* Arcane Violet crystalline inner facet */}
      <polygon
        points={`20,-4.8 ${(bladeLen - 34).toFixed(1)},-6.2 ${(bladeLen - 10).toFixed(1)},0 ${(bladeLen - 34).toFixed(1)},6.2 20,4.8`}
        fill={`url(#${uid}-blade)`}
      />
      {/* Luminous white-gold rift fracture lightning running up the core */}
      <polyline
        points={`22,0 ${(bladeLen * 0.34).toFixed(1)},-2.5 ${(bladeLen * 0.56).toFixed(1)},2.4 ${(bladeLen * 0.78).toFixed(1)},-1.8 ${(bladeLen - 6).toFixed(1)},0`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.95}
      />

      {/* Ornate winged slate-indigo crossguard + Solar Gold diamond gem (exact sheet design!) */}
      <path
        d="M 10,-6 L 14,-21 L 20,-18 L 19,-6 L 23,0 L 19,6 L 20,18 L 14,21 L 10,6 Z"
        fill="#4B456E"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <polygon points="10,0 16,-6 22,0 16,6" fill="#FFB020" stroke={INK} strokeWidth={2.2} />
      <circle cx={16} cy={0} r={2} fill="#FFFFFF" />
    </g>
  );
};

/* ============================================================ MATCHING RIFT SPEAR (SHADOW WARDEN) */
const RiftSpearGraphic: React.FC<{ joints: StickJoints; uid: string }> = ({ joints: j, uid }) => {
  const dx = j.weaponEnd.x - j.weaponStart.x;
  const dy = j.weaponEnd.y - j.weaponStart.y;
  const totalLen = Math.max(1, Math.hypot(dx, dy));
  const angDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  return (
    <g transform={`translate(${j.weaponStart.x.toFixed(1)} ${j.weaponStart.y.toFixed(1)}) rotate(${angDeg.toFixed(2)})`}>
      <defs>
        <linearGradient id={`${uid}-head`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="45%" stopColor="#FF4D5A" />
          <stop offset="100%" stopColor="#FFF0D9" />
        </linearGradient>
      </defs>

      {/* Soft crimson-violet tip aura */}
      <polygon
        points={`${(totalLen - 18).toFixed(1)},-15 ${(totalLen + 36).toFixed(1)},0 ${(totalLen - 18).toFixed(1)},15`}
        fill="#FF4D5A"
        opacity={0.26}
      />

      {/* Forged dark-steel spear shaft with Rift Void outline */}
      <line x1={0} y1={0} x2={totalLen - 6} y2={0} stroke={INK} strokeWidth={10.5} strokeLinecap="round" />
      <line x1={0} y1={0} x2={totalLen - 6} y2={0} stroke="#3A3459" strokeWidth={5.2} strokeLinecap="round" />
      {/* Crimson grip wraps */}
      <line x1={totalLen * 0.36} y1={0} x2={totalLen * 0.54} y2={0} stroke="#D93B4E" strokeWidth={5.8} strokeDasharray="6 5" />

      {/* Rear counter-spike */}
      <polygon points="-14,0 2,-5 2,5" fill="#524B75" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />

      {/* Crescent collar guard at spearhead neck */}
      <path
        d={`M ${(totalLen - 16).toFixed(1)},-5 L ${(totalLen - 10).toFixed(1)},-13 L ${(totalLen - 5).toFixed(1)},-5 L ${(totalLen - 5).toFixed(1)},5 L ${(totalLen - 10).toFixed(1)},13 L ${(totalLen - 16).toFixed(1)},5 Z`}
        fill="#4D4670"
        stroke={INK}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />

      {/* Faceted crimson-violet crystal spearhead (exact tip at totalLen + 28!) */}
      <polygon
        points={`${(totalLen - 10).toFixed(1)},0 ${(totalLen - 3).toFixed(1)},-11 ${(totalLen + 30).toFixed(1)},0 ${(totalLen - 3).toFixed(1)},11`}
        fill={`url(#${uid}-head)`}
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <line x1={totalLen - 4} y1={0} x2={totalLen + 22} y2={0} stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" opacity={0.9} />
    </g>
  );
};

/* ============================================================ 1. FLINT CHARACTER RIG (EXACT CHARACTER SHEET STYLE!) */
export const FlintCharacter: React.FC<{
  pose: StickPose;
  velocity: Vec2;
  t: number;
  expression?: FlintExpression;
  scale?: number;
  subHistory?: { start: Vec2; end: Vec2; hilt: Vec2; upright: boolean }[];
  uid?: string;
}> = ({ pose, velocity, t, expression = "determined", scale = 1.15, subHistory = [], uid = "flint" }) => {
  const j = solveStickWorld(pose, "sword", scale);
  const faceSign = pose.facing >= 0 ? 1 : -1;
  const fScale = Math.max(0.45, Math.abs(pose.facing));

  // Torso orientation angle (chest -> pelvis) for clean Obsidian Tunic + Belt rendering
  const torsoAngleDeg = (Math.atan2(j.chest.y - j.pelvis.y, j.chest.x - j.pelvis.x) * 180) / Math.PI + 90;
  const torsoLen = Math.hypot(j.chest.x - j.pelvis.x, j.chest.y - j.pelvis.y);

  // Head angle follows spine + bodyRot so Flint's tufts & face rotate naturally on flips!
  const headAngleDeg = (Math.atan2(j.head.y - j.chest.y, j.head.x - j.chest.x) * 180) / Math.PI + 90;

  const modRot = ((pose.bodyRot % 360) + 360) % 360;
  const isGrounded = pose.y >= 776 && (modRot < 10 || modRot > 350);

  // Heroic velocity- & spine-driven tattered Arcane Violet cape + twin Solar Gold ribbons!
  // Blends spine-down vector (pelvis - chest) with -velocity so the cape ALWAYS streams behind his back
  // even when upside-down in a front-flip or backflip (never hanging over his forehead!)
  const spineDownX = j.pelvis.x - j.chest.x;
  const spineDownY = j.pelvis.y - j.chest.y;
  const rawTrailX = -velocity.x * 0.24 - faceSign * 92 + spineDownX * 0.55;
  const rawTrailY = -velocity.y * 0.18 + spineDownY * 1.15 + (isGrounded ? 42 : 0);
  const trailLen = Math.hypot(rawTrailX, rawTrailY);
  const capLen = clamp(trailLen, 126, 178);
  const tx = (rawTrailX / Math.max(1, trailLen)) * capLen;
  const ty = (rawTrailY / Math.max(1, trailLen)) * capLen;
  const px = -ty / capLen;
  const py = tx / capLen;
  const flutter = Math.sin(t * 16) * 8;
  const flutter2 = Math.cos(t * 21) * 7;

  // Cape anchor at shoulders/neck (j.chest) with sweeping hero billow matching Character Sheet 3/4 Action!
  const c0 = { x: j.chest.x - faceSign * 4, y: j.chest.y - 2 };
  const cMid = { x: c0.x + tx * 0.52 + px * flutter * 0.65, y: c0.y + ty * 0.52 + py * flutter * 0.65 };
  const cTipOuter = { x: c0.x + tx + px * (42 + flutter), y: c0.y + ty + py * (42 + flutter) };
  const cTipNotch1 = { x: c0.x + tx * 0.85 + px * (16 + flutter2), y: c0.y + ty * 0.85 + py * (16 + flutter2) };
  const cTipMid = { x: c0.x + tx * 1.05 - px * (2 - flutter * 0.5), y: c0.y + ty * 1.05 - py * (2 - flutter * 0.5) };
  const cTipNotch2 = { x: c0.x + tx * 0.86 - px * (22 - flutter2), y: c0.y + ty * 0.86 - py * (22 - flutter2) };
  const cTipInner = { x: c0.x + tx * 0.94 - px * (40 - flutter), y: c0.y + ty * 0.94 - py * (40 - flutter) };

  const capePath = `M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${(cMid.x + px * 28).toFixed(1)},${(cMid.y + py * 28).toFixed(1)} ${cTipOuter.x.toFixed(1)},${cTipOuter.y.toFixed(1)} L ${cTipNotch1.x.toFixed(1)},${cTipNotch1.y.toFixed(1)} L ${cTipMid.x.toFixed(1)},${cTipMid.y.toFixed(1)} L ${cTipNotch2.x.toFixed(1)},${cTipNotch2.y.toFixed(1)} L ${cTipInner.x.toFixed(1)},${cTipInner.y.toFixed(1)} Q ${(cMid.x - px * 22).toFixed(1)},${(cMid.y - py * 22).toFixed(1)} ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Z`;

  // Deep violet inner shadow fold for 3D cel-shaded depth
  const capeInnerFold = `M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${(cMid.x - px * 4).toFixed(1)},${(cMid.y - py * 4).toFixed(1)} ${cTipMid.x.toFixed(1)},${cTipMid.y.toFixed(1)} L ${cTipNotch2.x.toFixed(1)},${cTipNotch2.y.toFixed(1)} L ${cTipInner.x.toFixed(1)},${cTipInner.y.toFixed(1)} Q ${(cMid.x - px * 22).toFixed(1)},${(cMid.y - py * 22).toFixed(1)} ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Z`;

  const goldHemPath = `M ${cTipOuter.x.toFixed(1)},${cTipOuter.y.toFixed(1)} L ${cTipNotch1.x.toFixed(1)},${cTipNotch1.y.toFixed(1)} L ${cTipMid.x.toFixed(1)},${cTipMid.y.toFixed(1)} L ${cTipNotch2.x.toFixed(1)},${cTipNotch2.y.toFixed(1)} L ${cTipInner.x.toFixed(1)},${cTipInner.y.toFixed(1)}`;

  // Twin Solar Gold neck scarf ribbons streaming cleanly along cape direction
  const rib1 = {
    midX: c0.x + tx * 0.38 + px * (20 + flutter),
    midY: c0.y + ty * 0.38 + py * (20 + flutter),
    endX: c0.x + tx * 0.68 + px * (34 + flutter2),
    endY: c0.y + ty * 0.68 + py * (34 + flutter2),
  };
  const rib2 = {
    midX: c0.x + tx * 0.34 + px * (8 - flutter2),
    midY: c0.y + ty * 0.34 + py * (8 - flutter2),
    endX: c0.x + tx * 0.58 + px * (16 + flutter),
    endY: c0.y + ty * 0.58 + py * (16 + flutter),
  };

  return (
    <g>
      <defs>
        {/* Solar Gold head sphere gradient matching exact character sheet */}
        <radialGradient id={`${uid}-head-g`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFD24C" />
          <stop offset="52%" stopColor="#FFB020" />
          <stop offset="100%" stopColor="#E67E00" />
        </radialGradient>
        {/* Arcane Violet cape gradient */}
        <linearGradient id={`${uid}-cape-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="55%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
      </defs>

      {/* 1. Sakuga Tapered Gold-Violet Slash Ribbon */}
      <SlashRibbon
        pose={pose}
        subHistory={subHistory}
        coreColor="#FFFFFF"
        midColor="#FFB020"
        outerColor="#7C3AED"
        gradId={`${uid}-rib`}
      />

      {/* 2. Tattered Arcane Violet Cape (behind body!) + Solar Gold Hem Trim + Twin Gold Ribbons */}
      <g>
        {/* Twin flowing Solar Gold ribbons */}
        <path
          d={`M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${rib1.midX.toFixed(1)},${rib1.midY.toFixed(1)} ${rib1.endX.toFixed(1)},${rib1.endY.toFixed(1)}`}
          fill="none"
          stroke={INK}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <path
          d={`M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${rib1.midX.toFixed(1)},${rib1.midY.toFixed(1)} ${rib1.endX.toFixed(1)},${rib1.endY.toFixed(1)}`}
          fill="none"
          stroke="#FFB020"
          strokeWidth={5.5}
          strokeLinecap="round"
        />
        <path
          d={`M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${rib2.midX.toFixed(1)},${rib2.midY.toFixed(1)} ${rib2.endX.toFixed(1)},${rib2.endY.toFixed(1)}`}
          fill="none"
          stroke={INK}
          strokeWidth={9.5}
          strokeLinecap="round"
        />
        <path
          d={`M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${rib2.midX.toFixed(1)},${rib2.midY.toFixed(1)} ${rib2.endX.toFixed(1)},${rib2.endY.toFixed(1)}`}
          fill="none"
          stroke="#F59E0B"
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        {/* Tattered Arcane Violet Cape with 2-tone cel shadow fold */}
        <path d={capePath} fill={`url(#${uid}-cape-g)`} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
        <path d={capeInnerFold} fill="#4C1D95" opacity={0.55} />
        {/* Inner cape fold highlight line */}
        <path
          d={`M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${(cMid.x + px * 12).toFixed(1)},${(cMid.y + py * 12).toFixed(1)} ${cTipNotch1.x.toFixed(1)},${cTipNotch1.y.toFixed(1)}`}
          fill="none"
          stroke="#A78BFA"
          strokeWidth={3.4}
          strokeLinecap="round"
          opacity={0.55}
        />
        {/* Signature Solar Gold trim along tattered cape hem */}
        <path d={goldHemPath} fill="none" stroke="#FFB020" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* 3. Back Limbs (cooler Silver-Lavender `#CFC9EC` with `#14112B` ink outline) */}
      <CelLimb a={j.pelvis} b={j.kneeB} c={j.footB} fill="#CFC9EC" width={14} footDir={faceSign} grounded={isGrounded} />
      <CelLimb a={j.chest} b={j.elbowB} c={j.handB} fill="#CFC9EC" width={12.5} />

      {/* 4. Front Leg (crisp Silver Limb `#EDE9FE` with `#14112B` outline + grounded foot) */}
      <CelLimb a={j.pelvis} b={j.kneeF} c={j.footF} fill="#EDE9FE" width={14.5} footDir={faceSign} grounded={isGrounded} />

      {/* 5. Obsidian Tunic Torso (`#26243D`), Cross-Strap, Belt + Solar Gold Buckle & Split Tunic Hem! */}
      <g
        transform={`translate(${j.pelvis.x.toFixed(1)} ${j.pelvis.y.toFixed(1)}) rotate(${torsoAngleDeg.toFixed(1)}) scale(${(faceSign * fScale).toFixed(2)} 1)`}
      >
        {/* Split tunic bottom flap hugging hips */}
        <path
          d={`M -16,-10 L 16,-10 L 20,16 L 5,18 L 0,4 L -5,18 L -20,16 Z`}
          fill="#26243D"
          stroke={INK}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        {/* Main Obsidian Tunic chest */}
        <path
          d={`M -17,${(-torsoLen - 4).toFixed(1)} L 17,${(-torsoLen - 4).toFixed(1)} L 15,-6 L -15,-6 Z`}
          fill="#26243D"
          stroke={INK}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        {/* Subtle left chest highlight */}
        <path
          d={`M -11,${(-torsoLen + 2).toFixed(1)} L -3,${(-torsoLen + 2).toFixed(1)} L -5,-12 L -11,-12 Z`}
          fill="#3A375B"
          opacity={0.75}
        />
        {/* Diagonal baldric strap across chest (character sheet detail!) */}
        <line x1={-14} y1={-torsoLen + 4} x2={13} y2={-12} stroke="#1B182C" strokeWidth={6} strokeLinecap="round" />
        <line x1={-14} y1={-torsoLen + 4} x2={13} y2={-12} stroke="#3D3759" strokeWidth={2.5} strokeLinecap="round" />
        {/* Waist Belt + Solar Gold Square Buckle */}
        <rect x={-16} y={-14} width={32} height={9.5} rx={2.5} fill="#3F3654" stroke={INK} strokeWidth={3} />
        <rect x={-5.5} y={-15} width={11} height={11.5} rx={2} fill="#FFB020" stroke={INK} strokeWidth={2.6} />
        <rect x={-2} y={-11.5} width={4} height={4.5} rx={0.8} fill="#26243D" />
        {/* Arcane Violet draped collar scarf at neck */}
        <path
          d={`M -20,${(-torsoLen - 6).toFixed(1)} Q 0,${(-torsoLen + 14).toFixed(1)} 20,${(-torsoLen - 6).toFixed(1)} Q 16,${(-torsoLen - 16).toFixed(1)} 0,${(-torsoLen - 12).toFixed(1)} Q -16,${(-torsoLen - 16).toFixed(1)} -20,${(-torsoLen - 6).toFixed(1)} Z`}
          fill="#7C3AED"
          stroke={INK}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <path
          d={`M -13,${(-torsoLen - 5).toFixed(1)} Q 0,${(-torsoLen + 5).toFixed(1)} 13,${(-torsoLen - 5).toFixed(1)}`}
          fill="none"
          stroke="#A78BFA"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      </g>

      {/* 6. Rift Blade (exact verified weaponStart -> weaponEnd segment!) */}
      <RiftBladeGraphic joints={j} uid={uid} />

      {/* 7. Front Arm holding Rift Blade (`#EDE9FE` Silver Limb + `#14112B` ink outline + crisp fist) */}
      <CelLimb a={j.chest} b={j.elbowF} c={j.handF} fill="#EDE9FE" width={12.5} />
      <circle cx={j.handF.x} cy={j.handF.y} r={8.5} fill="#EDE9FE" stroke={INK} strokeWidth={3.2} />

      {/* 8. Flint's Iconic Solar-Gold Head (larger charismatic hero scale + fuller curved character-sheet flame tuft!) */}
      <g
        transform={`translate(${j.head.x.toFixed(1)} ${j.head.y.toFixed(1)}) rotate(${headAngleDeg.toFixed(1)}) scale(${(faceSign * fScale * scale * 1.15).toFixed(3)} ${(scale * 1.15).toFixed(3)})`}
      >
        {/* Main round head + iconic fuller curved top-left flame tuft (exact Character Sheet silhouette!) */}
        <path
          d="M -11,-22 C -16,-29 -19,-35 -18,-39 C -12,-37 -5,-32 1,-25 C 4,-28 7,-30 9,-31 C 9,-27 11,-23 14,-20 C 22,-14 26,-4 25,6 C 24,19 13,26 0,26 C -14,26 -25,15 -25,1 C -25,-9 -20,-18 -11,-22 Z"
          fill={`url(#${uid}-head-g)`}
          stroke={INK}
          strokeWidth={3.4}
          strokeLinejoin="round"
        />
        {/* Soft glossy top-left specular crescent (character sheet lighting!) */}
        <path
          d="M -15,-7 C -13,-16 -5,-20 2,-19"
          fill="none"
          stroke="#FFF5C2"
          strokeWidth={3.4}
          strokeLinecap="round"
          opacity={0.78}
        />
        {/* Warm bottom-right rim shadow */}
        <path
          d="M 19,4 C 18,14 9,21 -3,21"
          fill="none"
          stroke="#D96B00"
          strokeWidth={3.5}
          strokeLinecap="round"
          opacity={0.45}
        />

        {/* Dynamic Character-Sheet Facial Expressions (facing right in local head space!) */}
        {expression === "fierce" ? (
          // BATTLE FIERCE (clashes, slashes, X-lock, torpedo dash!)
          <g>
            {/* Steep furrowed brows */}
            <path d="M -5,-7 L 6,-2" fill="none" stroke={INK} strokeWidth={3.6} strokeLinecap="round" />
            <path d="M 19,-7 L 11,-2" fill="none" stroke={INK} strokeWidth={3.6} strokeLinecap="round" />
            {/* Intense eyes with crisp white glint */}
            <ellipse cx={2} cy={1} rx={3.3} ry={4.2} fill={INK} />
            <circle cx={3} cy={-0.6} r={1.2} fill="#FFFFFF" />
            <ellipse cx={14} cy={1} rx={3} ry={4.2} fill={INK} />
            <circle cx={14.8} cy={-0.6} r={1.2} fill="#FFFFFF" />
            {/* Grit-teeth shouting mouth */}
            <path d="M 0,10 Q 8,8 15,10 Q 16,17 8,17 Q 0,17 0,10 Z" fill="#4A1A2C" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
            <path d="M 2,11.5 L 13,11.5" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" />
          </g>
        ) : expression === "smirk" ? (
          // SMUG SMIRK (victory/guard settle!)
          <g>
            <path d="M -5,-5 L 5,-4" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
            <path d="M 11,-5 Q 16,-8 20,-5" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
            <ellipse cx={2} cy={1} rx={3.2} ry={3.2} fill={INK} />
            <circle cx={3} cy={0} r={1.1} fill="#FFFFFF" />
            <ellipse cx={14} cy={1} rx={2.9} ry={3.2} fill={INK} />
            <circle cx={14.8} cy={0} r={1.1} fill="#FFFFFF" />
            <path d="M 4,12 Q 11,13 15,9" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
          </g>
        ) : (
          // DETERMINED (default sharp martial focus!)
          <g>
            <path d="M -5,-7 L 5,-3" fill="none" stroke={INK} strokeWidth={3.3} strokeLinecap="round" />
            <path d="M 19,-7 L 11,-3" fill="none" stroke={INK} strokeWidth={3.3} strokeLinecap="round" />
            <ellipse cx={2} cy={1} rx={3.2} ry={4.2} fill={INK} />
            <circle cx={3} cy={-0.6} r={1.2} fill="#FFFFFF" />
            <ellipse cx={14} cy={1} rx={2.9} ry={4.2} fill={INK} />
            <circle cx={14.8} cy={-0.6} r={1.2} fill="#FFFFFF" />
            <path d="M 3,11 Q 9,14 14,11" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
};

/* ============================================================ 2. MATCHING SHADOW WARDEN RIG (CEL-SHADED RIFT SPEAR RIVAL!) */
export const WardenCharacter: React.FC<{
  pose: StickPose;
  velocity: Vec2;
  t: number;
  eyeFlare?: number; // 0..1 extra crimson eye intensity on clashes
  scale?: number;
  subHistory?: { start: Vec2; end: Vec2; hilt: Vec2; upright: boolean }[];
  uid?: string;
}> = ({ pose, velocity, t, eyeFlare = 0, scale = 1.15, subHistory = [], uid = "warden" }) => {
  const j = solveStickWorld(pose, "spear", scale);
  const faceSign = pose.facing >= 0 ? 1 : -1;
  const fScale = Math.max(0.45, Math.abs(pose.facing));

  const torsoAngleDeg = (Math.atan2(j.chest.y - j.pelvis.y, j.chest.x - j.pelvis.x) * 180) / Math.PI + 90;
  const torsoLen = Math.hypot(j.chest.x - j.pelvis.x, j.chest.y - j.pelvis.y);
  const headAngleDeg = (Math.atan2(j.head.y - j.chest.y, j.head.x - j.chest.x) * 180) / Math.PI + 90;

  // Velocity-driven tattered Crimson Scarf streaming behind Warden's neck!
  const rawTrailX = -velocity.x * 0.24 - faceSign * 70;
  const rawTrailY = -velocity.y * 0.2 + 38;
  const tLen = Math.hypot(rawTrailX, rawTrailY);
  const scarfLen = clamp(tLen, 72, 132);
  const tx = (rawTrailX / Math.max(1, tLen)) * scarfLen;
  const ty = (rawTrailY / Math.max(1, tLen)) * scarfLen;
  const flutter = Math.sin(t * 18 + 1.5) * 9;
  const flutter2 = Math.cos(t * 23) * 7;

  const s0 = { x: j.chest.x - faceSign * 3, y: j.chest.y - 3 };
  const s1Mid = { x: s0.x + tx * 0.5, y: s0.y + ty * 0.45 + flutter };
  const s1End = { x: s0.x + tx, y: s0.y + ty * 0.85 - flutter2 };
  const s2End = { x: s0.x + tx * 0.78, y: s0.y + ty * 1.15 + flutter };

  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-head-g`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#3B335C" />
          <stop offset="58%" stopColor="#231E3A" />
          <stop offset="100%" stopColor="#120F24" />
        </radialGradient>
      </defs>

      {/* 1. Sakuga Tapered Crimson-Violet Spear Ribbon */}
      <SlashRibbon
        pose={pose}
        subHistory={subHistory}
        coreColor="#FFFFFF"
        midColor="#FF4D5A"
        outerColor="#9333EA"
        gradId={`${uid}-rib`}
      />

      {/* 2. Velocity-Driven Flowing Crimson Scarf Tails (behind body!) */}
      <g>
        <path
          d={`M ${s0.x.toFixed(1)},${s0.y.toFixed(1)} Q ${s1Mid.x.toFixed(1)},${s1Mid.y.toFixed(1)} ${s1End.x.toFixed(1)},${s1End.y.toFixed(1)}`}
          fill="none"
          stroke={INK}
          strokeWidth={18}
          strokeLinecap="round"
        />
        <path
          d={`M ${s0.x.toFixed(1)},${s0.y.toFixed(1)} Q ${s1Mid.x.toFixed(1)},${s1Mid.y.toFixed(1)} ${s1End.x.toFixed(1)},${s1End.y.toFixed(1)}`}
          fill="none"
          stroke="#E11D48"
          strokeWidth={11}
          strokeLinecap="round"
        />
        <path
          d={`M ${s0.x.toFixed(1)},${s0.y.toFixed(1)} Q ${(s1Mid.x * 0.98 + s0.x * 0.02).toFixed(1)},${(s1Mid.y + 14).toFixed(1)} ${s2End.x.toFixed(1)},${s2End.y.toFixed(1)}`}
          fill="none"
          stroke={INK}
          strokeWidth={13}
          strokeLinecap="round"
        />
        <path
          d={`M ${s0.x.toFixed(1)},${s0.y.toFixed(1)} Q ${(s1Mid.x * 0.98 + s0.x * 0.02).toFixed(1)},${(s1Mid.y + 14).toFixed(1)} ${s2End.x.toFixed(1)},${s2End.y.toFixed(1)}`}
          fill="none"
          stroke="#BE123C"
          strokeWidth={7}
          strokeLinecap="round"
        />
      </g>

      {/* 3. Back Limbs (deep obsidian-indigo `#25203B` + `#14112B` ink outline) */}
      <CelLimb a={j.pelvis} b={j.kneeB} c={j.footB} fill="#25203B" width={14} footDir={faceSign} grounded={pose.y >= 776} />
      <CelLimb a={j.chest} b={j.elbowB} c={j.handB} fill="#25203B" width={12.5} />

      {/* 4. Front Leg (sleek slate-indigo `#3A3359` + grounded combat boot) */}
      <CelLimb a={j.pelvis} b={j.kneeF} c={j.footF} fill="#3A3359" width={14.5} footDir={faceSign} grounded={pose.y >= 776} />

      {/* 5. Shadow Warden Armored Tunic, Crimson Sash & Collar */}
      <g
        transform={`translate(${j.pelvis.x.toFixed(1)} ${j.pelvis.y.toFixed(1)}) rotate(${torsoAngleDeg.toFixed(1)}) scale(${(faceSign * fScale).toFixed(2)} 1)`}
      >
        {/* Split armored coat skirt */}
        <path
          d="M -17,-10 L 17,-10 L 22,19 L 7,17 L 0,4 L -7,17 L -22,19 Z"
          fill="#1D1930"
          stroke={INK}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        {/* Main dark chest armor */}
        <path
          d={`M -18,${(-torsoLen - 4).toFixed(1)} L 18,${(-torsoLen - 4).toFixed(1)} L 15,-6 L -15,-6 Z`}
          fill="#282240"
          stroke={INK}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        {/* Crisp crimson armor trim V on chest */}
        <polyline
          points={`-12,${(-torsoLen + 4).toFixed(1)} 0,${(-torsoLen * 0.45).toFixed(1)} 12,${(-torsoLen + 4).toFixed(1)}`}
          fill="none"
          stroke="#FF4D5A"
          strokeWidth={3.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Waist sash + silver buckle */}
        <rect x={-16} y={-14} width={32} height={9} rx={2.5} fill="#B91C3A" stroke={INK} strokeWidth={3} />
        <polygon points="0,-16 6,-9.5 0,-3 -6,-9.5" fill="#CBD5E1" stroke={INK} strokeWidth={2.4} />
        {/* Crimson scarf neck wrap */}
        <path
          d={`M -20,${(-torsoLen - 6).toFixed(1)} Q 0,${(-torsoLen + 13).toFixed(1)} 20,${(-torsoLen - 6).toFixed(1)} Q 16,${(-torsoLen - 16).toFixed(1)} 0,${(-torsoLen - 12).toFixed(1)} Q -16,${(-torsoLen - 16).toFixed(1)} -20,${(-torsoLen - 6).toFixed(1)} Z`}
          fill="#E11D48"
          stroke={INK}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
      </g>

      {/* 6. Rift Spear (exact verified weaponStart -> weaponEnd segment!) */}
      <RiftSpearGraphic joints={j} uid={uid} />

      {/* 7. Front Arm holding Rift Spear */}
      <CelLimb a={j.chest} b={j.elbowF} c={j.handF} fill="#3A3359" width={12.5} />
      <circle cx={j.handF.x} cy={j.handF.y} r={8.5} fill="#3A3359" stroke={INK} strokeWidth={3.2} />

      {/* 8. Shadow Warden Horned Head + Glowing Crimson Eyes */}
      <g
        transform={`translate(${j.head.x.toFixed(1)} ${j.head.y.toFixed(1)}) rotate(${headAngleDeg.toFixed(1)}) scale(${(faceSign * fScale * scale).toFixed(3)} ${scale.toFixed(3)})`}
      >
        {/* Sleek swept-back shadow horns */}
        <path
          d="M -10,-18 C -16,-30 -24,-37 -28,-38 C -21,-33 -17,-25 -15,-14 Z"
          fill="#2D264A"
          stroke={INK}
          strokeWidth={3.4}
          strokeLinejoin="round"
        />
        <path
          d="M 4,-22 C 0,-34 -7,-41 -13,-43 C -6,-36 -2,-27 -2,-17 Z"
          fill="#3E3563"
          stroke={INK}
          strokeWidth={3.4}
          strokeLinejoin="round"
        />
        {/* Clean round obsidian head */}
        <circle cx={0} cy={0} r={24.5} fill={`url(#${uid}-head-g)`} stroke={INK} strokeWidth={3.6} />
        {/* Cool violet rim specular */}
        <path d="M -15,-8 C -12,-17 -4,-21 4,-19" fill="none" stroke="#6D5CA8" strokeWidth={3} strokeLinecap="round" opacity={0.65} />
        {/* Glowing slanted crimson combat eyes */}
        <polygon points="-2,-5 8,-1 6,4 -3,1" fill="#FF3B5C" opacity={0.45 + eyeFlare * 0.4} transform="scale(1.18)" />
        <polygon points="-1,-4 7,-1 5,3 -2,1" fill="#FF4D6D" />
        <polygon points="1,-2.5 5,-0.8 4,1.2 0,0.4" fill="#FFFFFF" />
        <polygon points="11,-1 19,-4 18,1 12,3" fill="#FF4D6D" />
        <polygon points="12.5,-0.8 17,-2.5 16.5,0.4 13,1.2" fill="#FFFFFF" />
      </g>
    </g>
  );
};
