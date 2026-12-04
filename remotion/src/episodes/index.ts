import type { EpisodeSpec } from "../engine/types";
import { gravityOff } from "./gravity-off";
import { gravityOff24h } from "./gravity-off-24h";

/** Register every episode here. The key is the episode id used by compositions and scripts. */
export const EPISODES: Record<string, EpisodeSpec> = {
  [gravityOff.id]: gravityOff,
  [gravityOff24h.id]: gravityOff24h,
};
