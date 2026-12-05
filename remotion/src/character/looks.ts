import { palette, wardrobe as w } from "../brand/tokens";

export type Accessory = "none" | "cap" | "beanie" | "glasses" | "headphones" | "pilotCap" | "helmet";
export type Hair = "none" | "short" | "long" | "bun" | "curly" | "tuft" | "bob" | "spiky";

export type Top = "tee" | "hoodie" | "jacket" | "sweater" | "suit" | "labcoat" | "dress" | "coat" | "vest" | "overalls";
export type Bottom = "pants" | "shorts" | "skirt" | "none";

export type Outfit = {
  top: Top;
  topColor: string;
  bottom: Bottom;
  bottomColor: string;
  shoes: string;
  /** trim: zipper, tie, belt, stripe, lapels */
  accent?: string;
  longSleeves?: boolean;
};

export type Look = {
  head: string;
  headShade: string;
  headLight: string;
  limb: string;
  limbBack: string;
  face: string;
  /** Pip's signature mint scarf. null = no scarf */
  scarf: string | null;
  accessory: Accessory;
  accessoryColor: string;
  hair: Hair;
  hairColor: string;
  outfit: Outfit | null;
  blush: boolean;
  /** figure scale multiplier (kids are smaller) */
  size: number;
  /** body build: adult (default, ~4 heads tall) or kid (~3.2 heads) */
  build?: "adult" | "kid";
};

/** Natural skin tones for everyone who isn't Pip (no purple people). */
export const SKIN = {
  light: { head: "#F3D3B8", headShade: "#D9AE8E", headLight: "#FBE7D6", limb: "#F3D3B8", limbBack: "#D2A887" },
  fair: { head: "#E8BE98", headShade: "#C99872", headLight: "#F5D8BE", limb: "#E8BE98", limbBack: "#C4946F" },
  tan: { head: "#C98F66", headShade: "#A66F4B", headLight: "#DDAA85", limb: "#C98F66", limbBack: "#A06A47" },
  brown: { head: "#9A6444", headShade: "#7A4A31", headLight: "#B57D5B", limb: "#9A6444", limbBack: "#744630" },
  deep: { head: "#6B4330", headShade: "#503020", headLight: "#845640", limb: "#6B4330", limbBack: "#4C2E1F" },
};
export type SkinTone = keyof typeof SKIN;

const extraBase = {
  ...SKIN.fair,
  face: "#2A1E1A",
  scarf: null,
  accessory: "none" as Accessory,
  accessoryColor: w.denim,
  hair: "none" as Hair,
  hairColor: w.ink,
  blush: false,
  size: 1,
};

/**
 * Character looks. Pip is the ONLY coral character and the only one without clothes —
 * his silhouette (coral head, cream lines, mint scarf) is the brand.
 * Everyone else has a natural skin tone (SKIN) and is DRESSED, so they read as people, not as Pips.
 * Per-actor outfit overrides are allowed (ActorSpec.outfit) for crowd variety.
 */
export const LOOKS = {
  pip: {
    head: palette.coral,
    headShade: palette.coralShade,
    headLight: palette.coralLight,
    limb: palette.cream,
    limbBack: palette.creamDim,
    face: palette.midnight,
    scarf: palette.mint,
    accessory: "none",
    accessoryColor: palette.mint,
    hair: "none",
    hairColor: palette.mint,
    outfit: null,
    blush: true,
    size: 1,
  },
  theo: {
    ...extraBase,
    accessory: "cap",
    accessoryColor: palette.mintDeep,
    hair: "short",
    hairColor: w.ink,
    outfit: { top: "hoodie", topColor: w.slate, bottom: "pants", bottomColor: w.denim, shoes: w.bone, accent: w.bone, longSleeves: true },
  },
  /** EP03's last night: Theo's driver cap on Pip as he sleeps on the bench, and Theo bare-headed */
  pipCap: {
    head: palette.coral,
    headShade: palette.coralShade,
    headLight: palette.coralLight,
    limb: palette.cream,
    limbBack: palette.creamDim,
    face: palette.midnight,
    scarf: palette.mint,
    accessory: "cap",
    accessoryColor: palette.mintDeep,
    hair: "none",
    hairColor: palette.mint,
    outfit: null,
    blush: true,
    size: 1,
  },
  theoBare: {
    ...extraBase,
    accessory: "none",
    accessoryColor: palette.mintDeep,
    hair: "short",
    hairColor: w.ink,
    outfit: { top: "hoodie", topColor: w.slate, bottom: "pants", bottomColor: w.denim, shoes: w.bone, accent: w.bone, longSleeves: true },
  },
  neighbor: {
    ...extraBase,
    ...SKIN.deep,
    hair: "bun",
    hairColor: w.graphite,
    outfit: { top: "dress", topColor: w.rust, bottom: "none", bottomColor: w.rust, shoes: w.ink, accent: w.mustard, longSleeves: false },
    size: 0.98,
  },
  kid: {
    ...extraBase,
    ...SKIN.tan,
    hair: "tuft",
    hairColor: w.ink,
    outfit: { top: "tee", topColor: w.mustard, bottom: "shorts", bottomColor: w.slate, shoes: w.bone, accent: w.bone },
    size: 0.8,
    build: "kid",
  },
  /** EP03: the manager who hires you (night-shift company) */
  manager: {
    ...extraBase,
    ...SKIN.tan,
    hair: "long",
    hairColor: w.ink,
    outfit: { top: "suit", topColor: w.teal, bottom: "pants", bottomColor: w.graphite, shoes: w.ink, accent: w.bone, longSleeves: true },
  },
  scientist: {
    ...extraBase,
    ...SKIN.light,
    accessory: "glasses",
    accessoryColor: palette.midnight,
    hair: "short",
    hairColor: w.bone,
    outfit: { top: "labcoat", topColor: w.bone, bottom: "pants", bottomColor: w.graphite, shoes: w.ink, accent: w.teal, longSleeves: true },
  },
  grandpa: {
    ...extraBase,
    accessory: "glasses",
    accessoryColor: palette.midnight,
    hair: "short",
    hairColor: w.bone,
    outfit: { top: "sweater", topColor: w.sage, bottom: "pants", bottomColor: w.slate, shoes: w.ink, accent: w.bone, longSleeves: true },
  },
  pilot: {
    ...extraBase,
    ...SKIN.brown,
    accessory: "pilotCap",
    accessoryColor: w.navy,
    hair: "short",
    hairColor: w.ink,
    outfit: { top: "suit", topColor: w.navy, bottom: "pants", bottomColor: w.navy, shoes: w.ink, accent: w.mustard, longSleeves: true },
  },
  office: {
    ...extraBase,
    ...SKIN.light,
    hair: "spiky",
    hairColor: w.ink,
    outfit: { top: "suit", topColor: w.graphite, bottom: "pants", bottomColor: w.graphite, shoes: w.ink, accent: palette.mint, longSleeves: true },
  },
  jogger: {
    ...extraBase,
    accessory: "headphones",
    accessoryColor: w.ink,
    hair: "bob",
    hairColor: w.rust,
    outfit: { top: "tee", topColor: w.teal, bottom: "shorts", bottomColor: w.ink, shoes: w.bone, accent: w.bone },
  },
  dad: {
    ...extraBase,
    ...SKIN.brown,
    hair: "curly",
    hairColor: w.ink,
    outfit: { top: "jacket", topColor: w.sand, bottom: "pants", bottomColor: w.denim, shoes: w.ink, accent: w.bone, longSleeves: true },
  },
  astronaut: {
    ...extraBase,
    accessory: "helmet",
    accessoryColor: palette.cream,
    outfit: { top: "overalls", topColor: w.bone, bottom: "pants", bottomColor: w.bone, shoes: w.graphite, accent: palette.mint, longSleeves: true },
  },
  crowd: {
    ...extraBase,
    ...SKIN.tan,
    hair: "short",
    hairColor: w.ink,
    outfit: { top: "tee", topColor: w.slate, bottom: "pants", bottomColor: w.denim, shoes: w.ink, longSleeves: false },
  },
} satisfies Record<string, Look>;

export type LookName = keyof typeof LOOKS;

/** Deterministic outfit generator for crowds: same seed → same clothes. */
export const crowdOutfit = (seed: number): Outfit => {
  const tops: Top[] = ["tee", "hoodie", "jacket", "sweater", "dress", "coat", "vest"];
  const cols = [w.slate, w.denim, w.rust, w.sage, w.sand, w.teal, w.apricot, w.mustard, w.graphite, w.navy];
  const r = (k: number) => {
    const x = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const top = tops[Math.floor(r(1) * tops.length)];
  const bottom: Bottom = top === "dress" ? "none" : r(2) < 0.2 ? "skirt" : r(2) < 0.35 ? "shorts" : "pants";
  return {
    top,
    topColor: cols[Math.floor(r(3) * cols.length)],
    bottom,
    bottomColor: [w.denim, w.graphite, w.ink, w.slate, w.sand][Math.floor(r(4) * 5)],
    shoes: r(5) < 0.5 ? w.ink : w.bone,
    accent: w.bone,
    longSleeves: r(6) < 0.6,
  };
};

/** Deterministic skin tone for crowds: same seed → same person, varied across the crowd. */
export const crowdSkin = (seed: number): SkinTone => {
  const tones: SkinTone[] = ["light", "fair", "tan", "brown", "deep"];
  const x = Math.sin(seed * 41.17 + 9.3) * 43758.5453;
  return tones[Math.floor((x - Math.floor(x)) * tones.length)];
};

export const crowdHair = (seed: number): Hair => (["short", "long", "bun", "curly", "bob", "spiky", "none"] as Hair[])[Math.floor(Math.abs(Math.sin(seed * 3.7)) * 7)];
