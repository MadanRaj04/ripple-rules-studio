import { applyEase, clamp, mix, type EaseKind, type Vec2 } from "./math";

export type FlintExpr = "determined" | "battleFierce" | "smug" | "shocked" | "awe" | "battered";

export type FlintState = {
  visible: boolean;
  /** World ground/root coordinates (1920x1080 stage) */
  x: number;
  y: number;
  facing: 1 | -1;
  /** Squash & stretch multipliers (e.g. 1.18 / 0.84 on heavy landing!) */
  scaleX: number;
  scaleY: number;
  /** Whole-body aerial somersault rotation in degrees */
  bodyRot: number;
  /** Local rig pose (facing right, origin = feet ground center, +Y down) */
  hipX: number;
  hipY: number;
  torsoLean: number;
  headTilt: number;
  frontFoot: Vec2;
  backFoot: Vec2;
  /** Foot pitch angles in degrees (0 = flat on ground, >0 = toe pointed down) */
  frontFootAng: number;
  backFootAng: number;
  frontHand: Vec2;
  backHand: Vec2;
  /** Lock back hand cleanly onto the Rift Blade hilt below front hand */
  twoHandGrip: boolean;
  /** Sword angle in local space (0 = straight up, +90 = pointing straight forward) */
  swordAngle: number;
  /** 0..1 glowing energy charge on the Rift Blade */
  bladeGlow: number;
  /** 0..1 quantum-tunneling phase shimmer */
  bladePhase: number;
  /** 0..1 sword smear trail intensity boost */
  trailBoost: number;
  expr: FlintExpr;
};

type FlintKey = {
  t: number;
  ease?: EaseKind;
} & Partial<Omit<FlintState, "visible" | "facing" | "twoHandGrip" | "expr">> & {
  visible?: boolean;
  facing?: 1 | -1;
  twoHandGrip?: boolean;
  expr?: FlintExpr;
};

const BASE_FLINT: FlintState = {
  visible: false,
  x: 760,
  y: 880,
  facing: 1,
  scaleX: 1,
  scaleY: 1,
  bodyRot: 0,
  hipX: 0,
  hipY: -124,
  torsoLean: 12,
  headTilt: -4,
  frontFoot: { x: 52, y: 0 },
  backFoot: { x: -58, y: 0 },
  frontFootAng: 0,
  backFootAng: 0,
  frontHand: { x: 64, y: -164 },
  backHand: { x: 46, y: -150 },
  twoHandGrip: true,
  swordAngle: 32,
  bladeGlow: 0.7,
  bladePhase: 0,
  trailBoost: 0,
  expr: "determined",
};

/**
 * Hand-choreographed, dense keyframe-by-keyframe combat animation for Flint (every 0.15–0.45s!).
 * Covers anticipation -> launch -> stretch -> impact squash -> hit-stop -> follow-through -> recovery.
 */
const FLINT_KEYS: FlintKey[] = [
  // Hidden before 9.15s
  { t: 0, visible: false, x: 1120, y: 420 },
  { t: 9.14, visible: false, x: 1120, y: 420 },

  // === BEAT 6: BIRTH OF FLINT — METEOR DROP & CLAW DEFLECTION (9.15s – 15.2s) ===
  // 9.15s: Rockets out of the blazing Rift in tight downward dive-tuck (stretched vertically!)
  {
    t: 9.15,
    visible: true,
    x: 1040,
    y: 520,
    scaleX: 0.82,
    scaleY: 1.24,
    bodyRot: -26,
    hipX: 6,
    hipY: -120,
    torsoLean: 42,
    headTilt: -20,
    frontFoot: { x: 26, y: -24 },
    backFoot: { x: -48, y: -56 },
    frontFootAng: 38,
    backFootAng: 45,
    frontHand: { x: 76, y: -195 },
    backHand: { x: 54, y: -182 },
    twoHandGrip: true,
    swordAngle: 62,
    bladeGlow: 1.0,
    trailBoost: 1.0,
    expr: "battleFierce",
  },
  // 9.30s: HEAVY 3-POINT HERO LANDING — deep squash, low hips, sword driven UP-FORWARD catching the claw!
  {
    t: 9.30,
    ease: "expo",
    x: 775,
    y: 882,
    scaleX: 1.2,
    scaleY: 0.82,
    bodyRot: 0,
    hipX: -14,
    hipY: -86,
    torsoLean: 34,
    headTilt: -22,
    frontFoot: { x: 72, y: 0 },
    backFoot: { x: -82, y: 0 },
    frontFootAng: 0,
    backFootAng: -14,
    frontHand: { x: 78, y: -158 },
    backHand: { x: -56, y: -6 },
    twoHandGrip: false,
    swordAngle: 38,
    bladeGlow: 1.0,
    trailBoost: 0.9,
    expr: "battleFierce",
  },
  // 9.52s: Elastic rebound settle after impact squash
  {
    t: 9.52,
    ease: "out",
    x: 768,
    y: 880,
    scaleX: 0.97,
    scaleY: 1.04,
    hipX: -10,
    hipY: -96,
    torsoLean: 28,
    headTilt: -16,
    frontFoot: { x: 68, y: 0 },
    backFoot: { x: -78, y: 0 },
    frontFootAng: 0,
    backFootAng: -8,
    frontHand: { x: 82, y: -170 },
    backHand: { x: -52, y: -10 },
    twoHandGrip: false,
    swordAngle: 32,
    bladeGlow: 0.95,
    trailBoost: 0.25,
    expr: "determined",
  },
  // 10.6s: Bracing tension holding back the Warden's massive claw (micro weight shift)
  {
    t: 10.6,
    ease: "inOut",
    x: 762,
    y: 880,
    scaleX: 1.0,
    scaleY: 1.0,
    hipX: -14,
    hipY: -94,
    torsoLean: 30,
    headTilt: -18,
    frontFoot: { x: 68, y: 0 },
    backFoot: { x: -80, y: 0 },
    frontHand: { x: 84, y: -172 },
    backHand: { x: -52, y: -12 },
    twoHandGrip: false,
    swordAngle: 34,
    bladeGlow: 0.9,
    trailBoost: 0,
    expr: "determined",
  },
  // 11.4s: Anticipation crouch to PARRY/THROW the giant claw off!
  {
    t: 11.4,
    ease: "in",
    x: 755,
    y: 880,
    scaleX: 1.08,
    scaleY: 0.92,
    hipX: -18,
    hipY: -86,
    torsoLean: 22,
    headTilt: -12,
    frontFoot: { x: 66, y: 0 },
    backFoot: { x: -76, y: 0 },
    frontHand: { x: 56, y: -150 },
    backHand: { x: 38, y: -142 },
    twoHandGrip: true,
    swordAngle: 12,
    bladeGlow: 0.95,
    trailBoost: 0.2,
    expr: "battleFierce",
  },
  // 11.72s: Explosive upward parry flick knocking the Warden's claw skyward!
  {
    t: 11.72,
    ease: "expo",
    x: 778,
    y: 880,
    scaleX: 0.94,
    scaleY: 1.07,
    hipX: 6,
    hipY: -128,
    torsoLean: -6,
    headTilt: 2,
    frontFoot: { x: 58, y: 0 },
    backFoot: { x: -64, y: 0 },
    frontHand: { x: 88, y: -214 },
    backHand: { x: 66, y: -200 },
    twoHandGrip: true,
    swordAngle: 64,
    bladeGlow: 1.0,
    trailBoost: 1.0,
    expr: "determined",
  },
  // 12.25s: Settles cleanly into his iconic Character-Sheet 3/4 Action Guard
  {
    t: 12.25,
    ease: "out",
    x: 770,
    y: 880,
    scaleX: 1,
    scaleY: 1,
    hipX: 0,
    hipY: -124,
    torsoLean: 12,
    headTilt: -4,
    frontFoot: { x: 54, y: 0 },
    backFoot: { x: -60, y: 0 },
    frontFootAng: 0,
    backFootAng: 0,
    frontHand: { x: 66, y: -164 },
    backHand: { x: 46, y: -152 },
    twoHandGrip: true,
    swordAngle: 30,
    bladeGlow: 0.8,
    trailBoost: 0,
    expr: "smug",
  },
  // 13.8s: Confident breathing idle + subtle head cock ("he grins")
  {
    t: 13.8,
    ease: "inOut",
    x: 768,
    y: 880,
    hipX: -2,
    hipY: -120,
    torsoLean: 8,
    headTilt: -9,
    frontFoot: { x: 54, y: 0 },
    backFoot: { x: -60, y: 0 },
    frontHand: { x: 68, y: -168 },
    backHand: { x: 48, y: -156 },
    twoHandGrip: true,
    swordAngle: 26,
    bladeGlow: 0.85,
    trailBoost: 0,
    expr: "smug",
  },

  // === BEAT 7A: KINETIC AIR COMBO (ANTICIPATION -> VAULT -> DOUBLE SLASH -> DEFLECT SKID) (14.8s – 20.8s) ===
  // 14.95s: Deep spring crouch anticipation before launching at the Warden!
  {
    t: 14.95,
    ease: "inOut",
    x: 745,
    y: 880,
    scaleX: 1.15,
    scaleY: 0.85,
    hipX: -12,
    hipY: -86,
    torsoLean: 38,
    headTilt: -22,
    frontFoot: { x: 52, y: 0 },
    backFoot: { x: -68, y: 0 },
    frontHand: { x: -24, y: -146 },
    backHand: { x: -38, y: -136 },
    twoHandGrip: true,
    swordAngle: -82,
    bladeGlow: 0.95,
    trailBoost: 0,
    expr: "battleFierce",
  },
  // 15.25s: Explosive upward diagonal leap (stretched along launch vector!)
  {
    t: 15.25,
    ease: "expo",
    x: 865,
    y: 720,
    scaleX: 0.84,
    scaleY: 1.2,
    bodyRot: 18,
    hipX: 8,
    hipY: -126,
    torsoLean: 32,
    headTilt: -14,
    frontFoot: { x: 34, y: -32 },
    backFoot: { x: -64, y: 12 },
    frontFootAng: 35,
    backFootAng: 52,
    frontHand: { x: -22, y: -220 },
    backHand: { x: -34, y: -206 },
    twoHandGrip: true,
    swordAngle: -64,
    bladeGlow: 1.0,
    trailBoost: 0.5,
    expr: "battleFierce",
  },
  // 15.72s: Apex overhead wind-up right in front of the Warden's chest!
  {
    t: 15.72,
    ease: "out",
    x: 1010,
    y: 560,
    scaleX: 1.0,
    scaleY: 1.0,
    bodyRot: -12,
    hipX: -4,
    hipY: -124,
    torsoLean: -16,
    headTilt: 10,
    frontFoot: { x: 52, y: -22 },
    backFoot: { x: -46, y: -46 },
    frontFootAng: 26,
    backFootAng: 36,
    frontHand: { x: -18, y: -232 },
    backHand: { x: -32, y: -218 },
    twoHandGrip: true,
    swordAngle: -48,
    bladeGlow: 1.0,
    trailBoost: 0.4,
    expr: "battleFierce",
  },
  // 16.02s: SLASH #1 — blazing downward diagonal cleave!
  {
    t: 16.02,
    ease: "expo",
    x: 1065,
    y: 585,
    scaleX: 1.08,
    scaleY: 0.94,
    bodyRot: 18,
    hipX: 12,
    hipY: -120,
    torsoLean: 44,
    headTilt: -22,
    frontFoot: { x: 38, y: -36 },
    backFoot: { x: -62, y: -12 },
    frontFootAng: 32,
    backFootAng: 44,
    frontHand: { x: 96, y: -132 },
    backHand: { x: 76, y: -140 },
    twoHandGrip: true,
    swordAngle: 128,
    bladeGlow: 1.0,
    trailBoost: 1.0,
    expr: "battleFierce",
  },
  // 16.45s: Mid-air reverse flip tuck winding up Slash #2!
  {
    t: 16.45,
    ease: "inOut",
    x: 1040,
    y: 540,
    scaleX: 0.94,
    scaleY: 1.06,
    bodyRot: -170,
    hipX: 0,
    hipY: -116,
    torsoLean: 24,
    headTilt: -10,
    frontFoot: { x: 42, y: -48 },
    backFoot: { x: -34, y: -56 },
    frontFootAng: 40,
    backFootAng: 40,
    frontHand: { x: 84, y: -122 },
    backHand: { x: 66, y: -130 },
    twoHandGrip: true,
    swordAngle: 145,
    bladeGlow: 1.0,
    trailBoost: 0.65,
    expr: "battleFierce",
  },
  // 16.85s: Completes 360° air spin into low wind-up
  {
    t: 16.85,
    ease: "out",
    x: 1070,
    y: 625,
    scaleX: 1,
    scaleY: 1,
    bodyRot: -350,
    hipX: -4,
    hipY: -118,
    torsoLean: 30,
    headTilt: -14,
    frontFoot: { x: 48, y: -18 },
    backFoot: { x: -54, y: -38 },
    frontFootAng: 28,
    backFootAng: 40,
    frontHand: { x: 56, y: -110 },
    backHand: { x: 38, y: -116 },
    twoHandGrip: true,
    swordAngle: 142,
    bladeGlow: 1.0,
    trailBoost: 0.45,
    expr: "battleFierce",
  },
  // 17.12s: SLASH #2 — ferocious rising uppercut cleave across the Warden's armor!
  {
    t: 17.12,
    ease: "expo",
    x: 1110,
    y: 590,
    scaleX: 0.92,
    scaleY: 1.12,
    bodyRot: -368,
    hipX: 8,
    hipY: -126,
    torsoLean: -10,
    headTilt: 6,
    frontFoot: { x: 44, y: -28 },
    backFoot: { x: -58, y: -8 },
    frontFootAng: 22,
    backFootAng: 38,
    frontHand: { x: 82, y: -226 },
    backHand: { x: 64, y: -210 },
    twoHandGrip: true,
    swordAngle: -16,
    bladeGlow: 1.0,
    trailBoost: 1.0,
    expr: "battleFierce",
  },
  // 17.48s: Armor deflection recoil! Knocked backward in mid-air
  {
    t: 17.48,
    ease: "out",
    x: 840,
    y: 660,
    scaleX: 0.96,
    scaleY: 1.04,
    bodyRot: -385,
    hipX: -10,
    hipY: -122,
    torsoLean: -22,
    headTilt: 14,
    frontFoot: { x: 56, y: -10 },
    backFoot: { x: -42, y: -34 },
    frontFootAng: -12,
    backFootAng: 18,
    frontHand: { x: 58, y: -186 },
    backHand: { x: -46, y: -164 },
    twoHandGrip: false,
    swordAngle: 18,
    bladeGlow: 0.75,
    trailBoost: 0.2,
    expr: "shocked",
  },
  // 17.95s: Boots hit the cracked asphalt — deep braking skid squash!
  {
    t: 17.95,
    ease: "in",
    x: 610,
    y: 882,
    scaleX: 1.16,
    scaleY: 0.86,
    bodyRot: -360,
    hipX: -18,
    hipY: -96,
    torsoLean: -18,
    headTilt: 12,
    frontFoot: { x: 74, y: 0 },
    backFoot: { x: -64, y: 0 },
    frontFootAng: -14,
    backFootAng: 0,
    frontHand: { x: 50, y: -144 },
    backHand: { x: -56, y: -158 },
    twoHandGrip: false,
    swordAngle: 26,
    bladeGlow: 0.7,
    trailBoost: 0,
    expr: "determined",
  },
  // 18.65s: Skids to a hard stop at x=450, eyeing the concrete barrier & realizing the rule!
  {
    t: 18.65,
    ease: "out",
    x: 450,
    y: 880,
    scaleX: 1.0,
    scaleY: 1.0,
    bodyRot: -360,
    hipX: -10,
    hipY: -112,
    torsoLean: 4,
    headTilt: -4,
    frontFoot: { x: 64, y: 0 },
    backFoot: { x: -68, y: 0 },
    frontFootAng: 0,
    backFootAng: 0,
    frontHand: { x: 56, y: -152 },
    backHand: { x: -44, y: -144 },
    twoHandGrip: false,
    swordAngle: 24,
    bladeGlow: 0.75,
    trailBoost: 0,
    expr: "determined",
  },
  // 20.1s: Eyes narrow into a sharp tactical smirk ("impossible odds are still 100%")
  {
    t: 20.1,
    ease: "inOut",
    x: 446,
    y: 880,
    bodyRot: -360,
    hipX: -6,
    hipY: -116,
    torsoLean: 10,
    headTilt: -8,
    frontFoot: { x: 62, y: 0 },
    backFoot: { x: -66, y: 0 },
    frontHand: { x: 62, y: -156 },
    backHand: { x: 44, y: -146 },
    twoHandGrip: true,
    swordAngle: 28,
    bladeGlow: 0.9,
    trailBoost: 0,
    expr: "smug",
  },

  // === BEAT 7B: FULL KEYFRAMED SPRINT STRIDE -> QUANTUM-TUNNEL FINISHER (20.8s – 26.2s) ===
  // 20.95s: Explosive sprinter start crouch (blade pulled back behind hip!)
  {
    t: 20.95,
    ease: "in",
    x: 430,
    y: 882,
    scaleX: 1.14,
    scaleY: 0.86,
    bodyRot: -360,
    hipX: 6,
    hipY: -92,
    torsoLean: 46,
    headTilt: -26,
    frontFoot: { x: 44, y: 0 },
    backFoot: { x: -78, y: -6 },
    frontFootAng: 0,
    backFootAng: 26,
    frontHand: { x: -48, y: -134 },
    backHand: { x: 64, y: -158 },
    twoHandGrip: false,
    swordAngle: -102,
    bladeGlow: 1.0,
    trailBoost: 0.3,
    expr: "battleFierce",
  },
  // 21.30s: Sprint Stride 1 (push-off flight)
  {
    t: 21.30,
    ease: "linear",
    x: 525,
    y: 866,
    scaleX: 0.96,
    scaleY: 1.05,
    bodyRot: -360,
    hipX: 12,
    hipY: -118,
    torsoLean: 40,
    headTilt: -20,
    frontFoot: { x: 74, y: -22 },
    backFoot: { x: -76, y: -16 },
    frontFootAng: 14,
    backFootAng: 38,
    frontHand: { x: -56, y: -142 },
    backHand: { x: 66, y: -166 },
    twoHandGrip: false,
    swordAngle: -108,
    bladeGlow: 1.0,
    trailBoost: 0.55,
    expr: "battleFierce",
  },
  // 21.62s: Sprint Stride 2 (contact plant)
  {
    t: 21.62,
    ease: "linear",
    x: 615,
    y: 880,
    scaleX: 1.05,
    scaleY: 0.96,
    bodyRot: -360,
    hipX: 10,
    hipY: -108,
    torsoLean: 42,
    headTilt: -22,
    frontFoot: { x: -16, y: 0 },
    backFoot: { x: 46, y: -32 },
    frontFootAng: 0,
    backFootAng: 24,
    frontHand: { x: -52, y: -138 },
    backHand: { x: 52, y: -158 },
    twoHandGrip: false,
    swordAngle: -104,
    bladeGlow: 1.0,
    trailBoost: 0.65,
    expr: "battleFierce",
  },
  // 21.95s: Sprint Stride 3 (high-speed drive)
  {
    t: 21.95,
    ease: "linear",
    x: 705,
    y: 866,
    scaleX: 0.96,
    scaleY: 1.05,
    bodyRot: -360,
    hipX: 14,
    hipY: -116,
    torsoLean: 44,
    headTilt: -22,
    frontFoot: { x: -78, y: -18 },
    backFoot: { x: 76, y: -20 },
    frontFootAng: 36,
    backFootAng: 12,
    frontHand: { x: -58, y: -144 },
    backHand: { x: 68, y: -168 },
    twoHandGrip: false,
    swordAngle: -110,
    bladeGlow: 1.0,
    trailBoost: 0.75,
    expr: "battleFierce",
  },
  // 22.35s: Sprint Stride 4 + chambering blade horizontally for the quantum thrust!
  {
    t: 22.35,
    ease: "inOut",
    x: 775,
    y: 880,
    scaleX: 1.08,
    scaleY: 0.93,
    bodyRot: -360,
    hipX: 4,
    hipY: -102,
    torsoLean: 34,
    headTilt: -18,
    frontFoot: { x: 58, y: 0 },
    backFoot: { x: -74, y: 0 },
    frontFootAng: 0,
    backFootAng: 14,
    frontHand: { x: -16, y: -164 },
    backHand: { x: -36, y: -162 },
    twoHandGrip: true,
    swordAngle: 86,
    bladeGlow: 1.0,
    bladePhase: 0.25,
    trailBoost: 0.6,
    expr: "battleFierce",
  },
  // 22.88s: PIERCING QUANTUM-TUNNEL THRUST — full extension driving Rift Blade straight THROUGH concrete!
  {
    t: 22.88,
    ease: "expo",
    x: 855,
    y: 880,
    scaleX: 1.12,
    scaleY: 0.92,
    bodyRot: -360,
    hipX: 24,
    hipY: -110,
    torsoLean: 46,
    headTilt: -24,
    frontFoot: { x: 84, y: 0 },
    backFoot: { x: -88, y: 0 },
    frontFootAng: 0,
    backFootAng: 12,
    frontHand: { x: 118, y: -176 },
    backHand: { x: 94, y: -174 },
    twoHandGrip: true,
    swordAngle: 88,
    bladeGlow: 1.0,
    bladePhase: 1.0,
    trailBoost: 1.0,
    expr: "battleFierce",
  },
  // 24.18s: Holding piercing thrust as crystal heart overloads to detonation!
  {
    t: 24.18,
    ease: "linear",
    x: 862,
    y: 880,
    scaleX: 1.06,
    scaleY: 0.96,
    bodyRot: -360,
    hipX: 26,
    hipY: -110,
    torsoLean: 48,
    headTilt: -24,
    frontFoot: { x: 84, y: 0 },
    backFoot: { x: -88, y: 0 },
    frontHand: { x: 120, y: -176 },
    backHand: { x: 96, y: -174 },
    twoHandGrip: true,
    swordAngle: 88,
    bladeGlow: 1.0,
    bladePhase: 1.0,
    trailBoost: 0.85,
    expr: "battleFierce",
  },
  // 24.65s: Shockwave follow-through — Flint steps back slightly as Warden shatters!
  {
    t: 24.65,
    ease: "out",
    x: 825,
    y: 880,
    scaleX: 0.98,
    scaleY: 1.02,
    bodyRot: -360,
    hipX: -4,
    hipY: -120,
    torsoLean: 12,
    headTilt: -4,
    frontFoot: { x: 56, y: 0 },
    backFoot: { x: -64, y: 0 },
    frontHand: { x: 82, y: -168 },
    backHand: { x: 60, y: -158 },
    twoHandGrip: true,
    swordAngle: 52,
    bladeGlow: 0.85,
    bladePhase: 0.2,
    trailBoost: 0.25,
    expr: "determined",
  },

  // === BEAT 8: VICTORIOUS AFTERMATH — BLADE TO SHOULDER (25.6s – 30.0s) ===
  // 25.7s: Flourish lift swinging Rift Blade smoothly up onto his shoulder
  {
    t: 25.7,
    ease: "inOut",
    x: 808,
    y: 880,
    scaleX: 1,
    scaleY: 1,
    bodyRot: -360,
    hipX: 0,
    hipY: -132,
    torsoLean: -4,
    headTilt: 4,
    frontFoot: { x: 36, y: 0 },
    backFoot: { x: -40, y: 0 },
    frontFootAng: 0,
    backFootAng: 0,
    frontHand: { x: 34, y: -214 },
    backHand: { x: -40, y: -124 },
    twoHandGrip: false,
    swordAngle: -48,
    bladeGlow: 0.65,
    bladePhase: 0,
    trailBoost: 0.15,
    expr: "smug",
  },
  {
    t: 30.0,
    ease: "linear",
    x: 808,
    y: 880,
    bodyRot: -360,
    hipX: 0,
    hipY: -132,
    torsoLean: -4,
    headTilt: 4,
    frontFoot: { x: 36, y: 0 },
    backFoot: { x: -40, y: 0 },
    frontHand: { x: 34, y: -214 },
    backHand: { x: -40, y: -124 },
    twoHandGrip: false,
    swordAngle: -48,
    bladeGlow: 0.65,
    bladePhase: 0,
    trailBoost: 0,
    expr: "smug",
  },
];

// Pre-resolve every keyframe into a complete FlintState snapshot so any timestamp interpolates cleanly
const RESOLVED_FLINT: (FlintState & { t: number; ease: EaseKind })[] = (() => {
  let cur: FlintState = { ...BASE_FLINT };
  return FLINT_KEYS.map((k) => {
    cur = {
      ...cur,
      ...k,
      frontFoot: k.frontFoot ?? cur.frontFoot,
      backFoot: k.backFoot ?? cur.backFoot,
      frontHand: k.frontHand ?? cur.frontHand,
      backHand: k.backHand ?? cur.backHand,
    };
    return { ...cur, t: k.t, ease: k.ease ?? "inOut" };
  });
})();

/** Pure deterministic Flint evaluator at any time `t` (enables exact motion-history trails & cape lag!). */
export const sampleFlint = (t: number): FlintState => {
  if (t <= RESOLVED_FLINT[0].t) return RESOLVED_FLINT[0];
  for (let i = 1; i < RESOLVED_FLINT.length; i++) {
    const b = RESOLVED_FLINT[i];
    if (t <= b.t) {
      const a = RESOLVED_FLINT[i - 1];
      if (!a.visible || !b.visible) return t < b.t ? a : b;
      const u = applyEase((t - a.t) / Math.max(1e-5, b.t - a.t), b.ease);
      return {
        visible: true,
        x: mix(a.x, b.x, u),
        y: mix(a.y, b.y, u),
        facing: u < 0.5 ? a.facing : b.facing,
        scaleX: mix(a.scaleX, b.scaleX, u),
        scaleY: mix(a.scaleY, b.scaleY, u),
        bodyRot: mix(a.bodyRot, b.bodyRot, u),
        hipX: mix(a.hipX, b.hipX, u),
        hipY: mix(a.hipY, b.hipY, u),
        torsoLean: mix(a.torsoLean, b.torsoLean, u),
        headTilt: mix(a.headTilt, b.headTilt, u),
        frontFoot: { x: mix(a.frontFoot.x, b.frontFoot.x, u), y: mix(a.frontFoot.y, b.frontFoot.y, u) },
        backFoot: { x: mix(a.backFoot.x, b.backFoot.x, u), y: mix(a.backFoot.y, b.backFoot.y, u) },
        frontFootAng: mix(a.frontFootAng, b.frontFootAng, u),
        backFootAng: mix(a.backFootAng, b.backFootAng, u),
        frontHand: { x: mix(a.frontHand.x, b.frontHand.x, u), y: mix(a.frontHand.y, b.frontHand.y, u) },
        backHand: { x: mix(a.backHand.x, b.backHand.x, u), y: mix(a.backHand.y, b.backHand.y, u) },
        twoHandGrip: u < 0.5 ? a.twoHandGrip : b.twoHandGrip,
        swordAngle: mix(a.swordAngle, b.swordAngle, u),
        bladeGlow: mix(a.bladeGlow, b.bladeGlow, u),
        bladePhase: mix(a.bladePhase, b.bladePhase, u),
        trailBoost: mix(a.trailBoost, b.trailBoost, u),
        expr: u < 0.5 ? a.expr : b.expr,
      };
    }
  }
  return RESOLVED_FLINT[RESOLVED_FLINT.length - 1];
};

/* ============================================================ SHADOW WARDEN KEYFRAME TIMELINE */

export type WardenState = {
  emerge: number;
  x: number;
  y: number;
  torsoTilt: number;
  headPitch: number;
  claw: Vec2;
  offClaw: Vec2;
  heartCrack: number;
  shatter: number;
  rage: number;
  hitFlash: number;
};

type WardenKey = { t: number; ease?: EaseKind } & Partial<WardenState>;

const BASE_WARDEN: WardenState = {
  emerge: 0,
  x: 1320,
  y: 880,
  torsoTilt: 0,
  headPitch: 0,
  claw: { x: -240, y: -220 },
  offClaw: { x: 220, y: -260 },
  heartCrack: 0,
  shatter: 0,
  rage: 0.4,
  hitFlash: 0,
};

const WARDEN_KEYS: WardenKey[] = [
  { t: 0, emerge: 0 },
  { t: 4.5, emerge: 0, x: 1310, y: 920, torsoTilt: 6, claw: { x: -200, y: -180 }, offClaw: { x: 190, y: -210 } },
  // 6.2s: Towering emergence out of the violet Rift, roaring!
  { t: 6.2, ease: "out", emerge: 1, x: 1320, y: 880, torsoTilt: -10, headPitch: -14, claw: { x: -260, y: -340 }, offClaw: { x: 245, y: -330 }, rage: 0.9 },
  // 7.65s: Massive anticipation wind-up — rears back raising giant claw high overhead!
  { t: 7.65, ease: "inOut", x: 1345, y: 870, torsoTilt: 14, headPitch: -18, claw: { x: -220, y: -560 }, offClaw: { x: 260, y: -420 }, rage: 1.0 },
  // 8.42s: CRUSHING DOWNWARD SLAM — lunges forward slamming claw toward Fifth Avenue!
  { t: 8.42, ease: "expo", x: 1265, y: 885, torsoTilt: -22, headPitch: 14, claw: { x: -490, y: -70 }, offClaw: { x: 195, y: -220 }, rage: 1.0 },
  // 9.30s: STOPPED DEAD BY FLINT'S RIFT BLADE! Claw locks right against Flint's blade edge!
  { t: 9.30, ease: "expo", x: 1290, y: 880, torsoTilt: -14, headPitch: 8, claw: { x: -420, y: -165 }, offClaw: { x: 215, y: -260 }, rage: 1.0, hitFlash: 0.85 },
  { t: 10.6, ease: "inOut", x: 1285, y: 880, torsoTilt: -16, headPitch: 10, claw: { x: -425, y: -160 }, offClaw: { x: 210, y: -255 }, hitFlash: 0 },
  // 11.75s: PARRIED UPWARD! Flint flings the massive claw skyward — Warden reels back!
  { t: 11.75, ease: "expo", x: 1355, y: 875, torsoTilt: 16, headPitch: -16, claw: { x: -290, y: -480 }, offClaw: { x: 265, y: -370 }, hitFlash: 0.6 },
  { t: 13.4, ease: "out", x: 1330, y: 880, torsoTilt: -6, headPitch: 4, claw: { x: -275, y: -270 }, offClaw: { x: 225, y: -290 }, hitFlash: 0 },
  // 16.05s: Recoils from Flint's Slash #1 off its obsidian chest armor (armor holds!)
  { t: 16.05, ease: "expo", x: 1350, y: 880, torsoTilt: 10, headPitch: -6, claw: { x: -250, y: -240 }, offClaw: { x: 235, y: -310 }, hitFlash: 0.7 },
  { t: 16.6, ease: "out", x: 1330, y: 880, torsoTilt: -4, headPitch: 2, claw: { x: -285, y: -260 }, hitFlash: 0 },
  // 17.15s: Recoils from Slash #2, then swipes Flint backward!
  { t: 17.15, ease: "expo", x: 1355, y: 880, torsoTilt: 12, headPitch: -8, claw: { x: -240, y: -320 }, hitFlash: 0.75 },
  { t: 17.52, ease: "expo", x: 1295, y: 880, torsoTilt: -18, headPitch: 8, claw: { x: -450, y: -260 }, hitFlash: 0 },
  { t: 19.5, ease: "inOut", x: 1330, y: 880, torsoTilt: -6, headPitch: 4, claw: { x: -290, y: -250 }, offClaw: { x: 230, y: -280 } },
  // 22.90s: QUANTUM-TUNNELED RIFT BLADE PIERCES ITS CRYSTAL HEART!
  { t: 22.90, ease: "inOut", x: 1330, y: 880, torsoTilt: -4, headPitch: 4, claw: { x: -280, y: -270 }, heartCrack: 0.1 },
  { t: 23.20, ease: "expo", x: 1365, y: 872, torsoTilt: 18, headPitch: -24, claw: { x: -240, y: -440 }, offClaw: { x: 280, y: -430 }, heartCrack: 0.65, hitFlash: 0.9, rage: 1.0 },
  { t: 24.18, ease: "in", x: 1380, y: 868, torsoTilt: 24, headPitch: -30, claw: { x: -210, y: -490 }, offClaw: { x: 295, y: -480 }, heartCrack: 1.0, hitFlash: 1.0 },
  // 24.22s -> 25.8s: SHATTERED INTO FLYING CRYSTAL SHARDS!
  { t: 24.22, ease: "linear", shatter: 0.05 },
  { t: 25.8, ease: "expo", x: 1410, y: 860, emerge: 0.1, shatter: 1.0, hitFlash: 0 },
];

const RESOLVED_WARDEN: (WardenState & { t: number; ease: EaseKind })[] = (() => {
  let cur: WardenState = { ...BASE_WARDEN };
  return WARDEN_KEYS.map((k) => {
    cur = { ...cur, ...k, claw: k.claw ?? cur.claw, offClaw: k.offClaw ?? cur.offClaw };
    return { ...cur, t: k.t, ease: k.ease ?? "inOut" };
  });
})();

export const sampleWarden = (t: number): WardenState => {
  if (t <= RESOLVED_WARDEN[0].t) return RESOLVED_WARDEN[0];
  for (let i = 1; i < RESOLVED_WARDEN.length; i++) {
    const b = RESOLVED_WARDEN[i];
    if (t <= b.t) {
      const a = RESOLVED_WARDEN[i - 1];
      const u = applyEase((t - a.t) / Math.max(1e-5, b.t - a.t), b.ease);
      return {
        emerge: mix(a.emerge, b.emerge, u),
        x: mix(a.x, b.x, u),
        y: mix(a.y, b.y, u),
        torsoTilt: mix(a.torsoTilt, b.torsoTilt, u),
        headPitch: mix(a.headPitch, b.headPitch, u),
        claw: { x: mix(a.claw.x, b.claw.x, u), y: mix(a.claw.y, b.claw.y, u) },
        offClaw: { x: mix(a.offClaw.x, b.offClaw.x, u), y: mix(a.offClaw.y, b.offClaw.y, u) },
        heartCrack: mix(a.heartCrack, b.heartCrack, u),
        shatter: mix(a.shatter, b.shatter, u),
        rage: mix(a.rage, b.rage, u),
        hitFlash: mix(a.hitFlash, b.hitFlash, u),
      };
    }
  }
  return RESOLVED_WARDEN[RESOLVED_WARDEN.length - 1];
};

/** Compute Flint's exact world-space shoulder & sword hilt/tip for motion-history trails & cape lag! */
export const flintSwordWorld = (s: FlintState, scale = 1.08): { shoulder: Vec2; hilt: Vec2; tip: Vec2 } => {
  const leanRad = (s.torsoLean * Math.PI) / 180;
  const localShoulder = { x: s.hipX + Math.sin(leanRad) * 84, y: s.hipY - Math.cos(leanRad) * 84 };
  const swRad = (s.swordAngle * Math.PI) / 180;
  const bladeLen = 205;
  const localTip = { x: s.frontHand.x + Math.sin(swRad) * bladeLen, y: s.frontHand.y - Math.cos(swRad) * bladeLen };

  const toWorld = (p: Vec2): Vec2 => {
    const sx = p.x * s.facing * scale * s.scaleX;
    const sy = p.y * scale * s.scaleY;
    const br = (s.bodyRot * Math.PI) / 180;
    const c = Math.cos(br);
    const sn = Math.sin(br);
    return { x: s.x + sx * c - sy * sn, y: s.y + sx * sn + sy * c };
  };
  return {
    shoulder: toWorld(localShoulder),
    hilt: toWorld(s.frontHand),
    tip: toWorld(localTip),
  };
};

export const clampVal = clamp;
