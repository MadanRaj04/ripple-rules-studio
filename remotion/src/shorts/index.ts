import { EP05_WALLS } from "./ep05-walls";
import { EP06_FIFTEEN } from "./ep06-fifteen";
import { EP06_THIRTY_TO_EIGHT } from "./ep06-thirty-to-eight";
import { EP06_TWO_MICE } from "./ep06-two-mice";
import type { ShortSpec } from "./types";

/** Shorts registry: each one is rendered by the `ShortCut` composition (`Short-<id>` in Root.tsx). */
export const SHORTS: Record<string, ShortSpec> = {
  [EP05_WALLS.id]: EP05_WALLS,
  [EP06_THIRTY_TO_EIGHT.id]: EP06_THIRTY_TO_EIGHT,
  [EP06_FIFTEEN.id]: EP06_FIFTEEN,
  [EP06_TWO_MICE.id]: EP06_TWO_MICE,
};
