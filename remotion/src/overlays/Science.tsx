import React from "react";
import { Easing } from "remotion";
import { useUid } from "../world/uid";
import { fonts } from "../brand/fonts";
import { palette as c, wardrobe as w } from "../brand/tokens";
import { StickFigure } from "../character/StickFigure";
import { POSES } from "../character/rig";
import type { OverlayTime } from "./Overlays";

/**
 * SCIENCE DIAGRAMS — full-frame explainers drawn over the void set (EP03 Part 4).
 * Each takes `beats`: named times in seconds since the overlay started, resolved from word
 * anchors in the episode file, so every step lands on its spoken word.
 *   sleepBrain: the city turns angry → the brain cracks → tiredness vs the job → cells, waste and
 *               the washing fluid (+ the mice, 60% wider) → filing memories → the alarm (+60%) →
 *               Theo and you → the library with no librarian.
 *   adenosine:  the level rising in a brain silhouette → caffeine blocking the receptors →
 *               the feeling switched off, the chemical still rising → five days, still climbing.
 */

export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.45, 0, 0.25, 1);
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const rnd = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;

export const GOLD = "#F2C14E"; // alarm / warning
export const AMBER = "#E8A33D"; // adenosine
export const FLUID = "#6EC3EE"; // cerebrospinal fluid
const WASTE = "#9C8456";
const BRAIN = "#E4C9BC";
const BRAIN_SHADE = "#CDA898";
const BRAIN_FOLD = "#B08A7B";
const CELL = "#EAD7CB";
const CELL_EDGE = "#B9988A";
const COFFEE = "#7A4E33";
export const INK = c.ink;

export type Beats = Record<string, number>;
export type Ctx = { lt: number; t: number; B: (k: string) => number; p: (k: string, d?: number, from?: number) => number };
export const ctx = (lt: number, t: number, beats: Beats): Ctx => {
  const B = (k: string) => beats[k] ?? 1e6;
  return { lt, t, B, p: (k, d = 0.5, from = 0) => clamp((lt - B(k) - from) / d) };
};
/** opacity of a phase shown from a to b, fading over f at both ends */
export const win = (lt: number, a: number, b: number, f = 0.45) => clamp(Math.min((lt - a) / f, (b - lt) / f));
/** decaying shake offset after time `at` */
export const shake = (lt: number, at: number, amp: number, dur = 0.5) => {
  const k = lt - at;
  if (k < 0 || k > dur) return 0;
  return amp * (1 - k / dur) * Math.sin(k * 75);
};

/* ------------------------------------------------------------ PIECES */

export const Txt: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; o?: number; anchor?: "start" | "middle" | "end"; ls?: number; weight?: number }> = ({
  x,
  y,
  text,
  size = 34,
  color = c.cream,
  o = 1,
  anchor = "middle",
  ls = 3,
  weight = 700,
}) => (
  <text
    x={x}
    y={y}
    fill={color}
    fontSize={size}
    textAnchor={anchor}
    fontFamily={fonts.display}
    fontWeight={weight}
    letterSpacing={ls}
    opacity={o}
    stroke={INK}
    strokeWidth={size * 0.2}
    strokeLinejoin="round"
    style={{ paintOrder: "stroke" }}
  >
    {text}
  </text>
);

export const Fig: React.FC<{ x: number; y: number; s: number; flip?: boolean; pose: keyof typeof POSES; expr: string; look: string; t: number; seed?: number; o?: number }> = ({
  x,
  y,
  s,
  flip = false,
  pose,
  expr,
  look,
  t,
  seed = 1,
  o = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={o}>
    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
    <StickFigure pose={POSES[pose]} expression={expr as any} look={look as any} t={t} seed={seed} />
  </g>
);

export const Anger: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke={GOLD} strokeWidth={7} fill="none" strokeLinecap="round">
    {[0, 90, 180, 270].map((r) => (
      <path key={r} d="M 7 -20 Q 7 -7 20 -7" transform={`rotate(${r})`} />
    ))}
  </g>
);

export const Bell: React.FC<{ x: number; y: number; s?: number; col?: string; rot?: number; o?: number }> = ({ x, y, s = 1, col = GOLD, rot = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={-52} r={8} fill={col} stroke={INK} strokeWidth={4} />
    <path d="M -36 22 C -36 -30 -22 -48 0 -48 C 22 -48 36 -30 36 22 L 46 32 L -46 32 Z" fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={42} r={10} fill={col} stroke={INK} strokeWidth={4} />
  </g>
);

export const Moon: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M 18 -44 A 46 46 0 1 0 40 30 A 38 38 0 1 1 18 -44 Z" fill={c.creamGlow} stroke={INK} strokeWidth={4} />
  </g>
);

/* the brain, side view, front to the left. Local box: x -310..310, y -250..270 */
const CEREBRUM =
  "M -296 30 C -318 -70 -262 -178 -150 -214 C -60 -244 70 -246 170 -206 C 262 -168 318 -86 306 6 C 300 66 262 112 206 120 C 160 126 130 112 104 118 C 70 150 -10 158 -80 140 C -170 124 -282 104 -296 30 Z";
const GYRI = Array.from({ length: 40 }, (_, i) => {
  const a = rnd(i, 1) * Math.PI * 2;
  const r = Math.sqrt(rnd(i, 2));
  const x = 5 + Math.cos(a) * r * 285;
  const y = -50 + Math.sin(a) * r * 180;
  const ang = rnd(i, 3) * Math.PI;
  const L = 34 + rnd(i, 4) * 34;
  const dx = Math.cos(ang) * L;
  const dy = Math.sin(ang) * L;
  const nx = -dy * 0.9;
  const ny = dx * 0.9;
  return `M ${x - dx} ${y - dy} C ${x - dx * 0.2 + nx} ${y - dy * 0.2 + ny} ${x + dx * 0.2 - nx} ${y + dy * 0.2 - ny} ${x + dx} ${y + dy}`;
});
const CRACKS = [
  "M 30 -240 L 10 -170 L 46 -120 L 12 -60 L 40 -10 L 6 50",
  "M 10 -170 L -60 -140 L -90 -90 L -150 -76",
  "M 46 -120 L 120 -110 L 160 -60 L 230 -50",
];

type BrainProps = {
  x: number;
  y: number;
  s?: number;
  o?: number;
  crack?: number;
  /** 0..1 fill of the adenosine level, bottom up */
  level?: number;
  /** wave phase for the level's surface */
  t?: number;
  hippo?: number;
  amyg?: { col: string; glow: number };
};
export const Brain: React.FC<BrainProps> = ({ x, y, s = 1, o = 1, crack = 0, level, t = 0, hippo = 0, amyg }) => {
  const u = useUid();
  const top = 158 - (level ?? 0) * 404;
  const wave = Array.from({ length: 33 }, (_, i) => {
    const px = -330 + i * 21;
    return `${i ? "L" : "M"} ${px} ${top + Math.sin(px / 40 + t * 3) * 6}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <defs>
        <clipPath id={`cer${u}`}>
          <path d={CEREBRUM} />
        </clipPath>
        <clipPath id={`cbl${u}`}>
          <ellipse cx={196} cy={150} rx={98} ry={56} />
        </clipPath>
      </defs>
      {/* stem + cerebellum */}
      <path d="M 70 110 C 82 170 92 220 96 268 L 150 268 C 144 220 138 170 142 120 Z" fill={BRAIN_SHADE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={196} cy={150} rx={98} ry={56} fill={BRAIN_SHADE} stroke={INK} strokeWidth={6} />
      <g clipPath={`url(#cbl${u})`} stroke={BRAIN_FOLD} strokeWidth={5} fill="none">
        {[-30, -10, 10, 30].map((d) => (
          <path key={d} d={`M 90 ${150 + d} Q 196 ${150 + d - 24} 300 ${150 + d}`} />
        ))}
      </g>
      {/* cerebrum */}
      <path d={CEREBRUM} fill={BRAIN} />
      {level !== undefined ? (
        <g clipPath={`url(#cer${u})`}>
          <path d={`${wave} L 330 300 L -330 300 Z`} fill={AMBER} opacity={0.82} />
        </g>
      ) : null}
      <g clipPath={`url(#cer${u})`} fill="none" strokeLinecap="round">
        <ellipse cx={-90} cy={-120} rx={200} ry={110} fill="#FFFFFF" opacity={0.12} />
        {GYRI.map((d, i) => (
          <path key={i} d={d} stroke={BRAIN_FOLD} strokeWidth={6} opacity={level !== undefined ? 0.5 : 0.85} />
        ))}
        <path d="M 40 -244 C 18 -170 62 -110 30 -30" stroke={BRAIN_FOLD} strokeWidth={8} />
        <path d="M -170 46 C -80 10 40 24 120 -14" stroke={BRAIN_FOLD} strokeWidth={8} />
      </g>
      <path d={CEREBRUM} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* memory (hippocampus) */}
      {hippo > 0 ? (
        <g opacity={hippo}>
          <path d="M -20 92 C 10 58 70 60 96 96" fill="none" stroke={c.creamGlow} strokeWidth={34} strokeLinecap="round" opacity={0.35} />
          <path d="M -20 92 C 10 58 70 60 96 96" fill="none" stroke={c.creamGlow} strokeWidth={16} strokeLinecap="round" />
        </g>
      ) : null}
      {/* alarm (amygdala) */}
      {amyg ? (
        <g>
          <circle cx={-48} cy={92} r={30 + amyg.glow * 26} fill={amyg.col} opacity={0.18 + amyg.glow * 0.2} />
          <ellipse cx={-48} cy={92} rx={20} ry={15} fill={amyg.col} stroke={INK} strokeWidth={4} />
        </g>
      ) : null}
      {/* cracks */}
      {crack > 0 ? (
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          {CRACKS.map((d, i) => (
            <path key={i} d={d} stroke={INK} strokeWidth={9} pathLength={1} strokeDasharray={`${clamp(crack * 1.4 - i * 0.2)} 1`} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

/* ------------------------------------------------------- SLEEP BRAIN */

const ROW_LOOKS = ["neighbor", "office", "jogger", "dad", "grandpa", "crowd"];

const CityPhase: React.FC<{ k: Ctx; o: number }> = ({ k, o }) => {
  const { lt, t, B, p } = k;
  const rowO = win(lt, -1, B("shops") + 0.1, 0.35);
  const mad = p("angry", 0.25);
  const forget = p("forget", 0.4);
  const panels = [
    { key: "shops", label: "SHOPS", x: 400 },
    { key: "buses", label: "BUSES", x: 960 },
    { key: "speaking", label: "OLD FRIENDS", x: 1520 },
  ];
  return (
    <g opacity={o}>
      {rowO > 0 ? (
        <g opacity={rowO}>
          {ROW_LOOKS.map((look, i) => {
            const x = [420, 960, 1500][i >> 1] + (i % 2 ? 150 : -150); // three arguing pairs, a clear gap between each
            const flip = i % 2 === 1;
            const bob = Math.sin(t * 2.4 + i) * 6;
            return (
              <g key={look}>
                <Fig x={x} y={800} s={0.86} flip={flip} pose={mad > 0.5 ? "shout" : i % 3 === 0 ? "think" : i % 3 === 1 ? "shrug" : "stand"} expr={mad > 0.5 ? "angry" : "think"} look={look} t={t} seed={i + 3} />
                <Txt x={x} y={430 + bob} text="?" size={64} color={c.cream} o={forget * (1 - mad)} />
                <Anger x={x + (flip ? -46 : 46)} y={440} s={mad} o={mad} />
              </g>
            );
          })}
          <Txt x={960} y={230} text="DAY 5: THE WHOLE CITY" size={40} color={c.creamDim} o={p("forget", 0.4)} />
        </g>
      ) : null}
      {panels.map((pn, i) => {
        const pop = out(p(pn.key, 0.45, -0.1));
        if (pop <= 0) return null;
        const cx = pn.x;
        const friends = i === 2;
        return (
          <g key={pn.key} opacity={pop} transform={`translate(${cx} 480) scale(${0.86 + 0.14 * pop}) translate(${-cx} -480)`}>
            <rect x={cx - 250} y={250} width={500} height={460} rx={26} fill={c.indigo800} stroke={c.indigo400} strokeWidth={4} />
            {i === 0 ? (
              <g>
                <rect x={cx - 190} y={300} width={380} height={150} rx={10} fill={c.indigo700} />
                {[0, 1, 2, 3].map((j) => (
                  <rect key={j} x={cx - 170 + j * 90} y={320} width={70} height={110} rx={6} fill={[w.sage, w.sand, w.denim, w.teal][j]} opacity={0.7} />
                ))}
                <rect x={cx - 50} y={560} width={100} height={110} rx={6} fill={w.slate} stroke={INK} strokeWidth={4} />
              </g>
            ) : null}
            {i === 1 ? (
              <g>
                <rect x={cx - 230} y={300} width={460} height={210} rx={20} fill={w.teal} opacity={0.55} />
                {[0, 1, 2].map((j) => (
                  <rect key={j} x={cx - 205 + j * 140} y={320} width={120} height={100} rx={10} fill={c.indigo900} opacity={0.8} />
                ))}
                <rect x={cx - 6} y={300} width={12} height={370} fill={c.creamDim} />
              </g>
            ) : null}
            <Fig x={cx + (friends ? -70 : -120)} y={690} s={0.66} flip={friends} pose={friends ? "stand" : "shout"} expr={friends ? "cross" : "angry"} look={["office", "dad", "neighbor"][i]} t={t} seed={i * 2 + 11} />
            <Fig x={cx + (friends ? 70 : 120)} y={690} s={0.66} flip={!friends} pose={friends ? "stand" : "shout"} expr={friends ? "cross" : "angry"} look={["grandpa", "jogger", "crowd"][i]} t={t} seed={i * 2 + 12} />
            {friends ? (
              <path d={`M ${cx} 330 L ${cx - 14} 400 L ${cx + 12} 450 L ${cx - 10} 520 L ${cx + 8} 590 L ${cx} 670`} fill="none" stroke={GOLD} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={`${p(pn.key, 0.6, 0.2)} 1`} />
            ) : (
              <>
                <Anger x={cx - 170} y={420} s={pop} />
                <Anger x={cx + 170} y={420} s={pop} />
              </>
            )}
            <Txt x={cx} y={232} text={pn.label} size={38} color={friends ? GOLD : c.cream} />
          </g>
        );
      })}
    </g>
  );
};

const QuestionPhase: React.FC<{ k: Ctx; o: number }> = ({ k, o }) => {
  const { lt, B, p } = k;
  const move = inOut(p("l3", 0.9, -0.2));
  const sx = shake(lt, B("breaking"), 16, 0.6);
  const strike = out(p("tired", 0.4, 0.1));
  const job = out(p("job", 0.45));
  const jobs = ["CLEAN", "FILE", "CALM"];
  return (
    <g opacity={o}>
      <Brain x={mix(960, 600, move) + sx} y={480} s={mix(0.82 + 0.08 * out(p("q", 0.8)), 0.8, move)} crack={p("breaking", 0.35) * (1 - p("l3", 0.6))} />
      <g opacity={move}>
        <Txt x={1400} y={390} text="TIREDNESS" size={64} color={c.cream} o={p("tired", 0.3, -0.5)} />
        <rect x={1220} y={364} width={360 * strike} height={10} rx={5} fill={GOLD} />
        <Txt x={1400} y={440} text="SWITCHED OFF" size={28} color={GOLD} o={strike} />
        <Txt x={1400} y={600} text="THE JOB" size={64} color={c.mint} o={job} />
        {jobs.map((j, i) => (
          <Txt key={j} x={1260 + i * 140} y={660} text={j} size={28} color={c.creamDim} o={p("job", 0.3, 0.35 + i * 0.25)} />
        ))}
      </g>
    </g>
  );
};

const CELLS = (() => {
  const list: { x: number; y: number; r: number; i: number }[] = [];
  let i = 0;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 6; col++) {
      const x = -425 + col * 170 + (row % 2) * 85;
      const y = -340 + row * 170;
      if (Math.hypot(x, y) < 420) list.push({ x: x + (rnd(i, 7) - 0.5) * 20, y: y + (rnd(i, 8) - 0.5) * 20, r: 66 + rnd(i, 9) * 8, i: i++ });
    }
  }
  return list;
})();
const WASTE_DOTS = Array.from({ length: 60 }, (_, i) => {
  const a = CELLS[i % CELLS.length];
  const b = CELLS[(i * 7 + 3) % CELLS.length];
  const near = CELLS.filter((q) => q !== a).sort((m, n) => Math.hypot(m.x - a.x, m.y - a.y) - Math.hypot(n.x - a.x, n.y - a.y))[i % 3];
  const tgt = near ?? b;
  const f = 0.5 + (rnd(i, 11) - 0.5) * 0.2;
  return { x: mix(a.x, tgt.x, f) + (rnd(i, 12) - 0.5) * 24, y: mix(a.y, tgt.y, f) + (rnd(i, 13) - 0.5) * 24, r: 8 + rnd(i, 14) * 6, k: rnd(i, 15) };
});

const CellsPhase: React.FC<{ k: Ctx; o: number }> = ({ k, o }) => {
  const u = useUid();
  const { lt, t, B, p } = k;
  const R = 330;
  const mice = inOut(p("l6", 0.9, -0.3));
  const cx = mix(960, 640, mice);
  const cy = mix(490, 480, mice);
  const sc = mix(1, 0.82, mice);
  const open = inOut(p("open", 1.1, -0.3));
  const cellS = 1 - 0.22 * open;
  const wasteN = clamp((lt - B("cells") + 0.2) / (B("waste") - B("cells") + 0.8));
  const fluid = p("fluid", 0.5, -0.1);
  const wash = inOut(clamp((lt - B("washes")) / (B("away") - B("washes") + 0.5)));
  const sixty = out(p("sixty", 0.9));
  const wider = p("wider", 0.25);
  return (
    <g opacity={o}>
      <g transform={`translate(${cx} ${cy}) scale(${sc})`}>
        <defs>
          <clipPath id={`scope${u}`}>
            <circle cx={0} cy={0} r={R} />
          </clipPath>
        </defs>
        <circle cx={0} cy={0} r={R + 18} fill={c.indigo900} stroke={c.creamDim} strokeWidth={10} />
        <g clipPath={`url(#scope${u})`}>
          <rect x={-R} y={-R} width={R * 2} height={R * 2} fill="#1A2630" />
          {/* fluid in the gaps (drawn under the cells) */}
          {fluid > 0 ? (
            <g opacity={fluid}>
              <rect x={-R} y={-R} width={R * 2} height={R * 2} fill={FLUID} opacity={0.35} />
              {Array.from({ length: 9 }).map((_, i) => {
                const y = -R + i * 95;
                const sh = ((lt * 260 + i * 70) % 300) - 150;
                return <path key={i} d={`M ${-R - 300 + sh} ${y} q 75 -24 150 0 t 150 0 t 150 0 t 150 0 t 150 0 t 150 0 t 150 0`} fill="none" stroke="#BFE6FA" strokeWidth={8} strokeLinecap="round" opacity={0.6} />;
              })}
            </g>
          ) : null}
          {/* waste */}
          {WASTE_DOTS.map((d, i) => {
            if (d.k > wasteN) return null;
            const gone = clamp(wash * 1.3 - d.k * 0.3);
            return <circle key={i} cx={d.x + gone * (420 + d.k * 200)} cy={d.y + Math.sin(i + lt * 3) * 3 * gone} r={d.r} fill={WASTE} stroke={INK} strokeWidth={2.5} opacity={1 - gone} />;
          })}
          {/* cells */}
          {CELLS.map((cl) => (
            <g key={cl.i} transform={`translate(${cl.x} ${cl.y}) scale(${cellS})`}>
              <path
                d={Array.from({ length: 12 }, (_, j) => {
                  const a = (j / 12) * Math.PI * 2;
                  const rr = cl.r * (0.9 + 0.1 * Math.sin(j * 2.3 + cl.i + t * 0.6));
                  return `${j ? "L" : "M"} ${Math.cos(a) * rr} ${Math.sin(a) * rr}`;
                }).join(" ") + " Z"}
                fill={CELL}
                stroke={CELL_EDGE}
                strokeWidth={6}
                strokeLinejoin="round"
              />
              <circle cx={6} cy={-4} r={18} fill={BRAIN_FOLD} opacity={0.75} />
            </g>
          ))}
        </g>
        {/* labels */}
        <Txt x={0} y={-R - 40} text="BRAIN CELLS" size={36} o={p("cells", 0.35, -0.2)} />
        <Txt x={R - 40} y={R + 10} text="WASTE" size={34} color={GOLD} o={p("waste", 0.3) * (1 - wash)} />
        <Txt x={-R + 60} y={R + 10} text="GAPS OPEN" size={34} color={c.mint} o={p("open", 0.35)} />
        <Txt x={R - 40} y={R + 10} text="FLUID" size={34} color={FLUID} o={p("fluid", 0.35) * clamp(wash * 3)} />
      </g>
      {/* inset: where this is */}
      <g opacity={1 - mice}>
        <Brain x={320} y={230} s={0.26} />
        <circle cx={300} cy={210} r={26} fill="none" stroke={c.mint} strokeWidth={5} />
        <line x1={320} y1={232} x2={590} y2={330} stroke={c.mint} strokeWidth={4} strokeDasharray="10 8" />
      </g>
      {/* mice: 60% wider */}
      {mice > 0 ? (
        <g opacity={mice}>
          <g transform="translate(1390 300)">
            <path d="M 100 30 C 170 40 190 -10 230 10" fill="none" stroke="#B9A9A4" strokeWidth={8} strokeLinecap="round" />
            <ellipse cx={20} cy={20} rx={100} ry={58} fill="#A7A7B4" stroke={INK} strokeWidth={6} />
            <circle cx={-68} cy={-6} r={44} fill="#A7A7B4" stroke={INK} strokeWidth={6} />
            <circle cx={-62} cy={-52} r={22} fill="#D6B7AE" stroke={INK} strokeWidth={5} />
            <path d="M -92 -6 q 10 8 20 0" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <circle cx={-110} cy={4} r={7} fill={INK} />
            <Txt x={70} y={-70 + Math.sin(t * 2) * 6} text="z z" size={40} color={c.creamDim} ls={6} />
          </g>
          <Txt x={1390} y={440} text="SLEEPING MICE" size={36} />
          <g opacity={sixty}>
            <Txt x={1160} y={560} text="AWAKE" size={28} anchor="start" color={c.creamDim} />
            <rect x={1300} y={534} width={220} height={34} rx={17} fill={c.creamDim} />
            <Txt x={1160} y={640} text="ASLEEP" size={28} anchor="start" color={c.mint} />
            <rect x={1300} y={614} width={220 * (1 + 0.6 * sixty)} height={34} rx={17} fill={c.mint} />
            <Txt x={1300 + 220 * (1 + 0.6 * sixty) + 18} y={642} text={`+${Math.round(60 * sixty)}%`} size={40} anchor="start" color={c.mint} />
            <Txt x={1460} y={730} text="WIDER GAPS" size={40} color={c.mint} o={wider} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

const CARDS = ["TRAM, 8:59", "THEO'S DOOR", "THE STARS"];
const FilePhase: React.FC<{ k: Ctx; o: number }> = ({ k, o }) => {
  const { t, B, p, lt } = k;
  const bx = 600;
  const by = 470;
  const s = 0.9;
  const hx = bx + 38 * s;
  const hy = by + 80 * s;
  const stored = out(p("storage", 0.5));
  return (
    <g opacity={o}>
      <Brain x={bx} y={by} s={s} hippo={0.5 + 0.5 * Math.abs(Math.sin(t * 2))} />
      <Txt x={hx} y={by + 330} text="TODAY" size={32} color={c.creamGlow} o={p("files", 0.4, -0.4)} />
      <line x1={hx} y1={by + 300} x2={hx} y2={hy + 18} stroke={c.creamGlow} strokeWidth={4} strokeDasharray="8 8" opacity={p("files", 0.4, -0.4)} />
      {/* cabinet */}
      <g opacity={p("l7", 0.5)}>
        <rect x={1300} y={300} width={320} height={420} rx={14} fill={w.slate} stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((i) => {
          const due = B("memories") + i * 0.45 + 0.55;
          const opn = clamp((lt - due + 0.5) / 0.25) * (1 - clamp((lt - due) / 0.3));
          return (
            <g key={i} transform={`translate(${-opn * 40} 0)`}>
              <rect x={1320} y={320 + i * 132} width={280} height={116} rx={8} fill={w.graphite} stroke={INK} strokeWidth={5} />
              <rect x={1430} y={366 + i * 132} width={60} height={16} rx={8} fill={c.creamDim} />
            </g>
          );
        })}
        <Txt x={1460} y={276} text="LONG-TERM" size={38} color={stored > 0 ? c.mint : c.cream} />
      </g>
      {CARDS.map((txt, i) => {
        const appear = out(p("files", 0.4, i * 0.15));
        const go = inOut(clamp((lt - B("memories") - i * 0.45) / 0.6));
        const sx = hx + 90 + i * 30;
        const sy = hy - 200 - i * 70;
        const ex = 1460;
        const ey = 378 + i * 132;
        const x = mix(sx, ex, go);
        const y = mix(sy, ey, go) - Math.sin(go * Math.PI) * 120;
        const sc = mix(1, 0.6, go);
        if (appear <= 0) return null;
        return (
          <g key={txt} transform={`translate(${x} ${y}) scale(${sc * appear}) rotate(${mix(-6 + i * 5, 0, go)})`} opacity={1 - clamp((go - 0.92) / 0.08)}>
            <rect x={-130} y={-36} width={260} height={72} rx={10} fill={c.cream} stroke={INK} strokeWidth={5} />
            <text x={0} y={12} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={30} fill={c.midnight} letterSpacing={2}>
              {txt}
            </text>
          </g>
        );
      })}
      <Txt x={1460} y={790} text="FILED" size={44} color={c.mint} o={stored} />
    </g>
  );
};

const AlarmPhase: React.FC<{ k: Ctx; o: number }> = ({ k, o }) => {
  const { lt, t, B, p } = k;
  const bx = 820;
  const by = 470;
  const s = 1.05;
  const ax = bx - 48 * s;
  const ay = by + 92 * s;
  const calm = p("calms", 0.6) * (1 - p("sleepless", 0.4));
  const hot = p("sleepless", 0.6, 0.3);
  const ring = p("alarm2", 0.2);
  const sixty = out(p("sixty2", 0.9));
  const col = hot > 0 ? GOLD : calm > 0.5 ? c.mint : "#D9A98F";
  const sx = shake(lt, B("strongly"), 18, 0.7) + shake(lt, B("alarm2"), 8, 0.4);
  const bellRot = ring * Math.sin(lt * 38) * 18;
  return (
    <g opacity={o} transform={`translate(${sx} 0)`}>
      <Brain x={bx} y={by} s={s} amyg={{ col, glow: hot ? 0.6 + 0.4 * Math.abs(Math.sin(t * (ring ? 10 : 4))) : calm * 0.4 }} />
      {/* calm ripples / alarm rings */}
      {[0, 1, 2].map((i) => {
        const ph = ((lt * (hot ? 1.6 : 0.7) + i / 3) % 1);
        const a = hot > 0 ? hot : calm;
        return <circle key={i} cx={ax} cy={ay} r={30 + ph * (hot ? 220 : 160)} fill="none" stroke={hot > 0 ? GOLD : c.mint} strokeWidth={hot ? 7 : 5} opacity={a * (1 - ph) * 0.8} />;
      })}
      <line x1={ax + 26} y1={ay + 10} x2={1250} y2={700} stroke={c.creamDim} strokeWidth={4} opacity={p("l8", 0.5)} />
      <Bell x={1330} y={640} s={0.9} col={hot > 0 ? GOLD : calm > 0.5 ? c.mint : c.creamDim} rot={bellRot} o={p("l8", 0.5)} />
      <Txt x={1330} y={760} text="THE ALARM" size={40} color={hot > 0 ? GOLD : c.cream} o={p("alarm", 0.35)} />
      <Txt x={1330} y={810} text="SLEEP CALMS IT" size={28} color={c.mint} o={p("calms", 0.4) * (1 - hot)} />
      {/* one sleepless night */}
      <g opacity={p("sleepless", 0.4)}>
        <Moon x={1450} y={250} s={1} />
        <line x1={1390} y1={190} x2={1510} y2={310} stroke={GOLD} strokeWidth={10} strokeLinecap="round" />
        <Txt x={1450} y={360} text="ONE SLEEPLESS NIGHT" size={28} color={c.creamDim} />
      </g>
      <g opacity={sixty}>
        <Txt x={1300} y={430} text="ALARM REACTION" size={28} color={c.creamDim} anchor="start" />
        <rect x={1300} y={450} width={200} height={30} rx={15} fill={c.creamDim} opacity={0.5} />
        <rect x={1300} y={450} width={200 * (1 + 0.6 * sixty)} height={30} rx={15} fill={GOLD} />
        <Txt x={1300 + 200 * (1 + 0.6 * sixty) + 16} y={476} text={`+${Math.round(60 * sixty)}%`} size={40} anchor="start" color={GOLD} />
      </g>
    </g>
  );
};

const FightPhase: React.FC<{ k: Ctx; o: number }> = ({ k, o }) => {
  const { lt, t, B, p } = k;
  const theo = out(p("theo", 0.35, -0.15));
  const you = out(p("you", 0.35, -0.15));
  const burst = (at: number, x: number) => {
    const q = clamp((lt - at) / 0.5);
    if (q <= 0) return null;
    return (
      <g opacity={1 - q * 0.6}>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <line key={i} x1={x + Math.cos(a) * (60 + q * 40)} y1={300 + Math.sin(a) * (60 + q * 40)} x2={x + Math.cos(a) * (100 + q * 90)} y2={300 + Math.sin(a) * (100 + q * 90)} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />;
        })}
      </g>
    );
  };
  return (
    <g opacity={o} transform={`translate(${shake(lt, B("exploded"), 14, 0.5)} 0)`}>
      {burst(B("exploded"), 700)}
      <g opacity={theo} transform={`translate(0 ${(1 - theo) * 30})`}>
        <Fig x={700} y={800} s={1} pose="shout" expr="angry" look="theo" t={t} seed={5} />
        <Bell x={700} y={300} s={0.7} rot={Math.sin(lt * 30) * 14} />
        <Txt x={700} y={860} text="THEO" size={32} color={c.creamDim} />
      </g>
      {burst(B("you"), 1220)}
      <g opacity={you} transform={`translate(0 ${(1 - you) * 30})`}>
        <Fig x={1220} y={800} s={1} flip pose="shout" expr="angry" look="pip" t={t} seed={1} />
        <Bell x={1220} y={300} s={0.7} rot={Math.sin(lt * 30 + 1) * 14} />
        <Txt x={1220} y={860} text="YOU" size={32} color={c.coralLight} />
      </g>
    </g>
  );
};

const BOOK_COLS = [w.sage, w.denim, w.sand, w.teal, w.slate, w.apricot, w.rust, w.navy];
const SHELF_BOOKS = Array.from({ length: 60 }, (_, i) => ({ col: BOOK_COLS[i % BOOK_COLS.length], h: 70 + rnd(i, 21) * 30, wd: 20 + rnd(i, 22) * 14, keep: rnd(i, 23) > 0.55 }));
const PILE = Array.from({ length: 34 }, (_, i) => {
  const group = i % 3;
  const gx = [420, 1000, 1500][group];
  const layer = Math.floor(i / 3);
  return { x: gx + (rnd(i, 31) - 0.5) * (150 - layer * 10), y: 820 - layer * 22 - rnd(i, 32) * 6, rot: (rnd(i, 33) - 0.5) * 40, col: BOOK_COLS[(i * 3) % BOOK_COLS.length], wd: 90 + rnd(i, 34) * 40, k: i / 34 };
});

const LibraryPhase: React.FC<{ k: Ctx; o: number }> = ({ k, o }) => {
  const { lt, t, B, p } = k;
  const pileT = clamp((lt - B("books")) / (B("floor") - B("books") + 0.4));
  const thump = shake(lt, B("floor"), 10, 0.5);
  return (
    <g opacity={o} transform={`translate(0 ${thump})`}>
      {/* shelves */}
      {[0, 1, 2].map((u) => {
        const x0 = 230 + u * 520;
        return (
          <g key={u}>
            <rect x={x0} y={160} width={420} height={560} rx={8} fill="#5E452F" stroke={INK} strokeWidth={6} />
            <rect x={x0 + 18} y={176} width={384} height={528} fill="#3E2E20" />
            {[0, 1, 2, 3].map((r) => {
              const sy = 300 + r * 130;
              let bx = x0 + 26;
              return (
                <g key={r}>
                  {SHELF_BOOKS.slice((u * 4 + r) * 5 % 50, ((u * 4 + r) * 5 % 50) + 10).map((bk, j) => {
                    const x = bx;
                    bx += bk.wd + 2;
                    if (!bk.keep || x > x0 + 380) return null;
                    return <rect key={j} x={x} y={sy - bk.h} width={bk.wd} height={bk.h} fill={bk.col} stroke={INK} strokeWidth={3} />;
                  })}
                  <rect x={x0 + 10} y={sy} width={400} height={14} fill="#7A5A3E" stroke={INK} strokeWidth={3} />
                </g>
              );
            })}
          </g>
        );
      })}
      <rect x={0} y={720} width={1920} height={180} fill="#2B2236" opacity={0} />
      <rect x={120} y={830} width={1680} height={10} rx={5} fill={c.indigo600} />
      {/* the empty desk */}
      <g opacity={p("l11", 0.5)}>
        <rect x={790} y={640} width={340} height={30} rx={6} fill="#7A5A3E" stroke={INK} strokeWidth={5} />
        <rect x={810} y={670} width={24} height={160} fill="#5E452F" stroke={INK} strokeWidth={4} />
        <rect x={1086} y={670} width={24} height={160} fill="#5E452F" stroke={INK} strokeWidth={4} />
        <path d="M 1000 520 L 1000 640 M 980 600 L 1060 600 L 1060 640" fill="none" stroke={w.graphite} strokeWidth={14} strokeLinecap="round" />
        <rect x={860} y={600} width={120} height={40} rx={6} fill={c.cream} stroke={INK} strokeWidth={4} />
        <text x={920} y={628} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={18} fill={c.midnight} letterSpacing={1}>
          LIBRARIAN
        </text>
      </g>
      <Txt x={960} y={130} text="NO LIBRARIAN" size={40} color={GOLD} o={p("librarian", 0.35)} />
      {/* books falling onto the floor */}
      {PILE.map((bk, i) => {
        const at = bk.k * 0.92;
        const f = clamp((pileT - at) / 0.08);
        if (pileT < at) return null;
        const y = mix(bk.y - 500, bk.y, inOut(f));
        return <rect key={i} x={bk.x - bk.wd / 2} y={y - 18} width={bk.wd} height={22} rx={3} fill={bk.col} stroke={INK} strokeWidth={3} transform={`rotate(${bk.rot * f} ${bk.x} ${y})`} />;
      })}
      <Fig x={1790} y={830} s={0.75} flip pose={lt > B("floor") ? "holdHead" : "shock"} expr="worried" look="pip" t={t} seed={1} o={p("l11", 0.5, 0.3)} />
    </g>
  );
};

export const SleepBrainDiagram: React.FC<OverlayTime & { t: number; beats: Beats }> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const B = k.B;
  const all = clamp(Math.min(lt / 0.4, life / 0.4));
  const phases: [React.FC<{ k: Ctx; o: number }>, number, number][] = [
    [CityPhase, -1, B("q") - 0.1],
    [QuestionPhase, B("q") - 0.5, B("l4") - 0.1],
    [CellsPhase, B("l4") - 0.5, B("l7") - 0.1],
    [FilePhase, B("l7") - 0.5, B("l8") - 0.1],
    [AlarmPhase, B("l8") - 0.5, B("l10") - 0.1],
    [FightPhase, B("l10") - 0.5, B("l11") - 0.1],
    [LibraryPhase, B("l11") - 0.5, 1e6],
  ];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: all }}>
      {phases.map(([P, a, b], i) => {
        const o = win(lt, a, b);
        return o > 0 ? <P key={i} k={k} o={o} /> : null;
      })}
    </svg>
  );
};

/* -------------------------------------------------------- ADENOSINE */

const SLEEPY = 0.5;
const adenoLevel = (k: Ctx) => {
  const { lt, B } = k;
  const a = 0.14 + 0.08 * clamp((lt - B("piling")) / 1.5);
  const hours = clamp((lt - B("hour")) / (B("sleepy") - B("hour")));
  const step = Math.floor(hours * 16) / 16 + (inOut(((hours * 16) % 1)) / 16) * (hours < 1 ? 1 : 0);
  const b = mix(a, SLEEPY, step);
  const c2 = mix(b, 0.7, inOut(clamp((lt - B("l3")) / (B("l4") - B("l3")))));
  return mix(c2, 0.86, inOut(clamp((lt - B("l4")) / 2.4)));
};

const Molecule: React.FC<{ x: number; y: number; kind: "A" | "C"; s?: number; o?: number }> = ({ x, y, kind, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path
      d={Array.from({ length: kind === "A" ? 5 : 6 }, (_, j) => {
        const n = kind === "A" ? 5 : 6;
        const a = (j / n) * Math.PI * 2 - Math.PI / 2;
        return `${j ? "L" : "M"} ${Math.cos(a) * 30} ${Math.sin(a) * 30}`;
      }).join(" ") + " Z"}
      fill={kind === "A" ? AMBER : COFFEE}
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <text x={0} y={10} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={26} fill={kind === "A" ? INK : c.cream}>
      {kind}
    </text>
  </g>
);

export const AdenosineDiagram: React.FC<OverlayTime & { t: number; beats: Beats }> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const { B, p } = k;
  const all = clamp(Math.min(lt / 0.4, life / 0.4));
  const level = adenoLevel(k);
  const recep = win(lt, B("l2") - 0.5, B("l3") - 0.1);
  const chart = inOut(p("l4", 0.8, -0.45));
  const side = inOut(p("l2", 0.7, -0.45)) * (1 - inOut(p("l3", 0.7, -0.45)));
  const bx = mix(mix(760, 470, side), 400, chart);
  const bs = mix(mix(1, 0.72, side), 0.55, chart);
  const by = mix(500, 470, chart);
  const hours = Math.round(16 * clamp((lt - B("hour")) / (B("sleepy") - B("hour"))));
  const sleepyY = by + (158 - SLEEPY * 404) * bs;
  const gauge = (1 - side) * (1 - chart);
  const feelOff = p("feeling", 0.2);
  // receptor close-up
  const CUPS = [1060, 1230, 1400, 1570];
  const caf = clamp((lt - B("caffeine") - 0.3) / 0.9);
  const block = p("blocking", 0.6);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: all }}>
      <Brain x={bx} y={by} s={bs} level={level} t={t} />
      {/* sleepy line + gauge labels */}
      <g opacity={gauge}>
        <line x1={bx - 340 * bs} y1={sleepyY} x2={bx + 420} y2={sleepyY} stroke={c.cream} strokeWidth={4} strokeDasharray="14 10" opacity={p("sleepy", 0.4, -0.3)} />
        <Txt x={bx + 430} y={sleepyY + 12} text="SLEEPY" size={32} anchor="start" color={c.cream} o={p("sleepy", 0.4, -0.3)} />
        <Txt x={bx + 330} y={by - 230} text="ADENOSINE" size={46} anchor="start" color={AMBER} o={p("adenosine", 0.4, -0.2)} />
        <line x1={bx + 320} y1={by - 210} x2={bx + 150} y2={by + (158 - level * 404) * bs + 30} stroke={AMBER} strokeWidth={4} opacity={p("adenosine", 0.4, -0.2)} />
        <g opacity={p("hour", 0.4, -0.2) * (1 - p("l3", 0.5))}>
          <circle cx={1560} cy={250} r={56} fill={c.cream} stroke={INK} strokeWidth={6} />
          <line x1={1560} y1={250} x2={1560 + Math.sin(lt * 9) * 40} y2={250 - Math.cos(lt * 9) * 40} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <Txt x={1560} y={360} text={`${hours} HOURS AWAKE`} size={32} />
        </g>
        <Txt x={bx + 560} y={sleepyY - 60 + Math.sin(t * 2) * 6} text="z z z" size={44} ls={8} color={c.creamDim} o={p("sleepy", 0.4) * (1 - feelOff)} />
        {/* the feeling switch (L3) */}
        <g opacity={p("l3", 0.5, -0.3)}>
          <circle cx={1560} cy={230} r={60} fill={feelOff > 0 ? c.indigo700 : c.creamGlow} stroke={INK} strokeWidth={6} />
          {feelOff <= 0 ? <circle cx={1560} cy={230} r={100} fill={c.creamGlow} opacity={0.2} /> : null}
          <Txt x={1560} y={336} text="THE FEELING" size={32} />
          <Txt x={1560} y={384} text={feelOff > 0 ? "OFF" : "ON"} size={40} color={feelOff > 0 ? GOLD : c.cream} />
        </g>
        <Txt x={bx + 430} y={by + 120} text="THE CHEMICAL: STILL RISING" size={32} anchor="start" color={AMBER} o={p("chemical", 0.4, -0.2)} />
      </g>
      {/* caffeine blocks the receptors (L2) */}
      {recep > 0 ? (
        <g opacity={recep}>
          <rect x={900} y={190} width={860} height={600} rx={28} fill={c.indigo800} stroke={c.indigo400} strokeWidth={4} />
          <Txt x={1330} y={250} text="YOUR BRAIN CELL'S RECEPTORS" size={30} color={c.creamDim} />
          <rect x={920} y={640} width={820} height={130} fill={CELL} opacity={0.9} />
          {CUPS.map((x) => (
            <path key={x} d={`M ${x - 44} 640 L ${x - 44} 600 Q ${x - 44} 590 ${x - 34} 590 L ${x - 34} 618 L ${x + 34} 618 L ${x + 34} 590 Q ${x + 44} 590 ${x + 44} 600 L ${x + 44} 640 Z`} fill={c.mint} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          ))}
          {CUPS.map((x, i) => {
            const drift = clamp((lt - B("l2") + 0.4) / (B("blocking") - B("l2") + 0.4));
            const bounce = block > 0 ? inOut(block) : 0;
            const y = mix(300 + i * 18, 520, drift) - bounce * 160;
            return <Molecule key={`a${i}`} x={x + Math.sin(lt * 3 + i) * 10 + bounce * (i % 2 ? 60 : -60)} y={y} kind="A" />;
          })}
          {CUPS.map((x, i) => {
            const f = clamp(caf * 1.4 - i * 0.12);
            if (lt < B("caffeine")) return null;
            return <Molecule key={`c${i}`} x={mix(1000, x, inOut(f))} y={mix(300, 594, inOut(f))} kind="C" s={0.9} o={clamp(f * 4)} />;
          })}
          <g opacity={p("caffeine", 0.3, -0.1)} transform="translate(980 320)">
            <path d="M -40 -30 L 40 -30 L 32 40 Q 30 50 20 50 L -20 50 Q -30 50 -32 40 Z" fill={c.cream} stroke={INK} strokeWidth={5} />
            <path d="M 40 -16 q 30 4 26 26 q -4 18 -30 16" fill="none" stroke={INK} strokeWidth={6} />
            <rect x={-36} y={-30} width={72} height={14} fill={COFFEE} />
            <Txt x={0} y={100} text="CAFFEINE" size={28} color={c.creamGlow} />
          </g>
          <Txt x={1330} y={730} text="BLOCKED" size={52} color={GOLD} o={block} />
        </g>
      ) : null}
      {/* five days, still climbing (L4) */}
      {chart > 0 ? (
        <g opacity={chart}>
          {(() => {
            const X0 = 760;
            const X1 = 1700;
            const Y0 = 760;
            const Y1 = 200;
            const dx = (X1 - X0) / 5;
            const yOf = (v: number) => mix(Y0, Y1, v);
            const saw = Array.from({ length: 6 }, (_, d) => `${d ? "L" : "M"} ${X0 + d * dx} ${yOf(0.1)} L ${X0 + d * dx + dx * 0.67} ${yOf(0.42)} L ${X0 + d * dx + dx * 0.67} ${yOf(0.1)}`)
              .slice(0, 5)
              .join(" ");
            const draw = clamp((lt - B("l4") + 0.2) / (B("climbing") - B("l4") + 0.2));
            const tip = { x: mix(X0, X1 - 20, draw), y: yOf(mix(0.1, 1.04, Math.pow(draw, 1.15))) };
            return (
              <>
                <line x1={X0} y1={Y0} x2={X1 + 20} y2={Y0} stroke={c.creamDim} strokeWidth={5} />
                <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 40} stroke={c.creamDim} strokeWidth={5} />
                {[1, 2, 3, 4, 5].map((d) => (
                  <Txt key={d} x={X0 + (d - 0.5) * dx} y={Y0 + 46} text={`DAY ${d}`} size={26} color={d === 5 ? c.cream : c.creamDim} />
                ))}
                <line x1={X0} y1={yOf(0.42)} x2={X1} y2={yOf(0.42)} stroke={c.cream} strokeWidth={3} strokeDasharray="12 10" opacity={0.6} />
                <Txt x={X1 + 10} y={yOf(0.42) - 14} text="SLEEPY" size={24} anchor="end" color={c.creamDim} />
                <path d={saw} fill="none" stroke={c.creamDim} strokeWidth={5} opacity={0.35} strokeLinejoin="round" />
                <Txt x={X0 + 24} y={yOf(0.52)} text="WITH SLEEP" size={22} anchor="start" color={c.creamDim} o={0.7} />
                <line x1={X0} y1={yOf(0.1)} x2={tip.x} y2={tip.y} stroke={AMBER} strokeWidth={10} strokeLinecap="round" />
                <circle cx={tip.x} cy={tip.y} r={14 + 8 * p("climbing", 0.3)} fill={AMBER} stroke={INK} strokeWidth={4} />
                <Txt x={tip.x - 30} y={tip.y - 34} text="STILL CLIMBING" size={34} anchor="end" color={AMBER} o={p("climbing", 0.35)} />
                <Txt x={X0} y={Y1 - 60} text="ADENOSINE" size={30} anchor="start" color={AMBER} />
              </>
            );
          })()}
        </g>
      ) : null}
    </svg>
  );
};
