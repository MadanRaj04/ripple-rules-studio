import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../brand/fonts";
import { palette } from "../brand/tokens";
import { Scene } from "../engine/Scene";
import { SAFE_ZONE } from "../engine/safeZone";
import { StakesTracker } from "../overlays/DiegeticUI";
import { lineText } from "../engine/audioMix";
import type { SceneSpec, StakesHudMode, TimedScene } from "../engine/types";

const SPEC: SceneSpec = {
  id: "dev-p4-ui",
  set: "kitchen",
  setProps: { tod: "dusk" },
  ambience: false,
  autoBeats: false,
  lines: [
    { speaker: "pip", text: "Every three seconds the corner tracker switches escalation mode." },
    { speaker: "pip", text: "Speech bubbles and science cards pop in cleanly inside the safe zone." },
    { speaker: "narrator", text: "Official documents slide in with rubber stamps and never cover Pip's head." },
    { speaker: "narrator", text: "Bottom 210px stays strictly reserved for captions." },
  ],
  camera: [{ at: 0, preset: "medium", target: "pip", foreground: null }],
  actors: [
    {
      id: "pip",
      look: "pip",
      keys: [
        { at: 0, x: 520, y: 980, pose: "stand", expr: "worried", facing: 1, handPose: { F: "open", B: "open" } },
        { at: 4, pose: "point", expr: "determined", handPose: { F: "point", B: "open" } },
        { at: 9, pose: "think", expr: "tired", handPose: { F: "grip", B: "open" } },
      ],
    },
  ],
  overlays: [
    {
      type: "speechBubble",
      at: 0.6,
      until: 4.5,
      actor: "pip",
      speaker: "PIP",
      text: "Check the temperature drop—and watch the safe zone!",
      side: "right",
      sfx: "pop",
    },
    {
      type: "factCard",
      at: 4.8,
      until: 9.4,
      title: "PHYSIOLOGY · REAL SCIENCE",
      stat: "-18°C",
      body: "Exposed skin can develop frostbite in under 30 minutes at -18°C with light wind chill.",
      source: "NWS Wind Chill Chart",
      side: "right",
      sfx: "pop",
    },
    {
      type: "document",
      at: 9.6,
      until: 14.5,
      kind: "notice",
      header: "EMERGENCY DISTRICT CURFEW",
      body: "All residential heating grids will rotate off for 45 minutes per hour until midnight.",
      stamp: "ACTIVE",
      footer: "Municipal Grid Dispatch · Sector 4",
      side: "right",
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
    start: i * 3.6 + 0.3,
    dur: 3.1,
  })),
};

const MODES: { mode: StakesHudMode; label: string; value: (lt: number) => number; secondaryLabel?: string; secondaryValue?: (lt: number) => number; unit?: string; max?: number; tone: "calm" | "warn" | "critical" }[] = [
  { mode: "hourTemp", label: "HOUR / TEMP", value: (lt) => 6 + lt * 4, secondaryValue: (lt) => -4 - lt * 6, unit: "°C", max: 24, tone: "warn" },
  { mode: "survivalTimer", label: "SURVIVAL TIMER", value: (lt) => 3600 - lt * 120, tone: "critical" },
  { mode: "age", label: "BIOLOGICAL AGE", value: (lt) => 24 + lt * 18, unit: "YRS", tone: "warn" },
  { mode: "dayCount", label: "DAY COUNT", value: (lt) => 1 + lt * 9, max: 30, tone: "calm" },
  { mode: "letterTicker", label: "LIVE LETTER TICKER", value: (lt) => lt * 2.5, tone: "critical" },
];

export const DevDiegeticUI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const idx = Math.min(MODES.length - 1, Math.floor(t / 3));
  const lt = t - idx * 3;
  const cur = MODES[idx];

  return (
    <AbsoluteFill>
      <Scene spec={SPEC} timing={TIMING} captions />
      {/* Persistent Stakes Tracker cycling all 5 modes */}
      <StakesTracker
        t={lt}
        mode={cur.mode}
        label={cur.label}
        value={cur.value(lt)}
        secondaryLabel={cur.secondaryLabel}
        secondaryValue={cur.secondaryValue?.(lt)}
        unit={cur.unit}
        max={cur.max}
        corner="top-left"
        tone={cur.tone}
      />

      {/* Dashed safe-zone visual inspection guide */}
      <div
        style={{
          position: "absolute",
          left: SAFE_ZONE.left,
          top: SAFE_ZONE.top,
          width: SAFE_ZONE.width,
          height: SAFE_ZONE.height,
          border: `2px dashed rgba(61, 219, 176, 0.55)`,
          borderRadius: 8,
          pointerEvents: "none",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 12,
            bottom: 8,
            fontFamily: fonts.body,
            fontSize: 14,
            fontWeight: 700,
            color: palette.mint,
            background: "rgba(10,14,30,0.75)",
            padding: "3px 8px",
            borderRadius: 6,
          }}
        >
          SAFE ZONE (64px sides · 56px top · 210px caption margin)
        </div>
      </div>
    </AbsoluteFill>
  );
};
