import React from "react";
import { DepthPlane, useRiftCamera } from "../engine/camera";
import { clamp, hash, useUid } from "../engine/math";

/**
 * Spatial Variation C — 7-Plane 2.5D Environment: "Grand Starlight Glass Observatory Dome".
 *
 * Soaring vaulted architectural interior with:
 *  - Plane 0 (0.16): Deep cosmic galaxy starfield & glowing constellations visible through the glass dome
 *  - Plane 1 (0.34): Distant mountain peaks & clouds encircling the glass pavilion
 *  - Plane 2 (0.58): Colossal vaulted brass-and-glass dome ribs + slowly rotating golden Ceiling Orrery
 *  - Plane 3 (0.82): Sweeping curved mezzanine library gallery, glowing bookcases, brass chandeliers & columns
 *  - Plane 4 (1.00): Polished celestial marble terrace (y = 780) inlaid with a golden astrolabe compass + stepped dais
 *  - Plane 5 (1.34): Foreground brass observatory telescope silhouette & hanging golden pendulum
 *  - Plane 6 (1.56): Floating golden starlight motes
 */

export type GlassObservatoryAtrium25DProps = {
  t: number;
  bgBlur?: number;
  midBlur?: number;
  heroBlur?: number;
  fgBlur?: number;
  hideDefaultFgPillars?: boolean;
  foregroundExtra?: React.ReactNode;
  children?: React.ReactNode;
};

const INK = "#12102B";

export const GlassObservatoryAtrium25D: React.FC<GlassObservatoryAtrium25DProps> = ({
  t,
  bgBlur = 0,
  midBlur = 0,
  heroBlur = 0,
  fgBlur = 4.8,
  hideDefaultFgPillars = false,
  foregroundExtra,
  children,
}) => {
  const u = useUid();
  const { cam } = useRiftCamera();
  const vpX = 960 + (cam.x - 960) * 0.42;

  const stars = Array.from({ length: 68 }, (_, i) => ({
    x: -440 + hash(i, 3) * 2800,
    y: -380 + hash(i, 7) * 980,
    r: 1.4 + hash(i, 11) * 3.0,
    tw: 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * (1.8 + hash(i, 13) * 3) + i)),
    gold: hash(i, 17) > 0.65,
  }));

  const motes = Array.from({ length: 32 }, (_, i) => ({
    x: -240 + hash(i, 21) * 2400 + Math.sin(t * 0.8 + i) * 30,
    y: ((hash(i, 23) * 1160 - t * (32 + hash(i, 29) * 36)) % 1160 + 1160) % 1160 - 60,
    r: 3 + hash(i, 31) * 5,
    op: 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.5 + i)),
  }));

  return (
    <>
      {/* ==================== PLANE 0 (depth 0.16): DEEP ASTRAL GALAXY BEHIND THE GLASS DOME ==================== */}
      <DepthPlane depth={0.16} blur={bgBlur * 1.15}>
        <div
          style={{
            position: "absolute",
            left: -760,
            top: -540,
            width: 3440,
            height: 2160,
            background: "linear-gradient(180deg, #05061A 0%, #0C1438 40%, #1C1B54 74%, #131136 100%)",
          }}
        />
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <filter id={`${u}-galBlur`} x="-20%" y="-40%" width="140%" height="180%">
              <feGaussianBlur stdDeviation="34" />
            </filter>
          </defs>
          <g filter={`url(#${u}-galBlur)`}>
            <ellipse cx={960} cy={220} rx={780} ry={170} fill="#3B82F6" opacity={0.28} transform="rotate(-10 960 220)" />
            <ellipse cx={1040} cy={250} rx={520} ry={120} fill="#A855F7" opacity={0.34} transform="rotate(-10 1040 250)" />
            <ellipse cx={860} cy={190} rx={360} ry={90} fill="#FFB020" opacity={0.22} />
          </g>
          {stars.map((s, idx) => (
            <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill={s.gold ? "#FFF3B0" : "#E0F2FE"} opacity={s.tw} />
          ))}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 1 (depth 0.34): DISTANT MOUNTAIN PEAKS & CLOUD SEA OUTSIDE DOME ==================== */}
      <DepthPlane depth={0.34} blur={bgBlur}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path
            d="M -640,860 L -260,520 L 140,660 L 480,470 L 820,620 L 1220,450 L 1600,610 L 1980,480 L 2540,760 L 2540,1240 L -640,1240 Z"
            fill="#11163A"
            opacity={0.82}
          />
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 2 (depth 0.58): VAULTED GLASS DOME RIBS & SPINNING GOLDEN CEILING ORRERY ==================== */}
      <DepthPlane depth={0.58} blur={midBlur * 0.7}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-domeRay`} x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.26} />
              <stop offset="50%" stopColor="#60A5FA" stopOpacity={0.14} />
              <stop offset="100%" stopColor="#1C1B54" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Soaring curved brass-and-iron glass dome arches spanning overhead */}
          <path d="M -320,820 C -280,-120 380,-240 960,-240 C 1540,-240 2200,-120 2240,820" fill="none" stroke="#2D2959" strokeWidth={24} />
          <path d="M -320,820 C -280,-120 380,-240 960,-240 C 1540,-240 2200,-120 2240,820" fill="none" stroke="#DFA02A" strokeWidth={4} opacity={0.68} />
          {/* Inner cathedral dome ribs */}
          <path d="M 140,820 C 180,60 540,-180 960,-180 C 1380,-180 1740,60 1780,820" fill="none" stroke="#272452" strokeWidth={16} />
          <path d="M 520,820 C 560,160 720,-160 960,-160 C 1200,-160 1360,160 1400,820" fill="none" stroke="#272452" strokeWidth={12} />
          {/* Horizontal dome glass muntin rings */}
          <path d="M -220,340 Q 960,160 2140,340" fill="none" stroke="#2D2959" strokeWidth={10} />
          <path d="M -120,120 Q 960,-40 2040,120" fill="none" stroke="#2D2959" strokeWidth={8} />

          {/* COLOSSAL SPINNING GOLDEN ASTRONOMICAL ORRERY SUSPENDED FROM THE DOME APEX! */}
          <g transform="translate(960 220)">
            {/* Central brass suspension rod */}
            <line x1={0} y1={-460} x2={0} y2={0} stroke="#DFA02A" strokeWidth={8} />
            {/* Rotating concentric astrolabe rings */}
            <g transform={`rotate(${(t * 14).toFixed(2)})`}>
              <ellipse rx={260} ry={76} fill="none" stroke="#FFB020" strokeWidth={6} opacity={0.85} />
              <circle cx={260} cy={0} r={16} fill="#38BDF8" stroke={INK} strokeWidth={3.5} />
              <circle cx={-260} cy={0} r={12} fill="#E879F9" stroke={INK} strokeWidth={3} />
            </g>
            <g transform={`rotate(${(-t * 20 + 28).toFixed(2)})`}>
              <ellipse rx={182} ry={58} fill="none" stroke="#FFF3B0" strokeWidth={4.5} opacity={0.8} />
              <circle cx={182} cy={0} r={13} fill="#FFB020" stroke={INK} strokeWidth={3} />
            </g>
            {/* Glowing solar core sphere */}
            <circle r={34} fill="#FFB020" stroke={INK} strokeWidth={4} />
            <circle r={18} fill="#FFF3B0" />
          </g>

          {/* Soft starlight shaft pouring straight down from the dome apex */}
          <polygon points="680,-240 1240,-240 1460,960 460,960" fill={`url(#${u}-domeRay)`} style={{ mixBlendMode: "screen" }} />
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 3 (depth 0.82): CURVED MEZZANINE LIBRARY GALLERY & ARCHED COLUMNS ==================== */}
      <DepthPlane depth={0.82} blur={midBlur * 0.35}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* Left & Right Grand Observatory Marble Columns & Curved Mezzanine Bookcases */}
          {[
            { x: -160, side: 1 },
            { x: 1620, side: -1 },
          ].map((wing, wi) => (
            <g key={wi} transform={`translate(${wing.x} 0)`}>
              {/* Tall arched library wall */}
              <rect x={0} y={140} width={460} height={640} fill="#1A173B" stroke={INK} strokeWidth={4.4} />
              {/* Illuminated built-in bookshelves */}
              {[220, 320, 420, 520].map((sy, si) => (
                <g key={si}>
                  <rect x={42} y={sy} width={376} height={74} fill="#120F2B" stroke={INK} strokeWidth={3.5} />
                  {Array.from({ length: 12 }, (_, bi) => (
                    <rect
                      key={bi}
                      x={52 + bi * 30}
                      y={sy + 14 + (bi % 3) * 6}
                      width={22}
                      height={58 - (bi % 3) * 6}
                      rx={2}
                      fill={bi % 4 === 0 ? "#7C3AED" : bi % 4 === 1 ? "#DFA02A" : bi % 4 === 2 ? "#2563EB" : "#4C1D95"}
                      stroke={INK}
                      strokeWidth={2}
                    />
                  ))}
                </g>
              ))}
              {/* Ornate brass mezzanine railing */}
              <rect x={0} y={404} width={460} height={18} fill="#DFA02A" stroke={INK} strokeWidth={3.6} />
            </g>
          ))}

          {/* Twin Tall Fluted Marble Columns framing the central cosmic window */}
          {[330, 1590].map((cx, i) => (
            <g key={i} transform={`translate(${cx} 0)`}>
              <rect x={-46} y={-240} width={92} height={1020} fill="#25224D" stroke={INK} strokeWidth={4.4} />
              <rect x={12} y={-240} width={34} height={1020} fill="#3B3675" opacity={0.72} />
              <line x1={-16} y1={-240} x2={-16} y2={760} stroke={INK} strokeWidth={2.8} opacity={0.48} />
              <line x1={12} y1={-240} x2={12} y2={760} stroke={INK} strokeWidth={2.8} opacity={0.48} />
              {/* Golden column capital & base plinth */}
              <rect x={-62} y={718} width={124} height={42} rx={4} fill="#35306B" stroke={INK} strokeWidth={4} />
              <rect x={-56} y={706} width={112} height={14} fill="#DFA02A" stroke={INK} strokeWidth={3.2} />
            </g>
          ))}

          {/* Low curved marble & gold observatory balustrade spanning the center rear window */}
          <g transform="translate(0 738)">
            <rect x={376} y={-44} width={1168} height={54} fill="#1F1C45" stroke={INK} strokeWidth={4} />
            <rect x={370} y={-56} width={1180} height={16} rx={3} fill="#DFA02A" stroke={INK} strokeWidth={3.6} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 4 (depth 1.00): CELESTIAL MARBLE FLOOR, GOLDEN COMPASS MOSAIC & DAIS ==================== */}
      <DepthPlane depth={1.0} blur={clamp(heroBlur, 0, 12)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-marble`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#262554" />
              <stop offset="48%" stopColor="#1B1A40" />
              <stop offset="100%" stopColor="#100F2B" />
            </linearGradient>
            <clipPath id={`${u}-marble-clip`}>
              <rect x={-680} y={740} width={3360} height={420} />
            </clipPath>
          </defs>

          {/* Polished Celestial Marble Floor spanning the observatory hall */}
          <rect x={-680} y={740} width={3360} height={460} fill={`url(#${u}-marble)`} stroke={INK} strokeWidth={4.2} />

          <g clipPath={`url(#${u}-marble-clip)`}>
            {/* Perspective radial marble tile seams */}
            {Array.from({ length: 22 }, (_, i) => -540 + i * 144).map((mx, idx) => {
              const topX = vpX + (mx - vpX) * 0.44;
              return <line key={idx} x1={topX} y1={740} x2={mx} y2={1160} stroke={INK} strokeWidth={2.5} opacity={0.5} />;
            })}

            {/* Giant Inlaid Golden Celestial Compass / Astrolabe Mosaic centered on the marble floor (y = 780!) */}
            <g transform="translate(960 794)">
              <ellipse rx={440} ry={58} fill="#1E1C4A" stroke="#DFA02A" strokeWidth={5} />
              <ellipse rx={360} ry={44} fill="none" stroke="#60A5FA" strokeWidth={3} strokeDasharray="16 10" opacity={0.78} />
              <ellipse rx={210} ry={26} fill="none" stroke="#FFB020" strokeWidth={4} opacity={0.85} />
              {/* 8-point compass star rays */}
              <line x1={-430} y1={0} x2={430} y2={0} stroke="#FFB020" strokeWidth={3} opacity={0.72} />
              <line x1={0} y1={-56} x2={0} y2={56} stroke="#FFB020" strokeWidth={3} opacity={0.72} />
            </g>
          </g>

          {/* Elevated side marble dais steps framing left & right edges */}
          <rect x={-680} y={718} width={860} height={28} fill="#312F66" stroke={INK} strokeWidth={4} />
          <rect x={1740} y={718} width={860} height={28} fill="#312F66" stroke={INK} strokeWidth={4} />

          {children}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 5 (depth 1.34): FOREGROUND BRASS TELESCOPE & HANGING PENDULUM ==================== */}
      <DepthPlane depth={1.34} blur={clamp(fgBlur, 0, 14)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {!hideDefaultFgPillars ? (
            <>
              {/* Foreground left silhouette of an ornate brass observatory telescope angled up toward the cosmos */}
              <g transform="translate(150 960)">
                <line x1={-40} y1={220} x2={20} y2={-160} stroke="#0B0A1F" strokeWidth={24} />
                <line x1={120} y1={220} x2={30} y2={-160} stroke="#0B0A1F" strokeWidth={22} />
                <g transform="translate(26 -170) rotate(-32)">
                  <rect x={-180} y={-34} width={440} height={68} rx={12} fill="#0F0D26" stroke="#DFA02A" strokeWidth={5} />
                  <rect x={240} y={-44} width={42} height={88} rx={6} fill="#141133" stroke="#DFA02A" strokeWidth={5} />
                </g>
              </g>
              {/* Foreground right ornate marble arch pillar */}
              <g transform="translate(1840 540)">
                <rect x={-52} y={-680} width={160} height={1480} fill="#0B0A1F" stroke={INK} strokeWidth={5} />
                <line x1={-52} y1={-680} x2={-52} y2={800} stroke="#DFA02A" strokeWidth={4} opacity={0.45} />
              </g>
            </>
          ) : null}

          {foregroundExtra}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 6 (depth 1.56): FLOATING GOLDEN STARLIGHT MOTES ==================== */}
      <DepthPlane depth={1.56} blur={clamp(fgBlur * 0.45 + 1.0, 1.0, 7)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {motes.map((m, i) => (
            <circle key={i} cx={m.x} cy={m.y} r={m.r} fill={i % 2 === 0 ? "#FFF3B0" : "#93C5FD"} opacity={m.op} />
          ))}
        </svg>
      </DepthPlane>
    </>
  );
};
