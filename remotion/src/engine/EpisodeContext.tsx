import { createContext, useContext } from "react";
import type { EpisodeSpec, EpisodeTiming } from "./types";

/** Whole-episode data for scenes that reference other scenes (montage cold opens). */
export const EpisodeCtx = createContext<{ ep: EpisodeSpec; timing: EpisodeTiming } | null>(null);
export const useEpisode = () => useContext(EpisodeCtx);
