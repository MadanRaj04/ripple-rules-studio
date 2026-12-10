import React from "react";
import { DepthPlane, useRiftCamera } from "../engine/camera";
import { clamp, hash, useUid } from "../engine/math";

/**
 * Biome 4 — 7-Plane 2.5D Environment: "Obsidian Caldera & Magma Chain-Bridge".
 *
 * High-stakes volcanic dark-fantasy boss arena:
 *  - Plane 0 (0.16): Apocalyptic ash-crimson sky, glowing volcanic plume, ember-lit storm clouds
 *  - Plane 1 (0.34): Erupting jagged basalt caldera peaks, cascading lava rivers & horned Dark Citadel
 *  - Plane 2 (0.56): Colossal diagonal iron suspension chains, floating volcanic basalt spires & heat columns
 *  - Plane 3 (0.80): Spiked obsidian battlements, roaring volcanic fire cauldrons & molten lava falls
 *  - Plane 4 (1.00): 2.5D perspective forged-obsidian & riveted-iron chain-bridge (soles at y = 780) + magma vents
 *  - Plane 5 (1.34): Swaying colossal foreground iron chains & jagged basalt stalagmites (parallax wipes!)
 *  - Plane 6 (1.56): Rising blazing orange-gold volcanic ash embers
 */

export type ObsidianVolcanoForge25DProps = {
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

const INK = "#14090F";

/** Animated volcanic forge fire cauldron */
const MagmaCauldron: React.FC<{ x: number; y: number; t: number; seed: number; uid: string }> = ({
  x,
  y,
  t,
  seed,
  uid,
}) => {
  const fl = Math.sin(t * 16 + seed * 2.7) * 8;
  const sy = 1 + Math.sin(t * 13 + seed) * 0.14;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={0} cy={-54} r={96} fill={`url(#${uid}-fireHalo)`} style={{ mixBlendMode: "screen" }} />
      <path d="M -38,68 L -28,-8 L 28,-8 L 38,68 Z" fill="#22131C" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -46,-30 L 46,-30 L 32,-4 L -32,-4 Z" fill="#180C14" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <g transform={`translate(0 -28) scale(1 ${sy.toFixed(3)})`}>
        <path
          d={`M -28,0 C -36,-28 -16,-56 ${(fl * 0.8).toFixed(1)},-84 C 18,-58 36,-28 28,0 Z`}
          fill="#F97316"
          stroke={INK}
          strokeWidth={3.4}
          strokeLinejoin="round"
        />
        <path
          d={`M -16,-2 C -20,-22 -6,-42 ${(fl * 0.45).toFixed(1)},-60 C 10,-42 20,-22 14,-2 Z`}
          fill="#FFF3B0"
        />
      </g>
    </g>
  );
};

/** 2.5D Perspective Forged-Obsidian & Iron Magma Bridge (Plane 4, depth = 1.0, soles at y = 780) */
const ForgeChainBridge: React.FC<{ t: number; uid: string }> = ({ t, uid }) => {
  const { cam } = useRiftCamera();
  const vpX = 960 + (cam.x - 960) * 0.46;
  const vpY = 470;
  const TOP = 736;
  const BOT = 846;
  const LEFT = -680;
  const RIGHT = 2680;
  const seamXs = Array.from({ length: 22 }, (_, i) => -520 + i * 144);
  const pulse = 0.72 + Math.sin(t * 4.5) * 0.25;

  return (
    <g>
      {/* Glowing molten magma caldera abyss far below the bridge */}
      <rect x={LEFT} y={BOT} width={RIGHT - LEFT} height={480} fill={`url(#${uid}-magmaAbyss)`} />

      {/* Heavy riveted iron under-truss arches */}
      {[-340, 140, 620, 1100, 1580, 2060].map((ax) => (
        <path
          key={ax}
          d={`M ${ax - 220},${BOT} L ${ax + 220},${BOT} L ${ax + 220},1260 L ${ax + 154},1260 L ${ax + 154},1010 C ${ax + 154},905 ${ax - 154},905 ${ax - 154},1010 L ${ax - 154},1260 L ${ax - 220},1260 Z`}
          fill="#190C14"
          stroke={INK}
          strokeWidth={4.5}
        />
      ))}

      {/* Beveled iron deck fascia with molten rivet vents */}
      <rect x={LEFT} y={BOT - 26} width={RIGHT - LEFT} height={34} fill="#24131D" stroke={INK} strokeWidth={4.4} />
      <rect x={LEFT} y={BOT - 26} width={RIGHT - LEFT} height={7} fill="#5C232A" opacity={0.85} />
      {Array.from({ length: 22 }, (_, i) => -460 + i * 145).map((rx) => (
        <rect key={rx} x={rx - 14} y={BOT - 14} width={28} height={8} rx={3} fill="#FB923C" opacity={0.78 * pulse} />
      ))}

      {/* Main 2.5D forged-obsidian iron deck (boot soles rest at y = 780!) */}
      <rect x={LEFT} y={TOP} width={RIGHT - LEFT} height={BOT - 26 - TOP} fill={`url(#${uid}-deck)`} stroke={INK} strokeWidth={4.2} />
      <line x1={LEFT} y1={TOP + 2} x2={RIGHT} y2={TOP + 2} stroke="#FB923C" strokeWidth={3.4} opacity={0.72} />

      <g clipPath={`url(#${uid}-deck-clip)`}>
        {seamXs.map((sx, idx) => {
          const dx = sx - vpX;
          const dy = BOT - 26 - vpY;
          const ratioTop = (TOP - vpY) / dy;
          const topX = vpX + dx * ratioTop;
          return (
            <g key={idx}>
              <line x1={topX} y1={TOP} x2={sx} y2={BOT - 26} stroke={INK} strokeWidth={3.2} opacity={0.76} />
              <line x1={topX + 3} y1={TOP} x2={sx + 4} y2={BOT - 26} stroke="#EA580C" strokeWidth={1.6} opacity={0.34} />
            </g>
          );
        })}

        {/* Glowing molten iron channel inlaid down center of the forge bridge */}
        <rect x={LEFT} y={773} width={RIGHT - LEFT} height={8} fill="#EA580C" opacity={0.52 * pulse} />
        <rect x={LEFT} y={775} width={RIGHT - LEFT} height={3.5} fill="#FEF08A" opacity={0.82 * pulse} />
      </g>
    </g>
  );
};

export const ObsidianVolcanoForge25D: React.FC<ObsidianVolcanoForge25DProps> = ({
  t,
  bgBlur = 0,
  midBlur = 0,
  heroBlur = 0,
  fgBlur = 4.8,
  hideDefaultFgPillars = false,
  foregroundExtra,
  windX = 64,
  children,
}) => {
  const u = useUid();

  // Rising volcanic ash embers (Plane 6, depth 1.56)
  const embers = Array.from({ length: 48 }, (_, i) => {
    const spd = 120 + hash(i, 1) * 190;
    const x0 = hash(i, 2) * 2600 - 340;
    const y0 = hash(i, 3) * 1300;
    const ey = ((y0 - t * spd) % 1300 + 1300) % 1300 - 100;
    const ex = ((x0 + t * windX * 0.65 + Math.sin(t * 3 + i) * 32) % 2600 + 2600) % 2600 - 340;
    const sz = 4 + hash(i, 4) * 8;
    return { x: ex, y: ey, sz, bright: hash(i, 5) > 0.48 };
  });

  return (
    <>
      {/* ==================== PLANE 0 (depth 0.16): VOLCANIC ASH-CRIMSON SKY & PLUME ==================== */}
      <DepthPlane depth={0.16} blur={bgBlur * 1.15}>
        <div
          style={{
            position: "absolute",
            left: -760,
            top: -540,
            width: 3440,
            height: 2160,
            background: "linear-gradient(180deg, #0D040B 0%, #260915 30%, #521319 60%, #8A2414 82%, #2B0A0E 100%)",
          }}
        />
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <filter id={`${u}-plumeBlur`} x="-20%" y="-40%" width="140%" height="180%">
              <feGaussianBlur stdDeviation="34" />
            </filter>
            <radialGradient id={`${u}-calderaGlow`} cx="50%" cy="62%" r="55%">
              <stop offset="0%" stopColor="#FDBA74" stopOpacity={0.55} />
              <stop offset="45%" stopColor="#EA580C" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#260915" stopOpacity={0} />
            </radialGradient>
          </defs>

          <circle cx={1180} cy={460} r={780} fill={`url(#${u}-calderaGlow)`} style={{ mixBlendMode: "screen" }} />

          {/* Soft volumetric ash clouds glowing from below */}
          <g filter={`url(#${u}-plumeBlur)`}>
            <ellipse cx={520 + Math.sin(t * 0.3) * 35} cy={140} rx={620} ry={130} fill="#3F101A" opacity={0.7} />
            <ellipse cx={1440 - Math.sin(t * 0.25) * 40} cy={180} rx={680} ry={145} fill="#6B1B18" opacity={0.55} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 1 (depth 0.34): ERUPTING CALDERA PEAKS, LAVA RIVERS & DARK CITADEL ==================== */}
      <DepthPlane depth={0.34} blur={bgBlur}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* Jagged volcanic caldera mountain range */}
          <path
            d="M -680,920 L -360,340 L -80,580 L 220,250 L 520,560 L 880,310 L 1180,190 L 1460,520 L 1820,260 L 2180,560 L 2640,340 L 2640,1240 L -680,1240 Z"
            fill="#1D0A12"
            stroke={INK}
            strokeWidth={4}
          />
          {/* Glowing molten lava rivers carving down the caldera cliffs */}
          <path
            d="M 220,262 C 245,390 195,520 260,760 M 1180,204 C 1150,350 1230,490 1170,760 M 1820,272 C 1850,410 1790,540 1840,760"
            fill="none"
            stroke="#F97316"
            strokeWidth={16}
            strokeLinecap="round"
            opacity={0.78}
          />
          <path
            d="M 220,262 C 245,390 195,520 260,760 M 1180,204 C 1150,350 1230,490 1170,760 M 1820,272 C 1850,410 1790,540 1840,760"
            fill="none"
            stroke="#FEF08A"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.92}
          />
          {/* Horned Dark Citadel Silhouette atop the central caldera peak */}
          <g transform="translate(1180 195)">
            <path d="M -72,40 L -54,-110 L -32,-158 L -18,-90 L 0,-184 L 18,-90 L 32,-158 L 54,-110 L 72,40 Z" fill="#170810" stroke={INK} strokeWidth={3.6} />
            <circle cx={0} cy={-110} r={10} fill="#FF3B5C" opacity={0.85} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 2 (depth 0.56): COLOSSAL SUSPENSION CHAINS, BASALT SPIRES & HEAT SHAFTS ==================== */}
      <DepthPlane depth={0.56} blur={midBlur * 0.75}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-heatShaft`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#F97316" stopOpacity={0.34} />
              <stop offset="55%" stopColor="#FB923C" stopOpacity={0.14} />
              <stop offset="100%" stopColor="#260915" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Colossal diagonal forge suspension chains spanning the cavern */}
          <line x1={-460} y1={-120} x2={820} y2={780} stroke="#1B0C14" strokeWidth={24} strokeDasharray="36 16" strokeLinecap="round" />
          <line x1={2340} y1={-140} x2={1120} y2={780} stroke="#1B0C14" strokeWidth={24} strokeDasharray="36 16" strokeLinecap="round" />

          {/* Jagged towering basalt forge obelisks */}
          {[220, 980, 1740].map((ox, idx) => (
            <g key={idx} transform={`translate(${ox} 760)`}>
              <path
                d="M -110,40 L -86,-420 L -24,-540 L 42,-440 L 96,40 Z"
                fill="#210F18"
                stroke={INK}
                strokeWidth={4.4}
                strokeLinejoin="round"
              />
              <path d="M -24,-540 L 42,-440 L 96,40 L 18,40 Z" fill="#3B1822" opacity={0.72} />
              {/* Glowing molten fissure lines */}
              <path d="M -12,-380 L 8,-260 L -16,-140 L 6,-20" fill="none" stroke="#FB923C" strokeWidth={4.5} strokeLinecap="round" opacity={0.84} />
            </g>
          ))}

          {/* Rising diagonal volcanic heat shafts */}
          <g style={{ mixBlendMode: "screen" }}>
            <polygon points="180,-340 460,-340 680,1040 340,1040" fill={`url(#${u}-heatShaft)`} opacity={0.72} />
            <polygon points="1040,-340 1380,-340 1620,1040 1240,1040" fill={`url(#${u}-heatShaft)`} opacity={0.82} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 3 (depth 0.80): SPIKED BATTLEMENTS, MAGMA FALLS & FIRE CAULDRONS ==================== */}
      <DepthPlane depth={0.8} blur={midBlur * 0.4}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <radialGradient id={`${u}-fireHalo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.82} />
              <stop offset="42%" stopColor="#F97316" stopOpacity={0.38} />
              <stop offset="100%" stopColor="#EA580C" stopOpacity={0} />
            </radialGradient>
            <linearGradient id={`${u}-lavaFall`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.95} />
              <stop offset="45%" stopColor="#F97316" stopOpacity={0.85} />
              <stop offset="100%" stopColor="#DC2626" stopOpacity={0.25} />
            </linearGradient>
          </defs>

          {/* Roaring molten magma waterfall pouring behind the right side of the bridge */}
          <g transform="translate(1520 140)">
            <path
              d={`M -72,0 C -84,220 -64,440 -94,680 L 94,680 C 70,440 86,220 72,0 Z`}
              fill={`url(#${u}-lavaFall)`}
            />
            <path d="M -22,12 L -28,620 M 18,18 L 26,640" stroke="#FFFBEB" strokeWidth={7} opacity={0.75} strokeLinecap="round" />
          </g>

          {/* Spiked obsidian bridge battlements */}
          <g transform="translate(0 734)">
            <path d="M -540,20 L -540,-38 L -280,-38 L -250,-74 L -210,-38 L 120,-38 L 140,20 Z" fill="#211019" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 520,20 L 540,-44 L 820,-44 L 856,-84 L 892,-44 L 1160,-44 L 1180,20 Z" fill="#211019" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 1640,20 L 1660,-44 L 2240,-44 L 2260,20 Z" fill="#211019" stroke={INK} strokeWidth={4} strokeLinejoin="round" />

            <MagmaCauldron x={340} y={-56} t={t} seed={1} uid={u} />
            <MagmaCauldron x={1020} y={-62} t={t} seed={2} uid={u} />
            <MagmaCauldron x={1760} y={-58} t={t} seed={3} uid={u} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 4 (depth 1.00): HERO FORGED-OBSIDIAN BRIDGE + CHARACTERS ==================== */}
      <DepthPlane depth={1.0} blur={clamp(heroBlur, 0, 12)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-deck`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#351B26" />
              <stop offset="48%" stopColor="#26121C" />
              <stop offset="100%" stopColor="#170A11" />
            </linearGradient>
            <linearGradient id={`${u}-magmaAbyss`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#240A10" />
              <stop offset="65%" stopColor="#691912" />
              <stop offset="100%" stopColor="#B4340F" />
            </linearGradient>
            <clipPath id={`${u}-deck-clip`}>
              <rect x={-680} y={736} width={3360} height={84} />
            </clipPath>
          </defs>

          <ForgeChainBridge t={t} uid={u} />
          {children}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 5 (depth 1.34): SWAYING COLOSSAL FOREGROUND CHAINS & BASALT SPIKES ==================== */}
      <DepthPlane depth={1.34} blur={clamp(fgBlur, 0, 14)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* Massive swaying foreground forge iron chains */}
          {[280, 1620].map((cx, ci) => (
            <g key={ci} transform={`translate(${cx} -180) rotate(${(Math.sin(t * 1.1 + ci * 2) * 2.8).toFixed(2)})`}>
              {Array.from({ length: 16 }, (_, k) => (
                <ellipse
                  key={k}
                  cx={0}
                  cy={k * 58}
                  rx={k % 2 === 0 ? 22 : 11}
                  ry={38}
                  fill="none"
                  stroke="#12070D"
                  strokeWidth={14}
                />
              ))}
            </g>
          ))}

          {!hideDefaultFgPillars ? (
            <>
              {/* Foreground left jagged obsidian spire */}
              <g transform="translate(80 900)">
                <polygon points="-80,320 -58,-340 14,-420 76,-250 96,320" fill="#10060B" stroke={INK} strokeWidth={5} />
                <polygon points="14,-420 76,-250 88,320 42,320" fill="#7C2D12" opacity={0.45} />
              </g>

              {/* Mid-left framing spiked forge pillar (x = 420) */}
              <g transform="translate(420 920)">
                <polygon points="-72,320 -54,-310 6,-390 62,-270 76,320" fill="#0F060B" stroke={INK} strokeWidth={5} />
                <polygon points="6,-390 62,-270 72,320 34,320" fill="#EA580C" opacity={0.42} />
              </g>

              {/* Mid-right framing spiked forge pillar (x = 1480) */}
              <g transform="translate(1480 910)">
                <polygon points="-74,320 -46,-360 22,-440 102,-240 116,320" fill="#10060B" stroke={INK} strokeWidth={5} />
                <polygon points="-46,-360 22,-440 14,320 -50,320" fill="#7C2D12" opacity={0.45} />
              </g>
            </>
          ) : null}

          {foregroundExtra}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 6 (depth 1.56): RISING VOLCANIC ASH EMBERS ==================== */}
      <DepthPlane depth={1.56} blur={clamp(fgBlur * 0.55 + 1.0, 1.0, 8)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {embers.map((e, idx) => (
            <polygon
              key={idx}
              points={`0,${-e.sz * 1.3} ${e.sz * 0.65},0 0,${e.sz * 1.3} ${-e.sz * 0.65},0`}
              fill={e.bright ? "#FEF08A" : "#F97316"}
              opacity={0.78}
              transform={`translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) rotate(${(t * 70 + idx * 31).toFixed(1)})`}
            />
          ))}
        </svg>
      </DepthPlane>
    </>
  );
};
