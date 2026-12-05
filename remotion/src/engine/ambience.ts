import { random } from "remotion";
import type { SceneSpec } from "./types";

/**
 * AMBIENCE — every scene gets a quiet sound bed so the world is never silent.
 * Weather wins (storm, rain, wind), then the set. Override per scene with `ambience`
 * (a file under public/amb without extension, or false for silence).
 * Files are synthesised by scripts/sfx.mjs (city, park, room, wind, rain, storm, ocean, space).
 */
const BY_SET: Partial<Record<SceneSpec["set"], string>> = {
  street: "city",
  rooftop: "city",
  park: "park",
  kitchen: "room",
  bedroom: "room",
  ocean: "ocean",
  sky: "wind",
  orbit: "space",
};

/** 3D scenes use set "void", so their bed comes from the room */
const BY_ROOM: Record<string, string> = { street: "city", terrace: "city", bedroom: "room", office: "room" };

// levels measured so every bed sits around -30..-40 dB, well under the voice (-16 LUFS)
const VOLUME: Record<string, number> = { city: 0.15, park: 0.76, room: 0.25, wind: 0.6, rain: 0.26, storm: 0.18, ocean: 0.34, space: 0.28 };

export const sceneAmbience = (spec: SceneSpec): { src: string; volume: number } | null => {
  if (spec.ambience === false) return null;
  let name: string | undefined = typeof spec.ambience === "string" ? spec.ambience : undefined;
  if (!name) {
    const k = spec.weather?.kind;
    if (k === "storm") name = "storm";
    else if (k === "rain") name = "rain";
    else if (k === "wind") name = "wind";
    else if (spec.stage3d) name = BY_ROOM[spec.stage3d.room];
    else name = BY_SET[spec.set];
  }
  if (!name) return null;
  return { src: `amb/${name}.wav`, volume: VOLUME[name] ?? 0.25 };
};

/** auto lightning strike times in a storm scene (must match world/weather.tsx lightningAt) */
export const autoStrikes = (seconds: number): number[] => {
  const out: number[] = [];
  for (let i = 0; i * 6.5 < seconds + 6.5; i++) {
    const s = i * 6.5 + 2 + random(`ltn${i}`) * 3;
    if (s < seconds) out.push(s);
  }
  return out;
};
