import React from "react";
import { AbsoluteFill } from "remotion";
import { fonts } from "../brand/fonts";
import { Joints, StickFigure } from "../character/StickFigure";
import { POSES } from "../character/rig";
import { ExpressionName } from "../character/expressions";
import { ThumbWords } from "./ThumbPhone";

/* ------------------------------------------------------------ EP04 THUMBNAIL (phone-first)
 * The hook: the catch without the explanation ("CAN'T / FORGET"), so the viewer clicks to find out why a perfect
 * memory goes wrong. The picture is the episode's own effect: Pip clutching his head as dozens of filed memories
 * (the recall cards) explode out of it. One focal point (the face, lit by a mint glow), words on the dark left,
 * a 14-DAYS chip. Rules: lessons-learned 83 (check it at 360 px wide).
 */
export type ThumbRecallProps = {
  lines: string[];
  highlight: number;
  chip?: string;
  expression: ExpressionName;
  fig: { x: number; y: number; s: number };
};

/** Pip square to the camera, both hands clamped to the sides of his head (joints placed directly: figure units,
 *  hip at 0,0, up is -y) */
const mirror = (p: { x: number; y: number }) => ({ x: -p.x, y: p.y });
const ARM = { shoulder: { x: 19, y: -104 }, elbow: { x: 74, y: -136 }, hand: { x: 56, y: -184 } };
const LEG = { hip: { x: 12, y: 0 }, knee: { x: 20, y: 44 }, foot: { x: 24, y: 96 } };
const FRONT: Joints = {
  hip: { x: 0, y: 0 },
  neck: { x: 0, y: -126 },
  shoulder: { x: 0, y: -104 },
  headC: { x: 0, y: -174 },
  shoulderF: ARM.shoulder,
  elbowF: ARM.elbow,
  handF: ARM.hand,
  shoulderB: mirror(ARM.shoulder),
  elbowB: mirror(ARM.elbow),
  handB: mirror(ARM.hand),
  hipF: LEG.hip,
  kneeF: LEG.knee,
  footF: LEG.foot,
  hipB: mirror(LEG.hip),
  kneeB: mirror(LEG.knee),
  footB: mirror(LEG.foot),
};

const TONES = {
  mint: { line: "#3DDBB0", fill: "#0E1628", text: "#E8FFF8" },
  amber: { line: "#FFC94A", fill: "#1E160A", text: "#FFF3D6" },
  alarm: { line: "#FF8A7F", fill: "#280C0E", text: "#FFE4E0" },
} as const;

// the memories bursting out of his head, each in its own spot (centre x, y; size; tone; tilt)
const CARDS: [string, number, number, number, keyof typeof TONES, number][] = [
  ["RECEIPT #4902-8814-7731", 1000, 44, 0.9, "mint", -3],
  ["Q3 · 9.6%", 700, 150, 1.05, "alarm", -6],
  ["Q3 · 14.2%", 1140, 160, 1.25, "alarm", 5],
  ["COUGH · 7:42:13", 1130, 290, 0.9, "mint", -4],
  ["Q3 · 11.8%", 650, 420, 1.1, "alarm", 4],
  ["PAGE 38 · TABLE 2", 1125, 425, 0.95, "mint", 3],
  ["EMAIL · APR 12", 690, 560, 1.0, "amber", -3],
  ["ROUTE 14 · 8:55 AM", 1110, 565, 0.95, "amber", -5],
  ["STOP 6 OF 14", 1050, 680, 0.85, "mint", 2],
];

export const ThumbRecall: React.FC<ThumbRecallProps> = ({ lines, highlight, chip, expression, fig }) => {
  const hx = fig.x;
  const hy = fig.y - 174 * fig.s;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 42%, #13305A 0%, #0A1530 38%, #04070F 78%)" }}>
      <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="trGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#7FF2D2" stopOpacity={0.6} />
            <stop offset="100%" stopColor="#7FF2D2" stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* burst lines out of the head */}
        {Array.from({ length: 28 }).map((_, i) => {
          const a = (i / 28) * Math.PI * 2 + 0.07;
          const r0 = 120 * fig.s * 0.6;
          const r1 = 620 + (i % 3) * 120;
          return <line key={i} x1={hx + Math.cos(a) * r0} y1={hy + Math.sin(a) * r0} x2={hx + Math.cos(a) * r1} y2={hy + Math.sin(a) * r1} stroke="#3DDBB0" strokeWidth={i % 2 ? 3 : 6} opacity={i % 2 ? 0.12 : 0.2} />;
        })}
        <circle cx={hx} cy={hy} r={300} fill="url(#trGlow)" />
        {/* the memory cards, flying out */}
        {CARDS.map(([text, cx, cy, k, tone, rot], i) => {
          const fs = 30 * k;
          const w = text.length * fs * 0.64 + fs * 1.4;
          const h = fs * 1.6;
          const T = TONES[tone];
          return (
            <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
              <rect x={-w / 2 + 4} y={-h / 2 + 6} width={w} height={h} rx={8} fill="#000" opacity={0.45} />
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={T.fill} stroke={T.line} strokeWidth={3} />
              <rect x={-w / 2} y={-h / 2} width={fs * 0.32} height={h} rx={4} fill={T.line} />
              <text x={-w / 2 + fs * 0.75} y={fs * 0.36} fontFamily={fonts.display} fontWeight={700} fontSize={fs} fill={T.text}>{text}</text>
            </g>
          );
        })}
        {/* brand ripples behind the head lift it off the cards */}
        <circle cx={hx} cy={hy} r={74 * fig.s} fill="#0A1430" opacity={0.9} />
        {[1.12, 1.5, 1.95].map((k, i) => (
          <circle key={k} cx={hx} cy={hy} r={70 * fig.s * k} fill="none" stroke="#3DDBB0" strokeWidth={10 - i * 3} opacity={0.85 - i * 0.25} />
        ))}
        <g transform={`translate(${fig.x} ${fig.y}) scale(${fig.s})`}>
          <StickFigure pose={POSES.stand} expression={expression} look="pip" t={0.5} grounded={false} scarf="hang" turn={1} joints={FRONT} evenLimbs light={{ side: -1, color: "#9FF5DC", strength: 1 }} />
        </g>
      </svg>
      <ThumbWords lines={lines} highlight={highlight} chip={chip} size={150} />
    </AbsoluteFill>
  );
};
