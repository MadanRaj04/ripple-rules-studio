import React from "react";
import { AbsoluteFill } from "remotion";
import { fonts } from "../brand/fonts";
import { Joints, StickFigure } from "../character/StickFigure";
import { POSES, Pose } from "../character/rig";
import { ExpressionName } from "../character/expressions";
import { ThumbWords } from "./ThumbPhone";

/* ------------------------------------------------------------ EP03 THUMBNAIL (phone-first)
 * The hook: the gift ("+8 HOURS / FOREVER") without the catch (the boss takes them), so the viewer clicks to
 * find out what's wrong with it. The picture says "nobody sleeps": Pip bolt upright in bed at 3:00, eyes wide,
 * lit by the clock, and through the window a whole city with every light still on.
 * Same rules as ThumbPhone (lessons-learned 83): one focal point, words on the darkest area, check at 360 px.
 */
export type ThumbNoSleepProps = {
  lines: string[];
  highlight: number;
  chip?: string;
  expression: ExpressionName;
  clock: string;
  fig: { x: number; y: number; s: number };
  pose?: Partial<Pose>;
  /** body turn toward the camera (StickFigure turn) */
  turn?: number;
};

// sitting up straight in bed (legs under the quilt); only used for the clothes and face, the joints below place the body
const UPRIGHT: Pose = { ...POSES.sit, lean: -4, head: -6, sB: -100, eB: -60, sF: 100, eF: 60 };

/** Pip square to the camera, both hands thrown up beside his head, mirrored left/right. A rig pose seen from
 *  the front can't do this (the turn folds the arms' forward reach into depth: one arm swung each way and he
 *  looked half-sideways), so the joints are placed directly (figure units, hip at 0,0, up is -y). */
const mirror = (p: { x: number; y: number }) => ({ x: -p.x, y: p.y });
const FRONT_ARM = { shoulder: { x: 19, y: -104 }, elbow: { x: 70, y: -128 }, hand: { x: 82, y: -186 } };
const FRONT_LEG = { hip: { x: 12, y: 0 }, knee: { x: 34, y: 24 }, foot: { x: 44, y: 84 } };
const FRONT: Joints = {
  hip: { x: 0, y: 0 },
  neck: { x: 0, y: -126 },
  shoulder: { x: 0, y: -104 },
  headC: { x: 0, y: -174 },
  shoulderF: FRONT_ARM.shoulder,
  elbowF: FRONT_ARM.elbow,
  handF: FRONT_ARM.hand,
  shoulderB: mirror(FRONT_ARM.shoulder),
  elbowB: mirror(FRONT_ARM.elbow),
  handB: mirror(FRONT_ARM.hand),
  hipF: FRONT_LEG.hip,
  kneeF: FRONT_LEG.knee,
  footF: FRONT_LEG.foot,
  hipB: mirror(FRONT_LEG.hip),
  kneeB: mirror(FRONT_LEG.knee),
  footB: mirror(FRONT_LEG.foot),
};

const INK = "#0A0E1C";

export const ThumbNoSleep: React.FC<ThumbNoSleepProps> = ({ lines, highlight, chip, expression, clock, fig, pose, turn = 1 }) => {
  // the city through the window: rows of blocks, every window lit
  const blocks = Array.from({ length: 16 }).map((_, i) => {
    const w = 46 + ((i * 29) % 38);
    const h = 120 + ((i * 53) % 170);
    return { x: 640 + i * 38 - ((i * 17) % 13), w, h, far: i % 2 === 0 };
  });
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #040712 0%, #0A1430 55%, #101C3C 100%)" }}>
      <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="tnsWin">
            <rect x={650} y={40} width={590} height={400} />
          </clipPath>
          <linearGradient id="tnsSky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#0B1838" />
            <stop offset="100%" stopColor="#2A4A7A" />
          </linearGradient>
          <radialGradient id="tnsClock" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#7FF2D2" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#7FF2D2" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="tnsCity" cx="0.5" cy="1" r="0.8">
            <stop offset="0%" stopColor="#FFC870" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#FFC870" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* the window: a city that never switched off */}
        <g clipPath="url(#tnsWin)">
          <rect x={650} y={40} width={590} height={400} fill="url(#tnsSky)" />
          <rect x={650} y={140} width={590} height={300} fill="url(#tnsCity)" />
          <circle cx={1160} cy={100} r={34} fill="#F4F1E4" />
          <circle cx={1174} cy={92} r={30} fill="#0F1E44" />
          {blocks.map((b, i) => {
            const base = 440;
            const col = b.far ? "#1B2A4A" : "#22314F";
            const rows = Math.floor((b.h - 20) / 22);
            const cols = Math.max(2, Math.floor((b.w - 8) / 14));
            return (
              <g key={i} transform={`translate(0 ${b.far ? -40 : 0})`}>
                <rect x={b.x} y={base - b.h} width={b.w} height={b.h} fill={col} />
                {Array.from({ length: rows * cols }).map((_, k) => {
                  const r = Math.floor(k / cols);
                  const cc = k % cols;
                  const on = (k * 7 + i * 3) % 11 !== 0;
                  return on ? (
                    <rect key={k} x={b.x + 6 + cc * ((b.w - 8) / cols)} y={base - b.h + 12 + r * 22} width={7} height={11} fill={(k + i) % 5 ? "#FFD27A" : "#FFF0C2"} opacity={b.far ? 0.75 : 1} />
                  ) : null;
                })}
              </g>
            );
          })}
        </g>
        {/* window frame */}
        <rect x={650} y={40} width={590} height={400} fill="none" stroke="#2B2F3E" strokeWidth={22} />
        <line x1={945} y1={40} x2={945} y2={440} stroke="#2B2F3E" strokeWidth={14} />
        <rect x={630} y={438} width={630} height={20} fill="#353A4C" />
        {/* the room wall glows a little from the city */}
        <rect x={0} y={458} width={1280} height={262} fill="#0B1226" opacity={0.6} />

        {/* the bed: headboard behind Pip, quilt over his legs */}
        <rect x={700} y={420} width={520} height={150} rx={20} fill="#3A2A22" stroke={INK} strokeWidth={6} />
        <rect x={660} y={540} width={620} height={200} rx={24} fill="#E8E4DA" stroke={INK} strokeWidth={6} />
        <rect x={760} y={500} width={170} height={70} rx={30} fill="#F6F3EC" stroke={INK} strokeWidth={5} />

        {/* the clock glow on the wall and on Pip */}
        <circle cx={520} cy={520} r={260} fill="url(#tnsClock)" />

        {/* brand ripples behind his head: "something just changed", and they lift the head off the lit city */}
        <circle cx={fig.x} cy={fig.y - 174 * fig.s} r={74 * fig.s} fill="#0A1430" opacity={0.85} />
        {[1.12, 1.55, 2.05].map((k, i) => (
          <circle key={k} cx={fig.x} cy={fig.y - 174 * fig.s} r={70 * fig.s * k} fill="none" stroke="#3DDBB0" strokeWidth={9 - i * 2.5} opacity={0.75 - i * 0.22} />
        ))}
        <g transform={`translate(${fig.x} ${fig.y}) scale(${fig.s})`}>
          <StickFigure pose={{ ...UPRIGHT, ...pose }} expression={expression} look="pip" t={0.5} grounded={false} scarf="hang" turn={turn} joints={FRONT} evenLimbs light={{ side: -1, color: "#9FF5DC", strength: 1 }} />
        </g>
        {/* the quilt over his lap, drawn after him */}
        <path d={`M 760 ${fig.y + 10} Q 980 ${fig.y - 46} 1140 ${fig.y - 10} L 1280 ${fig.y + 30} L 1280 720 L 660 720 L 660 ${fig.y + 40} Z`} fill="#4F7FA6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M 700 ${fig.y + 70} Q 960 ${fig.y + 40} 1270 ${fig.y + 80}`} stroke="#6E9BC0" strokeWidth={10} fill="none" strokeLinecap="round" />

        {/* nightstand and the clock */}
        <rect x={380} y={560} width={250} height={170} fill="#4A3426" stroke={INK} strokeWidth={6} />
        <rect x={380} y={548} width={262} height={22} fill="#5C4232" stroke={INK} strokeWidth={6} />
        <rect x={398} y={448} width={226} height={100} rx={16} fill="#11141C" stroke={INK} strokeWidth={6} />
        <text x={498} y={526} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={84} fill="#7FF2D2" style={{ filter: "drop-shadow(0 0 10px rgba(127,242,210,.9))" }}>
          {clock}
        </text>
        <text x={596} y={478} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={22} fill="#7FF2D2">
          AM
        </text>
      </svg>
      <ThumbWords lines={lines} highlight={highlight} chip={chip} size={150} />
    </AbsoluteFill>
  );
};
