import type { EpisodeSpec } from "../engine/types";
import { ageInReverse } from "./age-in-reverse";
import { birthOfTheRift } from "./birth-of-the-rift";
import { gravityOff } from "./gravity-off";
import { gravityOff24h } from "./gravity-off-24h";
import { noSleep } from "./no-sleep";
import { rememberEverything } from "./remember-everything";

/** Register every episode here. The key is the episode id used by compositions and scripts. */
export const EPISODES: Record<string, EpisodeSpec> = {
  [gravityOff.id]: gravityOff,
  [gravityOff24h.id]: gravityOff24h,
  [noSleep.id]: noSleep,
  [rememberEverything.id]: rememberEverything,
  [birthOfTheRift.id]: birthOfTheRift,
  [ageInReverse.id]: ageInReverse,
};
