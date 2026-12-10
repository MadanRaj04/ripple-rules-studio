import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../brand/fonts";
import { palette } from "../brand/tokens";
import { StickFigure } from "../character/StickFigure";
import { POSES, addPose, motionLayer, solve } from "../character/rig";
import { ExpressionName } from "../character/expressions";
import { HandPose, handAnchor } from "../character/hands";
import { blinkAmount, speechEnergy } from "../character/motion";
import { PropShape } from "../world/props";

const HAND_POSES: { pose: HandPose; label: string; prop?: "phone" | "mug" | "alarm" }[] = [
  { pose: "open", label: "open" },
  { pose: "point", label: "point" },
  { pose: "grip", label: "grip + phone anchor", prop: "phone" },
  { pose: "fist", label: "fist" },
];

const STORY_EXPRS: ExpressionName[] = ["tired", "sideEye", "smirk", "deadpan", "worried", "panicked", "determined"];

export const DevCharacterActing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Progressive visual state sweep across 12s (0-4s exhaustion, 4-8s frost, 8-12s ageLevel)
  const exhaustion = t < 4 ? interpolate(t, [0.3, 3.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const frost = t >= 4 && t < 8 ? interpolate(t, [4.3, 7.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const ageLevel = t >= 8 ? interpolate(t, [8.3, 11.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const stateLabel = t < 4 ? `exhaustion ${(exhaustion * 100).toFixed(0)}%` : t < 8 ? `frost ${(frost * 100).toFixed(0)}%` : `ageLevel ${(ageLevel * 100).toFixed(0)}%`;

  // Active speech window every 2.5s to showcase dialogue-synced mouth & head-nod micro-life
  const spWindow = { start: Math.floor(t / 3) * 3 + 0.3, dur: 2.0 };
  const sp = speechEnergy(t, spWindow, 3);
  const idle = motionLayer("idle", t, 1);

  return (
    <AbsoluteFill style={{ background: palette.midnight }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <text x={60} y={64} fill={palette.cream} fontFamily={fonts.display} fontWeight={700} fontSize={40}>
          PHASE 2 · CHARACTER ACTING, HANDS &amp; VISUAL STATE
        </text>
        <text x={60} y={96} fill={palette.mint} fontFamily={fonts.body} fontSize={20} fontWeight={600}>
          4 articulated hand poses + prop anchor · 7 storytelling expressions · blink &amp; speech micro-life · progressive state ({stateLabel})
        </text>

        {/* Row 1: 4 Articulated Hand Poses */}
        <text x={60} y={152} fill={palette.indigo200} fontFamily={fonts.display} fontSize={22} fontWeight={700}>
          ARTICULATED HAND PRESETS
        </text>
        {HAND_POSES.map((h, i) => {
          const x = 190 + i * 320;
          const y = 455;
          const basePose = h.pose === "point" ? POSES.point : h.pose === "open" ? POSES.wave : h.pose === "grip" ? POSES.reachForward : POSES.shout;
          const posed = addPose(basePose, idle.d);
          const sk = solve(posed, true);
          const anc = handAnchor(sk.elbowF, sk.handF, h.pose);
          return (
            <g key={h.pose}>
              <rect x={x - 130} y={170} width={260} height={330} rx={16} fill="rgba(255,255,255,0.04)" stroke="rgba(127,242,210,0.22)" />
              <g transform={`translate(${x} ${y}) scale(0.75)`}>
                <StickFigure
                  pose={posed}
                  expression={h.pose === "fist" ? "determined" : "neutral"}
                  look="pip"
                  t={t}
                  seed={i + 1}
                  handPose={{ F: h.pose, B: h.pose }}
                  light={{ side: 1, color: palette.sun, strength: 0.85 }}
                />
                {h.prop ? (
                  <g transform={`translate(${anc.x} ${anc.y}) rotate(${anc.angleDeg - 70}) scale(0.62)`}>
                    <PropShape kind={h.prop} t={t} seed={i + 1} />
                  </g>
                ) : null}
                {/* tiny mint dot visualizing the prop-attachment anchor */}
                <circle cx={anc.x} cy={anc.y} r={4} fill={palette.mint} />
              </g>
              <text x={x} y={488} fill={palette.cream} fontFamily={fonts.body} fontSize={18} textAnchor="middle" fontWeight={700}>
                {h.label}
              </text>
            </g>
          );
        })}

        {/* Right Hero Panel: Progressive Visual State + Speech Micro-Life */}
        <rect x={1400} y={170} width={460} height={540} rx={20} fill="rgba(255,255,255,0.05)" stroke={palette.mint} strokeWidth={2} />
        <text x={1630} y={208} fill={palette.mint} fontFamily={fonts.display} fontSize={22} textAnchor="middle" fontWeight={700}>
          MICRO-LIFE &amp; VISUAL STATE
        </text>
        <text x={1630} y={236} fill={palette.indigo200} fontFamily={fonts.body} fontSize={17} textAnchor="middle">
          {stateLabel} · speech {(sp.mouth * 100).toFixed(0)}%
        </text>
        <g transform="translate(1630 650) scale(1.12)">
          <StickFigure
            pose={addPose(POSES.stand, { ...idle.d, head: (idle.d.head ?? 0) + sp.headNod, lean: exhaustion * 6 + ageLevel * 8 })}
            expression={t < 4 ? "tired" : t < 8 ? "worried" : "determined"}
            look="theo"
            t={t}
            seed={9}
            handPose={{ F: "open", B: "grip" }}
            speaking={sp.mouth}
            visualState={{ exhaustion, frost, ageLevel }}
            life={{ blink: blinkAmount(t, 9) }}
            light={{ side: 1, color: frost > 0.2 ? "#BDEFFF" : palette.sun, strength: 0.9 }}
          />
        </g>

        {/* Row 2: 7 Storytelling Expressions */}
        <text x={60} y={575} fill={palette.indigo200} fontFamily={fonts.display} fontSize={22} fontWeight={700}>
          7 STORYTELLING EXPRESSIONS
        </text>
        {STORY_EXPRS.map((e, i) => {
          const x = 148 + i * 184;
          const y = 785;
          return (
            <g key={e}>
              <rect x={x - 80} y={600} width={160} height={240} rx={14} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.12)" />
              <g transform={`translate(${x} ${y + 235}) scale(1.05)`}>
                <StickFigure
                  pose={POSES.stand}
                  expression={e}
                  look="pip"
                  t={t}
                  seed={i + 12}
                  part="head"
                  life={{ blink: e === "tired" ? 0 : blinkAmount(t, i + 12) }}
                />
              </g>
              <text x={x} y={824} fill={palette.cream} fontFamily={fonts.body} fontSize={19} textAnchor="middle" fontWeight={700}>
                {e}
              </text>
            </g>
          );
        })}

        {/* Bottom safe-zone footer */}
        <text x={60} y={960} fill={palette.indigo200} fontFamily={fonts.body} fontSize={18} opacity={0.8}>
          Green dot on hands = single prop-attachment anchor aligned to forearm angle. Speaking indicator pulses mouth &amp; head-nod deterministically.
        </text>
      </svg>
    </AbsoluteFill>
  );
};
