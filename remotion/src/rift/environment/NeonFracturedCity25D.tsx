import React from "react";
import { DepthPlane, useRiftCamera } from "../engine/camera";
import { clamp, hash, useUid } from "../engine/math";
import { RiftPortal } from "../fx/RiftPortal";

/**
 * Biome 2 — 7-Plane 2.5D Environment: "Fractured Neon Avenue" (Rain-Slicked Cyber-Noir Twilight City).
 *
 * Strictly obeys Rift Realms 2.5D standards:
 *  - Wide-stage overscan (x: -700..2700, y: -480..1380) with overflow: "visible"
 *  - Exact hero boot-sole contact plane at y = 780
 *  - Dynamic rack-focus blur channels (bgBlur, midBlur, heroBlur, fgBlur)
 *  - Softened Gaussian volumetric halos & rain atmosphere
 */

export type NeonFracturedCity25DProps = {
  t: number;
  bgBlur?: number;
  midBlur?: number;
  heroBlur?: number;
  fgBlur?: number;
  hideDefaultFgPillars?: boolean;
  foregroundExtra?: React.ReactNode;
  showPortal?: boolean;
  portalX?: number;
  portalY?: number;
  portalSurge?: number;
  rainIntensity?: number;
  children?: React.ReactNode;
};

const INK = "#14112B";

/** Perspective rain-slicked city avenue deck (Plane 4, depth = 1.0, boot soles at y = 780) */
const NeonAvenueDeck: React.FC<{ t: number; uid: string }> = ({ t, uid }) => {
  const { cam } = useRiftCamera();
  const vpX = 960 + (cam.x - 960) * 0.46;
  const vpY = 475;

  const TOP = 736;
  const BOT = 856;
  const LEFT = -680;
  const RIGHT = 2680;
  const seamXs = Array.from({ length: 22 }, (_, i) => -500 + i * 146);
  const pulse = 0.72 + Math.sin(t * 3.8) * 0.24;

  return (
    <g>
      {/* Below-curb dark street foreground skirt */}
      <rect x={LEFT} y={BOT} width={RIGHT - LEFT} height={520} fill="#080614" />

      {/* Raised concrete curb lip */}
      <rect x={LEFT} y={BOT - 26} width={RIGHT - LEFT} height={28} fill="#1A1830" stroke={INK} strokeWidth={4} />
      <rect x={LEFT} y={BOT - 26} width={RIGHT - LEFT} height={6} fill="#38345E" opacity={0.75} />

      {/* Main rain-slicked obsidian asphalt avenue */}
      <rect x={LEFT} y={TOP} width={RIGHT - LEFT} height={BOT - 26 - TOP} fill={`url(#${uid}-road)`} stroke={INK} strokeWidth={4} />

      {/* Far sidewalk curb rim with cyan-violet wet neon bounce */}
      <rect x={LEFT} y={TOP - 16} width={RIGHT - LEFT} height={18} fill="#231E42" stroke={INK} strokeWidth={3.6} />
      <line x1={LEFT} y1={TOP + 1} x2={RIGHT} y2={TOP + 1} stroke="#38BDF8" strokeWidth={2.8} opacity={0.55} />

      <g clipPath={`url(#${uid}-road-clip)`}>
        {/* Perspective pavement expansion seams */}
        {seamXs.map((sx, idx) => {
          const dx = sx - vpX;
          const dy = BOT - 26 - vpY;
          const ratioTop = (TOP - vpY) / dy;
          const topX = vpX + dx * ratioTop;
          return <line key={idx} x1={topX} y1={TOP} x2={sx} y2={BOT - 26} stroke={INK} strokeWidth={2.6} opacity={0.55} />;
        })}

        {/* Dashed glowing amber road lane dashes along y = 782 */}
        {Array.from({ length: 18 }, (_, i) => -460 + i * 180).map((dx) => (
          <rect key={dx} x={dx} y={780} width={78} height={6} rx={3} fill="#FFB020" opacity={0.65} />
        ))}

        {/* Glowing violet/cyan Rift fracture cracks snaking across the wet asphalt */}
        <path
          d="M 480,762 L 560,776 L 620,768 L 710,790 M 1080,758 L 1145,782 L 1220,774 L 1310,796"
          fill="none"
          stroke="#A855F7"
          strokeWidth={3.2}
          strokeLinecap="round"
          opacity={0.72 * pulse}
        />
        <path
          d="M 480,762 L 560,776 L 620,768 L 710,790 M 1080,758 L 1145,782 L 1220,774 L 1310,796"
          fill="none"
          stroke="#E879F9"
          strokeWidth={1.4}
          strokeLinecap="round"
          opacity={0.9 * pulse}
        />

        {/* Softened neon puddle reflection pools smeared across the wet street */}
        <g filter={`url(#${uid}-poolBlur)`} style={{ mixBlendMode: "screen" }}>
          <ellipse cx={420} cy={778} rx={220} ry={24} fill="#38BDF8" opacity={0.28} />
          <ellipse cx={960} cy={784} rx={270} ry={28} fill="#FFB020" opacity={0.26} />
          <ellipse cx={1480} cy={780} rx={340} ry={30} fill="#A855F7" opacity={0.36} />
        </g>
      </g>
    </g>
  );
};

export const NeonFracturedCity25D: React.FC<NeonFracturedCity25DProps> = ({
  t,
  bgBlur = 0,
  midBlur = 0,
  heroBlur = 0,
  fgBlur = 4.8,
  hideDefaultFgPillars = false,
  foregroundExtra,
  showPortal = true,
  portalX = 1600,
  portalY = 485,
  portalSurge = 0.3,
  rainIntensity = 0.85,
  children,
}) => {
  const u = useUid();

  // Deterministic skyscraper silhouettes for Plane 1 (depth 0.34)
  const farTowers = Array.from({ length: 24 }, (_, i) => {
    const bx = -580 + i * 134;
    const bw = 92 + hash(i, 3) * 68;
    const bh = 250 + hash(i, 7) * 390;
    const hasSpire = hash(i, 11) > 0.62;
    const accent = i % 3 === 0 ? "#38BDF8" : i % 3 === 1 ? "#FFB020" : "#C084FC";
    return { bx, bw, bh, hasSpire, accent };
  });

  // Midground city blocks & neon vertical signs (Plane 2, depth 0.56)
  const midBlocks = [
    { x: -340, w: 290, h: 490, signCol: "#38BDF8" },
    { x: 40, w: 320, h: 540, signCol: "#FFB020" },
    { x: 470, w: 280, h: 430, signCol: "#E879F9" },
    { x: 860, w: 340, h: 520, signCol: "#38BDF8" },
    { x: 1320, w: 310, h: 460, signCol: "#FFB020" },
    { x: 1760, w: 350, h: 550, signCol: "#A855F7" },
    { x: 2210, w: 310, h: 480, signCol: "#38BDF8" },
  ];

  // Streetlamp X positions along Plane 3 (depth 0.80)
  const lamps = [-220, 260, 740, 1220, 1780, 2240];

  // Subtle periodic storm lightning flash in far clouds
  const flashWave = Math.pow(Math.max(0, Math.sin(t * 2.1 + 0.5) * Math.sin(t * 7.3)), 10);

  return (
    <>
      {/* ==================== PLANE 0 (depth 0.16): STORMY TWILIGHT SKY & VOLUMETRIC CLOUDS ==================== */}
      <DepthPlane depth={0.16} blur={bgBlur * 1.15}>
        <div
          style={{
            position: "absolute",
            left: -760,
            top: -540,
            width: 3440,
            height: 2160,
            background: "linear-gradient(180deg, #070616 0%, #141033 34%, #2B1948 64%, #3D1F44 82%, #130B24 100%)",
          }}
        />
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <filter id={`${u}-cloudBlur`} x="-20%" y="-40%" width="140%" height="180%">
              <feGaussianBlur stdDeviation="32" />
            </filter>
            <linearGradient id={`${u}-cityGlow`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#FFB020" stopOpacity={0.34} />
              <stop offset="45%" stopColor="#A855F7" stopOpacity={0.24} />
              <stop offset="100%" stopColor="#141033" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Soft backlit storm cloud banks */}
          <g filter={`url(#${u}-cloudBlur)`}>
            <ellipse cx={420 + Math.sin(t * 0.25) * 40} cy={180} rx={520} ry={120} fill="#3B2163" opacity={0.55 + flashWave * 0.35} />
            <ellipse cx={1360 - Math.sin(t * 0.2) * 35} cy={140} rx={610} ry={135} fill="#2A1A52" opacity={0.62} />
            <ellipse cx={960} cy={380} rx={980} ry={180} fill="#7C3AED" opacity={0.18 + flashWave * 0.28} />
          </g>

          {/* Horizon neon city light-pollution glow */}
          <rect x={-700} y={320} width={3320} height={540} fill={`url(#${u}-cityGlow)`} style={{ mixBlendMode: "screen" }} />
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 1 (depth 0.34): DISTANT CYBER-FANTASY SKYLINE & BILLBOARDS ==================== */}
      <DepthPlane depth={0.34} blur={bgBlur}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-skyMist`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1D123B" stopOpacity={0} />
              <stop offset="72%" stopColor="#1D123B" stopOpacity={0.6} />
              <stop offset="100%" stopColor="#0D0820" stopOpacity={0.92} />
            </linearGradient>
          </defs>

          {farTowers.map((b, idx) => {
            const topY = 760 - b.bh;
            return (
              <g key={idx}>
                <rect x={b.bx} y={topY} width={b.bw} height={b.bh + 180} fill="#130E2A" stroke={INK} strokeWidth={3} />
                {/* Rim edge */}
                <rect x={b.bx + b.bw - 12} y={topY} width={12} height={b.bh + 180} fill="#23194B" opacity={0.75} />
                {b.hasSpire ? (
                  <g>
                    <line x1={b.bx + b.bw * 0.5} y1={topY} x2={b.bx + b.bw * 0.5} y2={topY - 68} stroke="#2B2157" strokeWidth={4} />
                    <circle cx={b.bx + b.bw * 0.5} cy={topY - 72} r={4.5} fill={b.accent} opacity={0.55 + 0.45 * Math.sin(t * 4 + idx)} />
                  </g>
                ) : null}
                {/* Lit window bands */}
                {Array.from({ length: 6 }, (_, r) => (
                  <rect
                    key={r}
                    x={b.bx + 14}
                    y={topY + 26 + r * 38}
                    width={b.bw - 32}
                    height={6}
                    fill={b.accent}
                    opacity={hash(idx * 13 + r, 5) > 0.45 ? 0.52 : 0.14}
                  />
                ))}
              </g>
            );
          })}

          <rect x={-700} y={500} width={3320} height={640} fill={`url(#${u}-skyMist)`} />
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 2 (depth 0.56): MIDGROUND BUILDINGS, OVERPASS & NEON SIGNS ==================== */}
      <DepthPlane depth={0.56} blur={midBlur * 0.75}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-beam`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.22} />
              <stop offset="55%" stopColor="#A855F7" stopOpacity={0.12} />
              <stop offset="100%" stopColor="#14112B" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Elevated transit overpass bridge spanning midground */}
          <g transform="translate(0 510)">
            <rect x={-680} y={0} width={3360} height={46} fill="#191434" stroke={INK} strokeWidth={4} />
            <line x1={-680} y1={14} x2={2680} y2={14} stroke="#38BDF8" strokeWidth={3} opacity={0.55} />
            {[-420, 120, 660, 1200, 1740, 2280].map((px) => (
              <rect key={px} x={px} y={46} width={54} height={320} fill="#15112C" stroke={INK} strokeWidth={4} />
            ))}
          </g>

          {/* Midground city buildings with vertical glowing neon signage */}
          {midBlocks.map((m, idx) => {
            const topY = 780 - m.h;
            return (
              <g key={idx}>
                <rect x={m.x} y={topY} width={m.w} height={m.h + 120} fill="#1A1536" stroke={INK} strokeWidth={4.2} />
                <rect x={m.x + m.w - 38} y={topY} width={38} height={m.h + 120} fill="#261F4D" opacity={0.7} />
                {/* Glowing warm windows */}
                {Array.from({ length: 5 }, (_, row) =>
                  Array.from({ length: 3 }, (_, col) => {
                    const lit = hash(idx * 29 + row * 7 + col, 9) > 0.38;
                    return (
                      <rect
                        key={`${row}-${col}`}
                        x={m.x + 28 + col * 72}
                        y={topY + 46 + row * 68}
                        width={42}
                        height={28}
                        rx={3}
                        fill={lit ? "#FFB020" : "#120E26"}
                        opacity={lit ? 0.72 : 0.9}
                        stroke={INK}
                        strokeWidth={2.5}
                      />
                    );
                  }),
                )}
                {/* Vertical glowing neon billboard sign hanging off building edge */}
                <g transform={`translate(${m.x + m.w - 14} ${topY + 72})`}>
                  <rect x={0} y={0} width={38} height={154} rx={8} fill="#110D24" stroke={m.signCol} strokeWidth={4} />
                  <line x1={19} y1={24} x2={19} y2={130} stroke={m.signCol} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
                  <circle cx={19} cy={22} r={7} fill="#FFF3B0" />
                </g>
              </g>
            );
          })}

          {/* Diagonal rain-haze searchlight cones */}
          <g style={{ mixBlendMode: "screen" }}>
            <polygon points="240,-280 480,-280 180,960 -80,960" fill={`url(#${u}-beam)`} opacity={0.7} />
            <polygon points="1080,-280 1380,-280 1020,960 720,960" fill={`url(#${u}-beam)`} opacity={0.75} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 3 (depth 0.80): STREETLAMPS, STOREFRONT CURB & RIFT PORTAL ==================== */}
      <DepthPlane depth={0.8} blur={midBlur * 0.4}>
        {showPortal ? <RiftPortal t={t} x={portalX} y={portalY} open={1} scale={0.92} surge={portalSurge} /> : null}

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <radialGradient id={`${u}-lampHalo`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.82} />
              <stop offset="38%" stopColor="#FFB020" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#FFB020" stopOpacity={0} />
            </radialGradient>
            <linearGradient id={`${u}-lampCone`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#FFB020" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Low urban safety barrier wall along far sidewalk */}
          <rect x={-640} y={704} width={3240} height={36} fill="#1E193C" stroke={INK} strokeWidth={3.8} />
          <line x1={-640} y1={714} x2={2600} y2={714} stroke="#38BDF8" strokeWidth={2.5} opacity={0.5} />

          {/* Glowing Streetlamps with volumetric warm light cones */}
          {lamps.map((lx, idx) => (
            <g key={idx} transform={`translate(${lx} 734)`}>
              {/* Volumetric light cone pooling onto the wet street */}
              <polygon points="34,-340 164,20 -96,20" fill={`url(#${u}-lampCone)`} style={{ mixBlendMode: "screen" }} />
              {/* Lamp post */}
              <path d="M -8,0 L -6,-352 C -6,-372 14,-376 42,-362 L 48,-348 L 12,-352 L 10,0 Z" fill="#231D42" stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
              {/* Glowing lantern head */}
              <ellipse cx={34} cy={-346} rx={22} ry={8} fill="#FFF3B0" stroke={INK} strokeWidth={3} />
              <circle cx={34} cy={-344} r={78} fill={`url(#${u}-lampHalo)`} style={{ mixBlendMode: "screen" }} />
            </g>
          ))}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 4 (depth 1.00): HERO RAIN-SLICKED AVENUE + CHARACTERS ==================== */}
      <DepthPlane depth={1.0} blur={clamp(heroBlur, 0, 12)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-road`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E1A3B" />
              <stop offset="45%" stopColor="#17142E" />
              <stop offset="100%" stopColor="#0E0B20" />
            </linearGradient>
            <clipPath id={`${u}-road-clip`}>
              <rect x={-680} y={736} width={3360} height={94} />
            </clipPath>
            <filter id={`${u}-poolBlur`} x="-20%" y="-80%" width="140%" height="260%">
              <feGaussianBlur stdDeviation="16 6" />
            </filter>
          </defs>

          <NeonAvenueDeck t={t} uid={u} />
          {children}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 5 (depth 1.34): FOREGROUND SILHOUETTED STREET POLES, BARRIERS & WIRES ==================== */}
      <DepthPlane depth={1.34} blur={clamp(fgBlur, 0, 14)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* Overhead drooping powerlines sweeping across upper lens */}
          <path d="M -520,60 Q 460,185 1380,45 Q 1980,145 2560,20" fill="none" stroke="#0A0818" strokeWidth={7} />
          <path d="M -520,96 Q 480,220 1420,82 Q 2020,180 2560,64" fill="none" stroke="#0C091D" strokeWidth={5} />

          {!hideDefaultFgPillars ? (
            <>
              {/* Foreground left traffic pole */}
              <g transform="translate(140 880)">
                <rect x={-26} y={-560} width={52} height={860} fill="#0A0819" stroke={INK} strokeWidth={4} />
                <rect x={-40} y={-410} width={86} height={128} rx={12} fill="#0F0B22" stroke={INK} strokeWidth={4} />
                <circle cx={4} cy={-376} r={14} fill="#FF3B5C" opacity={0.85} />
                <circle cx={4} cy={-322} r={14} fill="#38BDF8" opacity={0.4} />
              </g>

              {/* Mid-track parallax wipe neon street bollard / utility pole (x = 920) */}
              <g transform="translate(920 910)">
                <rect x={-32} y={-370} width={64} height={680} fill="#0A0818" stroke={INK} strokeWidth={4.5} />
                <rect x={22} y={-350} width={8} height={620} fill="#38BDF8" opacity={0.45} />
                <rect x={-52} y={-120} width={104} height={36} rx={6} fill="#14102B" stroke="#FFB020" strokeWidth={4} />
              </g>

              {/* Foreground right silhouette girder */}
              <g transform="translate(1840 880)">
                <rect x={-48} y={-520} width={96} height={820} fill="#090717" stroke={INK} strokeWidth={4.5} />
                <rect x={-48} y={-520} width={10} height={820} fill="#A855F7" opacity={0.42} />
              </g>
            </>
          ) : null}

          {foregroundExtra}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 6 (depth 1.56): SLANTED FALLING RAIN & BOKEH DROPLETS ==================== */}
      <DepthPlane depth={1.56} blur={clamp(fgBlur * 0.35 + 0.8, 0.8, 6)}>
        {rainIntensity > 0.02 ? (
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <g opacity={clamp(rainIntensity) * 0.72}>
              {Array.from({ length: 64 }, (_, i) => {
                const spd = 1150 + hash(i, 1) * 750;
                const x0 = hash(i, 2) * 2600 - 340;
                const y0 = hash(i, 3) * 1400 - 200;
                const ry = ((y0 + t * spd) % 1400 + 1400) % 1400 - 200;
                const rx = ((x0 - t * spd * 0.24) % 2600 + 2600) % 2600 - 340;
                const len = 42 + hash(i, 4) * 54;
                const col = i % 5 === 0 ? "#38BDF8" : i % 7 === 0 ? "#E879F9" : "#CBD5E1";
                return (
                  <line
                    key={i}
                    x1={rx}
                    y1={ry}
                    x2={rx - len * 0.24}
                    y2={ry + len}
                    stroke={col}
                    strokeWidth={1.6 + hash(i, 5) * 1.4}
                    strokeLinecap="round"
                    opacity={0.32 + hash(i, 6) * 0.4}
                  />
                );
              })}
            </g>
          </svg>
        ) : null}
      </DepthPlane>
    </>
  );
};
