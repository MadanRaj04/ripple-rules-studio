import React from "react";
import { fonts } from "../brand/fonts";
import { resolveAt } from "../engine/timing";
import type { RecallPopItem, RecallPops, RecallTag, RecallTone, Stage3dSpec, TimedScene } from "../engine/types";
import type { Drawable } from "./stage";

/**
 * TOTAL RECALL EFFECTS (EP04): what the rule looks like from inside your head.
 *  - tags:   a label pinned to a point in the room snaps on like a camera shutter: a white flash at the point,
 *            focus brackets closing on it, a leader line up to the label. It is drawn over the room (`over`).
 *  - pops:   memories with nothing in the shot to point at: cards popping on screen, faster and faster (burst),
 *            or a readout column filling in word by word (list). Tags only ever point at a real object.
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
  return out;
};

/* ---------------------------------------------------------------- pops (screen space, 1920 x 1080) */
const FS = 28;
const cardSize = (it: RecallPopItem, fs: number) => {
  const w = Math.max(it.text.length * fs * 0.64, (it.sub ?? "").length * fs * 0.72 * 0.64) + fs * 1.4;
  return { w, h: it.sub ? fs * 2.25 : fs * 1.55 };
};
const backOut = (x: number) => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
/** one card: pops in (overshoot, flash), fades with age when the screen fills */
const Card: React.FC<{ it: RecallPopItem; x: number; y: number; lt: number; out: number; dim: number; rot: number; tone: RecallTone; fs?: number }> = ({ it, x, y, lt, out, dim, rot, tone, fs = FS }) => {
  const k = clamp(lt / 0.16, 0, 1);
  if (k <= 0 || out <= 0) return null;
  const { w, h } = cardSize(it, fs);
  const T = TONE[it.tone ?? tone];
  const sc = 0.35 + 0.65 * backOut(k);
  const flash = clamp(1 - lt / 0.2, 0, 1);
  return (
    <g opacity={Math.min(1, k * 2) * out * dim} transform={`translate(${x + w / 2} ${y + h / 2}) rotate(${rot}) scale(${sc}) translate(${-w / 2} ${-h / 2})`}>
      <rect x={3} y={5} width={w} height={h} rx={fs * 0.28} fill="#000" opacity={0.28} />
      <rect width={w} height={h} rx={fs * 0.28} fill={T.fill} stroke={T.line} strokeWidth={2.2} />
      <rect x={0} y={0} width={fs * 0.32} height={h} rx={fs * 0.16} fill={T.line} />
      <text x={fs * 0.75} y={fs * 1.08} fontFamily={fonts.display} fontWeight={700} fontSize={fs} fill={T.text} letterSpacing={0.6}>{it.text}</text>
      {it.sub ? <text x={fs * 0.75} y={fs * 1.92} fontFamily={fonts.display} fontWeight={500} fontSize={fs * 0.72} fill={T.line}>{it.sub}</text> : null}
      {flash > 0 ? <rect width={w} height={h} rx={fs * 0.28} fill="#FFFFFF" opacity={0.85 * flash} /> : null}
    </g>
  );
};
// burst layout: each card takes the first free spot (shuffled) clear of the HUD (top left), the chapter label
// (top right), the captions (bottom) and the middle of the frame (the face), never overlapping another card; when
// the edges are full the rest pile onto the middle (the overload)
type Rect = { x: number; y: number; w: number; h: number };
const hit = (p: Rect, q: Rect, m = 10) => p.x < q.x + q.w + m && q.x < p.x + p.w + m && p.y < q.y + q.h + m && q.y < p.y + p.h + m;
const BLOCK: Rect[] = [{ x: 0, y: 0, w: 600, h: 215 }, { x: 1360, y: 0, w: 560, h: 115 }];
const MID: Rect = { x: 720, y: 190, w: 480, h: 620 };
const layoutCache = new Map<string, Rect[]>();
const burstLayout = (sizes: { w: number; h: number }[], seed: number): Rect[] => {
  const key = seed + ":" + sizes.map((z) => Math.round(z.w)).join(",");
  const hitC = layoutCache.get(key);
  if (hitC) return hitC;
  const cand: [number, number, number][] = [];
  for (let y = 140; y <= 760; y += 46) for (let x = 30; x <= 1880; x += 40) cand.push([x, y, rnd(x * 0.37 + y * 1.71, seed)]);
  cand.sort((p, q) => p[2] - q[2]);
  const placed: Rect[] = [];
  for (const sz of sizes) {
    let got: Rect | null = null;
    for (const phase of [0, 1, 2]) {
      for (const [x, y] of cand) {
        const r = { x, y, w: sz.w, h: sz.h };
        if (x + sz.w > 1890 || y + sz.h > 800) continue;
        if (BLOCK.some((b) => hit(r, b, 0))) continue;
        if (phase === 0 && hit(r, MID, 0)) continue;
        if (phase < 2 && placed.some((p) => hit(r, p))) continue;
        got = r;
        break;
      }
      if (got) break;
    }
    placed.push(got ?? { x: 760, y: 400, w: sz.w, h: sz.h });
  }
  layoutCache.set(key, placed);
  return placed;
};

const popsWindow = (p: RecallPops, timing: TimedScene) => [resolveAt(p.at, timing), p.until !== undefined ? resolveAt(p.until, timing) : timing.seconds] as const;

export const RecallPopsLayer: React.FC<{ s3: Stage3dSpec; timing: TimedScene; t: number }> = ({ s3, timing, t }) => {
  const nodes: React.ReactNode[] = [];
  (s3.pops ?? []).forEach((p, j) => {
    const [a, b] = popsWindow(p, timing);
    if (t < a || t > b) return;
    const out = clamp((b - t) / 0.3, 0, 1);
    const tone = p.tone ?? "mint";
    if ((p.layout ?? "burst") === "list") {
      // a readout column: header, then each item on its word
      const fs = 34;
      const left = p.side !== "right";
      const widths = p.items.map((it) => cardSize(it, fs).w);
      const colW = Math.max(...widths, (p.header ?? "").length * 15 + 40);
      const x0 = left ? 70 : 1850 - colW;
      let y = 250;
      if (p.header) {
        nodes.push(
          <g key={`ph${j}`} opacity={clamp((t - a) / 0.25, 0, 1) * out}>
            <rect x={x0} y={y - 24} width={p.header.length * 16.5 + 28} height={34} rx={6} fill={TONE[tone].line} />
            <text x={x0 + 14} y={y} fontFamily={fonts.display} fontWeight={700} fontSize={20} letterSpacing={4} fill="#0E1628">{p.header}</text>
          </g>,
        );
        y += 26;
      }
      p.items.forEach((it, i) => {
        const at = it.at !== undefined ? resolveAt(it.at, timing) : a + i * 0.35;
        const { h } = cardSize(it, fs);
        nodes.push(<Card key={`pl${j}_${i}`} it={it} x={left ? x0 : x0 + colW - widths[i]} y={y} lt={t - at} out={out} dim={1} rot={0} tone={tone} fs={fs} />);
        y += h + 14;
      });
      return;
    }
    // burst: faster and faster (gap shrinks as the pile grows)
    const n = p.count ?? p.items.length;
    const dur = p.dur ?? Math.min(3, (b - a) * 0.7);
    const spots = burstLayout(Array.from({ length: n }, (_, i) => cardSize(p.items[i % p.items.length], FS)), j * 13 + n);
    for (let i = 0; i < n; i++) {
      const it = p.items[i % p.items.length];
      const at = it.at !== undefined && n === p.items.length ? resolveAt(it.at, timing) : a + dur * Math.pow(i / Math.max(1, n), 0.62);
      if (t < at) continue;
      const slot = spots[i];
      // older cards dim a little as newer ones pile on
      const newer = Math.max(0, Math.min(n, Math.floor(((t - a) / dur) ** (1 / 0.62) * n)) - i);
      const dim = 1 - 0.38 * clamp(newer / 18, 0, 1);
      nodes.push(<Card key={`pb${j}_${i}`} it={it} x={slot.x} y={slot.y} lt={t - at} out={out} dim={dim} rot={(rnd(i + j * 31, 11) - 0.5) * 7} tone={it.tone ?? (p.tone ?? (i % 5 === 4 ? "alarm" : i % 3 === 2 ? "amber" : "mint"))} />);
    }
  });
  if (!nodes.length) return null;
  return <g style={{ pointerEvents: "none" }}>{nodes}</g>;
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
