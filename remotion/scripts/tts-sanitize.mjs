#!/usr/bin/env node
/**
 * TTS Pre-Sanitizer & Audio Post-Check utility (Phase 3).
 *
 * Pre-sanitizer:
 *  - Strips raw markdown emphasis (*word*, **word**, _word_, `code`), stage tags ([V], [STAKES]),
 *    and stray symbols (#, ~, ^, |, <, >) before TTS synthesis.
 *  - Normalizes smart quotes, em-dashes, ellipses, and broken punctuation.
 *  - Warns when a `narrator` line contains quoted character speech (narrator must not read character lines).
 *
 * Post-check:
 *  - Scans 16-bit PCM WAV files for clipped peaks (>= -0.15 dBFS / consecutive full-scale samples)
 *    and abnormal internal silence (> 1.2 s under -45 dBFS) or near-silent takes.
 *
 * CLI usage:
 *   node scripts/tts-sanitize.mjs --self-test
 *   node scripts/tts-sanitize.mjs --check <episodeId>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Sanitize script text before sending it to any TTS provider. */
export const sanitizeForTts = (raw) => {
  if (typeof raw !== "string") return "";
  let s = raw;
  // strip bracketed script tags like [V], [STAKES], [HEAD FAKE]
  s = s.replace(/\[[A-Z0-9 _:-]{1,32}\]/g, " ");
  // markdown links [label](url) -> label
  s = s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  // strip markdown emphasis & inline code (*word*, **word**, _word_, `word`)
  s = s.replace(/\*\*([^*]+)\*\*/g, "$1");
  s = s.replace(/\*([^*]+)\*/g, "$1");
  s = s.replace(/__([^_]+)__/g, "$1");
  s = s.replace(/(^|\s)_([^_]+)_(\s|[.,!?;:]|$)/g, "$1$2$3");
  s = s.replace(/`([^`]+)`/g, "$1");
  // remove any stray unmatched markdown/control symbols
  s = s.replace(/[*#~^|<>\\]/g, "");
  // normalize typography
  s = s.replace(/[\u2018\u2019]/g, "'");
  s = s.replace(/[\u201C\u201D]/g, '"');
  s = s.replace(/\u2026/g, "...");
  s = s.replace(/\s*[\u2014\u2013]\s*/g, ", ");
  // fix broken punctuation sequences
  s = s.replace(/,{2,}/g, ",");
  s = s.replace(/!{2,}/g, "!");
  s = s.replace(/\?{2,}/g, "?");
  s = s.replace(/\?!|\?!/g, "?");
  s = s.replace(/,\s*\./g, ".");
  s = s.replace(/\s+([.,!?;:])/g, "$1");
  s = s.replace(/([.,!?;:])([^\s"'.!?0-9])/g, "$1 $2");
  // collapse whitespace
  s = s.replace(/\s+/g, " ").trim();
  return s;
};

/** Flag narrator lines that contain quoted character speech (>= 2 words inside quotes). */
export const detectNarratorQuotes = (text, speaker = "narrator") => {
  if (speaker !== "narrator") return null;
  const m = text.match(/["\u201C]([^"\u201D]{4,})["\u201D]/);
  if (m && m[1].trim().split(/\s+/).length >= 2) {
    return `Narrator line contains quoted speech (${JSON.stringify(m[0])}) — assign a character speaker (pip / flint / npc_a / npc_b) instead.`;
  }
  return null;
};

/**
 * Inspect a 16-bit PCM WAV file for clipping or abnormal silence.
 * Returns { ok, peakDb, rmsDb, maxSilenceSec, warnings: string[] }.
 */
export const auditWavFile = (filePath) => {
  const warnings = [];
  const buf = fs.readFileSync(filePath);
  if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF") {
    return { ok: false, peakDb: -Infinity, rmsDb: -Infinity, maxSilenceSec: 0, warnings: ["Not a valid RIFF WAV file"] };
  }
  let off = 12;
  let sampleRate = 44100;
  let channels = 1;
  let bitsPerSample = 16;
  let dataStart = -1;
  let dataSize = 0;
  while (off < buf.length - 8) {
    const id = buf.toString("ascii", off, off + 4);
    const sz = buf.readUInt32LE(off + 4);
    if (id === "fmt ") {
      channels = buf.readUInt16LE(off + 10);
      sampleRate = buf.readUInt32LE(off + 12);
      bitsPerSample = buf.readUInt16LE(off + 22);
    } else if (id === "data") {
      dataStart = off + 8;
      dataSize = Math.min(sz, buf.length - dataStart);
      break;
    }
    off += 8 + sz + (sz % 2);
  }
  if (dataStart < 0 || bitsPerSample !== 16) {
    return { ok: true, peakDb: -Infinity, rmsDb: -Infinity, maxSilenceSec: 0, warnings: [] };
  }

  const totalSamples = Math.floor(dataSize / 2);
  const frameCount = Math.floor(totalSamples / channels);
  if (frameCount === 0) {
    return { ok: false, peakDb: -Infinity, rmsDb: -Infinity, maxSilenceSec: 0, warnings: ["Empty WAV audio"] };
  }

  let peak = 0;
  let sumSq = 0;
  let consecClip = 0;
  let maxConsecClip = 0;
  for (let i = 0; i < totalSamples; i++) {
    const s = buf.readInt16LE(dataStart + i * 2) / 32768;
    const a = Math.abs(s);
    if (a > peak) peak = a;
    sumSq += s * s;
    if (a >= 0.992) {
      consecClip++;
      if (consecClip > maxConsecClip) maxConsecClip = consecClip;
    } else {
      consecClip = 0;
    }
  }
  const rms = Math.sqrt(sumSq / totalSamples);
  const peakDb = 20 * Math.log10(peak + 1e-9);
  const rmsDb = 20 * Math.log10(rms + 1e-9);

  // Check 50ms windows for abnormal internal silence (> 1.2s below -45 dBFS)
  const winFrames = Math.max(1, Math.round(sampleRate * 0.05));
  const numWins = Math.floor(frameCount / winFrames);
  let curSil = 0;
  let maxSilWins = 0;
  let seenSound = false;
  for (let w = 0; w < numWins; w++) {
    let wSq = 0;
    const base = w * winFrames * channels;
    const count = winFrames * channels;
    for (let k = 0; k < count; k++) {
      const s = buf.readInt16LE(dataStart + (base + k) * 2) / 32768;
      wSq += s * s;
    }
    const wDb = 20 * Math.log10(Math.sqrt(wSq / count) + 1e-9);
    if (wDb > -45) {
      seenSound = true;
      curSil = 0;
    } else if (seenSound) {
      curSil++;
      if (curSil > maxSilWins) maxSilWins = curSil;
    }
  }
  const maxSilenceSec = maxSilWins * 0.05;

  if (peak >= 0.985 || maxConsecClip >= 3) {
    warnings.push(`Clipped peak detected (${peakDb.toFixed(2)} dBFS, ${maxConsecClip} consecutive full-scale samples)`);
  }
  if (rmsDb < -45) {
    warnings.push(`Take is nearly silent (RMS ${rmsDb.toFixed(1)} dBFS)`);
  } else if (maxSilenceSec > 1.2) {
    warnings.push(`Abnormal internal silence gap (${maxSilenceSec.toFixed(2)}s under -45 dBFS)`);
  }

  return { ok: warnings.length === 0, peakDb, rmsDb, maxSilenceSec, warnings };
};

// Direct CLI execution
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  if (process.argv.includes("--self-test")) {
    const cases = [
      ["[STAKES] Every *single* light—gone,, forever!!", "Every single light, gone, forever!"],
      ["Check **this** `now` ~ #1 | ok?!", "Check this now 1 ok?"],
      ["You hear \"don't open it\" behind the door.", 'You hear "don\'t open it" behind the door.'],
    ];
    let failed = 0;
    for (const [inp, expected] of cases) {
      const got = sanitizeForTts(inp);
      if (got !== expected) {
        console.error(`FAIL: ${JSON.stringify(inp)} -> ${JSON.stringify(got)} (expected ${JSON.stringify(expected)})`);
        failed++;
      } else {
        console.log(`PASS: ${JSON.stringify(inp)} -> ${JSON.stringify(got)}`);
      }
    }
    const qWarn = detectNarratorQuotes('He whispers "stay inside now" and locks the bolt.', "narrator");
    if (!qWarn) {
      console.error("FAIL: expected narrator quote warning");
      failed++;
    } else {
      console.log(`PASS: quote guard -> ${qWarn}`);
    }
    process.exit(failed ? 1 : 0);
  }

  const checkIdx = process.argv.indexOf("--check");
  if (checkIdx >= 0) {
    const epId = process.argv[checkIdx + 1];
    if (!epId) {
      console.error("usage: node scripts/tts-sanitize.mjs --check <episodeId>");
      process.exit(2);
    }
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    const voDir = path.join(root, "public", "episodes", epId, "vo");
    if (!fs.existsSync(voDir)) {
      console.log(`No VO directory yet at ${voDir}`);
      process.exit(0);
    }
    const files = fs.readdirSync(voDir).filter((f) => f.endsWith(".wav"));
    let bad = 0;
    for (const f of files) {
      const res = auditWavFile(path.join(voDir, f));
      if (!res.ok) {
        bad++;
        console.warn(`WARN ${f}: ${res.warnings.join("; ")}`);
      }
    }
    console.log(`Checked ${files.length} WAV take(s) in ${epId}: ${bad} warning(s).`);
    process.exit(bad ? 1 : 0);
  }
}
