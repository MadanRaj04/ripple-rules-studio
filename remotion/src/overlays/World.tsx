import React from "react";
import { useUid } from "../world/uid";
import { fonts } from "../brand/fonts";
import { palette as c, wardrobe as w } from "../brand/tokens";
import type { OverlayTime } from "./Overlays";
import { AMBER, Brain, Fig, GOLD, INK, Txt, clamp, ctx, inOut, mix, out, rnd, shake, win, type Beats, type Ctx } from "./Science";

/**
 * WORLD DIAGRAMS — flat montage boards for EP03 Parts 5–6 (same `beats` contract as Science.tsx).
 *   Part 6: drop (an opaque board that wipes up into the 3D bus convoy), dilemma (the 3 km map and the midnight
 *   clock), dream (a thought bubble over the sleeping bench); each lists its beats above its component.
 *   daySix:   the airport board flips to GROUNDED, a surgeon stops → drivers stuck at a green light →
 *             a sepia 1964 science-fair photo, the day counter to 11, lost words and a figure that isn't there →
 *             the planet on day six, the AWAKE switch stuck on.
 *   trySleep: a thought bubble over the 3D bedroom: counting sheep, a lullaby, the most boring lecture;
 *             then the brain that won't switch off.
 *   newsDam:  noon news multiplying into a wall of screens → volunteers' meters rising together → sleep
 *             behind the dam of the rule, cracking → every brain filling in step → 12:00:00 to midnight.
 */

type Phase = React.FC<{ k: Ctx; o: number }>;
const Phases: React.FC<{ k: Ctx; list: [Phase, number, number][] }> = ({ k, list }) => (
  <>
    {list.map(([P, a, b], i) => {
      const o = win(k.lt, a, b);
      return o > 0 ? <P key={i} k={k} o={o} /> : null;
    })}
  </>
);
const Panel: React.FC<{ x: number; y: number; w: number; h: number; label: string; color?: string; children?: React.ReactNode }> = ({ x, y, w: pw, h, label, color = c.cream, children }) => (
  <g>
    <rect x={x} y={y} width={pw} height={h} rx={26} fill={c.indigo800} stroke={c.indigo400} strokeWidth={4} />
    {children}
    <Txt x={x + pw / 2} y={y - 18} text={label} size={36} color={color} />
  </g>
);
const SKIN = "#C98F66";

const Car: React.FC<{ x: number; y: number; col: string; s?: number; driver?: boolean }> = ({ x, y, col, s = 1, driver = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -124 -22 L -124 -62 Q -122 -72 -104 -74 L -64 -76 L -34 -112 L 50 -112 L 82 -76 L 114 -72 Q 126 -68 126 -52 L 126 -22 Z" fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -26 -104 L 44 -104 L 68 -78 L -46 -78 Z" fill="#9FC4D8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {driver ? <circle cx={24} cy={-86} r={15} fill={SKIN} stroke={INK} strokeWidth={4} /> : null}
    <rect x={112} y={-62} width={14} height={10} rx={3} fill={c.creamGlow} />
    {[-72, 74].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy={-22} r={24} fill={INK} />
        <circle cx={wx} cy={-22} r={10} fill={c.creamDim} />
      </g>
    ))}
  </g>
);

/* ------------------------------------------------------------ DAY SIX */

const FLIGHTS = [
  ["LONDON", "09:10"],
  ["TOKYO", "09:25"],
  ["NEW YORK", "09:40"],
  ["SYDNEY", "10:05"],
  ["CAIRO", "10:20"],
];
const GroundedPhase: Phase = ({ k, o }) => {
  const { t, B, p } = k;
  const op = out(p("surgeons", 0.45, -0.25));
  const stopped = p("stop", 0.3);
  return (
    <g opacity={o}>
      <Panel x={130} y={190} w={800} h={560} label="AIRPORT">
        <rect x={170} y={230} width={720} height={330} rx={10} fill="#141820" stroke={INK} strokeWidth={4} />
        <text x={200} y={275} fontFamily={fonts.display} fontWeight={700} fontSize={24} fill={GOLD} letterSpacing={3}>
          DEPARTURES
        </text>
        {FLIGHTS.map(([city, time], i) => {
          const flip = clamp((k.lt - B("grounded") - i * 0.14) / 0.18);
          const sy = Math.abs(Math.cos(flip * Math.PI));
          const done = flip > 0.5;
          const y = 322 + i * 50;
          return (
            <g key={city} fontFamily={fonts.display} fontWeight={700} fontSize={28} letterSpacing={2}>
              <text x={200} y={y} fill={c.cream}>
                {city}
              </text>
              <text x={480} y={y} fill={c.creamDim}>
                {time}
              </text>
              <g transform={`translate(0 ${y - 10}) scale(1 ${sy}) translate(0 ${-(y - 10)})`}>
                <text x={620} y={y} fill={done ? GOLD : c.mint}>
                  {done ? "GROUNDED" : "ON TIME"}
                </text>
              </g>
            </g>
          );
        })}
        {/* a parked plane, and a pilot who won't fly it */}
        <g transform="translate(400 680)">
          <path d="M -200 0 L 140 0 Q 200 0 210 -26 Q 200 -50 140 -50 L -150 -50 L -200 -110 L -236 -110 L -214 -50 Q -236 -40 -200 0 Z" fill={c.creamDim} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -30 -28 L 40 -28 L -10 34 L -50 34 Z" fill={w.slate} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={-100 + i * 44} cy={-30} r={8} fill={w.navy} />
          ))}
        </g>
        <Fig x={790} y={730} s={0.5} pose={k.lt > B("grounded") ? "shrug" : "stand"} expr="think" look="pilot" t={t} seed={4} />
      </Panel>
      <g opacity={op} transform={`translate(1390 470) scale(${0.88 + 0.12 * op}) translate(-1390 -470)`}>
        <Panel x={990} y={190} w={800} h={560} label="OPERATING THEATRE">
          <ellipse cx={1390} cy={250} rx={130} ry={30} fill={c.creamGlow} stroke={INK} strokeWidth={5} />
          <path d={`M 1270 270 L 1510 270 L 1600 600 L 1180 600 Z`} fill={c.creamGlow} opacity={0.07} />
          <rect x={1170} y={560} width={440} height={34} rx={8} fill={w.sage} stroke={INK} strokeWidth={5} />
          <rect x={1210} y={594} width={20} height={130} fill={w.graphite} />
          <rect x={1550} y={594} width={20} height={130} fill={w.graphite} />
          <path d="M 1200 560 Q 1220 500 1300 506 L 1560 512 Q 1590 520 1592 560 Z" fill="#8FB5C9" stroke={INK} strokeWidth={4} />
          <circle cx={1220} cy={530} r={26} fill={SKIN} stroke={INK} strokeWidth={4} />
          <Fig x={1450} y={740} s={0.62} flip pose={stopped > 0 ? "shrug" : "point"} expr={stopped > 0 ? "think" : "determined"} look="scientist" t={t} seed={7} />
          <Txt x={1450} y={460 + Math.sin(t * 3) * 5} text="?" size={60} o={stopped} />
          <Txt x={1390} y={800} text="SURGERY STOPPED" size={30} color={GOLD} o={p("stop", 0.3, 0.3)} />
        </Panel>
      </g>
    </g>
  );
};

const GreenPhase: Phase = ({ k, o }) => {
  const { t, B, p } = k;
  const green = k.lt >= B("green");
  const q = p("remember", 0.4, -0.1);
  return (
    <g opacity={o}>
      <rect x={0} y={640} width={1920} height={150} fill="#2E3138" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={i * 170 + 20} y={708} width={90} height={10} rx={5} fill={c.creamDim} opacity={0.6} />
      ))}
      <rect x={1388} y={560} width={30} height={240} fill={INK} />
      <rect x={1480} y={620} width={20} height={20} fill="none" />
      {/* the light */}
      <g transform="translate(1400 300)">
        <rect x={-14} y={140} width={28} height={300} fill={w.graphite} stroke={INK} strokeWidth={4} />
        <rect x={-55} y={-110} width={110} height={260} rx={20} fill="#1C1F24" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={-55} r={30} fill={green ? "#4A2622" : "#E04A3A"} />
        <circle cx={0} cy={20} r={30} fill="#3A3420" />
        <circle cx={0} cy={95} r={30} fill={green ? "#46E08C" : "#1F3A2A"} />
        {green ? <circle cx={0} cy={95} r={60} fill="#46E08C" opacity={0.25} /> : null}
      </g>
      <Car x={1150} y={720} col={w.denim} driver />
      <Car x={830} y={720} col={w.sage} driver />
      <Car x={510} y={720} col={w.sand} driver />
      <Car x={190} y={720} col={w.teal} driver />
      {/* the front driver: where was I going? */}
      <g opacity={q} transform={`translate(0 ${(1 - q) * 20})`}>
        <circle cx={1190} cy={560} r={10} fill={c.cream} />
        <circle cx={1215} cy={520} r={16} fill={c.cream} />
        <ellipse cx={1270} cy={420} rx={110} ry={80} fill={c.cream} stroke={INK} strokeWidth={4} />
        <path d="M 1240 380 a 30 30 0 1 1 60 0 c 0 26 -30 50 -30 70 c 0 -20 -30 -44 -30 -70 z" fill={GOLD} stroke={INK} strokeWidth={4} />
        <text x={1270} y={392} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={34} fill={INK}>
          ?
        </text>
      </g>
      {[830, 510, 190].map((x, i) => (
        <Txt key={x} x={x + 24} y={590 + Math.sin(t * 2 + i) * 5} text="?" size={40} color={c.creamDim} o={p("remember", 0.4, 0.2 + i * 0.15)} />
      ))}
      <Txt x={960} y={230} text="GREEN LIGHT. NOBODY MOVES." size={40} color={c.creamDim} o={p("green", 0.4, 0.3)} />
    </g>
  );
};

const RecordPhase: Phase = ({ k, o }) => {
  const u = useUid();
  const { lt, t, B, p } = k;
  const day = 1 + Math.floor(10 * clamp((lt - B("awake")) / (B("days") + 0.2 - B("awake"))));
  const ghost = p("seeing", 0.5) * (0.35 + 0.25 * Math.abs(Math.sin(lt * 5)));
  const words = p("forgetting", 0.4);
  const fade = clamp((lt - B("words") - 0.2) / 0.8);
  return (
    <g opacity={o}>
      <defs>
        <filter id={`sepia${u}`}>
          <feColorMatrix type="matrix" values="0.393 0.769 0.189 0 0  0.349 0.686 0.168 0 0  0.272 0.534 0.131 0 0  0 0 0 1 0" />
        </filter>
        <clipPath id={`photo${u}`}>
          <rect x={300} y={210} width={780} height={520} />
        </clipPath>
      </defs>
      <g transform="rotate(-3 690 470)">
        <rect x={270} y={180} width={840} height={600} fill="#EDE3CF" stroke={INK} strokeWidth={5} />
        <g filter={`url(#sepia${u})`} clipPath={`url(#photo${u})`}>
          <rect x={300} y={210} width={780} height={520} fill="#9BB0C4" />
          <rect x={300} y={600} width={780} height={130} fill="#8C7A5E" />
          <rect x={360} y={250} width={420} height={70} rx={6} fill={w.denim} />
          <text x={570} y={298} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={40} fill={c.cream} letterSpacing={4}>
            SCIENCE FAIR
          </text>
          <rect x={360} y={540} width={360} height={30} fill={w.rust} />
          <rect x={380} y={570} width={18} height={120} fill={w.graphite} />
          <rect x={680} y={570} width={18} height={120} fill={w.graphite} />
          <rect x={430} y={390} width={220} height={150} fill={c.cream} stroke={INK} strokeWidth={4} />
          <text x={540} y={450} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={30} fill={INK}>
            HOW LONG
          </text>
          <text x={540} y={490} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={30} fill={INK}>
            AWAKE?
          </text>
          <Fig x={870} y={700} s={0.9} flip pose={lt > B("forgetting") ? "think" : "stand"} expr={lt > B("seeing") ? "shocked" : lt > B("forgetting") ? "worried" : "neutral"} look="kid" t={t} seed={9} />
          {/* the thing that isn't there */}
          <g opacity={ghost}>
            <Fig x={1010} y={700} s={0.9} flip pose="stand" expr="neutral" look="crowd" t={t} seed={13} />
          </g>
        </g>
        <text x={1090} y={770} textAnchor="end" fontFamily={fonts.display} fontWeight={700} fontSize={30} fill={w.rust} letterSpacing={3} opacity={p("l2", 0.5)}>
          1964
        </text>
      </g>
      {/* lost words */}
      <g opacity={words}>
        <ellipse cx={980} cy={240} rx={190} ry={66} fill={c.cream} stroke={INK} strokeWidth={4} />
        <path d="M 930 296 L 900 340 L 960 302 Z" fill={c.cream} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <text x={980} y={254} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={38} fill={INK} letterSpacing={2}>
          {"I… the… "}
          <tspan opacity={1 - fade}>uh…</tspan>
        </text>
      </g>
      <Txt x={1040} y={830} text="NOT REALLY THERE" size={30} color={GOLD} o={p("there", 0.35)} />
      {/* the day counter */}
      <g opacity={p("stayed", 0.4, -0.2)}>
        <rect x={1340} y={280} width={330} height={330} rx={18} fill={c.cream} stroke={INK} strokeWidth={6} />
        <rect x={1340} y={280} width={330} height={80} rx={18} fill={GOLD} stroke={INK} strokeWidth={6} />
        <text x={1505} y={336} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={36} fill={INK} letterSpacing={4}>
          AWAKE
        </text>
        <text x={1505} y={510} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={130} fill={INK}>
          {day}
        </text>
        <text x={1505} y={580} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={32} fill={c.midnight} letterSpacing={4}>
          {day === 1 ? "DAY" : "DAYS"}
        </text>
      </g>
    </g>
  );
};

const PlanetPhase: Phase = ({ k, o }) => {
  const u = useUid();
  const { lt, t, B, p } = k;
  const R = 250;
  const tryIt = clamp((lt - B("switch")) / 0.9);
  const lever = tryIt > 0 && tryIt < 1 ? Math.sin(tryIt * Math.PI * 4) * 10 * (1 - tryIt) : 0;
  return (
    <g opacity={o}>
      <defs>
        <clipPath id={`globe${u}`}>
          <circle cx={1060} cy={470} r={R} />
        </clipPath>
      </defs>
      <circle cx={1060} cy={470} r={R + 26} fill="#8EC7F2" opacity={0.15} />
      <circle cx={1060} cy={470} r={R} fill="#1E4E7A" />
      <g clipPath={`url(#globe${u})`}>
        {Array.from({ length: 6 }).map((_, i) => {
          const a = ((i * 60 + t * 8) % 360) * (Math.PI / 180);
          return <ellipse key={i} cx={1060 + Math.cos(a) * R * 0.6} cy={470 + Math.sin(a) * R * 0.5} rx={86} ry={54} fill="#3F6E3A" />;
        })}
        {Array.from({ length: 140 }).map((_, i) => (
          <circle key={i} cx={1060 + (rnd(i, 41) - 0.5) * 2 * R} cy={470 + (rnd(i, 42) - 0.5) * 2 * R} r={2.5} fill={c.creamGlow} opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />
        ))}
        <circle cx={950} cy={360} r={R} fill="#FFFFFF" opacity={0.08} />
      </g>
      <Txt x={1060} y={180} text="THE WHOLE PLANET" size={36} color={c.creamDim} o={p("planet", 0.4, -0.2)} />
      <Txt x={1520} y={500} text="DAY 6" size={96} color={GOLD} o={p("six", 0.3, -0.1)} />
      {/* the switch that won't go off */}
      <g opacity={p("l4", 0.5, 0.6)} transform="translate(520 470)">
        <rect x={-90} y={-150} width={180} height={300} rx={22} fill={c.cream} stroke={INK} strokeWidth={6} />
        <rect x={-46} y={-100} width={92} height={200} rx={14} fill="#2A2E36" />
        <g transform={`rotate(${lever} 0 0)`}>
          <rect x={-38} y={-94} width={76} height={100} rx={12} fill={c.mint} stroke={INK} strokeWidth={5} />
        </g>
        <text x={0} y={-112} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={26} fill={INK}>
          ON
        </text>
        <text x={0} y={136} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={26} fill={c.creamDim}>
          OFF
        </text>
        <Txt x={0} y={-190} text="AWAKE" size={40} />
        <Txt x={0} y={230} text="STUCK" size={44} color={GOLD} o={p("off", 0.3)} />
      </g>
    </g>
  );
};

export const DaySixDiagram: React.FC<OverlayTime & { t: number; beats: Beats }> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const B = k.B;
  const all = clamp(Math.min(lt / 0.4, life / 0.4));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: all }}>
      <Phases
        k={k}
        list={[
          [GroundedPhase, -1, B("l1") - 0.1],
          [GreenPhase, B("l1") - 0.5, B("l2") - 0.1],
          [RecordPhase, B("l2") - 0.5, B("l4") - 0.1],
          [PlanetPhase, B("l4") - 0.5, 1e6],
        ]}
      />
    </svg>
  );
};

/* ---------------------------------------------------------- TRY SLEEP */

const Sheep: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-14, 14].map((lx) => (
      <line key={lx} x1={lx} y1={14} x2={lx} y2={40} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ))}
    {[[-22, -4], [0, -12], [22, -4], [-10, 8], [12, 8]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={20} fill={c.cream} stroke={INK} strokeWidth={4} />
    ))}
    {[[-22, -4], [0, -12], [22, -4], [-10, 8], [12, 8]].map(([cx, cy], i) => (
      <circle key={`f${i}`} cx={cx} cy={cy} r={16} fill={c.cream} />
    ))}
    <ellipse cx={40} cy={-10} rx={16} ry={12} fill={INK} />
    <circle cx={44} cy={-13} r={3} fill={c.cream} />
  </g>
);

export const TrySleepDiagram: React.FC<OverlayTime & { t: number; beats: Beats }> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const { B, p } = k;
  const all = clamp(Math.min(lt / 0.3, life / 0.3));
  const bub = out(p("counting", 0.4, -0.3)) * (1 - p("l1", 0.2, -0.2));
  const cx = 1500;
  const cy = 640;
  const sheepO = win(lt, B("counting") - 0.2, B("lullabies") - 0.05, 0.25);
  const lullO = win(lt, B("lullabies") - 0.2, B("lecture") - 0.35, 0.25);
  const lectO = win(lt, B("lecture") - 0.5, 1e6, 0.25);
  const count = 4811 + Math.max(0, Math.floor((lt - B("counting")) * 4));
  const brain = out(p("brains", 0.35, -0.1));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: all }}>
      {bub > 0 ? (
        <g opacity={bub} transform={`translate(${cx} ${cy}) scale(${0.7 + 0.3 * bub}) translate(${-cx} ${-cy})`}>
          <circle cx={1170} cy={455} r={12} fill={c.cream} stroke={INK} strokeWidth={4} />
          <circle cx={1215} cy={488} r={18} fill={c.cream} stroke={INK} strokeWidth={4} />
          <ellipse cx={cx} cy={cy} rx={370} ry={225} fill={c.cream} stroke={INK} strokeWidth={6} />
          {/* counting sheep */}
          <g opacity={sheepO}>
            <rect x={cx - 20} y={cy + 20} width={14} height={90} fill="#8C6A48" stroke={INK} strokeWidth={3} />
            <rect x={cx + 6} y={cy + 20} width={14} height={90} fill="#8C6A48" stroke={INK} strokeWidth={3} />
            <rect x={cx - 60} y={cy + 40} width={120} height={14} fill="#A3805A" stroke={INK} strokeWidth={3} />
            <rect x={cx - 60} y={cy + 78} width={120} height={14} fill="#A3805A" stroke={INK} strokeWidth={3} />
            <line x1={cx - 300} y1={cy + 112} x2={cx + 300} y2={cy + 112} stroke={w.sage} strokeWidth={6} />
            {[0, 1, 2].map((i) => {
              const ph = ((lt - B("counting")) * 1.1 + i / 3) % 1;
              if (lt < B("counting")) return null;
              const x = mix(cx - 280, cx + 240, ph);
              const y = cy + 70 - Math.max(0, Math.sin(clamp((ph - 0.3) / 0.4) * Math.PI)) * 120;
              return <Sheep key={i} x={x} y={y} s={0.9} />;
            })}
            <text x={cx} y={cy - 150} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={36} fill={INK} letterSpacing={3}>
              {`SHEEP: ${count.toLocaleString("en-US")}`}
            </text>
          </g>
          {/* a lullaby */}
          <g opacity={lullO}>
            <rect x={cx - 60} y={cy - 110} width={120} height={210} rx={18} fill={INK} />
            <rect x={cx - 50} y={cy - 96} width={100} height={170} rx={8} fill={w.teal} />
            <text x={cx} y={cy - 10} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={20} fill={c.cream}>
              LULLABY
            </text>
            <text x={cx} y={cy + 20} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={18} fill={c.creamDim}>
              10 HRS
            </text>
            {[0, 1, 2, 3, 4].map((i) => {
              const ph = ((lt * 0.7 + i / 5) % 1);
              return (
                <text key={i} x={cx + (i % 2 ? 110 : -130) + Math.sin(ph * 6 + i) * 30} y={cy + 60 - ph * 200} fontSize={54} fill={w.denim} opacity={Math.sin(ph * Math.PI)} fontFamily={fonts.display} fontWeight={700}>
                  ♪
                </text>
              );
            })}
          </g>
          {/* the most boring lecture ever recorded */}
          <g opacity={lectO}>
            <rect x={cx - 230} y={cy - 150} width={460} height={270} rx={14} fill={INK} />
            <rect x={cx - 214} y={cy - 134} width={428} height={226} fill="#DCD6C8" />
            <rect x={cx - 214} y={cy - 134} width={428} height={50} fill={w.slate} />
            <text x={cx} y={cy - 100} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={24} fill={c.cream} letterSpacing={2}>
              GRAVEL, PART 47
            </text>
            <rect x={cx + 60} y={cy - 60} width={120} height={100} fill={c.cream} stroke={INK} strokeWidth={3} />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={cx + 72} y={cy - 46 + i * 22} width={96 - (i % 2) * 30} height={8} fill={w.graphite} />
            ))}
            <Fig x={cx - 90} y={cy + 88} s={0.42} pose="point" expr="calm" look="grandpa" t={t} seed={21} />
            <rect x={cx - 214} y={cy + 96} width={428} height={10} fill={w.graphite} />
            <rect x={cx - 214} y={cy + 96} width={40} height={10} fill={GOLD} />
            <text x={cx} y={cy + 160} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={22} fill={INK} letterSpacing={2} opacity={p("boring", 0.3)}>
              0:04:12 / 9:00:00
            </text>
          </g>
        </g>
      ) : null}
      {/* their eyes close; their brains don't */}
      {brain > 0 ? (
        <g opacity={brain} transform={`translate(1540 330) scale(${0.85 + 0.15 * brain})`}>
          <circle cx={-300} cy={170} r={14} fill={c.cream} stroke={INK} strokeWidth={4} />
          <circle cx={-250} cy={135} r={22} fill={c.cream} stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={0} rx={250} ry={170} fill={c.cream} stroke={INK} strokeWidth={6} />
          <g transform={`translate(${shake(lt, B("brains"), 6, 2) * 0.5} 0)`}>
            <Brain x={0} y={0} s={0.36} />
          </g>
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2 + lt * 0.8;
            return <line key={i} x1={Math.cos(a) * 140} y1={Math.sin(a) * 100} x2={Math.cos(a) * 190} y2={Math.sin(a) * 135} stroke={GOLD} strokeWidth={7} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(lt * 9 + i)} />;
          })}
          <text x={0} y={140} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={32} fill={INK} letterSpacing={4} opacity={p("dont", 0.3, -0.1)}>
            STILL ON
          </text>
        </g>
      ) : null}
    </svg>
  );
};

/* ----------------------------------------------------------- NEWS DAM */

const NewsTV: React.FC<{ x: number; y: number; s: number; t: number; o?: number }> = ({ x, y, s, t, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-500} y={-290} width={1000} height={580} rx={26} fill={INK} />
    <rect x={-476} y={-266} width={952} height={532} rx={8} fill="#1F3A5C" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-476 + i * 260} y={-266} width={120} height={532} fill="#FFFFFF" opacity={0.04} />
    ))}
    {/* the chart behind the scientist */}
    <rect x={90} y={-220} width={340} height={210} rx={8} fill="#13263D" stroke={c.creamDim} strokeWidth={3} />
    <line x1={110} y1={-60} x2={410} y2={-60} stroke={c.creamDim} strokeWidth={3} opacity={0.5} />
    <line x1={110} y1={-150} x2={410} y2={-150} stroke={GOLD} strokeWidth={4} strokeDasharray="10 8" />
    <path d="M 110 -40 L 200 -70 L 290 -100 L 400 -140" fill="none" stroke={AMBER} strokeWidth={8} strokeLinecap="round" />
    <Fig x={-170} y={210} s={0.85} pose="point" expr="worried" look="scientist" t={t} seed={17} />
    <rect x={-420} y={110} width={500} height={156} fill="#2B4E73" stroke={INK} strokeWidth={4} />
    <rect x={-476} y={170} width={952} height={72} fill={c.cream} />
    <rect x={-476} y={170} width={160} height={72} fill={GOLD} />
    <text x={-396} y={218} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={32} fill={INK} letterSpacing={3}>
      LIVE
    </text>
    <text x={-290} y={218} fontFamily={fonts.display} fontWeight={700} fontSize={32} fill={c.midnight} letterSpacing={2}>
      SLEEP SCIENTISTS · NOON BRIEFING
    </text>
    <text x={-446} y={-226} fontFamily={fonts.display} fontWeight={700} fontSize={30} fill={c.cream} letterSpacing={2}>
      12:00
    </text>
  </g>
);

const TvPhase: Phase = ({ k, o }) => {
  const { lt, t, B } = k;
  const wall = inOut(clamp((lt - B("every") + 0.1) / 0.7));
  return (
    <g opacity={o}>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        if (i === 4) return null;
        const col = i % 3;
        const row = Math.floor(i / 3);
        const pop = out(clamp((lt - B("every") - 0.25 - ((i * 5) % 9) * 0.05) / 0.35));
        return pop > 0 ? <NewsTV key={i} x={960 + (col - 1) * 340} y={480 + (row - 1) * 210} s={0.31 * pop} t={t + i} /> : null;
      })}
      <NewsTV x={960} y={mix(470, 480, wall)} s={mix(0.92, 0.31, wall)} t={t} />
    </g>
  );
};

const VOL_LOOKS = ["office", "jogger", "dad", "neighbor", "grandpa"];
const VolunteerPhase: Phase = ({ k, o }) => {
  const { lt, t, B, p } = k;
  const prog = clamp((lt - B("l1") + 0.3) / (B("week") - B("l1") + 0.5));
  const day = 1 + Math.round(prog * 6);
  return (
    <g opacity={o}>
      <Txt x={960} y={200} text="VOLUNTEERS · ADENOSINE, MEASURED ALL WEEK" size={34} color={c.creamDim} o={p("measuring", 0.4, -0.2)} />
      {VOL_LOOKS.map((look, i) => {
        const x = 560 + i * 200;
        const lvl = mix(0.2, 0.86, prog) + Math.sin(i * 2.1) * 0.03;
        return (
          <g key={look}>
            <Fig x={x} y={800} s={0.78} pose="stand" expr="neutral" look={look} t={t} seed={30 + i} />
            <rect x={x - 22} y={300} width={44} height={160} rx={10} fill={c.indigo900} stroke={c.creamDim} strokeWidth={4} />
            <rect x={x - 16} y={454 - 148 * lvl} width={32} height={148 * lvl} rx={6} fill={AMBER} />
          </g>
        );
      })}
      <line x1={500} y1={330} x2={1420} y2={330} stroke={GOLD} strokeWidth={4} strokeDasharray="12 10" opacity={0.7} />
      <Txt x={1440} y={340} text="LIMIT?" size={28} anchor="start" color={GOLD} />
      <Txt x={1600} y={560} text={`DAY ${day}`} size={60} color={c.cream} o={p("l1", 0.4)} />
    </g>
  );
};

const DamPhase: Phase = ({ k, o }) => {
  const { lt, t, B, p } = k;
  const rise = inOut(clamp((lt - B("building") + 0.4) / (B("dam") - B("building") + 1.2)));
  const level = mix(640, 330, rise) + (lt > B("brk") ? Math.sin(lt * 9) * 4 : 0);
  const cr = p("brk", 0.35, -0.05);
  const sx = shake(lt, B("brk"), 14, 0.8);
  const wave = Array.from({ length: 31 }, (_, i) => {
    const x = i * 32;
    return `${i ? "L" : "M"} ${Math.min(x, 940)} ${level + Math.sin(x / 50 + t * 3) * 7}`;
  }).join(" ");
  return (
    <g opacity={o} transform={`translate(${sx} 0)`}>
      {/* water: the sleep you didn't get */}
      <path d={`${wave} L 960 ${level} L 960 780 L 0 780 Z`} fill="#3E7CB8" />
      <path d={wave} fill="none" stroke="#9FD0F0" strokeWidth={6} opacity={0.8} />
      <Txt x={500} y={Math.max(level + 90, 520)} text="SLEEP" size={64} color={c.cream} o={p("gone", 0.4, -0.2)} />
      {/* the dam */}
      <path d="M 930 780 L 960 240 L 1050 240 L 1190 780 Z" fill="#8E8E96" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={950 - i * 2} y1={330 + i * 95} x2={1060 + i * 25} y2={330 + i * 95} stroke="#76767E" strokeWidth={4} />
      ))}
      <Txt x={1062} y={730} text="THE RULE" size={32} color={c.cream} o={p("rule", 0.35, -0.1)} />
      {/* cracks and leaks */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {["M 1000 260 L 1030 330 L 1010 400 L 1060 470", "M 1010 400 L 1070 420 L 1100 490", "M 1060 470 L 1050 560 L 1110 620"].map((d, i) => (
          <path key={i} d={d} stroke={INK} strokeWidth={8} pathLength={1} strokeDasharray={`${clamp(cr * 1.5 - i * 0.25)} 1`} />
        ))}
        {[
          [1100, 490],
          [1110, 620],
          [1060, 470],
        ].map(([x, y], i) => {
          const q = clamp((lt - B("brk") - 0.2 - i * 0.15) / 0.4);
          return q > 0 ? <path key={`j${i}`} d={`M ${x} ${y} q ${60 + i * 20} ${-20 - i * 10} ${120 + i * 40} ${80 + (780 - y) * 0.5}`} stroke="#6FB3E6" strokeWidth={10 - i * 2} opacity={q} strokeDasharray={`${20 + 10 * Math.sin(lt * 20)} 10`} /> : null;
        })}
      </g>
      {/* the town below */}
      {[1300, 1430, 1560, 1690].map((x, i) => (
        <g key={x}>
          <rect x={x} y={700 - (i % 2) * 30} width={100} height={80 + (i % 2) * 30} fill={[w.sand, w.sage, w.slate, w.apricot][i]} stroke={INK} strokeWidth={4} />
          <path d={`M ${x - 10} ${700 - (i % 2) * 30} L ${x + 50} ${650 - (i % 2) * 30} L ${x + 110} ${700 - (i % 2) * 30} Z`} fill={w.rust} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={x + 38} y={730} width={24} height={30} fill={c.creamGlow} />
        </g>
      ))}
      <line x1={0} y1={782} x2={1920} y2={782} stroke={INK} strokeWidth={6} />
      <Txt x={1510} y={600} text="EVERYONE" size={30} color={c.creamDim} o={p("l2", 0.4, 1)} />
    </g>
  );
};

const GRID = Array.from({ length: 24 }, (_, i) => ({ x: 330 + (i % 8) * 180, y: 300 + Math.floor(i / 8) * 150 }));
const SyncPhase: Phase = ({ k, o }) => {
  const { lt, t, B, p } = k;
  const prog = clamp((lt - B("l4") - 0.4) / (B("second2") - B("l4") - 0.4));
  const flash = clamp(1 - (lt - B("second2")) / 0.8) * (lt >= B("second2") ? 1 : 0);
  const hit = lt >= B("second2");
  return (
    <g opacity={o}>
      <Txt x={960} y={170} text="EVERY BRAIN ON EARTH" size={36} color={c.creamDim} o={p("brain", 0.4, -0.2)} />
      {GRID.map((g, i) => (
        <g key={i}>
          {hit ? <circle cx={g.x} cy={g.y} r={70} fill={GOLD} opacity={0.15 + 0.35 * flash} /> : null}
          <Brain x={g.x} y={g.y} s={0.17} level={mix(0.04, 0.95, prog)} t={t + i * 0.3} />
        </g>
      ))}
      {/* one shared timeline */}
      <g opacity={p("same", 0.4, -0.3)}>
        <rect x={360} y={760} width={1200} height={22} rx={11} fill={c.indigo700} />
        <rect x={360} y={760} width={1200 * prog} height={22} rx={11} fill={AMBER} />
        <circle cx={360} cy={771} r={16} fill={c.mint} stroke={INK} strokeWidth={4} />
        <Txt x={360} y={740} text="SAME START" size={28} color={c.mint} />
        <line x1={1560} y1={740} x2={1560} y2={800} stroke={GOLD} strokeWidth={6} opacity={p("limit", 0.3, -0.2)} />
        <Txt x={1560} y={730} text="SAME LIMIT" size={28} color={GOLD} o={p("limit", 0.3, -0.2)} />
      </g>
    </g>
  );
};

const FOLK = Array.from({ length: 30 }, (_, i) => ({ x: 150 + i * 56 + (rnd(i, 51) - 0.5) * 16, skin: ["#F3D3B8", "#E8BE98", "#C98F66", "#9A6444", "#6B4330"][i % 5], h: 26 + rnd(i, 52) * 10 }));
const CountdownPhase: Phase = ({ k, o }) => {
  const { lt, B, p } = k;
  const left = Math.max(0, 12 * 3600 - Math.max(0, lt - B("tonight")));
  const hh = String(Math.floor(left / 3600)).padStart(2, "0");
  const mm = String(Math.floor((left % 3600) / 60)).padStart(2, "0");
  const ss = String(Math.floor(left % 60)).padStart(2, "0");
  const once = lt >= B("once");
  const z = out(p("once", 0.3));
  return (
    <g opacity={o}>
      <Txt x={960} y={230} text="UNTIL MIDNIGHT" size={40} color={c.creamDim} o={p("midnight", 0.35, -0.2)} />
      <g opacity={p("tonight", 0.3, -0.25)}>
        <rect x={560} y={270} width={800} height={230} rx={28} fill={INK} stroke={GOLD} strokeWidth={6} />
        <text x={960} y={440} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={170} fill={GOLD} letterSpacing={6} style={{ fontVariantNumeric: "tabular-nums" }}>
          {`${hh}:${mm}:${ss}`}
        </text>
      </g>
      <Txt x={960} y={570} text="DAY 7 · 00:00 · EXACTLY 7 DAYS" size={32} color={c.cream} o={p("seven", 0.35, -0.2)} />
      {/* everyone, all at once */}
      <g opacity={p("l7", 0.5, -0.2)}>
        {FOLK.map((f, i) => (
          <g key={i}>
            <rect x={f.x - 12} y={800 - f.h - 28} width={24} height={f.h + 28} rx={10} fill={[w.denim, w.sage, w.slate, w.teal, w.sand][i % 5]} />
            <circle cx={f.x} cy={800 - f.h - 46} r={18} fill={f.skin} stroke={INK} strokeWidth={3} />
            {once ? (
              <path d={`M ${f.x - 9} ${800 - f.h - 46} q 4 4 8 0 M ${f.x + 2} ${800 - f.h - 46} q 4 4 8 0`} fill="none" stroke={INK} strokeWidth={2.5} />
            ) : (
              <>
                <circle cx={f.x - 5} cy={800 - f.h - 48} r={2.6} fill={INK} />
                <circle cx={f.x + 5} cy={800 - f.h - 48} r={2.6} fill={INK} />
              </>
            )}
            {once ? (
              <text x={f.x + 10} y={800 - f.h - 72 - z * 12} fontFamily={fonts.display} fontWeight={700} fontSize={26} fill={c.mint} opacity={z}>
                z
              </text>
            ) : null}
          </g>
        ))}
        <Txt x={960} y={636} text="FOR EVERYONE" size={36} color={c.mint} o={p("everyone", 0.3, -0.1)} />
      </g>
    </g>
  );
};

export const NewsDamDiagram: React.FC<OverlayTime & { t: number; beats: Beats }> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const B = k.B;
  const all = clamp(Math.min(lt / 0.4, life / 0.4));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: all }}>
      <Phases
        k={k}
        list={[
          [TvPhase, -1, B("l1") - 0.1],
          [VolunteerPhase, B("l1") - 0.5, B("l2") - 0.1],
          [DamPhase, B("l2") - 0.5, B("l4") - 0.1],
          [SyncPhase, B("l4") - 0.5, B("l6") - 0.1],
          [CountdownPhase, B("l6") - 0.5, 1e6],
        ]}
      />
    </svg>
  );
};

/* --------------------------------------------------------------- DROP */
/* The prediction (opaque board over the 3D street, wiped away on L3 to reveal the convoy of buses). */

const Stairs: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <path d={`M ${x - 200} ${y} L ${x - 200} ${y - 40} L ${x - 120} ${y - 40} L ${x - 120} ${y - 80} L ${x - 40} ${y - 80} L ${x - 40} ${y - 120} L ${x + 40} ${y - 120} L ${x + 40} ${y - 160} L ${x + 120} ${y - 160} L ${x + 120} ${y - 200} L ${x + 200} ${y - 200} L ${x + 200} ${y} Z`} fill={w.sand} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
);

export const DropDiagram: React.FC<OverlayTime & { t: number; beats: Beats }> = ({ lt, life, t, beats }) => {
  const u = useUid();
  const k = ctx(lt, t, beats);
  const { B, p } = k;
  const wipe = inOut(p("l3", 0.7, -0.5));
  if (wipe >= 1) return null;
  const all = clamp(Math.min(lt / 0.3, life / 0.3));
  const ph0 = win(lt, -1, B("l1") - 0.1);
  const ph1 = win(lt, B("l1") - 0.5, B("l2") - 0.1);
  const ph2 = win(lt, B("l2") - 0.5, 1e6);
  const fall = inOut(clamp((lt - B("drop")) / 0.35));
  const panels = [
    { key: "wheel", label: "AT THE WHEEL", x: 400 },
    { key: "stairs", label: "ON THE STAIRS", x: 960 },
    { key: "street", label: "IN THE STREET", x: 1520 },
  ];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: all }}>
      <defs>
        <radialGradient id={`dropBg${u}`} cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor={c.indigo800} />
          <stop offset="100%" stopColor={c.indigo900} />
        </radialGradient>
      </defs>
      <g transform={`translate(0 ${-1080 * wipe})`}>
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#dropBg${u})`} />
        <rect x={0} y={1060} width={1920} height={20} fill={c.mint} opacity={wipe > 0 ? 0.8 : 0} />
        {ph0 > 0 ? (
          <g opacity={ph0}>
            <Txt x={960} y={420} text="SLEEP IS COMING BACK" size={70} color={c.cream} o={p("news", 0.4, -0.9)} />
            <g opacity={p("news", 0.3) * (1 - p("isnt", 0.25))}>
              <circle cx={960} cy={560} r={60} fill={c.mint} stroke={INK} strokeWidth={6} />
              <path d="M 930 562 L 952 586 L 994 536" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <g opacity={p("isnt", 0.15)} transform={`translate(960 580) rotate(-6) scale(${2 - out(p("isnt", 0.2))})`}>
              <rect x={-230} y={-62} width={460} height={124} rx={18} fill="none" stroke={GOLD} strokeWidth={10} />
              <text x={0} y={30} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={84} fill={GOLD} letterSpacing={6}>
                IT ISN'T
              </text>
            </g>
          </g>
        ) : null}
        {ph1 > 0 ? (
          <g opacity={ph1}>
            {/* the gentle way: into bed (struck out) */}
            <g opacity={p("l1", 0.4)}>
              <rect x={300} y={560} width={420} height={70} rx={14} fill={w.teal} stroke={INK} strokeWidth={5} />
              <rect x={310} y={520} width={120} height={46} rx={20} fill={c.cream} stroke={INK} strokeWidth={4} />
              <g transform="translate(390 548) rotate(-90)">
                <Fig x={0} y={0} s={0.5} pose="stand" expr="sleep" look="office" t={t} seed={41} />
              </g>
              <rect x={300} y={630} width={22} height={70} fill="#5E452F" />
              <rect x={698} y={630} width={22} height={70} fill="#5E452F" />
              <Txt x={510} y={790} text="DRIFT OFF GENTLY" size={38} color={c.creamDim} />
              <rect x={330} y={778} width={360 * out(p("gently", 0.35))} height={8} rx={4} fill={GOLD} />
            </g>
            {/* the real way: down where they stand */}
            <g opacity={p("drop", 0.3, -0.6)}>
              <g transform={`rotate(${-88 * fall} 1400 720)`}>
                <Fig x={1400} y={720} s={0.8} pose={fall > 0.5 ? "stand" : "relaxed"} expr={fall > 0.2 ? "sleep" : "neutral"} look="jogger" t={t} seed={43} />
              </g>
              <line x1={1150} y1={724} x2={1650} y2={724} stroke={c.creamDim} strokeWidth={5} />
              {fall >= 1
                ? [0, 1, 2].map((i) => <line key={i} x1={1180 + i * 40} y1={690 - i * 6} x2={1150 + i * 40} y2={650 - i * 6} stroke={GOLD} strokeWidth={6} strokeLinecap="round" opacity={1 - p("drop", 0.6, 0.4)} />)
                : null}
              <Txt x={1400} y={790} text="WHEREVER THEY ARE" size={38} color={GOLD} o={p("drop", 0.3, 0.3)} />
            </g>
          </g>
        ) : null}
        {ph2 > 0 ? (
          <g opacity={ph2}>
            {panels.map((pn, i) => {
              const pop = out(p(pn.key, 0.4, -0.15));
              if (pop <= 0) return null;
              const cx = pn.x;
              const doze = p(pn.key, 0.8, 0.2);
              return (
                <g key={pn.key} opacity={pop} transform={`translate(${cx} 480) scale(${0.86 + 0.14 * pop}) translate(${-cx} -480)`}>
                  <rect x={cx - 250} y={250} width={500} height={460} rx={26} fill={c.indigo700} stroke={c.indigo400} strokeWidth={4} />
                  {i === 0 ? (
                    <g>
                      <rect x={cx - 240} y={600} width={480} height={90} fill="#2E3138" />
                      <g transform={`rotate(${4 * doze} ${cx} 640)`}>
                        <Car x={cx} y={640} col={w.sage} driver />
                      </g>
                      <Txt x={cx + 70} y={480 - doze * 20} text="z" size={46} color={c.creamDim} o={doze} />
                    </g>
                  ) : null}
                  {i === 1 ? (
                    <g>
                      <Stairs x={cx} y={690} />
                      <Fig x={cx - 10} y={570} s={0.55} pose="sitSleep" expr="sleep" look="dad" t={t} seed={44} />
                      <Txt x={cx + 60} y={390 - doze * 20} text="z" size={46} color={c.creamDim} o={doze} />
                    </g>
                  ) : null}
                  {i === 2 ? (
                    <g>
                      <rect x={cx - 240} y={560} width={480} height={130} fill="#2E3138" />
                      {[0, 1, 2, 3, 4, 5].map((j) => (
                        <rect key={j} x={cx - 220 + j * 76} y={570} width={44} height={110} fill={c.cream} opacity={0.85} />
                      ))}
                      <g transform={`translate(${cx - 120} 640) rotate(-90)`}>
                        <Fig x={0} y={0} s={0.5} pose="stand" expr="sleep" look="neighbor" t={t} seed={45} />
                      </g>
                      <Txt x={cx + 60} y={520 - doze * 20} text="z" size={46} color={c.creamDim} o={doze} />
                    </g>
                  ) : null}
                  <Txt x={cx} y={232} text={pn.label} size={36} />
                </g>
              );
            })}
            <Txt x={960} y={800} text="WHAT THE SCIENTISTS EXPECT" size={30} color={GOLD} o={p("wheel", 0.4, 0.3)} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------ DILEMMA */

export const DilemmaDiagram: React.FC<OverlayTime & { t: number; beats: Beats }> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const { B, p } = k;
  const all = clamp(Math.min(lt / 0.4, life / 0.4));
  const left = inOut(clamp((lt - B("bed") + 0.1) / (B("way") - B("bed") + 0.3)));
  const right = inOut(clamp((lt - B("theos") + 0.1) / (B("other") - B("theos") + 0.3)));
  // Pip looks the way the line points
  const faceLeft = lt < B("way") - 0.3 ? false : lt < B("other") ? true : lt < B("bed2") ? false : lt < B("friend") ? true : false;
  const sway = lt > B("midnight") ? Math.sin(lt * 5) * 4 * p("midnight", 0.4) : 0;
  const bedGlow = p("bed2", 0.3) * (1 - p("friend", 0.3));
  const friendGlow = p("friend", 0.3);
  const hand = (deg: number, len: number) => ({ x2: 1660 + Math.sin((deg * Math.PI) / 180) * len, y2: 260 - Math.cos((deg * Math.PI) / 180) * len });
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: all }}>
      {/* the road, out from work both ways */}
      <line x1={960} y1={640} x2={mix(960, 300, left)} y2={640} stroke={c.creamDim} strokeWidth={14} strokeLinecap="round" />
      <line x1={960} y1={640} x2={mix(960, 1620, right)} y2={640} stroke={c.creamDim} strokeWidth={14} strokeLinecap="round" />
      <line x1={960} y1={640} x2={mix(960, 300, left)} y2={640} stroke={c.indigo800} strokeWidth={4} strokeDasharray="22 18" />
      <line x1={960} y1={640} x2={mix(960, 1620, right)} y2={640} stroke={c.indigo800} strokeWidth={4} strokeDasharray="22 18" />
      <Txt x={620} y={612} text="3 KM" size={38} o={p("three", 0.3)} />
      <Txt x={1300} y={612} text="3 KM" size={38} o={p("three2", 0.3)} />
      {/* work */}
      <g opacity={p("work", 0.4, -1.2)}>
        <rect x={860} y={330} width={200} height={250} fill={w.slate} stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={884 + (i % 3) * 58} y={356 + Math.floor(i / 3) * 62} width={36} height={40} fill={c.creamGlow} opacity={i === 7 ? 0.3 : 0.9} />
        ))}
        <Txt x={960} y={310} text="WORK" size={32} color={c.creamDim} />
      </g>
      <Fig x={960} y={800} s={0.72} flip={faceLeft} pose="stand" expr={lt > B("l3") ? "worried" : "think"} look="pip" t={t} seed={1} />
      {/* home and bed */}
      <g opacity={p("bed", 0.4, -0.1)}>
        <circle cx={260} cy={560} r={190} fill={c.creamGlow} opacity={0.18 * bedGlow} />
        <path d="M 150 520 L 260 430 L 370 520 Z" fill={w.rust} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={170} y={520} width={180} height={140} fill={w.sand} stroke={INK} strokeWidth={6} />
        <rect x={196} y={560} width={128} height={70} fill={c.creamGlow} stroke={INK} strokeWidth={4} />
        <rect x={210} y={596} width={100} height={22} rx={6} fill={w.teal} />
        <rect x={212} y={584} width={34} height={16} rx={6} fill={c.cream} />
        <Txt x={260} y={720} text="YOUR BED" size={36} color={bedGlow > 0.5 ? c.creamGlow : c.cream} />
      </g>
      {/* Theo's last stop */}
      <g opacity={p("theos", 0.4, -0.1)} transform={`translate(0 ${sway})`}>
        <circle cx={1660} cy={560} r={190} fill={c.mint} opacity={0.18 * friendGlow} />
        <rect x={1776} y={470} width={10} height={190} fill={w.graphite} />
        <rect x={1752} y={450} width={58} height={44} rx={6} fill={GOLD} stroke={INK} strokeWidth={4} />
        <text x={1781} y={481} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={20} fill={INK}>
          N7
        </text>
        <rect x={1510} y={520} width={250} height={120} rx={16} fill="#2F5D62" stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={1590 + i * 54} y={536} width={42} height={46} rx={6} fill={c.creamGlow} opacity={0.85} />
        ))}
        <rect x={1522} y={536} width={56} height={56} rx={6} fill={c.creamGlow} />
        <circle cx={1550} cy={570} r={16} fill={SKIN} stroke={INK} strokeWidth={3} />
        <path d="M 1532 562 Q 1550 540 1568 562 Z" fill={c.mintDeep} stroke={INK} strokeWidth={3} />
        {[1550, 1720].map((x) => (
          <circle key={x} cx={x} cy={644} r={20} fill={INK} />
        ))}
        <Txt x={1660} y={720} text="THEO'S LAST STOP" size={34} color={friendGlow > 0.5 ? c.mint : c.cream} />
      </g>
      {/* if he's still at the wheel at midnight */}
      <g opacity={p("wheel", 0.4, -0.2)}>
        <circle cx={1660} cy={260} r={70} fill={c.cream} stroke={GOLD} strokeWidth={8} />
        <line x1={1660} y1={260} {...hand(0, 50)} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={1660} y1={260} {...hand(-4, 36)} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <Txt x={1780} y={290} text="!" size={90} color={GOLD} o={p("midnight", 0.25) * (0.6 + 0.4 * Math.abs(Math.sin(lt * 6)))} />
        <Txt x={1660} y={380} text="MIDNIGHT" size={30} color={GOLD} o={p("midnight", 0.3)} />
      </g>
      <Txt x={960} y={180} text="ONLY TIME FOR ONE" size={60} color={GOLD} o={p("one", 0.3, -0.25)} />
    </svg>
  );
};

/* ------------------------------------------------------------ MIDNIGHT: the dream */
/**
 * dream: a thought bubble over the two of them asleep on the bench (camera through the bus door, heads at
 * x ~700..1180, tops at y ~480; the bubble sits top right, its trail rising from Pip's cap):
 * the first dream in a week. Two 11-year-olds on a hill under the stars, one pointing at a shooting star.
 * Beats: dream.
 */
export const DreamDiagram: React.FC<OverlayTime & { t: number; beats: Beats }> = ({ lt, life, t, beats }) => {
  const u = useUid();
  const k = ctx(lt, t, beats);
  const { B, p } = k;
  const all = clamp(life / 0.5);
  const bub = out(p("dream", 0.7, -0.35));
  const cx = 1460;
  const cy = 290;
  const rx = 360;
  const ry = 190;
  // a cloud edge: puffs round the ellipse
  const puffs = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return { x: cx + Math.cos(a) * rx * 0.94, y: cy + Math.sin(a) * ry * 0.92, r: 52 + rnd(i, 3) * 22 };
  });
  const shoot = clamp((lt - B("dream") - 0.7) / 0.9);
  const sx = mix(cx + 260, cx - 120, out(shoot));
  const sy = mix(cy - 170, cy - 60, out(shoot));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: all }}>
      <defs>
        <clipPath id={`dreamClip${u}`}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
          {puffs.map((q, i) => (
            <circle key={i} cx={q.x} cy={q.y} r={q.r - 10} />
          ))}
        </clipPath>
        <linearGradient id={`dreamSky${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0B1A3A" />
          <stop offset="70%" stopColor="#1E3A66" />
          <stop offset="100%" stopColor="#35557E" />
        </linearGradient>
      </defs>
      {bub > 0 ? (
        <g opacity={bub} transform={`translate(${cx} ${cy}) scale(${0.75 + 0.25 * bub}) translate(${-cx} ${-cy})`}>
          {/* the trail down to the bench */}
          <circle cx={1030} cy={445} r={11} fill={c.cream} stroke={INK} strokeWidth={4} />
          <circle cx={1072} cy={402} r={17} fill={c.cream} stroke={INK} strokeWidth={4} />
          {puffs.map((q, i) => (
            <circle key={i} cx={q.x} cy={q.y} r={q.r} fill={c.cream} stroke={INK} strokeWidth={6} />
          ))}
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={c.cream} />
          <g clipPath={`url(#dreamClip${u})`}>
            <rect x={cx - rx - 100} y={cy - ry - 100} width={2 * rx + 200} height={2 * ry + 200} fill={`url(#dreamSky${u})`} />
            {Array.from({ length: 46 }, (_, i) => {
              const x = cx - rx - 60 + rnd(i, 11) * (2 * rx + 120);
              const y = cy - ry - 40 + rnd(i, 12) * ry * 1.3;
              const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + rnd(i, 13) * 2) + i);
              return <circle key={i} cx={x} cy={y} r={2 + rnd(i, 14) * 3} fill="#FFF3D6" opacity={tw} />;
            })}
            <circle cx={cx + 250} cy={cy - 110} r={34} fill="#F4EBD0" />
            {shoot > 0 && shoot < 1 ? (
              <line x1={sx} y1={sy} x2={sx + 90 * (1 - shoot * 0.4)} y2={sy - 24 * (1 - shoot * 0.4)} stroke="#FFF3D6" strokeWidth={5} strokeLinecap="round" opacity={Math.sin(shoot * Math.PI)} />
            ) : null}
            {/* the hill */}
            <path d={`M ${cx - rx - 80} ${cy + 150} Q ${cx - 40} ${cy + 40} ${cx + rx + 80} ${cy + 170} L ${cx + rx + 80} ${cy + ry + 100} L ${cx - rx - 80} ${cy + ry + 100} Z`} fill="#24442F" />
            <path d={`M ${cx - rx - 80} ${cy + 150} Q ${cx - 40} ${cy + 40} ${cx + rx + 80} ${cy + 170}`} fill="none" stroke="#3E6A48" strokeWidth={6} />
            {/* the two of you at eleven, looking up */}
            <Fig x={cx - 120} y={cy + 150} s={0.62} pose="floorSit" expr="awe" look="pip" t={t} seed={3} />
            <Fig x={cx + 70} y={cy + 140} s={0.58} pose={lt > B("dream") + 0.55 ? "sitPoint" : "floorSit"} expr="happy" look="theo" t={t} seed={5} />
          </g>
        </g>
      ) : null}
    </svg>
  );
};

/* ------------------------------------------------------------ RIPPLE REPORT: the real numbers */
/** a side-view dolphin, nose to the right, about 300 wide at s 1 (origin mid-body) */
const Dolphin: React.FC<{ x: number; y: number; s?: number; eye: number }> = ({ x, y, s = 1, eye }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -150 6 C -110 -40 -20 -62 60 -50 C 100 -44 130 -30 150 -12 L 186 -6 C 190 2 184 8 172 8 L 140 10 C 100 34 20 44 -60 34 C -100 28 -130 22 -150 18 Z" fill="#6F8FA8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -130 22 C -100 28 -40 36 20 38 C 70 38 110 26 140 10" fill="none" stroke="#C9D6DE" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
    <path d="M -10 -56 C 0 -96 30 -110 40 -112 C 34 -90 34 -70 40 -52 Z" fill="#5D7C94" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -148 10 L -200 -26 C -192 0 -194 14 -206 40 Z" fill="#5D7C94" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 20 26 L 0 60 L 50 32 Z" fill="#5D7C94" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {/* the eye: open (a dark pupil with a glint) or shut (a line) */}
    {eye > 0.5 ? (
      <g>
        <circle cx={112} cy={-14} r={10} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
        <circle cx={115} cy={-14} r={6} fill={INK} />
        <circle cx={117} cy={-17} r={2} fill="#FFFFFF" />
      </g>
    ) : (
      <path d="M 102 -14 Q 112 -8 122 -14" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    )}
  </g>
);

/**
 * reportSleep: a column down the right of the Ripple Report (the report panel and its answer pills fill x < 1390):
 *   the 1964 student: a sleep clock filling to 14 h 40 min over the bed → a dolphin under its brain seen from
 *   above, one half asleep, one eye open → the three answers (grid, memories, friendships) lighting in turn →
 *   you, waving at the comments.
 * Beats: student, eleven, slept, hours, dolphins, half, eye, open, so, grid, memories, friendships, tell.
 */
export const ReportSleepDiagram: React.FC<OverlayTime & { t: number; beats: Beats }> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const { B, p } = k;
  const all = clamp(Math.min(lt / 0.4, life / 0.4));
  const cx = 1640;
  const oA = win(lt, B("student") - 0.3, B("dolphins") - 0.2, 0.35);
  const oB = win(lt, B("dolphins") - 0.25, B("so") - 0.2, 0.35);
  const oC = win(lt, B("so") - 0.25, 1e6, 0.35);
  // the sleep clock: 0 → 14 h 40 min across "slept … hours"
  const fill = inOut(clamp((lt - B("slept")) / (B("hours") + 0.2 - B("slept"))));
  const mins = Math.round(fill * 880);
  const ang = (fill * 880 * Math.PI * 2) / 720; // a 12-hour face: once round and on to 2:40
  const arc = (a0: number, a1: number, r: number) => {
    const p0 = [Math.sin(a0) * r, -Math.cos(a0) * r];
    const p1 = [Math.sin(a1) * r, -Math.cos(a1) * r];
    return `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p1[0]} ${p1[1]}`;
  };
  const half = p("half", 0.5, -0.2);
  const eye = lt > B("eye") - 0.1 ? 1 : 0;
  const bob = Math.sin(t * 2.2) * 6;
  const pipO = p("tell", 0.35, -0.25);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: all }}>
      {oA > 0 ? (
        <g opacity={oA}>
          <Txt x={cx} y={175} text="1964 · 11 DAYS AWAKE" size={30} color={AMBER} o={p("eleven", 0.3, -0.3)} />
          {/* the clock */}
          <g transform={`translate(${cx} 370)`}>
            <circle r={130} fill={c.indigo800} stroke={c.cream} strokeWidth={6} />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <line key={i} x1={Math.sin(a) * 110} y1={-Math.cos(a) * 110} x2={Math.sin(a) * 122} y2={-Math.cos(a) * 122} stroke={c.creamDim} strokeWidth={4} />;
            })}
            {fill > 0 ? <path d={arc(0, Math.min(ang, Math.PI * 2 - 0.001), 94)} fill="none" stroke={w.teal} strokeWidth={20} strokeLinecap="round" opacity={0.9} /> : null}
            {ang > Math.PI * 2 ? <path d={arc(0, ang - Math.PI * 2, 70)} fill="none" stroke={GOLD} strokeWidth={16} strokeLinecap="round" /> : null}
            <line x1={0} y1={0} x2={Math.sin(ang) * 82} y2={-Math.cos(ang) * 82} stroke={c.cream} strokeWidth={7} strokeLinecap="round" />
            <circle r={8} fill={c.cream} />
          </g>
          <Txt x={cx} y={560} text={`${Math.floor(mins / 60)} H ${String(mins % 60).padStart(2, "0")} MIN`} size={44} color={GOLD} o={p("slept", 0.3, -0.2)} />
          <Txt x={cx} y={602} text="ASLEEP" size={26} color={c.creamDim} o={p("slept", 0.3, -0.2)} />
          {/* the bed, and the student fast asleep */}
          <g transform={`translate(${cx - 150} 0)`}>
            <rect x={0} y={790} width={300} height={40} rx={10} fill="#8C6A48" stroke={INK} strokeWidth={5} />
            <rect x={0} y={720} width={24} height={140} rx={6} fill="#6B4E36" stroke={INK} strokeWidth={4} />
            <rect x={8} y={758} width={286} height={36} rx={14} fill={c.cream} stroke={INK} strokeWidth={4} />
            <rect x={26} y={740} width={62} height={28} rx={12} fill="#F4EBD0" stroke={INK} strokeWidth={3} />
            <g transform="rotate(-90 160 764)">
              <Fig x={160} y={764} s={0.38} pose="lie" expr="sleep" look="crowd" t={t} seed={17} />
            </g>
            <rect x={110} y={756} width={186} height={34} rx={12} fill={w.denim} stroke={INK} strokeWidth={4} />
            {[0, 1, 2].map((i) => {
              const ph = (lt * 0.6 + i / 3) % 1;
              return <Txt key={i} x={70 + ph * 50 + i * 10} y={700 - ph * 80} text="z" size={30 + i * 6} color={c.cream} o={Math.sin(ph * Math.PI) * p("slept", 0.4, -0.2)} />;
            })}
          </g>
        </g>
      ) : null}
      {oB > 0 ? (
        <g opacity={oB}>
          {/* the brain from above: two halves */}
          <g transform={`translate(${cx} 300) scale(0.8)`}>
            <path d="M -8 -130 C -110 -130 -190 -70 -190 10 C -190 90 -120 140 -8 140 Z" fill={half > 0.5 ? "#2A3558" : c.cream} stroke={INK} strokeWidth={6} />
            <path d="M 8 -130 C 110 -130 190 -70 190 10 C 190 90 120 140 8 140 Z" fill={c.cream} stroke={INK} strokeWidth={6} />
            {[-1, 1].map((sd) =>
              [0, 1, 2].map((i) => <path key={`${sd}${i}`} d={`M ${sd * 40} ${-80 + i * 70} q ${sd * 50} -20 ${sd * 110} 10`} fill="none" stroke={sd < 0 && half > 0.5 ? "#3E4A70" : "#C9B99E"} strokeWidth={6} strokeLinecap="round" />),
            )}
            {half > 0
              ? [0, 1].map((i) => {
                  const ph = (lt * 0.5 + i / 2) % 1;
                  return <Txt key={i} x={-130 - ph * 40} y={-120 - ph * 60} text="z" size={40} color={c.cream} o={Math.sin(ph * Math.PI) * half} />;
                })
              : null}
          </g>
          <Txt x={cx - 80} y={450} text="ASLEEP" size={28} color={c.creamDim} o={half} />
          <Txt x={cx + 80} y={450} text="AWAKE" size={28} color={GOLD} o={half} />
          {/* the water and the dolphin */}
          <rect x={1410} y={600} width={460} height={240} rx={30} fill="#1F4E6E" opacity={0.85} />
          <path d={`M 1410 ${612 + Math.sin(t * 2) * 4} q 29 -14 58 0 t 58 0 t 58 0 t 58 0 t 58 0 t 58 0 t 58 0 t 58 0`} fill="none" stroke="#8FC3DC" strokeWidth={5} opacity={0.7} />
          <Dolphin x={cx - 10} y={730 + bob} s={0.95} eye={eye} />
          <Txt x={cx} y={560} text="ONE EYE OPEN" size={30} color={GOLD} o={p("open", 0.3, -0.25)} />
        </g>
      ) : null}
      {oC > 0 ? (
        <g opacity={oC}>
          <Txt x={cx} y={175} text="WHAT BREAKS FIRST?" size={34} color={GOLD} o={p("so", 0.4, -0.2)} />
          {/* the three answers, lighting in turn (dimmed while you ask) */}
          {[
            { key: "grid", y: 290, label: "THE GRID", l: "A" },
            { key: "memories", y: 450, label: "MEMORIES", l: "B" },
            { key: "friendships", y: 610, label: "FRIENDSHIPS", l: "C" },
          ].map((o, i) => {
            const on = p(o.key, 0.3, -0.15);
            return (
              <g key={i} opacity={(0.35 + 0.65 * on) * (1 - 0.5 * pipO)}>
                <g transform={`translate(1500 ${o.y}) scale(${0.92 + 0.08 * on})`}>
                  <circle r={66} fill={c.indigo800} stroke={on > 0.5 ? w.teal : c.indigo400} strokeWidth={5} />
                  {o.key === "grid" ? (
                    <g stroke={c.cream} strokeWidth={5} fill="none" strokeLinejoin="round" transform="scale(0.6)">
                      <path d="M -40 80 L -12 -70 L 12 -70 L 40 80 M -26 10 L 26 10 M -32 45 L 32 45 M -60 -40 L 60 -40 M -48 -70 L 48 -70" />
                    </g>
                  ) : null}
                  {o.key === "memories" ? <Brain x={0} y={4} s={0.16} t={t} /> : null}
                  {o.key === "friendships" ? (
                    <g>
                      <Fig x={-20} y={50} s={0.22} pose="stand" expr="happy" look="pip" t={t} seed={2} />
                      <Fig x={22} y={50} s={0.22} pose="stand" expr="happy" look="theo" t={t} seed={4} flip />
                    </g>
                  ) : null}
                </g>
                <Txt x={1590} y={o.y + 2} text={o.l} size={30} color={w.teal} anchor="start" />
                <Txt x={1626} y={o.y + 2} text={o.label} size={30} color={on > 0.5 ? c.cream : c.creamDim} anchor="start" />
              </g>
            );
          })}
          {/* you, asking the comments */}
          <g opacity={pipO}>
            <Fig x={cx - 40} y={930} s={0.5} pose="wave" expr="happy" look="pip" t={t} seed={1} />
            <rect x={cx + 40} y={720} width={160} height={90} rx={24} fill={c.cream} stroke={INK} strokeWidth={5} />
            <path d={`M ${cx + 60} 806 L ${cx + 44} 836 L ${cx + 90} 808 Z`} fill={c.cream} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={cx + 82 + i * 38} cy={765} r={10} fill={INK} opacity={0.4 + 0.6 * Math.max(0, Math.sin(t * 5 - i))} />
            ))}
          </g>
        </g>
      ) : null}
    </svg>
  );
};
