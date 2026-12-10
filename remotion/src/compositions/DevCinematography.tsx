import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../brand/fonts";
import { palette } from "../brand/tokens";
import { Scene } from "../engine/Scene";
import { checkBlockingGuardrails, resolveCameraShot } from "../engine/cinematography";
import { lineText } from "../engine/audioMix";
import { SETS } from "../world/sets";
import type { SceneSpec, TimedScene } from "../engine/types";

const SPEC: SceneSpec = {
  id: "dev-p1-cine",
  set: "bedroom",
  setProps: { tod: "night" },
  ambience: false,
  autoBeats: false,
  blockingCheck: true,
  lines: [
    "Wide establishing shot with doorframe foreground silhouette.",
    "Medium shot easing smoothly onto Pip (z-order: Pip in front).",
    "Tight closeup with dark atmospheric tint, rim light, and static 2px background blur.",
    "Over-the-shoulder shot framing Pip cleanly against foreground shoulder silhouette.",
    "First-person POV: looking through Pip's eyes as Theo faces you across the desk.",
  ],
  camera: [
    { at: 0, preset: "wide", target: "pip", foreground: "doorframe", ease: "smooth" },
    { at: 3, preset: "medium", target: "pip", foreground: null, ease: "smooth" },
    { at: 6, preset: "closeup", target: "pip", blurBg: true, ease: "spring" },
    { at: 9, preset: "ots", target: "pip", foreground: { kind: "shoulder", side: "left" }, ease: "smooth" },
    { at: 12, preset: "pov", target: "theo", foreground: "deskEdge", ease: "snap" },
  ],
  actors: [
    {
      id: "pip",
      look: "pip",
      zIndex: 2,
      keys: [
        { at: 0, x: 820, y: 900, pose: "stand", expr: "neutral", facing: 1, opacity: 1 },
        { at: 3, x: 960, y: 900, pose: "think", expr: "worried" },
        { at: 6, x: 960, y: 900, pose: "shock", expr: "shocked" },
        { at: 9, x: 1040, y: 900, pose: "point", expr: "determined" },
        // On POV beat (12s), camera IS Pip's eyes, so Pip steps off-camera
        { at: 11.98, opacity: 1 },
        { at: 12.0, opacity: 0 },
      ],
    },
    {
      id: "theo",
      look: "theo",
      zIndex: 1,
      keys: [
        { at: 0, x: 1300, y: 900, pose: "relaxed", expr: "calm", facing: -1, turn: 0 },
        { at: 9, pose: "wave", expr: "happy", turn: 0 },
        // On POV beat (12s), Theo turns straight to camera and speaks directly at the viewer
        { at: 12, x: 1200, y: 900, pose: "point", expr: "determined", facing: -1, turn: 0.92, handPose: { F: "point", B: "open" } },
      ],
    },
  ],
};

const TIMING: TimedScene = {
  id: SPEC.id,
  seconds: 15,
  lines: SPEC.lines.map((l, i) => ({
    text: lineText(l),
    start: i * 3 + 0.15,
    dur: 2.6,
  })),
};

export const DevCinematography: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const set = SETS[SPEC.set];
  const shot = resolveCameraShot(SPEC, TIMING, t, fps, set.w, set.h);
  const warnings = shot ? checkBlockingGuardrails(SPEC, TIMING, t, shot.cam, shot.foreground) : [];

  return (
    <AbsoluteFill>
      <Scene spec={SPEC} timing={TIMING} captions />
      {/* Dev inspection badge */}
      <div
        style={{
          position: "absolute",
          top: 32,
          left: 40,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          background: "rgba(10, 14, 30, 0.84)",
          border: `2px solid ${palette.mint}`,
          borderRadius: 12,
          padding: "12px 18px",
          fontFamily: fonts.body,
          color: palette.cream,
        }}
      >
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 22, color: palette.mint, letterSpacing: 1 }}>
          PHASE 1 · CINEMATOGRAPHY &amp; 2.5D DEPTH
        </div>
        <div style={{ fontSize: 18 }}>
          Preset: <strong>{(shot?.preset ?? "none").toUpperCase()}</strong> · Zoom: <strong>{(shot?.cam.zoom ?? 1).toFixed(2)}×</strong> · Tint:{" "}
          <strong>{shot?.backdropTint ? "ON (0.28)" : "OFF"}</strong> · Static BG Blur: <strong>{shot?.staticBgBlur ?? 0}px</strong> · FG:{" "}
          <strong>{shot?.foreground?.kind ?? "none"}</strong>
        </div>
        <div style={{ fontSize: 16, color: warnings.length ? "#FF7B6B" : palette.mint }}>
          Blocking Guardrails: {warnings.length ? warnings.map((w) => w.kind).join(", ") : "OK · Deterministic z-order (pip z=2 > theo z=1)"}
        </div>
      </div>
    </AbsoluteFill>
  );
};
