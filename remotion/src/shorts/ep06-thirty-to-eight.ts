import type { ShortSpec } from "./types";

/**
 * EP06 Short 1 (premise and gags): "You're thirty. Your body is eight."
 *
 * Loop map (story-loop.md, Shorts):
 * - Hook (0-2 s): a tiny Pip on a grown-up chair, legs swinging. "You're thirty years old. And this morning, your feet
 *   don't touch the floor." The title says the impossible part in six words.
 * - Rule (4-7 s): same chair, one year a night, the counter dropping 30, 22, 16, 12, 10.
 * - Gags (7-22 s): what you lose: the job, the knee, the licence. The card says thirty, your face says seventeen. Baby teeth.
 * - Break (22-27 s): eight years old, eight mornings left.
 * - Cliffhanger: "But twenty-two years don't just disappear. They went somewhere." End card: WHERE DID THEY GO?
 * Theo's secret (where the years went) is never shown: that is what the click is for.
 */
const CY = 1460;
const MUSIC = "episodes/age-in-reverse/music";

export const EP06_THIRTY_TO_EIGHT: ShortSpec = {
  id: "ep06-thirty-to-eight",
  source: "age-in-reverse",
  title: { lines: ["YOU'RE THIRTY.", "YOUR BODY IS EIGHT."], until: "feet:v0:feet-0.15" },
  band: 400,
  duck: 0.5,
  voiceVolume: 0.85,
  shots: [
    {
      id: "feet",
      scene: "cold_open",
      vo: [{ line: "cold_open:0" }],
      frame: [{ t: 0, cx: 860 }, { t: "v0:feet-0.16", cx: 880 }, { t: "v0:feet-0.15", cx: 800 }],
      captionY: CY,
      count: [{ at: 0, text: "AGE 8" }],
    },
    {
      id: "shrink",
      scene: "cold_open",
      vo: [{ line: "cold_open:1" }],
      lead: 0.04,
      frame: [{ t: 0, cx: 988 }],
      captionY: CY,
      count: [{ at: 0, text: "AGE 30" }, { at: "v0:midnight", text: "AGE 22" }, { at: "v0:body", text: "AGE 16" }, { at: "v0:back", text: "AGE 12" }, { at: "v0:whole", text: "AGE 10" }],
    },
    {
      id: "relics",
      scene: "cold_open",
      vo: [{ line: "cold_open:2" }],
      lead: 0.04,
      frame: [{ t: 0, cx: 980 }, { t: "v0:knee-0.21", cx: 980 }, { t: "v0:knee-0.2", cx: 960 }, { t: "v0:driving-0.21", cx: 960 }, { t: "v0:driving-0.2", cx: 963 }],
      captionY: 1500, // under STAFF
      count: [{ at: 0, text: "THREE WEEKS AGO" }],
    },
    {
      id: "wine",
      scene: "shop",
      vo: [{ line: "shop:0", from: "by" }],
      lead: 0.06,
      frame: [{ t: 0, cx: 900 }, { t: "v0:own-0.11", cx: 900 }, { t: "v0:own-0.1", cx: 960 }],
      captionY: CY,
      count: [{ at: 0, text: "AGE 17" }],
    },
    {
      id: "card",
      scene: "shop",
      vo: [{ line: "shop:1" }],
      lead: 0.04,
      frame: [{ t: 0, cx: 890 }, { t: "v0:Your-0.11", cx: 890 }, { t: "v0:Your-0.1", cx: 960 }],
      captionY: CY,
      punch: [{ t: "v0:seventeen", amt: 0.08 }],
      count: [{ at: 0, text: "AGE 17" }],
    },
    {
      id: "teeth",
      scene: "teeth",
      vo: [{ line: "teeth:0" }],
      frame: [{ t: 0, cx: 790 }, { t: "v0:Your#2-0.11", cx: 790 }, { t: "v0:Your#2-0.1", cx: 960 }, { t: "v0:back-0.21", cx: 960 }, { t: "v0:back-0.2", cx: 790 }],
      captionY: [{ t: 0, y: 650 }, { t: "v0:Your#2-0.1", y: 1500 }, { t: "v0:back-0.2", y: 650 }], // above his head: his mouth is the joke
      count: [{ at: 0, text: "AGE 11" }],
    },
    {
      id: "eight",
      scene: "cold_open",
      vo: [{ line: "cold_open:3" }],
      lead: 0.04,
      frame: [{ t: 0, cx: 960 }],
      captionY: CY,
      count: [{ at: 0, text: "AGE 8" }],
    },
    {
      id: "where",
      scene: "cold_open",
      vo: [{ line: "cold_open:4" }],
      lead: 0.04,
      frame: [{ t: 0, cx: 936 }],
      captionY: CY,
      count: [{ at: 0, text: "AGE 8" }],
    },
  ],
  endCard: { hold: 0.4, dur: 2.7, lines: ["WHERE DID", "THEY GO?"], cta: "FULL EPISODE", zoomTo: 1.15, tone: "ripple" },
  music: [
    // the episode's music box and ticking clock; it stops dead on "somewhere", and only the clock comes back
    { src: `${MUSIC}/cold_open.wav`, from: 0, until: "where:v0:somewhere-0.06", volume: 0.6, fadeOut: 0.06 },
    { src: `${MUSIC}/rule.wav`, from: "where:v0:somewhere+0.55", offset: 8, volume: 0.6, fadeIn: 0.2, fadeOut: 0.6 },
  ],
};
