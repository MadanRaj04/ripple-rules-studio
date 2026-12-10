export type ScreenRect = { x: number; y: number; w: number; h: number };

/**
 * Canonical 1920x1080 safe-zone bounds.
 * Keeps title cards, cold-open text, HUD trackers, and diegetic cards clear of screen edges
 * and completely above the bottom 200px caption band.
 */
export const SAFE_ZONE = {
  left: 64,
  top: 56,
  right: 1920 - 64,
  bottom: 1080 - 210,
  width: 1920 - 128,
  height: 1080 - 56 - 210,
} as const;

export const rectsIntersect = (a: ScreenRect, b: ScreenRect, pad = 12): boolean =>
  a.x - pad < b.x + b.w && a.x + a.w + pad > b.x && a.y - pad < b.y + b.h && a.y + a.h + pad > b.y;

/** Clamp any overlay rectangle strictly inside SAFE_ZONE. */
export const clampToSafeZone = (r: ScreenRect): ScreenRect => {
  const w = Math.min(r.w, SAFE_ZONE.width);
  const h = Math.min(r.h, SAFE_ZONE.height);
  const x = Math.max(SAFE_ZONE.left, Math.min(SAFE_ZONE.right - w, r.x));
  const y = Math.max(SAFE_ZONE.top, Math.min(SAFE_ZONE.bottom - h, r.y));
  return { x, y, w, h };
};

/**
 * Keep an overlay rectangle inside SAFE_ZONE and clear of visible actor head bounding boxes.
 * Tries candidate slots (preferred -> lifted -> opposite horizontal side -> lower safe band)
 * and picks the first collision-free slot, falling back to minimum-overlap clamped position.
 */
export const placeInSafeZone = (preferred: ScreenRect, headBoxes: ScreenRect[]): ScreenRect => {
  const base = clampToSafeZone(preferred);
  if (!headBoxes.length || !headBoxes.some((hb) => rectsIntersect(base, hb))) return base;

  const mirroredX = SAFE_ZONE.left + SAFE_ZONE.right - base.x - base.w;
  const candidates: ScreenRect[] = [
    // try shifting above overlapping heads
    clampToSafeZone({ ...base, y: SAFE_ZONE.top }),
    // try opposite horizontal side at same height
    clampToSafeZone({ ...base, x: mirroredX }),
    // try opposite horizontal side at top safe zone
    clampToSafeZone({ ...base, x: mirroredX, y: SAFE_ZONE.top }),
    // try lower safe band (still well above bottom 210px captions)
    clampToSafeZone({ ...base, y: SAFE_ZONE.bottom - base.h }),
    clampToSafeZone({ ...base, x: mirroredX, y: SAFE_ZONE.bottom - base.h }),
  ];

  for (const c of candidates) {
    if (!headBoxes.some((hb) => rectsIntersect(c, hb))) return c;
  }

  // fallback: choose candidate with smallest overlap area
  const overlapArea = (a: ScreenRect, b: ScreenRect) => {
    const ox = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
    const oy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    return ox * oy;
  };
  let best = base;
  let bestArea = headBoxes.reduce((sum, hb) => sum + overlapArea(base, hb), 0);
  for (const c of candidates) {
    const area = headBoxes.reduce((sum, hb) => sum + overlapArea(c, hb), 0);
    if (area < bestArea) {
      best = c;
      bestArea = area;
    }
  }
  return best;
};
