import type { DialogueEntry, FoleyKind, SpeakerId } from "./types";

/** Default strict ducking depth in dB when any voiceover/dialogue clip is active. */
export const STRICT_DUCK_DB = -14;

/** Convert decibels (e.g. -14) to linear amplitude gain (~0.1995). */
export const dbToGain = (db: number): number => Math.pow(10, db / 20);

/** Extract plain spoken/caption text from either a legacy string line or a structured DialogueLine. */
export const lineText = (entry: DialogueEntry): string => (typeof entry === "string" ? entry : entry.text);

/** Extract optional speaker ID from a dialogue entry (undefined for legacy plain strings). */
export const lineSpeaker = (entry: DialogueEntry): SpeakerId | undefined => (typeof entry === "string" ? undefined : entry.speaker);

/** Beat-level foley hook map -> public/sfx/*.wav */
export const FOLEY_MAP: Record<FoleyKind, string> = {
  whoosh: "sfx/whoosh.wav",
  pop: "sfx/pop.wav",
  knock: "sfx/knock.wav",
  alarm: "sfx/alarm.wav",
  thud: "sfx/thud.wav",
  reveal: "sfx/reveal.wav",
};

/** Default playback volumes per foley kind so cues sit cleanly under -16 LUFS VO. */
export const FOLEY_VOLUME: Record<FoleyKind, number> = {
  whoosh: 0.42,
  pop: 0.48,
  knock: 0.62,
  alarm: 0.45,
  thud: 0.65,
  reveal: 0.55,
};

export type SpeechWindow = { startFrame: number; endFrame: number };

/**
 * Pure per-frame gain multiplier curve (length `totalFrames + 1`):
 *  - `1.0` when no speech is active
 *  - `duckGain` (e.g. `dbToGain(-14) ≈ 0.20`) whenever any voiceover/dialogue window is active
 * Smooth lookahead + release prevents clicks and avoids pumping between tight sentences.
 */
export const buildSpeechDuckCurve = (
  windows: SpeechWindow[],
  fps: number,
  totalFrames: number,
  duckGain: number,
  opts: { prePad?: number; postPad?: number; smoothSec?: number } = {},
): Float32Array => {
  const n = Math.max(1, totalFrames);
  const out = new Float32Array(n + 1).fill(1);
  if (duckGain >= 0.999 || !windows.length) return out;

  const pre = Math.round((opts.prePad ?? 0.2) * fps);
  const post = Math.round((opts.postPad ?? 0.45) * fps);
  const active = new Float32Array(n + 1);
  for (const w of windows) {
    const a = Math.max(0, Math.floor(w.startFrame) - pre);
    const b = Math.min(n, Math.ceil(w.endFrame) + post);
    for (let f = a; f <= b; f++) active[f] = 1;
  }

  const r = Math.max(1, Math.round((opts.smoothSec ?? 0.16) * fps));
  const boxBlur = (src: Float32Array) => {
    const ps = new Float64Array(n + 2);
    for (let f = 0; f <= n; f++) ps[f + 1] = ps[f] + src[f];
    const nx = new Float32Array(n + 1);
    for (let f = 0; f <= n; f++) {
      const lo = Math.max(0, f - r);
      const hi = Math.min(n, f + r);
      nx[f] = (ps[hi + 1] - ps[lo]) / (hi - lo + 1);
    }
    return nx;
  };
  const smoothed = boxBlur(boxBlur(active));
  for (let f = 0; f <= n; f++) {
    out[f] = 1 - (1 - duckGain) * smoothed[f];
  }
  return out;
};
