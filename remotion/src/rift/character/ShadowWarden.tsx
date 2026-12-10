import React from "react";
import { rift } from "../brand/tokens";
import { clamp, hash, mix, solveIK2, useUid, type Vec2 } from "../engine/math";
import type { WardenState } from "../engine/keyframes";

/**
 * The Shadow Warden — Painterly Mythic Dark-Fantasy Boss (Visual Overhaul v2).
 * Replaces wireframe polygons with volumetric multi-stop charcoal-obsidian shading,
 * soft backlit golden-violet rim highlights, billowing shadow flame plumes,
 * sculpted demonic horned skull-mask with glowing energy eye-trails,
 * muscular tapered forearms with 4 curved hooked talons, and keyframed combat acting.
 */
export const ShadowWarden: React.FC<{
  state: WardenState;
  scale?: number;
  t: number;
}> = ({ state, scale = 1.06, t }) => {
  const u = useUid();
  const em = clamp(state.emerge);
  const sh = clamp(state.shatter);
  if (em <= 0.01 || sh >= 0.99) return null;

  const hover = Math.sin(t * 2.9) * 14;
  const shoulderL: Vec2 = { x: -138, y: -350 + hover };
  const shoulderR: Vec2 = { x: 138, y: -350 + hover };
  const armL = solveIK2(shoulderL, state.claw, 178, 190, -1);
  const armR = solveIK2(shoulderR, state.offClaw, 160, 170, 1);

  const clawAng = (Math.atan2(armL.end.y - armL.mid.y, armL.end.x - armL.mid.x) * 180) / Math.PI;
  const offClawAng = (Math.atan2(armR.end.y - armR.mid.y, armR.end.x - armR.mid.x) * 180) / Math.PI;
  const bodyOpacity = em * (1 - Math.pow(sh, 1.45));

  // Organic curved muscular-obsidian arm silhouette between two joints
  const organicLimb = (a: Vec2, b: Vec2, r0: number, r1: number): string => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const bulge = Math.max(r0, r1) * 1.16;
    return `M ${(a.x + nx * r0).toFixed(1)},${(a.y + ny * r0).toFixed(1)} Q ${(mx + nx * bulge).toFixed(1)},${(my + ny * bulge).toFixed(1)} ${(b.x + nx * r1).toFixed(1)},${(b.y + ny * r1).toFixed(1)} L ${(b.x - nx * r1).toFixed(1)},${(b.y - ny * r1).toFixed(1)} Q ${(mx - nx * (bulge * 0.78)).toFixed(1)},${(my - ny * (bulge * 0.78)).toFixed(1)} ${(a.x - nx * r0).toFixed(1)},${(a.y - ny * r0).toFixed(1)} Z`;
  };

  return (
    <g
      transform={`translate(${state.x.toFixed(1)} ${(state.y + (1 - em) * 130).toFixed(1)}) scale(${(scale * mix(0.66, 1, em)).toFixed(3)})`}
      opacity={bodyOpacity}
    >
      <defs>
        <radialGradient id={`swVol${u}`} cx="42%" cy="28%" r="76%">
          <stop offset="0%" stopColor="#35205E" />
          <stop offset="44%" stopColor="#160D2E" />
          <stop offset="82%" stopColor="#080514" />
          <stop offset="100%" stopColor="#030208" />
        </radialGradient>
        <linearGradient id={`swArmor${u}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#462C7A" />
          <stop offset="35%" stopColor="#1D123A" />
          <stop offset="100%" stopColor="#090616" />
        </linearGradient>
        <linearGradient id={`swSmoke${u}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#190C36" stopOpacity={0.92} />
          <stop offset="65%" stopColor="#090517" stopOpacity={0.68} />
          <stop offset="100%" stopColor="#05030D" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`swCore${u}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={rift.pureWhite} />
          <stop offset="28%" stopColor={state.heartCrack > 0.25 ? rift.solarGoldLight : "#E9D5FF"} />
          <stop offset="62%" stopColor={state.heartCrack > 0.25 ? rift.solarGold : rift.arcaneViolet} />
          <stop offset="100%" stopColor={rift.arcaneVioletDeep} stopOpacity={0} />
        </radialGradient>
        <filter id={`swBlur${u}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <filter id={`swBloom${u}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="9" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Soft dark-violet phantom mist enveloping the colossus */}
      <ellipse cx={0} cy={-290 + hover} rx={290} ry={330} fill="#1E0A40" opacity={0.55} filter={`url(#swBlur${u})`} />

      {/* Rising shadow flame wisps drifting off the Warden's back */}
      <g opacity={0.72} filter={`url(#swBlur${u})`}>
        {Array.from({ length: 7 }, (_, i) => {
          const wx = -150 + i * 50;
          const drift = Math.sin(t * 4.2 + i * 1.3) * 28;
          const rise = (t * 90 + i * 47) % 160;
          return (
            <ellipse
              key={i}
              cx={wx + drift}
              cy={-420 - rise + hover}
              rx={38 + (i % 3) * 14}
              ry={58 + (i % 2) * 22}
              fill={i % 2 ? "#3B1378" : "#110824"}
              opacity={1 - rise / 170}
            />
          );
        })}
      </g>

      {/* Secondary Armored Arm (behind torso) */}
      <g opacity={0.9}>
        <path d={organicLimb(shoulderR, armR.mid, 32, 22)} fill={`url(#swArmor${u})`} />
        <path d={organicLimb(armR.mid, armR.end, 24, 15)} fill={`url(#swArmor${u})`} />
        <g transform={`translate(${armR.end.x.toFixed(1)} ${armR.end.y.toFixed(1)}) rotate(${offClawAng.toFixed(1)})`}>
          {[-18, 0, 18].map((dy, i) => (
            <path key={i} d={`M 0,${dy - 7} Q 38,${dy - 12} 72,${dy + 6} Q 36,${dy + 4} 0,${dy + 8} Z`} fill="#120A26" />
          ))}
        </g>
      </g>

      {/* Whole Torso + Crowned Skull tilting organically with combat keyframes! */}
      <g transform={`translate(0 ${hover.toFixed(1)}) rotate(${state.torsoTilt.toFixed(1)} 0 -220)`}>
        {/* Flowing misty lower shadow cloak (organic S-curves fading cleanly into mist) */}
        {Array.from({ length: 9 }, (_, i) => {
          const sx = -132 + i * 33;
          const w1 = Math.sin(t * 4.6 + i * 0.9) * 24;
          const w2 = Math.cos(t * 3.8 + i * 1.4) * 34;
          return (
            <path
              key={i}
              d={`M ${sx - 26},-190 C ${sx - 20 + w1},-105 ${sx + w2},-40 ${sx + w2 * 1.15},44 C ${sx + 16 + w1},-35 ${sx + 24},-100 ${sx + 26},-190 Z`}
              fill={`url(#swSmoke${u})`}
            />
          );
        })}

        {/* Broad Sculpted Mythic Obsidian Torso (soft backlit rim, NO harsh wireframe stroke!) */}
        <path
          d="M -166,-392 C -120,-462 -52,-468 0,-454 C 52,-468 120,-462 166,-392 C 154,-312 132,-242 96,-162 C 56,-116 24,-96 0,-92 C -24,-96 -56,-116 -96,-162 C -132,-242 -154,-312 -166,-392 Z"
          fill={`url(#swVol${u})`}
        />

        {/* Sculpted Layered Obsidian Rib-Cage & Mantle Armor Plates (painterly shading + golden-violet rim highlights) */}
        <path d="M -212,-348 C -196,-432 -136,-468 -86,-452 L -96,-344 C -144,-324 -184,-328 -212,-348 Z" fill={`url(#swArmor${u})`} />
        <path d="M 212,-348 C 196,-432 136,-468 86,-452 L 96,-344 C 144,-324 184,-328 212,-348 Z" fill={`url(#swArmor${u})`} />
        {/* Rim-light catch on upper shoulder crests */}
        <path d="M -204,-354 C -186,-426 -136,-458 -92,-448" fill="none" stroke={rift.solarGoldLight} strokeWidth={3.5} opacity={0.55} strokeLinecap="round" />
        <path d="M 204,-354 C 186,-426 136,-458 92,-448" fill="none" stroke={rift.arcaneVioletGlow} strokeWidth={3.5} opacity={0.65} strokeLinecap="round" />

        {/* Rib armor segments framing the glowing Crystal Heart */}
        <path d="M -138,-354 C -82,-332 -52,-306 -38,-278 L -58,-244 C -94,-266 -118,-296 -132,-324 Z" fill={`url(#swArmor${u})`} />
        <path d="M 138,-354 C 82,-332 52,-306 38,-278 L 58,-244 C 94,-266 118,-296 132,-324 Z" fill={`url(#swArmor${u})`} />
        <path d="M -104,-242 C -64,-226 -42,-206 -28,-184 L -44,-158 C -74,-176 -92,-196 -100,-218 Z" fill={`url(#swArmor${u})`} />
        <path d="M 104,-242 C 64,-226 42,-206 28,-184 L 44,-158 C 74,-176 92,-196 100,-218 Z" fill={`url(#swArmor${u})`} />

        {/* Glowing Arcane Fissure Veins pulsing inside the dark armor */}
        <path
          d="M -104,-346 L -48,-296 L -62,-234 M 104,-346 L 48,-296 L 62,-234 M -36,-180 L 0,-244 L 36,-180"
          fill="none"
          stroke={state.heartCrack > 0.2 ? rift.solarGoldLight : rift.arcaneVioletLight}
          strokeWidth={3.2 + state.heartCrack * 3.5}
          filter={`url(#swBloom${u})`}
          opacity={0.78}
        />

        {/* Exposed Glowing Arcane Crystal Heart */}
        <g filter={`url(#swBloom${u})`}>
          <circle cx={0} cy={-268} r={62 + Math.sin(t * 8.5) * 7 + state.heartCrack * 26} fill={`url(#swCore${u})`} />
          <polygon
            points="0,-322 34,-268 0,-214 -34,-268"
            fill={state.heartCrack > 0.25 ? rift.solarGoldLight : "#E9D5FF"}
            opacity={0.95}
          />
          <polygon points="0,-306 16,-268 0,-230 -16,-268" fill={rift.pureWhite} opacity={0.9} />
          {state.heartCrack > 0.08 ? (
            <path d="M -26,-282 L 4,-268 L -12,-240 M 24,-280 L 2,-264 L 20,-234" stroke={rift.ink} strokeWidth={4.5} fill="none" />
          ) : null}
        </g>

        {/* Sculpted Demonic Horned Head + Blazing Eye-Trails */}
        <g transform={`translate(0 -468) rotate(${state.headPitch.toFixed(1)})`}>
          {/* Sweeping Curved Crescent Horns with rim shine */}
          <path d="M -36,-12 C -94,-56 -126,-122 -96,-168 C -90,-116 -60,-70 -16,-44 Z" fill={`url(#swArmor${u})`} />
          <path d="M 36,-12 C 94,-56 126,-122 96,-168 C 90,-116 60,-70 16,-44 Z" fill={`url(#swArmor${u})`} />
          <path d="M -96,-164 C -114,-120 -88,-66 -38,-22" fill="none" stroke={rift.solarGoldLight} strokeWidth={3} opacity={0.55} />
          <path d="M 96,-164 C 114,-120 88,-66 38,-22" fill="none" stroke={rift.arcaneVioletGlow} strokeWidth={3} opacity={0.6} />
          {/* Crown Spires */}
          <polygon points="0,-106 16,-46 -16,-46" fill={`url(#swArmor${u})`} />
          {/* Sculpted Shadow Skull Mask */}
          <path d="M 0,-70 C 32,-62 56,-34 52,0 C 46,32 24,54 0,68 C -24,54 -46,32 -52,0 C -56,-34 -32,-62 0,-70 Z" fill={`url(#swVol${u})`} />
          {/* Blazing Slanted Crimson-White Eyes with streaming flame wisps! */}
          <g filter={`url(#swBloom${u})`} opacity={clamp(0.85 + state.rage * 0.3)}>
            <path d="M -42,-16 L -7,-2 L -15,12 L -38,3 Z" fill={rift.crimsonEye} />
            <path d="M 42,-16 L 7,-2 L 15,12 L 38,3 Z" fill={rift.crimsonEye} />
            <path d="M -34,-10 L -11,-1 L -16,6 L -31,1 Z" fill={rift.pureWhite} />
            <path d="M 34,-10 L 11,-1 L 16,6 L 31,1 Z" fill={rift.pureWhite} />
            {/* Flame eye trails streaming upward in rage */}
            <path d={`M -38,-12 Q -64,${-34 + Math.sin(t * 14) * 8} -84,-44`} fill="none" stroke={rift.crimsonEye} strokeWidth={4.5} strokeLinecap="round" opacity={0.75} />
            <path d={`M 38,-12 Q 64,${-34 + Math.cos(t * 14) * 8} 84,-44`} fill="none" stroke={rift.crimsonEye} strokeWidth={4.5} strokeLinecap="round" opacity={0.75} />
          </g>
        </g>

        {/* White-gold hit flash wash when struck by Flint! */}
        {state.hitFlash > 0.05 ? (
          <ellipse cx={0} cy={-280} rx={170} ry={220} fill={rift.solarGoldLight} opacity={state.hitFlash * 0.45} filter={`url(#swBlur${u})`} style={{ mixBlendMode: "screen" }} />
        ) : null}
      </g>

      {/* Primary Massive Muscular-Obsidian Slamming Arm + 4 Curved Razor Talons */}
      <g>
        <path d={organicLimb(shoulderL, armL.mid, 38, 26)} fill={`url(#swArmor${u})`} />
        {/* Jagged elbow crest */}
        <path d={`M ${armL.mid.x - 12},${armL.mid.y - 18} L ${armL.mid.x + 36},${armL.mid.y - 44} L ${armL.mid.x + 14},${armL.mid.y + 18} Z`} fill="#241547" />
        <path d={organicLimb(armL.mid, armL.end, 30, 19)} fill={`url(#swArmor${u})`} />
        {/* Rim highlight along upper forearm */}
        <line x1={armL.mid.x} y1={armL.mid.y - 16} x2={armL.end.x} y2={armL.end.y - 12} stroke={rift.arcaneVioletGlow} strokeWidth={3} opacity={0.55} strokeLinecap="round" />

        {/* Massive Curved Monster Talons aligned to forearm */}
        <g transform={`translate(${armL.end.x.toFixed(1)} ${armL.end.y.toFixed(1)}) rotate(${clawAng.toFixed(1)})`}>
          <circle cx={0} cy={0} r={24} fill="#170E30" />
          {[-24, -8, 10, 26].map((dy, i) => (
            <path
              key={i}
              d={`M 6,${dy - 8} Q 54,${dy - 16} 98,${dy + 10} Q 50,${dy + 4} 6,${dy + 9} Z`}
              fill="#0E0820"
              stroke={rift.arcaneVioletLight}
              strokeWidth={2}
              strokeLinejoin="round"
            />
          ))}
        </g>
      </g>

      {/* Flying Shatter Crystal Shards when Flint breaks the Warden! */}
      {sh > 0.02 ? (
        <g filter={`url(#swBloom${u})`}>
          {Array.from({ length: 32 }, (_, i) => {
            const ang = (i / 32) * Math.PI * 2 + hash(i, 7) * 0.4;
            const d = mix(24, 720, sh) * (0.45 + hash(i, 9) * 0.9);
            const sx = Math.cos(ang) * d;
            const sy = -270 + Math.sin(ang) * d;
            const sz = 16 + hash(i, 11) * 32;
            return (
              <polygon
                key={i}
                points={`0,${-sz} ${sz * 0.55},0 0,${sz} ${-sz * 0.55},0`}
                fill={i % 3 === 0 ? rift.solarGoldLight : i % 2 === 0 ? rift.arcaneVioletLight : "#160E2E"}
                transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${(sh * 460 + i * 33).toFixed(1)})`}
                opacity={1 - sh}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};
