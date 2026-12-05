#!/usr/bin/env node
/**
 * Composes the channel's own background-music beds, sample by sample: no samples, no downloads,
 * no AI model, no licences. Everything here is original and free to monetise.
 *
 *   public/music/curious.wav    104 BPM, D major: plucked arpeggios, marimba tune, light kit (cold open + part 1)
 *   public/music/wander.wav      94 BPM, F major: keys, walking bass, swung hats, pluck melody (the big middle)
 *   public/music/danger.wav      84 BPM, D minor: dark pad, pulsing bass, ticking, a bell motif (the real danger)
 *   public/music/countdown.wav   11 s: an accelerating heartbeat, a drone and a swell (the final countdown)
 *   public/music/resolve.wav     80 BPM, G major: warm keys, glockenspiel, soft kit (after the fall, to the end)
 *
 * Every bed loops seamlessly (its reverb tail wraps round to its start) and is normalised to the same
 * loudness (-16 LUFS), so one `music.volume` in an episode suits all of them. Deterministic: the same
 * code writes the same files.
 *
 *   node scripts/music.mjs              all beds
 *   node scripts/music.mjs danger       one bed
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "music");
const SR = 44100;
const TAU = Math.PI * 2;
const TARGET_LUFS = -16;

/* ------------------------------------------------------------------ basics */
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// attack-then-exponential-decay envelope
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) * d));
// a note held for `hold` seconds, then released over `rel` seconds
const gate = (t, hold, rel) => (t <= hold ? 1 : Math.exp(-(t - hold) / rel));

const PC = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };
const QUAL = { "": [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], sus4: [0, 5, 7], sus2: [0, 2, 7], add9: [0, 4, 7, 14], 6: [0, 4, 7, 9] };
/** "F#m7", "A/C#", "Cadd9" → { root pitch class, intervals, bass pitch class } */
const chord = (name) => {
  const [main, slash] = name.split("/");
  const m = main.match(/^([A-G][b#]?)(.*)$/);
  const root = PC[m[1]];
  const iv = QUAL[m[2]];
  if (iv === undefined) throw new Error(`unknown chord quality in ${name}`);
  return { root, iv, bass: slash ? PC[slash] : root, pcs: iv.map((i) => (root + i) % 12) };
};
/** the midi note of pitch class `pc` nearest to `centre` */
const near = (pc, centre) => {
  let m = centre - (((centre - pc) % 12) + 12) % 12;
  if (centre - m > 6) m += 12;
  return m;
};
/** chord tones from `lo` upwards, `count` of them, climbing through octaves */
const stack = (c, lo, count) => {
  const out = [];
  for (let m = lo; out.length < count; m++) if (c.pcs.includes(((m % 12) + 12) % 12)) out.push(m);
  return out;
};

/* ------------------------------------------------------------------ instruments
   Each returns { dur, gen(t) } — gen is called once per sample, in order, t = seconds since note-on. */
const I = {
  // FM electric piano: a bell-ish attack that mellows, gentle tremolo
  keys: (f, hold) => ({
    dur: hold + 1.2,
    gen: (t) => {
      const idx = 1.3 * Math.exp(-t * 2.6) + 0.12;
      const e = (t < 0.006 ? t / 0.006 : 0.35 + 0.65 * Math.exp(-t * 1.1)) * gate(t, hold, 0.25);
      return e * Math.sin(TAU * f * t + idx * Math.sin(TAU * f * t)) * (1 + 0.06 * Math.sin(TAU * 4.2 * t));
    },
  }),
  // plucked string (harp / pizzicato): additive, upper partials die first
  pluck: (f, hold = 2) => ({
    dur: Math.min(2.4, hold + 0.6),
    gen: (t) => {
      let s = 0;
      for (let k = 1; k <= 7; k++) {
        if (k * f > 9000) break;
        s += (Math.sin(TAU * k * f * t * (1 + 0.0004 * k * k)) / k ** 1.15) * Math.exp(-t * (1.6 + 1.9 * k));
      }
      return s * (t < 0.003 ? t / 0.003 : 1) * gate(t, hold, 0.15) * 0.8;
    },
  }),
  marimba: (f) => ({
    dur: 1.6,
    gen: (t) => env(t, 0.002, 5.5) * Math.sin(TAU * f * t) + 0.28 * env(t, 0.001, 24) * Math.sin(TAU * 3.93 * f * t),
  }),
  glock: (f) => ({
    dur: 2.6,
    gen: (t) =>
      env(t, 0.0015, 2.1) * Math.sin(TAU * f * t) +
      0.32 * env(t, 0.001, 7) * Math.sin(TAU * 2.76 * f * t) +
      0.12 * env(t, 0.001, 16) * Math.sin(TAU * 5.4 * f * t),
  }),
  // round bass with a little drive
  bass: (f, hold) => ({
    dur: hold + 0.15,
    gen: (t) => {
      const e = (t < 0.01 ? t / 0.01 : 0.6 + 0.4 * Math.exp(-t * 5)) * gate(t, hold, 0.04);
      return Math.tanh(1.5 * (Math.sin(TAU * f * t) + 0.28 * Math.sin(TAU * 2 * f * t))) * e * 0.75;
    },
  }),
  // warm detuned pad, slow in and out
  pad: (f, hold, bright = 6) => ({
    dur: hold + 1.6,
    gen: (t) => {
      let s = 0;
      for (const d of [-0.006, 0, 0.0055]) for (let k = 1; k <= bright; k++) s += Math.sin(TAU * k * f * (1 + d) * t + k * d * 400) / k ** 1.4;
      return (s / 3) * clamp(t / 0.9) * gate(t, hold, 0.6) * (1 + 0.1 * Math.sin(TAU * 0.25 * t));
    },
  }),
  kick: (soft = 1) => {
    let ph = 0;
    return {
      dur: 0.5,
      gen: (t) => {
        ph += (TAU * (46 + 85 * Math.exp(-t * 30))) / SR;
        return Math.sin(ph) * Math.exp(-t * (7 + 3 * (1 - soft))) * (t < 0.002 ? t / 0.002 : 1);
      },
    };
  },
  // heartbeat thump: lower, rounder
  thump: () => {
    let ph = 0;
    return { dur: 0.45, gen: (t) => ((ph += (TAU * (38 + 30 * Math.exp(-t * 22))) / SR), Math.sin(ph) * env(t, 0.006, 9)) };
  },
  hat: (r, decay = 70) => {
    let hp = 0, px = 0;
    return {
      dur: 0.15,
      gen: (t) => {
        const x = r() * 2 - 1;
        hp = 0.55 * (hp + x - px);
        px = x;
        return hp * Math.exp(-t * decay);
      },
    };
  },
  shaker: (r) => {
    let hp = 0, px = 0, lp = 0;
    return {
      dur: 0.12,
      gen: (t) => {
        const x = r() * 2 - 1;
        hp = 0.7 * (hp + x - px);
        px = x;
        lp += 0.5 * (hp - lp);
        return lp * (t < 0.018 ? t / 0.018 : Math.exp(-(t - 0.018) * 38));
      },
    };
  },
  rim: (r) => ({ dur: 0.1, gen: (t) => 0.7 * Math.sin(TAU * 1650 * t) * Math.exp(-t * 95) + 0.35 * (r() * 2 - 1) * Math.exp(-t * 140) }),
  clap: (r) => {
    let lp = 0, px = 0, hp = 0;
    return {
      dur: 0.25,
      gen: (t) => {
        const x = r() * 2 - 1;
        hp = 0.8 * (hp + x - px);
        px = x;
        lp += 0.35 * (hp - lp);
        const bursts = t < 0.03 ? 0.6 + 0.4 * Math.cos(TAU * t * 100) : 1;
        return lp * bursts * Math.exp(-t * 22) * 1.6;
      },
    };
  },
  tick: () => ({ dur: 0.05, gen: (t) => Math.sin(TAU * 2600 * t) * Math.exp(-t * 160) }),
  // filtered-noise swell (for the countdown)
  air: (r, len) => {
    let lp = 0;
    return {
      dur: len,
      gen: (t) => {
        const u = t / len;
        lp += (0.02 + 0.25 * u * u) * (r() * 2 - 1 - lp);
        return lp * u * u * 2.2;
      },
    };
  },
};

/* ------------------------------------------------------------------ the mixer */
class Bed {
  constructor(seconds, { tail = 5 } = {}) {
    this.len = Math.round(seconds * SR);
    this.n = this.len + Math.round(tail * SR);
    this.L = new Float32Array(this.n);
    this.R = new Float32Array(this.n);
    this.sL = new Float32Array(this.n);
    this.sR = new Float32Array(this.n);
  }
  /** play `voice` at `t0` seconds: amp, pan (-1..1), send (reverb amount) */
  play(t0, voice, { amp = 1, pan = 0, send = 0.2 } = {}) {
    const i0 = Math.round(t0 * SR);
    const n = Math.round(voice.dur * SR);
    const gl = Math.cos(((pan + 1) * Math.PI) / 4) * amp;
    const gr = Math.sin(((pan + 1) * Math.PI) / 4) * amp;
    for (let i = 0; i < n; i++) {
      const j = i0 + i;
      if (j < 0) continue;
      if (j >= this.n) break;
      const s = voice.gen(i / SR);
      this.L[j] += s * gl;
      this.R[j] += s * gr;
      this.sL[j] += s * gl * send;
      this.sR[j] += s * gr * send;
    }
  }
  /** Freeverb-style room on the send, the tail wrapped onto the start, loudness-matched → interleaved stereo */
  finish(wet = 0.3) {
    const rv = (inp, spread) => {
      const out = new Float32Array(this.n);
      for (const base of [1116, 1188, 1277, 1356, 1422, 1491]) {
        const len = Math.round(((base + spread) * SR) / 44100);
        const buf = new Float32Array(len);
        let idx = 0, filt = 0;
        for (let i = 0; i < this.n; i++) {
          const y = buf[idx];
          filt = y * 0.72 + filt * 0.28;
          buf[idx] = inp[i] * 0.02 + filt * 0.84;
          out[i] += y;
          if (++idx === len) idx = 0;
        }
      }
      for (const base of [556, 441, 341]) {
        const len = Math.round(((base + spread) * SR) / 44100);
        const buf = new Float32Array(len);
        let idx = 0;
        for (let i = 0; i < this.n; i++) {
          const b = buf[idx];
          const x = out[i];
          out[i] = b - x;
          buf[idx] = x + b * 0.5;
          if (++idx === len) idx = 0;
        }
      }
      return out;
    };
    const wl = rv(this.sL, 0);
    const wr = rv(this.sR, 23);
    const L = new Float32Array(this.len);
    const R = new Float32Array(this.len);
    for (let i = 0; i < this.n; i++) {
      const j = i % this.len; // the tail past the loop point lands on the start: a seamless loop
      L[j] += this.L[i] + wl[i] * wet;
      R[j] += this.R[i] + wr[i] * wet;
    }
    return [L, R];
  }
}

const writeWav = (file, L, R, gain = 1) => {
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);
  // soft ceiling at -1 dBFS so a loud hit never clips
  const ceil = 0.89;
  const lim = (x) => (Math.abs(x) < 0.7 ? x : Math.sign(x) * (0.7 + (ceil - 0.7) * Math.tanh((Math.abs(x) - 0.7) / (ceil - 0.7))));
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(lim(L[i] * gain) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(lim(R[i] * gain) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
};

/** integrated loudness (LUFS) of a file, by ffmpeg's EBU R128 meter; null without ffmpeg */
const measure = (file) => {
  const p = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8" });
  const m = p.stderr && [...p.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  return m ? Number(m[1]) : null;
};

/** write, measure the loudness with ffmpeg, then write again at TARGET_LUFS */
const save = (name, bed, wet) => {
  const [L, R] = bed.finish(wet);
  let rms = 0;
  for (let i = 0; i < L.length; i++) rms += L[i] * L[i] + R[i] * R[i];
  rms = Math.sqrt(rms / (2 * L.length));
  let gain = 0.1 / rms; // first guess: -20 dBFS RMS
  const file = path.join(outDir, `${name}.wav`);
  writeWav(file, L, R, gain);
  const got = measure(file);
  if (got !== null) {
    gain *= 10 ** ((TARGET_LUFS - got) / 20);
    writeWav(file, L, R, gain);
  }
  const fin = measure(file);
  console.log(`wrote music/${name}.wav  ${(L.length / SR).toFixed(1)} s  ${fin === null ? "(ffmpeg missing: loudness not matched)" : `${fin.toFixed(1)} LUFS`}`);
};

/* ------------------------------------------------------------------ composition helpers */
/** a tune over a chord sequence: chord tones on strong beats, scale steps between, phrases that come home */
const tune = (r, chords, scale, { bars, bar, beat, lo, hi, rhythm, start = 0 }) => {
  const notes = [];
  let prev = Math.round((lo + hi) / 2);
  const inScale = (m) => scale.includes(((m % 12) + 12) % 12);
  for (let b = 0; b < bars; b++) {
    const c = chords[b % chords.length];
    const pat = rhythm[b % rhythm.length];
    pat.forEach(([pos, len], k) => {
      const strong = pos % 1 === 0;
      const last = k === pat.length - 1 && b % 2 === 1;
      let cands = [];
      for (let m = lo; m <= hi; m++) if (strong || last ? c.pcs.includes(m % 12) : inScale(m)) cands.push(m);
      if (last) cands = cands.filter((m) => m % 12 === c.pcs[0] || m % 12 === c.pcs[1]);
      if (!cands.length) cands = [prev];
      cands.sort((a, b2) => Math.abs(a - prev) - Math.abs(b2 - prev));
      const pick = cands[Math.min(cands.length - 1, Math.floor(r() * r() * 3))];
      prev = pick;
      notes.push({ t: start + b * bar + pos * beat, m: pick, len: len * beat });
    });
  }
  return notes;
};

/* ------------------------------------------------------------------ the beds */
const BEDS = {
  curious() {
    const r = rng(11);
    const bpm = 104, beat = 60 / bpm, bar = 4 * beat, bars = 32;
    const prog = ["Dadd9", "F#m7", "Gmaj7", "A", "Dadd9", "Bm7", "Em7", "A"].map(chord);
    const scale = [2, 4, 6, 7, 9, 11, 1];
    const bed = new Bed(bars * bar);
    const motif = [
      [[0, 1], [1, 0.5], [1.5, 0.5], [2.5, 1.5]],
      [[0, 0.5], [0.5, 0.5], [1, 1], [2, 2]],
    ];
    const melA = tune(rng(5), prog, scale, { bars: 8, bar, beat, lo: 74, hi: 86, rhythm: motif });
    const melB = tune(rng(9), prog, scale, { bars: 8, bar, beat, lo: 79, hi: 91, rhythm: [[[0, 2], [2, 2]], [[0, 3], [3, 1]]] });
    for (let b = 0; b < bars; b++) {
      const sec = Math.floor(b / 8); // 0 intro, 1 groove + tune, 2 breakdown, 3 full
      const t = b * bar;
      const c = prog[b % 8];
      // keys: the chord, held most of the bar
      for (const m of stack(c, 57, 4)) bed.play(t, I.keys(mtof(m), bar * 0.92), { amp: 0.11, pan: -0.15, send: 0.35 });
      // bass
      const root = near(c.bass, 40);
      if (sec === 2) bed.play(t, I.bass(mtof(root), bar * 0.95), { amp: 0.5 });
      else {
        bed.play(t, I.bass(mtof(root), beat * 1.4), { amp: 0.55 });
        bed.play(t + 2.5 * beat, I.bass(mtof(root + (b % 2 ? 7 : 0)), beat * 1.2), { amp: 0.45 });
      }
      // plucked arpeggio in eighths (out for the first half of the breakdown)
      if (!(sec === 2 && b % 8 < 4)) {
        const tones = stack(c, 62, 5);
        [0, 1, 2, 3, 4, 3, 2, 1].forEach((k, i) => bed.play(t + i * beat * 0.5, I.pluck(mtof(tones[k]), beat), { amp: i % 2 ? 0.1 : 0.14, pan: 0.35, send: 0.25 }));
      }
      // kit
      for (let i = 0; i < 8; i++) bed.play(t + i * beat * 0.5, I.shaker(r), { amp: i % 2 ? 0.09 : 0.05, pan: 0.25, send: 0.05 });
      if (sec === 1 || sec === 3) {
        bed.play(t, I.kick(), { amp: 0.6, send: 0 });
        bed.play(t + 2.5 * beat, I.kick(), { amp: 0.45, send: 0 });
        bed.play(t + beat, I.rim(r), { amp: 0.16, pan: -0.2, send: 0.15 });
        bed.play(t + 3 * beat, I.rim(r), { amp: 0.16, pan: -0.2, send: 0.15 });
        for (let i = 0; i < 4; i++) bed.play(t + (i + 0.5) * beat, I.hat(r), { amp: 0.08, pan: 0.3, send: 0.03 });
      }
      if (b === bars - 1) for (let i = 0; i < 4; i++) bed.play(t + 3 * beat + i * beat * 0.25, I.rim(r), { amp: 0.1 + 0.03 * i, pan: -0.2 });
    }
    // the tune: marimba in the groove and the finale, glockenspiel in the breakdown
    for (const n of melA) {
      bed.play(8 * bar + n.t, I.marimba(mtof(n.m)), { amp: 0.32, pan: -0.3, send: 0.3 });
      bed.play(24 * bar + n.t, I.marimba(mtof(n.m)), { amp: 0.32, pan: -0.3, send: 0.3 });
    }
    for (const n of melB) bed.play(16 * bar + n.t, I.glock(mtof(n.m)), { amp: 0.17, pan: 0.2, send: 0.45 });
    return [bed, 0.28];
  },

  wander() {
    const r = rng(23);
    const bpm = 94, beat = 60 / bpm, bar = 4 * beat, bars = 32, swing = 0.07 * beat;
    const prog = ["Bbmaj7", "F/A", "Gm7", "C", "Bbmaj7", "F", "Gm7", "Csus4"].map(chord);
    const scale = [5, 7, 9, 10, 0, 2, 4];
    const bed = new Bed(bars * bar);
    const mel = tune(rng(31), prog, scale, {
      bars: 8, bar, beat, lo: 72, hi: 84,
      rhythm: [[[0, 0.5], [0.5, 0.5], [1, 1.5], [2.5, 0.5], [3, 1]], [[0.5, 1], [1.5, 0.5], [2, 2]]],
    });
    const counter = tune(rng(37), prog, scale, { bars: 8, bar, beat, lo: 77, hi: 89, rhythm: [[[0, 1.5], [1.5, 2.5]], [[1, 3]]] });
    for (let b = 0; b < bars; b++) {
      const sec = Math.floor(b / 8);
      const t = b * bar;
      const c = prog[b % 8];
      const tones = stack(c, 58, 4);
      // keys: the chord on one, a short stab on the "and" of two
      for (const m of tones) {
        bed.play(t, I.keys(mtof(m), beat * 1.3), { amp: 0.1, pan: -0.2, send: 0.3 });
        if (sec !== 0) bed.play(t + 1.5 * beat + swing, I.keys(mtof(m), beat * 0.3), { amp: 0.06, pan: -0.2, send: 0.3 });
      }
      // walking bass: root, fifth, octave, approach
      const root = near(c.bass, 41);
      const walk = [[0, root, 1.3], [1.5, root + 7, 0.4], [2, root + 12, 0.9], [3, root + (b % 2 ? 5 : 7), 0.8]];
      for (const [p, m, len] of walk) bed.play(t + p * beat + (p % 1 ? swing : 0), I.bass(mtof(m), len * beat), { amp: p ? 0.42 : 0.5 });
      // glockenspiel sparkle every other bar
      if (b % 2 === 0) stack(c, 79, 3).forEach((m, i) => bed.play(t + (2 + i * 0.5) * beat, I.glock(mtof(m)), { amp: 0.07, pan: 0.45, send: 0.5 }));
      // kit
      if (sec >= 1) {
        for (let i = 0; i < 8; i++) bed.play(t + i * beat * 0.5 + (i % 2 ? swing : 0), I.hat(r, i % 2 ? 80 : 55), { amp: i % 2 ? 0.07 : 0.1, pan: 0.3, send: 0.03 });
        bed.play(t, I.kick(), { amp: 0.6, send: 0 });
        bed.play(t + 2.5 * beat + swing, I.kick(), { amp: 0.42, send: 0 });
        if (sec !== 2) {
          bed.play(t + beat, I.clap(r), { amp: 0.2, pan: -0.1, send: 0.25 });
          bed.play(t + 3 * beat, I.clap(r), { amp: 0.2, pan: -0.1, send: 0.25 });
        }
      } else for (let i = 0; i < 4; i++) bed.play(t + (i + 0.5) * beat + swing, I.shaker(r), { amp: 0.07, pan: 0.3 });
    }
    for (const n of mel) {
      bed.play(8 * bar + n.t + (n.t % beat ? swing : 0), I.pluck(mtof(n.m), n.len), { amp: 0.26, pan: 0.15, send: 0.3 });
      bed.play(24 * bar + n.t + (n.t % beat ? swing : 0), I.pluck(mtof(n.m), n.len), { amp: 0.26, pan: 0.15, send: 0.3 });
    }
    for (const n of counter) bed.play(16 * bar + n.t, I.marimba(mtof(n.m)), { amp: 0.24, pan: -0.35, send: 0.35 });
    return [bed, 0.26];
  },

  danger() {
    const r = rng(41);
    const bpm = 84, beat = 60 / bpm, bar = 4 * beat, bars = 16;
    const prog = ["Dm", "Dm", "Bb", "Bb", "Gm", "Gm", "A", "A"].map(chord);
    const bed = new Bed(bars * bar, { tail: 6 });
    for (let b = 0; b < bars; b++) {
      const sec = Math.floor(b / 8);
      const t = b * bar;
      const c = prog[b % 8];
      // dark pad, two bars per chord
      if (b % 2 === 0) for (const m of stack(c, 50, 4)) bed.play(t, I.pad(mtof(m), bar * 2 - 0.4, 5), { amp: 0.05, pan: m % 2 ? -0.3 : 0.3, send: 0.5 });
      // pulsing bass eighths, accent on one
      const root = near(c.bass, 38);
      for (let i = 0; i < 8; i++) bed.play(t + i * beat * 0.5, I.bass(mtof(root + (i === 7 ? 12 : 0)), beat * 0.28), { amp: i === 0 ? 0.55 : 0.36 });
      // the clock: soft sixteenth ticks
      for (let i = 0; i < 16; i++) bed.play(t + i * beat * 0.25, I.tick(), { amp: i % 4 === 0 ? 0.05 : 0.022, pan: 0.4, send: 0.1 });
      if (sec === 1) {
        bed.play(t, I.kick(0.6), { amp: 0.55, send: 0.05 });
        bed.play(t + 1.75 * beat, I.kick(0.6), { amp: 0.35, send: 0.05 });
        bed.play(t + 2 * beat, I.clap(r), { amp: 0.13, send: 0.4 });
      }
      // bell motif every second bar: the chord's tones falling
      if (b % 2 === 1) stack(c, 74, 3).reverse().forEach((m, i) => bed.play(t + (1 + i) * beat, I.glock(mtof(m)), { amp: 0.09, pan: -0.4, send: 0.6 }));
    }
    return [bed, 0.38];
  },

  countdown() {
    const r = rng(53);
    const len = 11; // chapter card + "Ten seconds to go ... One." is ~10 s
    const bed = new Bed(len, { tail: 3 });
    // drone on D, with a fifth and a minor second creeping in
    bed.play(0, I.pad(mtof(38), len - 1, 6), { amp: 0.1, send: 0.4 });
    bed.play(0, I.pad(mtof(45), len - 1, 4), { amp: 0.06, pan: 0.3, send: 0.4 });
    bed.play(3.5, I.pad(mtof(63), len - 4.5, 3), { amp: 0.035, pan: -0.4, send: 0.6 });
    bed.play(6, I.pad(mtof(74), len - 7, 3), { amp: 0.03, pan: 0.4, send: 0.6 });
    // heartbeat: lub-dub, speeding up from 66 to 132 a minute
    let t = 0.2;
    while (t < len - 0.6) {
      const u = t / len;
      bed.play(t, I.thump(), { amp: 0.75, send: 0.05 });
      bed.play(t + 0.16, I.thump(), { amp: 0.5, send: 0.05 });
      t += 60 / (66 + 66 * u);
    }
    bed.play(0, I.air(r, len - 0.3), { amp: 0.25, send: 0.3 });
    return [bed, 0.3];
  },

  resolve() {
    const r = rng(61);
    const bpm = 80, beat = 60 / bpm, bar = 4 * beat, bars = 24;
    const prog = ["G", "D/F#", "Em7", "Cmaj7", "G", "D", "Cadd9", "Dsus4"].map(chord);
    const scale = [7, 9, 11, 0, 2, 4, 6];
    const bed = new Bed(bars * bar, { tail: 6 });
    const mel = tune(rng(67), prog, scale, { bars: 8, bar, beat, lo: 74, hi: 86, rhythm: [[[0, 1.5], [1.5, 0.5], [2, 2]], [[0, 1], [1, 3]]] });
    for (let b = 0; b < bars; b++) {
      const sec = Math.floor(b / 8);
      const t = b * bar;
      const c = prog[b % 8];
      for (const m of stack(c, 55, 4)) bed.play(t, I.keys(mtof(m), bar * 0.95), { amp: 0.11, pan: -0.1, send: 0.45 });
      bed.play(t, I.pad(mtof(near(c.root, 62)), bar - 0.3, 4), { amp: 0.03, pan: 0.3, send: 0.6 });
      const root = near(c.bass, 40);
      bed.play(t, I.bass(mtof(root), beat * 2.6), { amp: 0.45 });
      bed.play(t + 3 * beat, I.bass(mtof(root + 7), beat * 0.9), { amp: 0.32 });
      if (sec >= 1) {
        const tones = stack(c, 62, 4);
        [0, 2, 1, 3, 2, 1].forEach((k, i) => bed.play(t + i * beat * (4 / 6), I.pluck(mtof(tones[k]), beat), { amp: 0.09, pan: 0.35, send: 0.35 }));
      }
      if (sec === 1) {
        bed.play(t, I.kick(0.5), { amp: 0.45, send: 0.05 });
        bed.play(t + 2.5 * beat, I.kick(0.5), { amp: 0.3, send: 0.05 });
        for (let i = 0; i < 8; i++) bed.play(t + i * beat * 0.5, I.shaker(r), { amp: i % 2 ? 0.07 : 0.04, pan: 0.25 });
      }
    }
    for (const n of mel) {
      bed.play(n.t, I.glock(mtof(n.m)), { amp: 0.13, pan: 0.2, send: 0.5 });
      bed.play(16 * bar + n.t, I.marimba(mtof(n.m - 12)), { amp: 0.22, pan: -0.2, send: 0.4 });
    }
    return [bed, 0.36];
  },
};

fs.mkdirSync(outDir, { recursive: true });
const only = process.argv.slice(2);
for (const [name, make] of Object.entries(BEDS)) {
  if (only.length && !only.includes(name)) continue;
  const t0 = Date.now();
  const [bed, wet] = make();
  save(name, bed, wet);
  console.log(`  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
