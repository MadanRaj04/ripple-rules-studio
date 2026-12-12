import React from "react";
import { AbsoluteFill } from "remotion";
import { Joints, StickFigure } from "../character/StickFigure";
import { POSES } from "../character/rig";
import { ExpressionName } from "../character/expressions";
import { ThumbWords } from "./ThumbPhone";

/* ------------------------------------------------------------ EP05 THUMBNAIL (phone-first)
 * The hook: the gag without the explanation ("WRONG / HOUSE!"). In the episode you lean on a wall to catch your breath
 * and fall straight through it into a stranger's living room. The picture is the oldest "through the wall" image there
 * is: Pip's head and both hands pushed out of a living-room wall, ripples spreading across the wallpaper from them
 * (the channel's ripples, and the episode's mint phase seam). It stays a stealth transition: no Rift, no violet (the
 * Rift is the surprise), only Pip's natural palette.
 * Same rules as ThumbPhone (lessons-learned 83): one focal point, words on the darkest area, Pip square to the camera
 * with mirrored arms, an open mouth; check it at 360 px wide.
 */
export type ThumbThroughProps = {
  lines: string[];
  highlight: number;
  chip?: string;
  expression: ExpressionName;
  /** the head's centre and the figure scale */
  fig: { x: number; y: number; s: number };
};

const mirror = (p: { x: number; y: number }) => ({ x: -p.x, y: p.y });
/** square to the camera; the hands come out of the wall either side of the head, a little lower (figure units, hip at
 *  0,0, up is -y). Only the head and the hands show: the rest of him is still inside the wall. */
const ARM = { shoulder: { x: 19, y: -104 }, elbow: { x: 66, y: -118 }, hand: { x: 86, y: -150 } };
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

const HEAD_R = 46;
const PHASE = "#7FF0C8"; // the episode's phase seam (stage3d/phase.tsx)
const PAPER = ["#24433F", "#2A4B46"]; // deep teal-green wallpaper stripes: natural, and the red head pops on it

export const ThumbThrough: React.FC<ThumbThroughProps> = ({ lines, highlight, chip, expression, fig }) => {
  const { s } = fig;
  // figure origin (hip) so the head lands on fig.x, fig.y
  const ox = fig.x;
  const oy = fig.y + 174 * s;
  const at = (p: { x: number; y: number }) => ({ x: ox + p.x * s, y: oy + p.y * s });
  const R = HEAD_R * s;
  // a hand through the wall: the forearm comes straight out at the camera, so only the hand and a stub of wrist
  // show; the wall closes round the wrist (the seam), and nothing on the elbow side of it is drawn
  const handOut = (side: 1 | -1) => {
    const m = (p: { x: number; y: number }) => (side > 0 ? p : mirror(p));
    const e = at(m(ARM.elbow));
    const h = at(m(ARM.hand));
    const L = Math.hypot(h.x - e.x, h.y - e.y);
    const d = { x: (h.x - e.x) / L, y: (h.y - e.y) / L };
    const wrist = { x: h.x - d.x * 6 * s, y: h.y - d.y * 6 * s };
    const clipR = 26 * s;
    return { wrist, clip: { x: wrist.x + d.x * clipR, y: wrist.y + d.y * clipR }, clipR };
  };
  const HF = handOut(1);
  const HB = handOut(-1);
  const seam = (cx: number, cy: number, r: number, rings: number[], key: string) => (
    <g key={key}>
      {/* the wall dents in around what comes through: a soft dark lip, then the ripples spreading out */}
      <circle cx={cx} cy={cy} r={r * 1.18} fill="url(#ttLip)" />
      {rings.map((k, i) => (
        <circle key={k} cx={cx} cy={cy} r={r * k} fill="none" stroke={PHASE} strokeWidth={Math.max(2, (9 - i * 2.2) * (r / R) ** 0.4)} opacity={0.78 - i * 0.17} />
      ))}
    </g>
  );
  return (
    <AbsoluteFill style={{ background: PAPER[0] }}>
      <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="ttGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor={PHASE} stopOpacity={0.55} />
            <stop offset="55%" stopColor={PHASE} stopOpacity={0.12} />
            <stop offset="100%" stopColor={PHASE} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="ttLip" cx="0.5" cy="0.5" r="0.5">
            <stop offset="78%" stopColor="#03100E" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#03100E" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="ttLamp" cx="1" cy="0.25" r="0.75">
            <stop offset="0%" stopColor="#FFD9A0" stopOpacity={0.32} />
            <stop offset="100%" stopColor="#FFD9A0" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="ttDark" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#020507" stopOpacity={0.92} />
            <stop offset="42%" stopColor="#020507" stopOpacity={0.6} />
            <stop offset="62%" stopColor="#020507" stopOpacity={0} />
          </linearGradient>
          <clipPath id="ttOut">
            {/* what is already through the wall: the head and the two hands */}
            <circle cx={fig.x} cy={fig.y} r={R + 2} />
            <circle cx={HF.clip.x} cy={HF.clip.y} r={HF.clipR} />
            <circle cx={HB.clip.x} cy={HB.clip.y} r={HB.clipR} />
          </clipPath>
        </defs>
        {/* the wallpaper: stripes, a picture rail, a skirting board */}
        {Array.from({ length: 21 }).map((_, i) => (
          <rect key={i} x={i * 64} y={0} width={64} height={720} fill={PAPER[i % 2]} />
        ))}
        {Array.from({ length: 21 }).map((_, i) => (
          <line key={`l${i}`} x1={i * 64 + 32} y1={0} x2={i * 64 + 32} y2={720} stroke="#3C6159" strokeWidth={2} opacity={0.35} />
        ))}
        <rect x={0} y={96} width={1280} height={10} fill="#5B3F2A" />
        <rect x={0} y={106} width={1280} height={4} fill="#2A1C12" opacity={0.6} />
        <rect x={0} y={668} width={1280} height={52} fill="#E9DCC6" />
        <rect x={0} y={668} width={1280} height={6} fill="#FFF6E6" />
        <rect x={0} y={704} width={1280} height={16} fill="#3B2A1C" />
        {/* a light switch beside where he came through, and a family photo knocked crooked by the ripples */}
        <g transform="translate(1200 600)">
          <rect x={-26} y={-38} width={52} height={76} rx={6} fill="#F3EBDD" />
          <rect x={-9} y={-18} width={18} height={36} rx={4} fill="#D8CCB8" />
        </g>
        <g transform="translate(232 560) rotate(-9)">
          <rect x={-120} y={-82} width={240} height={164} rx={4} fill="#6B4A2E" />
          <rect x={-104} y={-66} width={208} height={132} fill="#9FC7D9" />
          <path d="M -104 66 L -40 -6 L 6 40 L 48 0 L 104 50 L 104 66 Z" fill="#5E8F4E" />
          <circle cx={60} cy={-34} r={16} fill="#FFE29A" />
        </g>
        <rect x={0} y={0} width={1280} height={720} fill="url(#ttLamp)" />
        {/* the brightest spot is right behind his face: the phase glow */}
        <circle cx={fig.x} cy={fig.y} r={R * 3.4} fill="url(#ttGlow)" />
        {seam(fig.x, fig.y, R, [1.06, 1.42, 1.86, 2.4, 3.05], "head")}
        {seam(HF.wrist.x, HF.wrist.y, 10 * s, [1.0, 1.9, 3.0, 4.3], "hF")}
        {seam(HB.wrist.x, HB.wrist.y, 10 * s, [1.0, 1.9, 3.0, 4.3], "hB")}
        <rect x={0} y={0} width={1280} height={720} fill="url(#ttDark)" />
        <g clipPath="url(#ttOut)">
          <g transform={`translate(${ox} ${oy}) scale(${s})`}>
            <StickFigure
              pose={POSES.stand}
              expression={expression}
              look="pip"
              t={0.5}
              grounded={false}
              scarf="hang"
              turn={1}
              joints={FRONT}
              evenLimbs
              handPose={{ F: "open", B: "open" }}
              light={{ side: 1, color: "#BFFBE6", strength: 1 }}
            />
          </g>
        </g>
        {/* the seam where the wall closes round his head: a thin bright rim */}
        <circle cx={fig.x} cy={fig.y} r={R + 3} fill="none" stroke={PHASE} strokeWidth={5} opacity={0.95} />
        {[HF, HB].map((H, i) => (
          <circle key={i} cx={H.wrist.x} cy={H.wrist.y} r={10 * s} fill="none" stroke={PHASE} strokeWidth={4} opacity={0.95} />
        ))}
      </svg>
      <ThumbWords lines={lines} highlight={highlight} chip={chip} size={150} />
    </AbsoluteFill>
  );
};
