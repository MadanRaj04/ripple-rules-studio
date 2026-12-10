import React from "react";
import { DepthPlane, useRiftCamera } from "../engine/camera";
import { clamp, hash, useUid } from "../engine/math";

/**
 * Biome 3 — 7-Plane 2.5D Environment: "Bioluminescent Crystal Sanctum Forest".
 *
 * Enchanted emerald-teal, solar-gold & arcane-amethyst woodland with:
 *  - Plane 0 (0.16): Deep midnight-teal canopy sky, glowing crescent moon, blurred bioluminescent nebula
 *  - Plane 1 (0.34): Colossal ancient canopy tree trunks & glowing mushroom cliffs in emerald mist
 *  - Plane 2 (0.56): Twisting cel-shaded sanctum trees, swaying luminous willow vines, diagonal sunbeams
 *  - Plane 3 (0.80): Mossy runestone ruins, giant glowing emerald/amethyst crystal clusters & fairy lanterns
 *  - Plane 4 (1.00): 2.5D perspective ancient mossy stone-and-root walkway (contact plane y = 780) + hero slot
 *  - Plane 5 (1.34): Out-of-focus foreground gnarled branches, hanging luminous vine curtains & ferns
 *  - Plane 6 (1.56): Drifting glowing golden-mint fireflies & forest spore bokeh
 */

export type WhisperingCrystalForest25DProps = {
  t: number;
  bgBlur?: number;
  midBlur?: number;
  heroBlur?: number;
  fgBlur?: number;
  hideDefaultFgPillars?: boolean;
  foregroundExtra?: React.ReactNode;
  windX?: number;
  children?: React.ReactNode;
};

const INK = "#0D1A26";

/** Reusable glowing bioluminescent mushroom cluster */
const GlowMushroom: React.FC<{ x: number; y: number; scale?: number; teal?: boolean; uid: string }> = ({
  x,
  y,
  scale = 1,
  teal = true,
  uid,
}) => {
  const cap = teal ? "#2DD4BF" : "#C084FC";
  const light = teal ? "#CCFBF1" : "#F5D0FE";
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={-26} rx={52} ry={34} fill={cap} opacity={0.28} filter={`url(#${uid}-mglow)`} />
      <path d="M -10,8 C -12,-14 -8,-28 -4,-34 L 8,-34 C 10,-26 12,-12 12,8 Z" fill="#D8F3EC" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <path d="M -38,-22 C -34,-54 34,-56 40,-22 C 20,-14 -20,-14 -38,-22 Z" fill={cap} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
      <ellipse cx={-12} cy={-36} rx={9} ry={5} fill={light} opacity={0.8} />
      <ellipse cx={14} cy={-32} rx={6} ry={4} fill={light} opacity={0.75} />
    </g>
  );
};

/** 2.5D Perspective Ancient Mossy Stone Forest Walkway (Plane 4, depth = 1.0, soles at y = 780) */
const ForestStonePath: React.FC<{ t: number; uid: string }> = ({ t, uid }) => {
  const { cam } = useRiftCamera();
  const vpX = 960 + (cam.x - 960) * 0.45;
  const vpY = 470;
  const TOP = 738;
  const BOT = 846;
  const LEFT = -680;
  const RIGHT = 2680;
  const seamXs = Array.from({ length: 22 }, (_, i) => -520 + i * 144);
  const pulse = 0.72 + Math.sin(t * 2.8) * 0.24;

  return (
    <g>
      {/* Mossy earthen bank & tangled roots plunging below the path */}
      <rect x={LEFT} y={BOT - 18} width={RIGHT - LEFT} height={460} fill={`url(#${uid}-earth)`} />
      {/* Carved mossy stone curb edge */}
      <rect x={LEFT} y={BOT - 24} width={RIGHT - LEFT} height={30} fill="#132A38" stroke={INK} strokeWidth={4.2} />
      <path
        d={`M ${LEFT},${BOT - 22} Q -180,${BOT - 8} 120,${BOT - 20} Q 540,${BOT - 4} 960,${BOT - 22} Q 1420,${BOT - 6} 1860,${BOT - 20} Q 2280,${BOT - 8} ${RIGHT},${BOT - 22}`}
        fill="none"
        stroke="#2DD4BF"
        strokeWidth={4}
        opacity={0.55}
      />

      {/* Main 2.5D mossy stone walkway */}
      <rect x={LEFT} y={TOP} width={RIGHT - LEFT} height={BOT - 24 - TOP} fill={`url(#${uid}-path)`} stroke={INK} strokeWidth={4} />
      <line x1={LEFT} y1={TOP + 2} x2={RIGHT} y2={TOP + 2} stroke="#5EEAD4" strokeWidth={3.2} opacity={0.58} />

      <g clipPath={`url(#${uid}-path-clip)`}>
        {seamXs.map((sx, idx) => {
          const dx = sx - vpX;
          const dy = BOT - 24 - vpY;
          const ratioTop = (TOP - vpY) / dy;
          const topX = vpX + dx * ratioTop;
          return (
            <g key={idx}>
              <line x1={topX} y1={TOP} x2={sx} y2={BOT - 24} stroke={INK} strokeWidth={2.8} opacity={0.62} />
              <line x1={topX + 3} y1={TOP} x2={sx + 4} y2={BOT - 24} stroke="#2DD4BF" strokeWidth={1.6} opacity={0.28} />
            </g>
          );
        })}

        {/* Glowing inlaid druidic rune ribbon down center of path */}
        <rect x={LEFT} y={774} width={RIGHT - LEFT} height={7} fill="#14B8A6" opacity={0.35 * pulse} />
        <rect x={LEFT} y={776} width={RIGHT - LEFT} height={3} fill="#FFF3B0" opacity={0.58 * pulse} />

        {/* Soft dappled golden & emerald canopy light pools */}
        <g filter={`url(#${uid}-fPoolBlur)`} style={{ mixBlendMode: "screen" }}>
          <ellipse cx={540} cy={780} rx={200} ry={24} fill="#FFF3B0" opacity={0.26} />
          <ellipse cx={1140} cy={780} rx={250} ry={26} fill="#5EEAD4" opacity={0.3} />
        </g>
      </g>
    </g>
  );
};

export const WhisperingCrystalForest25D: React.FC<WhisperingCrystalForest25DProps> = ({
  t,
  bgBlur = 0,
  midBlur = 0,
  heroBlur = 0,
  fgBlur = 4.6,
  hideDefaultFgPillars = false,
  foregroundExtra,
  windX = 32,
  children,
}) => {
  const u = useUid();

  const fireflies = Array.from({ length: 42 }, (_, i) => {
    const sx = -420 + hash(i, 7) * 2800;
    const sy = -120 + hash(i, 13) * 1020;
    const driftX = Math.sin(t * (0.9 + hash(i, 17) * 1.1) + i) * 48 + t * windX * 0.25;
    const driftY = Math.cos(t * (1.1 + hash(i, 23) * 1.2) + i * 2) * 36;
    const r = 3.2 + hash(i, 31) * 5.2;
    const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3.4 + i * 1.7));
    return { x: ((sx + driftX) % 2800 + 2800) % 2800 - 420, y: sy + driftY, r, glow, gold: hash(i, 37) > 0.45 };
  });

  return (
    <>
      {/* ==================== PLANE 0 (depth 0.16): ENCHANTED CANOPY SKY & CRESCENT MOON ==================== */}
      <DepthPlane depth={0.16} blur={bgBlur * 1.15}>
        <div
          style={{
            position: "absolute",
            left: -760,
            top: -540,
            width: 3440,
            height: 2160,
            background: "linear-gradient(180deg, #030D17 0%, #092034 34%, #11384D 66%, #0B2538 100%)",
          }}
        />
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <filter id={`${u}-nebBlur`} x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="34" />
            </filter>
            <radialGradient id={`${u}-fMoon`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#CCFBF1" stopOpacity={0.8} />
              <stop offset="40%" stopColor="#2DD4BF" stopOpacity={0.34} />
              <stop offset="100%" stopColor="#092034" stopOpacity={0} />
            </radialGradient>
          </defs>

          {/* Soft bioluminescent emerald/violet forest sky nebula */}
          <g filter={`url(#${u}-nebBlur)`}>
            <ellipse cx={620} cy={220} rx={680} ry={160} fill="#14B8A6" opacity={0.28} />
            <ellipse cx={1420} cy={260} rx={580} ry={150} fill="#7C3AED" opacity={0.24} />
          </g>

          {/* Pale enchanted moon peeking above the forest canopy */}
          <g transform="translate(1160 140)">
            <circle r={240} fill={`url(#${u}-fMoon)`} style={{ mixBlendMode: "screen" }} />
            <circle r={82} fill="#ECFDF5" opacity={0.94} />
            <circle cx={24} cy={-10} r={74} fill="#0A2336" opacity={0.78} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 1 (depth 0.34): COLOSSAL ANCIENT TREES & EMERALD FOG ==================== */}
      <DepthPlane depth={0.34} blur={bgBlur}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-fMist`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F3547" stopOpacity={0} />
              <stop offset="65%" stopColor="#134E5E" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#081C29" stopOpacity={0.92} />
            </linearGradient>
          </defs>

          {/* Colossal distant canopy tree trunks */}
          {[-420, -60, 340, 740, 1180, 1580, 1980, 2360].map((tx, i) => (
            <g key={i} transform={`translate(${tx} 0)`}>
              <path
                d={`M -68,940 C -58,580 -54,180 -88,-320 L 82,-320 C 56,180 62,580 78,940 Z`}
                fill="#0B2233"
                stroke={INK}
                strokeWidth={3.6}
              />
              {/* Rim highlight */}
              <path d="M 38,-320 C 30,180 34,580 50,940 L 76,940 C 62,580 56,180 82,-320 Z" fill="#174459" opacity={0.62} />
              {/* Glowing sap runes */}
              <path d="M -8,140 L -8,360 M 14,420 L 14,560" stroke="#2DD4BF" strokeWidth={3.5} opacity={0.45} strokeLinecap="round" />
            </g>
          ))}

          <rect x={-720} y={480} width={3360} height={680} fill={`url(#${u}-fMist)`} />
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 2 (depth 0.56): SANCTUM TREES, SWAYING VINES & CANOPY GOD-RAYS ==================== */}
      <DepthPlane depth={0.56} blur={midBlur * 0.75}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-fRay`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.32} />
              <stop offset="50%" stopColor="#5EEAD4" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#14B8A6" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Midground twisting ancient sanctum trees + hanging luminous willow vines */}
          {[140, 880, 1640].map((tx, idx) => (
            <g key={idx} transform={`translate(${tx} 760)`}>
              <path
                d="M -95,40 C -62,-160 -78,-420 -132,-780 L 94,-780 C 62,-420 56,-160 104,40 Z"
                fill="#102C3D"
                stroke={INK}
                strokeWidth={4.4}
                strokeLinejoin="round"
              />
              <path d="M 38,-780 C 26,-420 24,-160 66,40 L 104,40 C 56,-160 62,-420 94,-780 Z" fill="#1D4D61" opacity={0.7} />
              {/* Sweeping arched branch */}
              <path
                d="M 48,-460 C 180,-510 310,-460 440,-390 L 420,-348 C 300,-408 180,-448 56,-398 Z"
                fill="#112E40"
                stroke={INK}
                strokeWidth={4}
              />
              {/* Hanging luminous willow vines swaying gently in breeze */}
              {[120, 200, 285, 360].map((vx, vi) => {
                const sway = Math.sin(t * 1.6 + idx + vi * 0.9) * 16;
                const len = 180 + (vi % 3) * 70;
                return (
                  <g key={vi}>
                    <path
                      d={`M ${vx},-410 Q ${vx + sway * 0.6},${-410 + len * 0.5} ${vx + sway},${-410 + len}`}
                      fill="none"
                      stroke="#5EEAD4"
                      strokeWidth={3.4}
                      strokeLinecap="round"
                      opacity={0.72}
                    />
                    <circle cx={vx + sway} cy={-410 + len} r={5.5} fill="#FFF3B0" opacity={0.9} />
                  </g>
                );
              })}
            </g>
          ))}

          {/* Diagonal golden-teal forest canopy god-rays */}
          <g style={{ mixBlendMode: "screen" }}>
            <polygon points="340,-360 620,-360 280,1040 -40,1040" fill={`url(#${u}-fRay)`} opacity={0.78} />
            <polygon points="940,-360 1280,-360 920,1040 580,1040" fill={`url(#${u}-fRay)`} opacity={0.86} />
            <polygon points="1540,-360 1820,-360 1480,1040 1180,1040" fill={`url(#${u}-fRay)`} opacity={0.68} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 3 (depth 0.80): RUNESTONE RUINS, CRYSTALS & GLOWING MUSHROOMS ==================== */}
      <DepthPlane depth={0.8} blur={midBlur * 0.4}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <filter id={`${u}-mglow`} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
          </defs>

          {/* Moss-covered ancient runestones & crystalline spires lining the forest edge */}
          {[280, 1260, 1780].map((rx, idx) => (
            <g key={idx} transform={`translate(${rx} 736)`}>
              <path
                d="M -46,12 L -38,-178 L 2,-214 L 42,-168 L 48,12 Z"
                fill="#163547"
                stroke={INK}
                strokeWidth={4}
                strokeLinejoin="round"
              />
              <path d="M 2,-214 L 42,-168 L 48,12 L 10,12 Z" fill="#235169" opacity={0.68} />
              {/* Glowing carved spiral forest rune */}
              <path d="M 0,-152 L 0,-46 M -16,-116 L 0,-134 L 16,-116 M -14,-74 L 0,-56 L 14,-74" fill="none" stroke="#5EEAD4" strokeWidth={3.6} strokeLinecap="round" opacity={0.88} />
            </g>
          ))}

          {/* Giant Glowing Teal & Amethyst Crystal Spires */}
          {[560, 1020, 1520].map((cx, idx) => (
            <g key={idx} transform={`translate(${cx} 734) scale(${idx === 1 ? 1.2 : 0.92})`}>
              <ellipse cx={0} cy={-55} rx={72} ry={52} fill={idx % 2 === 0 ? "#2DD4BF" : "#A855F7"} opacity={0.28} filter={`url(#${u}-mglow)`} />
              <polygon points="-24,10 -12,-142 8,-164 28,-128 24,10" fill={idx % 2 === 0 ? "#14B8A6" : "#7C3AED"} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <polygon points="-12,-142 8,-164 6,6 -14,6" fill={idx % 2 === 0 ? "#99F6E4" : "#E879F9"} opacity={0.58} />
              <polygon points="16,10 42,-88 60,-72 40,10" fill={idx % 2 === 0 ? "#0D9488" : "#5B21B6"} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
            </g>
          ))}

          {/* Glowing Bioluminescent Mushroom Clusters */}
          <GlowMushroom x={120} y={736} scale={1.05} teal uid={u} />
          <GlowMushroom x={440} y={736} scale={0.78} teal={false} uid={u} />
          <GlowMushroom x={790} y={736} scale={1.15} teal uid={u} />
          <GlowMushroom x={1150} y={736} scale={0.85} teal={false} uid={u} />
          <GlowMushroom x={1650} y={736} scale={1.08} teal uid={u} />
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 4 (depth 1.00): HERO ANCIENT FOREST PATH + CHARACTERS ==================== */}
      <DepthPlane depth={1.0} blur={clamp(heroBlur, 0, 12)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-path`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B3C4E" />
              <stop offset="50%" stopColor="#132D3D" />
              <stop offset="100%" stopColor="#0C1E2B" />
            </linearGradient>
            <linearGradient id={`${u}-earth`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0A1B27" />
              <stop offset="100%" stopColor="#040C14" />
            </linearGradient>
            <clipPath id={`${u}-path-clip`}>
              <rect x={-680} y={738} width={3360} height={84} />
            </clipPath>
            <filter id={`${u}-fPoolBlur`} x="-20%" y="-80%" width="140%" height="260%">
              <feGaussianBlur stdDeviation="18 6" />
            </filter>
          </defs>

          <ForestStonePath t={t} uid={u} />
          {children}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 5 (depth 1.34): FOREGROUND GNARLED BRANCHES, HANGING VINES & FERNS ==================== */}
      <DepthPlane depth={1.34} blur={clamp(fgBlur, 0, 14)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* Upper canopy silhouette branch & glowing hanging vine curtains (epic for crane descents!) */}
          <path d="M -420,-160 L 640,-160 C 520,20 260,88 -420,54 Z" fill="#06131E" stroke={INK} strokeWidth={5} />
          <path d="M 1340,-160 L 2420,-160 L 2420,64 C 1940,94 1560,26 1340,-160 Z" fill="#06131E" stroke={INK} strokeWidth={5} />
          {[140, 320, 480, 1520, 1740].map((vx, vi) => {
            const sw = Math.sin(t * 1.5 + vi * 1.2) * 18;
            return (
              <g key={vi}>
                <path d={`M ${vx},-40 Q ${vx + sw * 0.5},130 ${vx + sw},270`} fill="none" stroke="#14B8A6" strokeWidth={5} strokeLinecap="round" opacity={0.72} />
                <circle cx={vx + sw} cy={270} r={8} fill="#FFF3B0" />
              </g>
            );
          })}

          {!hideDefaultFgPillars ? (
            <>
              {/* Foreground silhouetted fern cluster left */}
              <g transform="translate(120 920)">
                <path d="M -120,240 C -80,20 -40,-180 60,-290 C 10,-120 20,40 40,240 Z" fill="#071622" stroke={INK} strokeWidth={5} />
                <path d="M -20,240 C 20,60 90,-90 190,-180 C 110,-40 80,80 90,240 Z" fill="#0A1E2E" stroke={INK} strokeWidth={5} />
              </g>

              {/* Mid-track parallax foreground crystal & mossy tree root (x = 940) */}
              <g transform="translate(940 940)">
                <polygon points="-54,260 -34,-260 12,-330 58,-230 68,260" fill="#071724" stroke={INK} strokeWidth={5} />
                <polygon points="12,-330 58,-230 64,260 28,260" fill="#0F766E" opacity={0.48} />
              </g>

              {/* Foreground right gnarled trunk */}
              <g transform="translate(1840 900)">
                <path d="M -80,320 C -58,-80 -34,-340 20,-520 L 140,-520 L 140,320 Z" fill="#06131E" stroke={INK} strokeWidth={5} />
              </g>
            </>
          ) : null}

          {foregroundExtra}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 6 (depth 1.56): FLOATING GOLDEN-MINT FIREFLIES ==================== */}
      <DepthPlane depth={1.56} blur={clamp(fgBlur * 0.55 + 1.2, 1.2, 8)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {fireflies.map((f, idx) => (
            <g key={idx} opacity={f.glow}>
              <circle cx={f.x} cy={f.y} r={f.r * 2.4} fill={f.gold ? "#FFB020" : "#2DD4BF"} opacity={0.28} />
              <circle cx={f.x} cy={f.y} r={f.r} fill={f.gold ? "#FFF3B0" : "#CCFBF1"} />
            </g>
          ))}
        </svg>
      </DepthPlane>
    </>
  );
};
