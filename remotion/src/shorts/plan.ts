import { resolveAt } from "../engine/timing";
import type { EpisodeSpec, EpisodeTiming } from "../engine/types";
import type { ShortAt, ShortShot, ShortSpec } from "./types";

/** Lays a Short out on its timeline: shot starts and lengths, footage offsets, voice takes, sound effects. Pure. */
const sumOff = (s: string | undefined) => ((s ?? "").match(/[+-]\s*\d*\.?\d+/g) ?? []).reduce((a, o) => a + parseFloat(o.replace(/\s/g, "")), 0);
export const norm = (w: string) => w.replace(/[*.,!?;:"“”()]/g, "").toLowerCase();

export type W = { w: string; t: number };
export type PVo = { file: string; start: number; trim: number; dur: number; words: W[]; tone: "ripple" | "rift"; shot: number };
export type PShot = { s: ShortShot; i: number; start: number; dur: number; footage: number; sceneIdx: number; vo: PVo[]; board?: { sceneIdx: number; footage: number } };
export type PSfx = { src: string; at: number; volume: number; dur?: number };
export type ShortPlan = { shots: PShot[]; vo: PVo[]; sfx: PSfx[]; total: number; endStart?: number };

const wordT = (words: W[], target: string, nth = 1): number | null => {
  let n = 0;
  for (const x of words) if (norm(x.w) === norm(target) && ++n === nth) return x.t;
  return null;
};

/** shot-local seconds from a number or "v<i>[:word[#n]][+-off]" */
export const localAt = (at: ShortAt, vos: PVo[], shotStart: number): number => {
  if (typeof at === "number") return at;
  const m = at.trim().match(/^v(\d+)(?::([A-Za-z0-9'-]+)(?:#(\d+))?)?((?:\s*[+-]\s*\d*\.?\d+)*)$/);
  if (!m) throw new Error(`Bad shot time "${at}"`);
  const v = vos[parseInt(m[1], 10)];
  if (!v) throw new Error(`Shot time "${at}": no voice line v${m[1]}`);
  let t = v.start;
  if (m[2]) {
    const w = wordT(v.words, m[2], m[3] ? parseInt(m[3], 10) : 1);
    if (w === null) throw new Error(`Shot time "${at}": word "${m[2]}" not in the line`);
    t = w;
  }
  return t - shotStart + sumOff(m[4]);
};

/** seconds on the Short's timeline from "<shot>[.end][:v<i>[:word]][+-off]" */
export const globalAt = (at: ShortAt, plan: ShortPlan): number => {
  if (typeof at === "number") return at;
  const m = at.trim().match(/^([A-Za-z0-9_]+)(\.end)?(?::(v\d+(?::[A-Za-z0-9'-]+(?:#\d+)?)?))?((?:\s*[+-]\s*\d*\.?\d+)*)$/);
  if (!m) throw new Error(`Bad Short time "${at}"`);
  const p = plan.shots.find((s) => s.s.id === m[1]);
  if (!p) throw new Error(`Short time "${at}": no shot "${m[1]}"`);
  if (m[3]) return p.start + localAt(m[3], p.vo, p.start) + sumOff(m[4]);
  return (m[2] ? p.start + p.dur : p.start) + sumOff(m[4]);
};

export const planShort = (spec: ShortSpec, ep: EpisodeSpec, timing: EpisodeTiming): ShortPlan => {
  const sceneIdx = (id: string) => {
    const i = ep.scenes.findIndex((s) => s.id === id);
    if (i < 0) throw new Error(`Short ${spec.id}: no scene "${id}" in ${ep.id}`);
    return i;
  };
  const lineOf = (key: string) => {
    const [sid, li] = key.split(":");
    const line = timing.scenes[sceneIdx(sid)].lines[parseInt(li, 10)];
    if (!line || !line.audio) throw new Error(`Short ${spec.id}: no voiced line "${key}"`);
    return { sid, line };
  };
  const shots: PShot[] = [];
  const allVo: PVo[] = [];
  const sfx: PSfx[] = [];
  let cursor = 0;
  spec.shots.forEach((s, i) => {
    const si = sceneIdx(s.scene);
    const tt = timing.scenes[si];
    const lead = s.lead ?? 0.12;
    const refs = (s.vo ?? []).map((r) => {
      const { sid, line } = lineOf(r.line);
      let trim = 0;
      if (r.from) {
        const w = wordT(line.words ?? [], r.from);
        if (w === null) throw new Error(`Short ${spec.id}: "${r.from}" not in ${r.line}`);
        trim = Math.max(0, w - 0.04);
      }
      return { r, line, trim, same: sid === s.scene };
    });
    let footage = 0;
    let native = false;
    if (s.at !== undefined) footage = resolveAt(s.at, tt);
    else if (s.sync && refs[0]) {
      const w = wordT(refs[0].line.words ?? [], s.sync.word);
      if (w === null) throw new Error(`Short ${spec.id}: sync word "${s.sync.word}" not in ${refs[0].r.line}`);
      footage = resolveAt(s.sync.at, tt) - (lead + (w - refs[0].trim));
    } else if (refs[0]?.same) {
      footage = refs[0].line.start + refs[0].trim - lead;
      native = true;
    }
    const vos: PVo[] = [];
    let end = 0;
    refs.forEach((x, k) => {
      let at: number;
      if (x.r.at !== undefined) at = localAt(x.r.at, vos, cursor);
      else if (native && x.same) at = x.line.start + x.trim - footage;
      else at = k === 0 ? lead : end + (x.r.gap ?? 0.12);
      const start = cursor + at;
      const v: PVo = {
        file: x.line.audio!,
        start,
        trim: x.trim,
        dur: x.line.dur - x.trim,
        words: (x.line.words ?? []).filter((w) => w.t >= x.trim - 1e-3).map((w) => ({ w: w.w, t: start + w.t - x.trim })),
        tone: s.tone ?? "ripple",
        shot: i,
      };
      vos.push(v);
      allVo.push(v);
      end = Math.max(end, at + v.dur);
    });
    const dur = s.dur ?? (vos.length ? end + (s.tail ?? 0.18) : 1);
    const bi = s.board ? sceneIdx(s.board.scene ?? s.scene) : si;
    const board = s.board ? { sceneIdx: bi, footage: s.board.at !== undefined ? resolveAt(s.board.at, timing.scenes[bi]) : footage } : undefined;
    shots.push({ s, i, start: cursor, dur, footage, sceneIdx: si, vo: vos, ...(board ? { board } : {}) });
    cursor += dur;
  });
  let endStart: number | undefined;
  if (spec.endCard && shots.length) {
    const last = shots[shots.length - 1];
    endStart = Math.max(last.start, ...last.vo.map((v) => v.start + v.dur)) + spec.endCard.hold;
    cursor = endStart + spec.endCard.dur;
    last.dur = cursor - last.start;
  }
  for (const p of shots) {
    const tt = timing.scenes[p.sceneIdx];
    if (p.s.sceneSfx !== false) {
      for (const x of ep.scenes[p.sceneIdx].sfx ?? []) {
        const at = resolveAt(x.at, tt);
        if (at < p.footage - 1e-3 || at >= p.footage + p.dur) continue;
        sfx.push({ src: x.src, at: p.start + at - p.footage, volume: x.volume ?? 0.6, dur: x.until !== undefined ? Math.max(0.05, resolveAt(x.until, tt) - at) : x.dur });
      }
    }
    for (const x of p.s.sfx ?? []) sfx.push({ src: x.src, at: p.start + localAt(x.at, p.vo, p.start), volume: x.volume ?? 0.6 });
  }
  return { shots, vo: allVo, sfx, total: cursor, endStart };
};

