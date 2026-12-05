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
  bg: "midnight" | "mint" | "indigo" | "sky";
  tilt: number;
  /** optional corner tag, e.g. "24 HOURS" */
  badge?: string;
};

export const Thumbnail: React.FC<ThumbnailProps> = ({ lines, highlight, expression, pose, bg, tilt, badge }) => {
  const sky = bg === "sky";
  const bgColor = sky ? "linear-gradient(180deg, #1F6FC4 0%, #4E9BE3 55%, #BFE0F7 100%)" : bg === "mint" ? c.mint : bg === "indigo" ? c.indigo600 : c.midnight;
  const ring = bg === "mint" ? c.midnight : sky ? c.cream : c.mint;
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
        {sky ? (
          <g>
            {/* the city far below, already curving away */}
            <ellipse cx={760} cy={1500} rx={1500} ry={860} fill="#5E8A54" />
            <ellipse cx={760} cy={1500} rx={1500} ry={860} fill="none" stroke="#DDF0FF" strokeWidth={14} opacity={0.6} />
            {Array.from({ length: 34 }).map((_, i) => {
              const x = -40 + i * 42;
              const h = 18 + ((i * 37) % 50);
              const y = 640 + Math.pow((x - 760) / 1500, 2) * 860 * 0.9;
              return <rect key={i} x={x} y={y - h} width={34} height={h + 30} fill="#6F8399" />;
            })}
            {[
              [180, 560, 1.1],
              [1150, 610, 0.9],
              [700, 660, 1.3],
            ].map(([x, y, k], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(${k})`} fill="#FFFFFF" opacity={0.92}>
                <ellipse rx={150} ry={40} />
                <ellipse cx={-50} cy={-22} rx={70} ry={44} />
                <ellipse cx={45} cy={-30} rx={80} ry={52} />
              </g>
            ))}
          </g>
        ) : null}
        {[110, 200, 300, 410].map((r, i) => (
          <circle key={r} cx={960} cy={390} r={r} fill="none" stroke={ring} strokeWidth={12 - i * 2} opacity={(1 - i * 0.22) * (sky ? 0.45 : 1)} />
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
              textShadow: bg === "mint" ? "none" : sky ? "0 6px 0 rgba(10,30,60,.75), 0 0 30px rgba(10,30,60,.35)" : "0 6px 0 rgba(18,17,42,.6)",
              letterSpacing: -1,
            }}
          >
            {l.toUpperCase()}
          </div>
        ))}
      </div>
      {badge ? (
        <div
          style={{
            position: "absolute",
            right: 40,
            top: 36,
            padding: "10px 22px",
            borderRadius: 14,
            background: c.midnight,
            color: c.mint,
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: 46,
            letterSpacing: 2,
            transform: "rotate(4deg)",
            boxShadow: "0 8px 0 rgba(0,0,0,.25)",
          }}
        >
          {badge.toUpperCase()}
        </div>
      ) : null}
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
        <circle key={r} cx={1880} cy={720} r={r} fill="none" stroke={c.mint} strokeWidth={9} opacity={Math.max(0.08, 1 - i * 0.2)} />
      ))}
      <defs>
        <linearGradient id="bnFade" x1="0" x2="1" y1="0" y2="0">
          {/* the rings fade out before they reach the tagline (it ends near x 1500) */}
          <stop offset="0.56" stopColor={c.midnight} stopOpacity={1} />
          <stop offset="0.66" stopColor={c.midnight} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={2560} height={1440} fill="url(#bnFade)" />
      <g transform="translate(1880 868) scale(0.72)">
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
