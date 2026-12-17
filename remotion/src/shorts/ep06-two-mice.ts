import type { ShortSpec } from "./types";

/**
 * EP06 Short 3 (the real science): "Scientists joined an old mouse and a young mouse."
 *
 * Loop map:
 * - Hook (0-2 s): two mice sharing one bloodstream, tagged REAL EXPERIMENT.
 * - Turn (4-10 s): the old one starts healing like a young one. And the young one starts to measure older.
 * - Relief (10-13 s): separate them, and the young one recovers.
 * - Escalation (13-20 s): June 2026, the first patient gets a gene therapy that tries to make old cells act young.
 * - Honest limit (20-24 s): an early safety test; nobody has ever turned back a birthday.
 * - Question for the comments: if you could stop your clock at any age, which one? (Pip running down from thirty.)
 * Sources: Conboy 2005 and Poganik 2023 (mice), ER-100 Phase 1 (eye), see stories/ep06-age-in-reverse/README.md.
 */
const MUSIC = "episodes/age-in-reverse/music";
const MICE: [number, number, number, number] = [1010, 150, 820, 572];
const EYE: [number, number, number, number] = [908, 248, 824, 566];

export const EP06_TWO_MICE: ShortSpec = {
  id: "ep06-two-mice",
  source: "age-in-reverse",
  duck: 0.5,
  voiceVolume: 0.85,
  shots: [
    {
      id: "join",
      scene: "mice",
      vo: [{ line: "mice:0", from: "Scientists" }],
      lead: 0.06,
      paneTop: 760,
      board: { rect: MICE, at: "L0:Scientists+0.35" },
      frame: [{ t: 0, cx: 470 }],
      captionY: 1440,
    },
    { id: "heal", scene: "mice", vo: [{ line: "mice:1" }], paneTop: 760, board: { rect: MICE }, frame: [{ t: 0, cx: 470 }], captionY: 1440 },
    { id: "older", scene: "mice", vo: [{ line: "mice:2" }], paneTop: 760, board: { rect: MICE }, frame: [{ t: 0, cx: 470, z: 1.06 }], punch: [{ t: "v0:older", amt: 0.1 }], captionY: 1440 },
    { id: "apart", scene: "mice", vo: [{ line: "mice:3" }], paneTop: 760, board: { rect: MICE }, frame: [{ t: 0, cx: 470 }], captionY: 1440 },
    {
      id: "june",
      scene: "clinic",
      at: 0.4,
      vo: [{ line: "report:2" }],
      sceneSfx: false,
      paneTop: 760,
      board: { rect: EYE, scene: "report", at: "L2-0.12" },
      frame: [{ t: 0, cx: 960 }],
      captionY: 1440,
    },
    {
      id: "cells",
      scene: "clinic",
      at: 4.9,
      vo: [{ line: "report:3" }, { line: "report:4", gap: 0.25 }],
      sceneSfx: false,
      paneTop: 760,
      board: { rect: EYE, scene: "report", at: "L3-0.12" },
      frame: [{ t: 0, cx: 960 }],
      captionY: 1440,
    },
    {
      id: "which",
      scene: "cold_open",
      at: "L1-0.04",
      vo: [{ line: "vote:0" }],
      frame: [{ t: 0, cx: 988 }],
      count: [{ at: 0, text: "AGE 30" }, { at: 0.64, text: "AGE 22" }, { at: 1.31, text: "AGE 16" }, { at: 1.87, text: "AGE 12" }, { at: 2.55, text: "AGE 10" }],
    },
  ],
  endCard: { hold: 0.35, dur: 2.8, lines: ["WHICH AGE", "WOULD YOU PICK?"], cta: "FULL EPISODE", zoomTo: 1.12, tone: "ripple" },
  music: [
    { src: `${MUSIC}/rule.wav`, from: 0, until: "june-0.05", volume: 0.6, fadeOut: 0.3 },
    { src: `${MUSIC}/report.wav`, from: "june", volume: 0.6, fadeIn: 0.1, fadeOut: 0.8 },
  ],
};
