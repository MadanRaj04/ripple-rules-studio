/**
 * RIPPLE RULES — brand tokens.
 * Single source of truth for colour, type and motion. Change a value here and
 * every scene, overlay, thumbnail and logo follows.
 *
 * Colour rule: ONLY Pip uses coral. Everything else is indigo, mint or cream,
 * so the eye always lands on Pip.
 */

export const palette = {
  // core brand
  midnight: "#1B1A3A",
  coral: "#FF5A4E",
  mint: "#3DDBB0",
  cream: "#FFF4E0",

  // supporting (derived — keep within the indigo/mint/cream family)
  coralShade: "#D9443A",
  coralLight: "#FF8A7F",
  mintDeep: "#17B890",
  mintGlow: "rgba(61,219,176,0.35)",
  creamDim: "#D9CFBE",
  creamGlow: "#FFE7B8", // warm window light
  ink: "#12112A", // deepest shadow

  // indigo ramp for sets (dark -> light)
  indigo900: "#151433",
  indigo800: "#1E1D45",
  indigo700: "#28275A",
  indigo600: "#353470",
  indigo500: "#45438A",
  indigo400: "#5D5AA6",
  indigo300: "#7C79C2",
  indigo200: "#A6A3DC",
  indigo100: "#D3D1F0",

  // extras (non-Pip characters): muted lavender family
  extraHead: "#8F8CCB",
  extraHeadAlt: "#B5B2E3",
  extraLimb: "#C9C5EA",

  // light & atmosphere
  sun: "#FFD9A0", // warm key light / god rays (light only, never a fill on objects)
  skyGlow: "#B9B4F0",
} as const;

/**
 * WARDROBE — clothes for every non-Pip character. Muted, cool-leaning tones that sit
 * inside the indigo/mint/cream world. No reds/oranges: coral belongs to Pip.
 */
export const wardrobe = {
  slate: "#4A5A68",
  denim: "#2F4A6E",
  navy: "#22344F",
  graphite: "#3B3E44",
  rust: "#A0522D",
  apricot: "#E0A07A",
  sage: "#7FA89A",
  teal: "#2F8F86",
  sand: "#CBBBA0",
  bone: "#E8DFCF",
  mustard: "#C9B26B",
  ink: "#1A1930",
} as const;
export type WardrobeColor = keyof typeof wardrobe;

export type PaletteKey = keyof typeof palette;

export const type = {
  // font families are filled in by fonts.ts (loaded via @remotion/google-fonts)
  display: "Space Grotesk",
  body: "Inter",
  hand: "Patrick Hand",
  // type scale for 1920x1080
  hudPrimary: 38,
  hudSecondary: 24,
  caption: 46,
  label: 30,
  titleKicker: 44,
  titleBig: 150,
  bigWord: 120,
} as const;

export const motion = {
  fps: 30,
  /** seconds of silence before the first VO line of a scene */
  sceneHead: 0.35,
  /** seconds between VO lines */
  lineGap: 0.28,
  /** seconds of air after the last VO line of a scene */
  sceneTail: 0.6,
  /** transition length (seconds) */
  transitionSeconds: 0.6,
  /** seconds a pose takes to blend into the next pose */
  poseBlend: 0.35,
  /** narration speed fallback when no VO audio exists (seconds per word) */
  secondsPerWord: 0.36,
} as const;

export const channel = {
  name: "Ripple Rules",
  handle: "@RippleRules",
  tagline: "Change one rule. Follow the ripples.",
  host: "Pip",
} as const;
