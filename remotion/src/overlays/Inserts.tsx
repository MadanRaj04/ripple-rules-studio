import React from "react";
import { useUid } from "../world/uid";
import { Easing, random } from "remotion";
import { palette as c, wardrobe as w } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { SKIN } from "../character/looks";
import { PropShape } from "../world/props";
import type { PropKind } from "../engine/types";

/**
 * INSERT SHOTS — the cutaways that give a video "coverage": a hard cut to a close-up of a hand,
 * a phone screen, an object, a newspaper, or a top-down view, while the narration keeps going.
 * Top explainer channels cut like this every few seconds; it resets the viewer's attention.
 *
 * Each shot is a full 1920×1080 SVG with its own shallow-focus background and a slow camera drift.
 */

export type InsertShot = "phone" | "clock" | "grab" | "object" | "topdown" | "headline" | "paper";
export type InsertTone = "warm" | "cool" | "day" | "night" | "dusk";
export type InsertProps = {
  shot: InsertShot;
  lt: number;
  life: number;
  t: number;
  title?: string;
  text?: string;
  /** phone screen: map | news | message | call */
  screen?: "map" | "news" | "message" | "call";
  /** call screen: seconds into the insert when the call is answered (ringing stops, a timer runs) */
  answer?: number;
  /** object shot: which prop */
  prop?: PropKind;
  tone?: InsertTone;
  /** zero-g: things drift instead of resting */
  zeroG?: boolean;
};

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const TONES: Record<InsertTone, [string, string, string]> = {
  warm: ["#F2C9A0", "#C98A62", "#FFE6C4"],
  cool: ["#A9C3D9", "#5E7C9C", "#E4F0FA"],
  day: ["#BFD8EC", "#7FA6C8", "#FFF6DF"],
  night: ["#1F2A44", "#0E1424", "#FFD59A"],
  dusk: ["#E7A07E", "#8E5A6A", "#FFD2A8"],
};

/** out-of-focus background: soft gradient + big bokeh discs */
const Backdrop: React.FC<{ tone: InsertTone; t: number; seed: string }> = ({ tone, t, seed }) => {
  const u = useUid();
  const [a, b, glow] = TONES[tone];
  return (
    <g>
      <defs>
        <radialGradient id={`ib${seed}${u}`} cx="45%" cy="40%" r="80%">
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </radialGradient>
        <filter id={`ibb${seed}${u}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={18} />
        </filter>
      </defs>
      <rect x={-100} y={-100} width={2120} height={1280} fill={`url(#ib${seed}${u})`} />
      <g filter={`url(#ibb${seed}${u})`}>
        {Array.from({ length: 14 }).map((_, i) => (
          <circle
            key={i}
            cx={random(`${seed}x${i}`) * 1920 + Math.sin(t * 0.3 + i) * 30}
            cy={random(`${seed}y${i}`) * 1080 + Math.cos(t * 0.25 + i) * 20}
            r={50 + random(`${seed}r${i}`) * 120}
            fill={glow}
            opacity={0.18 + random(`${seed}o${i}`) * 0.25}
          />
        ))}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ shared: hands */

/** a cartoon mitten hand (fingers closed around something), pointing up. Pip = cream, no sleeve. */
const Hand: React.FC<{ skin: string; shade: string; sleeve?: string; grip?: number }> = ({ skin, shade, sleeve, grip = 1 }) => (
  <g>
    <rect x={-70} y={40} width={140} height={700} rx={70} fill={sleeve ?? skin} />
    {sleeve ? <rect x={-78} y={40} width={156} height={46} rx={20} fill={shade} opacity={0.35} /> : null}
    <ellipse cx={0} cy={0} rx={98} ry={88} fill={skin} />
    {/* fingers wrap */}
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-88 + i * 44} y={-86 + (1 - grip) * 20} width={40} height={70} rx={20} fill={skin} stroke={shade} strokeWidth={3} />
    ))}
    {/* thumb */}
    <ellipse cx={-92} cy={10} rx={30} ry={52} fill={skin} stroke={shade} strokeWidth={3} transform="rotate(-25 -92 10)" />
  </g>
);

/* ------------------------------------------------------------------ PHONE */

const Phone: React.FC<InsertProps> = ({ lt, t, title, text, screen = "news", tone = "warm", answer }) => {
  const u = useUid();
  const inP = ease(clamp(lt / 0.5));
  const y = 560 + (1 - inP) * 500 + Math.sin(t * 1.4) * 6;
  const rot = -6 + Math.sin(t * 0.9) * 1.5 + (1 - inP) * 8;
  const W = 520;
  const H = 960;
  const sx = -W / 2 + 26;
  const sy = -H / 2 + 70;
  const sw = W - 52;
  const sh = H - 150;
  return (
    <g>
      <Backdrop tone={tone} t={t} seed="ph" />
      <g transform={`translate(960 ${y}) rotate(${rot})`}>
        <rect x={-W / 2 - 10} y={-H / 2 + 20} width={W + 20} height={H} rx={70} fill="#000000" opacity={0.25} transform="translate(26 30)" />
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={68} fill="#1B1D24" />
        <rect x={-W / 2 + 8} y={-H / 2 + 8} width={W - 16} height={H - 16} rx={62} fill="#2A2D36" />
        <defs>
          <clipPath id={`phScreen${u}`}>
            <rect x={sx} y={sy} width={sw} height={sh} rx={18} />
          </clipPath>
        </defs>
        <g clipPath={`url(#phScreen${u})`}>
          <rect x={sx} y={sy} width={sw} height={sh} fill={screen === "map" ? "#E9EEE4" : "#F7F5F0"} />
          {screen === "map" ? <MapScreen x={sx} y={sy} w={sw} h={sh} lt={lt} title={title} /> : null}
          {screen === "news" ? <NewsScreen x={sx} y={sy} w={sw} h={sh} lt={lt} title={title} text={text} /> : null}
          {screen === "message" ? <MessageScreen x={sx} y={sy} w={sw} h={sh} lt={lt} title={title} text={text} /> : null}
          {screen === "call" ? <CallScreen x={sx} y={sy} w={sw} h={sh} lt={lt} t={t} title={title} text={text} answer={answer} /> : null}
          {/* glass reflection */}
          <path d={`M ${sx} ${sy} L ${sx + sw * 0.5} ${sy} L ${sx} ${sy + sh * 0.45} Z`} fill="#FFFFFF" opacity={0.06} />
        </g>
        <rect x={-60} y={-H / 2 + 26} width={120} height={22} rx={11} fill="#111216" />
        {/* the hand holding it (Pip's): wraps the lower-left edge, thumb over the frame */}
        <g transform={`translate(${-W / 2 + 10} ${H / 2 - 170}) rotate(-28)`}>
          <Hand skin={c.cream} shade={c.creamDim} />
        </g>
      </g>
    </g>
  );
};

type ScreenP = { x: number; y: number; w: number; h: number; lt: number; title?: string; text?: string };

const MapScreen: React.FC<ScreenP> = ({ x, y, w, h, lt, title }) => {
  const spin = lt < 0.8 ? 0 : (lt - 0.8) * (60 + (lt - 0.8) * 120);
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g>
      <g transform={`rotate(${spin} ${cx} ${cy})`}>
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={`h${i}`} x={cx - 900} y={cy - 700 + i * 110} width={1800} height={i % 3 ? 14 : 30} fill="#FFFFFF" />
        ))}
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={`v${i}`} x={cx - 700 + i * 120} y={cy - 900} width={i % 4 ? 14 : 30} height={1800} fill="#FFFFFF" />
        ))}
        <rect x={cx - 300} y={cy - 420} width={200} height={160} rx={10} fill="#BFDDB0" />
        <rect x={cx + 120} y={cy + 160} width={240} height={180} rx={10} fill="#BFDDB0" />
        <path d={`M ${cx - 900} ${cy + 80} Q ${cx} ${cy - 40} ${cx + 900} ${cy + 140}`} stroke="#9CC9EA" strokeWidth={60} fill="none" />
      </g>
      <circle cx={cx} cy={cy} r={40} fill="#4A8FE7" opacity={0.25 + 0.15 * Math.sin(lt * 6)} />
      <circle cx={cx} cy={cy} r={16} fill="#4A8FE7" stroke="#FFFFFF" strokeWidth={5} />
      {lt > 1.1 ? (
        <g opacity={clamp((lt - 1.1) / 0.2)}>
          <rect x={x + 24} y={y + 24} width={w - 48} height={92} rx={18} fill="#D2463A" />
          <text x={x + w / 2} y={y + 82} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={36} fill="#FFFFFF">
            {(title ?? "GPS signal lost").toUpperCase()}
          </text>
        </g>
      ) : null}
    </g>
  );
};

const wrap = (s: string, n: number) => {
  const out: string[] = [];
  let line = "";
  for (const word of s.split(" ")) {
    if ((line + " " + word).trim().length > n) {
      out.push(line.trim());
      line = word;
    } else line += " " + word;
  }
  if (line.trim()) out.push(line.trim());
  return out;
};

const NewsScreen: React.FC<ScreenP> = ({ x, y, w, h, lt, title = "Gravity switched off worldwide", text }) => (
  <g>
    <rect x={x} y={y} width={w} height={96} fill="#D2463A" />
    <text x={x + 28} y={y + 62} fontFamily={fonts.display} fontWeight={700} fontSize={40} fill="#FFFFFF" letterSpacing={3}>
      BREAKING
    </text>
    <circle cx={x + w - 44} cy={y + 48} r={10} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(lt * 8)} />
    {wrap(title, 16).map((l, i) => (
      <text key={i} x={x + 28} y={y + 180 + i * 62} fontFamily={fonts.display} fontWeight={700} fontSize={54} fill="#1B1D24" opacity={clamp((lt - 0.3 - i * 0.12) / 0.2)}>
        {l}
      </text>
    ))}
    <rect x={x + 28} y={y + 400} width={w - 56} height={240} rx={14} fill="#CFD8E3" />
    <circle cx={x + w / 2} cy={y + 490} r={46} fill="#8A98AA" />
    <rect x={x + w / 2 - 60} y={y + 540} width={120} height={100} rx={40} fill="#8A98AA" />
    {text ? (
      <text x={x + 28} y={y + 690} fontFamily={fonts.body} fontWeight={700} fontSize={30} fill="#4A4F5C">
        {text}
      </text>
    ) : null}
    {[0, 1, 2].map((i) => (
      <rect key={i} x={x + 28} y={y + 720 + i * 34} width={(w - 56) * (i === 2 ? 0.6 : 1)} height={14} rx={7} fill="#D6D9DF" />
    ))}
  </g>
);

const MessageScreen: React.FC<ScreenP> = ({ x, y, w, lt, title = "Theo", text = "where are you?? hold onto something" }) => {
  const msgs = text.split("|");
  return (
    <g>
      <rect x={x} y={y} width={w} height={110} fill="#EDEAE3" />
      <circle cx={x + 70} cy={y + 56} r={32} fill={c.mintDeep} />
      <text x={x + 120} y={y + 70} fontFamily={fonts.display} fontWeight={700} fontSize={38} fill="#1B1D24">
        {title}
      </text>
      {msgs.map((m, i) => {
        const a = clamp((lt - 0.4 - i * 0.7) / 0.18);
        if (a <= 0) return null;
        const lines = wrap(m.trim(), 18);
        const by = y + 160 + i * 170;
        return (
          <g key={i} opacity={a} transform={`translate(0 ${(1 - a) * 20})`}>
            <rect x={x + 26} y={by} width={w - 110} height={40 + lines.length * 44} rx={26} fill="#FFFFFF" stroke="#DDD8CE" strokeWidth={2} />
            {lines.map((l, k) => (
              <text key={k} x={x + 54} y={by + 56 + k * 44} fontFamily={fonts.body} fontWeight={700} fontSize={34} fill="#1B1D24">
                {l}
              </text>
            ))}
          </g>
        );
      })}
    </g>
  );
};

const CallScreen: React.FC<ScreenP & { t: number; answer?: number }> = ({ x, y, w, h, t, lt, title = "Mom", text = "incoming call", answer }) => {
  const live = answer !== undefined && lt >= answer;
  if (live) {
    const secs = Math.floor(lt - (answer ?? 0));
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} fill="#22303F" />
        <circle cx={x + w / 2} cy={y + 300} r={90} fill="#3B4C60" />
        <text x={x + w / 2} y={y + 500} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={56} fill="#FFFFFF">{title}</text>
        <text x={x + w / 2} y={y + 550} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fontSize={30} fill="#7FE0A8">{`00:${String(secs).padStart(2, "0")}`}</text>
        <circle cx={x + w / 2} cy={y + h - 120} r={52} fill="#D2463A" />
      </g>
    );
  }
  return (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#22303F" />
    {[0, 1, 2].map((i) => {
      const p = ((t * 0.8 + i / 3) % 1);
      return <circle key={i} cx={x + w / 2} cy={y + 300} r={90 + p * 120} fill="none" stroke={c.mint} strokeWidth={4} opacity={1 - p} />;
    })}
    <circle cx={x + w / 2} cy={y + 300} r={90} fill="#3B4C60" />
    <text x={x + w / 2} y={y + 500} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={56} fill="#FFFFFF">
      {title}
    </text>
    <text x={x + w / 2} y={y + 550} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fontSize={30} fill="#A9B6C6">
      {text}
    </text>
    <circle cx={x + w / 2 - 110} cy={y + h - 120} r={52} fill="#D2463A" />
    <circle cx={x + w / 2 + 110} cy={y + h - 120} r={52} fill="#3BB273" transform={`rotate(${Math.sin(t * 14) * 6} ${x + w / 2 + 110} ${y + h - 120})`} />
  </g>
  );
};

/* ------------------------------------------------------------------ CLOCK */

const Clock: React.FC<InsertProps> = ({ lt, t, title = "7:00", tone = "warm", zeroG }) => {
  const ring = Math.sin(t * 50) * 4 * clamp(1 - Math.max(0, lt - 2) / 1);
  const drift = zeroG ? -lt * 26 : 0;
  const rot = (zeroG ? lt * 6 : 0) + ring;
  const [hh, mm] = title.split(":").map(Number);
  const ha = ((hh % 12) + (mm || 0) / 60) * 30;
  const ma = (mm || 0) * 6;
  return (
    <g>
      <Backdrop tone={tone} t={t} seed="ck" />
      <g transform={`translate(960 ${600 + drift}) rotate(${rot}) scale(${1 + clamp(lt / 3) * 0.06})`}>
        <ellipse cx={0} cy={330} rx={300} ry={40} fill="#000000" opacity={zeroG ? 0.06 : 0.18} />
        <circle cx={-190} cy={-250} r={90} fill="#C9C2B4" />
        <circle cx={190} cy={-250} r={90} fill="#C9C2B4" />
        <rect x={-10} y={-370} width={20} height={70} fill="#8A8170" />
        <rect x={-210} y={230} width={40} height={90} rx={12} fill="#8A8170" transform="rotate(20 -190 230)" />
        <rect x={170} y={230} width={40} height={90} rx={12} fill="#8A8170" transform="rotate(-20 190 230)" />
        <circle r={300} fill="#D2463A" />
        <circle r={250} fill="#FFF8EC" />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={-5} y={-235} width={10} height={i % 3 ? 22 : 40} rx={5} fill="#1B1D24" transform={`rotate(${i * 30})`} />
        ))}
        <rect x={-9} y={-130} width={18} height={150} rx={9} fill="#1B1D24" transform={`rotate(${ha})`} />
        <rect x={-6} y={-200} width={12} height={220} rx={6} fill="#1B1D24" transform={`rotate(${ma})`} />
        <circle r={18} fill="#D2463A" />
      </g>
      {/* ring lines */}
      {lt < 3
        ? [-1, 1].map((s) =>
            [0, 1, 2].map((k) => (
              <path
                key={`${s}${k}`}
                d={`M ${960 + s * (380 + k * 50)} ${300 + drift} q ${s * 30} 60 0 120`}
                stroke="#FFF8EC"
                strokeWidth={10}
                fill="none"
                strokeLinecap="round"
                opacity={0.5 + 0.5 * Math.sin(t * 20 + k)}
              />
            )),
          )
        : null}
    </g>
  );
};

/* ------------------------------------------------------------------ GRAB */

/**
 * GRAB — a trapeze grip: Theo's hand plunges in from the top right, Pip's open hand reaches up from the
 * bottom left, they meet, and each hand's fingers close around the other's wrist (drawn over it, so the
 * clasp reads at a glance). Then Theo tugs and the grip holds.
 */
const Grab: React.FC<InsertProps> = ({ lt, t, tone = "dusk" }) => {
  const meet = 0.62;
  const p = ease(clamp(lt / meet));
  const after = Math.max(0, lt - meet);
  const close = ease(clamp(after / 0.14));
  const squeeze = after > 0 ? Math.exp(-after * 6) * Math.sin(after * 30) : 0;
  const shake = after > 0 && after < 0.3 ? (random(`gs${Math.floor(lt * 30)}`) - 0.5) * 24 : 0;
  const theo = SKIN.fair;
  // u: from Pip's side (bottom left) toward Theo's side (top right)
  const ang = 52;
  const ux = Math.sin((ang * Math.PI) / 180);
  const uy = -Math.cos((ang * Math.PI) / 180);
  const tug = ease(clamp((after - 0.2) / 0.6)) * 50;
  const mx = 960 + ux * tug + Math.sin(t * 1.3) * 6;
  const my = 540 + uy * tug;
  // before contact: Theo comes in along -u from off screen, Pip drifts away and wobbles
  const theoOff = (1 - p) * 950;
  const pipOff = (1 - p) * -120;
  const wob = (1 - p) * Math.sin(t * 5) * 22;
  const pip = { x: mx - ux * 95 + ux * pipOff + uy * wob, y: my - uy * 95 + uy * pipOff - ux * wob };
  const th = { x: mx + ux * 95 + ux * theoOff, y: my + uy * 95 + uy * theoOff };
  const rotPip = ang + squeeze * 3;
  const rotTheo = ang + 180 - squeeze * 3;
  const tf = (q: { x: number; y: number }, r: number) => `translate(${q.x} ${q.y}) rotate(${r})`;
  return (
    <g transform={`translate(${shake} ${shake * 0.6})`}>
      <Backdrop tone={tone} t={t} seed="gr" />
      <g transform={tf(th, rotTheo)}>
        <GripArm part="arm" skin={theo.limb} shade={theo.limbBack} sleeve={w.slate} close={close} />
      </g>
      <g transform={tf(pip, rotPip)}>
        <GripArm part="arm" skin={c.cream} shade={c.creamDim} close={close} />
      </g>
      {/* fingers last: each hand's fingers wrap over the other's wrist */}
      <g transform={tf(th, rotTheo)}>
        <GripArm part="fingers" skin={theo.limb} shade={theo.limbBack} close={close} />
      </g>
      <g transform={tf(pip, rotPip)}>
        <GripArm part="fingers" skin={c.cream} shade={c.creamDim} close={close} />
      </g>
      {after > 0 && after < 0.5
        ? Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const r1 = 190 + after * 300;
            return (
              <line
                key={i}
                x1={mx + Math.cos(a) * r1}
                y1={my + Math.sin(a) * r1}
                x2={mx + Math.cos(a) * (r1 + 70)}
                y2={my + Math.sin(a) * (r1 + 70)}
                stroke="#FFF8EC"
                strokeWidth={10}
                strokeLinecap="round"
                opacity={1 - after * 2}
              />
            );
          })
        : null}
    </g>
  );
};

/**
 * One arm of the grab, in a frame where the wrist is at (0,0), the forearm runs down (+y) off screen and
 * the hand points up (-y). close 0 = open hand reaching, 1 = fingers wrapped across whatever lies past
 * the palm (the other person's wrist).
 */
const GripArm: React.FC<{ part: "arm" | "fingers"; skin: string; shade: string; sleeve?: string; close: number }> = ({ part, skin, shade, sleeve, close }) => {
  if (part === "arm")
    return (
      <g>
        <rect x={-62} y={-10} width={124} height={1100} rx={62} fill={skin} />
        {sleeve ? <rect x={-80} y={70} width={160} height={1100} rx={40} fill={sleeve} /> : null}
        {sleeve ? <rect x={-84} y={70} width={168} height={40} rx={18} fill="#000000" opacity={0.18} /> : null}
        <ellipse cx={0} cy={-70} rx={80} ry={86} fill={skin} />
        <ellipse cx={0} cy={-70} rx={80} ry={86} fill="none" stroke={shade} strokeWidth={3} opacity={0.6} />
        {/* thumb: out to the side when open, tucked along the far side when closed */}
        <ellipse cx={-86 + close * 10} cy={-60 - close * 70} rx={26} ry={52} fill={skin} stroke={shade} strokeWidth={3} transform={`rotate(${-30 + close * 20} ${-86 + close * 10} ${-60 - close * 70})`} />
      </g>
    );
  const lerp = (a: number, b: number) => a + (b - a) * close;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        // open: four fingers pointing up and fanned; closed: four bands wrapped across the other wrist
        const spread = (i - 1.5) * 9 * (1 - close);
        const x = lerp(-60 + i * 40, -84);
        const y = lerp(-250, -140 - i * 40);
        const wd = lerp(36, 168);
        const ht = lerp(100, 40);
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={wd}
            height={ht}
            rx={Math.min(wd, ht) / 2}
            fill={skin}
            stroke={shade}
            strokeWidth={3}
            transform={`rotate(${spread} ${x + wd / 2} ${-150})`}
          />
        );
      })}
    </g>
  );
};


/* ------------------------------------------------------------------ OBJECT */

/** props are drawn at very different native sizes; scale each to fill the close-up */
const OBJECT_SCALE: Partial<Record<PropKind, number>> = { coffeeBlob: 8, toast: 4.5, mug: 5, phone: 5, alarm: 5, cereal: 6, leaf: 8, fish: 6, ball: 6, book: 5 };

const ObjectShot: React.FC<InsertProps> = ({ lt, t, prop = "mug", tone = "warm", zeroG, title }) => {
  const drift = zeroG ? Math.sin(t * 0.8) * 20 - lt * 14 : 0;
  const rot = zeroG ? Math.sin(t * 0.5) * 12 + lt * 8 : 0;
  return (
    <g>
      <Backdrop tone={tone} t={t} seed="ob" />
      {!zeroG ? <ellipse cx={960} cy={830} rx={420} ry={50} fill="#000000" opacity={0.16} /> : null}
      <g transform={`translate(960 ${640 + drift}) rotate(${rot}) scale(${(OBJECT_SCALE[prop] ?? 3.4) * (1 + clamp(lt / 4) * 0.06)})`}>
        <PropShape kind={prop} t={t} />
      </g>
      {title ? (
        <text x={960} y={190} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={64} fill="#FFF8EC" opacity={clamp((lt - 0.3) / 0.3)} letterSpacing={4}>
          {title.toUpperCase()}
        </text>
      ) : null}
    </g>
  );
};

/* ------------------------------------------------------------------ TOP-DOWN */

const COLORS = [w.slate, "#B0503E", "#3F7A4A", w.denim, "#C9A24A", "#7A4A8A", w.teal, "#5E6B7C"];

/** a person seen from directly above: shoulders + head, arms reaching to neighbours */
const TopPerson: React.FC<{ x: number; y: number; color: string; head: string; rot: number; pip?: boolean }> = ({ x, y, color, head, rot, pip }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1.35)`}>
    <ellipse rx={38} ry={22} fill={color} />
    <circle r={21} fill={head} />
    {pip ? <path d="M -16 -16 Q 0 -30 16 -16" stroke={c.mint} strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
  </g>
);

const TopDown: React.FC<InsertProps> = ({ lt, t, title, zeroG = true }) => {
  const zoom = 1 + lt * 0.025;
  const spin = -4 + lt * 1.2;
  const n = 9;
  const anchor = { x: 360, y: 600 };
  const pts = Array.from({ length: n }, (_, i) => {
    const k = i + 1;
    const wave = Math.sin(t * 1.6 - k * 0.6) * (10 + k * 7);
    return { x: anchor.x + k * 118, y: anchor.y + wave * 1.2 };
  });
  return (
    <g transform={`translate(960 540) rotate(${spin}) scale(${zoom}) translate(-960 -540)`}>
      <rect x={-400} y={-400} width={2720} height={1880} fill="#5C6470" />
      {/* sidewalk + kerb */}
      <rect x={-400} y={-400} width={2720} height={820} fill="#B9B4AA" />
      {Array.from({ length: 30 }).map((_, i) => (
        <rect key={i} x={-400 + i * 100} y={-400} width={3} height={820} fill="#A39E94" />
      ))}
      <rect x={-400} y={410} width={2720} height={22} fill="#D8D3C8" />
      {/* lane dashes */}
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={i} x={-400 + i * 200 + ((t * 30) % 200)} y={820} width={110} height={16} rx={8} fill="#EDE8DC" />
      ))}
      {/* a drifting car from above */}
      <g transform={`translate(${1500 - lt * 60} ${980}) rotate(${-6 + lt * 3})`}>
        <rect x={-150} y={-70} width={300} height={140} rx={40} fill="#3E6FA8" />
        <rect x={-70} y={-56} width={140} height={112} rx={20} fill="#2B4E78" />
      </g>
      {/* lamp post seen from above */}
      <circle cx={anchor.x} cy={anchor.y - 120} r={26} fill="#2F3540" />
      <circle cx={anchor.x} cy={anchor.y - 120} r={14} fill="#3D4552" />
      {/* the human chain: arms link each person to the next */}
      <path
        d={`M ${anchor.x} ${anchor.y - 120} ${pts.map((p) => `L ${p.x} ${p.y}`).join(" ")}`}
        stroke={c.cream}
        strokeWidth={12}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity={0.95}
      />
      {pts.map((p, i) => {
        const prev = i ? pts[i - 1] : { x: anchor.x, y: anchor.y - 120 };
        const rot = (Math.atan2(p.y - prev.y, p.x - prev.x) * 180) / Math.PI + 90;
        const isPip = i === 5;
        return (
          <g key={i}>
            <ellipse cx={p.x} cy={p.y + 10} rx={44} ry={28} fill="#000000" opacity={zeroG ? 0.08 : 0.2} />
            <TopPerson x={p.x} y={p.y} color={isPip ? c.cream : COLORS[i % COLORS.length]} head={isPip ? c.coral : ["#F3D3B8", "#C58C67", "#8D5A3B", "#E7BFA0", "#5E3B28"][i % 5]} rot={rot} pip={isPip} />
          </g>
        );
      })}
      {/* trees from above */}
      {[260, 1560].map((x, i) => (
        <g key={i}>
          <circle cx={x} cy={180} r={150} fill="#3F7A3A" />
          <circle cx={x - 40} cy={150} r={90} fill="#5E9A48" opacity={0.7} />
        </g>
      ))}
      {title ? (
        <text x={960} y={140} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={56} fill="#FFFFFF" letterSpacing={6} transform={`rotate(${-spin} 960 140)`}>
          {title.toUpperCase()}
        </text>
      ) : null}
    </g>
  );
};

/* ------------------------------------------------------------------ HEADLINE */

const Headline: React.FC<InsertProps> = ({ lt, t, title = "Gravity switched off", text = "Planet holds on to everything but us" }) => {
  const u = useUid();
  const p = ease(clamp(lt / 0.6));
  const rot = -4 + (1 - p) * -10 + Math.sin(t * 0.4) * 0.6;
  const y = 560 + (1 - p) * 120;
  const s = 1.02 + clamp(lt / 4) * 0.06;
  return (
    <g>
      <rect width={1920} height={1080} fill="#3A2A20" />
      <defs>
        <radialGradient id={`hlSpot${u}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FFE7C2" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#000000" stopOpacity={0.5} />
        </radialGradient>
      </defs>
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={0} y={i * 140} width={1920} height={3} fill="#2A1D15" />
      ))}
      <rect width={1920} height={1080} fill={`url(#hlSpot${u})`} />
      <g transform={`translate(960 ${y}) rotate(${rot}) scale(${s})`} opacity={p}>
        <rect x={-420} y={-500} width={840} height={1060} fill="#000000" opacity={0.3} transform="translate(20 24)" />
        <rect x={-420} y={-500} width={840} height={1060} fill="#F2EDE2" />
        <text x={0} y={-420} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={44} fill="#1B1D24" letterSpacing={6}>
          THE DAILY RIPPLE
        </text>
        <rect x={-380} y={-395} width={760} height={4} fill="#1B1D24" />
        {wrap(title.toUpperCase(), 16).map((l, i) => (
          <text key={i} x={0} y={-310 + i * 78} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={74} fill="#1B1D24">
            {l}
          </text>
        ))}
        <rect x={-380} y={-130} width={760} height={340} fill="#8C8C8C" />
        <circle cx={60} cy={-10} r={56} fill={c.coral} />
        <path d="M 60 50 L 60 160 M 60 80 L -10 30 M 60 80 L 140 40 M 60 160 L 10 200 M 60 160 L 120 210" stroke={c.cream} strokeWidth={16} strokeLinecap="round" fill="none" />
        <text x={0} y={262} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize={34} fill="#3A3A3A">
          {text}
        </text>
        {[0, 1, 2].map((col) =>
          [0, 1, 2, 3].map((r) => <rect key={`${col}${r}`} x={-380 + col * 260} y={300 + r * 40} width={230} height={14} rx={4} fill="#B9B3A6" />),
        )}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ PAPER (a contract or letter on a desk) */

/** A sheet on a wooden desk, top-down: a heading, ruled lines, and one highlighted clause (`text`) that a pen circles. */
const Paper: React.FC<InsertProps> = ({ lt, t, title = "Employment contract", text = "Shift: 4 PM – 8 AM" }) => {
  const p = ease(clamp(lt / 0.55));
  const rot = 3 + (1 - p) * 9 + Math.sin(t * 0.35) * 0.4;
  const x = 960 + (1 - p) * -260;
  const s = 1 + clamp(lt / 5) * 0.08;
  const circle = clamp((lt - 1.1) / 0.7);
  return (
    <g>
      <rect width={1920} height={1080} fill="#8A6142" />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={0} y={i * 128 + 30} width={1920} height={4} fill="#7A5438" opacity={0.7} />
      ))}
      <g transform={`translate(${x} 560) rotate(${rot}) scale(${s})`}>
        <rect x={-360} y={-470} width={720} height={940} fill="#000000" opacity={0.25} transform="translate(18 22)" />
        <rect x={-360} y={-470} width={720} height={940} fill="#FBF8F1" />
        <text x={0} y={-370} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={46} letterSpacing={5} fill="#1B1D24">
          {title.toUpperCase()}
        </text>
        <rect x={-300} y={-335} width={600} height={4} fill="#1B1D24" />
        {Array.from({ length: 5 }).map((_, i) => (
          <rect key={i} x={-300} y={-280 + i * 46} width={i % 2 ? 520 : 600} height={14} rx={5} fill="#CFC8BA" />
        ))}
        {(text.length > 18 && text.includes(" · ") ? text.split(" · ") : [text]).map((ln, i, all) => {
          const fsz = Math.min(62, 600 / (ln.length * 0.6));
          return (
            <text key={i} x={0} y={30 + (i - (all.length - 1) / 2) * 74} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={fsz} fill="#1B1D24">
              {ln}
            </text>
          );
        })}
        <ellipse cx={0} cy={10} rx={330} ry={70} fill="none" stroke="#C0392B" strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${circle} 1`} transform="rotate(-3)" />
        {Array.from({ length: 4 }).map((_, i) => (
          <rect key={i} x={-300} y={140 + i * 46} width={i % 2 ? 480 : 600} height={14} rx={5} fill="#CFC8BA" />
        ))}
        <path d="M -280 400 q 40 -40 80 0 t 80 0 t 60 -10" stroke="#24305E" strokeWidth={5} fill="none" />
        <rect x={-300} y={420} width={300} height={3} fill="#1B1D24" />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ dispatcher */

export const Insert: React.FC<InsertProps> = (p) => {
  // tiny settle on the cut, like a camera operator finding focus
  const settle = 1.03 - 0.03 * ease(clamp(p.lt / 0.35));
  const node =
    p.shot === "phone" ? <Phone {...p} /> : p.shot === "clock" ? <Clock {...p} /> : p.shot === "grab" ? <Grab {...p} /> : p.shot === "object" ? <ObjectShot {...p} /> : p.shot === "topdown" ? <TopDown {...p} /> : p.shot === "paper" ? <Paper {...p} /> : <Headline {...p} />;
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(960 540) scale(${settle}) translate(-960 -540)`}>{node}</g>
    </svg>
  );
};
