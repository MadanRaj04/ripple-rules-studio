import React from "react";
import { DepthPlane, useRiftCamera } from "../engine/camera";
import { clamp, hash, useUid } from "../engine/math";

/**
 * Spatial Variation B — 7-Plane 2.5D Environment: "Flint's Skyline Loft Room / Arcane Study".
 *
 * Indoor 2.5D room (inspired by Ripple Rules' cozy bedroom/interior staging, upgraded to full cel-shaded
 * Rift Realms dark-fantasy quality!) with a real panoramic loft window cutout so the twilight city
 * skyline & Fractured Moon parallax independently OUTSIDE the room as the camera moves!
 *
 * Exact hero floor contact plane: y = 780 (warm hardwood floor + circular woven arcane rug).
 */

export type ArcaneLoftRoom25DProps = {
  t: number;
  bgBlur?: number;
  midBlur?: number;
  heroBlur?: number;
  fgBlur?: number;
  hideDefaultFgPillars?: boolean;
  foregroundExtra?: React.ReactNode;
  children?: React.ReactNode;
};

const INK = "#14112B";

export const ArcaneLoftRoom25D: React.FC<ArcaneLoftRoom25DProps> = ({
  t,
  bgBlur = 0,
  midBlur = 0,
  heroBlur = 0,
  fgBlur = 5.2,
  hideDefaultFgPillars = false,
  foregroundExtra,
  children,
}) => {
  const u = useUid();
  const { cam } = useRiftCamera();
  const vpX = 960 + (cam.x - 960) * 0.45;

  // Floating sunlit dust motes inside the room (Plane 6, depth 1.50)
  const dust = Array.from({ length: 34 }, (_, i) => {
    const x = -120 + hash(i, 1) * 2160 + Math.sin(t * 0.7 + i) * 24;
    const y = 80 + hash(i, 2) * 860 - ((t * (14 + hash(i, 3) * 18)) % 180);
    const r = 2.4 + hash(i, 4) * 4.2;
    const op = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 + i));
    return { x, y, r, op };
  });

  // Panoramic loft window opening bounds in Plane 2 (depth 0.70): x = 520..1400, y = 110..560
  const WIN_L = 520;
  const WIN_R = 1400;
  const WIN_T = 110;
  const WIN_B = 560;

  const lampSway = Math.sin(t * 1.35) * 2.2;

  return (
    <>
      {/* ==================== PLANE 0 (depth 0.18): OUTSIDE TWILIGHT SKY & RIFT MOON (VISIBLE THROUGH WINDOW!) ==================== */}
      <DepthPlane depth={0.18} blur={bgBlur + 0.8}>
        <div
          style={{
            position: "absolute",
            left: -760,
            top: -540,
            width: 3440,
            height: 2160,
            background: "linear-gradient(180deg, #0D0924 0%, #24164E 42%, #5C2B6B 72%, #D97757 100%)",
          }}
        />
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <radialGradient id={`${u}-outMoon`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.9} />
              <stop offset="45%" stopColor="#A855F7" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#24164E" stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* Glowing moon framed right outside the panoramic loft window */}
          <g transform="translate(1140 245)">
            <circle r={190} fill={`url(#${u}-outMoon)`} style={{ mixBlendMode: "screen" }} />
            <circle r={62} fill="#FFF3B0" opacity={0.94} />
            <ellipse rx={104} ry={24} fill="none" stroke="#C084FC" strokeWidth={2.5} opacity={0.5} transform="rotate(-14)" />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 1 (depth 0.36): OUTSIDE CITY SKYLINE PARALLAXING BEHIND WINDOW GLASS ==================== */}
      <DepthPlane depth={0.36} blur={bgBlur + 1.2}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[360, 500, 640, 770, 910, 1050, 1210, 1360, 1510].map((bx, i) => {
            const bw = 96 + (i % 3) * 32;
            const topY = 260 + ((i * 53) % 160);
            return (
              <g key={i}>
                <rect x={bx} y={topY} width={bw} height={640 - topY} fill="#1D153D" stroke={INK} strokeWidth={3} />
                <rect x={bx + bw - 14} y={topY} width={14} height={640 - topY} fill="#382569" opacity={0.7} />
                {Array.from({ length: 5 }, (_, r) => (
                  <rect
                    key={r}
                    x={bx + 14}
                    y={topY + 24 + r * 36}
                    width={bw - 32}
                    height={8}
                    fill={i % 2 === 0 ? "#FFB020" : "#38BDF8"}
                    opacity={hash(i * 11 + r, 3) > 0.38 ? 0.65 : 0.14}
                  />
                ))}
              </g>
            );
          })}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 2 (depth 0.72): INTERIOR BACK WALL WITH REAL PANORAMIC WINDOW CUTOUT ==================== */}
      <DepthPlane depth={0.72} blur={midBlur * 0.7}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-wallGrad`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#262040" />
              <stop offset="65%" stopColor="#2E264D" />
              <stop offset="100%" stopColor="#1E1936" />
            </linearGradient>
            <linearGradient id={`${u}-winRay`} x1="0.4" y1="0" x2="0.6" y2="1">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.28} />
              <stop offset="55%" stopColor="#FFB020" stopOpacity={0.1} />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Back wall with REAL evenodd window cutout so Planes 0 & 1 parallax live outside! */}
          <path
            fillRule="evenodd"
            d={`M -680,-420 L 2600,-420 L 2600,980 L -680,980 Z M ${WIN_L},${WIN_T} L ${WIN_R},${WIN_T} L ${WIN_R},${WIN_B} L ${WIN_L},${WIN_B} Z`}
            fill={`url(#${u}-wallGrad)`}
          />

          {/* Subtle vertical architectural wood-panel grooves on the loft wall */}
          {Array.from({ length: 24 }, (_, i) => -540 + i * 130).map((px) => {
            if (px > WIN_L && px < WIN_R) {
              return (
                <g key={px}>
                  <line x1={px} y1={-420} x2={px} y2={WIN_T} stroke={INK} strokeWidth={2.5} opacity={0.32} />
                  <line x1={px} y1={WIN_B} x2={px} y2={760} stroke={INK} strokeWidth={2.5} opacity={0.32} />
                </g>
              );
            }
            return <line key={px} x1={px} y1={-420} x2={px} y2={760} stroke={INK} strokeWidth={2.5} opacity={0.32} />;
          })}

          {/* Warm lower wood wainscot trim rail running horizontally across wall */}
          <rect x={-680} y={562} width={3280} height={20} fill="#3D315C" stroke={INK} strokeWidth={3.8} />
          <rect x={-680} y={582} width={3280} height={190} fill="#211B3B" stroke={INK} strokeWidth={3.8} />

          {/* Panoramic Loft Window Frame, Mullions & Subtle Glass Glare */}
          <rect x={WIN_L} y={WIN_T} width={WIN_R - WIN_L} height={WIN_B - WIN_T} fill="none" stroke="#181330" strokeWidth={18} />
          <rect x={WIN_L} y={WIN_T} width={WIN_R - WIN_L} height={WIN_B - WIN_T} fill="none" stroke="#4D3E78" strokeWidth={4} />
          <line x1={813} y1={WIN_T} x2={813} y2={WIN_B} stroke="#181330" strokeWidth={12} />
          <line x1={1106} y1={WIN_T} x2={1106} y2={WIN_B} stroke="#181330" strokeWidth={12} />
          <line x1={WIN_L} y1={350} x2={WIN_R} y2={350} stroke="#181330" strokeWidth={10} />
          {/* Deep wooden window sill */}
          <rect x={WIN_L - 22} y={WIN_B - 6} width={WIN_R - WIN_L + 44} height={24} rx={4} fill="#46376B" stroke={INK} strokeWidth={4} />
          {/* Diagonal glass reflection highlight */}
          <polygon points="560,120 670,120 580,540 530,540" fill="#EDE9FE" opacity={0.08} />
          <polygon points="1160,120 1240,120 1150,540 1110,540" fill="#FFF3B0" opacity={0.07} />

          {/* Left Wall: Floating Bookshelf + Glowing Potions & Books */}
          <g transform="translate(150 280)">
            <rect x={0} y={0} width={280} height={20} rx={4} fill="#4A386B" stroke={INK} strokeWidth={4} />
            {/* Stacked cel-shaded spellbooks */}
            <rect x={24} y={-64} width={26} height={64} rx={3} fill="#7C3AED" stroke={INK} strokeWidth={3.4} />
            <rect x={54} y={-54} width={24} height={54} rx={3} fill="#FFB020" stroke={INK} strokeWidth={3.4} />
            <rect x={82} y={-70} width={28} height={70} rx={3} fill="#38BDF8" stroke={INK} strokeWidth={3.4} />
            {/* Glowing arcane crystal jar */}
            <rect x={156} y={-58} width={44} height={58} rx={10} fill="#A855F7" opacity={0.78} stroke={INK} strokeWidth={3.6} />
            <circle cx={178} cy={-28} r={12} fill="#FFF3B0" opacity={0.85} />
            {/* Small potted succulent */}
            <polygon points="222,0 264,0 256,-34 230,-34" fill="#B45309" stroke={INK} strokeWidth={3.4} />
            <ellipse cx={243} cy={-44} rx={22} ry={16} fill="#14B8A6" stroke={INK} strokeWidth={3.4} />
          </g>

          {/* Right Wall: Framed Rift Star-Chart Poster + Warm String Lights */}
          <g transform="translate(1510 190)">
            <rect x={0} y={0} width={220} height={280} rx={6} fill="#16122E" stroke="#FFB020" strokeWidth={5} />
            <circle cx={110} cy={126} r={64} fill="none" stroke="#A855F7" strokeWidth={3.5} />
            <circle cx={110} cy={126} r={36} fill="none" stroke="#FFB020" strokeWidth={2.5} strokeDasharray="8 6" />
            <polygon points="110,70 124,126 110,182 96,126" fill="#FFB020" opacity={0.85} />
            <line x1={38} y1={226} x2={182} y2={226} stroke="#EDE9FE" strokeWidth={4} opacity={0.5} />
            <line x1={58} y1={246} x2={162} y2={246} stroke="#A855F7" strokeWidth={3.5} opacity={0.6} />
          </g>

          {/* Warm golden sunlight shaft streaming diagonally from the panoramic window across the room */}
          <polygon points="550,120 1370,120 1540,840 380,840" fill={`url(#${u}-winRay)`} style={{ mixBlendMode: "screen" }} />
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 3 (depth 0.86): MIDGROUND ROOM FURNITURE (DESK, LAMP, LOFT BED) ==================== */}
      <DepthPlane depth={0.86} blur={midBlur * 0.35}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <radialGradient id={`${u}-deskLamp`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.85} />
              <stop offset="45%" stopColor="#FFB020" stopOpacity={0.34} />
              <stop offset="100%" stopColor="#FFB020" stopOpacity={0} />
            </radialGradient>
          </defs>

          {/* Left: Flint's Arcane Study Desk + Glowing Brass Lamp + Blueprint Scrolls */}
          <g transform="translate(260 762)">
            {/* Desk legs */}
            <rect x={-160} y={-146} width={22} height={154} fill="#362854" stroke={INK} strokeWidth={4} />
            <rect x={148} y={-146} width={22} height={154} fill="#362854" stroke={INK} strokeWidth={4} />
            {/* Drawer unit */}
            <rect x={44} y={-136} width={108} height={126} fill="#2B2145" stroke={INK} strokeWidth={4} />
            <line x1={48} y1={-74} x2={148} y2={-74} stroke={INK} strokeWidth={3.5} />
            <rect x={86} y={-110} width={26} height={8} rx={3} fill="#FFB020" />
            <rect x={86} y={-48} width={26} height={8} rx={3} fill="#FFB020" />
            {/* Desktop slab */}
            <rect x={-176} y={-162} width={362} height={24} rx={5} fill="#4D3A73" stroke={INK} strokeWidth={4.2} />
            {/* Unrolled glowing blueprint scroll */}
            <rect x={-70} y={-168} width={132} height={10} rx={4} fill="#EDE9FE" stroke={INK} strokeWidth={3} />
            {/* Warm Brass Desk Lamp */}
            <g transform="translate(-112 -162)">
              <circle cx={28} cy={-64} r={116} fill={`url(#${u}-deskLamp)`} style={{ mixBlendMode: "screen" }} />
              <rect x={-22} y={-12} width={44} height={12} rx={4} fill="#FFB020" stroke={INK} strokeWidth={3.4} />
              <path d="M 0,-12 L -18,-78 L 20,-102" fill="none" stroke="#FFB020" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 4,-114 L 44,-86 L 20,-74 L -4,-98 Z" fill="#FFB020" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
            </g>
          </g>

          {/* Right: Cozy Cel-Shaded Loft Bed + Indigo Duvet + Plush Pillows */}
          <g transform="translate(1540 764)">
            {/* Wooden headboard & footboard */}
            <rect x={140} y={-188} width={34} height={196} rx={6} fill="#463469" stroke={INK} strokeWidth={4.2} />
            <rect x={-220} y={-118} width={28} height={126} rx={5} fill="#3A2B59" stroke={INK} strokeWidth={4.2} />
            {/* Bed frame */}
            <rect x={-204} y={-64} width={356} height={44} rx={4} fill="#362854" stroke={INK} strokeWidth={4} />
            {/* Mattress & draped Arcane Indigo comforter */}
            <path
              d="M -198,-102 C -120,-120 40,-116 144,-102 L 144,-44 C 40,-34 -110,-32 -198,-48 Z"
              fill="#4338CA"
              stroke={INK}
              strokeWidth={4.2}
              strokeLinejoin="round"
            />
            {/* Cel shadow fold on comforter */}
            <path d="M -196,-68 C -90,-62 35,-64 142,-68 L 142,-44 C 35,-36 -100,-34 -196,-48 Z" fill="#312E81" opacity={0.85} />
            {/* Gold stripe trim along comforter edge */}
            <line x1={-188} y1={-78} x2={136} y2={-78} stroke="#FFB020" strokeWidth={5} opacity={0.78} />
            {/* Plush pillows */}
            <ellipse cx={86} cy={-114} rx={54} ry={24} fill="#EDE9FE" stroke={INK} strokeWidth={3.8} transform="rotate(-10 86 -114)" />
            <ellipse cx={26} cy={-106} rx={42} ry={18} fill="#C4B5FD" stroke={INK} strokeWidth={3.6} transform="rotate(-6 26 -106)" />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 4 (depth 1.00): WARM HARDWOOD FLOOR, WOVEN ARCANE RUG & FLINT ==================== */}
      <DepthPlane depth={1.0} blur={clamp(heroBlur, 0, 12)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-woodFloor`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B2B52" />
              <stop offset="45%" stopColor="#2D2042" />
              <stop offset="100%" stopColor="#1D142E" />
            </linearGradient>
            <clipPath id={`${u}-floor-clip`}>
              <rect x={-680} y={746} width={3360} height={380} />
            </clipPath>
          </defs>

          {/* Warm Baseboard Molding */}
          <rect x={-680} y={726} width={3360} height={24} fill="#463566" stroke={INK} strokeWidth={4} />

          {/* Perspective Hardwood Plank Floor (y = 746..1180) */}
          <rect x={-680} y={746} width={3360} height={440} fill={`url(#${u}-woodFloor)`} stroke={INK} strokeWidth={4} />

          <g clipPath={`url(#${u}-floor-clip)`}>
            {/* Converging wood floorboard perspective lines */}
            {Array.from({ length: 24 }, (_, i) => -580 + i * 140).map((fx, idx) => {
              const topX = vpX + (fx - vpX) * 0.42;
              return <line key={idx} x1={topX} y1={746} x2={fx} y2={1140} stroke={INK} strokeWidth={2.6} opacity={0.5} />;
            })}
            <line x1={-680} y1={782} x2={2680} y2={782} stroke={INK} strokeWidth={2} opacity={0.35} />
            <line x1={-680} y1={834} x2={2680} y2={834} stroke={INK} strokeWidth={2.2} opacity={0.4} />
            <line x1={-680} y1={906} x2={2680} y2={906} stroke={INK} strokeWidth={2.4} opacity={0.42} />

            {/* Warm sunlit window patch cast diagonally onto the hardwood planks */}
            <polygon points="560,746 1360,746 1500,980 420,980" fill="#FFF3B0" opacity={0.14} style={{ mixBlendMode: "screen" }} />

            {/* Cozy Woven Circular Arcane Rug centered on the room floor (exact y = 780 contact plane!) */}
            <g transform="translate(960 792)">
              <ellipse rx={360} ry={44} fill="#4C1D95" stroke={INK} strokeWidth={4.2} />
              <ellipse rx={322} ry={36} fill="none" stroke="#FFB020" strokeWidth={5} opacity={0.85} />
              <ellipse rx={250} ry={26} fill="#3B1675" stroke="#A855F7" strokeWidth={3} opacity={0.7} />
            </g>
          </g>

          {/* Hero character(s) standing/pacing inside the loft */}
          {children}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 5 (depth 1.34): FOREGROUND HANGING LAMP, POTTED PLANT & DOORFRAME ==================== */}
      <DepthPlane depth={1.34} blur={clamp(fgBlur, 0, 14)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* Gently swaying brass hanging pendant lamp descending from the upper ceiling */}
          <g transform={`translate(760 -120) rotate(${lampSway.toFixed(2)})`}>
            <line x1={0} y1={0} x2={0} y2={230} stroke="#0E0B1F" strokeWidth={7} />
            <path d="M -54,268 C -42,226 42,226 54,268 Z" fill="#181230" stroke={INK} strokeWidth={4.5} />
            <ellipse cx={0} cy={268} rx={44} ry={10} fill="#FFF3B0" opacity={0.85} />
          </g>

          {!hideDefaultFgPillars ? (
            <>
              {/* Foreground left indoor potted fern / monstera leaves framing lower-left corner */}
              <g transform="translate(110 960)">
                <path d="M -90,220 C -70,40 -10,-120 110,-210 C 40,-60 30,80 50,220 Z" fill="#0B1F29" stroke={INK} strokeWidth={5} />
                <path d="M -140,220 C -130,80 -80,-60 -10,-140 C -50,0 -40,120 -30,220 Z" fill="#0F2D38" stroke={INK} strokeWidth={5} />
              </g>
              {/* Foreground right dark wooden loft beam / doorframe silhouette */}
              <g transform="translate(1860 540)">
                <rect x={-48} y={-680} width={160} height={1480} fill="#0D0A1C" stroke={INK} strokeWidth={5} />
              </g>
            </>
          ) : null}

          {foregroundExtra}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 6 (depth 1.50): WARM SUNLIT FLOATING DUST MOTES ==================== */}
      <DepthPlane depth={1.5} blur={clamp(fgBlur * 0.4 + 1.2, 1.2, 6)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {dust.map((d, idx) => (
            <circle key={idx} cx={d.x} cy={d.y} r={d.r} fill="#FFF3B0" opacity={d.op} />
          ))}
        </svg>
      </DepthPlane>
    </>
  );
};
