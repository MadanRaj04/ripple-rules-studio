import React from "react";
import { AbsoluteFill } from "remotion";
import { fonts } from "../brand/fonts";
import { palette as c } from "../brand/tokens";
import { StickFigure } from "../character/StickFigure";
import { Pose } from "../character/rig";
import { ExpressionName } from "../character/expressions";

/* ------------------------------------------------------------ PHONE-FIRST THUMBNAIL
 * Built for the size a phone feed shows (about 360×200): ONE focal point, a strong light/dark split
 * and 2–3 words that add curiosity instead of repeating the title.
 *   - Pip clings to a lamppost, his body pulled up by the missing gravity; the lamp's warm glow sits right
 *     behind his coral head, so the brightest, warmest spot in the frame is his face;
 *   - the sky runs from a bright street-level blue up into black space with stars;
 *   - everyday things everyone recognises (a bus, a house, a blob of sea water) drift up past him, each
 *     with speed lines under it, so the frame says "everything is falling UP";
 *   - the words sit on the dark space at the top-left, where cream and mint have the most contrast.
 * EP02's first thumbnail (Thumb-GravityOff24h: wide sky, small Pip, the title as text) had a poor CTR.
 */
export type ThumbPhoneProps = {
  /** 1–2 lines, 2–3 words in all */
  lines: string[];
  /** which line is mint */
  highlight: number;
  /** a small chip under the words (optional), e.g. "HOUR 24" */
  chip?: string;
  expression: ExpressionName;
  /** Pip: hip position, rotation (deg), scale */
  fig: { x: number; y: number; rot: number; s: number };
  /** overrides on the cling pose (tune in Studio) */
  pose?: Partial<Pose>;
};

// arms straight up over his head to the pole; legs streaming the other way (the figure is rotated so the
// body lies almost flat, like a flag in a gale, with the feet lifting toward space)
// head -100 turns the face back upright against the figure's rotation
const CLING: Pose = { lean: 0, head: -100, sF: 170, eF: 6, sB: 170, eB: 4, hF: -14, kF: -16, hB: 16, kB: -30, hc: 1 };

const POLE_X = 700;
const LAMP_Y = 150;

const Streaks: React.FC<{ x: number; y: number; w: number; n?: number; len?: number }> = ({ x, y, w, n = 4, len = 90 }) => (
  <g stroke="#FFFFFF" strokeLinecap="round" opacity={0.55}>
    {Array.from({ length: n }).map((_, i) => {
      const xx = x - w / 2 + (w * (i + 0.5)) / n;
      const l = len * (0.6 + ((i * 7) % 5) / 8);
      return <line key={i} x1={xx} y1={y + 10} x2={xx} y2={y + 10 + l} strokeWidth={5} />;
    })}
  </g>
);

const Bus: React.FC = () => (
  // a city bus side, 300×110, centred
  <g>
    <rect x={-150} y={-60} width={300} height={104} rx={18} fill="#F2B632" stroke="#2A2A35" strokeWidth={6} />
    <rect x={-150} y={10} width={300} height={14} fill="#D98E1C" />
    {[-118, -62, -6, 50].map((x) => (
      <rect key={x} x={x} y={-44} width={46} height={36} rx={5} fill="#9FD3F0" stroke="#2A2A35" strokeWidth={4} />
    ))}
    <rect x={104} y={-44} width={34} height={70} rx={4} fill="#9FD3F0" stroke="#2A2A35" strokeWidth={4} />
    {[-92, 86].map((x) => (
      <g key={x}>
        <circle cx={x} cy={46} r={24} fill="#2A2A35" />
        <circle cx={x} cy={46} r={10} fill="#B9BCC6" />
      </g>
    ))}
  </g>
);

const House: React.FC = () => (
  <g>
    <rect x={-70} y={-20} width={140} height={100} fill="#E9DCC3" stroke="#2A2A35" strokeWidth={6} />
    <path d="M -92 -14 L 0 -86 L 92 -14 Z" fill="#9A4F33" stroke="#2A2A35" strokeWidth={6} strokeLinejoin="round" />
    <rect x={-48} y={6} width={36} height={32} fill="#FFD983" stroke="#2A2A35" strokeWidth={4} />
    <rect x={14} y={22} width={34} height={58} fill="#6B4A3A" stroke="#2A2A35" strokeWidth={4} />
    {/* a chunk of lawn still stuck to it */}
    <path d="M -84 80 Q 0 112 84 80 Z" fill="#5E9A4E" stroke="#2A2A35" strokeWidth={5} strokeLinejoin="round" />
  </g>
);

const Water: React.FC = () => (
  // a wobbling blob of sea water with a fish in it and droplets breaking off
  <g>
    <path d="M -110 10 C -120 -50 -50 -84 4 -76 C 70 -70 124 -36 112 18 C 102 70 40 86 -20 80 C -80 74 -102 50 -110 10 Z" fill="#2E8FD0" stroke="#1B4E7A" strokeWidth={6} />
    <path d="M -76 -20 C -60 -52 -20 -62 16 -58" stroke="#BFE6FF" strokeWidth={9} fill="none" strokeLinecap="round" />
    <g transform="translate(18 14)">
      <path d="M -26 0 C -12 -16 16 -16 26 0 C 16 16 -12 16 -26 0 Z" fill="#F39A3A" />
      <path d="M 24 0 L 42 -12 L 42 12 Z" fill="#F39A3A" />
      <circle cx={-12} cy={-3} r={3.5} fill="#1B1A1A" />
    </g>
    {[
      [-120, 70, 14],
      [96, 96, 11],
      [-30, 118, 9],
      [130, -60, 8],
    ].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill="#2E8FD0" stroke="#1B4E7A" strokeWidth={3} />
    ))}
  </g>
);

export const ThumbPhone: React.FC<ThumbPhoneProps> = ({ lines, highlight, chip, expression, fig, pose }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #03050C 0%, #071331 24%, #133C78 50%, #3E86CC 74%, #9FD1F1 100%)" }}>
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="tpGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#FFE7B8" stopOpacity={0.95} />
          <stop offset="35%" stopColor="#FFD58A" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#FFD58A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="tpCone" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#FFE7B8" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#FFE7B8" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* stars only in the dark top half */}
      {Array.from({ length: 70 }).map((_, i) => {
        const x = (i * 271) % 1280;
        const y = (i * 137) % 330;
        const r = 1.2 + ((i * 13) % 5) * 0.45;
        return <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={0.35 + (1 - y / 330) * 0.55} />;
      })}
      {/* the street far below, curving away */}
      <ellipse cx={640} cy={1330} rx={1100} ry={640} fill="#4F7F48" />
      <ellipse cx={640} cy={1330} rx={1100} ry={640} fill="none" stroke="#DDF0FF" strokeWidth={10} opacity={0.5} />
      {Array.from({ length: 30 }).map((_, i) => {
        const x = -30 + i * 46;
        const h = 22 + ((i * 37) % 46);
        const y = 696 + Math.pow((x - 640) / 1100, 2) * 640;
        return <rect key={i} x={x} y={y - h} width={36} height={h + 40} fill="#5C7189" />;
      })}

      {/* things falling UP (behind Pip) */}
      <g transform="translate(905 575) rotate(-16) scale(0.56)">
        <Streaks x={0} y={70} w={200} n={4} len={120} />
        <House />
      </g>
      <g transform="translate(1150 445) rotate(12) scale(0.7)">
        <Streaks x={0} y={70} w={210} n={5} len={110} />
        <Water />
      </g>
      <g transform="translate(330 585) rotate(-14) scale(0.78)">
        <Streaks x={0} y={60} w={280} n={5} len={130} />
        <Bus />
      </g>

      {/* the lamppost: the glow sits behind Pip's head */}
      <circle cx={POLE_X + 60} cy={LAMP_Y + 150} r={260} fill="url(#tpGlow)" />
      <path d={`M ${POLE_X - 14} 760 L ${POLE_X - 10} ${LAMP_Y + 20} Q ${POLE_X - 6} ${LAMP_Y - 30} ${POLE_X + 44} ${LAMP_Y - 34} L ${POLE_X + 92} ${LAMP_Y - 34}`} stroke="#1E2633" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${POLE_X - 18} 760 L ${POLE_X - 15} ${LAMP_Y + 30}`} stroke="#3D4A5C" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M ${POLE_X + 62} ${LAMP_Y - 26} L ${POLE_X + 128} ${LAMP_Y - 26} L ${POLE_X + 112} ${LAMP_Y - 6} L ${POLE_X + 78} ${LAMP_Y - 6} Z`} fill="#1E2633" />
      <ellipse cx={POLE_X + 95} cy={LAMP_Y - 4} rx={18} ry={7} fill="#FFF4D6" />
      <path d={`M ${POLE_X + 78} ${LAMP_Y - 4} L ${POLE_X + 112} ${LAMP_Y - 4} L ${POLE_X + 190} ${LAMP_Y + 230} L ${POLE_X} ${LAMP_Y + 230} Z`} fill="url(#tpCone)" />

      {/* Pip, facing the pole (mirrored so he faces left), legs pulled up and away */}
      <g transform={`translate(${fig.x} ${fig.y}) rotate(${fig.rot}) scale(${-fig.s} ${fig.s})`}>
        <StickFigure pose={{ ...CLING, ...pose }} expression={expression} look="pip" t={0.5} grounded={false} scarf="up" fists={{ F: true, B: true }} turn={0.35} light={{ side: -1, color: "#FFE7B8", strength: 0.9 }} />
      </g>
    </svg>

    <ThumbWords lines={lines} highlight={highlight} chip={chip} />
  </AbsoluteFill>
);

/** The words block shared by the phone-first thumbnails: big display type with a dark outline, one line in mint,
 *  an optional chip under it. Put it over the darkest part of the frame. */
export const ThumbWords: React.FC<{ lines: string[]; highlight: number; chip?: string; size?: number }> = ({ lines, highlight, chip, size = 168 }) => (
  <div style={{ position: "absolute", left: 44, top: 26 }}>
    {lines.map((l, i) => (
      <div
        key={i}
        style={{
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 0.9,
          color: i === highlight ? c.mint : c.cream,
          WebkitTextStroke: "6px #03050C",
          paintOrder: "stroke fill",
          textShadow: "0 8px 0 #03050C, 0 0 40px rgba(0,0,0,.6)",
          letterSpacing: -2,
        }}
      >
        {l.toUpperCase()}
      </div>
    ))}
    {chip ? (
      <div
        style={{
          display: "inline-block",
          marginTop: 14,
          padding: "6px 18px",
          borderRadius: 12,
          background: c.mint,
          color: "#03050C",
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: 48,
          letterSpacing: 2,
        }}
      >
        {chip.toUpperCase()}
      </div>
    ) : null}
  </div>
);
