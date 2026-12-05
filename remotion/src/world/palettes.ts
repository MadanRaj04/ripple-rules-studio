import type { TimeOfDay } from "../engine/types";

/**
 * NATURAL WORLD PALETTES.
 *
 * Colour rule (v2): the brand colours (midnight, mint, cream, indigo) belong to the
 * UI layer only: overlays, captions, infographics and the `void` set. Every real
 * location uses the natural colours below, so a bedroom looks like a bedroom and the
 * sky is blue. Coral is still Pip-only.
 */

/** Real-world materials, shared by sets and props. */
export const mat = {
  // wood
  oak: "#B98A5E",
  oakLight: "#D2A97C",
  oakDark: "#8A6142",
  walnut: "#6B4A33",
  walnutDark: "#4A3222",
  // stone / building
  brick: "#A65A44",
  brickDark: "#7E4232",
  sandstone: "#D8B98E",
  concrete: "#A9A9A2",
  concreteLight: "#C6C5BD",
  concreteDark: "#7E7D77",
  asphalt: "#4A4C50",
  asphaltDark: "#36383C",
  roofTar: "#5A5550",
  // metal / glass
  steel: "#B8BEC6",
  steelDark: "#7F8791",
  iron: "#3E4248",
  glass: "#A9CFE3",
  glassDark: "#6E9DB8",
  chrome: "#DDE2E7",
  // soft goods / ceramics
  porcelain: "#F3F0EA",
  linen: "#EDE4D3",
  ceramic: "#E9E4DA",
  terracotta: "#C2714F",
  // nature
  grass: "#6FA84B",
  grassDark: "#4E8636",
  grassLight: "#94C56A",
  foliage: "#4F8F3A",
  foliageDark: "#376B2A",
  bark: "#6E4E35",
  dirt: "#9C7A55",
  water: "#3D8FC4",
  waterDeep: "#246C9E",
  waterLight: "#7EC3E6",
  foam: "#EAF6FB",
  cloud: "#FFFFFF",
  cloudShade: "#DCE6EF",
  // animals / misc
  tabby: "#C98E52",
  tabbyDark: "#9C6A3A",
  tire: "#24262A",
  hubcap: "#C7CCD2",
  carBlue: "#3E6FA8",
  bookBlue: "#3F6E9A",
  bookGreen: "#5E8C61",
  rock: "#8D8A84",
  rockLight: "#A9A6A0",
} as const;

/** Real sky gradients (top, middle, horizon). */
export const NATURAL_SKY: Record<TimeOfDay, [string, string, string]> = {
  night: ["#07122A", "#132A55", "#2B4C82"],
  dawn: ["#3D63B0", "#EE9479", "#FFC982"],
  day: ["#1C62CC", "#4A9DEE", "#A6D7FB"],
  dusk: ["#232C6C", "#D45F4E", "#FFA04A"],
};

export const NATURAL_SUN: Record<TimeOfDay, string> = {
  dawn: "#FFD39A",
  day: "#FFF6DC",
  dusk: "#FFB070",
  night: "#E8EEF7",
};

/** City silhouettes in the distance: hazy blue-grey, warmer at dusk. */
export const DISTANT_CITY: Record<TimeOfDay, string> = {
  night: "#1E2A40",
  dawn: "#8C8FA6",
  day: "#7E9DC4",
  dusk: "#5B4E5E",
};
export const NEAR_CITY: Record<TimeOfDay, string> = {
  night: "#2A3346",
  dawn: "#7C7A86",
  day: "#7F8C99",
  dusk: "#4B4450",
};

/** Per-set palettes. */
export const env = {
  bedroom: {
    wallA: "#E9D8BC", // warm cream plaster
    wallB: "#D8C1A0",
    wallC: "#C6AA86",
    stripe: "#C9AD86",
    skirting: "#F3EADB",
    windowFrame: "#F4EEE3",
    curtain: "#7C9C8E", // sage linen
    curtainLight: "#9DB8AB",
    rail: "#8A6142",
    floor: mat.oak,
    floorSeam: mat.oakDark,
    rug: "#B65E4A",
    rugRing: "#E7C9A5",
    bedFrame: mat.walnut,
    bedBase: mat.oakDark,
    blanket: "#4F7BA8",
    blanketLight: "#77A0C8",
    blanketDark: "#3A5F86",
    pillow: mat.linen,
    nightstand: mat.oak,
    nightstandEdge: mat.oakDark,
    lampStem: mat.walnutDark,
    shelf: mat.walnut,
    cord: "#5A4A3E",
  },
  kitchen: {
    // painted wall: warm butter, so the white cabinets/fridge/window read against it (it used to be
    // near-white like them, and the room washed out into one white space)
    wallA: "#EBD9A4",
    wallB: "#DDC58A",
    wallSide: "#CFB57A", // side walls: a shade darker, so the corners read
    ceiling: "#F3EEE2",
    skirting: "#F5F1E8",
    clockFace: "#FBF8F1",
    clockRim: "#3E3B38",
    calendar: "#F8F4EA",
    calendarTop: "#C4553E",
    tile: "#A7C4B2", // sage tiles
    tileFace: "#C9DCCF",
    windowFrame: "#FFFFFF",
    cabinet: "#F4F1EA",
    cabinetTop: "#FFFFFF",
    handle: mat.steelDark,
    counterTop: "#3E3B38", // dark stone counter
    counterBody: "#E7E3DA",
    door: "#F1EDE4",
    floor: "#C9B79C",
    floorEdge: "#A8957A",
    lampCord: mat.iron,
    lampShade: "#2F3A36",
  },
  street: {
    buildings: ["#A65A44", "#C9B08B", "#8E9AA6", "#B87A5C"],
    sidewalk: mat.concreteLight,
    sidewalkSeam: mat.concrete,
    kerb: mat.concrete,
    road: mat.asphalt,
    roadMark: "#F2F0E6",
  },
  park: {
    hills: mat.grassDark,
    hillsShade: "#3F7330",
    grass: mat.grass,
    grassBlade: mat.grassDark,
    path: "#D9C39B",
    pond: mat.water,
    pondLight: mat.waterLight,
    trees: [mat.foliage, "#5E9E44"],
  },
  ocean: {
    far: "#2F7FB8",
    waves: ["#3B8FC6", "#2E7DB4", "#2A73A8", "#24689A"],
    near: "#1F5F8E",
    blob: mat.waterLight,
    blobCore: mat.water,
  },
  sky: {
    ground: "#5E8A54",
    atmosphere: "#8EC7F2",
    rim: "#BFE3FF",
  },
  orbit: {
    space: "#03050B",
    nebula: "#1A2A4A",
    dust: "#9DB2CC",
  },
  rooftop: {
    roof: mat.roofTar,
    ledge: mat.concrete,
    rail: mat.iron,
    railTop: mat.steelDark,
    tank: mat.oakDark,
    tankShade: mat.walnut,
    ac: mat.steel,
    acDark: mat.steelDark,
    fan: mat.iron,
  },
} as const;
