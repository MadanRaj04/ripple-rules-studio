import { compileSpline, type SplineKey } from "./spline";

/**
 * Step 2 — Full Kinetic Martial Arts Training Session (180 frames @ 24 fps = 7.50s).
 *
 * Pure movement & body-mechanics focus — ZERO "sliding statues":
 * Every horizontal advance/retreat uses real sprinter launches (straight rear push-off leg),
 * airborne stride swaps / back-hops, hip drop/extension, and grounded heel-brake absorption!
 *
 *   1. f13  (0.54s): CLASH #1 — Leaping spear thrust -> mid-blade high parry
 *   2. f22  (0.92s): CLASH #2 — Overhead counter-slash -> vertical spear shaft block
 *   3. f25–f44:      Driving low spear sweep vs. streamlined parallel-sword front-flip vault -> grounded 3/4 pivot
 *   4. f49/f60/f72:  Rapid 3-Hit High -> Low -> Rising Flurry with full hip-drop & upward leg drive
 *   5. f79–f106:     Spear step-through staff-spin & straight-leg lunge vs. Sword athletic backflip dodge
 *   6. f106–f129:    KINETIC SPRINTER LAUNCH -> AIRBORNE STRIDE SWAP -> LOW DUCKING SLIDE under Spear's high sweep -> brake & spring-up!
 *   7. f136/f148–158: Spear back-hop retreat -> Inside power clash -> Final X Blade-Lock -> recoil hop push-off!
 */

const GROUND_Y = 780;
const F = (frame: number) => frame / 24;

/* ============================================================ SWORD FIGHTER (WHITE / GOLD BLADE) */
const SWORD_KEYS: SplineKey[] = [
  // --- EXCHANGE 1: Leaping Thrust Parry -> Counter-Slash (f0..f22) ---
  // Heroic Character-Sheet ready guard: Rift Blade angled ~58 deg UP-FORWARD (weaponWorldLocalDeg = 32 deg from vertical!)
  { t: F(0), x: 645, y: GROUND_Y, facing: 1, pelvisY: -112, bodyRot: 0, lowerSpine: 10, upperSpine: 6, headTilt: -8, thighF: 24, kneeF: 22, thighB: -24, kneeB: 16, armF: 48, elbowF: 44, armB: -12, elbowB: 36, weaponWorldLocalDeg: 32, weaponSlide: 0 },
  // f5: Coils weight low reading Spear's leap, keeping blade up in active guard
  { t: F(5), x: 668, y: GROUND_Y, facing: 1, pelvisY: -98, lowerSpine: 22, upperSpine: 8, headTilt: -18, thighF: 42, kneeF: 52, thighB: -34, kneeB: 32, armF: 54, elbowF: 44, armB: -24, elbowB: 38, weaponWorldLocalDeg: 44 },
  // f10: Front foot drives forward stamping down as rear leg pushes straight
  { t: F(10), x: 705, y: GROUND_Y, facing: 1, pelvisY: -96, lowerSpine: 26, upperSpine: 10, headTilt: -22, thighF: 46, kneeF: 50, thighB: -46, kneeB: 12, armF: 56, elbowF: 34, armB: -32, elbowB: 42, weaponWorldLocalDeg: 52 },
  // f13: CLASH #1
  { t: F(13), sharp: true, x: 720, y: GROUND_Y, facing: 1, pelvisY: -95, lowerSpine: 24, upperSpine: 8, headTilt: -20, thighF: 44, kneeF: 52, thighB: -42, kneeB: 24, armF: 44, elbowF: 24, armB: -34, elbowB: 44, weaponWorldLocalDeg: 26 },
  // f16: Deflection step-through — hip rises, back knee pulls forward to step into counter-slash!
  { t: F(16), x: 748, y: GROUND_Y, facing: 1, pelvisY: -108, lowerSpine: 10, upperSpine: -6, headTilt: 0, thighF: 22, kneeF: 32, thighB: -12, kneeB: 54, armF: 118, elbowF: 44, armB: -18, elbowB: 36, weaponWorldLocalDeg: -48 },
  // f19: Coiled peak of overhead slash — front knee lifting before stamping forward
  { t: F(19), x: 766, y: GROUND_Y, facing: 1, pelvisY: -102, lowerSpine: 24, upperSpine: 8, headTilt: -18, thighF: 48, kneeF: 58, thighB: -36, kneeB: 22, armF: 126, elbowF: 40, armB: -28, elbowB: 44, weaponWorldLocalDeg: -58 },
  // f22: CLASH #2 — full straight-rear-leg slash commitment!
  { t: F(22), sharp: true, x: 780, y: GROUND_Y, facing: 1, pelvisY: -98, lowerSpine: 30, upperSpine: 10, headTilt: -24, thighF: 44, kneeF: 44, thighB: -48, kneeB: 10, armF: 74, elbowF: 18, armB: -40, elbowB: 38, weaponWorldLocalDeg: 62 },

  // --- EXCHANGE 2: Rebound Spring -> Front-Flip Vault -> Grounded Pivot (f25..f44) ---
  { t: F(25), x: 735, y: GROUND_Y, facing: 1, pelvisY: -88, lowerSpine: 34, upperSpine: 12, headTilt: -28, thighF: 48, kneeF: 64, thighB: -46, kneeB: 44, armF: -18, elbowF: 28, armB: -34, elbowB: 46, weaponWorldLocalDeg: -96 },
  { t: F(29), x: 860, y: 515, facing: 1, pelvisY: -96, bodyRot: 82, lowerSpine: 32, upperSpine: 20, headTilt: -10, thighF: 72, kneeF: 112, thighB: 44, kneeB: 106, armF: -26, elbowF: 18, armB: -24, elbowB: 62, weaponWorldLocalDeg: -132 },
  { t: F(34), x: 1015, y: 460, facing: 1, pelvisY: -96, bodyRot: 196, lowerSpine: 34, upperSpine: 20, headTilt: -12, thighF: 76, kneeF: 116, thighB: 52, kneeB: 112, armF: -28, elbowF: 18, armB: -22, elbowB: 64, weaponWorldLocalDeg: -126 },
  { t: F(37), x: 1145, y: 585, facing: 1, pelvisY: -102, bodyRot: 322, lowerSpine: 18, upperSpine: 10, headTilt: -10, thighF: 38, kneeF: 46, thighB: -26, kneeB: 42, armF: -10, elbowF: 26, armB: -26, elbowB: 36, weaponWorldLocalDeg: -155 },
  { t: F(40), sharp: true, x: 1195, y: GROUND_Y, facing: 1, pelvisY: -92, bodyRot: 360, lowerSpine: 26, upperSpine: 8, headTilt: -18, thighF: 44, kneeF: 54, thighB: -40, kneeB: 36, armF: 26, elbowF: 38, armB: -22, elbowB: 38, weaponWorldLocalDeg: -262 },
  { t: F(44), x: 1175, y: GROUND_Y, facing: -1, pelvisY: -102, bodyRot: 360, lowerSpine: 20, upperSpine: 6, headTilt: -14, thighF: 36, kneeF: 38, thighB: -36, kneeB: 22, armF: 64, elbowF: 34, armB: 42, elbowB: 46, weaponWorldLocalDeg: -336 },

  // --- EXCHANGE 3: Rapid 3-Hit High -> Low -> Rising Flurry with Kinetic Weight Shifts! (f49..f72) ---
  // f49: CLASH #3 (High X Cross Parry!)
  { t: F(49), sharp: true, x: 1140, y: GROUND_Y, facing: -1, pelvisY: -98, bodyRot: 360, lowerSpine: 26, upperSpine: 8, headTilt: -20, thighF: 44, kneeF: 46, thighB: -44, kneeB: 20, armF: 76, elbowF: 20, armB: 54, elbowB: 38, weaponWorldLocalDeg: -322 },
  // f55: Quick back-step shifting weight onto rear leg, front knee lifts slightly before lunging low
  { t: F(55), x: 1200, y: GROUND_Y, facing: -1, pelvisY: -100, bodyRot: 360, lowerSpine: 22, upperSpine: 8, headTilt: -16, thighF: 50, kneeF: 66, thighB: -36, kneeB: 34, armF: 22, elbowF: 36, armB: -22, elbowB: 36, weaponWorldLocalDeg: -255 },
  // f60: CLASH #4 (Low Downward Parry! Deep lunge, straight driving rear leg!)
  { t: F(60), sharp: true, x: 1155, y: GROUND_Y, facing: -1, pelvisY: -92, bodyRot: 360, lowerSpine: 32, upperSpine: 10, headTilt: -24, thighF: 48, kneeF: 58, thighB: -50, kneeB: 12, armF: 56, elbowF: 20, armB: -30, elbowB: 40, weaponWorldLocalDeg: -234 },
  // f66: Coils hips low & draws back knee under before springing UP into uppercut!
  { t: F(66), x: 1185, y: GROUND_Y, facing: -1, pelvisY: -94, bodyRot: 360, lowerSpine: 26, upperSpine: 8, headTilt: -18, thighF: 44, kneeF: 58, thighB: -28, kneeB: 50, armF: 28, elbowF: 36, armB: -32, elbowB: 38, weaponWorldLocalDeg: -268 },
  // f72: CLASH #5 (Explosive upward extension — tall hips, straight rear leg driving the rising uppercut!)
  { t: F(72), sharp: true, x: 1105, y: GROUND_Y, facing: -1, pelvisY: -108, bodyRot: 360, lowerSpine: 16, upperSpine: 6, headTilt: -14, thighF: 36, kneeF: 28, thighB: -44, kneeB: 8, armF: 104, elbowF: 16, armB: -36, elbowB: 34, weaponWorldLocalDeg: -318 },

  // --- EXCHANGE 4: Snappy 12-Frame Backflip Evasion vs. Spear Staff-Spin & Long Lunge (f77..f93) ---
  { t: F(77), x: 1175, y: GROUND_Y, facing: -1, pelvisY: -92, bodyRot: 360, lowerSpine: 30, upperSpine: 10, headTilt: -22, thighF: 46, kneeF: 60, thighB: -44, kneeB: 42, armF: -18, elbowF: 24, armB: -26, elbowB: 42, weaponWorldLocalDeg: -375 },
  { t: F(81), x: 1255, y: 580, facing: -1, pelvisY: -98, bodyRot: 452, lowerSpine: -12, upperSpine: -12, headTilt: 8, thighF: 64, kneeF: 102, thighB: 36, kneeB: 96, armF: -24, elbowF: 20, armB: -20, elbowB: 54, weaponWorldLocalDeg: -380 },
  { t: F(86), x: 1355, y: 510, facing: -1, pelvisY: -98, bodyRot: 558, lowerSpine: -10, upperSpine: -10, headTilt: 8, thighF: 72, kneeF: 112, thighB: 48, kneeB: 106, armF: -26, elbowF: 18, armB: -22, elbowB: 58, weaponWorldLocalDeg: -375 },
  { t: F(90), x: 1415, y: 635, facing: -1, pelvisY: -104, bodyRot: 675, lowerSpine: 16, upperSpine: 8, headTilt: -10, thighF: 36, kneeF: 46, thighB: -26, kneeB: 40, armF: -16, elbowF: 26, armB: -24, elbowB: 36, weaponWorldLocalDeg: -395 },

  // --- EXCHANGE 5: TRUE ANIME LAUNCH DASH (NOT SPRINTING!) -> HARD BRAKE DUCK UNDER HIGH SWEEP -> POWER CLASH! (f93..f123) ---
  // f93: STARTING-BLOCK COIL on landing — BOTH feet planted wide on floor, hips compressed tight, ready to explode!
  { t: F(93), sharp: true, x: 1430, y: GROUND_Y, facing: -1, pelvisY: -82, bodyRot: 720, lowerSpine: 50, upperSpine: 14, headTilt: -38, thighF: 48, kneeF: 68, thighB: -52, kneeB: 26, armF: -24, elbowF: 24, armB: 32, elbowB: 58, weaponWorldLocalDeg: -448 },
  // f96: DEEPEST LAUNCH COMPRESSION — pushes violently off rear planted foot!
  { t: F(96), x: 1420, y: GROUND_Y, facing: -1, pelvisY: -76, bodyRot: 720, lowerSpine: 58, upperSpine: 16, headTilt: -44, thighF: 52, kneeF: 74, thighB: -56, kneeB: 16, armF: -30, elbowF: 20, armB: 44, elbowB: 52, weaponWorldLocalDeg: -452 },
  // f100: EXPLOSIVE ANIME TORPEDO DASH! Launches low & horizontal off the ground — front knee tucked forward, rear leg streaming STRAIGHT behind!
  { t: F(100), x: 1335, y: 744, facing: -1, pelvisY: -88, bodyRot: 720, lowerSpine: 68, upperSpine: 16, headTilt: -50, thighF: 72, kneeF: 108, thighB: -68, kneeB: 6, armF: -38, elbowF: 14, armB: -52, elbowB: 18, weaponWorldLocalDeg: -456 },
  // f104: PEAK DASH GLIDE — razor-low horizontal arrow shooting straight under Spear's high sweep!
  { t: F(104), x: 1245, y: 748, facing: -1, pelvisY: -86, bodyRot: 720, lowerSpine: 68, upperSpine: 16, headTilt: -50, thighF: 70, kneeF: 102, thighB: -66, kneeB: 8, armF: -38, elbowF: 14, armB: -50, elbowB: 20, weaponWorldLocalDeg: -456 },
  // f107: HARD HEEL-BRAKE LANDING! Both feet slam down onto floor absorbing dash speed while ducking cleanly under spear!
  { t: F(107), sharp: true, x: 1185, y: GROUND_Y, facing: -1, pelvisY: -82, bodyRot: 720, lowerSpine: 60, upperSpine: 14, headTilt: -46, thighF: 58, kneeF: 52, thighB: -54, kneeB: 24, armF: -30, elbowF: 20, armB: 38, elbowB: 48, weaponWorldLocalDeg: -454 },
  // f111: Ducked low braking skid right under peak of Spear's high sweep — BOTH feet firmly planted on floor!
  { t: F(111), x: 1155, y: GROUND_Y, facing: -1, pelvisY: -84, bodyRot: 720, lowerSpine: 54, upperSpine: 14, headTilt: -42, thighF: 54, kneeF: 52, thighB: -48, kneeB: 26, armF: -22, elbowF: 26, armB: -26, elbowB: 42, weaponWorldLocalDeg: -450 },
  // f116: EXPLOSIVE SPRING-UP INSIDE RANGE! Hips snap tall off both planted feet, sword whips high overhead!
  { t: F(116), x: 1125, y: GROUND_Y, facing: -1, pelvisY: -108, bodyRot: 720, lowerSpine: 14, upperSpine: 4, headTilt: -10, thighF: 38, kneeF: 36, thighB: -42, kneeB: 16, armF: 122, elbowF: 42, armB: -26, elbowB: 42, weaponWorldLocalDeg: -415 },
  // f123: CLASH #6 (Inside Power Slash stopped cleanly on Spear's braced vertical shaft!)
  { t: F(123), sharp: true, x: 1110, y: GROUND_Y, facing: -1, pelvisY: -98, bodyRot: 720, lowerSpine: 30, upperSpine: 10, headTilt: -24, thighF: 44, kneeF: 44, thighB: -48, kneeB: 10, armF: 74, elbowF: 18, armB: -40, elbowB: 38, weaponWorldLocalDeg: -298 },

  // --- EXCHANGE 6: Final X Blade-Lock -> Recoil Back-Hop Push-Off -> Guard (f129..f168) ---
  { t: F(129), x: 1145, y: GROUND_Y, facing: -1, pelvisY: -104, bodyRot: 720, lowerSpine: 20, upperSpine: 6, headTilt: -14, thighF: 36, kneeF: 42, thighB: -32, kneeB: 36, armF: 68, elbowF: 32, armB: 46, elbowB: 42, weaponWorldLocalDeg: -334 },
  // f135: CLASH #7 (Final X Blade-Lock!)
  { t: F(135), sharp: true, x: 1140, y: GROUND_Y, facing: -1, pelvisY: -98, bodyRot: 720, lowerSpine: 26, upperSpine: 8, headTilt: -20, thighF: 44, kneeF: 46, thighB: -44, kneeB: 20, armF: 76, elbowF: 20, armB: 54, elbowB: 38, weaponWorldLocalDeg: -322 },
  // f145: Live steel strain (10 frames)
  { t: F(145), sharp: true, x: 1136, y: GROUND_Y, facing: -1, pelvisY: -93, bodyRot: 720, lowerSpine: 28, upperSpine: 10, headTilt: -22, thighF: 46, kneeF: 50, thighB: -46, kneeB: 18, armF: 76, elbowF: 18, armB: 54, elbowB: 36, weaponWorldLocalDeg: -321 },
  // f150: EXPLOSIVE RECOIL BACK-HOP!
  { t: F(150), x: 1215, y: 742, facing: -1, pelvisY: -102, bodyRot: 720, lowerSpine: -10, upperSpine: -6, headTilt: 8, thighF: 54, kneeF: 76, thighB: -38, kneeB: 30, armF: 68, elbowF: 44, armB: -32, elbowB: 38, weaponWorldLocalDeg: -294 },
  // f155: Grounded heel-brake landing keeping Rift Blade up in active combat guard!
  { t: F(155), sharp: true, x: 1278, y: GROUND_Y, facing: -1, pelvisY: -96, bodyRot: 720, lowerSpine: 18, upperSpine: 8, headTilt: -14, thighF: 48, kneeF: 50, thighB: -44, kneeB: 32, armF: 54, elbowF: 46, armB: -20, elbowB: 34, weaponWorldLocalDeg: -314 },
  // f162: Clean athletic rise into Character-Sheet ~58 deg UP-FORWARD hero guard!
  { t: F(162), x: 1295, y: GROUND_Y, facing: -1, pelvisY: -112, bodyRot: 720, lowerSpine: 12, upperSpine: 6, headTilt: -10, thighF: 28, kneeF: 24, thighB: -28, kneeB: 18, armF: 50, elbowF: 46, armB: -14, elbowB: 34, weaponWorldLocalDeg: -326 },
  { t: F(168), x: 1298, y: GROUND_Y, facing: -1, pelvisY: -113, bodyRot: 720, lowerSpine: 11, upperSpine: 6, headTilt: -9, thighF: 27, kneeF: 23, thighB: -27, kneeB: 18, armF: 49, elbowF: 46, armB: -14, elbowB: 34, weaponWorldLocalDeg: -328 },
];

/* ============================================================ SPEAR FIGHTER (CORAL-WHITE / CORAL SPEAR) */
const SPEAR_KEYS: SplineKey[] = [
  // --- EXCHANGE 1: Leaping Thrust -> Vertical Shaft Block (f0..f22) ---
  { t: F(0), x: 1350, y: GROUND_Y, facing: -1, pelvisY: -114, bodyRot: 0, lowerSpine: 8, upperSpine: 4, headTilt: -6, thighF: 24, kneeF: 20, thighB: -24, kneeB: 16, armF: 78, elbowF: 68, armB: -16, elbowB: 28, weaponWorldLocalDeg: -58, weaponSlide: 0 },
  { t: F(4), x: 1320, y: GROUND_Y, facing: -1, pelvisY: -92, lowerSpine: 34, upperSpine: 12, headTilt: -26, thighF: 46, kneeF: 58, thighB: -44, kneeB: 30, armF: 96, elbowF: 52, armB: -24, elbowB: 36, weaponWorldLocalDeg: -68, weaponSlide: -15 },
  { t: F(9), x: 1235, y: 655, facing: -1, pelvisY: -104, lowerSpine: 32, upperSpine: 10, headTilt: -22, thighF: 58, kneeF: 88, thighB: -46, kneeB: 48, armF: 102, elbowF: 36, armB: -30, elbowB: 44, weaponWorldLocalDeg: 96, weaponSlide: -30 },
  // f13: CLASH #1
  { t: F(13), sharp: true, x: 1185, y: GROUND_Y, facing: -1, pelvisY: -95, lowerSpine: 36, upperSpine: 10, headTilt: -28, thighF: 46, kneeF: 52, thighB: -46, kneeB: 20, armF: 86, elbowF: 22, armB: 26, elbowB: 46, weaponWorldLocalDeg: 90, weaponSlide: -32 },
  { t: F(16), x: 1195, y: GROUND_Y, facing: -1, pelvisY: -106, lowerSpine: 10, upperSpine: -6, headTilt: 0, thighF: 32, kneeF: 34, thighB: -36, kneeB: 22, armF: 98, elbowF: 36, armB: 44, elbowB: 48, weaponWorldLocalDeg: 38, weaponSlide: 0 },
  { t: F(19), x: 1200, y: GROUND_Y, facing: -1, pelvisY: -100, lowerSpine: 16, upperSpine: 6, headTilt: -14, thighF: 40, kneeF: 42, thighB: -40, kneeB: 22, armF: 82, elbowF: 24, armB: 48, elbowB: 44, weaponWorldLocalDeg: 14, weaponSlide: 0 },
  // f22: CLASH #2
  { t: F(22), sharp: true, x: 1200, y: GROUND_Y, facing: -1, pelvisY: -96, lowerSpine: 20, upperSpine: 8, headTilt: -18, thighF: 44, kneeF: 48, thighB: -44, kneeB: 20, armF: 78, elbowF: 22, armB: 46, elbowB: 42, weaponWorldLocalDeg: 8, weaponSlide: 10 },

  // --- EXCHANGE 2: Kinetic Low Sweep Lunge -> Recovery Foot-Swap -> Grounded Pivot (f26..f44) ---
  { t: F(26), x: 1180, y: GROUND_Y, facing: -1, pelvisY: -90, lowerSpine: 38, upperSpine: 12, headTilt: -30, thighF: 48, kneeF: 62, thighB: -40, kneeB: 42, armF: 24, elbowF: 42, armB: -24, elbowB: 40, weaponWorldLocalDeg: 116, weaponSlide: -65 },
  // f29: Explosive push-off stride into the low floor sweep (straight driving rear leg, kneeF driving!)
  { t: F(29), x: 1085, y: 760, facing: -1, pelvisY: -90, lowerSpine: 50, upperSpine: 14, headTilt: -38, thighF: 62, kneeF: 78, thighB: -60, kneeB: 6, armF: 52, elbowF: 28, armB: -30, elbowB: 38, weaponWorldLocalDeg: 110, weaponSlide: -55 },
  // f33: Full low floor sweep lunge (straight trailing rear leg!)
  { t: F(33), sharp: true, x: 965, y: GROUND_Y, facing: -1, pelvisY: -84, lowerSpine: 54, upperSpine: 14, headTilt: -42, thighF: 54, kneeF: 66, thighB: -60, kneeB: 10, armF: 72, elbowF: 18, armB: -36, elbowB: 36, weaponWorldLocalDeg: 104, weaponSlide: -45 },
  // f37: Kinetic recovery stride-swap pulling rear leg through as he decelerates!
  { t: F(37), x: 890, y: GROUND_Y, facing: -1, pelvisY: -98, lowerSpine: 28, upperSpine: 8, headTilt: -20, thighF: -14, kneeF: 56, thighB: 40, kneeB: 48, armF: 60, elbowF: 36, armB: -24, elbowB: 36, weaponWorldLocalDeg: 42, weaponSlide: -20 },
  { t: F(40), x: 845, y: GROUND_Y, facing: -1, pelvisY: -102, lowerSpine: 14, upperSpine: 6, headTilt: -10, thighF: 34, kneeF: 38, thighB: -34, kneeB: 22, armF: 56, elbowF: 40, armB: -16, elbowB: 36, weaponWorldLocalDeg: 14, weaponSlide: 0 },
  { t: F(44), x: 815, y: GROUND_Y, facing: 1, pelvisY: -100, lowerSpine: 20, upperSpine: 6, headTilt: -14, thighF: 38, kneeF: 40, thighB: -38, kneeB: 20, armF: 68, elbowF: 32, armB: 42, elbowB: 44, weaponWorldLocalDeg: 22, weaponSlide: 0 },

  // --- EXCHANGE 3: Rapid 3-Hit Flurry with Kinetic Weight Shifts! (f49..f72) ---
  // f49: CLASH #3 (High X Cross Parry!)
  { t: F(49), sharp: true, x: 770, y: GROUND_Y, facing: 1, pelvisY: -98, bodyRot: 0, lowerSpine: 26, upperSpine: 8, headTilt: -20, thighF: 44, kneeF: 46, thighB: -44, kneeB: 20, armF: 76, elbowF: 20, armB: 54, elbowB: 38, weaponWorldLocalDeg: 42, weaponSlide: 0 },
  // f55: Back-step loading rear leg while dropping shaft low
  { t: F(55), x: 690, y: GROUND_Y, facing: 1, pelvisY: -98, lowerSpine: 20, upperSpine: 8, headTilt: -16, thighF: 46, kneeF: 62, thighB: -38, kneeB: 36, armF: 24, elbowF: 38, armB: -16, elbowB: 38, weaponWorldLocalDeg: 94, weaponSlide: -80 },
  // f60: CLASH #4 (Low Spear Thrust — straight pushing rear leg!)
  { t: F(60), sharp: true, x: 720, y: GROUND_Y, facing: 1, pelvisY: -92, lowerSpine: 36, upperSpine: 12, headTilt: -28, thighF: 46, kneeF: 54, thighB: -50, kneeB: 10, armF: 52, elbowF: 18, armB: 18, elbowB: 42, weaponWorldLocalDeg: 96, weaponSlide: -20 },
  // f66: Back-step pulling shaft high to brace
  { t: F(66), x: 685, y: GROUND_Y, facing: 1, pelvisY: -102, lowerSpine: 16, upperSpine: 6, headTilt: -12, thighF: 42, kneeF: 54, thighB: -32, kneeB: 36, armF: 72, elbowF: 34, armB: 44, elbowB: 42, weaponWorldLocalDeg: 62, weaponSlide: -75 },
  // f72: CLASH #5 (Angled high shaft block!)
  { t: F(72), sharp: true, x: 750, y: GROUND_Y, facing: 1, pelvisY: -102, lowerSpine: 16, upperSpine: 4, headTilt: -12, thighF: 38, kneeF: 38, thighB: -44, kneeB: 14, armF: 94, elbowF: 22, armB: 52, elbowB: 40, weaponWorldLocalDeg: 32, weaponSlide: 0 },

  // --- EXCHANGE 4: Step-Through Overhead Staff-Spin -> Explosive Straight-Leg Lunge! (f77..f93) ---
  { t: F(77), x: 790, y: GROUND_Y, facing: 1, pelvisY: -106, lowerSpine: 14, upperSpine: 4, headTilt: -8, thighF: -24, kneeF: 52, thighB: 46, kneeB: 58, armF: 128, elbowF: 28, armB: -16, elbowB: 34, weaponWorldLocalDeg: -75, weaponSlide: 0 },
  { t: F(82), x: 840, y: GROUND_Y, facing: 1, pelvisY: -102, lowerSpine: 20, upperSpine: 6, headTilt: -14, thighF: 44, kneeF: 56, thighB: -36, kneeB: 40, armF: 132, elbowF: 22, armB: -22, elbowB: 36, weaponWorldLocalDeg: -195, weaponSlide: -25 },
  { t: F(87), sharp: true, x: 900, y: GROUND_Y, facing: 1, pelvisY: -92, lowerSpine: 40, upperSpine: 12, headTilt: -30, thighF: 50, kneeF: 56, thighB: -58, kneeB: 6, armF: 82, elbowF: 14, armB: -32, elbowB: 34, weaponWorldLocalDeg: -268, weaponSlide: -35 },
  { t: F(93), x: 865, y: GROUND_Y, facing: 1, pelvisY: -104, lowerSpine: 16, upperSpine: 4, headTilt: -10, thighF: 36, kneeF: 36, thighB: -38, kneeB: 22, armF: 112, elbowF: 32, armB: -18, elbowB: 36, weaponWorldLocalDeg: -332, weaponSlide: -70 },

  // --- EXCHANGE 5: High Horizontal Sweep -> Kinetic Back-Hop Retreat -> Power Block! (f103..f123) ---
  { t: F(103), x: 865, y: GROUND_Y, facing: 1, pelvisY: -108, lowerSpine: 16, upperSpine: 6, headTilt: -12, thighF: 34, kneeF: 30, thighB: -36, kneeB: 20, armF: 118, elbowF: 20, armB: -22, elbowB: 34, weaponWorldLocalDeg: -292, weaponSlide: -20 },
  { t: F(110), x: 895, y: GROUND_Y, facing: 1, pelvisY: -108, lowerSpine: 20, upperSpine: 6, headTilt: -14, thighF: 40, kneeF: 32, thighB: -44, kneeB: 12, armF: 122, elbowF: 16, armB: -28, elbowB: 34, weaponWorldLocalDeg: -274, weaponSlide: -25 },
  { t: F(115), x: 790, y: 746, facing: 1, pelvisY: -100, lowerSpine: 10, upperSpine: 4, headTilt: -8, thighF: 56, kneeF: 84, thighB: -42, kneeB: 22, armF: 94, elbowF: 26, armB: 32, elbowB: 44, weaponWorldLocalDeg: -334, weaponSlide: -10 },
  { t: F(119), sharp: true, x: 710, y: GROUND_Y, facing: 1, pelvisY: -96, lowerSpine: 18, upperSpine: 6, headTilt: -16, thighF: 48, kneeF: 54, thighB: -44, kneeB: 26, armF: 82, elbowF: 24, armB: 46, elbowB: 44, weaponWorldLocalDeg: -348, weaponSlide: 4 },
  // f123: CLASH #6 (Braced vertical spear shaft stopping Sword's inside power slash!)
  { t: F(123), sharp: true, x: 690, y: GROUND_Y, facing: 1, pelvisY: -96, lowerSpine: 20, upperSpine: 8, headTilt: -18, thighF: 44, kneeF: 48, thighB: -44, kneeB: 20, armF: 78, elbowF: 22, armB: 46, elbowB: 42, weaponWorldLocalDeg: -352, weaponSlide: 10 },

  // --- EXCHANGE 6: Final X Blade-Lock -> Recoil Back-Hop Push-Off -> Guard (f129..f168) ---
  { t: F(129), x: 745, y: GROUND_Y, facing: 1, pelvisY: -102, lowerSpine: 22, upperSpine: 6, headTilt: -16, thighF: 44, kneeF: 50, thighB: -36, kneeB: 34, armF: 72, elbowF: 28, armB: 48, elbowB: 42, weaponWorldLocalDeg: -328, weaponSlide: 0 },
  // f135: CLASH #7 (Final X Blade-Lock!)
  { t: F(135), sharp: true, x: 770, y: GROUND_Y, facing: 1, pelvisY: -98, bodyRot: 0, lowerSpine: 26, upperSpine: 8, headTilt: -20, thighF: 44, kneeF: 46, thighB: -44, kneeB: 20, armF: 76, elbowF: 20, armB: 54, elbowB: 38, weaponWorldLocalDeg: -318, weaponSlide: 0 },
  // f145: Live steel strain (10 frames)
  { t: F(145), sharp: true, x: 774, y: GROUND_Y, facing: 1, pelvisY: -93, lowerSpine: 28, upperSpine: 10, headTilt: -22, thighF: 46, kneeF: 50, thighB: -46, kneeB: 18, armF: 76, elbowF: 18, armB: 54, elbowB: 36, weaponWorldLocalDeg: -317, weaponSlide: 0 },
  // f150: EXPLOSIVE RECOIL BACK-HOP!
  { t: F(150), x: 695, y: 742, facing: 1, pelvisY: -102, lowerSpine: -10, upperSpine: -6, headTilt: 8, thighF: 54, kneeF: 76, thighB: -38, kneeB: 30, armF: 68, elbowF: 44, armB: -32, elbowB: 38, weaponWorldLocalDeg: -396, weaponSlide: 0 },
  // f155: Grounded heel-brake landing absorbing backward momentum!
  { t: F(155), sharp: true, x: 632, y: GROUND_Y, facing: 1, pelvisY: -96, lowerSpine: 16, upperSpine: 8, headTilt: -12, thighF: 46, kneeF: 48, thighB: -44, kneeB: 30, armF: 70, elbowF: 56, armB: -22, elbowB: 32, weaponWorldLocalDeg: -408, weaponSlide: 0 },
  // f162: Clean rise into sparring guard settle
  { t: F(162), x: 615, y: GROUND_Y, facing: 1, pelvisY: -112, lowerSpine: 10, upperSpine: 6, headTilt: -8, thighF: 26, kneeF: 24, thighB: -26, kneeB: 18, armF: 72, elbowF: 62, armB: -18, elbowB: 28, weaponWorldLocalDeg: -416, weaponSlide: 0 },
  { t: F(168), x: 612, y: GROUND_Y, facing: 1, pelvisY: -113, lowerSpine: 9, upperSpine: 6, headTilt: -8, thighF: 25, kneeF: 23, thighB: -25, kneeB: 18, armF: 71, elbowF: 62, armB: -18, elbowB: 28, weaponWorldLocalDeg: -417, weaponSlide: 0 },
];

export const STEP2_SWORD = compileSpline(SWORD_KEYS);
export const STEP2_SPEAR = compileSpline(SPEAR_KEYS);

/** All 7 exact frame-aligned steel clash timestamps verified by scripts/verify-step2.mjs! */
export const STEP2_CLASH_TIMES = [F(13), F(22), F(49), F(60), F(72), F(123), F(135), F(145)] as const;
export const STEP2_LOCK_RANGE = [F(135), F(145)] as const;
export const STEP2_TOTAL_FRAMES = 168;
