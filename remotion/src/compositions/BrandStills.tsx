import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../brand/fonts";
import { channel, palette as c } from "../brand/tokens";
import { LogoMark } from "../brand/Logo";
import { StickFigure } from "../character/StickFigure";
import { POSES, PoseName } from "../character/rig";
import { ExpressionName } from "../character/expressions";
import { LogoSting } from "../overlays/Overlays";

/* ------------------------------------------------------------ THUMBNAIL
 * Rules: max 4 words, one big emotion, Pip on the right, ripples = "something changed",
 * same palette every time. Highlight ONE word in mint.
 */
export type ThumbnailProps = {
  lines: string[];
  highlight: number;
  expression: ExpressionName;
  pose: PoseName;
  bg: "midnight" | "mint" | "indigo";
  tilt: number;
};

export const Thumbnail: React.FC<ThumbnailProps> = ({ lines, highlight, expression, pose, bg, tilt }) => {
  const bgColor = bg === "mint" ? c.mint : bg === "indigo" ? c.indigo600 : c.midnight;
  const ring = bg === "mint" ? c.midnight : c.mint;
  const text = bg === "mint" ? c.midnight : c.cream;
  const hl = bg === "mint" ? c.cream : c.mint;
  return (
    <AbsoluteFill style={{ background: bgColor }}>
      <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="tg" cx="72%" cy="55%" r="60%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={0.12} />
            <stop offset="100%" stopColor="#000000" stopOpacity={0.25} />
          </radialGradient>
        </defs>
        <rect width={1280} height={720} fill="url(#tg)" />
        {[110, 200, 300, 410].map((r, i) => (
          <circle key={r} cx={960} cy={390} r={r} fill="none" stroke={ring} strokeWidth={12 - i * 2} opacity={1 - i * 0.22} />
        ))}
        <g transform={`translate(960 ${pose === "float" || pose === "starfish" ? 470 : 720}) rotate(${tilt}) scale(${pose === "float" || pose === "starfish" ? 1.9 : 1.75})`}>
          <StickFigure pose={POSES[pose]} expression={expression} look="pip" t={0.5} grounded={!(pose === "float" || pose === "starfish")} scarf="up" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 56, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 128,
              lineHeight: 0.98,
              color: i === highlight ? hl : text,
              textShadow: bg === "mint" ? "none" : "0 6px 0 rgba(18,17,42,.6)",
              letterSpacing: -1,
            }}
          >
            {l.toUpperCase()}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ LOGO (avatar) */
export const LogoStill: React.FC = () => (
  <AbsoluteFill style={{ background: c.midnight, alignItems: "center", justifyContent: "center" }}>
    <LogoMark size={800} p={1} />
  </AbsoluteFill>
);

/* ------------------------------------------------------------ BANNER 2560x1440
 * Everything important sits inside YouTube's all-device safe area: 1235x338 centred
 * (x 662–1898, y 551–889). Rings may bleed outside; text and Pip may not.
 */
export const Banner: React.FC = () => (
  <AbsoluteFill style={{ background: c.midnight }}>
    <svg viewBox="0 0 2560 1440" width={2560} height={1440} style={{ position: "absolute", inset: 0 }}>
      {[80, 150, 230, 330, 450, 590].map((r, i) => (
        <circle key={r} cx={1720} cy={720} r={r} fill="none" stroke={c.mint} strokeWidth={9} opacity={Math.max(0.08, 1 - i * 0.2)} />
      ))}
      <defs>
        <linearGradient id="bnFade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0.5" stopColor={c.midnight} stopOpacity={1} />
          <stop offset="0.6" stopColor={c.midnight} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={2560} height={1440} fill="url(#bnFade)" />
      <g transform="translate(1720 868) scale(0.72)">
        <StickFigure pose={POSES.wave} expression="happy" look="pip" t={0.4} />
      </g>
    </svg>
    <div style={{ position: "absolute", left: 700, top: 590 }}>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 124, color: c.cream, lineHeight: 1 }}>{channel.name}</div>
      <div style={{ fontFamily: fonts.display, fontWeight: 500, fontSize: 46, color: c.mint, marginTop: 14 }}>{channel.tagline}</div>
      <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 32, color: c.cream, opacity: 0.75, marginTop: 10 }}>New what-if story every Friday</div>
    </div>
  </AbsoluteFill>
);

/* ------------------------------------------------------------ INTRO STING (standalone) */
export const IntroSting: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: c.midnight }}>
      <LogoSting lt={frame / fps} />
    </AbsoluteFill>
  );
};
