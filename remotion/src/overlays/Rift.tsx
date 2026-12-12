import React from "react";
import { AbsoluteFill } from "remotion";
import { fonts } from "../brand/fonts";
import { palette as c } from "../brand/tokens";
import { FlintRig, type FlintPose } from "../rift/characters/FlintRig";
import { rift } from "../rift/brand/tokens";
import { fonts as riftFonts } from "../rift/brand/fonts";
import { useUid } from "../world/uid";
import type { OverlayTime } from "./Overlays";
import { Fig, GOLD, INK, Txt, clamp, ctx, inOut, mix, out, shake, type Beats } from "./Science";

/**
 * EP05 ("What If Everything Could Pass Through Walls?") — word-keyed boards.
 * The two science boards are INSETS: a panel on the right, so Pip stays on screen beside them (lessons: a
 * full-screen board hides the actor the line is about). The Ripple-side boards stay mint/cream; the violet and
 * gold of the Rift only appear where the story breaks (the false vacuum slipping, the channel reveal, the vote).
 */
type DiagProps = OverlayTime & { t: number; beats: Beats };

const PX0 = 1010;
const PX1 = 1830;
const PY0 = 150;
const PY1 = 720;
const Panel: React.FC<{ o: number; title: string; tone?: string; sh?: number; children: React.ReactNode }> = ({ o, title, tone = c.mint, sh = 0, children }) => (
  <g opacity={o} transform={`translate(${sh} 0)`}>
    <rect x={PX0} y={PY0} width={PX1 - PX0} height={PY1 - PY0} rx={26} fill={c.midnight} opacity={0.88} />
    <rect x={PX0} y={PY0} width={PX1 - PX0} height={PY1 - PY0} rx={26} fill="none" stroke={tone} strokeWidth={4} />
    <Txt x={(PX0 + PX1) / 2} y={PY0 + 62} text={title} size={38} color={tone} />
    {children}
  </g>
);

/* ------------------------------------------------------------ 1. WAVE MEETS A WALL (tunnelling)
 * Beats: hit (the packet reaches the wall and splits), through (the faint part labelled), name (QUANTUM
 * TUNNELLING), atoms (the real odds for a hand), hundred (TODAY: 1 IN 100)
 */
export const WaveSplitDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const fade = clamp(Math.min(lt / 0.35, (life - lt) / 0.35));
  const WX = 1420;
  const MY = 430;
  const hit = k.B("hit");
  const pre = clamp(lt / Math.max(0.3, hit));
  const post = clamp((lt - hit) / 1.6);
  const packet = (cx: number, A: number, dir: number) => {
    const pts: string[] = [];
    for (let x = cx - 170; x <= cx + 170; x += 4) {
      if (x < PX0 + 30 || x > PX1 - 30) continue;
      const env = Math.exp(-(((x - cx) / 62) ** 2));
      pts.push(`${x},${(MY - A * env * Math.sin((x - cx) / 13 - dir * lt * 11)).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const inC = mix(1110, WX - 40, inOut(pre));
  const refC = mix(WX - 40, 1150, out(post));
  const traC = mix(WX + 40, 1690, out(post));
  const throughP = out(k.p("through", 0.4));
  const nameP = out(k.p("name", 0.45));
  const atomsP = out(k.p("atoms", 0.5));
  const hundP = out(k.p("hundred", 0.35));
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Panel o={1} title="A WAVE MEETS A WALL">
          <line x1={PX0 + 40} y1={MY} x2={PX1 - 40} y2={MY} stroke={c.indigo200} strokeWidth={2} opacity={0.35} />
          <rect x={WX - 9} y={MY - 130} width={18} height={260} rx={4} fill={c.cream} opacity={0.9} />
          {lt < hit ? (
            <polyline points={packet(inC, 70, 1)} fill="none" stroke={c.mint} strokeWidth={6} strokeLinejoin="round" />
          ) : (
            <>
              <polyline points={packet(refC, 62, -1)} fill="none" stroke={c.mint} strokeWidth={6} strokeLinejoin="round" />
              <polyline points={packet(traC, 20, 1)} fill="none" stroke={c.cream} strokeWidth={4} strokeLinejoin="round" opacity={0.85} />
              <Txt x={1150} y={MY - 110} text="BOUNCES BACK" size={26} color={c.mint} o={clamp(post * 3)} />
              <Txt x={1690} y={MY - 70} text="LEAKS THROUGH" size={26} color={c.cream} o={throughP} />
            </>
          )}
          <Txt x={(PX0 + PX1) / 2} y={620} text="QUANTUM TUNNELLING" size={40} color={c.cream} o={nameP * (1 - atomsP)} />
          <g opacity={atomsP * (1 - hundP)}>
            <Txt x={(PX0 + PX1) / 2} y={600} text="YOUR HAND: 1 IN 10" size={40} color={c.cream} />
            <Txt x={(PX0 + PX1) / 2 + 205} y={566} text="10²⁵" size={28} color={c.mint} />
            <text x={(PX0 + PX1) / 2} y={652} fill={c.indigo200} fontFamily={fonts.body} fontSize={22} fontWeight={600} textAnchor="middle">
              a number with ~10²⁵ zeroes: one per atom in your hand
            </text>
          </g>
          <g opacity={hundP} transform={`translate(${(PX0 + PX1) / 2} 610) rotate(-4) scale(${1 + (1 - hundP) * 0.6})`}>
            <rect x={-230} y={-48} width={460} height={88} rx={14} fill="none" stroke={c.mint} strokeWidth={7} />
            <Txt x={0} y={14} text="TODAY: 1 IN 100" size={48} color={c.mint} />
          </g>
        </Panel>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 2. THE MARBLE IN THE DENT (false vacuum)
 * Beats: marble (our universe, labelled), never (the odds chip), slip (it tunnels through the ridge and falls;
 * the lines crack violet and gold)
 */
export const FalseVacuumDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const fade = clamp(Math.min(lt / 0.35, (life - lt) / 0.35));
  const marbleP = out(k.p("marble", 0.4));
  const neverP = out(k.p("never", 0.4));
  const slip = clamp((lt - k.B("slip")) / 1.1);
  const cracked = slip > 0.3;
  const sh = shake(lt, k.B("slip") + 0.55, 14, 0.5);
  const line = cracked ? rift.solarGoldLight : c.cream;
  // the landscape: a shallow dent, a ridge, then a cliff down to a deep floor
  const d = "M 1060 330 C 1140 330 1170 520 1250 520 C 1320 520 1340 420 1400 420 C 1450 420 1470 440 1500 470 L 1560 690 L 1790 690";
  // marble: sits in the dent, then passes through the ridge (dashed) and drops off the cliff
  let mx = 1250;
  let my = 500;
  if (slip > 0) {
    if (slip < 0.45) {
      mx = mix(1250, 1470, slip / 0.45);
      my = mix(500, 452, slip / 0.45);
    } else {
      const f = (slip - 0.45) / 0.55;
      mx = mix(1470, 1640, f);
      my = mix(452, 670, f * f);
    }
  }
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Panel o={1} title="A MARBLE IN A DENT" tone={cracked ? rift.solarGoldLight : c.mint} sh={sh}>
          <path d={d} fill="none" stroke={line} strokeWidth={7} strokeLinecap="round" />
          {cracked ? (
            <g stroke={rift.arcaneVioletLight} strokeWidth={4} fill="none" opacity={clamp((slip - 0.3) * 3)}>
              <path d="M 1400 420 L 1385 470 L 1410 500 L 1395 560" />
              <path d="M 1250 520 L 1230 570 L 1262 600" />
              <path d="M 1560 690 L 1600 640 L 1590 600" />
            </g>
          ) : null}
          {slip > 0 && slip < 0.5 ? <path d="M 1250 500 Q 1360 440 1470 452" fill="none" stroke={c.mint} strokeWidth={3} strokeDasharray="10 10" opacity={0.8} /> : null}
          <circle cx={mx} cy={my} r={20} fill={cracked ? rift.solarGoldLight : c.cream} stroke={INK} strokeWidth={4} opacity={marbleP} />
          <Txt x={1210} y={420} text="OUR UNIVERSE?" size={24} color={c.mint} o={marbleP * (1 - slip)} />
          <Txt x={1660} y={600} text="THE CLIFF" size={22} color={c.indigo200} o={marbleP * (1 - slip)} />
          <g opacity={neverP * (1 - slip)}>
            <rect x={1110} y={622} width={600} height={60} rx={30} fill={c.indigo800} stroke={c.mint} strokeWidth={3} />
            <Txt x={1410} y={662} text="ODDS: NOT IN A TRILLION LIFETIMES" size={22} color={c.cream} />
          </g>
          <g opacity={clamp((slip - 0.6) * 3)}>
            <Txt x={1410} y={662} text="TODAY: 1 IN 100" size={34} color={rift.solarGoldLight} />
          </g>
        </Panel>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ split background (report, reveal, vote, end) */
const SplitBg: React.FC<{ u: string; seam?: number }> = ({ u, seam = 1 }) => (
  <>
    <defs>
      <linearGradient id={`sv${u}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={rift.riftVoid} />
        <stop offset="100%" stopColor={rift.riftVoidDeep} />
      </linearGradient>
      <linearGradient id={`ss${u}`} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor={c.mint} />
        <stop offset="100%" stopColor={rift.solarGold} />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill={`url(#sv${u})`} />
    <polygon points="0,0 1160,0 760,1080 0,1080" fill={c.midnight} />
    <line x1={1160} y1={0} x2={760} y2={1080} stroke={`url(#ss${u})`} strokeWidth={10} opacity={seam} />
  </>
);

/* ------------------------------------------------------------ 3. RIPPLE REPORT (tunnelling is real)
 * Beats: sun, phone, waves, ours
 */
export const ReportTunnelDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const u = useUid();
  const fade = clamp(Math.min(lt / 0.35, (life - lt) / 0.35));
  const chip = (key: string, y: number, title: string, body: string, src: string) => {
    const p = out(k.p(key, 0.4));
    return (
      <g opacity={p} transform={`translate(${mix(-60, 0, p)} 0)`}>
        <rect x={170} y={y} width={1000} height={150} rx={22} fill={c.indigo800} stroke={c.mint} strokeWidth={3} />
        <Txt x={210} y={y + 56} text={title} size={36} color={c.mint} anchor="start" />
        <text x={210} y={y + 98} fill={c.cream} fontFamily={fonts.body} fontSize={26} fontWeight={600}>{body}</text>
        <text x={210} y={y + 132} fill={c.indigo200} fontFamily={fonts.body} fontSize={20} fontWeight={600}>{src}</text>
      </g>
    );
  };
  const oursP = out(k.p("ours", 0.35));
  // retention beats inside the report (EP05): the protons tunnel and fuse under the Sun on "tunnel", and a wave
  // splits at a wall on "leaks"; both step aside when the OURS stamp lands
  const side = 1 - oursP;
  const fz = lt - k.B("fuse");
  const fuseO = clamp(fz / 0.3) * side;
  const pA = out(clamp(fz / 0.7));
  const jit = fz > 0.7 && fz < 1.05 ? Math.sin(fz * 90) * 4 : 0;
  const thru = inOut(clamp((fz - 1.05) / 0.3));
  const PX = 1560;
  const PY = 425;
  const pxL = fz < 1.05 ? mix(1380, PX - 46, pA) + jit : mix(PX - 46, PX, thru);
  const pxR = fz < 1.05 ? mix(1740, PX + 46, pA) - jit : mix(PX + 46, PX, thru);
  const fl = fz > 1.3 ? clamp(1 - (fz - 1.3) / 0.6) : 0;
  const lz = lt - k.B("leak");
  const leakO = clamp(lz / 0.3) * side;
  const WX = 1560;
  const WY = 790;
  const packet = (xc: number, amp: number, lo: number, hi: number) => {
    const pts: string[] = [];
    for (let x = Math.max(lo, xc - 110); x <= Math.min(hi, xc + 110); x += 5) {
      const e = Math.exp(-(((x - xc) / 48) ** 2));
      pts.push(`${x},${(WY + amp * 42 * e * Math.sin((x - xc) / 11 - t * 9)).toFixed(1)}`);
    }
    return pts.length > 1 ? pts.join(" ") : "";
  };
  const inX = mix(1300, WX - 40, clamp(lz / 1.0));
  const sp = out(clamp((lz - 1.0) / 1.3));
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <SplitBg u={u} />
        <Txt x={170} y={170} text="RIPPLE REPORT" size={64} color={c.cream} anchor="start" />
        {chip("sun", 220, "THE SUN SHINES BY TUNNELLING", "Its core is too cool to fuse protons head-on; they tunnel through.", "Atkinson & Houtermans (1929); Gamow (1928)")}
        {chip("phone", 400, "YOUR PHONE'S MEMORY", "Flash memory writes by pushing electrons through a thin oxide wall.", "Fowler–Nordheim tunnelling")}
        {chip("waves", 580, "WAVES SPLIT AT A BARRIER", "Part bounces back, part leaks through: reflection and transmission.", "Standard quantum mechanics")}
        <g opacity={oursP} transform={`translate(1500 560) rotate(6) scale(${1 + (1 - oursP) * 0.5})`}>
          <rect x={-250} y={-110} width={500} height={220} rx={20} fill="none" stroke={rift.solarGoldLight} strokeWidth={7} />
          <Txt x={0} y={-30} text="OURS:" size={44} color={rift.solarGoldLight} />
          <Txt x={0} y={30} text="PORTAL · MONSTER" size={34} color={c.cream} />
          <Txt x={0} y={76} text="TWIN WITH A SWORD" size={34} color={c.cream} />
        </g>
        <g opacity={0.6 + 0.4 * Math.sin(t * 2)}>
          <circle cx={1560} cy={280} r={70} fill={rift.solarGold} opacity={0.35} />
          <circle cx={1560} cy={280} r={44} fill={rift.solarGoldLight} />
        </g>
        {fuseO > 0 ? (
          <g opacity={fuseO}>
            <circle cx={PX} cy={PY} r={44} fill="none" stroke={c.mint} strokeWidth={4} strokeDasharray="9 8" opacity={1 - thru * 0.6} />
            {fz < 1.35 ? (
              <>
                <circle cx={pxL} cy={PY} r={22} fill={c.cream} stroke={rift.solarGold} strokeWidth={3} />
                <circle cx={pxR} cy={PY} r={22} fill={c.cream} stroke={rift.solarGold} strokeWidth={3} />
              </>
            ) : (
              <circle cx={PX} cy={PY} r={30 + 3 * Math.sin(t * 6)} fill={rift.solarGoldLight} stroke={rift.solarGold} strokeWidth={3} />
            )}
            {fl > 0 ? <circle cx={PX} cy={PY} r={44 + (1 - fl) * 130} fill={rift.solarGoldLight} opacity={fl * 0.7} /> : null}
            <text x={PX} y={PY + 86} textAnchor="middle" fill={c.cream} fontFamily={fonts.body} fontSize={26} fontWeight={700} letterSpacing={2}>
              {fz < 1.05 ? "PROTONS PUSH…" : "…TUNNEL, AND FUSE"}
            </text>
          </g>
        ) : null}
        {leakO > 0 ? (
          <g opacity={leakO}>
            <rect x={WX - 4} y={WY - 62} width={8} height={124} rx={3} fill={c.cream} />
            {lz < 1.0 ? <polyline points={packet(inX, 1, 1250, WX - 6)} fill="none" stroke={c.mint} strokeWidth={4} /> : null}
            {lz >= 1.0 ? <polyline points={packet(mix(WX - 40, WX - 250, sp), 0.8, 1250, WX - 6)} fill="none" stroke={c.mint} strokeWidth={4} /> : null}
            {lz >= 1.0 ? <polyline points={packet(mix(WX + 40, WX + 230, sp), 0.32, WX + 6, 1870)} fill="none" stroke={c.mint} strokeWidth={4} opacity={0.9} /> : null}
            <g opacity={clamp((lz - 1.2) / 0.4)}>
              <text x={WX - 240} y={WY - 74} textAnchor="middle" fill={c.mint} fontFamily={fonts.body} fontSize={24} fontWeight={700} letterSpacing={2}>BOUNCES BACK</text>
              <text x={WX + 230} y={WY - 74} textAnchor="middle" fill={c.mint} fontFamily={fonts.body} fontSize={24} fontWeight={700} letterSpacing={2}>LEAKS THROUGH</text>
            </g>
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 4. THE CHANNEL REVEAL (Ripple Rules → Ripple & Rift)
 * Beats: crack (the round logo cracks down the middle and the frame splits), welcome (it re-forms as RIPPLE & RIFT),
 * pip, flint.
 * Everything hangs on ONE vertical axis, x 960: the background seam, the logo's split, the "&" of the wordmark.
 * (v1 had the background seam on a diagonal and the logo split on another line, "RIPPLE&RIFT" overlapping, and the
 * name labels sitting in the captions: user, "doesn't look properly aligned and good".) The two halves of the logo
 * are the same rings: smooth mint circles (the ripples) on the left, faceted gold rings (the rift) on the right,
 * each 12-gon has a vertex on the seam so its facets meet the circle of the same size exactly there.
 * Nothing but the captions goes below y 880 (two-line captions start about 905).
 */
/** Heroic cel-shaded Flint stances for the Channel Reveal & Duo End Card (using the upgraded modular FlintRig). */
const FLINT_REVEAL_POSE: FlintPose = {
  torsoLean: 5,
  headTilt: -4,
  frontShoulder: -36,
  frontElbow: -32,
  backShoulder: 44,
  backElbow: -14,
  frontHip: -16,
  frontKnee: 14,
  frontAnkle: 2,
  backHip: 20,
  backKnee: 10,
  backAnkle: -30,
  capeFlow: 0.9,
  expression: "smirk",
  swordGlow: 0.95,
  swordAngle: 32,
  showSword: true,
  openHands: false,
  backHandGesture: "relaxed",
};

const FLINT_END_POSE: FlintPose = {
  torsoLean: 8,
  headTilt: -5,
  frontShoulder: -44,
  frontElbow: -36,
  backShoulder: 48,
  backElbow: -16,
  frontHip: -19,
  frontKnee: 18,
  frontAnkle: 1,
  backHip: 23,
  backKnee: 12,
  backAnkle: -35,
  capeFlow: 1.05,
  expression: "smirk",
  swordGlow: 1.0,
  swordAngle: 36,
  showSword: true,
  openHands: false,
  backHandGesture: "relaxed",
};

const RAD = Math.PI / 180;
const flintGroundedY = (surfaceY: number, pose: FlintPose, scale: number): number => {
  const soleY = (hipDeg: number, kneeDeg: number) =>
    -114 + Math.cos(hipDeg * RAD) * 52 + Math.cos((hipDeg + kneeDeg) * RAD) * 50 + 12;
  const lowest = Math.max(soleY(pose.frontHip, pose.frontKnee), soleY(pose.backHip, pose.backKnee));
  return surfaceY - lowest * scale;
};

export const ChannelRevealDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const u = useUid();
  const fade = clamp(Math.min(lt / 0.35, (life - lt) / 0.35));
  const crackT = k.B("crack");
  const crackP = clamp((lt - crackT) / 0.45);
  const splitP = out(clamp((lt - crackT - 0.1) / 0.6)); // the right half of the frame turns to the Rift
  const welP = out(k.p("welcome", 0.6));
  const apart = out(crackP) * (1 - welP) * 46;
  const pipP = out(k.p("pip", 0.5));
  const flP = out(k.p("flint", 0.5));
  const sh = shake(lt, crackT, 16, 0.5);
  const AX = 960; // the axis
  const CY = 350;
  const R = 172;
  const WY = 668; // wordmark baseline
  const RINGS = [0.32, 0.58, 0.84];
  const breathe = (f: number) => 1 + 0.035 * Math.sin(t * 2.6 + f * 7);
  const gon = (r: number) =>
    Array.from({ length: 12 }, (_, i) => {
      const a = -Math.PI / 2 + (i / 12) * Math.PI * 2; // a vertex straight up and straight down: on the seam
      return `${AX + Math.cos(a) * r},${CY + Math.sin(a) * r}`;
    }).join(" ");
  // embers drifting up on the Rift side, ripple rings spreading on the Ripple side
  const embers = Array.from({ length: 22 }, (_, i) => {
    const sp = 40 + ((i * 37) % 50);
    const x = 1010 + ((i * 263) % 880);
    const y = 1080 - (((t * sp + i * 97) % 1180) - 50);
    return { x: x + Math.sin(t * 1.3 + i) * 10, y, r: 2 + (i % 3), o: 0.25 + (i % 4) * 0.12 };
  });
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <linearGradient id={`rv${u}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={rift.riftVoid} />
            <stop offset="100%" stopColor={rift.riftVoidDeep} />
          </linearGradient>
          {/* userSpaceOnUse: a gradient in bounding-box units on a perfectly vertical line (zero width) draws nothing */}
          <linearGradient id={`rs${u}`} gradientUnits="userSpaceOnUse" x1={0} y1={1080} x2={0} y2={0}>
            <stop offset="0%" stopColor={c.mint} stopOpacity={0.2} />
            <stop offset="45%" stopColor={c.mint} />
            <stop offset="100%" stopColor={rift.solarGold} />
          </linearGradient>
          <radialGradient id={`gm${u}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor={c.mint} stopOpacity={0.28} />
            <stop offset="100%" stopColor={c.mint} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`gv${u}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor={rift.arcaneViolet} stopOpacity={0.42} />
            <stop offset="100%" stopColor={rift.arcaneViolet} stopOpacity={0} />
          </radialGradient>
          <clipPath id={`lh${u}`}>
            <rect x={0} y={0} width={AX} height={1080} />
          </clipPath>
          <clipPath id={`rh${u}`}>
            <rect x={AX} y={0} width={1920 - AX} height={1080} />
          </clipPath>
        </defs>
        {/* the world: all Ripple until the crack, then the right half floods with the Rift's void */}
        <rect width={1920} height={1080} fill={c.midnight} />
        <g opacity={0.5}>
          {[0, 1, 2, 3].map((i) => {
            const ph = (t * 0.22 + i / 4) % 1;
            return <circle key={i} cx={AX} cy={CY} r={R * 1.25 + ph * 900} fill="none" stroke={c.mint} strokeWidth={3} opacity={(1 - ph) * 0.35} />;
          })}
        </g>
        {/* the Rift's void spreads out from the crack to the right edge */}
        <rect x={AX} y={0} width={(1920 - AX) * splitP} height={1080} fill={`url(#rv${u})`} />
        <g opacity={splitP}>
          {embers.map((e, i) => (
            <circle key={i} cx={e.x} cy={e.y} r={e.r} fill={i % 3 ? rift.solarGoldLight : rift.arcaneVioletGlow} opacity={e.o} />
          ))}
        </g>
        {/* the seam: one vertical line, broken where the logo and the "&" sit on it */}
        <g opacity={splitP}>
          {[
            [0, CY - R - 34],
            [CY + R + 34, WY - 92],
            [WY + 34, 1080],
          ].map(([a, b], i) => (
            <line key={i} x1={AX} y1={a} x2={AX} y2={b} stroke={`url(#rs${u})`} strokeWidth={6} strokeLinecap="round" />
          ))}
        </g>
        <g transform={`translate(${sh} 0)`}>
          <circle cx={AX - 40} cy={CY} r={R * 2.1} fill={`url(#gm${u})`} />
          <circle cx={AX + 40} cy={CY} r={R * 2.1} fill={`url(#gv${u})`} opacity={welP} />
          {/* left half: the Ripple mark, smooth mint ripples */}
          <g clipPath={`url(#lh${u})`} transform={`translate(${-apart} 0)`}>
            <circle cx={AX} cy={CY} r={R} fill={c.indigo800} stroke={c.mint} strokeWidth={11} />
            {RINGS.map((f) => (
              <circle key={f} cx={AX} cy={CY} r={R * f * breathe(f)} fill="none" stroke={c.mint} strokeWidth={6} opacity={0.75} />
            ))}
          </g>
          {/* right half: mint like the left until it re-forms as the Rift mark, faceted gold and violet rings */}
          <g clipPath={`url(#rh${u})`} transform={`translate(${apart} 0)`}>
            <circle cx={AX} cy={CY} r={R} fill={c.indigo800} stroke={c.mint} strokeWidth={11} opacity={1 - welP} />
            {RINGS.map((f) => (
              <circle key={f} cx={AX} cy={CY} r={R * f * breathe(f)} fill="none" stroke={c.mint} strokeWidth={6} opacity={0.75 * (1 - welP)} />
            ))}
            <g opacity={welP}>
              <circle cx={AX} cy={CY} r={R} fill={rift.riftVoidDeep} stroke={rift.solarGold} strokeWidth={11} />
              {RINGS.map((f, i) => (
                <polygon key={f} points={gon(R * f)} fill="none" stroke={i === 0 ? rift.arcaneVioletLight : i === 1 ? rift.solarGoldLight : rift.solarGold} strokeWidth={6} strokeLinejoin="round" opacity={0.9} />
              ))}
            </g>
          </g>
          {/* the crack itself: a white zig-zag down the axis, gone once the halves re-form */}
          {crackP > 0 && welP < 1 ? (
            <polyline
              points={`${AX + 14},${CY - R - 26} ${AX - 10},${CY - 70} ${AX + 12},${CY - 8} ${AX - 12},${CY + 66} ${AX + 6},${CY + R + 26}`}
              fill="none"
              stroke={rift.pureWhite}
              strokeWidth={6}
              strokeLinejoin="round"
              opacity={(1 - welP) * crackP}
            />
          ) : null}
          {/* the old name goes first, on the same line, then the new one comes in: never both at once */}
          <g opacity={1 - clamp(welP / 0.3)}>
            <text x={AX} y={WY} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={80} fill={c.cream} letterSpacing={6}>
              RIPPLE RULES
            </text>
          </g>
          {/* the wordmark, centred on its "&", which sits on the axis */}
          <g opacity={clamp((welP - 0.42) / 0.58)} transform={`translate(0 ${(1 - welP) * 18})`}>
            <text x={AX - 52} y={WY} textAnchor="end" fontFamily={fonts.display} fontWeight={700} fontSize={96} fill={c.mint} letterSpacing={8}>
              RIPPLE
            </text>
            <text x={AX} y={WY - 4} textAnchor="middle" fontFamily={riftFonts.mythic} fontWeight={900} fontSize={78} fill={c.cream}>
              &amp;
            </text>
            <text x={AX + 52} y={WY} textAnchor="start" fontFamily={riftFonts.mythic} fontWeight={900} fontSize={96} fill={rift.solarGoldLight} letterSpacing={8}>
              RIFT
            </text>
            <text x={AX - 56} y={WY + 52} textAnchor="end" fontFamily={fonts.display} fontWeight={700} fontSize={26} fill={c.cream} opacity={0.75} letterSpacing={6}>
              SCIENCE WHAT-IFS
            </text>
            <text x={AX + 56} y={WY + 52} textAnchor="start" fontFamily={riftFonts.mythic} fontWeight={700} fontSize={26} fill={c.cream} opacity={0.75} letterSpacing={6}>
              FANTASY QUESTS
            </text>
          </g>
        </g>
        {/* the two of them, either side of the axis, well above the captions */}
        <g opacity={pipP} transform={`translate(${(1 - pipP) * -50} 0)`}>
          <Fig x={330} y={800} s={1.12} pose="wave" expr="happy" look="pip" t={t} />
          <text x={330} y={862} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={40} fill={c.mint} letterSpacing={4}>
            PIP
          </text>
        </g>
        <g opacity={flP} transform={`translate(${(1 - flP) * 50} 0)`}>
          <ellipse cx={1590} cy={804} rx={72} ry={13} fill="#090714" opacity={0.55} />
          <FlintRig
            x={1590}
            y={flintGroundedY(800, FLINT_REVEAL_POSE, 1.32)}
            facing={-1}
            scale={1.32}
            pose={FLINT_REVEAL_POSE}
            windX={75}
            uid={`reveal-flint-${u}`}
          />
          <text x={1590} y={862} textAnchor="middle" fontFamily={riftFonts.mythic} fontWeight={900} fontSize={40} fill={rift.solarGoldLight} letterSpacing={4}>
            FLINT
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 5. THE VOTE: where next?
 * Beats: a, b, c, vote
 */
export const RealmVoteDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const u = useUid();
  const fade = clamp(Math.min(lt / 0.35, (life - lt) / 0.35));
  const card = (key: string, x: number, letter: string, title: string, sub: string, art: React.ReactNode, tone: string) => {
    const p = out(k.p(key, 0.4));
    const pulse = k.p("vote", 0.3) > 0 ? 1 + 0.03 * Math.sin(t * 5 + x) : 1;
    return (
      <g opacity={p} transform={`translate(${x} ${mix(620, 560, p)}) scale(${pulse})`}>
        <rect x={-250} y={-300} width={500} height={560} rx={26} fill={c.midnight} stroke={tone} strokeWidth={5} />
        <g>{art}</g>
        <circle cx={-190} cy={-240} r={40} fill={tone} />
        <text x={-190} y={-226} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={44} fill={INK}>{letter}</text>
        <Txt x={0} y={150} text={title} size={34} color={tone} />
        <text x={0} y={200} textAnchor="middle" fill={c.cream} fontFamily={fonts.body} fontSize={24} fontWeight={600}>{sub}</text>
      </g>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <SplitBg u={u} />
        <Txt x={960} y={170} text="YOU CHOOSE: WHERE NEXT?" size={58} color={c.cream} />
        {card("a", 400, "A", "THE FLOATING CITY", "Flint, where gravity died", (
          <g>
            <rect x={-220} y={-200} width={440} height={300} rx={14} fill="#F4A64A" />
            {[-140, -40, 70, 160].map((bx, i) => (
              <rect key={bx} x={bx - 26} y={-120 + i * 18} width={52} height={150} fill="#7A5A62" transform={`rotate(${(i - 1.5) * 14} ${bx} ${-40 + i * 18})`} />
            ))}
          </g>
        ), rift.solarGoldLight)}
        {card("b", 960, "B", "THE CITADEL", "Flint, where nobody sleeps", (
          <g>
            <rect x={-220} y={-200} width={440} height={300} rx={14} fill="#0B0D16" />
            <circle cx={-60} cy={-110} r={50} fill="#C8332E" />
            <line x1={-60} y1={-110} x2={-60} y2={-145} stroke="#2A0B0B" strokeWidth={6} />
            <line x1={-60} y1={-110} x2={-30} y2={-110} stroke="#2A0B0B" strokeWidth={7} />
            <path d="M -220 100 L -150 -20 L -110 10 L -40 -90 L 20 0 L 90 -60 L 150 20 L 220 -10 L 220 100 Z" fill="#000" />
          </g>
        ), rift.arcaneVioletLight)}
        {card("c", 1520, "C", "AGE IN REVERSE", "Pip, here at home", (
          <g>
            <rect x={-220} y={-200} width={440} height={300} rx={14} fill={c.indigo800} />
            <circle cx={0} cy={-50} r={100} fill={c.cream} stroke={c.mint} strokeWidth={8} />
            <line x1={0} y1={-50} x2={0} y2={-125} stroke={INK} strokeWidth={8} transform={`rotate(${-t * 90} 0 -50)`} />
            <path d="M 110 -60 A 112 112 0 0 0 60 -150" fill="none" stroke={c.mint} strokeWidth={8} />
            <polygon points="60,-150 52,-120 80,-134" fill={c.mint} />
          </g>
        ), c.mint)}
        <Txt x={960} y={960} text="VOTE IN THE COMMENTS" size={40} color={GOLD} o={out(k.p("vote", 0.4))} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 6. END CARD: both sides
 * Beats: tag (the tagline)
 */
export const DuoEndDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const u = useUid();
  const fade = clamp(Math.min(lt / 0.35, (life - lt) / 0.5));
  const tagP = out(k.p("tag", 0.5));
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <SplitBg u={u} />
        <Fig x={430} y={860} s={1.15} pose="wave" expr="happy" look="pip" t={t} />
        <ellipse cx={1480} cy={864} rx={74} ry={14} fill="#090714" opacity={0.55} />
        <FlintRig
          x={1480}
          y={flintGroundedY(860, FLINT_END_POSE, 1.36)}
          facing={-1}
          scale={1.36}
          pose={FLINT_END_POSE}
          windX={90}
          uid={`duo-end-flint-${u}`}
        />
        {/* SUBSCRIBE: a mint-to-gold pill (Ripple to Rift) with plain dark letters. Not Txt: its ink outline (0.2 × size)
            filled in dark letters until they merged (user, lesson 150). */}
        <defs>
          <linearGradient id={`sb${u}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={c.mint} />
            <stop offset="100%" stopColor={rift.solarGold} />
          </linearGradient>
        </defs>
        <g transform={`translate(960 520) scale(${1 + 0.025 * Math.sin(t * 4)})`}>
          <rect x={-210} y={-44} width={420} height={104} rx={52} fill={INK} opacity={0.45} />
          <rect x={-210} y={-52} width={420} height={104} rx={52} fill={`url(#sb${u})`} stroke={INK} strokeWidth={6} />
          <rect x={-186} y={-42} width={372} height={30} rx={15} fill={rift.pureWhite} opacity={0.22} />
          <text x={3} y={17} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={48} fill={INK} letterSpacing={6}>
            SUBSCRIBE
          </text>
        </g>
        <g opacity={tagP}>
          <text x={700} y={250} textAnchor="end" fontFamily={fonts.display} fontWeight={700} fontSize={54} fill={c.mint}>CHANGE THE RULES.</text>
          <text x={1220} y={250} textAnchor="start" fontFamily={riftFonts.mythic} fontWeight={900} fontSize={54} fill={rift.solarGoldLight}>SURVIVE THE REALMS.</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
