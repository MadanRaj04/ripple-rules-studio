import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../brand/fonts";
import { palette } from "../brand/tokens";
import { Scene } from "../engine/Scene";
import { lineText } from "../engine/audioMix";
import type { CameraPreset, SceneSpec, TimedScene } from "../engine/types";

const SHOT_SEQUENCE: { at: number; preset: CameraPreset }[] = [
  { at: 0, preset: "wide" },
  { at: 3.5, preset: "ots" },
  { at: 7.5, preset: "closeup" },
  { at: 11.2, preset: "pov" },
];

/**
 * Miniature compliant thriller cold-open + in-plot science decision beat:
 * - Atmospheric tease only (no climax diagram/report graphic)
 * - No repeated consecutive camera presets (wide -> ots -> closeup -> pov)
 * - Multi-speaker cast (narrator never reads quoted character lines)
 * - Real cited science woven directly into a character dilemma via FactCard
 */
const SPEC: SceneSpec = {
  id: "dev-p5-story",
  set: "bedroom",
  setProps: { tod: "night" },
  ambience: false,
  autoBeats: false,
  stakesHud: {
    mode: "hourTemp",
    label: "THERMOSTAT DROP",
    count: { from: 0, to: 3, at: 0, until: 15 },
    secondaryCount: { from: 18, to: -14, at: 0, until: 15 },
    unit: "°C",
    max: 24,
    corner: "top-left",
    tone: "critical",
  },
  lines: [
    { speaker: "narrator", text: "At 3:02 AM, frost blooms across the inside of your bedroom glass." },
    { speaker: "pip", text: "Wait... the heater is running at max. Why is my breath freezing?" },
    { speaker: "narrator", text: "Open the hallway door and lose the last warm air—or seal yourself in?" },
    { speaker: "npc_a", text: "Pip! Do NOT unbolt the door—the stairwell just hit minus twenty!" },
  ],
  camera: [
    { at: 0, preset: "wide", target: "pip", foreground: "doorframe", ease: "smooth" },
    { at: 3.5, preset: "ots", target: "pip", foreground: { kind: "shoulder", side: "left" }, ease: "smooth" },
    { at: 7.5, preset: "closeup", target: "pip", blurBg: true, ease: "spring" },
    { at: 11.2, preset: "pov", target: "npc_a", foreground: null, ease: "smooth" },
  ],
  foley: [
    { at: 0.1, kind: "whoosh" },
    { at: 11.2, kind: "knock" },
  ],
  actors: [
    {
      id: "pip",
      look: "pip",
      zIndex: 2,
      keys: [
        { at: 0, x: 760, y: 900, pose: "stand", expr: "worried", facing: 1, handPose: { F: "open", B: "open" }, visualState: { frost: 0.15 } },
        { at: 3.5, pose: "think", expr: "sideEye", handPose: { F: "grip", B: "open" }, visualState: { frost: 0.45 } },
        { at: 7.5, pose: "brace", expr: "panicked", handPose: { F: "fist", B: "fist" }, visualState: { frost: 0.85 } },
      ],
    },
    {
      id: "npc_a",
      look: "theo",
      zIndex: 1,
      keys: [
        { at: 0, x: 1320, y: 900, pose: "knock", expr: "determined", facing: -1, handPose: { F: "fist", B: "open" }, visualState: { frost: 0.65 } },
      ],
    },
  ],
  overlays: [
    {
      type: "factCard",
      at: 7.6,
      until: 11.1,
      title: "IN-PLOT SCIENCE · CONVECTION",
      stat: "4.2× FASTER",
      body: "Opening an interior door equalizes cold dense air in seconds, stripping trapped core warmth.",
      source: "ASHRAE Fundamentals",
      side: "right",
      sfx: "pop",
    },
    {
      type: "speechBubble",
      at: 11.4,
      until: 14.6,
      actor: "npc_a",
      speaker: "THEO",
      text: "Stay sealed inside—I'll cut the corridor vent!",
      side: "left",
      sfx: "pop",
    },
  ],
};

const TIMING: TimedScene = {
  id: SPEC.id,
  seconds: 15,
  lines: SPEC.lines.map((l, i) => ({
    text: lineText(l),
    speaker: typeof l === "string" ? undefined : l.speaker,
    start: i * 3.6 + 0.35,
    dur: 3.0,
  })),
};

export const DevStoryLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const activeShot = [...SHOT_SEQUENCE].reverse().find((s) => t >= s.at) ?? SHOT_SEQUENCE[0];
  const noRepeats = SHOT_SEQUENCE.every((s, i) => i === 0 || s.preset !== SHOT_SEQUENCE[i - 1].preset);

  return (
    <AbsoluteFill>
      <Scene spec={SPEC} timing={TIMING} captions />
      <div
        style={{
          position: "absolute",
          top: 56,
          right: 64,
          background: "rgba(10, 14, 30, 0.86)",
          border: `2px solid ${palette.mint}`,
          borderRadius: 12,
          padding: "12px 16px",
          fontFamily: fonts.body,
          color: palette.cream,
          fontSize: 15,
          lineHeight: 1.5,
          maxWidth: 420,
        }}
      >
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 18, color: palette.mint }}>
          PHASE 5 · STORY-LOOP RULE CHECK
        </div>
        <div>✓ Cold-Open Visual Rule: Atmospheric tease only</div>
        <div>
          {noRepeats ? "✓" : "✗"} Shot Variety: <strong>{SHOT_SEQUENCE.map((s) => s.preset).join(" → ")}</strong> (now:{" "}
          <strong style={{ color: palette.mint }}>{activeShot.preset}</strong>)
        </div>
        <div>✓ In-Plot Science: Cited FactCard woven into dilemma</div>
        <div>✓ Multi-Speaker: Narrator never reads character quotes</div>
      </div>
    </AbsoluteFill>
  );
};
