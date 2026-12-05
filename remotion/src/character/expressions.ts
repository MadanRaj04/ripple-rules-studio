/**
 * Facial expressions. Emotion lives in eyes, brows and mouth only.
 * brows: [tilt, lift] — tilt > 0 = inner ends down (angry/determined),
 *        tilt < 0 = inner ends up (sad/worried). lift < 0 raises brows.
 * look: pupil offset in px (x forward, y down).
 */
export type EyeType = "dot" | "big" | "closed" | "happy" | "half";
export type MouthType = "smile" | "grin" | "open" | "o" | "flat" | "frown" | "wobble" | "smirk" | "none";

export type Face = {
  eyes: EyeType;
  brows: [number, number] | null;
  mouth: MouthType;
  look: [number, number];
  sweat?: boolean;
};

export const EXPRESSIONS = {
  neutral: { eyes: "dot", brows: [-3, -2], mouth: "smile", look: [0, 0] },
  happy: { eyes: "happy", brows: [-4, -5], mouth: "grin", look: [0, 0] },
  shocked: { eyes: "big", brows: [-6, -12], mouth: "open", look: [0, 0] },
  scared: { eyes: "big", brows: [-16, -8], mouth: "wobble", look: [0, 2], sweat: true },
  think: { eyes: "dot", brows: [-10, -4], mouth: "flat", look: [3, -4] },
  determined: { eyes: "dot", brows: [18, 2], mouth: "flat", look: [2, 0] },
  sad: { eyes: "dot", brows: [-18, -2], mouth: "frown", look: [0, 3] },
  worried: { eyes: "dot", brows: [-14, -4], mouth: "wobble", look: [0, 0], sweat: true },
  sleep: { eyes: "closed", brows: null, mouth: "flat", look: [0, 0] },
  smug: { eyes: "half", brows: [6, -2], mouth: "smirk", look: [2, 0] },
  awe: { eyes: "big", brows: [-4, -10], mouth: "o", look: [2, -5] },
  calm: { eyes: "half", brows: [-2, 0], mouth: "smile", look: [0, 0] },
  hurt: { eyes: "closed", brows: [14, 2], mouth: "wobble", look: [0, 0] },
  relief: { eyes: "closed", brows: [-6, -4], mouth: "grin", look: [0, 0] },
  /** shouting: brows hard down, mouth wide open */
  angry: { eyes: "dot", brows: [26, 4], mouth: "open", look: [2, 0] },
  /** furious but silent between shouts */
  cross: { eyes: "dot", brows: [24, 4], mouth: "frown", look: [2, 0] },
} satisfies Record<string, Face>;

export type ExpressionName = keyof typeof EXPRESSIONS;
