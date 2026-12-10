import React from "react";
import { DepthPlane, useRiftCamera } from "../engine/camera";
import { clamp, hash, useUid } from "../engine/math";

/**
 * Spatial Variation A — 7-Plane 2.5D Environment: "High-Rise Skyscraper Rooftop Overlook".
 *
 * Breaks away from flat ground bridges: stages characters 40 stories up on a concrete skyscraper
 * rooftop with stairwell penthouse, HVAC units, skylight, water tower, and a dizzying sunset-to-violet
 * high-rise skyline plunging far below!
 *
 * Ground surfaces:
 *  - Main rooftop deck: y = 780 (default hero contact plane)
 *  - Elevated right parapet corner ledge: x = 1220..1580, y = 708 (heroic overlook perch!)
 */

export type SkyscraperRooftop25DProps = {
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

const INK = "#14112B";

export const SkyscraperRooftop25D: React.FC<SkyscraperRooftop25DProps> = ({
  t,
  bgBlur = 0,
  midBlur = 0,
  heroBlur = 0,
  fgBlur = 4.6,
  hideDefaultFgPillars = false,
  foregroundExtra,
  windX = 78,
  children,
}) => {
  const u = useUid();
  const { cam } = useRiftCamera();
  const vpX = 960 + (cam.x - 960) * 0.42;

  // Far soaring skyscrapers plunging deep below the rooftop horizon (Plane 1, depth 0.32)
  const skylineFar = Array.from({ length: 22 }, (_, i) => {
    const x = -600 + i * 142;
    const w = 104 + hash(i, 3) * 64;
    const topY = 210 + hash(i, 7) * 340;
    const spire = hash(i, 11) > 0.58;
    const col = i % 3 === 0 ? "#FFB020" : i % 3 === 1 ? "#38BDF8" : "#F472B6";
    return { x, w, topY, spire, col };
  });

  // Closer neighboring high-rise rooftops with glowing penthouses & billboards (Plane 2, depth 0.56)
  const neighborRoofs = [
    { x: -420, w: 360, topY: 380, billboard: "#38BDF8" },
    { x: 120, w: 340, topY: 470, billboard: "#FFB020" },
    { x: 640, w: 390, topY: 530, billboard: "#E879F9" },
    { x: 1180, w: 370, topY: 440, billboard: "#38BDF8" },
    { x: 1700, w: 420, topY: 360, billboard: "#FFB020" },
    { x: 2240, w: 360, topY: 460, billboard: "#A855F7" },
  ];

  // High-altitude dusk wind dust motes strictly synced with signed `windX` direction! (Plane 6, depth 1.56)
  const windSign = windX >= 0 ? 1 : -1;
  const windAbs = Math.abs(windX);
  const windMotes = Array.from({ length: 34 }, (_, i) => {
    const spd = windSign * (windAbs * 2.6 + hash(i, 1) * 180 + 60);
    const x0 = hash(i, 2) * 2600 - 340;
    const y0 = hash(i, 3) * 1160 - 60;
    const mx = ((x0 + t * spd) % 2600 + 2600) % 2600 - 340;
    const my = y0 + Math.sin(t * 2.2 + i) * 16;
    const len = windSign * (14 + Math.min(34, windAbs * 0.22) + hash(i, 4) * 18);
    return { mx, my, len, gold: hash(i, 5) > 0.45 };
  });

  const beaconBlink = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 5.2));

  return (
    <>
      {/* ==================== PLANE 0 (depth 0.16): SUNSET-TO-TWILIGHT HIGH-ALTITUDE SKY ==================== */}
      <DepthPlane depth={0.16} blur={bgBlur * 1.15}>
        <div
          style={{
            position: "absolute",
            left: -760,
            top: -540,
            width: 3440,
            height: 2160,
            background: "linear-gradient(180deg, #0D0B26 0%, #1E1747 28%, #4C2359 54%, #9C3E52 74%, #E67E45 92%, #FFB020 100%)",
          }}
        />
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <filter id={`${u}-cBlur`} x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="28" />
            </filter>
            <radialGradient id={`${u}-sunGlow`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.92} />
              <stop offset="35%" stopColor="#FFB020" stopOpacity={0.48} />
              <stop offset="100%" stopColor="#9C3E52" stopOpacity={0} />
            </radialGradient>
          </defs>

          {/* Low golden setting sun glowing behind the skyline */}
          <g transform="translate(1320 520)">
            <circle r={420} fill={`url(#${u}-sunGlow)`} style={{ mixBlendMode: "screen" }} />
            <circle r={96} fill="#FFF3B0" opacity={0.9} />
          </g>

          {/* Soft golden-violet dusk clouds drifting high overhead */}
          <g filter={`url(#${u}-cBlur)`}>
            <ellipse cx={420 + Math.sin(t * 0.2) * 35} cy={170} rx={520} ry={88} fill="#6D2D66" opacity={0.52} />
            <ellipse cx={1440 - Math.sin(t * 0.18) * 30} cy={220} rx={580} ry={96} fill="#B84B5B" opacity={0.46} />
            <ellipse cx={860} cy={360} rx={680} ry={78} fill="#FFB020" opacity={0.28} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 1 (depth 0.32): DEEP PLUNGING HIGH-RISE SKYLINE ==================== */}
      <DepthPlane depth={0.32} blur={bgBlur}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-canyonHaze`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4C2359" stopOpacity={0} />
              <stop offset="55%" stopColor="#6D2F5E" stopOpacity={0.42} />
              <stop offset="100%" stopColor="#1D1238" stopOpacity={0.88} />
            </linearGradient>
          </defs>

          {skylineFar.map((b, idx) => (
            <g key={idx}>
              <rect x={b.x} y={b.topY} width={b.w} height={1240 - b.topY} fill="#1E163B" stroke={INK} strokeWidth={3} />
              {/* Warm sunset rim along right facade */}
              <rect x={b.x + b.w - 16} y={b.topY} width={16} height={1240 - b.topY} fill="#462B66" opacity={0.72} />
              {b.spire ? (
                <g>
                  <line x1={b.x + b.w * 0.5} y1={b.topY} x2={b.x + b.w * 0.5} y2={b.topY - 82} stroke="#362459" strokeWidth={4} />
                  <circle cx={b.x + b.w * 0.5} cy={b.topY - 86} r={5} fill="#FF3B5C" opacity={beaconBlink} />
                </g>
              ) : null}
              {/* High-rise window bands */}
              {Array.from({ length: 10 }, (_, r) => (
                <rect
                  key={r}
                  x={b.x + 14}
                  y={b.topY + 22 + r * 36}
                  width={b.w - 34}
                  height={7}
                  fill={b.col}
                  opacity={hash(idx * 17 + r, 5) > 0.42 ? 0.55 : 0.12}
                />
              ))}
            </g>
          ))}

          {/* Atmospheric sunset city-canyon haze */}
          <rect x={-720} y={480} width={3360} height={820} fill={`url(#${u}-canyonHaze)`} />
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 2 (depth 0.56): NEIGHBORING HIGH-RISE ROOFTOPS & BILLBOARDS ==================== */}
      <DepthPlane depth={0.56} blur={midBlur * 0.75}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-sunRay`} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.28} />
              <stop offset="55%" stopColor="#FFB020" stopOpacity={0.12} />
              <stop offset="100%" stopColor="#4C2359" stopOpacity={0} />
            </linearGradient>
          </defs>

          {neighborRoofs.map((n, idx) => (
            <g key={idx}>
              {/* Building body dropping down into the city canyon */}
              <rect x={n.x} y={n.topY} width={n.w} height={1260 - n.topY} fill="#1B1536" stroke={INK} strokeWidth={4} />
              <rect x={n.x + n.w - 42} y={n.topY} width={42} height={1260 - n.topY} fill="#312457" opacity={0.78} />
              {/* Rooftop parapet cap */}
              <rect x={n.x - 8} y={n.topY - 14} width={n.w + 16} height={18} fill="#2A204D" stroke={INK} strokeWidth={3.6} />

              {/* Rooftop glowing holographic billboard frame */}
              <g transform={`translate(${n.x + 48} ${n.topY - 122})`}>
                <line x1={24} y1={108} x2={24} y2={66} stroke={INK} strokeWidth={6} />
                <line x1={164} y1={108} x2={164} y2={66} stroke={INK} strokeWidth={6} />
                <rect x={0} y={0} width={188} height={82} rx={8} fill="#14102B" stroke={n.billboard} strokeWidth={4.2} />
                <rect x={16} y={18} width={110} height={14} rx={4} fill={n.billboard} opacity={0.8} />
                <rect x={16} y={44} width={152} height={10} rx={4} fill="#EDE9FE" opacity={0.45} />
              </g>

              {/* Lit office grid windows */}
              {Array.from({ length: 6 }, (_, row) =>
                Array.from({ length: 4 }, (_, col) => {
                  const lit = hash(idx * 31 + row * 11 + col, 4) > 0.35;
                  return (
                    <rect
                      key={`${row}-${col}`}
                      x={n.x + 26 + col * 68}
                      y={n.topY + 34 + row * 56}
                      width={44}
                      height={24}
                      rx={2}
                      fill={lit ? "#FFB020" : "#110D24"}
                      opacity={lit ? 0.68 : 0.9}
                    />
                  );
                }),
              )}
            </g>
          ))}

          {/* Diagonal golden sunset shafts across the high-rise gap */}
          <g style={{ mixBlendMode: "screen" }}>
            <polygon points="1540,-240 1980,-240 1120,1040 620,1040" fill={`url(#${u}-sunRay)`} opacity={0.78} />
            <polygon points="880,-240 1240,-240 420,1040 20,1040" fill={`url(#${u}-sunRay)`} opacity={0.55} />
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 3 (depth 0.82): ROOFTOP PENTHOUSE, WATER TOWER, SKYLIGHT & RAILING ==================== */}
      <DepthPlane depth={0.82} blur={midBlur * 0.4}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {/* Classic rooftop steel water tower silhouette on far left of our roof */}
          <g transform="translate(210 738)">
            <line x1={-46} y1={0} x2={-32} y2={-170} stroke="#231D42" strokeWidth={10} />
            <line x1={46} y1={0} x2={32} y2={-170} stroke="#231D42" strokeWidth={10} />
            <line x1={0} y1={0} x2={0} y2={-170} stroke="#1B1636" strokeWidth={8} />
            <line x1={-40} y1={-60} x2={36} y2={-130} stroke="#1B1636" strokeWidth={5} />
            <line x1={40} y1={-60} x2={-36} y2={-130} stroke="#1B1636" strokeWidth={5} />
            {/* Wooden/steel tank drum */}
            <rect x={-56} y={-286} width={112} height={122} rx={6} fill="#2A214A" stroke={INK} strokeWidth={4.2} />
            <rect x={14} y={-286} width={42} height={122} fill="#3F2E6B" opacity={0.68} />
            <line x1={-56} y1={-250} x2={56} y2={-250} stroke={INK} strokeWidth={4} />
            <line x1={-56} y1={-205} x2={56} y2={-205} stroke={INK} strokeWidth={4} />
            {/* Conical roof */}
            <polygon points="-66,-286 0,-346 66,-286" fill="#21193D" stroke={INK} strokeWidth={4.2} strokeLinejoin="round" />
          </g>

          {/* Stairwell Access Penthouse + HVAC Fan Unit (left-center) */}
          <g transform="translate(560 738)">
            <rect x={-140} y={-196} width={260} height={206} fill="#252042" stroke={INK} strokeWidth={4.4} />
            <rect x={68} y={-196} width={52} height={206} fill="#392E61" opacity={0.75} />
            {/* Steel rooftop access door */}
            <rect x={-96} y={-152} width={76} height={152} rx={4} fill="#1A1633" stroke={INK} strokeWidth={3.8} />
            <rect x={-82} y={-132} width={48} height={44} rx={3} fill="#FFB020" opacity={0.65} stroke={INK} strokeWidth={3} />
            {/* Side HVAC exhaust fan housing */}
            <rect x={120} y={-92} width={118} height={98} rx={6} fill="#211C3B" stroke={INK} strokeWidth={4} />
            <circle cx={179} cy={-44} r={32} fill="#120E24" stroke={INK} strokeWidth={3.6} />
            {/* Spinning fan blades */}
            <g transform={`translate(179 -44) rotate(${(t * 210).toFixed(1)})`}>
              <line x1={-24} y1={0} x2={24} y2={0} stroke="#5B4D8A" strokeWidth={7} strokeLinecap="round" />
              <line x1={0} y1={-24} x2={0} y2={24} stroke="#5B4D8A" strokeWidth={7} strokeLinecap="round" />
            </g>
            {/* Tall radio antenna spire with blinking beacon */}
            <line x1={60} y1={-196} x2={60} y2={-380} stroke="#38305E" strokeWidth={5} />
            <line x1={38} y1={-310} x2={82} y2={-310} stroke="#38305E" strokeWidth={4} />
            <circle cx={60} cy={-386} r={7.5} fill="#FF3B5C" opacity={beaconBlink} />
          </g>

          {/* Glowing Glass Pyramid Skylight on rooftop mid-right */}
          <g transform="translate(1050 738)">
            <polygon points="-92,0 -52,-68 52,-68 92,0" fill="#38BDF8" opacity={0.32} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <polygon points="-52,-68 52,-68 24,0 -24,0" fill="#FFF3B0" opacity={0.28} />
            <line x1={0} y1={-68} x2={0} y2={0} stroke={INK} strokeWidth={3.5} />
          </g>

          {/* Industrial steel safety railing running along the back cliff-edge of our skyscraper */}
          <g transform="translate(0 738)">
            <line x1={-560} y1={-58} x2={2480} y2={-58} stroke="#352D59" strokeWidth={5} />
            <line x1={-560} y1={-30} x2={2480} y2={-30} stroke="#282147" strokeWidth={3.5} />
            {Array.from({ length: 24 }, (_, i) => -520 + i * 130).map((rx) => (
              <line key={rx} x1={rx} y1={-60} x2={rx} y2={4} stroke="#282147" strokeWidth={5} />
            ))}
          </g>
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 4 (depth 1.00): HERO CONCRETE ROOFTOP DECK + ELEVATED CORNER PARAPET LEDGE ==================== */}
      <DepthPlane depth={1.0} blur={clamp(heroBlur, 0, 12)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`${u}-roofDeck`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#352E54" />
              <stop offset="55%" stopColor="#272142" />
              <stop offset="100%" stopColor="#1B1633" />
            </linearGradient>
            <linearGradient id={`${u}-wallDrop`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E1938" />
              <stop offset="100%" stopColor="#0C091C" />
            </linearGradient>
            <clipPath id={`${u}-roof-clip`}>
              <rect x={-680} y={736} width={2260} height={116} />
            </clipPath>
          </defs>

          {/* Building exterior facade dropping 40 stories straight down on the right! (Breaks the horizontal bridge!) */}
          <path d="M -680,852 L 1580,852 L 1580,1360 L -680,1360 Z" fill={`url(#${u}-wallDrop)`} stroke={INK} strokeWidth={4.5} />
          {/* Exterior illuminated penthouse windows directly beneath our rooftop cornice */}
          {[-260, 40, 340, 640, 940, 1240].map((wx) => (
            <g key={wx}>
              <rect x={wx} y={910} width={180} height={92} rx={4} fill="#14102B" stroke={INK} strokeWidth={4} />
              <rect x={wx + 12} y={922} width={156} height={68} rx={2} fill="#FFB020" opacity={0.34} />
            </g>
          ))}

          {/* Main Concrete Rooftop Deck (y = 736..852, terminates cleanly at right building edge x = 1580!) */}
          <rect x={-680} y={736} width={2260} height={116} fill={`url(#${u}-roofDeck)`} stroke={INK} strokeWidth={4.4} />
          {/* Sunset rim light on top roof edge */}
          <line x1={-680} y1={738} x2={1580} y2={738} stroke="#FDBA74" strokeWidth={3.5} opacity={0.62} />

          {/* Perspective concrete rooftop paving grid */}
          <g clipPath={`url(#${u}-roof-clip)`}>
            {Array.from({ length: 18 }, (_, i) => -520 + i * 135).map((sx, idx) => {
              const ratioTop = (736 - 460) / (852 - 460);
              const topX = vpX + (sx - vpX) * ratioTop;
              return <line key={idx} x1={topX} y1={736} x2={sx} y2={852} stroke={INK} strokeWidth={2.6} opacity={0.55} />;
            })}
            <line x1={-680} y1={772} x2={1580} y2={772} stroke={INK} strokeWidth={2.4} opacity={0.5} />
            <line x1={-680} y1={812} x2={1580} y2={812} stroke={INK} strokeWidth={2.8} opacity={0.55} />
            {/* Painted amber helipad / safety edge stripe */}
            <rect x={-680} y={830} width={2220} height={10} fill="#FFB020" opacity={0.55} />
          </g>

          {/* ELEVATED CORNER PARAPET OVERLOOK LEDGE (x = 1220..1580, top surface y = 708!)
              Gives Flint an iconic Spider-Man / anime rooftop hero perch high above the skyline drop! */}
          <g>
            <path d="M 1220,764 L 1220,708 L 1580,708 L 1580,852 L 1220,852 Z" fill="#2A2348" stroke={INK} strokeWidth={4.4} strokeLinejoin="round" />
            {/* Sunlit top concrete cap of the parapet ledge */}
            <rect x={1214} y={698} width={372} height={20} rx={3} fill="#463B70" stroke={INK} strokeWidth={4.2} />
            <line x1={1220} y1={701} x2={1580} y2={701} stroke="#FFF3B0" strokeWidth={3} opacity={0.68} />
          </g>

          {/* Hero characters & rooftop props */}
          {children}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 5 (depth 1.34): FOREGROUND ROOFTOP BILLBOARD TRUSS & GUARDRAIL ==================== */}
      <DepthPlane depth={1.34} blur={clamp(fgBlur, 0, 14)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {!hideDefaultFgPillars ? (
            <>
              {/* Left corner steel billboard truss silhouette */}
              <g transform="translate(80 920)">
                <line x1={-40} y1={240} x2={20} y2={-620} stroke="#0B081B" strokeWidth={22} />
                <line x1={64} y1={240} x2={124} y2={-620} stroke="#0B081B" strokeWidth={18} />
                <line x1={-16} y1={-120} x2={98} y2={-260} stroke="#0B081B" strokeWidth={10} />
                <line x1={2} y1={-360} x2={114} y2={-500} stroke="#0B081B" strokeWidth={10} />
                <circle cx={20} cy={-626} r={12} fill="#FF3B5C" opacity={beaconBlink} />
              </g>
              {/* Lower right foreground rooftop vent silhouette */}
              <g transform="translate(1780 940)">
                <rect x={-90} y={-220} width={220} height={420} rx={10} fill="#0A0718" stroke={INK} strokeWidth={5} />
              </g>
            </>
          ) : null}

          {foregroundExtra}
        </svg>
      </DepthPlane>

      {/* ==================== PLANE 6 (depth 1.56): HIGH-ALTITUDE DUSK WIND MOTES ==================== */}
      <DepthPlane depth={1.56} blur={clamp(fgBlur * 0.4 + 1.0, 1.0, 6)}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {windMotes.map((m, i) => (
            <line
              key={i}
              x1={m.mx}
              y1={m.my}
              x2={m.mx + m.len}
              y2={m.my - m.len * 0.12}
              stroke={m.gold ? "#FFF3B0" : "#C084FC"}
              strokeWidth={2.6}
              strokeLinecap="round"
              opacity={0.45}
            />
          ))}
        </svg>
      </DepthPlane>
    </>
  );
};
