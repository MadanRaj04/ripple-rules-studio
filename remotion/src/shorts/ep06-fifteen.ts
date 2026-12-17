import type { ShortSpec } from "./types";

/**
 * EP06 Short 2 (fastest comedy, no context needed): "You wake up fifteen. You still have a job."
 *
 * Loop map:
 * - Hook (0-2 s): Pip shrinks from thirty to fifteen on the word, on the same chair. "On Monday, you're fifteen."
 * - Stakes (2-4 s): a two-word email from the boss.
 * - Gag (4-13 s): an adult would sleep on it. You send a six-minute voice note: you resign, the biscuit budget, the voice cracks.
 * - Head fake (13-19 s): the real reason: the part of the brain that plans ahead isn't finished until the mid-twenties.
 * - Cliffhanger (19-25 s): you thought only your body was changing. "But your brain is part of your body." WHAT DO YOU LOSE NEXT?
 * The answer (your memories, and Theo) is never shown.
 */
const MUSIC = "episodes/age-in-reverse/music";
const BOARD: [number, number, number, number] = [1010, 150, 820, 572];

export const EP06_FIFTEEN: ShortSpec = {
  id: "ep06-fifteen",
  source: "age-in-reverse",
  title: { lines: ["YOU WAKE UP FIFTEEN.", "YOU STILL HAVE A JOB."], until: "email+0.9" },
  duck: 0.5,
  voiceVolume: 0.85,
  shots: [
    {
      // thirty, twenty-two, sixteen: the third body lands on "fifteen"
      id: "shrink",
      scene: "cold_open",
      sync: { word: "fifteen", at: "L1:body+0.02" },
      lead: 0.02,
      dur: 1.36,
      vo: [{ line: "voice_note:0" }],
      frame: [{ t: 0, cx: 988 }],
      captionY: [{ t: 0, y: 1330 }, { t: 1.36, y: 1400 }],
    },
    {
      id: "email",
      scene: "voice_note",
      at: "L0:Your-0.08",
      dur: 2.3,
      sceneSfx: false,
      sfx: [{ src: "sfx/pop.wav", at: 1.42, volume: 0.35 }],
      frame: [{ t: 0, cx: 930, cy: 540, z: 1 }, { t: 2.3, cx: 930, cy: 540, z: 1.08 }],
    },
    {
      id: "send",
      scene: "voice_note",
      vo: [{ line: "voice_note:1" }],
      lead: 0.04,
      paneTop: 760,
      board: { rect: BOARD },
      frame: [{ t: 0, cx: 470 }],
      captionY: 1440,
    },
    {
      id: "resign",
      scene: "voice_note",
      vo: [{ line: "voice_note:2" }],
      paneTop: 760,
      board: { rect: BOARD },
      frame: [{ t: 0, cx: 470, z: 1.06 }],
      punch: [{ t: "v0:resign", amt: 0.1 }, { t: "v0:cracks", amt: 0.08 }, { t: "v0:twice", amt: 0.1 }],
      captionY: 1440,
    },
    {
      id: "brain",
      scene: "construction",
      vo: [{ line: "construction:0" }, { line: "construction:1" }],
      paneTop: 760,
      board: { rect: BOARD },
      frame: [{ t: 0, cx: 400 }],
      punch: [{ t: "v1:construction", amt: 0.08 }],
      captionY: 1440,
    },
    {
      id: "thought",
      scene: "construction",
      vo: [{ line: "construction:2" }],
      lead: 0.04,
      frame: [{ t: 0, cx: 968 }],
    },
    {
      id: "body",
      scene: "construction",
      vo: [{ line: "construction:3" }],
      lead: 0.04,
      frame: [{ t: 0, cx: 1052 }],
      punch: [{ t: "v0:body", amt: 0.1 }],
    },
  ],
  endCard: { hold: 0.4, dur: 2.7, lines: ["WHAT DO YOU", "LOSE NEXT?"], cta: "FULL EPISODE", zoomTo: 1.12, tone: "ripple" },
  music: [
    { src: `${MUSIC}/shop.wav`, from: 0, until: "thought:v0:staying", volume: 0.6, fadeOut: 0.5 },
    { src: `${MUSIC}/rule.wav`, from: "body:v0:body+0.35", offset: 8, volume: 0.6, fadeIn: 0.2, fadeOut: 0.6 },
  ],
};
