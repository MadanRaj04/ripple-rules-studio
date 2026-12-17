import React from "react";
import { AbsoluteFill } from "remotion";
import { fonts } from "../brand/fonts";
import { palette as c } from "../brand/tokens";
import { rift } from "../rift/brand/tokens";
import type { LookName } from "../character/looks";
import type { PoseName } from "../character/rig";
import type { ExpressionName } from "../character/expressions";
import { actorItem } from "../stage3d/actor3d";
import { Stage, type Cam3 } from "../stage3d/stage";
import type { OverlayTime } from "./Overlays";
import { Brain, GOLD, INK, Txt, clamp, ctx, inOut, mix, out, rnd, shake, type Beats } from "./Science";

/**
 * EP06 ("What If Your Age Ran Backwards?") — word-keyed boards.
 * The story boards are INSETS: a panel on the right (x 1010..1830, y 150..720), so the person the line is about stays on
 * screen at about x 480. The outro boards (report, vote, end) are full frame. Mint, cream, warm reds and gold only.
 */
type DiagProps = OverlayTime & { t: number; beats: Beats };

const PX0 = 1010;
const PX1 = 1830;
const PY0 = 150;
const PY1 = 720;
const CX = (PX0 + PX1) / 2;
const WARM = "#FF9A7A";
const fadeOf = (lt: number, life: number) => clamp(Math.min(lt / 0.3, (life - lt) / 0.3));
const Panel: React.FC<{ o: number; title?: string; tone?: string; children: React.ReactNode; source?: string }> = ({ o, title, tone = c.mint, children, source }) => (
  <g opacity={o}>
    <rect x={PX0} y={PY0} width={PX1 - PX0} height={PY1 - PY0} rx={26} fill={c.midnight} opacity={0.94} />
    <rect x={PX0} y={PY0} width={PX1 - PX0} height={PY1 - PY0} rx={26} fill="none" stroke={tone} strokeWidth={4} />
    {title ? <Txt x={CX} y={PY0 + 62} text={title} size={38} color={tone} /> : null}
    {children}
    {source ? (
      <text x={CX} y={PY1 - 20} textAnchor="middle" fontFamily={fonts.body} fontWeight={600} fontSize={21} fill={c.creamDim}>{source}</text>
    ) : null}
  </g>
);
const Body: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; o?: number; anchor?: "start" | "middle" | "end" }> = ({ x, y, text, size = 28, color = c.cream, o = 1, anchor = "middle" }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={fonts.body} fontWeight={700} fontSize={size} fill={color} opacity={o}>{text}</text>
);

/** a 3D actor standing on a board: the same figures as the scenes, so an age looks the same everywhere. Feet at (x, y),
 *  drawn `s` px per world unit. */
const Person: React.FC<{ x: number; y: number; s?: number; look?: LookName; age?: number; yaw?: number; pose?: PoseName; expr?: ExpressionName; t: number; o?: number }> = ({ x, y, s = 1, look = "pip", age, yaw = 180, pose = "stand", expr = "happy", t, o = 1 }) => {
  const cam: Cam3 = { x: 0, y: 170, z: -2600, yaw: 0, pitch: 0, fov: 34 };
  const k0 = 960 / Math.tan((17 * Math.PI) / 180) / 2600;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s / k0}) translate(-960 ${-(540 + 170 * k0)})`}>
      <Stage cam={cam} backdrop={null} under={[]} items={[actorItem({ id: `b${x}`, look, age, keys: [{ t: 0, x: 0, z: 0, yaw, pose, expr, motion: "idle" }] }, t)]} />
    </g>
  );
};

const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a: string, b: string, k: number) => {
  const A = hx(a);
  const Bb = hx(b);
  const q = clamp(k);
  return `#${A.map((v, i) => Math.round(v + (Bb[i] - v) * q).toString(16).padStart(2, "0")).join("")}`;
};

/** a mouse in profile, facing +x, about 190 px long. old 0..1 greys it and drops its ears and whiskers */
const Mouse: React.FC<{ x: number; y: number; s?: number; flip?: boolean; old: number; t: number }> = ({ x, y, s = 1, flip, old, t }) => {
  const fur = mixHex("#C98F5E", "#A7ABAE", old);
  const dark = mixHex("#8F5F38", "#777C80", old);
  const br = 1 + Math.sin(t * 2.6 + old * 2) * 0.015;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M -84 18 C -130 20 -138 ${-22 + Math.sin(t * 2) * 6} -176 ${-8 + Math.sin(t * 2 + 1) * 8}`} fill="none" stroke="#D9A79A" strokeWidth={8} strokeLinecap="round" />
      <g transform={`scale(1 ${br})`}>
        <path d="M -92 30 C -100 -34 -42 -58 8 -44 C 44 -50 84 -18 100 14 C 104 24 94 32 82 32 Z" fill={fur} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -66 30 C -70 2 -40 -10 -22 8 C -12 20 -20 30 -30 30 Z" fill={dark} opacity={0.45} />
      </g>
      <ellipse cx={-38} cy={34} rx={20} ry={7} fill="#E3B5A8" stroke={INK} strokeWidth={4} />
      <ellipse cx={46} cy={34} rx={15} ry={6} fill="#E3B5A8" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${old * -24} 30 -44)`}>
        <circle cx={32} cy={-54} r={24} fill={fur} stroke={INK} strokeWidth={5} />
        <circle cx={33} cy={-53} r={13} fill="#E3B5A8" />
      </g>
      <circle cx={68} cy={-8} r={6.5} fill={INK} />
      <circle cx={70} cy={-10} r={2} fill="#FFFFFF" />
      {old > 0.4 ? <path d="M 56 -20 Q 66 -24 76 -19" fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" opacity={old} /> : null}
      <circle cx={101} cy={14} r={6} fill="#D98C8C" stroke={INK} strokeWidth={3} />
      {[-6, 2, 10].map((d) => <path key={d} d={`M 88 ${14 + d * 0.5} q 18 ${d} 34 ${d + 4 + old * 12}`} fill="none" stroke={c.creamDim} strokeWidth={2} strokeLinecap="round" />)}
    </g>
  );
};

/* ------------------------------------------------------------ 1. THE VOICE NOTE
 * Beats: mail (Vance's message), rec (recording starts), long ("six minutes": the timer runs away), sent,
 * resign, biscuit, crack, twice (what's in it)
 */
export const VoiceNoteDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const sec = mix(0, 40, k.p("rec", 1.3)) + mix(0, 95, k.p("rec", 1.2, 1.3)) + mix(0, 233, inOut(k.p("long", 1.2)));
  const sent = k.p("sent", 0.3);
  const grow = clamp(sec / 368);
  const spike = (key: string) => k.p(key, 0.1) * (1 - k.p(key, 0.5, 0.2));
  const cr = Math.max(spike("crack"), spike("twice"));
  const left = mix(1500, 1070, grow);
  const mm = Math.floor(sec / 60);
  const ss = String(Math.floor(sec % 60)).padStart(2, "0");
  const chip = (key: string, x: number, y: number, text: string, rot: number) => {
    const p = out(k.p(key, 0.28));
    const w = text.length * 22 + 44;
    return p > 0 ? (
      <g opacity={clamp(p * 1.4)} transform={`translate(${x} ${y}) rotate(${rot}) scale(${mix(1.5, 1, p)})`}>
        <rect x={-w / 2} y={-32} width={w} height={58} rx={12} fill={c.cream} stroke={INK} strokeWidth={4} />
        <text x={0} y={9} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={31} letterSpacing={1.5} fill="#B4442E">{text}</text>
      </g>
    ) : null;
  };
  const mail = out(k.p("mail", 0.35));
  const rec = out(k.p("rec", 0.35));
  return (
    <AbsoluteFill style={{ opacity: fadeOf(lt, life) }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <g transform={`translate(${shake(lt, k.B("crack"), 10) + shake(lt, k.B("twice"), 14)} 0)`}>
          <Panel o={1} title="VANCE">
            <g opacity={mail} transform={`translate(0 ${(1 - mail) * 24})`}>
              <rect x={1050} y={240} width={300} height={78} rx={24} fill={c.indigo600} />
              <Body x={1078} y={290} text="Quick chat?" size={34} anchor="start" />
            </g>
            <g opacity={rec} transform={`translate(0 ${(1 - rec) * 24})`}>
              <rect x={left} y={346} width={1790 - left} height={140} rx={26} fill={c.mintDeep} stroke={INK} strokeWidth={4} />
              {Array.from({ length: 48 }, (_, i) => {
                const x = 1762 - i * 14.2;
                if (x < left + 28) return null;
                const live = i < 3 && sent < 1 ? 0.5 + 0.5 * Math.abs(Math.sin(t * 16 + i)) : 1;
                const odd = cr > 0 && i % 11 === 4;
                const h = (12 + rnd(i, 4) * 46) * live + (odd ? cr * 44 : 0);
                return <line key={i} x1={x} x2={x} y1={404 - h / 2} y2={404 + h / 2} stroke={odd ? "#FFD0C0" : c.cream} strokeWidth={6.5} strokeLinecap="round" />;
              })}
              <text x={1766} y={472} textAnchor="end" fontFamily={fonts.display} fontWeight={700} fontSize={25} fill={INK}>{sent > 0 ? "SENT" : "RECORDING"}</text>
            </g>
            <text x={CX} y={580} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={84} fill={sec > 300 ? "#FF8A6E" : c.cream} opacity={rec} style={{ fontVariantNumeric: "tabular-nums" }}>{`${mm}:${ss}`}</text>
            {chip("resign", 1180, 654, "I RESIGN", -4)}
            {chip("biscuit", 1560, 646, "THE BISCUIT BUDGET", 3)}
          </Panel>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 2. THE TEEN BRAIN
 * Beats: plan (the front lights up: the part that plans ahead), twenties (finished about then), build (tape and
 * scaffolding go up: under construction)
 */
export const TeenBrainDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const plan = out(k.p("plan", 0.5));
  const tw = out(k.p("twenties", 0.4));
  const build = k.p("build", 0.9);
  const bx = 1450;
  const by = 418;
  const s = 0.68;
  const lane = (x1: number, y1: number, x2: number, y2: number, p: number, key: number) => {
    const L = Math.hypot(x2 - x1, y2 - y1) * p;
    const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    return p > 0 ? (
      <g key={key} transform={`translate(${x1} ${y1}) rotate(${a})`}>
        <clipPath id={`tape${key}`}><rect x={0} y={-17} width={L} height={34} /></clipPath>
        <g clipPath={`url(#tape${key})`}>
          <rect x={0} y={-17} width={600} height={34} fill={GOLD} />
          {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${i * 40} 17 l 20 0 l 20 -34 l -20 0 Z`} fill={INK} />)}
        </g>
      </g>
    ) : null;
  };
  const label = out(clamp(build * 3 - 1.4));
  return (
    <AbsoluteFill style={{ opacity: fadeOf(lt, life) }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Panel o={1} title="THE PART THAT PLANS AHEAD" source="NIMH: the prefrontal cortex is one of the last parts to mature">
          <Brain x={bx} y={by} s={s} t={t} />
          {/* the front of the brain, behind the forehead (it faces left) */}
          <g transform={`translate(${bx} ${by}) scale(${s})`}>
            <path d="M -296 30 C -318 -70 -262 -178 -150 -214 C -140 -150 -158 -60 -128 40 C -134 76 -150 102 -176 112 C -240 92 -288 70 -296 30 Z" fill={build > 0 ? "#E0705C" : c.mint} opacity={plan * (0.5 + 0.12 * Math.sin(t * 4))} />
          </g>
          {build > 0 ? (
            <g>
              {[0, 1, 2, 3].map((i) => {
                const p = clamp(build * 2.2 - i * 0.3);
                return p > 0 ? <line key={i} x1={1216 + i * 40} x2={1216 + i * 40} y1={598} y2={mix(598, 254, p)} stroke="#B9C0C6" strokeWidth={7} strokeLinecap="round" /> : null;
              })}
              {[0, 1, 2].map((i) => {
                const p = clamp(build * 2.2 - 0.5 - i * 0.2);
                return p > 0 ? <line key={i} x1={1200} x2={mix(1200, 1352, p)} y1={318 + i * 92} y2={318 + i * 92} stroke="#8F969C" strokeWidth={9} strokeLinecap="round" /> : null;
              })}
              {lane(1176, 500, 1400, 292, clamp(build * 2 - 0.7), 1)}
              {lane(1176, 330, 1404, 530, clamp(build * 2 - 1), 2)}
            </g>
          ) : null}
          <Txt x={CX} y={650} text="FINISHED: MID-TO-LATE TWENTIES" size={31} color={c.cream} ls={1.5} o={tw * (1 - clamp(build * 3))} />
          <g opacity={label} transform={`translate(${CX} 650) scale(${mix(1.3, 1, label)})`}>
            <Txt x={0} y={0} text="YOURS: UNDER CONSTRUCTION" size={34} color={GOLD} ls={1.5} />
          </g>
        </Panel>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 3. THE JOINED MICE (parabiosis)
 * Beats: join (the two slide together and share blood), heal (the old one's muscles heal), older (the young one
 * measures older), split (separated), recover (the young one recovers)
 */
const MicePair: React.FC<{ k: ReturnType<typeof ctx>; t: number; x: number; y: number; s?: number }> = ({ k, t, x, y, s = 1 }) => {
  const join = inOut(k.p("join", 0.7));
  const split = inOut(k.p("split", 0.7));
  const heal = out(k.p("heal", 0.6));
  const older = inOut(k.p("older", 0.9));
  const rec = inOut(k.p("recover", 0.9));
  const gap = mix(mix(138, 112, join), 138, split);
  const link = join * (1 - split);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the shared blood, a loop running through both */}
      {link > 0.02 ? (
        <g opacity={link}>
          <ellipse cx={0} cy={44} rx={gap * 1.05} ry={24} fill="none" stroke="#C0392B" strokeWidth={9} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + t * 1.8;
            return <circle key={i} cx={Math.cos(a) * gap * 1.05} cy={44 + Math.sin(a) * 24} r={6} fill="#FF9A86" />;
          })}
        </g>
      ) : null}
      <Mouse x={-gap} y={0} s={1.12} old={mix(1, 0.55, heal * (1 - split * 0.4))} t={t} />
      <Mouse x={gap} y={6} s={0.86} flip old={older * 0.75 * (1 - rec)} t={t + 2} />
      <Txt x={-gap - 10} y={112} text="OLD" size={30} color={c.creamDim} />
      <Txt x={gap + 10} y={112} text="YOUNG" size={30} color={c.creamDim} />
      <Txt x={-gap - 20} y={-112} text="HEALS LIKE YOUNG" size={23} color={c.mint} ls={0.5} o={heal * (1 - split)} />
      <Txt x={gap + 30} y={-84} text="MEASURES OLDER" size={23} color={WARM} ls={0.5} o={older * (1 - split)} />
      <Txt x={gap + 10} y={-84} text="RECOVERS" size={30} color={c.mint} o={rec} />
    </g>
  );
};
export const MiceDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const split = k.p("split", 0.4);
  return (
    <AbsoluteFill style={{ opacity: fadeOf(lt, life) }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Panel o={1} title={split > 0.5 ? "SEPARATED" : "ONE SHARED BLOODSTREAM"} tone={split > 0.5 ? c.mint : WARM} source="Parabiosis, in mice · Conboy 2005 · Poganik 2023">
          <MicePair k={k} t={t} x={CX} y={446} s={1.14} />
        </Panel>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 4. CHILDHOOD AMNESIA
 * Beats: lose (the first snapshots start to fade), grow (new cells branch over them), seven (YOUR BRAIN: 7),
 * theo (the first friend's snapshot goes)
 */
export const AmnesiaDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const grow = k.p("grow", 2.2);
  const seven = out(k.p("seven", 0.35));
  const snaps: [string, number, number][] = [["FIRST STEPS", 1150, k.p("lose", 1.4)], ["BEST TOY", 1335, k.p("lose", 1.4, 0.6)], ["FIRST FRIEND", 1520, k.p("theo", 1.1)], ["YESTERDAY", 1705, 0]];
  return (
    <AbsoluteFill style={{ opacity: fadeOf(lt, life) }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Panel o={1} title="YOUR FIRST MEMORIES" tone={c.cream} source="Bauer & Larkina 2014 · new cells: in young mice, Akers 2014">
          {snaps.map(([label, x, gone], i) => (
            <g key={label} opacity={1 - gone * 0.84} transform={`translate(${x} ${372 + Math.sin(t * 0.9 + i * 1.7) * 5}) rotate(${[-4, 3, -2, 4][i]})`}>
              <rect x={-84} y={-112} width={168} height={216} rx={6} fill="#FBF6E8" stroke={INK} strokeWidth={4} />
              <clipPath id={`snap${i}`}><rect x={-72} y={-100} width={144} height={150} /></clipPath>
              <g clipPath={`url(#snap${i})`}>
                <rect x={-72} y={-100} width={144} height={150} fill={mixHex(["#E9C46A", "#8FB9A8", "#A9D6E6", "#F2D9C8"][i], "#E6E0D0", gone)} />
                {i === 0 ? <Person x={0} y={44} s={0.54} age={6} t={t} yaw={200} /> : null}
                {i === 1 ? (
                  <g transform="translate(0 4)">
                    <rect x={-46} y={-30} width={92} height={44} rx={8} fill="#C0442E" stroke={INK} strokeWidth={5} />
                    <rect x={-24} y={-52} width={44} height={26} rx={6} fill="#E0705C" stroke={INK} strokeWidth={5} />
                    <circle cx={-24} cy={20} r={14} fill={INK} /><circle cx={24} cy={20} r={14} fill={INK} />
                  </g>
                ) : null}
                {i === 2 ? <Person x={0} y={50} s={0.56} look={gone > 0.55 ? "paperBoy" : "theoBoy"} age={6} t={t} yaw={170} /> : null}
                {i === 3 ? (
                  // a plate of toast from above, cut corner to corner
                  <g strokeLinejoin="round">
                    <circle cx={0} cy={-24} r={58} fill="#FBF8F0" stroke={INK} strokeWidth={5} /><circle cx={0} cy={-24} r={42} fill="none" stroke="#DCD5C4" strokeWidth={3} />
                    <g stroke="#9C6630" strokeWidth={5} fill="#E5B26C" transform="translate(0 -24) rotate(12)">
                      <path d="M -31 -27 H 27 L -31 31 Z" /><path d="M 31 -21 V 31 H -21 Z" />
                    </g>
                  </g>
                ) : null}
              </g>
              <text x={0} y={84} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={20} fill="#3A3A40">{label}</text>
            </g>
          ))}
          {/* new cells branching up across the oldest ones */}
          {grow > 0 ? Array.from({ length: 11 }, (_, i) => {
            const x0 = 1064 + i * 52;
            const p = clamp(grow * 1.7 - rnd(i, 2) * 0.7);
            if (p <= 0) return null;
            const h = 190 + rnd(i, 5) * 80;
            const y0 = 570;
            const b = Math.max(0, p - 0.5) * 2;
            return (
              <g key={i} fill="none" stroke={c.mint} strokeLinecap="round" opacity={0.9}>
                <path d={`M ${x0} ${y0} q ${18 * Math.sin(i * 2)} ${-h * 0.5 * p} ${8 * Math.cos(i)} ${-h * p}`} strokeWidth={5} />
                {b > 0 ? <path d={`M ${x0 + 6 * Math.sin(i * 2)} ${y0 - h * 0.45} q 16 -14 ${30 * b} -34 M ${x0 + 8 * Math.sin(i * 2)} ${y0 - h * 0.6} q -16 -10 ${-28 * b} -36`} strokeWidth={3.6} /> : null}
                <circle cx={x0 + 8 * Math.cos(i)} cy={y0 - h * p} r={8 * p} fill={c.mint} stroke={INK} strokeWidth={2.5} />
              </g>
            );
          }) : null}
          <Txt x={CX} y={634} text="NEW CELLS, OVER OLD MEMORIES" size={30} color={c.mint} ls={1.5} o={out(k.p("grow", 0.4)) * (1 - seven)} />
          <g opacity={seven} transform={`translate(${CX} 638) scale(${mix(1.4, 1, seven)})`}><Txt x={0} y={0} text="YOUR BRAIN: 7" size={44} color={WARM} /></g>
        </Panel>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 5. VANCE'S MISSED CALLS
 * Beats: calls (nine missed calls), teen (her message), note (the doctor's sick notes)
 */
export const MissedCallsDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const n = Math.round(mix(0, 9, out(k.p("calls", 0.9))));
  const row = (key: string, y: number, h: number, tone: string, node: React.ReactNode) => {
    const p = out(k.p(key, 0.35));
    return (
      <g opacity={p} transform={`translate(0 ${(1 - p) * 26})`}>
        <rect x={1050} y={y} width={740} height={h} rx={20} fill={c.indigo800} stroke={tone} strokeWidth={3} />
        {node}
      </g>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: fadeOf(lt, life) }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Panel o={1} title="VANCE">
          {row("calls", 244, 104, "#FF8A6E", (
            <g>
              <path d="M 1086 272 q -8 8 4 24 q 16 18 26 10 l 8 -8 l -12 -10 l -8 6 q -8 -4 -10 -14 l 8 -6 l -8 -12 Z" fill="#FF8A6E" stroke={INK} strokeWidth={3} transform={`rotate(${Math.sin(t * 22) * 7 * (1 - k.p("calls", 0.6, 1))} 1104 292)`} />
              <Txt x={1150} y={311} text={`${n} MISSED CALLS`} size={40} color={c.cream} anchor="start" ls={1.5} />
            </g>
          ))}
          {row("teen", 372, 134, c.mint, (
            <g>
              <Body x={1080} y={426} text="A teenager has your phone." size={34} anchor="start" />
              <Body x={1080} y={474} text="They tried to resign. Ignored." size={34} anchor="start" />
            </g>
          ))}
          {row("note", 530, 134, GOLD, (
            <g>
              <Txt x={1080} y={588} text="SICK NOTE: 7 WEEKS" size={34} color={GOLD} anchor="start" ls={1.5} />
              <Body x={1080} y={634} text="Signed by the doctor" size={28} color={c.creamDim} anchor="start" />
            </g>
          ))}
        </Panel>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ full-frame background for the outro */
const Ground: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="ageBg" cx="50%" cy="38%" r="80%">
        <stop offset="0%" stopColor="#24345C" />
        <stop offset="100%" stopColor={c.midnight} />
      </radialGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#ageBg)" />
    {[300, 520, 760, 1020].map((r) => <circle key={r} cx={960} cy={420} r={r} fill="none" stroke={c.mint} strokeWidth={2.5} opacity={0.09} />)}
  </g>
);

/* ------------------------------------------------------------ 6. RIPPLE REPORT (the mice and the first patient)
 * Beats: join, older, split, recover (the mice); eye, date, young, safety; ours
 */
export const ReportAgeDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const ours = out(k.p("ours", 0.35));
  const eyeP = out(k.p("eye", 0.45));
  const safe = out(k.p("safety", 0.35));
  const date = out(k.p("date", 0.35));
  const young = inOut(k.p("young", 0.9));
  const mouseP = out(k.p("join", 0.45, -0.3));
  const head = out(clamp((lt - k.B("join") + 0.9) / 0.6));
  const card = (x: number, tone: string, o: number, node: React.ReactNode) => (
    <g opacity={o} transform={`translate(0 ${(1 - o) * 40})`}>
      <rect x={x} y={250} width={820} height={560} rx={28} fill={c.midnight} opacity={0.92} stroke={tone} strokeWidth={4} />
      {node}
    </g>
  );
  const ex = 1370;
  const ey = 440;
  const blink = Math.abs(((t * 0.35) % 1) - 0.5) < 0.02 ? 0.15 : 1;
  return (
    <AbsoluteFill style={{ opacity: fadeOf(lt, life) }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Ground />
        <g transform={`translate(960 ${mix(500, 150, head)}) scale(${mix(1.5, 1, head)})`}>
          <Txt x={0} y={0} text="RIPPLE REPORT" size={68} color={c.cream} />
          <Txt x={0} y={52} text="THE PART THAT'S REAL" size={28} color={c.mint} />
        </g>
        <g opacity={1 - ours * 0.75}>
          {card(110, WARM, mouseP, (
            <g>
              <MicePair k={k} t={t} x={520} y={476} s={1.16} />
              <Txt x={520} y={682} text="JOINED: MEASURES OLDER" size={32} color={k.p("split", 0.1) > 0 ? c.creamDim : WARM} ls={1.5} o={k.p("older", 0.3)} />
              <Txt x={520} y={730} text="SEPARATED: RECOVERS" size={32} color={c.mint} ls={1.5} o={k.p("recover", 0.3)} />
              <Body x={520} y={784} text="In mice · Poganik et al. 2023, Cell Metabolism" size={22} color={c.creamDim} />
            </g>
          ))}
          {card(990, c.mint, eyeP, (
            <g>
              {/* an eye, the old cells under it turning fresh */}
              <g transform={`translate(${ex} ${ey}) scale(1 ${blink})`}>
                <path d="M -170 0 Q 0 -140 170 0 Q 0 140 -170 0 Z" fill="#FFFDF6" stroke={INK} strokeWidth={6} />
                <circle r={62} fill="#3F9C8C" stroke={INK} strokeWidth={5} />
                {Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * 34} y1={Math.sin(a) * 34} x2={Math.cos(a) * 56} y2={Math.sin(a) * 56} stroke="#2C7266" strokeWidth={4} />; })}
                <circle r={28} fill={INK} />
                <circle cx={-16} cy={-18} r={10} fill="#FFFFFF" />
              </g>
              {Array.from({ length: 9 }, (_, i) => (
                <circle key={i} cx={ex - 180 + i * 50} cy={602} r={18 + Math.sin(t * 3 + i) * 1.5} fill={mixHex("#8C8A84", "#3DDBB0", clamp(young * 2 - i * 0.1))} stroke={INK} strokeWidth={4} opacity={k.p("date", 0.4, 0.3)} />
              ))}
              <g opacity={date} transform={`translate(1692 366) rotate(6) scale(${mix(1.4, 1, date)})`}>
                <rect x={-72} y={-70} width={144} height={140} rx={12} fill="#FBF6E8" stroke={INK} strokeWidth={4} />
                <path d="M -72 -30 V -58 Q -72 -70 -60 -70 H 60 Q 72 -70 72 -58 V -30 Z" fill="#C0442E" />
                <text x={0} y={-40} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={26} fill="#FFF6E0">2026</text>
                <text x={0} y={34} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={48} fill="#2B2B2B">JUNE</text>
              </g>
              <Txt x={1400} y={682} text="FIRST PATIENT TREATED" size={32} color={c.mint} ls={1.5} o={eyeP} />
              <Txt x={1400} y={730} text="AN EARLY SAFETY TEST" size={32} color={GOLD} ls={1.5} o={safe} />
              <Body x={1400} y={784} text="ER-100, Phase 1, optic nerve damage · Life Biosciences" size={22} color={c.creamDim} />
            </g>
          ))}
        </g>
        <g opacity={clamp(ours * 1.5)} transform={`translate(960 530) rotate(-5) scale(${mix(1.6, 1, ours)})`}>
          <rect x={-470} y={-110} width={940} height={210} rx={20} fill={c.midnight} stroke={GOLD} strokeWidth={8} />
          <Txt x={0} y={-18} text="OURS:" size={54} color={GOLD} />
          <Txt x={0} y={58} text="THE THIRTY-NIGHT COUNTDOWN" size={46} color={c.cream} ls={1.5} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 7. THE VOTE
 * Beats: a, b, c, vote
 */
export const AgeVoteDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const card = (key: string, x: number, letter: string, title: string, sub: string, art: React.ReactNode, tone: string) => {
    const p = out(k.p(key, 0.4));
    const pulse = k.p("vote", 0.3) > 0 ? 1 + 0.02 * Math.sin(t * 5 + x) : 1;
    return (
      <g opacity={p} transform={`translate(${x} ${mix(580, 520, p)}) scale(${pulse})`}>
        <rect x={-250} y={-300} width={500} height={590} rx={26} fill={c.midnight} stroke={tone} strokeWidth={5} />
        <rect x={-222} y={-272} width={444} height={384} rx={16} fill="#EBD9B4" />
        <rect x={-222} y={52} width={444} height={60} fill="#A9774C" />
        {art}
        <circle cx={-204} cy={-254} r={44} fill={tone} stroke={INK} strokeWidth={5} />
        <text x={-204} y={-238} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={46} fill={INK}>{letter}</text>
        <Txt x={0} y={180} text={title} size={46} color={tone} />
        <Body x={0} y={236} text={sub} size={30} />
      </g>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: fadeOf(lt, life) }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <Ground />
        <Txt x={960} y={140} text="STOP YOUR CLOCK AT ANY AGE" size={58} color={c.cream} />
        {card("a", 390, "A", "EIGHT", "No bills", <Person x={0} y={92} s={1.0} age={8} t={t} yaw={165} expr="happy" />, GOLD)}
        {card("b", 960, "B", "TWENTY-TWO", "Perfect knees", <Person x={0} y={92} s={0.96} age={22} t={t} yaw={195} expr="smug" />, c.mint)}
        {card("c", 1530, "C", "RIGHT NOW", "Exactly your age", (
          <g>
            {/* a mirror, and you in it */}
            <ellipse cx={0} cy={-84} rx={122} ry={166} fill="#8A5E38" stroke={INK} strokeWidth={5} />
            <ellipse cx={0} cy={-84} rx={104} ry={148} fill="#CFE3EA" />
            <circle cx={0} cy={-114} r={48} fill="#7C97A3" />
            <path d="M -78 20 Q -70 -50 0 -54 Q 70 -50 78 20 Q 0 86 -78 20 Z" fill="#7C97A3" />
            <path d="M -70 -150 L -20 -210 M -78 -90 L 30 -214" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
            <text x={0} y={-95} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={56} fill="#FFFFFF">?</text>
          </g>
        ), WARM)}
        <Txt x={960} y={876} text="A, B OR C? TELL US BELOW" size={36} color={GOLD} o={out(k.p("vote", 0.4))} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 8. THE END CARD, over the night window
 * Beats: next (the tease), sub. The middle of the frame stays free for YouTube's end screen.
 */
export const AgeEndDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const next = out(k.p("next", 0.5));
  const sub = out(k.p("sub", 0.5));
  return (
    <AbsoluteFill style={{ opacity: clamp(Math.min(lt / 0.4, (life - lt) / 0.5)) }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <g opacity={next} transform={`translate(0 ${(1 - next) * -20})`}>
          <Txt x={960} y={112} text="NEXT: THE CITY WHERE GRAVITY DIED" size={46} color={GOLD} />
        </g>
        <g opacity={sub} transform={`translate(1610 800) scale(${1 + 0.02 * Math.sin(t * 4)})`}>
          <rect x={-190} y={-48} width={380} height={96} rx={48} fill={c.mint} stroke={INK} strokeWidth={6} />
          <rect x={-168} y={-39} width={336} height={26} rx={13} fill="#FFFFFF" opacity={0.22} />
          <text x={3} y={16} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={44} fill={INK} letterSpacing={5}>SUBSCRIBE</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 9. THE NOTE ON THE SCARF
 * Full frame, a close-up: the paper Pip wrote at seven, unfolded, the safety pin still in it, on the mint scarf.
 * Beats: dont ("DON'T GO HOME." is read), theo ("THEO NEEDS HIS YEARS." is read). The line being read is dark, the
 * rest is lighter pencil.
 */
const KidWords: React.FC<{ text: string; x: number; y: number; size: number; seed: number; o: number }> = ({ text, x, y, size, seed, o }) => {
  const step = size * 0.74;
  return (
    <g opacity={o} fill="#3A3A40" fontFamily={fonts.body} fontWeight={600} fontSize={size}>
      {text.split("").map((ch, i) => (
        <text key={i} textAnchor="middle" transform={`translate(${x + i * step + (rnd(i, seed) - 0.5) * 7} ${y + (rnd(i, seed + 1) - 0.5) * 20}) rotate(${(rnd(i, seed + 2) - 0.5) * 17}) scale(${0.92 + rnd(i, seed + 3) * 0.2})`}>{ch}</text>
      ))}
    </g>
  );
};
export const ScarfNoteDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const a = k.p("dont", 0.3);
  const b = k.p("theo", 0.3);
  const s = 1 + clamp(lt / 8) * 0.05;
  return (
    <AbsoluteFill style={{ opacity: clamp(Math.min(1, (life - lt) / 0.12)) }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <rect width={1920} height={1080} fill="#EFE7D4" />
        {/* the quilt, out of focus, then the scarf's knitted folds behind the paper */}
        {Array.from({ length: 28 }, (_, i) => <rect key={i} x={(i % 7) * 280 - 20} y={Math.floor(i / 7) * 280 - 20} width={280} height={280} fill={["#D98C6A", "#F1E4C6", "#6FA9A4", "#E9C46A", "#8FB39A"][((i % 7) * 2 + Math.floor(i / 7) * 3) % 5]} opacity={0.5} />)}
        <g transform={`rotate(-6 960 540)`}>
          <rect x={-200} y={250} width={2400} height={560} fill={c.mint} />
          {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M ${-200 + i * 40} 250 q 14 140 0 280 t 0 280`} fill="none" stroke={c.mintDeep} strokeWidth={5} opacity={0.35} />)}
        </g>
        <g transform={`translate(960 560) rotate(${2 + Math.sin(t * 0.6) * 0.5}) scale(${s})`}>
          <rect x={-560} y={-330} width={1120} height={680} fill="#1B1B2A" opacity={0.2} transform="translate(14 20)" />
          <path d="M -560 -330 L 552 -338 L 562 346 L -552 352 Z" fill="#FFFBEF" />
          <path d="M -560 -330 L 552 -338 L 554 4 L -556 10 Z" fill="#F6EFDC" opacity={0.6} />
          {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-540} x2={542} y1={-210 + i * 100} y2={-213 + i * 100} stroke="#B9CBD6" strokeWidth={3} />)}
          <line x1={-556} x2={556} y1={10} y2={4} stroke="#DCD2BA" strokeWidth={5} />
          <KidWords text="DON'T GO HOME." x={-470} y={-76} size={98} seed={3} o={0.5 + 0.5 * a} />
          <KidWords text="THEO NEEDS" x={-330} y={124} size={98} seed={9} o={0.5 + 0.5 * b} />
          <KidWords text="HIS YEARS." x={-330} y={272} size={98} seed={15} o={0.5 + 0.5 * b} />
          {/* the safety pin through the top edge */}
          <g fill="none" stroke="#8C9299" strokeWidth={11} strokeLinecap="round">
            <path d="M -70 -318 H 78 A 20 20 0 0 1 78 -280 H -58" /><path d="M -70 -318 A 19 19 0 0 0 -62 -280" strokeWidth={22} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ THE STING, since EP05: Ripple & Rift
 * Half ripples (smooth mint circles), half rift (faceted gold rings), as the channel reveal left it. 2.4 s. */
export const DuoSting: React.FC<{ lt: number }> = ({ lt }) => {
  if (lt < 0 || lt > 2.4) return null;
  const AX = 960, CY = 400, R = 190;
  const o = clamp((2.4 - lt) / 0.3);
  const word = out(clamp((lt - 0.65) / 0.5));
  const ring = (i: number) => out(clamp((lt - i * 0.14) / 0.6));
  const gon = (r: number) => Array.from({ length: 12 }, (_, i) => { const a = -Math.PI / 2 + (i / 12) * Math.PI * 2; return `${AX + Math.cos(a) * r},${CY + Math.sin(a) * r}`; }).join(" ");
  const meet = (1 - out(clamp(lt / 0.55))) * 320;
  return (
    <AbsoluteFill style={{ opacity: o, background: c.midnight }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <clipPath id="duoL"><rect x={0} y={0} width={AX} height={1080} /></clipPath>
          <clipPath id="duoR"><rect x={AX} y={0} width={AX} height={1080} /></clipPath>
        </defs>
        <g transform={`translate(${-meet} 0)`}>
          <g clipPath="url(#duoL)">
            <circle cx={AX} cy={CY} r={R} fill={c.indigo800} stroke={c.mint} strokeWidth={12} />
            {[0.32, 0.58, 0.84].map((f, i) => <circle key={f} cx={AX} cy={CY} r={R * f * ring(i)} fill="none" stroke={c.mint} strokeWidth={7} opacity={0.75} />)}
          </g>
        </g>
        <g transform={`translate(${meet} 0)`}>
          <g clipPath="url(#duoR)">
            <circle cx={AX} cy={CY} r={R} fill={rift.riftVoidDeep} stroke={rift.solarGold} strokeWidth={12} />
            {[0.32, 0.58, 0.84].map((f, i) => <polygon key={f} points={gon(R * f * ring(i))} fill="none" stroke={i ? rift.solarGold : rift.arcaneVioletLight} strokeWidth={7} strokeLinejoin="round" opacity={0.9} />)}
          </g>
        </g>
        <text x={AX} y={742} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={96} letterSpacing={2 + (1 - word) * 20} opacity={word} fill={c.cream}>
          Ripple <tspan fill={c.mint}>&amp;</tspan> Rift
        </text>
      </svg>
    </AbsoluteFill>
  );
};
