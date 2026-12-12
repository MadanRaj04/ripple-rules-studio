import { EP05_WALLS } from "./ep05-walls";
import type { ShortSpec } from "./types";

/** Shorts registry: each one is rendered by the `ShortCut` composition (`Short-<id>` in Root.tsx). */
export const SHORTS: Record<string, ShortSpec> = {
  [EP05_WALLS.id]: EP05_WALLS,
};
