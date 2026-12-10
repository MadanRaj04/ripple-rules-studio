import { Easing } from "remotion";
import { motion } from "../brand/tokens";
import { lineSpeaker, lineText } from "./audioMix";
import type { At, Ease, EpisodeSpec, EpisodeTiming, TimedLine, TimedScene, VoManifest } from "./types";

export const lineKey = (sceneId: string, i: number) => `${sceneId}:${i}`;

const estimate = (text: string) => {
  const words = text.trim().split(/\s+/).length;
  const pauses = (text.match(/[.,;:!?]/g) ?? []).length * 0.12;
  return Math.max(1.1, words * motion.secondsPerWord + pauses + 0.2);
};

/** Lay out every VO line on the scene timeline. Uses real audio durations when a manifest exists. */
export const resolveTiming = (ep: EpisodeSpec, manifest: VoManifest | null): EpisodeTiming => {
  const gap = ep.lineGap ?? motion.lineGap;
  const scenes: TimedScene[] = ep.scenes.map((s) => {
    let cursor = motion.sceneHead;
    const lines: TimedLine[] = s.lines.map((entry, i) => {
      const text = lineText(entry);
      const speaker = lineSpeaker(entry);
      const m = manifest?.lines[lineKey(s.id, i)];
      const dur = m && m.text === text ? m.seconds : estimate(text);
      const real = m && m.text === text;
      const line: TimedLine = {
        text,
        speaker: speaker ?? m?.speaker,
        start: cursor,
        dur,
        audio: real ? m.file : undefined,
        words: real ? m.words : undefined,
      };
      cursor += dur + gap;
      return line;
    });
    const natural = cursor - gap + motion.sceneTail + (s.hold ?? 0);
    const montage = (s.montage ?? []).reduce((sum, m) => sum + m.seconds, 0);
    return { id: s.id, lines, seconds: Math.max(natural, s.minSeconds ?? 0, montage) };
  });
  return { scenes, transitionSeconds: motion.transitionSeconds };
};

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");

/**
 * When word `word` (its `nth` occurrence) starts inside a line. Uses real word timings from the VO
 * manifest when present; otherwise spreads the line's duration over its words by length, with a
 * little extra time after punctuation (the narrator pauses there).
 */
export const wordTime = (line: TimedLine, word: string, nth = 1): number | null => {
  const target = norm(word);
  if (line.words?.length) {
    let n = 0;
    for (const w of line.words) if (norm(w.w) === target && ++n === nth) return line.start + w.t;
    return null;
  }
  const toks = line.text.replace(/\*/g, "").trim().split(/\s+/);
  const weight = (tok: string) => tok.length + 1.5 + (/[.,;:!?]$/.test(tok) ? 3 : 0);
  const total = toks.reduce((s, tk) => s + weight(tk), 0);
  const speak = Math.max(0.2, line.dur - 0.2);
  let acc = 0;
  let n = 0;
  for (const tk of toks) {
    if (norm(tk) === target && ++n === nth) return line.start + (acc / total) * speak;
    acc += weight(tk);
  }
  return null;
};

/**
 * Resolve an `At` anchor to seconds from scene start.
 *   number | "start" | "end" | "L2" | "L2.end" | "L2:phone" (when the narrator says "phone" in line 2)
 *   | "L2:phone#2" (second "phone"), each with an optional "+0.4" / "-0.2" offset.
 */
export const resolveAt = (at: At | undefined, scene: TimedScene, fallback = 0): number => {
  if (at === undefined) return fallback;
  if (typeof at === "number") return at;
  // one or more offsets are summed: "L2:word+0.3-0.1"
  const m = at.trim().match(/^(?:L(\d+)(?:(\.end)|:([A-Za-z0-9'-]+)(?:#(\d+))?)?|(end)|(start))((?:\s*[+-]\s*\d*\.?\d+)*)$/);
  if (!m) throw new Error(`Bad time anchor "${at}" in scene ${scene.id}`);
  const off = (m[7].match(/[+-]\s*\d*\.?\d+/g) ?? []).reduce((acc, o) => acc + parseFloat(o.replace(/\s/g, "")), 0);
  if (m[5]) return scene.seconds + off;
  if (m[6]) return off;
  const idx = parseInt(m[1], 10);
  const line = scene.lines[Math.min(idx, scene.lines.length - 1)];
  if (!line) return off;
  if (m[3]) {
    const w = wordTime(line, m[3], m[4] ? parseInt(m[4], 10) : 1);
    if (w === null) throw new Error(`Word "${m[3]}" not found in line ${idx} of scene ${scene.id}: "${line.text}"`);
    return w + off;
  }
  return (m[2] ? line.start + line.dur : line.start) + off;
};

/**
 * Drop: a fall under gravity that lands at u = 0.72 and bounces twice, each smaller (restitution).
 * Used as the "drop" ease for props and actors landing.
 */
export const dropEase = (u: number) => {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  if (u < 0.72) return (u / 0.72) ** 2;
  const bounce = (a: number, b: number, h: number) => {
    const m = (a + b) / 2;
    const k = (u - m) / ((b - a) / 2);
    return 1 - h * (1 - k * k);
  };
  if (u < 0.9) return bounce(0.72, 0.9, 0.07);
  return bounce(0.9, 1, 0.02);
};

const PUSH_A = 0.15;
export const pushEase = (u: number) => {
  const v = 1 / (1 - PUSH_A / 2);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return u < PUSH_A ? (v * u * u) / (2 * PUSH_A) : v * (u - PUSH_A / 2);
};

export const easeFn = (e: Ease | undefined): ((t: number) => number) => {
  switch (e) {
    case "drop":
      return dropEase;
    case "linear":
      return (t) => t;
    case "snap":
      return Easing.bezier(0.7, 0, 0.2, 1);
    case "out":
      // ease-out cubic: starts about 3x the average speed (an expo-out starts at 6x and reads as a jump)
      return Easing.bezier(0.33, 1, 0.68, 1);
    case "push":
      // a push-off in zero-g: speed builds over the first 15%, then a steady coast (no slowing down)
      return pushEase;
    case "in":
      return Easing.bezier(0.5, 0, 0.9, 0.4);
    case "spring":
      return Easing.bezier(0.34, 1.56, 0.64, 1); // gentle overshoot
    default:
      return Easing.bezier(0.45, 0, 0.25, 1);
  }
};

type Keyed = { at: At; ease?: Ease } & Record<string, unknown>;

/**
 * Sample a numeric property across keyframes. Keys that omit the property are
 * skipped, so you can animate x on some keys and pose on others.
 */
export const sampleNumber = <K extends Keyed>(keys: K[], prop: keyof K, t: number, scene: TimedScene, dflt: number): number => {
  const pts = keys
    .filter((k) => typeof k[prop] === "number")
    .map((k) => ({ t: resolveAt(k.at, scene), v: k[prop] as number, ease: k.ease }))
    .sort((a, b) => a.t - b.t);
  if (pts.length === 0) return dflt;
  if (t <= pts[0].t) return pts[0].v;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (t <= b.t) {
      const span = Math.max(1e-6, b.t - a.t);
      const p = easeFn(b.ease)((t - a.t) / span);
      return a.v + (b.v - a.v) * p;
    }
  }
  return pts[pts.length - 1].v;
};

/** Sample a discrete property: returns the latest value and when it was set (for blending). */
export const sampleStep = <K extends Keyed, V>(keys: K[], prop: keyof K, t: number, scene: TimedScene, dflt: V, holdFirst = true): { value: V; prev: V; since: number } => {
  const pts = keys
    .filter((k) => k[prop] !== undefined)
    .map((k) => ({ t: resolveAt(k.at, scene), v: k[prop] as V }))
    .sort((a, b) => a.t - b.t);
  let value = dflt;
  let prev = dflt;
  let since = -1e9;
  for (const p of pts) {
    if (p.t <= t) {
      prev = value;
      value = p.v;
      since = p.t;
    }
  }
  // before the first key: hold its value (pose, facing ...) unless the property is an action that
  // starts at its key (grips: you are not holding something before you grab it)
  if (holdFirst && pts.length && t < pts[0].t) {
    value = pts[0].v;
    prev = pts[0].v;
  }
  return { value, prev, since };
};

/** 0→1→0 envelope for overlays: in over `fade`s at `a`, out at `b`. */
export const envelope = (t: number, a: number, b: number, fade = 0.35) => {
  if (t < a || t > b) return 0;
  return Math.min(1, (t - a) / fade, (b - t) / fade);
};
