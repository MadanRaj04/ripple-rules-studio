import React from "react";
import { Img, staticFile } from "remotion";
import { DepthPlane, useRiftCamera } from "../engine/camera";
import { clamp, hash, useUid } from "../engine/math";
import { MagicParticles } from "../fx/MagicParticles";
import { RiftPortal } from "../fx/RiftPortal";

/**
 * Multi-Depth 2.5D Rift Realms Environment: "Shattered Sky-Bridge Overlook".
 *
 * Built with 7 true parallax `DepthPlane` layers in the cohesive cel-shaded dark-fantasy
 * aesthetic matching `<FlintRig />` (bold `#14112B` silhouettes, arcane violet `#7C3AED`,
 * solar gold `#FFB020`, deep obsidian masonry, and atmospheric depth haze):
 *
 *  - Plane 0 (depth 0.16): Twilight cosmic sky dome, fractured Rift Moon, drifting aurora, blended vista
 *  - Plane 1 (depth 0.34): Distant levitating obsidian islands, glowing energy waterfalls & citadel spires
 *  - Plane 2 (depth 0.56): Midground shattered stone archways, floating rune monoliths & volumetric god-rays
 *  - Plane 3 (depth 0.80): Near-midground bridge parapet, burning solar braziers, amethyst crystals & Rift Portal
 *  - Plane 4 (depth 1.00): Hero 2.5D perspective stone sky-bridge walkway (contact plane y = 780) + hero slot (`children`)
 *  - Plane 5 (depth 1.34): Foreground out-of-focus broken pillars, upper arch lintel & hanging chains (parallax wipes!)
 *  - Plane 6 (depth 1.56): Fast foreground bokeh embers & floating diamond shards
 */

export type RiftRealm25DProps = {
  /** Scene time in seconds */
  t: number;
  /** Dynamic rack-focus blur on far sky + islands (px) */
  bgBlur?: number;
  /** Dynamic rack-focus blur on midground archways + portal (px) */
  midBlur?: number;
  /** Dynamic lens blur on foreground parallax pillars & chains (px) */
  fgBlur?: number;
  /** Optional depth-of-field blur on the hero bridge plane (e.g., when pulling focus onto foreground OTS!) */
  heroBlur?: number;
  /** Hide default foreground parallax pillars (useful for clean Over-The-Shoulder character framing) */
  hideDefaultFgPillars?: boolean;
  /** Optional extra SVG elements rendered on Foreground Plane 5 (depth = 1.34, e.g., OTS character silhouette!) */
  foregroundExtra?: React.ReactNode;
  /** Rift Portal world X on Plane 3 (default 1580) */
  portalX?: number;
  /** Rift Portal world Y on Plane 3 (default 468) */
  portalY?: number;
  /** Rift Portal surge intensity (0..1) */
  portalSurge?: number;
  /** Ambient particle wind speed (px/s) */
  windX?: number;
  /** Hero-plane (`depth = 1.0`) SVG content rendered directly onto the y = 780 sky-bridge walkway */
  children?: React.ReactNode;
};

const INK = "#14112B";

/** Reusable cel-shaded floating obsidian island with glowing Rift veins & energy waterfall */
const FloatingIsland: React.FC<{
  x: number;
  y: number;
  scale?: number;
  bob: number;
  hasSpire?: boolean;
  hasWaterfall?: boolean;
  uid: string;
}> = ({ x, y, scale = 1, bob, hasSpire = false, hasWaterfall = true, uid }) => (
  <g transform={`translate(${x.toFixed(1)} ${(y + bob).toFixed(1)}) scale(${scale})`}>
    {/* Glowing energy waterfall cascading into the abyss */}
    {hasWaterfall ? (
      <g opacity={0.72}>
        <path
          d="M -12,18 C -16,74 -8,145 -18,240 L 14,240 C 6,145 14,74 10,18 Z"
          fill={`url(#${uid}-wf)`}
        />
        <path d="M -3,22 L -6,210" stroke="#FFF3B0" strokeWidth={3} opacity={0.55} strokeLinecap="round" />
      </g>
    ) : null}

    {/* Distant citadel spire silhouette on top of island */}
    {hasSpire ? (
      <g>
        <path
          d="M -46,-18 L -34,-128 L -20,-156 L -8,-124 L 4,-18 Z"
          fill="#221948"
          stroke={INK}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        <path
          d="M -20,-156 L -8,-124 L 4,-18 L -14,-18 Z"
          fill="#35256B"
          opacity={0.7}
        />
        {/* Glowing arched citadel window */}
        <path d="M -24,-84 C -24,-96 -14,-96 -14,-84 L -14,-64 L -24,-64 Z" fill="#FFB020" opacity={0.9} />
        <path d="M 18,-18 L 28,-92 L 38,-112 L 48,-88 L 56,-18 Z" fill="#1C143B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={38} cy={-118} r={6} fill="#A855F7" opacity={0.85} />
      </g>
    ) : null}

    {/* Jagged underside rock mass */}
    <path
      d="M -140,-16 L 144,-16 L 112,34 L 78,24 L 44,96 L 8,68 L -26,122 L -64,58 L -102,74 Z"
      fill="#1A1338"
      stroke={INK}
      strokeWidth={3.6}
      strokeLinejoin="round"
    />
    {/* Rim-lit right rock facet */}
    <path
      d="M 10,-16 L 144,-16 L 112,34 L 78,24 L 44,96 L 14,52 Z"
      fill="#2B1F57"
      opacity={0.78}
    />
    {/* Top grassy/obsidian plateau cap with violet rim highlight */}
    <path
      d="M -148,-16 C -96,-34 94,-36 150,-16 L 136,-4 C 76,-14 -72,-14 -134,-4 Z"
      fill="#3B2970"
      stroke={INK}
      strokeWidth={3.4}
      strokeLinejoin="round"
    />
    <path d="M -120,-22 Q 0,-34 126,-20" fill="none" stroke="#A855F7" strokeWidth={3} opacity={0.65} strokeLinecap="round" />

    {/* Glowing arcane energy fissure veins */}
    <path
      d="M -52,4 L -26,38 L -34,68 M 36,2 L 54,36 L 44,64"
      fill="none"
      stroke="#A855F7"
      strokeWidth={3.2}
      strokeLinecap="round"
      opacity={0.75}
    />
  </g>
);

/** Reusable cel-shaded shattered stone archway for midground depth framing */
const ShatteredArchway: React.FC<{ x: number; y: number; scale?: number; flipped?: boolean }> = ({
  x,
  y,
  scale = 1,
  flipped = false,
}) => (
  <g transform={`translate(${x} ${y}) scale(${flipped ? -scale : scale} ${scale})`}>
    {/* Left towering broken stone pillar */}
    <path
      d="M -190,260 L -178,-210 L -112,-232 L -96,-196 L -106,260 Z"
      fill="#1E183D"
      stroke={INK}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />
    <path d="M -134,-222 L -112,-232 L -96,-196 L -106,260 L -130,260 Z" fill="#32285F" opacity={0.75} />
    {/* Right pillar */}
    <path
      d="M 108,260 L 98,-182 L 154,-204 L 188,-168 L 194,260 Z"
      fill="#1A1536"
      stroke={INK}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />
    <path d="M 98,-182 L 130,-194 L 136,260 L 108,260 Z" fill="#2D2357" opacity={0.7} />
    {/* Fractured arched crown with gap */}
    <path
      d="M -166,-196 C -156,-310 -78,-356 -16,-354 L -32,-282 C -74,-282 -106,-244 -110,-192 Z"
      fill="#231B45"
      stroke={INK}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />
    <path
      d="M 28,-350 C 98,-342 158,-288 172,-184 L 112,-176 C 102,-238 68,-274 16,-282 Z"
      fill="#1D163A"
      stroke={INK}
      strokeWidth={4.2}
      strokeLinejoin="round"
    />
    {/* Floating keystone hovering in the fracture gap */}
    <polygon
      points="-12,-356 18,-364 26,-324 -8,-318"
      fill="#382B6B"
      stroke={INK}
      strokeWidth={3.8}
      strokeLinejoin="round"
    />
    {/* Glowing carved arcane runes along inner pillar edges */}
    <path
      d="M -126,-140 L -118,-122 L -126,-104 M -122,-70 L -122,-20 M -126,18 L -116,36 L -126,54"
      fill="none"
      stroke="#A855F7"
      strokeWidth={3.2}
      strokeLinecap="round"
      opacity={0.78}
    />
    <path
      d="M 124,-120 L 116,-102 L 124,-84 M 120,-48 L 120,6"
      fill="none"
      stroke="#FFB020"
      strokeWidth={3}
      strokeLinecap="round"
      opacity={0.7}
    />
  </g>
);

/** Reusable glowing cel-shaded amethyst crystal cluster */
const CrystalCluster: React.FC<{
  x: number;
  y: number;
  scale?: number;
  gold?: boolean;
  uid: string;
}> = ({ x, y, scale = 1, gold = false, uid }) => {
  const cMain = gold ? "#FFB020" : "#7C3AED";
  const cLight = gold ? "#FFF3B0" : "#C084FC";
  const cDark = gold ? "#B45309" : "#4C1D95";
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx={0} cy={-18} rx={48} ry={34} fill={cMain} opacity={0.28} filter={`url(#${uid}-glow)`} />
      {/* Back left crystal */}
      <polygon points="-28,6 -42,-58 -24,-74 -8,-44 -6,6" fill={cDark} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
      {/* Back right crystal */}
      <polygon points="10,6 28,-66 44,-52 30,6" fill={cDark} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
      {/* Center hero spire */}
      <polygon points="-16,10 -8,-102 6,-116 20,-92 16,10" fill={cMain} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
      {/* Bright specular facet */}
      <polygon points="-8,-102 6,-116 4,4 -10,4" fill={cLight} opacity={0.62} />
      <polygon points="10,6 28,-66 32,-56 18,6" fill={cLight} opacity={0.45} />
    </g>
  );
};

/** Animated glowing arcane brazier torch on bridge stone pylon */
const ArcaneBrazier: React.FC<{ x: number; y: number; t: number; seed: number; uid: string }> = ({
  x,
  y,
  t,
  seed,
  uid,
}) => {
  const flick = Math.sin(t * 14 + seed * 3.1) * 6 + Math.cos(t * 21 + seed) * 3;
  const stretch = 1 + Math.sin(t * 11 + seed * 2) * 0.1;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Warm volumetric fire halo */}
      <circle cx={0} cy={-44} r={76} fill={`url(#${uid}-braz)`} style={{ mixBlendMode: "screen" }} />
      {/* Stone pedestal */}
      <path d="M -26,76 L -20,-6 L 20,-6 L 26,76 Z" fill="#231D42" stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
      <path d="M 2,-6 L 20,-6 L 26,76 L 4,76 Z" fill="#32295B" opacity={0.7} />
      {/* Iron bowl */}
      <path d="M -34,-24 L 34,-24 L 22,-4 L -22,-4 Z" fill="#18142E" stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
      {/* Cel-shaded solar flame */}
      <g transform={`translate(0 -22) scale(1 ${stretch.toFixed(3)})`}>
        <path
          d={`M -20,0 C -26,-22 -12,-42 ${(flick * 0.7).toFixed(1)},-64 C 14,-44 26,-24 20,0 Z`}
          fill="#FFB020"
          stroke={INK}
          strokeWidth={3.2}
          strokeLinejoin="round"
        />
        <path
          d={`M -10,-2 C -12,-18 -4,-30 ${(flick * 0.4).toFixed(1)},-44 C 8,-30 14,-18 10,-2 Z`}
          fill="#FFF3B0"
        />
      </g>
    </g>
  );
};

/**
 * 2.5D Perspective Sky-Bridge Walkway (Plane 4, depth = 1.0).
 * Automatically shifts perspective stone lines slightly with camera X to deepen the 3D floor illusion!
 */
const SkyBridgeDeck: React.FC<{ t: number; uid: string }> = ({ t, uid }) => {
  const { cam } = useRiftCamera();
  // Subtle perspective vanishing point anchored softly to camera X
  const vpX = 960 + (cam.x - 960) * 0.48;
  const vpY = 470;

  const FLOOR_TOP = 736;
  const FLOOR_BOT = 842;
  const DECK_LEFT = -650;
  const DECK_RIGHT = 2650;

  // Perspective seam lines across the walkway
  const seamXs = Array.from({ length: 24 }, (_, i) => -520 + i * 138);
  const pulse = 0.72 + Math.sin(t * 3.4) * 0.22;

  return (
    <g>
      {/* Massive dark masonry bridge understructure & support arches plunging into the purple abyss */}
      <path
        d={`M ${DECK_LEFT},${FLOOR_BOT} L ${DECK_RIGHT},${FLOOR_BOT} L ${DECK_RIGHT},1320 L ${DECK_LEFT},1320 Z`}
        fill={`url(#${uid}-abyss)`}
      />
      {/* Carved bridge under-arches */}
      {[-340, 140, 620, 1100, 1580, 2060].map((ax) => (
        <g key={ax}>
          <path
            d={`M ${ax - 220},${FLOOR_BOT} L ${ax + 220},${FLOOR_BOT} L ${ax + 220},1260 L ${ax + 150},1260 L ${ax + 150},1020 C ${ax + 150},900 ${ax - 150},900 ${ax - 150},1020 L ${ax - 150},1260 L ${ax - 220},1260 Z`}
            fill="#15102C"
            stroke={INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          {/* Subtle violet underside rim on each arch */}
          <path
            d={`M ${ax - 148},1020 C ${ax - 148},906 ${ax + 148},906 ${ax + 148},1020`}
            fill="none"
            stroke="#5B21B6"
            strokeWidth={4}
            opacity={0.42}
          />
        </g>
      ))}

      {/* Beveled front stone fascia edge (thickness of the sky-bridge slab) */}
      <rect x={DECK_LEFT} y={FLOOR_BOT - 24} width={DECK_RIGHT - DECK_LEFT} height={34} fill="#1B1638" stroke={INK} strokeWidth={4.5} />
      <rect x={DECK_LEFT} y={FLOOR_BOT - 24} width={DECK_RIGHT - DECK_LEFT} height={8} fill="#392E69" opacity={0.85} />
      {/* Glowing rune studs along the beveled front stone edge */}
      {Array.from({ length: 22 }, (_, i) => -460 + i * 145).map((rx) => (
        <polygon
          key={rx}
          points={`${rx},${FLOOR_BOT - 12} ${rx + 10},${FLOOR_BOT - 6} ${rx},${FLOOR_BOT} ${rx - 10},${FLOOR_BOT - 6}`}
          fill="#FFB020"
          opacity={0.7 * pulse}
        />
      ))}

      {/* Main 2.5D top stone walkway plane (boot soles rest solidly at y = 780!) */}
      <rect
        x={DECK_LEFT}
        y={FLOOR_TOP}
        width={DECK_RIGHT - DECK_LEFT}
        height={FLOOR_BOT - 24 - FLOOR_TOP}
        fill={`url(#${uid}-deck)`}
        stroke={INK}
        strokeWidth={4.2}
      />

      {/* Far bridge edge crisp violet rim light */}
      <line x1={DECK_LEFT} y1={FLOOR_TOP + 2} x2={DECK_RIGHT} y2={FLOOR_TOP + 2} stroke="#8B5CF6" strokeWidth={3.5} opacity={0.68} />

      {/* Perspective stone paving slab joints converging toward vpX/vpY */}
      <g clipPath={`url(#${uid}-deck-clip)`}>
        {/* Horizontal depth bands */}
        <line x1={DECK_LEFT} y1={760} x2={DECK_RIGHT} y2={760} stroke={INK} strokeWidth={2.4} opacity={0.6} />
        <line x1={DECK_LEFT} y1={792} x2={DECK_RIGHT} y2={792} stroke={INK} strokeWidth={2.8} opacity={0.65} />

        {/* Converging perspective seams */}
        {seamXs.map((sx, idx) => {
          const dx = sx - vpX;
          const dy = FLOOR_BOT - 24 - vpY;
          const ratioTop = (FLOOR_TOP - vpY) / dy;
          const topX = vpX + dx * ratioTop;
          return (
            <g key={idx}>
              <line x1={topX} y1={FLOOR_TOP} x2={sx} y2={FLOOR_BOT - 24} stroke={INK} strokeWidth={3} opacity={0.72} />
              <line x1={topX + 3} y1={FLOOR_TOP} x2={sx + 4} y2={FLOOR_BOT - 24} stroke="#4C3B87" strokeWidth={1.8} opacity={0.45} />
            </g>
          );
        })}

        {/* Glowing inlaid Rift ley-line channel running along the center of the bridge (y = 776) */}
        <rect x={DECK_LEFT} y={773} width={DECK_RIGHT - DECK_LEFT} height={7} fill="#7C3AED" opacity={0.42 * pulse} />
        <rect x={DECK_LEFT} y={775} width={DECK_RIGHT - DECK_LEFT} height={3} fill="#FFB020" opacity={0.68 * pulse} />

        {/* Subtle luminous spill pool from the far Rift Portal onto the wet obsidian stones */}
        <ellipse
          cx={1520}
          cy={778}
          rx={440}
          ry={36}
          fill={`url(#${uid}-spill)`}
          style={{ mixBlendMode: "screen" }}
        />
      </g>
    </g>
  );
};

export const RiftRealm25D: React.FC<RiftRealm25DProps> = ({
  t,
  bgBlur = 0,
  midBlur = 0,
  fgBlur = 4.5,
  heroBlur = 0,
  hideDefaultFgPillars = false,
  foregroundExtra,
  portalX = 1580,
  portalY = 468,
  portalSurge = 0.25,
  windX = 48,
  children,
}) => {
  const u = useUid();

  // Deterministic twinkling stars in the upper cosmic dome
  const stars = Array.from({ length: 58 }, (_, i) => {
    const sx = -420 + hash(i, 11) * 2760;
    const sy = -360 + hash(i, 19) * 820;
    const r = 1.4 + hash(i, 29) * 2.8;
    const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * (2.2 + hash(i, 37) * 3.5) + i));
    return { sx, sy, r, tw, gold: hash(i, 43) > 0.72 };
  });

  // Floating rune monoliths slowly bobbing in midground Plane 2
  const monoliths = [
    { x: 180, y: 310, h: 170, w: 46, phase: 0.3 },
    { x: 760, y: 240, h: 195, w: 54, phase: 1.8 },
    { x: 1320, y: 270, h: 155, w: 44, phase: 3.1 },
    { x: 1960, y: 220, h: 210, w: 58, phase: 4.4 },
  ];

  return (
    <>
      {/* ==================== PLANE 0 (depth 0.16): COSMIC TWILIGHT SKY + RIFT MOON + AURORA ==================== */}
      <DepthPlane depth={0.16} blur={bgBlur * 1.15}>
        <div
          style={{
            position: "absolute",
            left: -760,
            top: -540,
            width: 3440,
            height: 2160,
            background: "linear-gradient(180deg, #060414 0%, #120B2E 28%, #24144E 58%, #1C103D 82%, #0B071E 100%)",
          }}
        />
        {/* Softly blended Rift Realm painterly horizon vista for rich atmospheric clouds */}
        <Img
          src={staticFile("realms/rift-realm-vista.jpg")}
          style={{
            position: "absolute",
            left: -460,
            top: -260,
            width: 2840,
            height: 1560,
            objectFit: "cover",
            opacity: 0.34,
            filter: "saturate(1.18) contrast(1.06)",
          }}
        />
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <radialGradient id={`${u}-moonGlow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.78} />
              <stop offset="35%" stopColor="#A855F7" stopOpacity={0.36} />
              <stop offset="100%" stopColor="#14112B" stopOpacity={0} />
            </radialGradient>
            <linearGradient id={`${u}-aurora1`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity={0} />
              <stop offset="32%" stopColor="#A855F7" stopOpacity={0.42} />
              <stop offset="68%" stopColor="#FFB020" stopOpacity={0.34} />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
            </linearGradient>
            <filter id={`${u}-auroraBlur`} x="-10%" y="-60%" width="120%" height="220%">
              <feGaussianBlur stdDeviation="26" />
            </filter>
          </defs>

          {/* Twinkling starfield */}
          {stars.map((s, idx) => (
            <circle key={idx} cx={s.sx} cy={s.sy} r={s.r} fill={s.gold ? "#FFF3B0" : "#EDE9FE"} opacity={s.tw * 0.85} />
          ))}

          {/* Shimmering dimensional aurora ribbon across upper sky (soft volumetric glow!) */}
          <path
            d={`M -520,160 C 120,${(40 + Math.sin(t * 0.6) * 28).toFixed(1)} 780,${(230 + Math.cos(t * 0.5) * 24).toFixed(1)} 1480,${(90 + Math.sin(t * 0.7) * 22).toFixed(1)} C 1920,10 2260,130 2560,60 L 2560,210 C 2160,270 1820,170 1440,240 C 780,360 120,190 -520,300 Z`}
            fill={`url(#${u}-aurora1)`}
            filter={`url(#${u}-auroraBlur)`}
            style={{ mixBlendMode: "screen" }}
          />

          {/* Fractured Celestial Rift Moon high in the sky (hero anchor for Shot 1 crane top!) */}
          <g transform="translate(1240 130)">
            <circle r={260} fill={`url(#${u}-moonGlow)`} style={{ mixBlendMode: "screen" }} />
            {/* Main lunar disc */}
            <circle r={96} fill="#FFF3B0" opacity={0.92} />
            <path d="M -20,-94 A 96,96 0 1,1 -78,56 A 84,84 0 1,0 -20,-94 Z" fill="#FFB020" opacity={0.48} />
            {/* Floating shattered moon fragments drifting off the upper-right rim */}
            <polygon
              points={`78,${(-64 + Math.sin(t * 0.9) * 5).toFixed(1)} 106,${(-78 + Math.sin(t * 0.9) * 5).toFixed(1)} 98,${(-44 + Math.sin(t * 0.9) * 5).toFixed(1)}`}
              fill="#FFF3B0"
              opacity={0.9}
            />
            <polygon
              points={`112,${(-22 + Math.cos(t * 1.1) * 4).toFixed(1)} 132,${(-30 + Math.cos(t * 1.1) * 4).toFixed(1)} 124,${(-8 + Math.cos(t * 1.1) * 4).toFixed(1)}`}
              fill="#FFB020"
              opacity={0.85}
            />
            {/* Thin orbital arcane halo ring */}
            <ellipse
              cx={0}
              cy={0}
              rx={158}
              ry={38}
              fill="none"
              stroke="#C084FC"
              strokeWidth={3}
              opacity={0.42}
              transform="rotate(-18)"
            />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 1 (depth 0.34): DISTANT FLOATING ISLANDS & CITADEL SPIRES ==================== */}
      <DepthPlane depth={0.34} blur={bgBlur}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-wf`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E879F9" stopOpacity={0.9} />
              <stop offset="45%" stopColor="#7C3AED" stopOpacity={0.65} />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
            </linearGradient>
            <linearGradient id={`${u}-mist`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2A1659" stopOpacity={0} />
              <stop offset="65%" stopColor="#2A1659" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#120B2B" stopOpacity={0.92} />
            </linearGradient>
          </defs>

          {/* Far mountain horizon silhouette */}
          <path
            d="M -680,820 L -380,530 L -140,640 L 140,460 L 420,620 L 760,440 L 1060,590 L 1420,420 L 1780,580 L 2140,450 L 2640,700 L 2640,1220 L -680,1220 Z"
            fill="#150E31"
            opacity={0.86}
          />

          {/* Floating Rift Islands slowly levitating across wide sky */}
          <FloatingIsland x={180} y={320} scale={0.96} bob={Math.sin(t * 0.9) * 11} hasSpire uid={u} />
          <FloatingIsland x={740} y={190} scale={0.78} bob={Math.cos(t * 0.8 + 1.2) * 9} hasWaterfall uid={u} />
          <FloatingIsland x={1220} y={365} scale={1.12} bob={Math.sin(t * 0.7 + 2.4) * 12} hasSpire hasWaterfall uid={u} />
          <FloatingIsland x={1820} y={240} scale={0.9} bob={Math.cos(t * 0.95 + 0.5) * 10} hasWaterfall uid={u} />

          {/* Lower chasm purple atmospheric mist */}
          <rect x={-720} y={560} width={3360} height={680} fill={`url(#${u}-mist)`} />
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 2 (depth 0.56): MIDGROUND ARCHWAYS, MONOLITHS & VOLUMETRIC GOD-RAYS ==================== */}
      <DepthPlane depth={0.56} blur={midBlur * 0.75}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-ray`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.28} />
              <stop offset="48%" stopColor="#A855F7" stopOpacity={0.14} />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Midground Shattered Ancient Archways framing the sky-bridge valley */}
          <ShatteredArchway x={240} y={560} scale={1.08} />
          <ShatteredArchway x={1020} y={550} scale={0.96} flipped />
          <ShatteredArchway x={1760} y={565} scale={1.12} />

          {/* Floating Rune-Carved Obsidian Monoliths bobbing lazily in midair */}
          {monoliths.map((m, idx) => {
            const by = Math.sin(t * 1.2 + m.phase) * 14;
            return (
              <g key={idx} transform={`translate(${m.x} ${(m.y + by).toFixed(1)})`}>
                <polygon
                  points={`0,${-m.h * 0.56} ${m.w * 0.52},${-m.h * 0.22} ${m.w * 0.36},${m.h * 0.42} 0,${m.h * 0.56} ${-m.w * 0.36},${m.h * 0.42} ${-m.w * 0.52},${-m.h * 0.22}`}
                  fill="#211842"
                  stroke={INK}
                  strokeWidth={3.6}
                  strokeLinejoin="round"
                />
                <polygon
                  points={`0,${-m.h * 0.56} ${m.w * 0.52},${-m.h * 0.22} ${m.w * 0.36},${m.h * 0.42} 0,${m.h * 0.56}`}
                  fill="#342668"
                  opacity={0.68}
                />
                <line x1={0} y1={-m.h * 0.28} x2={0} y2={m.h * 0.28} stroke={idx % 2 === 0 ? "#FFB020" : "#C084FC"} strokeWidth={3.2} strokeLinecap="round" opacity={0.85} />
                <polygon points={`0,-10 9,0 0,10 -9,0`} fill={idx % 2 === 0 ? "#FFF3B0" : "#E879F9"} opacity={0.9} />
              </g>
            );
          })}

          {/* Diagonal volumetric sun/rift god-rays slicing diagonally across the chasm */}
          <g style={{ mixBlendMode: "screen" }}>
            <polygon points="180,-340 440,-340 160,1040 -140,1040" fill={`url(#${u}-ray)`} opacity={0.65} />
            <polygon points="780,-340 1120,-340 760,1040 420,1040" fill={`url(#${u}-ray)`} opacity={0.85} />
            <polygon points="1340,-340 1620,-340 1280,1040 980,1040" fill={`url(#${u}-ray)`} opacity={0.72} />
          </g>
        </svg>
        <MagicParticles t={t} count={32} windX={windX * 0.55} intensity={0.75} seed={11} />
      </DepthPlane>

      {/* ==================== PLANE 3 (depth 0.80): NEAR PARAPET, BRAZIERS, CRYSTALS & RIFT PORTAL ==================== */}
      <DepthPlane depth={0.8} blur={midBlur * 0.4}>
        {/* Towering shimmering Rift Portal at the far end of the sky-bridge */}
        <RiftPortal t={t} x={portalX} y={portalY} open={1} scale={0.95} surge={portalSurge} />

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <filter id={`${u}-glow`} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
            <radialGradient id={`${u}-braz`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.72} />
              <stop offset="42%" stopColor="#FFB020" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
            </radialGradient>
          </defs>

          {/* Far side broken stone bridge parapet railing (sits cleanly behind the y=736 deck edge) */}
          <g transform="translate(0 732)">
            {/* Low broken wall segments */}
            <path d="M -520,24 L -520,-38 L -210,-38 L -185,-14 L -170,24 Z" fill="#1C1638" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 40,24 L 62,-28 L 410,-28 L 434,-54 L 510,-54 L 520,24 Z" fill="#1C1638" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 670,24 L 690,-36 L 1060,-36 L 1086,-12 L 1110,24 Z" fill="#1D173A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 1290,24 L 1310,-48 L 1460,-48 L 1495,-20 L 1510,24 Z" fill="#1C1638" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 1760,24 L 1780,-40 L 2240,-40 L 2260,24 Z" fill="#1C1638" stroke={INK} strokeWidth={4} strokeLinejoin="round" />

            {/* Burning Arcane Braziers flanking the sky-bridge */}
            <ArcaneBrazier x={360} y={-58} t={t} seed={1} uid={u} />
            <ArcaneBrazier x={940} y={-58} t={t} seed={2} uid={u} />
            <ArcaneBrazier x={1380} y={-68} t={t} seed={3} uid={u} />
            <ArcaneBrazier x={1820} y={-58} t={t} seed={4} uid={u} />

            {/* Glowing Cel-Shaded Amethyst & Gold Crystal Clusters */}
            <CrystalCluster x={140} y={-10} scale={0.9} uid={u} />
            <CrystalCluster x={645} y={-6} scale={0.72} gold uid={u} />
            <CrystalCluster x={1235} y={-10} scale={1.08} uid={u} />
            <CrystalCluster x={1740} y={-12} scale={1.15} uid={u} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 4 (depth 1.00): HERO 2.5D SKY-BRIDGE DECK + FLINT ==================== */}
      <DepthPlane depth={1.0} blur={clamp(heroBlur, 0, 12)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-deck`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2B2352" />
              <stop offset="45%" stopColor="#211B40" />
              <stop offset="100%" stopColor="#16122E" />
            </linearGradient>
            <linearGradient id={`${u}-abyss`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#120C29" />
              <stop offset="100%" stopColor="#070414" />
            </linearGradient>
            <radialGradient id={`${u}-spill`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.42} />
              <stop offset="45%" stopColor="#A855F7" stopOpacity={0.34} />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
            </radialGradient>
            <clipPath id={`${u}-deck-clip`}>
              <rect x={-650} y={736} width={3300} height={82} />
            </clipPath>
          </defs>

          {/* 2.5D Perspective Stone Sky-Bridge Walkway (boot sole contact plane = y 780) */}
          <SkyBridgeDeck t={t} uid={u} />

          {/* Hero character(s), shadows, reflections, & interactive sword FX */}
          {children}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 5 (depth 1.34): FOREGROUND PARALLAX PILLARS, ARCH LINTEL & CHAINS ==================== */}
      <DepthPlane depth={1.34} blur={clamp(fgBlur, 0, 14)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* Upper foreground broken arch beam + hanging chains (sweeps past camera during Shot 1 crane descent!) */}
          <g transform="translate(0 -120)">
            <path
              d="M -320,-120 L 420,-120 L 340,120 L 180,96 L 80,152 L -320,110 Z"
              fill="#0D0920"
              stroke={INK}
              strokeWidth={5}
            />
            <path
              d="M 1520,-120 L 2280,-120 L 2280,130 L 1790,148 L 1640,86 L 1520,104 Z"
              fill="#0D0920"
              stroke={INK}
              strokeWidth={5}
            />
            {/* Hanging swaying iron chain links from upper left lintel */}
            <g transform={`translate(210 92) rotate(${(Math.sin(t * 1.4) * 3.5).toFixed(2)})`}>
              {Array.from({ length: 8 }, (_, k) => (
                <ellipse
                  key={k}
                  cx={0}
                  cy={k * 34}
                  rx={k % 2 === 0 ? 11 : 6}
                  ry={22}
                  fill="none"
                  stroke="#120E2A"
                  strokeWidth={7}
                />
              ))}
            </g>
          </g>

          {/* Foreground Left Framing Broken Pillar (x = 90) */}
          {!hideDefaultFgPillars ? (
            <>
              <g transform="translate(90 860)">
                <path
                  d="M -90,340 L -74,-290 L -12,-330 L 36,-250 L 54,340 Z"
                  fill="#0D0A1E"
                  stroke={INK}
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
                <path d="M -12,-330 L 36,-250 L 46,340 L 10,340 Z" fill="#23194D" opacity={0.55} />
              </g>

              {/* Foreground Mid-Track Parallax Wipe Pillar + Crystal (x = 910)!
                  During Shot 2's lateral tracking stride, the camera glides smoothly PAST this column! */}
              <g transform="translate(910 890)">
                <path
                  d="M -78,340 L -62,-320 L 4,-380 L 58,-285 L 74,340 Z"
                  fill="#0C091C"
                  stroke={INK}
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
                {/* Subtle backlit violet rim on the pillar edge */}
                <path d="M 4,-380 L 58,-285 L 68,340 L 34,340 Z" fill="#2B1D5C" opacity={0.52} />
                <line x1={54} y1={-278} x2={66} y2={260} stroke="#A855F7" strokeWidth={3.5} opacity={0.45} />
                {/* Foreground jagged crystal jutting from pillar base */}
                <polygon points="-58,90 -118,-20 -78,-42 -26,78" fill="#5B21B6" stroke={INK} strokeWidth={4} opacity={0.9} />
                <polygon points="48,130 112,20 132,48 64,155" fill="#7C3AED" stroke={INK} strokeWidth={4} opacity={0.85} />
              </g>

              {/* Foreground Right Framing Jagged Spire (x = 1860) */}
              <g transform="translate(1860 880)">
                <path
                  d="M -68,340 L -46,-340 L 28,-410 L 98,-260 L 116,340 Z"
                  fill="#0D0A1E"
                  stroke={INK}
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
                <path d="M -46,-340 L 28,-410 L 6,340 L -48,340 Z" fill="#291C57" opacity={0.5} />
              </g>
            </>
          ) : null}

          {/* Optional extra foreground elements (e.g., Over-The-Shoulder character framing on depth 1.34!) */}
          {foregroundExtra}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 6 (depth 1.56): FAST FOREGROUND BOKEH EMBERS & SHARDS ==================== */}
      <DepthPlane depth={1.56} blur={clamp(fgBlur * 0.75 + 1.5, 1.5, 10)}>
        <MagicParticles t={t} count={22} windX={windX * 1.45} intensity={0.92} mode="foreground" seed={29} />
      </DepthPlane>
    </>
  );
};
