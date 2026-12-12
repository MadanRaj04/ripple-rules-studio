import type { ShortSpec } from "./types";

/**
 * EP05 Short: "What if everything could pass through walls?"
 *
 * Loop map (story-loop.md, Shorts):
 * - Hook (0–2 s): the first frame is Pip already half through a brick wall, mint ripple, and the first words are
 *   "You land on your back in a stranger's living room." Motion, an impossible picture and a question at once.
 * - Gag (2–6 s): the man with the newspaper. You both agree not to mention it.
 * - Rule (6–13 s): the football, "one time in a hundred, it goes through" (stamp 1 IN 100), then the hand through the
 *   mug, tagged REAL PHYSICS.
 * - Head fake (13–24 s): the funny rule turns cosmic. The air cracks like glass, a crack in nothing, your ripple
 *   shatters.
 * - Break (24–30 s): the narrator's voice breaks: "Wait. That wasn't supposed to happen." The crack rips open.
 * - Cliffhanger: two enormous eyes open inside the tear. End card "WHAT CAME THROUGH?" pointing at the full episode.
 *   Flint and the channel reveal are never shown: that is what the click is for.
 * Every word is the episode's own narrator take; every picture is the episode's own animation, re-framed.
 */
const MUSIC = "episodes/birth-of-the-rift/music";

export const EP05_WALLS: ShortSpec = {
  id: "ep05-walls",
  source: "birth-of-the-rift",
  // the title is the first-frame hook; it goes before Pip stands up under it
  title: { lines: ["WHAT IF EVERYTHING COULD", "PASS THROUGH WALLS?"], until: "newspaper:v0:agree-0.35" },
  duck: 0.5,
  voiceVolume: 0.85,
  shots: [
    {
      // the first frame: already sinking into the bricks
      id: "wall",
      scene: "lean_wall",
      at: "L0:hard+0.05",
      // Pip is through the bricks by ~0.45 s: cut before the empty wall
      dur: 0.45,
      vo: [{ line: "stranger_room:0", at: 0.08 }],
      captionY: 880,
      frame: [{ t: 0, cx: 980, cy: 540, z: 1 }],
    },
    {
      id: "landing",
      scene: "stranger_room",
      at: 0,
      dur: 1.83,
      frame: [{ t: 0, cx: 520, cy: 560, z: 1 }],
    },
    {
      id: "newspaper",
      scene: "stranger_room",
      vo: [{ line: "stranger_room:1" }],
      // the episode cuts from the man (centred) to a wide of Pip getting up and walking to the door at 3.12 s
      frame: [
        { t: 0, cx: 960, cy: 540, z: 1 },
        { t: 3.11, cx: 960, cy: 540, z: 1 },
        { t: 3.12, cx: 640, cy: 540, z: 1 },
        { t: 3.4, cx: 700, cy: 540, z: 1 },
        { t: 3.9, cx: 1060, cy: 540, z: 1 },
        { t: 4.3, cx: 1300, cy: 540, z: 1 },
      ],
      // over the newspaper, then clear of Pip lying on the floor after the cut
      captionY: [
        { t: 0, y: 1290 },
        { t: 3.12, y: 880 },
      ],
    },
    {
      id: "football",
      scene: "tiptoe_street",
      sync: { word: "through", at: "L1:gone" },
      vo: [{ line: "rule_explain:8" }],
      frame: [
        { t: 0, cx: 1180, cy: 560, z: 1 },
        { t: "v0:hundred-0.6", cx: 1000, cy: 560, z: 1 },
        { t: "v0:through", cx: 640, cy: 560, z: 1 },
      ],
      stamp: { at: "v0:hundred", text: "1 IN 100", y: 700 },
      sfx: [{ src: "sfx/impact.wav", at: "v0:hundred", volume: 0.45 }],
    },
    {
      id: "mug",
      scene: "cold_open",
      vo: [{ line: "cold_open:3" }],
      frame: [
        { t: 0, cx: 1060, cy: 470, z: 1.15 },
        { t: "v0:through", cx: 980, cy: 480, z: 1.3 },
      ],
      punch: [{ t: "v0:through", amt: 0.08 }],
      tag: { at: 0.15, text: "REAL PHYSICS: QUANTUM TUNNELLING" },
    },
    {
      id: "glass",
      scene: "theo_call",
      vo: [{ line: "theo_call:3" }],
      frame: [{ t: 0, cx: 960, cy: 470, z: 1.05 }],
      punch: [{ t: "v0:glass", amt: 0.1 }],
      tail: 0.1,
    },
    {
      id: "crack",
      scene: "the_crack",
      vo: [{ line: "the_crack:0" }],
      frame: [
        { t: 0, cx: 950, cy: 540, z: 1 },
        { t: "v0:nothing", cx: 925, cy: 520, z: 1.25 },
      ],
      tone: "rift",
    },
    {
      id: "shatter",
      scene: "the_crack",
      vo: [{ line: "the_crack:7" }],
      frame: [
        { t: 0, cx: 820, cy: 540, z: 1.05 },
        { t: "v0:shatters", cx: 840, cy: 540, z: 1 },
      ],
      punch: [{ t: "v0:shatters", amt: 0.12 }],
      glitch: ["v0:shatters"],
      tone: "rift",
    },
    {
      // the narrator breaks: native timing keeps the episode's pauses
      id: "break",
      scene: "tear",
      vo: [{ line: "tear:0" }, { line: "tear:1" }, { line: "tear:2" }],
      frame: [
        // Pip and the tear are too far apart for one 9:16 window: hold on his face, then pan to the tear
        { t: 0, cx: 700, cy: 540, z: 1 },
        { t: "v1:happen", cx: 720, cy: 540, z: 1 },
        { t: "v2", cx: 960, cy: 540, z: 1 },
      ],
      captionY: 560,
      glitch: ["v0", "v1:happen"],
      sfx: [{ src: "sfx/glitch.wav", at: "v0", volume: 0.45 }],
      punch: [{ t: "v2:rips", amt: 0.1 }],
      tone: "rift",
    },
    {
      id: "eyes",
      scene: "tear",
      vo: [{ line: "tear:7" }],
      frame: [
        // the eyes sit high (y ~940) so the caption fits under them and the end card around them
        { t: 0, cx: 960, cy: 700, z: 1.32 },
        { t: "v0:open", cx: 960, cy: 700, z: 1.4 },
      ],
      punch: [{ t: "v0:open", amt: 0.08 }],
      tone: "rift",
      captionY: 1360,
    },
  ],
  endCard: { hold: 0.45, dur: 2.7, lines: ["WHAT CAME", "THROUGH?"], cta: "FULL EPISODE", zoomTo: 1.5 },
  music: [
    // running late (124 BPM) under the comedy, cut dead on "glass" like the episode
    { src: `${MUSIC}/theo_call.wav`, from: 0, until: "glass:v0:glass", volume: 0.6, fadeOut: 0.05 },
    // the eerie drone under the crack, silent for the narrator's break
    { src: `${MUSIC}/the_crack.wav`, from: "crack", until: "break", offset: 0.2, volume: 0.6, fadeIn: 0.3, fadeOut: 0.15 },
    // the tear's epic hit lands on "rips"
    { src: `${MUSIC}/tear.wav`, from: "break:v2:rips-0.05", offset: 4.05, volume: 0.62, fadeOut: 0.9 },
  ],
};
