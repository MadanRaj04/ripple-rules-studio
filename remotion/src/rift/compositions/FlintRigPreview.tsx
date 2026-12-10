import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FLINT_COLORS,
  FlintExpression,
  FlintRig,
  springFlintPose,
  type FlintExpressionType,
  type FlintPose,
} from "../characters/FlintRig";

/**
 * Flint Rig QA Preview Composition (120 frames @ 24 fps = 5.00s).
 * Renders Flint at 2× zoom in 3 poses side-by-side on a dark Rift Void blueprint sheet:
 *   1. NEUTRAL T-POSE    (proportions ~1:3.5, open hands, full tunic/boots/cape readability)
 *   2. COMBAT READY      (3/4 action stance, glowing Rift Blade, spring-animated guard settle + breathing)
 *   3. MID-SWING SLASH   (deep 100° joint bends proving Joint Seal Rule, Battle Fierce, full bloom + cape lag)
 * Plus a clean bottom strip showcasing all 6 swappable expressions!
 */

const T_POSE: FlintPose = {
  torsoLean: 0,
  headTilt: 0,
  frontShoulder: -48,
  frontElbow: 0,
  backShoulder: 48,
  backElbow: 0,
  frontHip: -10,
  frontKnee: 0,
  backHip: 10,
  backKnee: 0,
  capeFlow: 0.1,
  expression: "determined",
  swordGlow: 0,
  showSword: false,
  openHands: true,
};

const COMBAT_PRE: FlintPose = {
  torsoLean: 4,
  headTilt: -2,
  frontShoulder: -38,
  frontElbow: -36,
  backShoulder: 28,
  backElbow: -28,
  frontHip: -18,
  frontKnee: 22,
  backHip: 18,
  backKnee: 16,
  capeFlow: 0.28,
  expression: "determined",
  swordGlow: 0.5,
  swordAngle: -4,
  showSword: true,
  openHands: false,
};

const COMBAT_READY: FlintPose = {
  torsoLean: 12,
  headTilt: -8,
  frontShoulder: -58,
  frontElbow: -42,
  backShoulder: -66,
  backElbow: -38,
  frontHip: -34,
  frontKnee: 42,
  backHip: 28,
  backKnee: 18,
  capeFlow: 0.65,
  expression: "determined",
  swordGlow: 0.85,
  swordAngle: 26,
  showSword: true,
  openHands: false,
};

const SLASH_WINDUP: FlintPose = {
  torsoLean: -10,
  headTilt: 6,
  frontShoulder: -138,
  frontElbow: -44,
  backShoulder: 46,
  backElbow: -46,
  frontHip: -26,
  frontKnee: 34,
  backHip: 26,
  backKnee: 28,
  capeFlow: -0.15,
  expression: "determined",
  swordGlow: 0.7,
  swordAngle: -28,
  showSword: true,
  openHands: false,
};

const MID_SWING_SLASH: FlintPose = {
  torsoLean: 24,
  headTilt: -18,
  frontShoulder: -78,
  frontElbow: -16,
  backShoulder: 54,
  backElbow: -88, // deep bend testing elbow joint seal!
  frontHip: -54,
  frontKnee: 86, // deep 86° knee bend testing knee joint seal!
  backHip: 44,
  backKnee: 24,
  capeFlow: 1.35,
  expression: "fierce",
  swordGlow: 1.0,
  swordAngle: 48,
  showSword: true,
  openHands: false,
};

const ALL_EXPRESSIONS: { type: FlintExpressionType; label: string }[] = [
  { type: "determined", label: "DETERMINED" },
  { type: "fierce", label: "BATTLE FIERCE" },
  { type: "smirk", label: "SMUG SMIRK" },
  { type: "shocked", label: "SHOCKED" },
  { type: "awe", label: "AWE" },
  { type: "battered", label: "BATTERED" },
];

export const FlintRigPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Snappy spring transitions for Pose 2 (Combat Ready) and Pose 3 (Mid-Swing Slash)
  // Loop slash smoothly at frame 72 so Studio playback shows both the wind-up and impact hold!
  const combatPose = springFlintPose(COMBAT_PRE, COMBAT_READY, frame, fps, 6);
  const slashCycle = frame < 72 ? frame : frame - 66;
  const slashPose =
    slashCycle < 14
      ? springFlintPose(COMBAT_READY, SLASH_WINDUP, slashCycle, fps, 0)
      : springFlintPose(SLASH_WINDUP, MID_SWING_SLASH, slashCycle, fps, 14);

  // Horizontal slash velocity cue for automatic 3–4 frame delayed cape trail lag
  const slashVelX = slashCycle >= 14 && slashCycle <= 26 ? 26 : 0;

  const PREVIEW_SCALE = 1.68; // ~2× zoom for close proportion, shading & joint-seal inspection!
  const FLOOR_Y = 768;

  // Compute exact grounded Y offset for Pose 2 & Pose 3's bent knees so boots stay planted squarely on FLOOR_Y!
  const RAD = Math.PI / 180;
  const legDrop = (hip: number, knee: number) =>
    Math.cos(hip * RAD) * 52 + Math.cos((hip + knee) * RAD) * 50 + 12;
  const slashGroundDrop = (114 - Math.max(legDrop(slashPose.frontHip, slashPose.frontKnee), legDrop(slashPose.backHip, slashPose.backKnee))) * PREVIEW_SCALE;
  const combatGroundDrop = (114 - Math.max(legDrop(combatPose.frontHip, combatPose.frontKnee), legDrop(combatPose.backHip, combatPose.backKnee))) * PREVIEW_SCALE;

  return (
    <AbsoluteFill style={{ background: "#111024", overflow: "hidden", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <radialGradient id="prev-bg" cx="50%" cy="42%" r="68%">
            <stop offset="0%" stopColor="#1D1B3A" />
            <stop offset="62%" stopColor="#14122B" />
            <stop offset="100%" stopColor="#0C0A1C" />
          </radialGradient>
          <linearGradient id="prev-slash-arc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF3B0" stopOpacity={0.85} />
            <stop offset="45%" stopColor="#FFB020" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
          </linearGradient>
        </defs>

        {/* Character Sheet Blueprint Background + Proportion Grid */}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#prev-bg)" />
        <g stroke="#2D2954" strokeWidth={1.2} opacity={0.55}>
          {Array.from({ length: 17 }, (_, i) => (
            <line key={`v${i}`} x1={i * 120} y1={0} x2={i * 120} y2={1080} />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 110} x2={1920} y2={i * 110} />
          ))}
        </g>

        {/* Subtle ~1:3.5 Proportion Reference Guide Lines (Floor, Hip, Neck, Head Crown) */}
        <g stroke="#7C3AED" strokeWidth={1.2} strokeDasharray="8 8" opacity={0.35}>
          <line x1={70} y1={FLOOR_Y} x2={1850} y2={FLOOR_Y} stroke="#FFB020" opacity={0.55} />
          <line x1={70} y1={FLOOR_Y - 114 * PREVIEW_SCALE} x2={1850} y2={FLOOR_Y - 114 * PREVIEW_SCALE} />
          <line x1={70} y1={FLOOR_Y - 202 * PREVIEW_SCALE} x2={1850} y2={FLOOR_Y - 202 * PREVIEW_SCALE} />
          <line x1={70} y1={FLOOR_Y - 296 * PREVIEW_SCALE} x2={1850} y2={FLOOR_Y - 296 * PREVIEW_SCALE} />
        </g>

        {/* Header Banner */}
        <text x={960} y={70} textAnchor="middle" fill="#FFB020" fontSize={36} fontWeight={800} letterSpacing={5}>
          FLINT — MODULAR PUPPET RIG PREVIEW (2× ZOOM)
        </text>
        <text x={960} y={102} textAnchor="middle" fill="#9D96C9" fontSize={18} fontWeight={600} letterSpacing={3}>
          CLOSED-PATH 3-LAYER CEL SHADING • ~1:3.5 PROPORTIONS • SPRING() MOTION • ZERO STICK LIMBS
        </text>

        {/* Ground Contact Pedestal Shadows */}
        {[350, 960, 1490].map((px, idx) => (
          <ellipse key={idx} cx={px} cy={FLOOR_Y + 6} rx={138} ry={18} fill="#080714" opacity={0.78} />
        ))}

        {/* ==================== POSE 1: FRONT-FACING NEUTRAL T-POSE ==================== */}
        <FlintRig
          x={350}
          y={FLOOR_Y}
          view="front"
          facing={1}
          scale={PREVIEW_SCALE}
          pose={T_POSE}
          enableIdle={false}
          uid="prev-tpose"
        />
        <text x={350} y={822} textAnchor="middle" fill="#EDE9FE" fontSize={22} fontWeight={800} letterSpacing={2}>
          1. FRONT T-POSE
        </text>
        <text x={350} y={848} textAnchor="middle" fill="#8B84B8" fontSize={15}>
          symmetrical front view • ~1:3.5 ratio • cape &amp; tunic
        </text>

        {/* ==================== POSE 2: COMBAT READY ==================== */}
        <FlintRig
          x={960}
          y={FLOOR_Y + combatGroundDrop}
          facing={1}
          scale={PREVIEW_SCALE}
          pose={combatPose}
          enableIdle={true}
          uid="prev-ready"
        />
        <text x={960} y={822} textAnchor="middle" fill="#EDE9FE" fontSize={22} fontWeight={800} letterSpacing={2}>
          2. COMBAT READY
        </text>
        <text x={960} y={848} textAnchor="middle" fill="#8B84B8" fontSize={15}>
          3/4 guard • spring() settle • idle breathing + Rift Blade bloom
        </text>

        {/* ==================== POSE 3: MID-SWING SLASH ==================== */}
        <FlintRig
          x={1490}
          y={FLOOR_Y + slashGroundDrop}
          facing={1}
          scale={PREVIEW_SCALE}
          pose={slashPose}
          velocityX={slashVelX}
          enableIdle={true}
          uid="prev-slash"
        />
        <text x={1490} y={822} textAnchor="middle" fill="#EDE9FE" fontSize={22} fontWeight={800} letterSpacing={2}>
          3. MID-SWING SLASH
        </text>
        <text x={1490} y={848} textAnchor="middle" fill="#8B84B8" fontSize={15}>
          deep 88° joint seals • Battle Fierce • cape trail lag
        </text>

        {/* ==================== BOTTOM EXPRESSION STRIP (ALL 6 PRESETS) ==================== */}
        <rect x={110} y={886} width={1700} height={152} rx={18} fill="#171530" stroke="#312C59" strokeWidth={2.5} />
        <text x={150} y={916} fill="#9D96C9" fontSize={14} fontWeight={700} letterSpacing={2}>
          SWAPPABLE EXPRESSIONS
        </text>
        {ALL_EXPRESSIONS.map((item, idx) => {
          const ex = 265 + idx * 278;
          const ey = 982;
          const headSil =
            "M -18,-86 C -26,-96 -28,-105 -25,-111 C -15,-108 -5,-99 3,-89 C 8,-94 14,-97 18,-98 C 17,-91 21,-85 27,-80 C 41,-70 46,-54 45,-38 C 43,-16 24,-2 0,-2 C -25,-2 -45,-20 -45,-46 C -45,-64 -35,-78 -18,-86 Z";
          return (
            <g key={item.type} transform={`translate(${ex} ${ey})`}>
              <g transform="translate(0 30) scale(0.74)">
                <defs>
                  <clipPath id={`exp-clip-${item.type}`}>
                    <path d={headSil} />
                  </clipPath>
                </defs>
                <path d={headSil} fill={FLINT_COLORS.headBase} />
                <g clipPath={`url(#exp-clip-${item.type})`}>
                  <path
                    d="M -50,-42 C -32,-12 18,-6 40,-38 C 48,-52 46,-82 54,-82 L 54,10 L -50,10 Z"
                    fill={FLINT_COLORS.headShadow}
                  />
                  <path
                    d="M -30,-56 C -26,-75 -8,-84 8,-80 C 12,-79 10,-73 4,-74 C -9,-76 -21,-68 -24,-54 C -25,-50 -31,-51 -30,-56 Z"
                    fill={FLINT_COLORS.headHighlight}
                    opacity={0.85}
                  />
                </g>
                <path d={headSil} fill="none" stroke={FLINT_COLORS.ink} strokeWidth={4.2} strokeLinejoin="round" />
                <g transform="translate(0 -48)">
                  <FlintExpression type={item.type} />
                </g>
              </g>
              <text x={0} y={46} textAnchor="middle" fill="#D4CEE8" fontSize={13} fontWeight={700} letterSpacing={1.5}>
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
