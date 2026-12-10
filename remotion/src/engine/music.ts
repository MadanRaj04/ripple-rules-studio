import { buildSpeechDuckCurve, dbToGain, STRICT_DUCK_DB, SpeechWindow } from "./audioMix";
import { resolveAt } from "./timing";
import type { EpisodeSpec, EpisodeTiming } from "./types";

export type PlannedBed = { key: string; src: string; from: number; frames: number; volume: (frame: number) => number };

/** The episode's music, laid out on its frames: one looping bed per stretch of scenes, crossfaded,
 *  ducked under the narrator and faded out at the very end. */
export const planMusic = (ep: EpisodeSpec, timing: EpisodeTiming, fps: number, total: number): PlannedBed[] => {
  const m = ep.music;
  if (!m) return [];
  const beds = m.beds ?? (m.src ? [{ from: ep.scenes[0].id, src: m.src }] : []);
  if (!beds.length) return [];
  const starts = beds.map((b) => {
    const i = ep.scenes.findIndex((s) => s.id === b.from);
    if (i < 0) throw new Error(`music bed from "${b.from}": no scene with that id`);
    return timing.scenes[i].startFrame ?? 0;
  });

  // ducking: strict -14 dB auto-ducking when `ep.strictDucking` or `m.duckDb` is configured;
  // otherwise preserves exact legacy EP01–EP03 `m.duck ?? 1` curve.
  const strict = Boolean(ep.strictDucking || m.duckDb !== undefined);
  const duck = strict ? dbToGain(m.duckDb ?? STRICT_DUCK_DB) : (m.duck ?? 1);
  let g: Float32Array = new Float32Array(total + 1).fill(1);
  if (strict) {
    const windows: SpeechWindow[] = [];
    ep.scenes.forEach((_, i) => {
      const s0 = timing.scenes[i].startFrame ?? 0;
      for (const l of timing.scenes[i].lines) {
        windows.push({ startFrame: s0 + l.start * fps, endFrame: s0 + (l.start + l.dur) * fps });
      }
    });
    g = buildSpeechDuckCurve(windows, fps, total, duck);
  } else if (duck < 1) {
    const d = new Float32Array(total + 1);
    ep.scenes.forEach((_, i) => {
      const s0 = timing.scenes[i].startFrame ?? 0;
      for (const l of timing.scenes[i].lines) {
        if (!l.audio) continue;
        const a = Math.max(0, Math.floor(s0 + (l.start - 0.3) * fps));
        const b = Math.min(total, Math.ceil(s0 + (l.start + l.dur + 0.7) * fps));
        for (let f = a; f <= b; f++) d[f] = 1;
      }
    });
    // two box blurs of +-0.25 s
    const r = Math.round(0.25 * fps);
    const blur = (src: Float32Array) => {
      const ps = new Float64Array(total + 2);
      for (let f = 0; f <= total; f++) ps[f + 1] = ps[f] + src[f];
      const nx = new Float32Array(total + 1);
      for (let f = 0; f <= total; f++) {
        const lo = Math.max(0, f - r);
        const hi = Math.min(total, f + r);
        nx[f] = (ps[hi + 1] - ps[lo]) / (hi - lo + 1);
      }
      return nx;
    };
    const cur = blur(blur(d));
    for (let f = 0; f <= total; f++) g[f] = 1 - (1 - duck) * cur[f];
  }

  // drop-outs for twists (scene musicDips): the music falls away before a reveal and swells back after it
  ep.scenes.forEach((sc, i) => {
    const s0 = timing.scenes[i].startFrame ?? 0;
    for (const d of sc.musicDips ?? []) {
      const a = s0 + resolveAt(d.at, timing.scenes[i]) * fps;
      const b = s0 + resolveAt(d.until, timing.scenes[i]) * fps;
      const fall = Math.max(1, (d.fall ?? 0.35) * fps);
      const rise = Math.max(1, (d.rise ?? 0.6) * fps);
      const lv = d.level ?? 0.08;
      for (let f = Math.max(0, Math.floor(a - fall)); f <= Math.min(total, Math.ceil(b + rise)); f++) {
        const k = f < a ? (a - f) / fall : f > b ? (f - b) / rise : 0; // 0 = fully dipped, 1 = untouched
        const smooth = k * k * (3 - 2 * k);
        g[f] *= lv + (1 - lv) * Math.min(1, smooth);
      }
    }
  });

  const master = m.volume ?? 0.15;
  const out: PlannedBed[] = [];
  beds.forEach((b, k) => {
    if (!b.src) return;
    const from = starts[k];
    const fadeIn = Math.max(1, Math.round((b.fade ?? 1.5) * fps));
    const last = k === beds.length - 1;
    const next = last ? total : starts[k + 1];
    const fadeOut = last ? Math.round(2 * fps) : Math.max(1, Math.round((beds[k + 1].fade ?? 1.5) * fps));
    const end = last ? total : Math.min(total, next + fadeOut);
    const level = master * (b.volume ?? 1);
    out.push({
      key: `${k}-${b.src}`,
      src: b.src,
      from,
      frames: Math.max(1, end - from),
      volume: (f: number) => {
        const a = from + f;
        const fin = Math.min(1, (f + 1) / fadeIn);
        const fout = last ? Math.min(1, Math.max(0, (total - a) / fadeOut)) : Math.min(1, Math.max(0, 1 - (a - next) / fadeOut));
        return level * fin * fout * g[Math.min(total, Math.max(0, Math.floor(a)))];
      },
    });
  });
  return out;
};
