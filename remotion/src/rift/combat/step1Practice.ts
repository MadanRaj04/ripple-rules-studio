import { compileSpline, type SplineKey } from "./spline";

/**
 * Step 1 — Fast, Crisp 24 fps Simple-Stickman Sword vs. Spear Practice (78 frames = 3.25s).
 *
 * Engineered for authentic Stick Nodes martial speed + zero flaws:
 *   - 0.54s (f13): CLASH #1 — Spear leaping thrust stops cleanly on Sword's mid-blade in open air!
 *   - 0.92s (f22): CLASH #2 — Fast overhead counter-slash stops cleanly on Spear's vertical shaft!
 *   - 1.24s–1.66s (f29–f40): Fast high front-flip vault with sword streamlined PARALLEL along his back,
 *                            staying facing +1 all the way through landing!
 *   - 1.66s–1.84s (f40–f44): Smooth 4-frame grounded pivot on the floor (ZERO 1-frame mid-air snap,
 *                            ZERO spear touching legs!).
 *   - 2.06s–2.38s (f49–f57): CLASH #3 — Textbook X Blade-Lock with live steel strain!
 *   - 2.58s–3.25s (f62–f78): Explosive push-off & balanced combat guard settle.
 */

const GROUND_Y = 780;
const F = (frame: number) => frame / 24;

/* ============================================================ SWORD FIGHTER (LEFT -> RIGHT, WHITE) */
const SWORD_KEYS: SplineKey[] = [
  // f0: Ready stance, already coiling
  { t: F(0), x: 645, y: GROUND_Y, facing: 1, pelvisY: -112, bodyRot: 0, lowerSpine: 10, upperSpine: 6, headTilt: -8, thighF: 24, kneeF: 22, thighB: -24, kneeB: 16, armF: 38, elbowF: 44, armB: -20, elbowB: 26, weaponWorldLocalDeg: 126, weaponSlide: 0 },
  // f5: Drops weight fast reading Spear's leap
  { t: F(5), x: 675, y: GROUND_Y, facing: 1, pelvisY: -100, lowerSpine: 22, upperSpine: 8, headTilt: -18, thighF: 38, kneeF: 44, thighB: -36, kneeB: 26, armF: 52, elbowF: 46, armB: -28, elbowB: 36, weaponWorldLocalDeg: 92 },
  // f10: Snaps front foot down raising blade into high diagonal parry
  { t: F(10), x: 705, y: GROUND_Y, facing: 1, pelvisY: -96, lowerSpine: 26, upperSpine: 10, headTilt: -22, thighF: 42, kneeF: 50, thighB: -40, kneeB: 24, armF: 56, elbowF: 34, armB: -32, elbowB: 42, weaponWorldLocalDeg: 52 },
  // f13: CLASH #1 (sharp!) — Sword mid-blade catches Spearhead cleanly in open air!
  { t: F(13), sharp: true, x: 720, y: GROUND_Y, facing: 1, pelvisY: -95, lowerSpine: 24, upperSpine: 8, headTilt: -20, thighF: 44, kneeF: 52, thighB: -42, kneeB: 24, armF: 44, elbowF: 24, armB: -34, elbowB: 44, weaponWorldLocalDeg: 26 },
  // f16: Snappy deflection -> whips blade straight back over shoulder (zero pause!)
  { t: F(16), x: 750, y: GROUND_Y, facing: 1, pelvisY: -104, lowerSpine: 10, upperSpine: -6, headTilt: 0, thighF: 34, kneeF: 36, thighB: -34, kneeB: 22, armF: 118, elbowF: 44, armB: -18, elbowB: 36, weaponWorldLocalDeg: -48 },
  // f19: Coiled peak of overhead counter-slash stepping forward
  { t: F(19), x: 768, y: GROUND_Y, facing: 1, pelvisY: -100, lowerSpine: 24, upperSpine: 8, headTilt: -18, thighF: 40, kneeF: 42, thighB: -38, kneeB: 22, armF: 126, elbowF: 40, armB: -28, elbowB: 44, weaponWorldLocalDeg: -58 },
  // f22: CLASH #2 (sharp!) — Lightning counter-slash slams dead on Spear's vertical shaft!
  { t: F(22), sharp: true, x: 780, y: GROUND_Y, facing: 1, pelvisY: -98, lowerSpine: 30, upperSpine: 10, headTilt: -24, thighF: 44, kneeF: 44, thighB: -44, kneeB: 18, armF: 74, elbowF: 18, armB: -40, elbowB: 38, weaponWorldLocalDeg: 62 },
  // f25: Rebounds BACK off the spear block into tight spring crouch (pulls blade horizontal-back ABOVE floor!)
  { t: F(25), x: 735, y: GROUND_Y, facing: 1, pelvisY: -88, lowerSpine: 34, upperSpine: 12, headTilt: -28, thighF: 48, kneeF: 64, thighB: -46, kneeB: 44, armF: -18, elbowF: 28, armB: -34, elbowB: 46, weaponWorldLocalDeg: -96 },
  // f29: LAUNCH! Springs HIGH up-forward BEFORE Spear's low sweep arrives — sword streamlined PARALLEL along his back!
  { t: F(29), x: 860, y: 515, facing: 1, pelvisY: -96, bodyRot: 82, lowerSpine: 32, upperSpine: 20, headTilt: -10, thighF: 72, kneeF: 112, thighB: 44, kneeB: 106, armF: -26, elbowF: 18, armB: -24, elbowB: 62, weaponWorldLocalDeg: -132 },
  // f34: APEX — upside down cleanly overhead, sword 100% PARALLEL with his spine!
  { t: F(34), x: 1015, y: 460, facing: 1, pelvisY: -96, bodyRot: 196, lowerSpine: 34, upperSpine: 20, headTilt: -12, thighF: 76, kneeF: 116, thighB: 52, kneeB: 112, armF: -28, elbowF: 18, armB: -22, elbowB: 64, weaponWorldLocalDeg: -126 },
  // f37: Unfolding descent — STILL facing +1 all the way down (NO mid-air flip!)
  { t: F(37), x: 1145, y: 585, facing: 1, pelvisY: -102, bodyRot: 322, lowerSpine: 18, upperSpine: 10, headTilt: -10, thighF: 38, kneeF: 46, thighB: -26, kneeB: 42, armF: -10, elbowF: 26, armB: -26, elbowB: 36, weaponWorldLocalDeg: -155 },
  // f40: GROUNDED LANDING (sharp!) — lands cleanly on floor STILL facing +1, sword stays cleanly above floor!
  { t: F(40), sharp: true, x: 1195, y: GROUND_Y, facing: 1, pelvisY: -92, bodyRot: 360, lowerSpine: 26, upperSpine: 8, headTilt: -18, thighF: 44, kneeF: 54, thighB: -40, kneeB: 36, armF: 26, elbowF: 38, armB: -22, elbowB: 38, weaponWorldLocalDeg: -262 },
  // f44: SMOOTH 4-FRAME GROUNDED PIVOT — spins cleanly through 3/4 profile on the floor to face left (-1)!
  { t: F(44), x: 1175, y: GROUND_Y, facing: -1, pelvisY: -102, bodyRot: 360, lowerSpine: 20, upperSpine: 6, headTilt: -14, thighF: 36, kneeF: 38, thighB: -36, kneeB: 22, armF: 64, elbowF: 34, armB: 42, elbowB: 46, weaponWorldLocalDeg: -336 },
  // f49: CLASH #3 (sharp!) — CLEAN X BLADE-LOCK dead-center!
  { t: F(49), sharp: true, x: 1140, y: GROUND_Y, facing: -1, pelvisY: -98, bodyRot: 360, lowerSpine: 26, upperSpine: 8, headTilt: -20, thighF: 44, kneeF: 46, thighB: -44, kneeB: 20, armF: 76, elbowF: 20, armB: 54, elbowB: 38, weaponWorldLocalDeg: -322 },
  // f57: Straining forward in the X Blade-Lock (8 frames of live steel tension!)
  { t: F(57), sharp: true, x: 1136, y: GROUND_Y, facing: -1, pelvisY: -93, bodyRot: 360, lowerSpine: 28, upperSpine: 10, headTilt: -22, thighF: 46, kneeF: 50, thighB: -46, kneeB: 18, armF: 76, elbowF: 18, armB: 54, elbowB: 36, weaponWorldLocalDeg: -321 },
  // f62: Explosive mutual push-off!
  { t: F(62), x: 1225, y: GROUND_Y, facing: -1, pelvisY: -102, bodyRot: 360, lowerSpine: -6, upperSpine: -4, headTilt: 4, thighF: 36, kneeF: 42, thighB: -42, kneeB: 26, armF: 68, elbowF: 44, armB: -28, elbowB: 34, weaponWorldLocalDeg: -292 },
  // f71: Crisp combat guard settle
  { t: F(71), x: 1275, y: GROUND_Y, facing: -1, pelvisY: -112, bodyRot: 360, lowerSpine: 12, upperSpine: 6, headTilt: -10, thighF: 28, kneeF: 24, thighB: -28, kneeB: 18, armF: 46, elbowF: 48, armB: -22, elbowB: 30, weaponWorldLocalDeg: -246 },
  // f78: Subtle ready breath hold
  { t: F(78), x: 1278, y: GROUND_Y, facing: -1, pelvisY: -113, bodyRot: 360, lowerSpine: 11, upperSpine: 6, headTilt: -9, thighF: 27, kneeF: 23, thighB: -27, kneeB: 18, armF: 45, elbowF: 48, armB: -22, elbowB: 30, weaponWorldLocalDeg: -244 },
];

/* ============================================================ SPEAR FIGHTER (RIGHT -> LEFT, CORAL-WHITE) */
const SPEAR_KEYS: SplineKey[] = [
  // f0: Ready stance on right, spear across shoulder
  { t: F(0), x: 1350, y: GROUND_Y, facing: -1, pelvisY: -114, bodyRot: 0, lowerSpine: 8, upperSpine: 4, headTilt: -6, thighF: 24, kneeF: 20, thighB: -24, kneeB: 16, armF: 78, elbowF: 68, armB: -16, elbowB: 28, weaponWorldLocalDeg: -58, weaponSlide: 0 },
  // f4: Fast explosive launch crouch
  { t: F(4), x: 1320, y: GROUND_Y, facing: -1, pelvisY: -92, lowerSpine: 34, upperSpine: 12, headTilt: -26, thighF: 46, kneeF: 58, thighB: -44, kneeB: 30, armF: 96, elbowF: 52, armB: -24, elbowB: 36, weaponWorldLocalDeg: -68, weaponSlide: -15 },
  // f9: Fast airborne mid-leap driving spear down toward Sword Fighter
  { t: F(9), x: 1235, y: 655, facing: -1, pelvisY: -104, lowerSpine: 32, upperSpine: 10, headTilt: -22, thighF: 58, kneeF: 88, thighB: -46, kneeB: 48, armF: 102, elbowF: 36, armB: -30, elbowB: 44, weaponWorldLocalDeg: 96, weaponSlide: -30 },
  // f13: CLASH #1 (sharp!) — Spearhead tip stops cleanly ON Sword's mid-blade in open air!
  { t: F(13), sharp: true, x: 1185, y: GROUND_Y, facing: -1, pelvisY: -95, lowerSpine: 36, upperSpine: 10, headTilt: -28, thighF: 46, kneeF: 52, thighB: -46, kneeB: 20, armF: 86, elbowF: 22, armB: 26, elbowB: 46, weaponWorldLocalDeg: 90, weaponSlide: -32 },
  // f16: Deflected upward -> snaps immediately into vertical defense
  { t: F(16), x: 1195, y: GROUND_Y, facing: -1, pelvisY: -106, lowerSpine: 10, upperSpine: -6, headTilt: 0, thighF: 32, kneeF: 34, thighB: -36, kneeB: 22, armF: 98, elbowF: 36, armB: 44, elbowB: 48, weaponWorldLocalDeg: 38, weaponSlide: 0 },
  // f19: Braces upright shaft in front of chest
  { t: F(19), x: 1200, y: GROUND_Y, facing: -1, pelvisY: -100, lowerSpine: 16, upperSpine: 6, headTilt: -14, thighF: 40, kneeF: 42, thighB: -40, kneeB: 22, armF: 82, elbowF: 24, armB: 48, elbowB: 44, weaponWorldLocalDeg: 14, weaponSlide: 0 },
  // f22: CLASH #2 (sharp!) — Vertical spear shaft cleanly stops Sword's counter-slash!
  { t: F(22), sharp: true, x: 1200, y: GROUND_Y, facing: -1, pelvisY: -96, lowerSpine: 20, upperSpine: 8, headTilt: -18, thighF: 44, kneeF: 48, thighB: -44, kneeB: 20, armF: 78, elbowF: 22, armB: 46, elbowB: 42, weaponWorldLocalDeg: 8, weaponSlide: 10 },
  // f26: Pulls spear back & drops low coiling for sweeping floor thrust (stays clear while Sword launches!)
  { t: F(26), x: 1180, y: GROUND_Y, facing: -1, pelvisY: -90, lowerSpine: 38, upperSpine: 12, headTilt: -30, thighF: 48, kneeF: 58, thighB: -46, kneeB: 28, armF: 24, elbowF: 42, armB: -24, elbowB: 40, weaponWorldLocalDeg: 116, weaponSlide: -65 },
  // f33: Full low floor sweep UNDER Sword's high vault (spear stays low & far left, ZERO leg contact!)
  { t: F(33), x: 965, y: GROUND_Y, facing: -1, pelvisY: -84, lowerSpine: 54, upperSpine: 14, headTilt: -42, thighF: 54, kneeF: 66, thighB: -56, kneeB: 22, armF: 72, elbowF: 18, armB: -36, elbowB: 36, weaponWorldLocalDeg: 104, weaponSlide: -45 },
  // f40: STILL facing -1! Pulls spear UP vertical & steps left as Sword lands safely far right (x=1195)!
  { t: F(40), x: 845, y: GROUND_Y, facing: -1, pelvisY: -102, lowerSpine: 14, upperSpine: 6, headTilt: -10, thighF: 34, kneeF: 38, thighB: -34, kneeB: 22, armF: 56, elbowF: 40, armB: -16, elbowB: 36, weaponWorldLocalDeg: 14, weaponSlide: 0 },
  // f44: SMOOTH 4-FRAME GROUNDED PIVOT — spins cleanly through 3/4 profile on floor to face right (+1)!
  { t: F(44), x: 815, y: GROUND_Y, facing: 1, pelvisY: -100, lowerSpine: 20, upperSpine: 6, headTilt: -14, thighF: 38, kneeF: 40, thighB: -38, kneeB: 20, armF: 68, elbowF: 32, armB: 42, elbowB: 44, weaponWorldLocalDeg: 22, weaponSlide: 0 },
  // f49: CLASH #3 (sharp!) — CLEAN X BLADE-LOCK dead-center!
  { t: F(49), sharp: true, x: 770, y: GROUND_Y, facing: 1, pelvisY: -98, bodyRot: 0, lowerSpine: 26, upperSpine: 8, headTilt: -20, thighF: 44, kneeF: 46, thighB: -44, kneeB: 20, armF: 76, elbowF: 20, armB: 54, elbowB: 38, weaponWorldLocalDeg: 42, weaponSlide: 0 },
  // f57: Straining forward in the exact X Blade-Lock!
  { t: F(57), sharp: true, x: 774, y: GROUND_Y, facing: 1, pelvisY: -93, lowerSpine: 28, upperSpine: 10, headTilt: -22, thighF: 46, kneeF: 50, thighB: -46, kneeB: 18, armF: 76, elbowF: 18, armB: 54, elbowB: 36, weaponWorldLocalDeg: 43, weaponSlide: 0 },
  // f62: Explosive mutual push-off separation!
  { t: F(62), x: 685, y: GROUND_Y, facing: 1, pelvisY: -102, lowerSpine: -6, upperSpine: -4, headTilt: 4, thighF: 36, kneeF: 42, thighB: -42, kneeB: 26, armF: 68, elbowF: 44, armB: -28, elbowB: 34, weaponWorldLocalDeg: -38, weaponSlide: 0 },
  // f71: Crisp combat guard settle
  { t: F(71), x: 635, y: GROUND_Y, facing: 1, pelvisY: -112, lowerSpine: 10, upperSpine: 6, headTilt: -8, thighF: 26, kneeF: 24, thighB: -26, kneeB: 18, armF: 72, elbowF: 62, armB: -18, elbowB: 28, weaponWorldLocalDeg: -56, weaponSlide: 0 },
  // f78: Subtle ready breath hold
  { t: F(78), x: 632, y: GROUND_Y, facing: 1, pelvisY: -113, lowerSpine: 9, upperSpine: 6, headTilt: -8, thighF: 25, kneeF: 23, thighB: -25, kneeB: 18, armF: 71, elbowF: 62, armB: -18, elbowB: 28, weaponWorldLocalDeg: -57, weaponSlide: 0 },
];

export const STEP1_SWORD = compileSpline(SWORD_KEYS);
export const STEP1_SPEAR = compileSpline(SPEAR_KEYS);

/** Exact frame-aligned clash timestamps (f13, f22, f49, f57) verified by scripts/verify-clashes.mjs! */
export const STEP1_CLASH_TIMES = [F(13), F(22), F(49), F(57)] as const;
export const STEP1_LOCK_RANGE = [F(49), F(57)] as const;
