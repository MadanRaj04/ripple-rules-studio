import { resolveAt } from "./timing";
import type { SceneSpec, TimedScene } from "./types";

/**
 * RETENTION — viewers skip when nothing new happens on screen for a while.
 * A "visual event" is anything that changes the picture: a camera key, a pose/expression/position
 * key, a prop key, an overlay, a hook, a ripple, a follow. Narration alone doesn't count.
 *
 * deadStretches() lists the gaps between events that are longer than `maxGap` seconds.
 * The engine fills those gaps automatically with a slow push-in (+ depth of field) unless the
 * scene sets autoBeats: false, and scripts/retention.mjs reports them so you can add a real beat
 * (a meter, a burst, a punch, a cutaway) where it matters.
 */
export const visualEvents = (spec: SceneSpec, timing: TimedScene, deep = false): number[] => {
  const ts: number[] = [0, timing.seconds];
  const add = (at: unknown) => {
    if (at === undefined || at === null) return;
    const v = resolveAt(at as never, timing, NaN);
    if (Number.isFinite(v)) ts.push(v);
  };
  (spec.camera ?? []).forEach((k) => add(k.at));
  (spec.follow ?? []).forEach((f) => {
    add(f.at);
    add(f.until);
  });
  (spec.actors ?? []).forEach((a) => a.keys.forEach((k) => add(k.at)));
  (spec.props ?? []).forEach((p) => p.keys.forEach((k) => add(k.at)));
  (spec.overlays ?? []).forEach((o) => {
    add(o.at);
    if ("until" in o) add(o.until);
  });
  (spec.hooks ?? []).forEach((h) => {
    add(h.at);
    if ("until" in h) add(h.until);
  });
  (spec.ripples ?? []).forEach((r) => add(r.at));
  (spec.setKeys ?? []).forEach((k) => add(k.at));
  // deep (the retention REPORT only; the render's auto push-in keeps the shallow list so finished episodes don't
  // change): every keyed `at` / `from` / `until` inside a 3D stage (cameras, actors, holds, phases) or a Rift stage
  if (deep) {
    const walk = (v: unknown, depth: number) => {
      if (!v || typeof v !== "object" || depth > 6) return;
      if (Array.isArray(v)) return v.forEach((x) => walk(x, depth + 1));
      const o = v as Record<string, unknown>;
      for (const k of ["at", "from", "until"]) if (k in o && (typeof o[k] === "number" || typeof o[k] === "string")) add(o[k]);
      for (const x of Object.values(o)) walk(x, depth + 1);
    };
    const s = spec as unknown as { stage3d?: unknown; rift?: unknown };
    walk(s.stage3d, 0);
    walk(s.rift, 0);
    // a montage: every piece is a cut
    let cut = 0;
    for (const m of (spec as unknown as { montage?: { seconds: number }[] }).montage ?? []) add((cut += m.seconds));
    // a diagram's own timed beats
    (spec.overlays ?? []).forEach((o) => {
      const b = (o as { beats?: Record<string, unknown> }).beats;
      if (b) Object.values(b).forEach((v) => add(v));
    });
  }
  return [...new Set(ts.map((v) => Math.round(Math.max(0, Math.min(timing.seconds, v)) * 100) / 100))].sort((a, b) => a - b);
};

export const deadStretches = (spec: SceneSpec, timing: TimedScene, maxGap = 6, deep = false): { from: number; to: number }[] => {
  const ev = visualEvents(spec, timing, deep);
  const out: { from: number; to: number }[] = [];
  for (let i = 1; i < ev.length; i++) if (ev[i] - ev[i - 1] > maxGap) out.push({ from: ev[i - 1], to: ev[i] });
  return out;
};

const smooth = (x: number) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};

/**
 * Automatic beat: zoom multiplier for time t. Inside a dead stretch the camera creeps in (up to +8%),
 * and when the next event arrives it eases back out over half a second (the event motivates the move).
 */
export const autoBeatZoom = (stretches: { from: number; to: number }[], t: number) => {
  let z = 0;
  for (const s of stretches) {
    const len = s.to - s.from;
    const amt = Math.min(0.08, 0.012 * len);
    if (t >= s.from && t <= s.to) z = Math.max(z, amt * smooth((t - s.from - 0.6) / (len - 0.6)));
    else if (t > s.to && t < s.to + 0.5) z = Math.max(z, amt * (1 - smooth((t - s.to) / 0.5)));
  }
  return 1 + z;
};
