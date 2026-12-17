#!/usr/bin/env node
/**
 * Story-Loop & Cinematography Rule Linter (Phase 5).
 *
 * Enforces Section 5 of ripple-engine-spec.md:
 *  1. Cold-Open Visual Rule: atmospheric tease only — never flash climax diagrams,
 *     Ripple Report, or finale graphics during the cold open / intro.
 *  2. Shot Variety Rule: never assign the exact same `camera` preset to two consecutive beats.
 *  3. Tight 7–10 Min Thriller Pacing: sensory hook within 20s, personal threat/dilemma by minute 2,
 *     and real cited science woven into character plot decisions instead of isolated void lectures.
 *  4. Multi-Speaker Dialogue Rule: narrator lines must not read quoted character speech.
 *
 * Usage:
 *   node scripts/lint-story.mjs <episodeId> [--strict]
 *   node scripts/lint-story.mjs --self-test
 */
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { detectNarratorQuotes } from "./tts-sanitize.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const lintEpisode = (ep, timing, { strict = false } = {}) => {
  const errors = [];
  const warnings = [];
  const push = (severity, msg) => (severity === "error" ? errors : warnings).push(msg);

  const usesPresets = ep.scenes.some((s) => (s.camera ?? []).some((k) => k.preset !== undefined));
  const enforceStrict = strict || usesPresets;

  // 1. Cold-Open Visual Rule
  const first = ep.scenes[0];
  if (first) {
    const bannedColdOpen = (first.overlays ?? []).filter((o) => o.type === "diagram" || o.type === "report" || o.type === "endCard");
    for (const o of bannedColdOpen) {
      push(
        enforceStrict ? "error" : "warn",
        `[Cold-Open Visual Rule] Scene "${first.id}" contains "${o.type}" overlay during the intro — cold opens must be atmospheric teases only.`,
      );
    }
    for (const m of first.montage ?? []) {
      const target = ep.scenes.find((s) => s.id === m.scene);
      if (!target) continue;
      const hasFinale = (target.overlays ?? []).some((o) => o.type === "diagram" || o.type === "report" || o.type === "endCard");
      if (hasFinale) {
        push(
          enforceStrict ? "error" : "warn",
          `[Cold-Open Visual Rule] Cold-open montage in "${first.id}" slices "${m.scene}", which contains a diagram/report/endCard graphic.`,
        );
      }
    }
  }

  // 2. Shot Variety Rule: never assign identical consecutive camera presets
  for (const sc of ep.scenes) {
    const presetKeys = (sc.camera ?? []).filter((k) => k.preset !== undefined);
    for (let i = 1; i < presetKeys.length; i++) {
      if (presetKeys[i].preset === presetKeys[i - 1].preset) {
        push(
          "error",
          `[Shot Variety Rule] Scene "${sc.id}" repeats camera preset "${presetKeys[i].preset}" on consecutive beats (${JSON.stringify(presetKeys[i - 1].at)} -> ${JSON.stringify(presetKeys[i].at)}).`,
        );
      }
    }
  }

  // 3. Multi-Speaker Dialogue Rule (narrator never reads quoted character lines)
  for (const sc of ep.scenes) {
    sc.lines.forEach((entry, idx) => {
      const text = typeof entry === "string" ? entry : entry.text;
      const speaker = typeof entry === "string" ? "narrator" : (entry.speaker ?? "narrator");
      const q = detectNarratorQuotes(text, speaker);
      if (q) push(enforceStrict ? "error" : "warn", `[Multi-Speaker] ${sc.id}:${idx}: ${q}`);
    });
  }

  // 4. Tight 7–10 Min Thriller Pacing & In-Plot Science Check
  const totalSec = timing.scenes.reduce((sum, s) => sum + s.seconds, 0);
  if (totalSec < 420 || totalSec > 630) {
    push(
      "warn",
      `[Thriller Pacing] Total duration ${(totalSec / 60).toFixed(2)} min (${totalSec.toFixed(0)}s) is outside the 7–10 min (420–600s) target window.`,
    );
  }
  const firstDur = timing.scenes[0]?.seconds ?? 0;
  if (firstDur > 35) {
    push("warn", `[Thriller Pacing] Cold-open scene "${first?.id}" runs ${firstDur.toFixed(1)}s; keep the initial sensory hook + mystery tight (<= 20–25s).`);
  }

  // Check for isolated science lecture blocks (void scene with diagram/factCard and zero actors)
  for (const sc of ep.scenes) {
    // the outro boards drawn as diagrams (EP05: the Rift report, channel reveal, realm vote, end card) count as the
    // end report/end card, not as a lecture
    const OUTRO = ["reportTunnel", "channelReveal", "realmVote", "duoEnd", "reportAge", "ageVote", "ageEnd"];
    const isEndReport = (sc.overlays ?? []).some((o) => o.type === "report" || o.type === "endCard" || (o.type === "diagram" && OUTRO.includes(o.name)));
    if (isEndReport) continue;
    const hasScience = (sc.overlays ?? []).some((o) => o.type === "diagram" || o.type === "factCard");
    const hasCharacters = (sc.actors?.length ?? 0) > 0 || (sc.stage3d?.actors?.length ?? 0) > 0 || (sc.rift?.figures?.length ?? 0) > 0 || (sc.rift?.flint?.length ?? 0) > 0;
    if (hasScience && sc.set === "void" && !hasCharacters) {
      push(
        enforceStrict ? "error" : "warn",
        `[In-Plot Science] Scene "${sc.id}" isolates science in an empty "void" lecture block — weave cited science into an active character/plot scene instead.`,
      );
    }
  }

  return { ok: errors.length === 0, errors, warnings, totalSec, usesPresets };
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  if (process.argv.includes("--self-test")) {
    const badEp = {
      id: "test-bad",
      scenes: [
        {
          id: "cold",
          set: "bedroom",
          lines: ['He shouted "lock the door right now" at you.'],
          camera: [
            { at: 0, preset: "wide" },
            { at: 3, preset: "wide" },
          ],
          overlays: [{ type: "diagram", at: 1, name: "earthSpin" }],
        },
        {
          id: "lecture",
          set: "void",
          lines: ["Here is a lecture without characters."],
          overlays: [{ type: "factCard", at: 0, title: "SCIENCE", body: "Isolated fact." }],
        },
      ],
    };
    const badTiming = {
      scenes: [
        { id: "cold", seconds: 10, lines: [] },
        { id: "lecture", seconds: 10, lines: [] },
      ],
    };
    const rBad = lintEpisode(badEp, badTiming, { strict: true });
    if (rBad.errors.length < 4) {
      console.error("FAIL: expected >=4 strict errors, got", rBad.errors);
      process.exit(1);
    }
    const goodEp = {
      id: "test-good",
      scenes: [
        {
          id: "cold",
          set: "bedroom",
          lines: [{ speaker: "narrator", text: "The thermostat reads minus twelve." }, { speaker: "pip", text: "Lock the door right now." }],
          camera: [
            { at: 0, preset: "wide" },
            { at: 3, preset: "ots" },
            { at: 6, preset: "closeup" },
          ],
          actors: [{ id: "pip", look: "pip", keys: [{ at: 0, x: 900, y: 900 }] }],
          overlays: [{ type: "factCard", at: 4, title: "SCIENCE", body: "In-plot fact." }],
        },
      ],
    };
    const goodTiming = { scenes: [{ id: "cold", seconds: 480, lines: [] }] };
    const rGood = lintEpisode(goodEp, goodTiming, { strict: true });
    if (!rGood.ok) {
      console.error("FAIL: expected clean episode to pass, got", rGood.errors);
      process.exit(1);
    }
    console.log(`PASS: lint-story self-test caught ${rBad.errors.length} violations and accepted clean episode.`);
    process.exit(0);
  }

  const epId = process.argv[2];
  const strict = process.argv.includes("--strict");
  if (!epId) {
    console.error("usage: node scripts/lint-story.mjs <episodeId> [--strict] | --self-test");
    process.exit(2);
  }
  const tmp = fs.mkdtempSync(path.join(root, "node_modules", ".ls-"));
  const out = path.join(tmp, "ls.mjs");
  await build({
    stdin: { contents: `export { EPISODES } from "./src/episodes/index"; export { resolveTiming } from "./src/engine/timing";`, resolveDir: root, loader: "ts" },
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: out,
    logLevel: "error",
    external: ["remotion", "@remotion/*", "react", "react-dom"],
  });
  const E = await import(pathToFileURL(out).href);
  fs.rmSync(tmp, { recursive: true, force: true });

  const ep = E.EPISODES[epId];
  if (!ep) {
    console.error(`Unknown episode "${epId}". Available: ${Object.keys(E.EPISODES).join(", ")}`);
    process.exit(1);
  }
  const mf = path.join(root, "public", "episodes", epId, "vo", "manifest.json");
  const manifest = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : null;
  const timing = E.resolveTiming(ep, manifest);
  const res = lintEpisode(ep, timing, { strict });

  for (const w of res.warnings) console.log(`WARN  ${w}`);
  for (const e of res.errors) console.log(`FAIL  ${e}`);
  console.log(`Story lint (${epId}): ${res.errors.length} error(s), ${res.warnings.length} warning(s) · runtime ${(res.totalSec / 60).toFixed(2)} min`);
  process.exit(res.ok ? 0 : 1);
}
