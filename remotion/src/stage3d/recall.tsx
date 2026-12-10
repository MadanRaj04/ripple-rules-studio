import React from "react";
import { fonts } from "../brand/fonts";
import { resolveAt } from "../engine/timing";
import type { RecallTag, RecallTone, Stage3dSpec, TimedScene } from "../engine/types";
import type { Drawable } from "./stage";

/**
 * TOTAL RECALL EFFECTS (EP04): what the rule looks like from inside your head.
 *  - tags:   a label pinned to a point in the room snaps on like a camera shutter: a white flash at the point,
 *            focus brackets closing on it, a leader line up to the label. It is drawn over the room (`over`).
 *  - swarm:  dozens of tags fanning out around one point, one after another (the fan effect's 47 answers).
 *  - replay: a playback frame over the whole shot (a memory replaying): brackets, label, timecode, scanlines.
 */
const TONE: Record<RecallTone, { line: string; fill: string; text: string }> = {
  mint: { line: "#3DDBB0", fill: "rgba(14,22,40,0.82)", text: "#E8FFF8" },
  amber: { line: "#FFC94A", fill: "rgba(30,22,10,0.82)", text: "#FFF3D6" },
  alarm: { line: "#FF8A7F", fill: "rgba(40,12,14,0.85)", text: "#FFE4E0" },
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rnd = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;

const tagBill = (tag: RecallTag, t0: t1Pair, t: number, small: number, side: 1 | -1, key: string): Drawable => ({
  kind: "bill",
  at: [tag.x, tag.y, tag.z],
  render: (sx, sy, k) => {
    const lt = t - t0[0];
    const out = clamp((t0[1] - t) / 0.3, 0, 1);
    const inn = clamp(lt / 0.22, 0, 1);
    const op = inn * out;
    if (op <= 0) return null;
    const s = clamp(1.5 * Math.sqrt(k / 2.3), 1.25, 1.9) * small;
    const tone = TONE[tag.tone ?? "mint"];
    const pop = 1 + (1 - inn) * 0.35;
    const br = 26 * s * (1 + 0.8 * (1 - clamp(lt / 0.3, 0, 1))); // focus brackets closing in
    const lx = sx + side * 34 * s;
    const ly = sy - 58 * s;
    const fs = 20 * s;
    const w = Math.max(tag.text.length, (tag.sub ?? "").length * 0.8) * fs * 0.6 + 26 * s;
    const h = (tag.sub ? 52 : 34) * s;
    const bx = side > 0 ? lx : lx - w;
    const flash = clamp(1 - lt / 0.28, 0, 1);
    const c = (dx: number, dy: number) => `M ${sx + dx * br} ${sy + dy * (br - 9 * s)} L ${sx + dx * br} ${sy + dy * br} L ${sx + dx * (br - 9 * s)} ${sy + dy * br}`;
    return (
      <g key={key} opacity={op}>
        {flash > 0 ? <circle cx={sx} cy={sy} r={(18 + 40 * (1 - flash)) * s} fill="#FFFFFF" opacity={0.7 * flash} /> : null}
        <path d={[c(-1, -1), c(1, -1), c(-1, 1), c(1, 1)].join(" ")} fill="none" stroke={tone.line} strokeWidth={2.6 * s} strokeLinecap="round" />
        <circle cx={sx} cy={sy} r={3.4 * s} fill={tone.line} />
        <path d={`M ${sx} ${sy} L ${lx} ${ly + h / 2}`} stroke={tone.line} strokeWidth={1.8 * s} opacity={0.85} />
        <g transform={`translate(${bx + w / 2} ${ly + h / 2}) scale(${pop}) translate(${-(bx + w / 2)} ${-(ly + h / 2)})`}>
          <rect x={bx} y={ly} width={w} height={h} rx={6 * s} fill={tone.fill} stroke={tone.line} strokeWidth={1.8 * s} />
          <text x={bx + 13 * s} y={ly + 23 * s} fontFamily={fonts.display} fontWeight={700} fontSize={fs} fill={tone.text} letterSpacing={0.6 * s}>{tag.text}</text>
          {tag.sub ? <text x={bx + 13 * s} y={ly + 43 * s} fontFamily={fonts.display} fontWeight={500} fontSize={fs * 0.72} fill={tone.line}>{tag.sub}</text> : null}
        </g>
      </g>
    );
  },
});
type t1Pair = [number, number];

/** the recall tags and swarms live at time t, as drawables for the stage's `over` layer */
export const recallOver = (s3: Stage3dSpec, timing: TimedScene, t: number): Drawable[] => {
  const out: Drawable[] = [];
  (s3.tags ?? []).forEach((tag, i) => {
    const a = resolveAt(tag.at, timing);
    const b = tag.until !== undefined ? resolveAt(tag.until, timing) : timing.seconds;
    if (t < a || t > b) return;
    out.push(tagBill(tag, [a, b], t, 1, tag.x > 0 && i % 2 ? -1 : 1, `rt${i}`));
  });
  (s3.swarm ?? []).forEach((sw, j) => {
    const a = resolveAt(sw.at, timing);
    const b = sw.until !== undefined ? resolveAt(sw.until, timing) : timing.seconds;
    if (t < a || t > b) return;
    const r = sw.radius ?? 260;
    const dur = sw.dur ?? Math.min(2.6, (b - a) * 0.6);
    for (let i = 0; i < sw.count; i++) {
      const start = a + (i / sw.count) * dur;
      if (t < start) continue;
      const ang = rnd(i + j * 50, 1) * Math.PI * 2;
      const rr = r * (0.35 + 0.65 * rnd(i + j * 50, 2));
      const tag: RecallTag = {
        at: 0,
        x: sw.x + Math.cos(ang) * rr,
        y: sw.y + Math.sin(ang) * rr * 0.65 + 30,
        z: sw.z + (rnd(i + j * 50, 3) - 0.5) * r * 0.8,
        text: sw.texts[i % sw.texts.length],
        tone: sw.tone ?? (i % 5 === 4 ? "alarm" : i % 3 === 2 ? "amber" : "mint"),
      };
      out.push(tagBill(tag, [start, b], t, 0.72, Math.cos(ang) >= 0 ? 1 : -1, `sw${j}_${i}`));
    }
  });
  return out;
};

/** the playback frame (screen space, 1920 x 1080) */
export const ReplayFrame: React.FC<{ s3: Stage3dSpec; timing: TimedScene; t: number }> = ({ s3, timing, t }) => {
  const live = (s3.replay ?? []).find((r) => {
    const a = resolveAt(r.at, timing);
    const b = r.until !== undefined ? resolveAt(r.until, timing) : timing.seconds;
    return t >= a && t <= b;
  });
  if (!live) return null;
  const a = resolveAt(live.at, timing);
  const b = live.until !== undefined ? resolveAt(live.until, timing) : timing.seconds;
  const op = clamp((t - a) / 0.35, 0, 1) * clamp((b - t) / 0.35, 0, 1);
  const [hh, mm, ss] = (live.clock ?? "18:31:07").split(":").map(Number);
  const tot = hh * 3600 + mm * 60 + ss + Math.floor(t - a);
  const tc = [Math.floor(tot / 3600) % 24, Math.floor(tot / 60) % 60, tot % 60].map((v) => String(v).padStart(2, "0")).join(":");
  const fr = String(Math.floor(((t - a) % 1) * 30)).padStart(2, "0");
  const band = ((t - a) * 260) % 1300 - 110;
  const C = (x: number, y: number, dx: number, dy: number) => `M ${x} ${y + dy * 60} L ${x} ${y} L ${x + dx * 60} ${y}`;
  return (
    <g opacity={op} style={{ pointerEvents: "none" }}>
      <defs>
        <pattern id="rpScan" width={4} height={4} patternUnits="userSpaceOnUse">
          <rect width={4} height={2} fill="#000" opacity={0.12} />
        </pattern>
        <radialGradient id="rpVig" cx="50%" cy="50%" r="72%">
          <stop offset="60%" stopColor="#0A0F1E" stopOpacity={0} />
          <stop offset="100%" stopColor="#0A0F1E" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#rpScan)" />
      <rect width={1920} height={1080} fill="url(#rpVig)" />
      <rect x={0} y={band} width={1920} height={26} fill="#FFFFFF" opacity={0.05} />
      <path d={[C(70, 200, 1, 1), C(1850, 200, -1, 1), C(70, 900, 1, -1), C(1850, 900, -1, -1)].join(" ")} fill="none" stroke="#E8FFF8" strokeWidth={4} opacity={0.8} />
      <g transform="translate(1850 236)" textAnchor="end" fontFamily={fonts.display}>
        <circle cx={-(live.label.length * 15.5 + 150)} cy={-9} r={9} fill="#3DDBB0" opacity={Math.floor(t * 2) % 2 ? 0.35 : 1} />
        <text x={0} y={0} fontWeight={700} fontSize={26} letterSpacing={3} fill="#E8FFF8">{`PLAYBACK · ${live.label}`}</text>
        <text x={0} y={36} fontWeight={500} fontSize={22} letterSpacing={2} fill="#3DDBB0">{`${tc}:${fr}`}</text>
      </g>
    </g>
  );
};
