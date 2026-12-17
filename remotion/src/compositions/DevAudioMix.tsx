import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { fonts } from "../brand/fonts";
import { palette } from "../brand/tokens";
import { EpisodeCtx } from "../engine/EpisodeContext";
import { Scene } from "../engine/Scene";
import { FOLEY_MAP, STRICT_DUCK_DB, buildSpeechDuckCurve, dbToGain } from "../engine/audioMix";
import { planMusic } from "../engine/music";
import type { EpisodeSpec, EpisodeTiming, FoleyKind, SceneSpec, SpeakerId } from "../engine/types";

const SPEAKER_COLORS: Record<SpeakerId, string> = {
  narrator: palette.mint,
  pip: palette.coral,
  flint: "#8B7CF6",
  npc_a: "#7DB6FF",
  npc_b: "#F4C96B",
  pip_kid: "#FF8A7E",
  theo_old: "#9FB4C0",
};

const SCENE: SceneSpec = {
  id: "dev-p3-audio",
  set: "bedroom",
  setProps: { tod: "night" },
  ambience: "room",
  duckAmbience: true,
  autoBeats: false,
  lines: [
    { speaker: "narrator", text: "At midnight, the hallway outside goes completely silent." },
    { speaker: "pip", text: "Wait... did you just hear that knock?" },
    { speaker: "npc_a", text: "Don't open the door, Pip. Check the alarm first." },
    { speaker: "npc_b", text: "Too late—the timer just hit zero." },
  ],
  foley: [
    { at: 0.2, kind: "whoosh" },
    { at: 2.2, kind: "pop" },
    { at: 3.1, kind: "knock" },
    { at: 6.1, kind: "alarm" },
    { at: 9.0, kind: "thud" },
    { at: 10.6, kind: "reveal" },
  ],
  actors: [
    {
      id: "pip",
      look: "pip",
      keys: [
        { at: 0, x: 760, y: 900, pose: "stand", expr: "worried", facing: 1, handPose: { F: "open", B: "open" } },
        { at: 3.1, pose: "shock", expr: "panicked" },
        { at: 9.0, pose: "brace", expr: "determined" },
      ],
    },
    {
      id: "npc_a",
      look: "theo",
      keys: [
        { at: 0, x: 1180, y: 900, pose: "point", expr: "determined", facing: -1, handPose: { F: "point", B: "fist" } },
      ],
    },
  ],
};

const EP: EpisodeSpec = {
  id: "dev-p3-audio",
  title: "Dev Phase 3 Audio Mix",
  strictDucking: true,
  voice: {
    provider: "none",
    speakers: {
      narrator: { ref: "voices/explainer", seed: 7 },
      pip: { ref: "voices/pip", seed: 11 },
      npc_a: { ref: "voices/npc_a", seed: 19 },
      npc_b: { ref: "voices/npc_b", seed: 23 },
    },
  },
  music: {
    volume: 0.34,
    duckDb: STRICT_DUCK_DB,
    beds: [{ from: "dev-p3-audio", src: "music/danger.wav" }],
  },
  scenes: [SCENE],
};

const TIMING: EpisodeTiming = {
  transitionSeconds: 0.6,
  scenes: [
    {
      id: SCENE.id,
      seconds: 12,
      startFrame: 0,
      frames: 360,
      lines: [
        { speaker: "narrator", text: "At midnight, the hallway outside goes completely silent.", start: 0.6, dur: 2.1 },
        { speaker: "pip", text: "Wait... did you just hear that knock?", start: 3.4, dur: 2.0 },
        { speaker: "npc_a", text: "Don't open the door, Pip. Check the alarm first.", start: 6.4, dur: 2.1 },
        { speaker: "npc_b", text: "Too late—the timer just hit zero.", start: 9.2, dur: 2.0 },
      ],
    },
  ],
};

const FOLEY_ITEMS: { at: number; kind: FoleyKind }[] = [
  { at: 0.2, kind: "whoosh" },
  { at: 2.2, kind: "pop" },
  { at: 3.1, kind: "knock" },
  { at: 6.1, kind: "alarm" },
  { at: 9.0, kind: "thud" },
  { at: 10.6, kind: "reveal" },
];

export const DevAudioMix: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const music = useMemo(() => planMusic(EP, TIMING, fps, durationInFrames), [fps, durationInFrames]);
  const duckCurve = useMemo(
    () =>
      buildSpeechDuckCurve(
        TIMING.scenes[0].lines.map((l) => ({ startFrame: l.start * fps, endFrame: (l.start + l.dur) * fps })),
        fps,
        durationInFrames,
        dbToGain(STRICT_DUCK_DB),
      ),
    [fps, durationInFrames],
  );
  const gain = duckCurve[Math.min(duckCurve.length - 1, frame)];
  const db = 20 * Math.log10(Math.max(1e-4, gain));
  const activeLine = TIMING.scenes[0].lines.find((l) => t >= l.start && t <= l.start + l.dur);
  const activeSpeaker = activeLine?.speaker ?? null;

  return (
    <EpisodeCtx.Provider value={{ ep: EP, timing: TIMING }}>
      <AbsoluteFill>
        <Scene spec={SCENE} timing={TIMING.scenes[0]} captions />
        {music.map((b) => (
          <Sequence key={b.key} from={b.from} durationInFrames={b.frames} layout="none">
            <Audio src={staticFile(b.src)} volume={b.volume} loop loopVolumeCurveBehavior="extend" />
          </Sequence>
        ))}

        {/* Dev Telemetry Panel: Speaker + Live -14 dB Ducking Meter + Beat Foley */}
        <div
          style={{
            position: "absolute",
            top: 32,
            left: 44,
            right: 44,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 20,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              background: "rgba(10, 14, 30, 0.86)",
              border: `2px solid ${palette.mint}`,
              borderRadius: 14,
              padding: "14px 20px",
              color: palette.cream,
              fontFamily: fonts.body,
              minWidth: 520,
            }}
          >
            <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 22, color: palette.mint }}>
              PHASE 3 · MULTI-SPEAKER, -14 dB DUCKING &amp; FOLEY
            </div>
            <div style={{ marginTop: 8, fontSize: 18 }}>
              Active Speaker:{" "}
              <strong style={{ color: activeSpeaker ? SPEAKER_COLORS[activeSpeaker] : "#9AA5C4" }}>
                {activeSpeaker ? activeSpeaker.toUpperCase() : "SILENCE (BED FULL)"}
              </strong>
            </div>
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 16, width: 150 }}>Bed Gain: {db.toFixed(1)} dB</span>
              <div style={{ flex: 1, height: 14, background: "rgba(255,255,255,0.12)", borderRadius: 7, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${Math.round(gain * 100)}%`,
                    height: "100%",
                    background: db <= -10 ? palette.coral : palette.mint,
                  }}
                />
              </div>
              <span style={{ fontSize: 15, width: 58, textAlign: "right" }}>{(gain * 100).toFixed(0)}%</span>
            </div>
          </div>

          <div
            style={{
              background: "rgba(10, 14, 30, 0.86)",
              border: "2px solid rgba(255,255,255,0.2)",
              borderRadius: 14,
              padding: "12px 16px",
              color: palette.cream,
              fontFamily: fonts.body,
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              maxWidth: 640,
            }}
          >
            {FOLEY_ITEMS.map((f) => {
              const hit = t >= f.at && t <= f.at + 0.7;
              return (
                <div
                  key={`${f.kind}-${f.at}`}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 8,
                    background: hit ? palette.mint : "rgba(255,255,255,0.08)",
                    color: hit ? palette.midnight : palette.cream,
                    fontWeight: 700,
                    fontSize: 15,
                  }}
                >
                  {f.kind.toUpperCase()} ({f.at}s) · {FOLEY_MAP[f.kind].replace("sfx/", "")}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </EpisodeCtx.Provider>
  );
};
