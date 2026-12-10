import { rift } from "../brand/tokens";
import type { ClashFlareSpec, SkidDustSpec, SmearSpec } from "./CombatFX";
import { compileTimeline, type HitStop, type MartialKey } from "./skeleton";

/**
 * True Hit-Stops (warped combat time -> raw time):
 * Freezes BOTH fighters simultaneously for 3–5 frames on every blade clash while sparks & shake fire!
 */
export const DUEL_HIT_STOPS: HitStop[] = [
  { at: 1.05, dur: 0.16 }, // Exchange 1: Bullet Clash dead-center!
  { at: 3.12, dur: 0.12 }, // Exchange 2: Overhead Spear Parry!
  { at: 4.65, dur: 0.12 }, // Exchange 2: Plunging Somersault Cleave Clash!
  { at: 7.25, dur: 0.08 }, // Exchange 3: Flurry Hit 1!
  { at: 7.68, dur: 0.08 }, // Exchange 3: Flurry Hit 2!
  { at: 8.15, dur: 0.14 }, // Exchange 3: Uppercut into Blade-Lock!
  { at: 12.66, dur: 0.18 }, // Exchange 4: Supersonic Cross-Arena Dash Finisher!
];

/** Helper to convert combat time `ct` to raw wall-clock time (after preceding hit-stops). */
export const toRawTime = (ct: number): number => {
  let acc = 0;
  for (const s of DUEL_HIT_STOPS) if (ct > s.at) acc += s.dur;
  return ct + acc;
};

/* ============================================================ FLINT (SWORD) — 42 DENSE MARTIAL KEYFRAMES */
const FLINT_DUEL_KEYS: MartialKey[] = [
  // 0.00s: Calm standoff on left
  { t: 0.0, x: 460, y: 840, facing: 1, pelvisY: -112, lowerSpine: 8, upperSpine: 6, headTilt: -6, thighF: 26, kneeF: 24, thighB: -24, kneeB: 16, armF: 44, elbowF: 54, armB: -22, elbowB: 30, weaponAng: -26, weaponGlow: 0.55, expr: "determined" },
  // 0.55s: Razor-low horizontal dash coil (Zen 00:00!)
  { t: 0.55, ease: "inOut", x: 445, y: 840, pelvisY: -66, lowerSpine: 58, upperSpine: 16, headTilt: -46, thighF: 54, kneeF: 78, thighB: -58, kneeB: 22, armF: -42, elbowF: 26, armB: 62, elbowB: 66, weaponAng: 84, weaponGlow: 0.85, expr: "fierce" },
  // 0.82s: Mid-dash horizontal bullet streak (afterimages blazing!)
  { t: 0.82, ease: "in", x: 690, y: 818, pelvisY: -72, lowerSpine: 68, upperSpine: 14, headTilt: -54, thighF: 62, kneeF: 88, thighB: -74, kneeB: 28, armF: -52, elbowF: 22, armB: 72, elbowB: 54, weaponAng: 88, afterimage: 1.0, scaleX: 1.12, scaleY: 0.9, expr: "fierce" },
  // 1.05s: BULLET CLASH DEAD CENTER! Clean 270px spacing so both silhouettes & crossed weapons frame the flare (Spear 00:02!)
  { t: 1.05, ease: "expo", x: 825, y: 840, pelvisY: -86, lowerSpine: 42, upperSpine: 12, headTilt: -34, thighF: 52, kneeF: 62, thighB: -52, kneeB: 18, armF: 94, elbowF: 20, armB: -36, elbowB: 48, weaponAng: -26, weaponGlow: 1.0, afterimage: 0.7, scaleX: 1.14, scaleY: 0.88, expr: "fierce" },
  // 1.32s: Knocked flying backward by clash shockwave!
  { t: 1.32, ease: "out", x: 640, y: 785, pelvisY: -94, bodyRot: -24, lowerSpine: -22, upperSpine: -12, headTilt: 18, thighF: 44, kneeF: 68, thighB: -22, kneeB: 46, armF: 86, elbowF: 44, armB: -48, elbowB: 32, weaponAng: 26, afterimage: 0.5, scaleX: 1, scaleY: 1, expr: "determined" },
  // 1.62s: Low ground brake skid (one hand planted on asphalt, kicking dust!)
  { t: 1.62, ease: "out", x: 525, y: 840, pelvisY: -62, bodyRot: 0, lowerSpine: 46, upperSpine: 18, headTilt: -42, thighF: 62, kneeF: 88, thighB: -54, kneeB: 48, armF: -28, elbowF: 36, armB: 44, elbowB: 16, weaponAng: 80, afterimage: 0, scaleX: 1.12, scaleY: 0.88, expr: "determined" },
  // 2.15s: Springs cleanly upright into ready guard
  { t: 2.15, ease: "out", x: 560, y: 840, pelvisY: -108, lowerSpine: 16, upperSpine: 8, headTilt: -14, thighF: 34, kneeF: 38, thighB: -32, kneeB: 20, armF: 58, elbowF: 58, armB: -18, elbowB: 38, weaponAng: -24, weaponGlow: 0.7, scaleX: 1, scaleY: 1, expr: "determined" },

  // === EXCHANGE 2: OVERHEAD PARRY -> SOMERSAULT VAULT -> PLUNGING CLEAVE -> KICKED BACK ===
  // 2.85s: Steps forward anticipating Lancer's plunging spear dive
  { t: 2.85, ease: "inOut", x: 690, y: 840, pelvisY: -94, lowerSpine: 24, upperSpine: 10, headTilt: -26, thighF: 44, kneeF: 52, thighB: -40, kneeB: 26, armF: 94, elbowF: 42, armB: 28, elbowB: 64, weaponAng: -44, expr: "fierce" },
  // 3.12s: OVERHEAD PARRY! Deep knee drop raising Rift Blade flat-angled overhead catching plunging spear!
  { t: 3.12, ease: "expo", x: 735, y: 840, pelvisY: -72, lowerSpine: 14, upperSpine: -8, headTilt: -14, thighF: 56, kneeF: 82, thighB: -52, kneeB: 62, armF: 138, elbowF: 36, armB: 112, elbowB: 44, weaponAng: 54, weaponGlow: 1.0, scaleX: 1.14, scaleY: 0.86, expr: "fierce" },
  // 3.52s: Springs up off the parry, anticipating Lancer's low sweep
  { t: 3.52, ease: "in", x: 755, y: 840, pelvisY: -76, lowerSpine: 38, upperSpine: 16, headTilt: -34, thighF: 46, kneeF: 78, thighB: -42, kneeB: 68, armF: -26, elbowF: 32, armB: 42, elbowB: 54, weaponAng: 78, scaleX: 1.12, scaleY: 0.86, expr: "determined" },
  // 3.92s: EXPLOSIVE AERIAL VAULT — leaps straight OVER the low crimson spear sweep!
  { t: 3.92, ease: "out", x: 890, y: 585, pelvisY: -96, bodyRot: 110, lowerSpine: 34, upperSpine: 24, headTilt: -12, thighF: 74, kneeF: 118, thighB: 48, kneeB: 112, armF: 118, elbowF: 42, armB: -28, elbowB: 54, weaponAng: -20, afterimage: 0.85, scaleX: 0.9, scaleY: 1.14, expr: "fierce" },
  // 4.32s: Apex 360° Somersault (Spear 00:03 circular smear!) winding up plunging cleave!
  { t: 4.32, ease: "linear", x: 1020, y: 550, pelvisY: -98, bodyRot: 285, lowerSpine: 28, upperSpine: 20, headTilt: -10, thighF: 68, kneeF: 112, thighB: 32, kneeB: 104, armF: 148, elbowF: 32, armB: 96, elbowB: 48, weaponAng: -32, afterimage: 1.0, scaleX: 1, scaleY: 1, expr: "fierce" },
  // 4.65s: PLUNGING DOWNWARD CLEAVE onto Lancer's blocking spear!
  { t: 4.65, ease: "expo", x: 1045, y: 745, pelvisY: -92, bodyRot: 360, lowerSpine: 48, upperSpine: 18, headTilt: -36, thighF: 46, kneeF: 64, thighB: -48, kneeB: 42, armF: 68, elbowF: 20, armB: -36, elbowB: 42, weaponAng: 56, weaponGlow: 1.0, afterimage: 0.65, scaleX: 1.12, scaleY: 0.9, expr: "fierce" },
  // 5.10s: Lands aggressively right in front of Lancer for close-quarters pressure
  { t: 5.10, ease: "out", x: 960, y: 840, pelvisY: -96, bodyRot: 360, lowerSpine: 28, upperSpine: 12, headTilt: -22, thighF: 44, kneeF: 52, thighB: -42, kneeB: 26, armF: 48, elbowF: 64, armB: -24, elbowB: 44, weaponAng: -28, afterimage: 0, scaleX: 1, scaleY: 1, expr: "determined" },
  // 5.55s: HIT BY LANCER'S FLYING SIDE-KICK! Doubles over mid-air launching backward!
  { t: 5.55, ease: "expo", x: 830, y: 755, pelvisY: -102, bodyRot: 325, lowerSpine: 42, upperSpine: 26, headTilt: 18, thighF: 36, kneeF: 78, thighB: -16, kneeB: 62, armF: 66, elbowF: 36, armB: -44, elbowB: 32, weaponAng: 18, afterimage: 0.6, scaleX: 0.88, scaleY: 1.14, expr: "shocked" },
  // 6.05s: Low acrobatic ground roll braking skid across the avenue!
  { t: 6.05, ease: "out", x: 540, y: 840, pelvisY: -56, bodyRot: 360, lowerSpine: 54, upperSpine: 20, headTilt: -44, thighF: 66, kneeF: 96, thighB: -58, kneeB: 64, armF: -34, elbowF: 24, armB: 42, elbowB: 12, weaponAng: 84, afterimage: 0, scaleX: 1.14, scaleY: 0.86, expr: "determined" },

  // === EXCHANGE 3: 3-HIT STICK-NODES BLADE FLURRY -> BLADE LOCK STARE-DOWN ===
  // 6.75s: Blistering dash right back into close quarters!
  { t: 6.75, ease: "in", x: 760, y: 826, pelvisY: -78, bodyRot: 360, lowerSpine: 56, upperSpine: 14, headTilt: -46, thighF: 58, kneeF: 82, thighB: -64, kneeB: 24, armF: 136, elbowF: 38, armB: -28, elbowB: 52, weaponAng: -44, afterimage: 0.95, expr: "fierce" },
  // 7.25s: FLURRY HIT 1 — razor downward diagonal slash!
  { t: 7.25, ease: "expo", x: 885, y: 840, pelvisY: -96, bodyRot: 360, lowerSpine: 38, upperSpine: 12, headTilt: -28, thighF: 48, kneeF: 56, thighB: -46, kneeB: 22, armF: 56, elbowF: 24, armB: -38, elbowB: 46, weaponAng: 52, weaponGlow: 1.0, afterimage: 0.5, scaleX: 1.08, scaleY: 0.93, expr: "fierce" },
  // 7.48s: Ducks low evading Lancer's horizontal counter-thrust
  { t: 7.48, ease: "inOut", x: 845, y: 840, pelvisY: -70, bodyRot: 360, lowerSpine: 46, upperSpine: 16, headTilt: -38, thighF: 58, kneeF: 84, thighB: -54, kneeB: 54, armF: 24, elbowF: 52, armB: -34, elbowB: 44, weaponAng: 44, afterimage: 0, scaleX: 1.06, scaleY: 0.94, expr: "determined" },
  // 7.68s: FLURRY HIT 2 — crisp low-to-high parry swatting the spear thrust aside!
  { t: 7.68, ease: "expo", x: 870, y: 840, pelvisY: -94, bodyRot: 360, lowerSpine: 18, upperSpine: 6, headTilt: -16, thighF: 44, kneeF: 48, thighB: -44, kneeB: 28, armF: 112, elbowF: 36, armB: -22, elbowB: 48, weaponAng: -16, weaponGlow: 1.0, afterimage: 0.6, expr: "fierce" },
  // 7.92s: Coils low winding up rising uppercut
  { t: 7.92, ease: "in", x: 860, y: 840, pelvisY: -78, bodyRot: 360, lowerSpine: 40, upperSpine: 14, headTilt: -34, thighF: 50, kneeF: 72, thighB: -52, kneeB: 38, armF: 18, elbowF: 34, armB: -42, elbowB: 42, weaponAng: 68, afterimage: 0.3, expr: "fierce" },
  // 8.15s: FLURRY HIT 3 -> BLADE LOCK! Clean 240px spacing with weapons crossed dead-center in an X (Zen 00:27!)
  { t: 8.15, ease: "expo", x: 838, y: 840, pelvisY: -94, bodyRot: 360, lowerSpine: 36, upperSpine: 10, headTilt: -26, thighF: 50, kneeF: 56, thighB: -52, kneeB: 16, armF: 88, elbowF: 22, armB: 68, elbowB: 40, weaponAng: -44, weaponGlow: 1.0, afterimage: 0.4, scaleX: 1.08, scaleY: 0.94, expr: "fierce" },
  // 9.85s: BLADE LOCK STRAIN! Pushing harder into the crossed weapons dead-center
  { t: 9.85, ease: "inOut", x: 852, y: 840, pelvisY: -86, bodyRot: 360, lowerSpine: 42, upperSpine: 12, headTilt: -32, thighF: 54, kneeF: 64, thighB: -56, kneeB: 14, armF: 94, elbowF: 18, armB: 74, elbowB: 36, weaponAng: -48, weaponGlow: 1.0, afterimage: 0, scaleX: 1, scaleY: 1, expr: "fierce" },
  // 10.25s: GUARD BREAK EXPLOSION! Blasts Lancer back and backflips cleanly to left edge!
  { t: 10.25, ease: "expo", x: 640, y: 745, pelvisY: -98, bodyRot: 270, lowerSpine: 22, upperSpine: 16, headTilt: -10, thighF: 54, kneeF: 94, thighB: 18, kneeB: 86, armF: 88, elbowF: 44, armB: -36, elbowB: 44, weaponAng: -24, afterimage: 0.85, expr: "determined" },
  { t: 10.85, ease: "out", x: 420, y: 840, pelvisY: -88, bodyRot: 0, lowerSpine: 26, upperSpine: 10, headTilt: -22, thighF: 44, kneeF: 62, thighB: -46, kneeB: 34, armF: 48, elbowF: 52, armB: -26, elbowB: 36, weaponAng: -18, afterimage: 0, expr: "determined" },

  // === EXCHANGE 4: ANIME CHARGE -> SUPERSONIC CROSS-ARENA FLASH-DASH FINISHER (Zen 00:25–00:28!) ===
  // 11.45s: Razor-low Iaido charging crouch — Rift Blade blazing pure Solar Gold behind his hip!
  { t: 11.45, ease: "inOut", x: 405, y: 840, pelvisY: -62, bodyRot: 0, lowerSpine: 64, upperSpine: 18, headTilt: -54, thighF: 58, kneeF: 88, thighB: -64, kneeB: 20, armF: -48, elbowF: 20, armB: 68, elbowB: 64, weaponAng: 88, weaponGlow: 1.0, expr: "fierce" },
  { t: 12.32, ease: "linear", x: 400, y: 840, pelvisY: -58, bodyRot: 0, lowerSpine: 68, upperSpine: 18, headTilt: -58, thighF: 60, kneeF: 92, thighB: -66, kneeB: 18, armF: -52, elbowF: 18, armB: 72, elbowB: 64, weaponAng: 92, weaponGlow: 1.0, expr: "fierce" },
  // 12.66s: DEAD-CENTER SUPERSONIC CROSS-SLASH (2-frame inverted impact frame!)
  { t: 12.66, ease: "expo", x: 960, y: 816, pelvisY: -76, bodyRot: 0, lowerSpine: 58, upperSpine: 14, headTilt: -46, thighF: 62, kneeF: 72, thighB: -74, kneeB: 18, armF: 96, elbowF: 18, armB: -48, elbowB: 36, weaponAng: 44, weaponGlow: 1.0, afterimage: 1.0, scaleX: 1.24, scaleY: 0.84, expr: "fierce" },
  // 12.92s: Emerges across the arena on the far right, skidding low with follow-through blade trailing!
  { t: 12.92, ease: "out", x: 1445, y: 840, pelvisY: -72, bodyRot: 0, lowerSpine: 46, upperSpine: 14, headTilt: -34, thighF: 56, kneeF: 78, thighB: -60, kneeB: 32, armF: 78, elbowF: 26, armB: -44, elbowB: 38, weaponAng: 64, weaponGlow: 0.95, afterimage: 0.7, scaleX: 1.08, scaleY: 0.92, expr: "determined" },
  // 13.75s: Turns cleanly to face defeated Lancer (facing = -1), holding low cool stance
  { t: 13.75, ease: "inOut", x: 1440, y: 840, facing: -1, pelvisY: -102, lowerSpine: 16, upperSpine: 6, headTilt: -12, thighF: 36, kneeF: 40, thighB: -36, kneeB: 22, armF: 36, elbowF: 44, armB: -24, elbowB: 30, weaponAng: 52, weaponGlow: 0.75, afterimage: 0, scaleX: 1, scaleY: 1, expr: "smug" },
  // 14.65s: Cool victory blade-to-shoulder rest!
  { t: 14.65, ease: "inOut", x: 1440, y: 840, facing: -1, pelvisY: -114, lowerSpine: -4, upperSpine: 2, headTilt: 4, thighF: 24, kneeF: 18, thighB: -26, kneeB: 16, armF: 108, elbowF: 76, armB: -20, elbowB: 26, weaponAng: -62, weaponGlow: 0.65, afterimage: 0, expr: "smug" },
  { t: 16.0, ease: "linear", x: 1440, y: 840, facing: -1, pelvisY: -114, lowerSpine: -4, upperSpine: 2, headTilt: 4, thighF: 24, kneeF: 18, thighB: -26, kneeB: 16, armF: 108, elbowF: 76, armB: -20, elbowB: 26, weaponAng: -62, weaponGlow: 0.65, expr: "smug" },
];

/* ============================================================ RIFT LANCER (SPEAR) — 38 SYNCED MARTIAL KEYFRAMES */
const LANCER_DUEL_KEYS: MartialKey[] = [
  // 0.00s: Standoff on right, spear resting across shoulder (Spear 00:00!)
  { t: 0.0, x: 1460, y: 840, facing: -1, pelvisY: -114, lowerSpine: 6, upperSpine: 4, headTilt: -4, thighF: 24, kneeF: 20, thighB: -26, kneeB: 16, armF: 98, elbowF: 72, armB: -18, elbowB: 24, weaponAng: -72, weaponSlide: 0, weaponGlow: 0.6, expr: "calm" },
  // 0.55s: Low spear-charge crouch
  { t: 0.55, ease: "inOut", x: 1475, y: 840, pelvisY: -66, lowerSpine: 56, upperSpine: 14, headTilt: -44, thighF: 52, kneeF: 76, thighB: -56, kneeB: 22, armF: 24, elbowF: 44, armB: 82, elbowB: 42, weaponAng: 26, weaponSlide: -0.25, weaponGlow: 0.9, expr: "fierce" },
  // 0.82s: Supersonic forward spear lunge!
  { t: 0.82, ease: "in", x: 1230, y: 820, pelvisY: -72, lowerSpine: 66, upperSpine: 14, headTilt: -52, thighF: 60, kneeF: 84, thighB: -72, kneeB: 24, armF: 68, elbowF: 26, armB: -28, elbowB: 44, weaponAng: 6, weaponSlide: -0.35, afterimage: 1.0, scaleX: 1.12, scaleY: 0.9, expr: "fierce" },
  // 1.05s: BULLET CLASH DEAD CENTER! Spear locks dead-center at x=965 across from Flint (Spear 00:02!)
  { t: 1.05, ease: "expo", x: 1105, y: 840, pelvisY: -86, lowerSpine: 44, upperSpine: 12, headTilt: -34, thighF: 54, kneeF: 64, thighB: -56, kneeB: 16, armF: 84, elbowF: 18, armB: 46, elbowB: 48, weaponAng: 8, weaponSlide: -0.2, weaponGlow: 1.0, afterimage: 0.7, scaleX: 1.14, scaleY: 0.88, expr: "fierce" },
  // 1.32s: Knocked flying backward!
  { t: 1.32, ease: "out", x: 1280, y: 785, pelvisY: -94, bodyRot: 22, lowerSpine: -20, upperSpine: -12, headTilt: 16, thighF: 42, kneeF: 66, thighB: -24, kneeB: 44, armF: 68, elbowF: 44, armB: -36, elbowB: 38, weaponAng: -24, afterimage: 0.5, scaleX: 1, scaleY: 1, expr: "determined" },
  // 1.62s: Ground skid brake!
  { t: 1.62, ease: "out", x: 1390, y: 840, pelvisY: -66, bodyRot: 0, lowerSpine: 44, upperSpine: 16, headTilt: -38, thighF: 58, kneeF: 84, thighB: -52, kneeB: 44, armF: 36, elbowF: 42, armB: -28, elbowB: 32, weaponAng: 38, afterimage: 0, scaleX: 1.1, scaleY: 0.9, expr: "determined" },
  // 2.15s: Springs up and charges straight into a high aerial spear dive (Spear 00:01!)
  { t: 2.15, ease: "out", x: 1330, y: 840, pelvisY: -108, lowerSpine: 18, upperSpine: 8, headTilt: -14, thighF: 34, kneeF: 38, thighB: -32, kneeB: 20, armF: 54, elbowF: 56, armB: -16, elbowB: 36, weaponAng: -28, scaleX: 1, scaleY: 1, expr: "determined" },

  // === EXCHANGE 2: AERIAL SPEAR DIVE -> LOW SWEEP -> DEFENDS VAULT -> FLYING SIDE-KICK! ===
  // 2.68s: High leap overhead aiming spear straight down at Flint!
  { t: 2.68, ease: "out", x: 1030, y: 600, pelvisY: -102, lowerSpine: 36, upperSpine: 16, headTilt: -26, thighF: 62, kneeF: 94, thighB: -46, kneeB: 54, armF: 132, elbowF: 34, armB: 84, elbowB: 54, weaponAng: 102, weaponSlide: -0.2, afterimage: 0.85, expr: "fierce" },
  // 3.12s: PLUNGING SPEAR STRIKE blocked by Flint's overhead Rift Blade!
  { t: 3.12, ease: "expo", x: 890, y: 740, pelvisY: -94, lowerSpine: 48, upperSpine: 14, headTilt: -32, thighF: 44, kneeF: 62, thighB: -52, kneeB: 36, armF: 64, elbowF: 18, armB: 28, elbowB: 48, weaponAng: 44, weaponGlow: 1.0, afterimage: 0.5, scaleX: 1.1, scaleY: 0.9, expr: "fierce" },
  // 3.55s: Lands cleanly right beside Flint and coils low for a brutal ground sweep!
  { t: 3.55, ease: "out", x: 1030, y: 840, pelvisY: -76, lowerSpine: 42, upperSpine: 16, headTilt: -34, thighF: 54, kneeF: 78, thighB: -50, kneeB: 46, armF: -28, elbowF: 30, armB: 42, elbowB: 54, weaponAng: 92, afterimage: 0, scaleX: 1, scaleY: 1, expr: "fierce" },
  // 3.92s: RAZOR-LOW HORIZONTAL SPEAR SWEEP (Flint vaults right over the glowing spear shaft!)
  { t: 3.92, ease: "expo", x: 960, y: 840, pelvisY: -64, lowerSpine: 58, upperSpine: 18, headTilt: -44, thighF: 64, kneeF: 88, thighB: -64, kneeB: 26, armF: 78, elbowF: 20, armB: -36, elbowB: 42, weaponAng: 20, weaponSlide: -0.4, weaponGlow: 1.0, afterimage: 0.7, expr: "fierce" },
  // 4.65s: Whirls to block Flint's plunging somersault cleave with raised spear shaft!
  { t: 4.65, ease: "expo", x: 1110, y: 840, pelvisY: -74, lowerSpine: 16, upperSpine: -10, headTilt: -14, thighF: 54, kneeF: 82, thighB: -50, kneeB: 58, armF: 136, elbowF: 36, armB: 104, elbowB: 48, weaponAng: 58, weaponSlide: 0, weaponGlow: 0.95, scaleX: 1.14, scaleY: 0.86, expr: "fierce" },
  // 5.15s: Springs forward out of the block — pivots into a devastating FLYING SIDE-KICK (Zen 00:05!)
  { t: 5.15, ease: "in", x: 1095, y: 840, pelvisY: -86, lowerSpine: -12, upperSpine: -8, headTilt: 12, thighF: 44, kneeF: 78, thighB: -32, kneeB: 54, armF: -18, elbowF: 44, armB: 48, elbowB: 58, weaponAng: -64, scaleX: 1, scaleY: 1, expr: "fierce" },
  // 5.52s: DEVASTATING HIGH SIDE-KICK straight into Flint's chest!
  { t: 5.52, ease: "expo", x: 970, y: 785, pelvisY: -104, lowerSpine: -36, upperSpine: -12, headTilt: 28, thighF: 106, kneeF: 4, thighB: -34, kneeB: 56, armF: -48, elbowF: 28, armB: 54, elbowB: 48, weaponAng: -82, afterimage: 1.0, scaleX: 1.14, scaleY: 0.9, expr: "fierce" },
  // 6.15s: Lands coolly twirling spear back to guard
  { t: 6.15, ease: "out", x: 1090, y: 840, pelvisY: -108, lowerSpine: 14, upperSpine: 6, headTilt: -10, thighF: 32, kneeF: 36, thighB: -32, kneeB: 20, armF: 58, elbowF: 56, armB: -18, elbowB: 36, weaponAng: -24, afterimage: 0, scaleX: 1, scaleY: 1, expr: "determined" },

  // === EXCHANGE 3: RAPID 3-BEAT FLURRY -> BLADE LOCK STARE-DOWN ===
  // 7.25s: Blocks Flint's Flurry Hit 1!
  { t: 7.25, ease: "expo", x: 1055, y: 840, pelvisY: -86, lowerSpine: 24, upperSpine: 6, headTilt: -18, thighF: 46, kneeF: 64, thighB: -44, kneeB: 34, armF: 118, elbowF: 36, armB: 82, elbowB: 48, weaponAng: 44, weaponGlow: 0.95, expr: "fierce" },
  // 7.68s: Rapid counter-spear thrust (Flint parries it!)
  { t: 7.68, ease: "expo", x: 1020, y: 840, pelvisY: -84, lowerSpine: 46, upperSpine: 12, headTilt: -36, thighF: 54, kneeF: 66, thighB: -56, kneeB: 18, armF: 88, elbowF: 14, armB: -24, elbowB: 46, weaponAng: 4, weaponSlide: -0.35, weaponGlow: 1.0, afterimage: 0.7, expr: "fierce" },
  // 8.15s: Catches Flint's rising uppercut — DEAD-CENTER X BLADE LOCK (Zen 00:27!)
  { t: 8.15, ease: "expo", x: 1086, y: 840, pelvisY: -94, lowerSpine: 36, upperSpine: 10, headTilt: -26, thighF: 50, kneeF: 56, thighB: -52, kneeB: 16, armF: 88, elbowF: 22, armB: 66, elbowB: 40, weaponAng: -40, weaponSlide: 0, weaponGlow: 1.0, afterimage: 0.3, scaleX: 1.08, scaleY: 0.94, expr: "fierce" },
  // 9.85s: Straining hard in the Blade-Lock!
  { t: 9.85, ease: "inOut", x: 1072, y: 840, pelvisY: -86, lowerSpine: 42, upperSpine: 12, headTilt: -32, thighF: 54, kneeF: 64, thighB: -56, kneeB: 14, armF: 94, elbowF: 18, armB: 72, elbowB: 36, weaponAng: -44, weaponGlow: 1.0, afterimage: 0, scaleX: 1, scaleY: 1, expr: "fierce" },
  // 10.25s: Blasted backward by Flint's guard-break surge!
  { t: 10.25, ease: "expo", x: 1310, y: 760, pelvisY: -98, bodyRot: 28, lowerSpine: -22, upperSpine: -12, headTilt: 16, thighF: 44, kneeF: 72, thighB: -18, kneeB: 54, armF: 84, elbowF: 42, armB: -36, elbowB: 44, weaponAng: -24, afterimage: 0.85, expr: "shocked" },
  { t: 10.85, ease: "out", x: 1500, y: 840, pelvisY: -86, bodyRot: 0, lowerSpine: 26, upperSpine: 10, headTilt: -20, thighF: 44, kneeF: 60, thighB: -46, kneeB: 32, armF: 52, elbowF: 48, armB: -22, elbowB: 36, weaponAng: -24, afterimage: 0, expr: "determined" },

  // === EXCHANGE 4: SPEAR SPIN CHARGE -> CROSS-ARENA DASH -> DEFEATED KNEE DROP! ===
  // 11.45s: Coils low spinning Arcane Spear into blazing crimson charge (Spear 00:15!)
  { t: 11.45, ease: "inOut", x: 1510, y: 840, pelvisY: -66, lowerSpine: 60, upperSpine: 16, headTilt: -48, thighF: 56, kneeF: 84, thighB: -60, kneeB: 20, armF: 46, elbowF: 36, armB: -24, elbowB: 46, weaponAng: -16, weaponSlide: -0.3, weaponGlow: 1.0, expr: "fierce" },
  { t: 12.32, ease: "linear", x: 1515, y: 840, pelvisY: -60, lowerSpine: 66, upperSpine: 18, headTilt: -54, thighF: 58, kneeF: 88, thighB: -64, kneeB: 18, armF: 66, elbowF: 20, armB: -32, elbowB: 42, weaponAng: 6, weaponSlide: -0.4, weaponGlow: 1.0, expr: "fierce" },
  // 12.66s: SUPERSONIC CROSS-ARENA COLLISION!
  { t: 12.66, ease: "expo", x: 960, y: 816, pelvisY: -76, lowerSpine: 58, upperSpine: 14, headTilt: -46, thighF: 62, kneeF: 72, thighB: -74, kneeB: 18, armF: 88, elbowF: 16, armB: -44, elbowB: 36, weaponAng: 12, weaponGlow: 1.0, afterimage: 1.0, scaleX: 1.24, scaleY: 0.84, expr: "fierce" },
  // 12.92s: Emerges on far left, stunned upright for half a beat...
  { t: 12.92, ease: "out", x: 500, y: 840, pelvisY: -98, lowerSpine: 14, upperSpine: 8, headTilt: 4, thighF: 36, kneeF: 44, thighB: -36, kneeB: 26, armF: 24, elbowF: 44, armB: -16, elbowB: 32, weaponAng: 44, weaponGlow: 0.4, afterimage: 0.5, scaleX: 1, scaleY: 1, expr: "shocked" },
  // 13.75s: Collapses dramatically onto one knee defeated, head bowed, spear planted in the asphalt!
  { t: 13.75, ease: "in", x: 492, y: 840, pelvisY: -64, lowerSpine: 46, upperSpine: 24, headTilt: 26, thighF: 62, kneeF: 94, thighB: -46, kneeB: 84, armF: 32, elbowF: 22, armB: 16, elbowB: 28, weaponAng: 72, weaponSlide: 0.35, weaponGlow: 0.15, afterimage: 0, expr: "shocked" },
  { t: 16.0, ease: "linear", x: 492, y: 840, pelvisY: -62, lowerSpine: 48, upperSpine: 26, headTilt: 28, thighF: 62, kneeF: 94, thighB: -46, kneeB: 84, armF: 32, elbowF: 22, armB: 16, elbowB: 28, weaponAng: 72, weaponSlide: 0.35, weaponGlow: 0.1, expr: "shocked" },
];

export const FLINT_TIMELINE = compileTimeline(FLINT_DUEL_KEYS);
export const LANCER_TIMELINE = compileTimeline(LANCER_DUEL_KEYS);

/* ============================================================ STICK-NODES SOLID SMEAR FANS */
export const DUEL_SMEARS: SmearSpec[] = [
  // Exchange 1: Flint's upward-diagonal Rift Blade slash on Bullet Clash!
  { at: 0.96, dur: 0.16, cx: 885, cy: 710, radius: 225, startDeg: 135, endDeg: -35, color: rift.solarGold, innerRatio: 0.44 },
  // Exchange 2: Lancer's plunging downward crimson spear smear
  { at: 2.98, dur: 0.16, cx: 865, cy: 645, radius: 240, startDeg: -125, endDeg: 35, color: rift.crimsonEye, innerRatio: 0.56 },
  // Exchange 2: Lancer's razor-low horizontal crimson spear sweep
  { at: 3.82, dur: 0.17, cx: 940, cy: 760, radius: 265, startDeg: 20, endDeg: -168, color: rift.crimsonEye, innerRatio: 0.52 },
  // Exchange 2: FLINT'S 240° CIRCULAR SOMERSAULT VAULT SMEAR (direct tribute to Spear 00:03!)
  { at: 3.88, dur: 0.42, cx: 970, cy: 560, radius: 200, startDeg: 165, endDeg: -75, color: rift.solarGoldLight, core: rift.pureWhite, innerRatio: 0.68 },
  // Exchange 2: Flint's plunging downward cleave onto Lancer's spear!
  { at: 4.52, dur: 0.18, cx: 1050, cy: 680, radius: 235, startDeg: -120, endDeg: 45, color: rift.solarGold, innerRatio: 0.42 },
  // Exchange 3: Flurry Hit 1 (Flint downward gold)
  { at: 7.16, dur: 0.14, cx: 920, cy: 710, radius: 215, startDeg: -115, endDeg: 48, color: rift.solarGold, innerRatio: 0.42 },
  // Exchange 3: Flurry Hit 2 (Flint rising violet-gold parry!)
  { at: 7.60, dur: 0.14, cx: 910, cy: 715, radius: 210, startDeg: 65, endDeg: -95, color: rift.arcaneVioletLight, innerRatio: 0.46 },
  // Exchange 3: Flurry Hit 3 (Flint blazing uppercut into Blade-Lock!)
  { at: 8.05, dur: 0.16, cx: 935, cy: 710, radius: 230, startDeg: 95, endDeg: -55, color: rift.solarGold, innerRatio: 0.4 },
  // Exchange 4: Lancer's spinning spear charge halo (direct tribute to Spear 00:15!)
  { at: 11.65, dur: 0.36, cx: 1490, cy: 735, radius: 195, startDeg: 0, endDeg: 310, color: rift.crimsonEye, core: rift.arcaneVioletGlow, innerRatio: 0.66 },
  // Exchange 4: Flint's colossal diagonal cross-arena finishing crescent!
  { at: 12.56, dur: 0.22, cx: 960, cy: 710, radius: 340, startDeg: 155, endDeg: -28, color: rift.solarGoldLight, core: rift.pureWhite, innerRatio: 0.36 },
];

/* ============================================================ WEAPON CLASH FLARES (RAW WALL-CLOCK TIME!) */
export const DUEL_FLARES: ClashFlareSpec[] = [
  { at: toRawTime(1.05), x: 965, y: 705, scale: 1.35, color: rift.solarGoldLight, secondary: rift.crimsonEye, shockwave: true, seed: 1 },
  { at: toRawTime(3.12), x: 805, y: 655, scale: 1.05, color: rift.solarGoldLight, secondary: rift.arcaneVioletLight, shockwave: false, seed: 2 },
  { at: toRawTime(4.65), x: 1090, y: 710, scale: 1.15, color: rift.solarGoldLight, secondary: rift.crimsonEye, shockwave: true, seed: 3 },
  { at: toRawTime(5.52), x: 890, y: 715, scale: 0.95, color: rift.crimsonEye, secondary: rift.arcaneVioletLight, shockwave: false, seed: 4 },
  { at: toRawTime(7.25), x: 970, y: 710, scale: 0.95, color: rift.solarGoldLight, secondary: rift.arcaneVioletLight, shockwave: false, seed: 5 },
  { at: toRawTime(7.68), x: 950, y: 715, scale: 0.95, color: rift.arcaneVioletLight, secondary: rift.crimsonEye, shockwave: false, seed: 6 },
  { at: toRawTime(8.15), x: 965, y: 695, scale: 1.25, color: rift.solarGoldLight, secondary: rift.crimsonEye, shockwave: true, seed: 7 },
  // Periodic sparks popping during the Blade-Lock struggle!
  { at: toRawTime(8.85), x: 965, y: 690, scale: 0.65, color: rift.solarGoldLight, secondary: rift.pureWhite, shockwave: false, seed: 8 },
  { at: toRawTime(9.45), x: 965, y: 695, scale: 0.72, color: rift.crimsonEye, secondary: rift.solarGoldLight, shockwave: false, seed: 9 },
  { at: toRawTime(10.12), x: 965, y: 700, scale: 1.35, color: rift.solarGoldLight, secondary: rift.arcaneVioletLight, shockwave: true, seed: 10 },
  // Colossal cross-arena dash clash + delayed defeated burst on Lancer!
  { at: toRawTime(12.66), x: 960, y: 705, scale: 1.6, color: rift.solarGoldLight, secondary: rift.arcaneVioletLight, shockwave: true, seed: 11 },
  { at: toRawTime(13.68), x: 495, y: 720, scale: 1.1, color: rift.crimsonEye, secondary: rift.solarGoldLight, shockwave: false, seed: 12 },
];

export const DUEL_DUST: SkidDustSpec[] = [
  { at: toRawTime(0.68), x: 455, y: 842, dir: -1, size: 1.1, seed: 1 },
  { at: toRawTime(0.68), x: 1465, y: 842, dir: 1, size: 1.1, seed: 2 },
  { at: toRawTime(1.58), x: 545, y: 842, dir: 1, size: 1.0, seed: 3 },
  { at: toRawTime(1.58), x: 1370, y: 842, dir: -1, size: 1.0, seed: 4 },
  { at: toRawTime(3.12), x: 735, y: 842, dir: 0, size: 1.1, seed: 5 },
  { at: toRawTime(3.65), x: 755, y: 842, dir: -1, size: 0.9, seed: 6 },
  { at: toRawTime(6.02), x: 560, y: 842, dir: 1, size: 1.15, seed: 7 },
  { at: toRawTime(6.65), x: 550, y: 842, dir: -1, size: 1.0, seed: 8 },
  { at: toRawTime(10.82), x: 430, y: 842, dir: 1, size: 1.05, seed: 9 },
  { at: toRawTime(10.82), x: 1490, y: 842, dir: -1, size: 1.05, seed: 10 },
  { at: toRawTime(12.42), x: 410, y: 842, dir: -1, size: 1.35, seed: 11 },
  { at: toRawTime(12.42), x: 1510, y: 842, dir: 1, size: 1.35, seed: 12 },
  { at: toRawTime(12.90), x: 1430, y: 842, dir: -1, size: 1.25, seed: 13 },
];
