import React from "react";
import { useUid } from "./uid";
import { random } from "remotion";
import { shade, tint } from "../brand/color";
import { palette as c, wardrobe as w } from "../brand/tokens";
import { Layer, layerWindow, useScene } from "../engine/SceneContext";
import type { SetName, TimeOfDay } from "../engine/types";
import { Dust, Stars } from "./fx";
import { Ground, RoomShell } from "./depth";
import { Foreground, SkyLife, Steam } from "./life";
import { Crowd } from "./crowd";
import { PropShape } from "./props";
import { DISTANT_CITY, NATURAL_SKY, NATURAL_SUN, NEAR_CITY, env, mat } from "./palettes";

/**
 * SETS — flat, layered, slightly blurred backgrounds in NATURAL colours (see palettes.ts).
 * Brand indigo/mint only appears in the void (infographic) set and UI overlays.
 * Depth recipe (the "cinematic flat" look):
 *   depth 0.1–0.2  sky   : gradient + sun/moon glow
 *   depth 0.2–0.4  far   : blur 3–5, low contrast, atmospheric haze
 *   depth 0.6–0.8  mid   : blur 1–2
 *   depth 1        actors: sharp
 *   depth 1.2+     fg    : blur 6+, darkest values (Front)
 * Windows glow cream; mint appears only as small accents. Every set declares a key
 * light (side + colour) that rim-lights the characters.
 */

export const SKY = NATURAL_SKY;

/** dust motes anchored in a parallax layer (never stuck to the screen) */
const DustIn: React.FC<{ depth: number; count: number; color: string; rings?: boolean }> = ({ depth, ...p }) => {
  const { t, cam, setW, setH } = useScene();
  return <Dust t={t} win={layerWindow(cam, setW, setH, depth)} {...p} />;
};

const SUN: Record<TimeOfDay, { x: number; y: number; r: number; color: string; glow: number } | null> = {
  dawn: { x: 0.22, y: 0.62, r: 70, color: NATURAL_SUN.dawn, glow: 0.55 },
  day: { x: 0.78, y: 0.16, r: 54, color: NATURAL_SUN.day, glow: 0.45 },
  dusk: { x: 0.8, y: 0.58, r: 80, color: NATURAL_SUN.dusk, glow: 0.6 },
  night: null,
};

const Sky: React.FC<{ w: number; h: number; tod: TimeOfDay; id: string; sun?: boolean }> = ({ w: sw, h, tod, id: idBase, sun = true }) => {
  const id = idBase + useUid();
  const [a, b, d] = SKY[tod];
  const s = SUN[tod];
  const { t } = useScene();
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={a} />
          <stop offset="62%" stopColor={b} />
          <stop offset="100%" stopColor={d} />
        </linearGradient>
        <radialGradient id={`${id}sun`}>
          <stop offset="0%" stopColor={s?.color ?? c.cream} stopOpacity={0.9} />
          <stop offset="25%" stopColor={s?.color ?? c.cream} stopOpacity={0.35} />
          <stop offset="100%" stopColor={s?.color ?? c.cream} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-2000} y={-2000} width={sw + 4000} height={h + 4000} fill={`url(#${id})`} />
      {/* the sky is lit from the sun's side: a broad warm bloom along the horizon gives it colour
          and depth instead of a flat gradient */}
      {s ? (
        <>
          <defs>
            <radialGradient id={`${id}hz`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={s.color} stopOpacity={tod === "day" ? 0.35 : 0.6} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={sw * s.x} cy={h * 0.95} rx={sw * 0.75 + 900} ry={h * 0.55} fill={`url(#${id}hz)`} />
        </>
      ) : null}
      {tod === "night" ? (
        <>
          <Stars t={t} count={70} height={h * 0.7} />
          <g transform={`translate(${sw * 0.76} ${h * 0.2}) scale(0.7)`}>
            <PropShape kind="moon" t={t} />
          </g>
        </>
      ) : null}
      {sun && s ? (
        <g>
          <circle cx={sw * s.x} cy={h * s.y} r={s.r * 9} fill={`url(#${id}sun)`} opacity={s.glow} />
          <circle cx={sw * s.x} cy={h * s.y} r={s.r} fill={s.color} />
          <circle cx={sw * s.x} cy={h * s.y} r={s.r * 0.7} fill={c.cream} opacity={0.5} />
        </g>
      ) : null}
    </>
  );
};

/** slow drifting cloud band (use inside a Layer) */
const Clouds: React.FC<{ w: number; y: number; count?: number; seed: string; opacity?: number; speed?: number; color?: string }> = ({
  w: cw,
  y,
  count = 6,
  seed,
  opacity = 0.55,
  speed = 6,
  color,
}) => {
  const { t, setValues } = useScene();
  const tod = (setValues.tod as TimeOfDay) ?? "day";
  return (
    <g opacity={opacity}>
      {Array.from({ length: count }).map((_, i) => {
        const span = cw + 1200;
        const x = ((random(`${seed}x${i}`) * span + t * speed * (0.6 + random(`${seed}v${i}`))) % span) - 600;
        const yy = y + random(`${seed}y${i}`) * 160;
        const s = 0.5 + random(`${seed}s${i}`) * 0.8;
        return (
          <g key={i} transform={`translate(${x} ${yy}) scale(${s})`}>
            <PropShape kind="cloud" t={t} color={color ?? (tod === "night" ? "#3A4A66" : tod === "dusk" ? "#F4C6A8" : tod === "dawn" ? "#FBE3D2" : mat.cloud)} />
          </g>
        );
      })}
    </g>
  );
};

const windowLit = (key: string, tod: TimeOfDay, t = 0) => {
  const period = 7 + random(`${key}p`) * 16;
  const epoch = Math.floor((t + random(`${key}o`) * period) / period);
  return random(`${key}e${epoch}`) < (tod === "day" ? 0.12 : tod === "night" ? 0.55 : 0.4);
};

/** A building facade with framed windows, a shaded side, and roof clutter. */
const Building: React.FC<{ x: number; y: number; w: number; h: number; fill: string; tod: TimeOfDay; seed: string; win?: string; detail?: boolean }> = ({
  x,
  y,
  w: bw,
  h,
  fill,
  tod,
  seed,
  win,
  detail = true,
}) => {
  const cols = Math.max(2, Math.floor(bw / 70));
  const rows = Math.max(2, Math.floor(h / 95));
  const ww = (bw / cols) * 0.5;
  const wh = 46;
  const winCol = win ?? shade(fill, 0.25);
  const roof = random(`${seed}roof`);
  const { t } = useScene();
  return (
    <g>
      <rect x={x} y={y} width={bw} height={h} fill={fill} />
      <rect x={x + bw * 0.82} y={y} width={bw * 0.18} height={h} fill="#000000" opacity={0.12} />
      {detail ? (
        <>
          <rect x={x - 8} y={y - 14} width={bw + 16} height={16} fill={tint(fill, 0.08)} />
          {roof < 0.4 ? <rect x={x + bw * 0.15} y={y - 54} width={bw * 0.24} height={40} rx={4} fill={fill} /> : null}
          {roof > 0.6 ? <rect x={x + bw * 0.7} y={y - 90} width={5} height={76} fill={fill} /> : null}
          {roof > 0.8 ? <circle cx={x + bw * 0.7 + 2} cy={y - 92} r={5} fill={c.coralLight} opacity={0.0} /> : null}
        </>
      ) : null}
      {Array.from({ length: cols * rows }).map((_, i) => {
        const cx = i % cols;
        const ry = Math.floor(i / cols);
        const wx = x + (cx + 0.25) * (bw / cols);
        const wy = y + 40 + ry * 95;
        if (wy + wh > y + h - 30) return null;
        const lit = windowLit(`${seed}${i}`, tod, t);
        return (
          <g key={i}>
            {lit && tod !== "day" ? <rect x={wx - 8} y={wy - 8} width={ww + 16} height={wh + 16} rx={8} fill={c.creamGlow} opacity={0.12} /> : null}
            <rect x={wx} y={wy} width={ww} height={wh} rx={3} fill={lit ? c.creamGlow : winCol} opacity={lit ? 0.85 : 1} />
            {detail ? <rect x={wx - 3} y={wy + wh} width={ww + 6} height={5} rx={2} fill={tint(fill, 0.12)} /> : null}
          </g>
        );
      })}
    </g>
  );
};

const Skyline: React.FC<{ w: number; base: number; tod: TimeOfDay; fill: string; seed: string; scale?: number }> = ({ w: sw, base, tod, fill, seed, scale = 1 }) => {
  const items: React.ReactNode[] = [];
  let x = -600;
  let i = 0;
  while (x < sw + 600) {
    const bw = (120 + random(`${seed}w${i}`) * 180) * scale;
    const bh = (180 + random(`${seed}h${i}`) * 420) * scale;
    items.push(<Building key={i} x={x} y={base - bh} w={bw} h={bh + 400} fill={fill} tod={tod} seed={`${seed}${i}`} win={fill} detail={false} />);
    x += bw + 10 * scale;
    i++;
  }
  return <g>{items}</g>;
};

/** atmospheric haze band (sits between depth layers) */
const Haze: React.FC<{ y: number; h: number; color: string; opacity?: number; w?: number }> = ({ y, h, color, opacity = 0.35, w: hw = 6000 }) => {
  const u = useUid();
  return (
  <>
    <defs>
      <linearGradient id={`haze${y}${u}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity={0} />
        <stop offset="100%" stopColor={color} stopOpacity={opacity} />
      </linearGradient>
    </defs>
    <rect x={-2000} y={y} width={hw} height={h} fill={`url(#haze${y}${u})`} />
  </>
  );
};

/* ------------------------------ BEDROOM ------------------------------ */

const BedroomBack: React.FC = () => {
  const { setValues, t } = useScene();
  const u = useUid();
  const tod = (setValues.tod as TimeOfDay) ?? "dawn";
  const zeroG = Boolean(setValues.zeroG);
  const floatY = (i: number) => (zeroG ? Math.sin(t * 0.8 + i) * 8 - 40 : 0);
  return (
    <>
      {/* view through window */}
      <Layer depth={0.3} blur={1.5}>
        <Sky w={1920} h={1080} tod={tod} id="bedSky" />
        <Skyline w={1920} base={760} tod={tod} fill={DISTANT_CITY[tod]} seed="bedsky" scale={0.8} />
      </Layer>
      <SkyLife w={1920} tod={tod} seed="bd" yTop={140} />
      <Layer depth={1}>
        <defs>
          <linearGradient id={`bedWall${u}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={env.bedroom.wallA} />
            <stop offset="45%" stopColor={env.bedroom.wallB} />
            <stop offset="100%" stopColor={env.bedroom.wallC} />
          </linearGradient>
          <linearGradient id={`bedBeam${u}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={c.sun} stopOpacity={0.28} />
            <stop offset="100%" stopColor={c.sun} stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* wall with window cut-out (evenodd) */}
        <path d={`M -400 -300 H 2320 V 1400 H -400 Z M 220 190 H 760 V 640 H 220 Z`} fillRule="evenodd" fill={`url(#bedWall${u})`} />
        {/* wallpaper stripes */}
        {Array.from({ length: 22 }).map((_, i) => (
          <rect key={`wp${i}`} x={-300 + i * 120} y={-300} width={2} height={1000} fill={env.bedroom.stripe} opacity={0.35} />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={-200 + i * 300} y={720} width={6} height={180} fill={env.bedroom.wallC} opacity={0.5} />
        ))}
        <rect x={-400} y={700} width={2720} height={14} fill={env.bedroom.skirting} />
        {/* window frame */}
        <rect x={210} y={180} width={560} height={470} fill="none" stroke={env.bedroom.windowFrame} strokeWidth={20} rx={6} />
        <rect x={482} y={190} width={16} height={450} fill={env.bedroom.windowFrame} />
        <rect x={180} y={640} width={620} height={26} rx={6} fill={env.bedroom.windowFrame} />
        {/* sunbeam from the sill onto the floor (never over the glass: that washes the view out) */}
        {tod === "dawn" || tod === "day" ? <path d="M 220 650 L 760 650 L 1500 1000 L 700 1000 Z" fill={`url(#bedBeam${u})`} /> : null}
        {/* curtains */}
        <path d="M 150 150 Q 190 400 160 690 L 250 690 Q 230 400 250 150 Z" fill={env.bedroom.curtain} />
        <path d="M 170 150 Q 200 400 180 690 L 196 690 Q 214 400 196 150 Z" fill={env.bedroom.curtainLight} opacity={0.7} />
        <path d="M 730 150 Q 750 400 720 690 L 820 690 Q 790 400 830 150 Z" fill={env.bedroom.curtain} />
        <rect x={130} y={140} width={720} height={16} rx={8} fill={env.bedroom.rail} />
        {/* poster: the ripple logo, an easter egg */}
        <g transform="translate(1560 330)">
          <rect x={-110} y={-140} width={220} height={280} rx={8} fill={c.midnight} />
          <circle r={70} fill="none" stroke={c.mint} strokeWidth={6} opacity={0.5} />
          <circle r={44} fill="none" stroke={c.mint} strokeWidth={6} />
          <circle r={18} fill={c.coral} />
        </g>
        {/* string lights */}
        <path d="M 900 120 Q 1200 200 1500 130 Q 1700 90 1900 150" stroke={env.bedroom.cord} strokeWidth={3} fill="none" />
        {Array.from({ length: 12 }).map((_, i) => {
          const x = 920 + i * 82;
          const y = 140 + Math.sin((i / 11) * Math.PI * 2) * 30 + 20;
          const on = 0.6 + 0.4 * Math.sin(t * 2 + i * 1.3);
          return (
            <g key={`sl${i}`}>
              <circle cx={x} cy={y} r={20} fill={c.creamGlow} opacity={0.12 * on} />
              <circle cx={x} cy={y} r={6} fill={c.creamGlow} opacity={on} />
            </g>
          );
        })}
        {/* shelf with stuff that floats in zero-g */}
        <rect x={1060} y={420} width={300} height={14} rx={4} fill={env.bedroom.shelf} />
        <g transform={`translate(1110 ${392 + floatY(1)}) rotate(${zeroG ? t * 12 : 0})`}>
          <PropShape kind="book" t={t} seed={1} />
        </g>
        <g transform={`translate(1190 ${392 + floatY(2)}) rotate(${zeroG ? -t * 9 : 0})`}>
          <PropShape kind="book" t={t} seed={2} />
        </g>
        <g transform={`translate(1300 ${380 + floatY(3)}) rotate(${zeroG ? t * 6 : 0}) scale(0.6)`}>
          <PropShape kind="plant" t={t} seed={3} />
        </g>
      </Layer>
      {/* 2.5D oak floor: planks run into the room */}
      <Ground horizon={600} gy={960}>
        {(g) => (
          <>
            {g.band(g.depthAt(900), 4, env.bedroom.floor)}
            {g.rails(150, g.depthAt(900), 4, env.bedroom.floorSeam, 3, 0.55)}
            {g.rows([1.02, 1.3, 1.7], env.bedroom.floorSeam, 2, 0.3)}
            {g.contactShade(g.depthAt(900), g.depthAt(900) + 0.15, "#3A2614", 0.4, "bdAO")}
          </>
        )}
      </Ground>
      <RoomShell horizon={600} gy={960} baseY={900} ceilY={84} left={70} right={1855} wall={env.bedroom.wallC} ceiling={env.bedroom.wallA} trim={env.bedroom.skirting} />
      <Layer depth={1}>
        <ellipse cx={1000} cy={985} rx={520} ry={60} fill={env.bedroom.rug} opacity={0.9} />
        <ellipse cx={1000} cy={985} rx={440} ry={44} fill="none" stroke={env.bedroom.rugRing} strokeWidth={6} opacity={0.7} />
        {/* bed */}
        <rect x={1180} y={640} width={26} height={280} rx={8} fill={env.bedroom.bedFrame} />
        <rect x={1180} y={760} width={620} height={110} rx={14} fill={env.bedroom.bedBase} />
        <rect x={1180} y={830} width={620} height={40} rx={10} fill={env.bedroom.bedFrame} opacity={0.6} />
        <rect x={1194} y={720} width={600} height={60} rx={20} fill={env.bedroom.pillow} />
        <rect x={1780} y={700} width={26} height={220} rx={8} fill={env.bedroom.bedFrame} />
        {/* nightstand + lamp */}
        <rect x={900} y={760} width={180} height={150} rx={8} fill={env.bedroom.nightstand} />
        <rect x={920} y={800} width={140} height={10} rx={4} fill={env.bedroom.nightstandEdge} />
        <rect x={980} y={690} width={10} height={70} fill={env.bedroom.lampStem} />
        <circle cx={985} cy={670} r={120} fill={c.creamGlow} opacity={0.08} />
        <path d="M 940 640 L 1030 640 L 1050 700 L 920 700 Z" fill={c.creamGlow} opacity={0.9} />
        <ellipse cx={985} cy={760} rx={120} ry={18} fill={c.creamGlow} opacity={0.12} />
        <BedLinen />
      </Layer>
    </>
  );
};

/** bed blanket + pillow are separate so they can drift in zero-g (setKeys: blanketLift 0..1) */
const BedLinen: React.FC = () => {
  const { setValues, t } = useScene();
  const lift = Number(setValues.blanketLift ?? 0);
  return (
    <g>
      <g transform={`translate(${1370 - lift * 80} ${700 - lift * 260}) rotate(${-lift * 14})`}>
        <PropShape kind="pillow" t={t} />
      </g>
      <g transform={`translate(${lift * 160} ${-lift * 560}) rotate(${lift * 10} 1500 740)`}>
        <path d="M 1300 720 Q 1500 690 1790 712 L 1800 800 Q 1500 830 1290 800 Z" fill={env.bedroom.blanket} />
        <path d="M 1310 750 Q 1500 728 1792 748" stroke={env.bedroom.blanketLight} strokeWidth={8} fill="none" />
        <path d="M 1300 790 Q 1500 818 1798 792" stroke={env.bedroom.blanketDark} strokeWidth={8} fill="none" opacity={0.7} />
      </g>
    </g>
  );
};

/* ------------------------------ KITCHEN ------------------------------ */

const KitchenBack: React.FC = () => {
  const { setValues, t } = useScene();
  const u = useUid();
  const tod = (setValues.tod as TimeOfDay) ?? "day";
  const zeroG = Boolean(setValues.zeroG);
  const fy = (i: number) => (zeroG ? Math.sin(t * 0.9 + i * 1.7) * 10 - 30 - i * 4 : 0);
  const fr = (i: number) => (zeroG ? Math.sin(t * 0.5 + i) * 18 + t * (i % 2 ? 6 : -6) : 0);
  return (
    <>
      <Layer depth={0.3} blur={1.5}>
        <Sky w={1920} h={1080} tod={tod} id="kSky" />
        <Skyline w={1920} base={700} tod={tod} fill={DISTANT_CITY[tod]} seed="ksky" scale={0.7} />
      </Layer>
      <SkyLife w={1920} tod={tod} seed="kt" yTop={120} />
      <Layer depth={1}>
        <defs>
          <linearGradient id={`kWall${u}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={env.kitchen.wallA} />
            <stop offset="100%" stopColor={env.kitchen.wallB} />
          </linearGradient>
          <pattern id={`kTile${u}`} width={60} height={60} patternUnits="userSpaceOnUse">
            <rect width={60} height={60} fill={env.kitchen.tile} />
            <rect width={58} height={58} fill={env.kitchen.tileFace} />
          </pattern>
          <linearGradient id={`kBeam${u}`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor={c.sun} stopOpacity={0.25} />
            <stop offset="100%" stopColor={c.sun} stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d="M -400 -300 H 2320 V 1400 H -400 Z M 1300 170 H 1760 V 520 H 1300 Z" fillRule="evenodd" fill={`url(#kWall${u})`} />
        {/* skirting where the wall meets the floor (right of the counter) */}
        <rect x={1240} y={966} width={1080} height={16} fill={env.kitchen.skirting} />
        <rect x={1240} y={964} width={1080} height={3} fill="#000000" opacity={0.08} />
        {/* wall clock, between the lamp and the window */}
        <g transform="translate(1196 330)">
          <circle r={58} fill={env.kitchen.clockRim} />
          <circle r={50} fill={env.kitchen.clockFace} />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={-2} y={-44} width={4} height={i % 3 ? 6 : 11} fill={env.kitchen.clockRim} transform={`rotate(${i * 30})`} />
          ))}
          <rect x={-3} y={-30} width={6} height={32} rx={3} fill={env.kitchen.clockRim} transform="rotate(62)" />
          <rect x={-2} y={-40} width={4} height={42} rx={2} fill={env.kitchen.clockRim} transform={`rotate(${(t * 6) % 360})`} />
          <circle r={5} fill={env.kitchen.calendarTop} />
        </g>
        {/* calendar by the fridge */}
        <g transform="translate(1832 300)">
          <rect x={-46} y={-60} width={92} height={120} rx={6} fill={env.kitchen.calendar} />
          <rect x={-46} y={-60} width={92} height={28} rx={6} fill={env.kitchen.calendarTop} />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={-34 + (i % 4) * 18} y={-18 + Math.floor(i / 4) * 22} width={12} height={12} rx={2} fill="#D9CFBC" />
          ))}
        </g>
        {/* window */}
        <rect x={1290} y={160} width={480} height={370} fill="none" stroke={env.kitchen.windowFrame} strokeWidth={18} rx={6} />
        <rect x={1522} y={170} width={14} height={350} fill={env.kitchen.windowFrame} />
        <path d="M 1300 530 L 1760 530 L 1500 980 L 900 980 Z" fill={`url(#kBeam${u})`} />
        {/* tiles backsplash */}
        <rect x={-400} y={540} width={1640} height={180} fill={`url(#kTile${u})`} />
        {/* upper cabinets */}
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x={60 + i * 270} y={170} width={250} height={250} rx={10} fill={env.kitchen.cabinet} />
            <rect x={60 + i * 270} y={170} width={250} height={20} rx={8} fill={env.kitchen.cabinetTop} opacity={0.8} />
            <rect x={60 + i * 270 + (i % 2 ? 26 : 210)} y={360} width={14} height={40} rx={6} fill={env.kitchen.handle} />
          </g>
        ))}
        {/* counter */}
        <rect x={-400} y={720} width={1640} height={24} rx={6} fill={env.kitchen.counterTop} />
        <rect x={-400} y={744} width={1640} height={240} fill={env.kitchen.counterBody} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={-380 + i * 320} y={770} width={300} height={190} rx={8} fill={env.kitchen.door} stroke={env.kitchen.wallB} strokeWidth={3} />
        ))}
      </Layer>
      {/* 2.5D tiled floor */}
      <Ground horizon={620} gy={1000}>
        {(g) => (
          <>
            {g.band(g.depthAt(980), 4, env.kitchen.floor)}
            {g.rails(130, g.depthAt(980), 4, env.kitchen.floorEdge, 2.5, 0.55)}
            {g.rows([1.06, 1.18, 1.33, 1.52, 1.76], env.kitchen.floorEdge, 2, 0.45)}
            {g.contactShade(g.depthAt(980), g.depthAt(980) + 0.12, "#3A3226", 0.4, "kAO")}
            {g.band(g.depthAt(980), g.depthAt(990), env.kitchen.floorEdge)}
          </>
        )}
      </Ground>
      <RoomShell horizon={620} gy={1000} baseY={980} ceilY={56} left={60} right={1860} wall={env.kitchen.wallSide} ceiling={env.kitchen.ceiling} trim={env.kitchen.skirting} lights={[520]} />
      <Layer depth={1}>
        {/* fridge (setProps.fridge: false when the scene moves it as a prop, so there is only one) */}
        {setValues.fridge === false ? null : (
          <g transform="translate(1440 980)">
            <PropShape kind="fridge" t={t} />
          </g>
        )}
        {/* things on the counter (float in zero-g) */}
        <g transform={`translate(240 ${690 + fy(1)}) rotate(${fr(1)})`}>
          <PropShape kind="kettle" t={t} />
        </g>
        <g transform={`translate(480 ${694 + fy(2)}) rotate(${fr(2)})`}>
          <PropShape kind="mug" t={t} color={c.mint} />
        </g>
        <g transform={`translate(640 ${680 + fy(3)}) rotate(${fr(3)}) scale(0.8)`}>
          <PropShape kind="toast" t={t} />
        </g>
        <g transform={`translate(880 ${640 + fy(4)}) rotate(${fr(4)}) scale(0.9)`}>
          <PropShape kind="plant" t={t} seed={4} />
        </g>
        {/* hanging lamp */}
        <rect x={1060} y={-200} width={4} height={380} fill={env.kitchen.lampCord} />
        <circle cx={1062} cy={220} r={160} fill={c.creamGlow} opacity={0.08} />
        <path d="M 1010 180 L 1114 180 L 1094 220 L 1030 220 Z" fill={env.kitchen.lampShade} />
        <ellipse cx={1062} cy={222} rx={30} ry={6} fill={c.creamGlow} />
      </Layer>
    </>
  );
};

/* ------------------------------ STREET ------------------------------ */

const StreetBack: React.FC = () => {
  const { setValues, setW, t } = useScene();
  const tod = (setValues.tod as TimeOfDay) ?? "day";
  const trees = setValues.trees !== false;
  return (
    <>
      <Layer depth={0.12}>
        <Sky w={setW} h={1080} tod={tod} id="stSky" />
      </Layer>
      <Layer depth={0.2} blur={3}>
        <Clouds w={setW} y={60} seed="stc" count={7} opacity={tod === "night" ? 0.15 : 0.5} />
      </Layer>
      <SkyLife w={setW} tod={tod} seed="st" />
      <Layer depth={0.35} blur={4}>
        <Skyline w={setW} base={640} tod={tod} fill={DISTANT_CITY[tod]} seed="far" scale={1.1} />
        <Haze y={380} h={300} color={SKY[tod][2]} opacity={0.4} />
      </Layer>
      <Layer depth={0.7} blur={1.5}>
        {Array.from({ length: Math.ceil(setW / 520) + 2 }).map((_, i) => {
          const x = -400 + i * 520;
          const h = 520 + random(`mb${i}`) * 260;
          const cols = env.street.buildings;
          return <Building key={i} x={x} y={820 - h} w={480} h={h + 200} fill={cols[i % cols.length]} tod={tod} seed={`mid${i}`} />;
        })}
        {/* awnings on a few shopfronts */}
        {Array.from({ length: Math.ceil(setW / 1040) + 1 }).map((_, i) => {
          const x = -340 + i * 1040;
          const col = [w.teal, "#B0503E", "#3F7A4A"][i % 3];
          return (
            <g key={`aw${i}`}>
              <path d={`M ${x} 700 L ${x + 360} 700 L ${x + 380} 750 L ${x - 20} 750 Z`} fill={col} />
              {Array.from({ length: 8 }).map((_, k) => (
                <path key={k} d={`M ${x - 20 + k * 50} 750 q 25 18 50 0`} fill={shade(col, 0.2)} />
              ))}
              <rect x={x + 20} y={760} width={320} height={60} fill={c.creamGlow} opacity={tod === "day" ? 0.25 : 0.6} />
            </g>
          );
        })}
      </Layer>
      {/* 2.5D street floor: sidewalk, kerb and road in perspective (feet line y=880) */}
      <Ground horizon={560} gy={880}>
        {(g) => {
          const dWall = g.depthAt(800);
          const dKerb = g.depthAt(906);
          const dRoad = g.depthAt(922);
          const dLane = g.depthAt(1004);
          const dashes: React.ReactNode[] = [];
          for (let x = Math.floor((g.x0 + 800) / 260) * 260; x < g.x1 - 800; x += 260) dashes.push(g.quad(x, x + 130, dLane, dLane + 0.05, env.street.roadMark, 1, x));
          return (
            <>
              {g.band(dWall, dKerb, env.street.sidewalk)}
              {g.rails(160, dWall, dKerb, env.street.sidewalkSeam, 3, 0.9)}
              {g.rows([dWall + (dKerb - dWall) * 0.5], env.street.sidewalkSeam, 2, 0.5)}
              {g.contactShade(dWall, dWall + 0.12, "#2A2620", 0.35, "stAO")}
              {g.band(dKerb, dRoad, env.street.kerb)}
              {g.band(dRoad, 4, env.street.road)}
              {g.contactShade(dRoad, dRoad + 0.1, "#000000", 0.3, "stKerbAO")}
              {dashes}
              {g.rails(1300, dRoad + 0.02, 4, "#000000", 2, 0.06, 400)}
            </>
          );
        }}
      </Ground>
      <Crowd w={setW} groundY={830} seed="stc" />
      <Layer depth={0.78}>
        {trees
          ? Array.from({ length: Math.ceil(setW / 900) + 1 }).map((_, i) => (
              <g key={`tr${i}`} transform={`translate(${-200 + i * 900} 806) scale(0.85)`}>
                <PropShape kind="tree" t={t} seed={i} />
              </g>
            ))
          : null}
      </Layer>
    </>
  );
};

/* ------------------------------ PARK ------------------------------ */

const ParkBack: React.FC = () => {
  const { setValues, setW, t } = useScene();
  const tod = (setValues.tod as TimeOfDay) ?? "day";
  const uproot = Number(setValues.uproot ?? 0); // 0..1 trees + pond lift
  return (
    <>
      <Layer depth={0.12}>
        <Sky w={setW} h={1080} tod={tod} id="pkSky" />
      </Layer>
      <Layer depth={0.2} blur={3}>
        <Clouds w={setW} y={40} seed="pkc" count={8} opacity={0.55} />
      </Layer>
      <SkyLife w={setW} tod={tod} seed="pk" />
      <Layer depth={0.3} blur={4}>
        <Skyline w={setW} base={560} tod={tod} fill={DISTANT_CITY[tod]} seed="pkcity" scale={0.75} />
        <Haze y={340} h={260} color={SKY[tod][2]} opacity={0.5} />
      </Layer>
      <Layer depth={0.55} blur={2}>
        <path d={`M -1200 640 Q ${setW * 0.25} 470 ${setW * 0.55} 600 Q ${setW * 0.8} 690 ${setW + 1200} 560 L ${setW + 1200} 1400 L -1200 1400 Z`} fill={env.park.hills} />
        <path d={`M -1200 640 Q ${setW * 0.25} 470 ${setW * 0.55} 600 Q ${setW * 0.8} 690 ${setW + 1200} 560 L ${setW + 1200} 1400 L -1200 1400 Z`} fill={env.park.hillsShade} opacity={0.35} />
        {Array.from({ length: 9 }).map((_, i) => (
          <g key={i} transform={`translate(${-300 + i * 520 + random(`pt${i}`) * 200} ${640 - uproot * (200 + random(`pu${i}`) * 300)}) scale(0.6) rotate(${uproot * (random(`pr${i}`) - 0.5) * 60})`}>
            <PropShape kind="tree" t={t} seed={i} color={env.park.trees[i % 2]} />
          </g>
        ))}
      </Layer>
      {/* 2.5D lawn: mowing stripes run into the distance */}
      <Ground horizon={560} gy={880}>
        {(g) => {
          const d0 = g.depthAt(800);
          const stripes: React.ReactNode[] = [];
          for (let x = Math.floor(g.x0 / 220) * 220; x < g.x1; x += 440) stripes.push(g.quad(x, x + 220, d0, 4, "#FFFFFF", 0.05, x));
          return (
            <>
              {g.band(d0, 4, env.park.grass)}
              {stripes}
              {g.contactShade(d0, d0 + 0.1, "#1E3A14", 0.3, "pkAO")}
            </>
          );
        }}
      </Ground>
      <Crowd w={setW} groundY={820} seed="pkc" />
      <Layer depth={1}>
                {Array.from({ length: Math.ceil(setW / 40) + 60 }).map((_, i) => {
          const x = -1200 + i * 40 + random(`g${i}`) * 20;
          const sway = Math.sin(t * 1.5 + i * 0.7) * 4;
          return <path key={i} d={`M ${x} 806 q ${2 + sway} -14 ${4 + sway * 1.5} -24`} stroke={env.park.grassBlade} strokeWidth={4} fill="none" opacity={0.8} strokeLinecap="round" />;
        })}
        {/* path */}
        <path d={`M -1200 900 Q ${setW * 0.5} 860 ${setW + 1200} 910 L ${setW + 1200} 960 Q ${setW * 0.5} 910 -1200 950 Z`} fill={env.park.path} opacity={0.9} />
        {/* pond */}
        <g transform={`translate(${setW * 0.72} 1000)`}>
          <ellipse rx={420} ry={60} fill={env.park.pond} />
          <ellipse rx={380} ry={44} fill={env.park.pondLight} opacity={0.6} />
          <ellipse cx={-120} cy={-10} rx={120} ry={8} fill={c.cream} opacity={0.35} />
        </g>
      </Layer>
    </>
  );
};

/* ------------------------------ OCEAN ------------------------------ */

const OceanBack: React.FC = () => {
  const { setValues, setW, t } = useScene();
  const tod = (setValues.tod as TimeOfDay) ?? "day";
  const lift = Number(setValues.lift ?? 0); // 0..1 water rising into floating blobs
  const fall = Number(setValues.fall ?? 0); // 0..1 ocean rain coming back down
  const horizon = 600;
  return (
    <>
      <Layer depth={0.1}>
        <Sky w={setW} h={1080} tod={tod} id="ocSky" />
      </Layer>
      <Layer depth={0.2} blur={3}>
        <Clouds w={setW} y={80} seed="occ" count={6} opacity={0.5} />
      </Layer>
      <SkyLife w={setW} tod={tod} seed="oc" />
      <Layer depth={0.4} blur={2}>
        <rect x={-2000} y={horizon} width={setW + 4000} height={900} fill={env.ocean.far} />
        <rect x={-2000} y={horizon} width={setW + 4000} height={6} fill={tint(SKY[tod][2], 0.2)} opacity={0.7} />
        {/* sun glitter */}
        {Array.from({ length: 30 }).map((_, i) => (
          <rect key={i} x={setW * 0.7 - 120 + random(`gl${i}`) * 240} y={horizon + 10 + i * 8} width={40 + random(`gw${i}`) * 80} height={3} rx={2} fill={c.cream} opacity={(0.2 + 0.3 * Math.sin(t * 3 + i)) * (1 - i / 30)} />
        ))}
      </Layer>
      <Layer depth={0.7} blur={1}>
        {Array.from({ length: 4 }).map((_, row) => (
          <g key={row} transform={`translate(${(t * 20 * (row % 2 ? 1 : -1)) % 100} ${horizon + 80 + row * 70})`}>
            {Array.from({ length: Math.ceil(setW / 600) + 6 }).map((_, i) => (
              <g key={i} transform={`translate(${-1200 + i * 600} 0)`}>
                <PropShape kind="wave" t={t} seed={row * 10 + i} color={env.ocean.waves[row]} />
              </g>
            ))}
          </g>
        ))}
      </Layer>
      {/* lifted water blobs */}
      {lift > 0 ? (
        <Layer depth={0.85}>
          {Array.from({ length: 26 }).map((_, i) => {
            const bx = random(`wbx${i}`) * (setW + 600) - 300;
            const by = 820 - lift * (200 + random(`wby${i}`) * 700) + Math.sin(t * 0.8 + i) * 12;
            const r = 20 + random(`wbr${i}`) * 60;
            return (
              <g key={i} opacity={Math.min(1, lift * 5)}>
                <circle cx={bx} cy={by} r={r} fill={env.ocean.blob} opacity={0.8} />
                <circle cx={bx + r * 0.2} cy={by + r * 0.25} r={r * 0.65} fill={env.ocean.blobCore} opacity={0.5} />
                <circle cx={bx - r * 0.35} cy={by - r * 0.35} r={r * 0.22} fill={c.cream} opacity={0.6} />
              </g>
            );
          })}
        </Layer>
      ) : null}
      {/* ocean rain (0..1): water coming back down. Falling water is FAST: each drop crosses the frame in
          under a second, stretched into a streak, and splashes on the surface. Never a slow drift. */}
      {fall > 0 ? (
        <Layer depth={0.9}>
          {Array.from({ length: 46 }).map((_, i) => {
            const period = 0.55 + random(`orp${i}`) * 0.4; // seconds to fall ~1400 px
            const ph = (t / period + random(`orf${i}`)) % 1;
            const x = random(`orx${i}`) * (setW + 600) - 300 + ph * 60;
            const y = -350 + ph * ph * 1400; // accelerating
            const r = 10 + random(`orr${i}`) * 26;
            const v = (2 * ph * 1400) / period; // px/s, sets the streak length
            const tail = Math.min(320, 40 + v * 0.09);
            const hit = y > 860;
            return (
              <g key={i} opacity={fall * (random(`oro${i}`) > 1 - fall ? 1 : 0)}>
                {hit ? (
                  <ellipse cx={x} cy={890} rx={r * 2.2} ry={r * 0.5} fill={c.cream} opacity={0.5} />
                ) : (
                  <>
                    <path d={`M ${x - r * 0.35} ${y - tail} L ${x + r * 0.35} ${y - tail} L ${x + r * 0.7} ${y} L ${x - r * 0.7} ${y} Z`} fill={env.ocean.blob} opacity={0.35} />
                    <ellipse cx={x} cy={y} rx={r * 0.75} ry={r * 1.5} fill={env.ocean.blob} opacity={0.9} />
                    <ellipse cx={x - r * 0.2} cy={y - r * 0.5} rx={r * 0.18} ry={r * 0.4} fill={c.cream} opacity={0.6} />
                  </>
                )}
              </g>
            );
          })}
        </Layer>
      ) : null}
      <Layer depth={1}>
        <rect x={-2000} y={900} width={setW + 4000} height={500} fill={env.ocean.near} />
        <g transform={`translate(0 900)`}>
          {Array.from({ length: Math.ceil(setW / 600) + 6 }).map((_, i) => (
            <g key={i} transform={`translate(${-1200 + i * 600 + ((t * 30) % 600)} 0)`}>
              <PropShape kind="wave" t={t} seed={i} color={env.ocean.near} />
            </g>
          ))}
        </g>
      </Layer>
    </>
  );
};

/* ------------------------------ SKY (high above the city) ------------------------------ */

const SkyBack: React.FC = () => {
  const { setValues, t } = useScene();
  const tod = (setValues.tod as TimeOfDay) ?? "day";
  const alt = Number(setValues.altitude ?? 0); // 0 = rooftops, 1 = edge of space
  const cityScale = 1 - alt * 0.85;
  const space = Math.max(0, (alt - 0.5) * 2);
  return (
    <>
      <Layer depth={0.1}>
        <Sky w={1920} h={1080} tod={tod} id="skySky" sun={space < 0.6} />
        <rect x={-500} y={-500} width={3000} height={2200} fill={env.orbit.space} opacity={space * 0.92} />
        <Stars t={t} opacity={space} />
      </Layer>
      {/* ground far below: gets smaller and curves as you rise */}
      <Layer depth={0.3} blur={2 + alt * 3}>
        <g transform={`translate(960 ${900 + 260 * alt}) scale(${cityScale})`}>
          {space > 0 ? <ellipse cx={0} cy={300 + 2300 * alt} rx={2680} ry={340 + 2300 * alt} fill={env.sky.rim} opacity={space * 0.3} /> : null}
          {space > 0 ? <ellipse cx={0} cy={300 + 2300 * alt} rx={2640} ry={320 + 2300 * alt} fill={env.sky.atmosphere} opacity={space * 0.45} /> : null}
          <ellipse cx={0} cy={300 + 2300 * alt} rx={2600} ry={300 + 2300 * alt} fill={env.sky.ground} />
          <g opacity={1 - space}>
            <g transform="translate(-1500 0)">
              <Skyline w={3000} base={30} tod={tod} fill={NEAR_CITY[tod]} seed="skyc" scale={0.55} />
            </g>
          </g>
        </g>
      </Layer>
      {/* clouds drifting past (parallax gives the sense of rising) */}
      <Layer depth={0.6} blur={2}>
        {Array.from({ length: 8 }).map((_, i) => {
          const x = ((random(`cx${i}`) * 2400 + t * 12) % 2600) - 340;
          const y = ((random(`cy${i}`) * 1400 + alt * 2600 + t * 40) % 1600) - 300;
          const s = 0.6 + random(`cs${i}`) * 0.9;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={0.8 * (1 - space)}>
              <PropShape kind="cloud" t={t} />
            </g>
          );
        })}
      </Layer>
    </>
  );
};

/* ------------------------------ ORBIT (space, Earth below) ------------------------------ */

const OrbitBack: React.FC = () => {
  const { setValues, t } = useScene();
  const u = useUid();
  const ex = Number(setValues.earthX ?? 960);
  const ey = Number(setValues.earthY ?? 1500);
  const er = Number(setValues.earthR ?? 2.6); // scale of the 200px earth prop
  const moon = setValues.moon !== false;
  const mx = Number(setValues.moonX ?? 1600);
  const my = Number(setValues.moonY ?? 220);
  return (
    <>
      <Layer depth={0.05}>
        <rect x={-1000} y={-1000} width={4000} height={3000} fill={env.orbit.space} />
        <defs>
          <radialGradient id={`neb${u}`} cx="30%" cy="30%" r="60%">
            <stop offset="0%" stopColor={env.orbit.nebula} stopOpacity={0.5} />
            <stop offset="100%" stopColor={env.orbit.nebula} stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={-1000} y={-1000} width={4000} height={3000} fill={`url(#neb${u})`} />
        <Stars t={t} count={160} />
      </Layer>
      <Layer depth={0.2}>
        {moon ? (
          <g transform={`translate(${mx} ${my}) scale(0.9)`}>
            <PropShape kind="moon" t={t} />
          </g>
        ) : null}
      </Layer>
      <Layer depth={0.4}>
        <g transform={`translate(${ex} ${ey}) scale(${er})`}>
          <PropShape kind="earth" t={t} seed={3} />
        </g>
      </Layer>
      <Layer depth={0.9}>
        <DustIn depth={0.9} count={18} color={env.orbit.dust} />
      </Layer>
    </>
  );
};

/* ------------------------------ ROOFTOP ------------------------------ */

const RooftopBack: React.FC = () => {
  const { setValues, t } = useScene();
  const tod = (setValues.tod as TimeOfDay) ?? "dusk";
  return (
    <>
      <Layer depth={0.15}>
        <Sky w={1920} h={1080} tod={tod} id="rfSky" />
      </Layer>
      <Layer depth={0.22} blur={3}>
        <Clouds w={1920} y={120} seed="rfc" count={5} opacity={0.4} />
      </Layer>
      <SkyLife w={1920} tod={tod} seed="rf" yTop={60} />
      <Layer depth={0.4} blur={3}>
        <Skyline w={1920} base={820} tod={tod} fill={NEAR_CITY[tod]} seed="rf" scale={0.9} />
        {setValues.steam !== false ? [260, 980, 1640].map((x, i) => <Steam key={i} x={x} y={470 + i * 40} seed={i} scale={0.8} color={tod === "night" ? "#8A93A8" : "#F4E6DA"} />) : null}
        <Haze y={600} h={260} color={SKY[tod][2]} opacity={0.35} />
      </Layer>
      {/* 2.5D roof deck */}
      <Ground horizon={600} gy={900}>
        {(g) => (
          <>
            {g.band(g.depthAt(880), 4, env.rooftop.roof)}
            {g.rails(240, g.depthAt(880), 4, env.rooftop.ledge, 3, 0.35)}
            {g.rows([1.05, 1.25, 1.5, 1.85], env.rooftop.ledge, 2, 0.3)}
            {g.contactShade(g.depthAt(880), g.depthAt(880) + 0.12, "#000000", 0.35, "rfAO")}
          </>
        )}
      </Ground>
      <Layer depth={1}>
        <rect x={-600} y={860} width={3200} height={24} fill={env.rooftop.ledge} />
        {Array.from({ length: 30 }).map((_, i) => (
          <rect key={i} x={-600 + i * 110} y={760} width={8} height={100} fill={env.rooftop.rail} />
        ))}
        <rect x={-600} y={756} width={3200} height={10} rx={5} fill={env.rooftop.railTop} />
        {/* water tank */}
        <g transform="translate(1600 880)">
          <rect x={-90} y={-330} width={180} height={220} rx={16} fill={env.rooftop.tank} />
          <rect x={-90} y={-330} width={50} height={220} rx={14} fill={env.rooftop.tankShade} opacity={0.6} />
          <path d="M -100 -330 L 0 -400 L 100 -330 Z" fill={env.rooftop.tankShade} />
          <rect x={-70} y={-110} width={12} height={110} fill={env.rooftop.tankShade} />
          <rect x={58} y={-110} width={12} height={110} fill={env.rooftop.tankShade} />
        </g>
        {/* AC unit + antenna */}
        <g transform="translate(300 880)">
          <rect x={-80} y={-110} width={160} height={110} rx={8} fill={env.rooftop.ac} />
          <circle cx={0} cy={-55} r={36} fill={env.rooftop.acDark} />
          <g transform={`rotate(${t * 200} 0 -55)`}>
            <rect x={-30} y={-58} width={60} height={6} fill={env.rooftop.fan} />
            <rect x={-3} y={-85} width={6} height={60} fill={env.rooftop.fan} />
          </g>
        </g>
      </Layer>
    </>
  );
};

/* ------------------------------ VOID (infographic backdrop) ------------------------------ */

const VoidBack: React.FC = () => {
  const { t, setValues } = useScene();
  const u = useUid();
  const tone = String(setValues.tone ?? "midnight");
  const base = tone === "indigo" ? c.indigo600 : tone === "alert" ? "#2A1838" : c.midnight;
  const inner = tone === "indigo" ? c.indigo500 : tone === "alert" ? "#4A2A50" : c.indigo700;
  const rings = setValues.rings !== false;
  const grid = setValues.grid !== false;
  return (
    <>
      <defs>
        <radialGradient id={`voidG${u}`} cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor={inner} />
          <stop offset="100%" stopColor={base} />
        </radialGradient>
        <pattern id={`voidGrid${u}`} width={80} height={80} patternUnits="userSpaceOnUse">
          <path d="M 80 0 L 0 0 0 80" fill="none" stroke={c.indigo300} strokeWidth={1} />
        </pattern>
        <radialGradient id={`voidGridMask${u}`} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#fff" stopOpacity={1} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
        <mask id={`voidMask${u}`}>
          <rect width={1920} height={1080} fill={`url(#voidGridMask${u})`} />
        </mask>
      </defs>
      <rect width={1920} height={1080} fill={`url(#voidG${u})`} />
      {grid ? (
        <g mask={`url(#voidMask${u})`} opacity={0.1}>
          <rect x={-80 + ((t * 10) % 80)} y={-80} width={2100} height={1240} fill={`url(#voidGrid${u})`} />
        </g>
      ) : null}
      {rings
        ? Array.from({ length: 6 }).map((_, i) => {
            const r = ((t * 40 + i * 180) % 1080) + 40;
            return <circle key={i} cx={960} cy={540} r={r} fill="none" stroke={c.mint} strokeWidth={3} opacity={0.12 * (1 - r / 1120)} />;
          })
        : null}
      <Layer depth={0.9}>
        <DustIn depth={0.9} count={26} rings color={c.indigo300} />
      </Layer>
    </>
  );
};

/* ------------------------------ registry ------------------------------ */

export type SetLight = { side: "left" | "right"; color?: string; strength?: number };
const ParkFront: React.FC = () => <Foreground kind="grass" w={3200} color="#2F5A22" every={1300} seed="pkfg" />;
const StreetFront: React.FC = () => <Foreground kind="bushes" w={3600} color="#24402A" every={1700} seed="stfg" />;
const BedroomFront: React.FC = () => <Foreground kind="plant" w={1920} color="#2C4A2C" xs={[40]} seed="bdfg" />;
const KitchenFront: React.FC = () => <Foreground kind="plant" w={1920} color="#2E4C30" xs={[2060]} seed="ktfg" />;

export type SetDef = { w: number; h: number; Back: React.FC; Front?: React.FC; /** world y of the floor where actors stand (rain splashes etc.) */ floor?: number; /** actor scale on this set, so people are the right size next to its furniture (default 1) */ actorScale?: number; light?: SetLight; grade?: "none" | "warm" | "cool" | "alarm" | "night" | "dream" };

export const SETS: Record<SetName, SetDef> = {
  bedroom: { floor: 960, actorScale: 1.12, w: 1920, h: 1080, Back: BedroomBack, Front: BedroomFront, light: { side: "left", color: c.sun, strength: 0.8 }, grade: "warm" },
  kitchen: { floor: 990, actorScale: 1.22, w: 1920, h: 1080, Back: KitchenBack, Front: KitchenFront, light: { side: "right", color: c.sun, strength: 0.8 }, grade: "warm" },
  street: { floor: 880, w: 3600, h: 1080, Back: StreetBack, Front: StreetFront, light: { side: "right", color: c.sun, strength: 0.75 } },
  park: { floor: 880, w: 3200, h: 1080, Back: ParkBack, Front: ParkFront, light: { side: "right", color: c.sun, strength: 0.75 } },
  ocean: { floor: 900, w: 2400, h: 1080, Back: OceanBack, light: { side: "right", color: c.sun, strength: 0.8 } },
  sky: { w: 1920, h: 1080, Back: SkyBack, light: { side: "right", color: c.sun, strength: 0.8 } },
  orbit: { w: 1920, h: 1080, Back: OrbitBack, light: { side: "right", color: c.cream, strength: 0.9 }, grade: "cool" },
  rooftop: { floor: 900, w: 1920, h: 1080, Back: RooftopBack, light: { side: "right", color: "#FFC29A", strength: 0.9 }, grade: "warm" },
  void: { w: 1920, h: 1080, Back: VoidBack, light: { side: "right", color: c.mint, strength: 0.55 } },
};
