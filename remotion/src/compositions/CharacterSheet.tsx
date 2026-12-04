import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { palette } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { StickFigure } from "../character/StickFigure";
import { POSES, PoseName, addPose, motionLayer } from "../character/rig";
import { EXPRESSIONS, ExpressionName } from "../character/expressions";
import { LOOKS, LookName, crowdHair, crowdOutfit } from "../character/looks";

/**
 * Model sheet: every pose, every expression and every look on one canvas.
 * Use it while fine-tuning the rig — render it as a still or scrub it in Studio
 * (it animates the idle / scarf so you can judge motion too).
 */
export const CharacterSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const poses = Object.keys(POSES) as PoseName[];
  const exprs = Object.keys(EXPRESSIONS) as ExpressionName[];
  const looks = Object.keys(LOOKS) as LookName[];

  const label = (x: number, y: number, s: string) => (
    <text x={x} y={y} fill={palette.indigo200} fontFamily={fonts.body} fontSize={18} textAnchor="middle" fontWeight={600}>
      {s}
    </text>
  );

  return (
    <AbsoluteFill style={{ background: palette.midnight }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <text x={60} y={70} fill={palette.cream} fontFamily={fonts.display} fontWeight={700} fontSize={44}>
          PIP · MODEL SHEET
        </text>
        <text x={60} y={104} fill={palette.mint} fontFamily={fonts.body} fontSize={22}>
          poses · expressions · cast
        </text>
        {/* poses row(s) */}
        {poses.map((p, i) => {
          const col = i % 11;
          const row = Math.floor(i / 11);
          const x = 110 + col * 168;
          const y = 380 + row * 300;
          const grounded = !["float", "starfish", "holdOn", "curl", "lie"].includes(p);
          const m = motionLayer("idle", t, i);
          return (
            <g key={p}>
              <ellipse cx={x} cy={y + 4} rx={40} ry={7} fill={palette.ink} opacity={0.5} />
              <g transform={`translate(${x} ${grounded ? y : y - 110}) scale(0.72)`}>
                <StickFigure pose={addPose(POSES[p], m.d)} expression="neutral" look="pip" t={t} seed={i} grounded={grounded} scarf={grounded ? "hang" : "up"} />
              </g>
              {label(x, y + 36, p)}
            </g>
          );
        })}
        {/* expressions: heads only, big */}
        {exprs.map((e, i) => {
          const x = 110 + i * 150;
          const y = 960;
          return (
            <g key={e}>
              <g transform={`translate(${x} ${y + 150}) scale(0.9)`}>
                <StickFigure pose={POSES.stand} expression={e} look="pip" t={1.5} seed={i} />
              </g>
              {label(x, 815, e)}
            </g>
          );
        })}
        {/* cast */}
        {looks.map((l, i) => {
          const x = 1450 + (i % 4) * 110;
          const y = 520 + Math.floor(i / 4) * 200;
          return (
            <g key={l} transform={`translate(${x} ${y}) scale(0.5)`}>
              <StickFigure pose={POSES.stand} expression="neutral" look={l} t={t} seed={i} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Cast sheet: every look large and lit, plus 12 generated crowd outfits. */
export const CastSheet: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const looks = Object.keys(LOOKS) as LookName[];
  const exprs: ExpressionName[] = ["happy", "neutral", "shocked", "think", "smug", "worried"];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${palette.indigo600}, ${palette.midnight})` }}>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        <text x={60} y={70} fill={palette.cream} fontFamily={fonts.display} fontWeight={700} fontSize={44}>
          RIPPLE RULES · CAST
        </text>
        {looks.map((l, i) => {
          const x = 110 + i * 155;
          const y = 470;
          return (
            <g key={l}>
              <ellipse cx={x} cy={y + 4} rx={44} ry={8} fill={palette.ink} opacity={0.5} />
              <g transform={`translate(${x} ${y}) scale(${0.78 * LOOKS[l].size})`}>
                <StickFigure pose={addPose(POSES.stand, motionLayer("idle", t, i).d)} expression={exprs[i % exprs.length]} look={l} t={t} seed={i} light={{ side: 1, color: palette.sun, strength: 0.85 }} />
              </g>
              <text x={x} y={y + 40} fill={palette.indigo200} fontFamily={fonts.body} fontSize={20} textAnchor="middle" fontWeight={700}>
                {l}
              </text>
            </g>
          );
        })}
        {Array.from({ length: 12 }).map((_, i) => {
          const x = 110 + i * 155;
          const y = 960;
          return (
            <g key={i}>
              <ellipse cx={x} cy={y + 4} rx={44} ry={8} fill={palette.ink} opacity={0.5} />
              <g transform={`translate(${x} ${y}) scale(0.72)`}>
                <StickFigure
                  pose={addPose(POSES[(["stand", "wave", "point", "shrug", "think", "relaxed"] as PoseName[])[i % 6]], motionLayer("idle", t, i + 20).d)}
                  expression={exprs[(i + 2) % exprs.length]}
                  look="neighbor"
                  outfit={crowdOutfit(i + 1)}
                  hair={crowdHair(i + 1)}
                  t={t}
                  seed={i + 30}
                  light={{ side: -1, color: palette.cream, strength: 0.7 }}
                />
              </g>
            </g>
          );
        })}
        <text x={60} y={640} fill={palette.mint} fontFamily={fonts.body} fontSize={22} fontWeight={700}>
          crowd generator · crowdOutfit(seed) + crowdHair(seed)
        </text>
      </svg>
    </AbsoluteFill>
  );
};
