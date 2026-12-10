import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { rift } from "../brand/tokens";
import { JointDrivenEnemy } from "../characters/EnemyRig";
import {
  CombatSlashRibbon,
  FlintRig,
  springFlintPose,
  type FlintPose,
} from "../characters/FlintRig";
import { type StickPose } from "../combat/spline";
import { RiftCamera, type CameraState } from "../engine/camera";
import { clamp, mix, track, useUid } from "../engine/math";
import { RiftRealm25D } from "../environment/RiftRealm25D";
import { SpeedLines } from "../fx/ImpactFrames";
import { ClashSparks } from "../fx/MagicParticles";
import { Letterbox } from "../fx/RiftHUD";
import { GroundDustBurst } from "../fx/StickCombatFX";

const F = (fr: number) => fr / 24;
const FLOOR_Y = 780;
const HERO_SCALE = 1.15;

// Exact bone lengths inside <FlintRig />
const RIG_THIGH = 52;
const RIG_SHIN = 50;
const RIG_HIP_Y = -114;
const RIG_FOOT_SOLE = 12;

/** Exact 2-bone analytical Leg IK for `<FlintRig />` so boots stay locked to FLOOR_Y with 0 slide! */
const solveFlintLegIK = (
  hipX: number,
  hipY: number,
  footX: number,
  footY: number,
  ankleBias = 0,
): { hip: number; knee: number; ankle: number } => {
  const tx = footX - hipX;
  const ty = footY - RIG_FOOT_SOLE - hipY;
  const maxReach = RIG_THIGH + RIG_SHIN - 0.4;
  const d = clamp(Math.hypot(tx, ty), 14, maxReach);
  const cosKnee = clamp((d * d - RIG_THIGH * RIG_THIGH - RIG_SHIN * RIG_SHIN) / (2 * RIG_THIGH * RIG_SHIN), -1, 1);
  const kneeRad = Math.acos(cosKnee);
  const baseRad = Math.atan2(-tx, ty);
  const cosAlpha = clamp((RIG_THIGH * RIG_THIGH + d * d - RIG_SHIN * RIG_SHIN) / (2 * RIG_THIGH * d), -1, 1);
  const alphaRad = Math.acos(cosAlpha);
  const hip = ((baseRad - alphaRad) * 180) / Math.PI;
  const knee = (kneeRad * 180) / Math.PI;
  const ankle = -(hip + knee) + ankleBias;
  return { hip, knee, ankle };
};

const withPlantedFeet = (
  pose: FlintPose,
  frontFoot: { x: number; y: number; ankleBias?: number },
  backFoot: { x: number; y: number; ankleBias?: number },
  hipDropY = 0,
): FlintPose => {
  const hipY = RIG_HIP_Y + hipDropY;
  const fLeg = solveFlintLegIK(11, hipY, frontFoot.x, frontFoot.y, frontFoot.ankleBias ?? 0);
  const bLeg = solveFlintLegIK(-11, hipY, backFoot.x, backFoot.y, backFoot.ankleBias ?? 0);
  return {
    ...pose,
    frontHip: fLeg.hip,
    frontKnee: fLeg.knee,
    frontAnkle: fLeg.ankle,
    backHip: bLeg.hip,
    backKnee: bLeg.knee,
    backAnkle: bLeg.ankle,
  };
};

const smoothstep = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};

const RAD = Math.PI / 180;

/**
 * Exact Forward-Kinematics world coordinates of `<FlintRig />`'s Rift Blade hilt & tip.
 * Guarantees slash trails track the ACTUAL blade path frame-by-frame with zero floating curves!
 */
const getFlintBladeWorld = (
  x: number,
  rigY: number,
  scale: number,
  pose: FlintPose,
  t: number,
): { start: { x: number; y: number }; end: { x: number; y: number }; hilt: { x: number; y: number }; upright: boolean } => {
  const breathY = Math.sin(t * 2.8) * 2.4;
  const breathArm = Math.sin(t * 2.8 - 0.4) * 1.2;
  const hipY = RIG_HIP_Y + breathY;
  const leanRad = pose.torsoLean * RAD;
  const shX = Math.sin(leanRad) * 76 - Math.cos(leanRad) * 21;
  const shY = hipY - Math.cos(leanRad) * 76 - Math.sin(leanRad) * 21;

  const a1 = (pose.frontShoulder - breathArm) * RAD;
  const elX = shX - Math.sin(a1) * 48;
  const elY = shY + Math.cos(a1) * 48;

  const a2 = (pose.frontShoulder - breathArm + pose.frontElbow) * RAD;
  const hX = elX - Math.sin(a2) * 44;
  const hY = elY + Math.cos(a2) * 44;

  // Blade pivot inside front-hand: translate(2, 4) rotate(90 + swordAngle)
  const b0X = hX + 2 * Math.cos(a2) - 4 * Math.sin(a2);
  const b0Y = hY + 2 * Math.sin(a2) + 4 * Math.cos(a2);
  const bRad = a2 + (90 + (pose.swordAngle ?? 0)) * RAD;

  const toWorld = (ly: number) => ({
    x: x + (b0X - ly * Math.sin(bRad)) * scale,
    y: rigY + (b0Y + ly * Math.cos(bRad)) * scale,
  });

  const hilt = toWorld(-20);
  const end = toWorld(-172);
  return { start: hilt, end, hilt, upright: true };
};

/* ============================================================ POSE PRESETS */

// Shot 1: Symmetrical Front View for Hitchcock Vertigo Dolly-Zoom!
const POSE_ZOLLY_CALM: FlintPose = {
  torsoLean: 0,
  headTilt: 0,
  frontShoulder: -24,
  frontElbow: 8,
  backShoulder: 24,
  backElbow: -8,
  frontHip: -10,
  frontKnee: 0,
  backHip: 10,
  backKnee: 0,
  capeFlow: 0.65,
  expression: "determined",
  swordGlow: 0,
  showSword: false,
  openHands: false,
};

const POSE_ZOLLY_SHOCKED: FlintPose = {
  ...POSE_ZOLLY_CALM,
  headTilt: -4,
  frontShoulder: -38,
  frontElbow: 18,
  backShoulder: 38,
  backElbow: -18,
  capeFlow: 1.35,
  expression: "shocked",
};

// Iconic ~60° Up-Forward Rift Blade Guard (used in Shots 2, 3, 6)
const POSE_GUARD_60: FlintPose = withPlantedFeet(
  {
    torsoLean: 13,
    headTilt: -9,
    frontShoulder: -56,
    frontElbow: -42,
    backShoulder: -66,
    backElbow: -38,
    frontHip: 0,
    frontKnee: 0,
    backHip: 0,
    backKnee: 0,
    capeFlow: 1.15,
    expression: "fierce",
    swordGlow: 0.96,
    swordAngle: 38, // exact ~60° up-forward!
    showSword: true,
    openHands: false,
  },
  { x: 46, y: 0 },
  { x: -44, y: 0 },
  14,
);

// Deep Landing Impact Crouch (Shot 6 f280 -> spring into POSE_GUARD_60!)
const POSE_LAND_CROUCH: FlintPose = withPlantedFeet(
  {
    torsoLean: 24,
    headTilt: -14,
    frontShoulder: -42,
    frontElbow: -36,
    backShoulder: 46,
    backElbow: -46,
    frontHip: 0,
    frontKnee: 0,
    backHip: 0,
    backKnee: 0,
    capeFlow: 1.5,
    expression: "fierce",
    swordGlow: 1.0,
    swordAngle: 52,
    showSword: true,
    openHands: false,
  },
  { x: 56, y: 0 },
  { x: -54, y: 0 },
  30,
);

// Shot 5: Airborne Skyward Leap & Overhead Rift Slash!
const POSE_LEAP_RISE: FlintPose = {
  torsoLean: 18,
  headTilt: -12,
  frontShoulder: -146,
  frontElbow: -28,
  backShoulder: 44,
  backElbow: -62,
  frontHip: -54,
  frontKnee: 74,
  backHip: 28,
  backKnee: 46,
  frontAnkle: 18,
  backAnkle: 26,
  capeFlow: 1.55,
  expression: "fierce",
  swordGlow: 1.0,
  swordAngle: -16,
  showSword: true,
  openHands: false,
};

const POSE_LEAP_SLASH: FlintPose = {
  torsoLean: 28,
  headTilt: -18,
  frontShoulder: -68,
  frontElbow: -14,
  backShoulder: 62,
  backElbow: -72,
  frontHip: -38,
  frontKnee: 56,
  backHip: 44,
  backKnee: 26,
  frontAnkle: 14,
  backAnkle: 22,
  capeFlow: 1.7,
  expression: "fierce",
  swordGlow: 1.0,
  swordAngle: 44,
  showSword: true,
  openHands: false,
};

/** Helper to construct a grounded Dark Spearman StickPose at any world X facing left (-1) */
const makeEnemyStandPose = (x: number, t: number, spearLift = 0): StickPose => {
  const breathe = Math.sin(t * 2.6) * 2.2;
  return {
    x,
    y: FLOOR_Y,
    facing: -1,
    pelvisY: -110 + breathe * 0.6,
    bodyRot: 0,
    lowerSpine: 14 + breathe * 0.4,
    upperSpine: 6,
    headTilt: -10,
    thighF: 28,
    kneeF: 30,
    thighB: -28,
    kneeB: 18,
    armF: 44 + spearLift * 28,
    elbowF: 36,
    armB: -14 + spearLift * 18,
    elbowB: 42,
    weaponWorldLocalDeg: 46 - spearLift * 22,
    weaponSlide: 18,
  };
};

/**
 * Step 7 — Advanced 2.5D Camera Moves Showcase (336 frames @ 24 fps = 14.00s).
 *
 * 6 Distinct Cinema Camera Techniques in our 7-layer 2.5D Rift Realms World:
 *  1. Shot 1 (f0–f54):    Hitchcock Vertigo Dolly-Zoom ("Zolly") — Flint invariant while Rift Portal & floating islands loom huge!
 *  2. Shot 2 (f54–f108):  Blistering 10-Frame Whip-Pan Reveal — motion-smear pan across the 2.5D sky-bridge from Flint to Dark Spearman!
 *  3. Shot 3 (f108–f166): Over-The-Shoulder (OTS) Duel Framing + Live Rack-Focus Swap (Flint sharp -> Foreground Spearman sharp)!
 *  4. Shot 4 (f166–f224): Low-Angle High-Speed Chase Cam — racing beside Flint's blazing Rift Dash with ghosts, dust & parallax pillars!
 *  5. Shot 5 (f224–f280): Worm's-Eye Skyward Leap & Aerial Arc Follow Cam — bridge plunges below while Fractured Moon sweeps behind Flint!
 *  6. Shot 6 (f280–f336): Heavy Landing Shake + 2.5D Orbital Standoff Arc-Dolly & Counter-Zolly between Flint and Dark Spearman!
 */
export const Flint25DCameraMovesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUid();
  const t = frame / fps;

  const shot =
    frame < 54
      ? 1
      : frame < 108
        ? 2
        : frame < 166
          ? 3
          : frame < 224
            ? 4
            : frame < 280
              ? 5
              : 6;

  /* ======================== CHARACTER BLOCKING PER SHOT ======================== */
  let flintX = 960;
  let flintY = FLOOR_Y;
  let flintView: "side" | "front" = "side";
  let flintPose: FlintPose = POSE_GUARD_60;
  let flintHipDrop = 14;
  let flintVelX = 0;
  let showEnemyHero = false;
  let enemyX = 1440;
  let enemySpearLift = 0;
  let enemyEyeFlare = 0.7;

  // Dash chase ghosts (Shot 4)
  const chaseGhosts: { x: number; y: number; pose: FlintPose; opacity: number }[] = [];

  if (shot === 1) {
    // Shot 1: Vertigo Dolly-Zoom (Front View, centered!)
    flintX = 960;
    flintY = FLOOR_Y;
    flintView = "front";
    flintHipDrop = 0;
    flintPose = frame < 22 ? POSE_ZOLLY_CALM : springFlintPose(POSE_ZOLLY_CALM, POSE_ZOLLY_SHOCKED, frame, fps, 22);
  } else if (shot === 2) {
    // Shot 2: Whip-Pan from Flint (x=580) to Dark Spearman (x=1440)
    flintX = 580;
    flintY = FLOOR_Y;
    flintHipDrop = 14;
    flintPose = POSE_GUARD_60;
    showEnemyHero = true;
    enemyX = 1440;
    enemySpearLift = frame >= 82 ? clamp((frame - 82) / 14) * 0.55 : 0;
    enemyEyeFlare = frame >= 78 ? 1.0 : 0.65;
  } else if (shot === 3) {
    // Shot 3: Over-The-Shoulder Duel + Rack-Focus Swap (Flint at x=750 on hero plane; Spearman huge on foreground Plane 5!)
    flintX = 750;
    flintY = FLOOR_Y;
    flintHipDrop = 14;
    flintPose =
      frame < 118
        ? { ...POSE_GUARD_60, expression: "determined", swordGlow: 0.75 }
        : springFlintPose(
            { ...POSE_GUARD_60, expression: "determined", swordGlow: 0.75, capeFlow: 0.85 },
            { ...POSE_GUARD_60, expression: "fierce", swordGlow: 1.0, capeFlow: 1.35 },
            frame,
            fps,
            118,
          );
    showEnemyHero = false; // Rendered close to lens on foreground Plane 5!
  } else if (shot === 4) {
    // Shot 4: Low-Angle High-Speed Chase Cam (Flint Blazing Rift Dash from x=380 -> 1340!)
    const uDash = clamp((frame - 166) / 56);
    const easeDash = Math.pow(uDash, 0.92);
    flintX = mix(380, 1340, easeDash);
    flintVelX = 22;
    flintY = FLOOR_Y;

    // Fast driving anime sprint strides with IK-grounded stance feet + aerodynamic dash lean!
    const dist = flintX - 380;
    const cycleLen = 210;
    const stepAmpRig = (cycleLen * 0.28) / HERO_SCALE;
    const cyc = dist / cycleLen;

    const buildDashPose = (cVal: number): { pose: FlintPose; hipDrop: number } => {
      const uc = cVal - Math.floor(cVal);
      let ffx: number;
      let ffy: number;
      let bfx: number;
      let bfy: number;
      if (uc < 0.5) {
        const p = uc * 2;
        ffx = mix(stepAmpRig, -stepAmpRig, p);
        ffy = 0;
        bfx = mix(-stepAmpRig, stepAmpRig, smoothstep(p));
        bfy = -Math.sin(p * Math.PI) * 34;
      } else {
        const p = (uc - 0.5) * 2;
        bfx = mix(stepAmpRig, -stepAmpRig, p);
        bfy = 0;
        ffx = mix(-stepAmpRig, stepAmpRig, smoothstep(p));
        ffy = -Math.sin(p * Math.PI) * 34;
      }
      const hd = 24 + Math.cos(cVal * Math.PI * 4) * 5;
      const pPose = withPlantedFeet(
        {
          torsoLean: 30,
          headTilt: -22,
          frontShoulder: 38, // Blade swept dramatically BACK while dashing forward!
          frontElbow: -16,
          backShoulder: -48 + Math.sin(cVal * Math.PI * 2) * 24,
          backElbow: -66,
          frontHip: 0,
          frontKnee: 0,
          backHip: 0,
          backKnee: 0,
          capeFlow: 1.75,
          expression: "fierce",
          swordGlow: 1.0,
          swordAngle: 88,
          showSword: true,
          openHands: false,
        },
        { x: ffx, y: ffy },
        { x: bfx, y: bfy },
        hd,
      );
      return { pose: pPose, hipDrop: hd };
    };

    const curDash = buildDashPose(cyc);
    flintPose = curDash.pose;
    flintHipDrop = curDash.hipDrop;

    // 3 Golden/Violet Afterimage Ghosts trailing behind Flint's high-speed dash!
    [1, 2, 3].forEach((lag) => {
      const lagX = flintX - lag * 44;
      const lagCyc = Math.max(0, (lagX - 380) / cycleLen);
      const gd = buildDashPose(lagCyc);
      chaseGhosts.push({
        x: lagX,
        y: FLOOR_Y + gd.hipDrop * HERO_SCALE,
        pose: gd.pose,
        opacity: 0.42 - lag * 0.1,
      });
    });
  } else if (shot === 5) {
    // Shot 5: Worm's-Eye Skyward Rift Leap & Aerial Slash!
    // Launches from x = 640 and lands CONTINUOUSLY at x = 1000 (matching Shot 6's exact landing spot, zero teleport!)
    const uLeap = clamp((frame - 224) / 56);
    flintX = mix(640, 1000, uLeap);
    // High dramatic parabolic vault peaking at y = 415 (365 px above sky-bridge!)
    const arcH = Math.sin(uLeap * Math.PI);
    flintY = FLOOR_Y - arcH * 365;
    flintHipDrop = 0;
    flintVelX = 12;
    flintPose = frame < 250 ? POSE_LEAP_RISE : springFlintPose(POSE_LEAP_RISE, POSE_LEAP_SLASH, frame, fps, 250);
    showEnemyHero = true;
    enemyX = 1380;
    enemySpearLift = 0.65;
    enemyEyeFlare = 0.95;
  } else {
    // Shot 6: Heavy Landing + 2.5D Orbital Standoff Arc-Dolly!
    flintX = 1000;
    flintY = FLOOR_Y;
    flintPose = frame < 284 ? POSE_LAND_CROUCH : springFlintPose(POSE_LAND_CROUCH, POSE_GUARD_60, frame, fps, 284);
    flintHipDrop = frame < 284 ? 30 : mix(30, 14, clamp((frame - 284) / 14));
    showEnemyHero = true;
    enemyX = 1380;
    enemySpearLift = 0.35 + Math.sin(t * 2.2) * 0.08;
    enemyEyeFlare = 0.95;
  }

  const rigY = flintY + flintHipDrop * HERO_SCALE;

  /* ======================== ADVANCED 6-SHOT CAMERA ENGINE ======================== */
  let camX = 960;
  let camY = 540;
  let camZoom = 1.0;
  let camRoll = 0;
  let camShake = 0;
  let camHandheld = 0.3;
  let camZolly = 0;
  let bgBlur = 1.0;
  let midBlur = 0.4;
  let heroBlur = 0;
  let fgBlur = 5.5;
  let portalX = 1580;
  let portalY = 462;
  let portalSurge = 0.3;
  let whipStrength = 0;

  if (shot === 1) {
    // SHOT 1: HITCHCOCK VERTIGO DOLLY-ZOOM ("ZOLLY")!
    // Center the towering Rift Portal right behind Flint so it swells massively behind his shoulders while Flint stays locked in size!
    portalX = 960;
    portalY = 472;
    camX = 960;
    camY = 582;
    camZoom = 1.38;
    camZolly = track(t, [
      [F(0), -0.22],
      [F(10), -0.18, "inOut"],
      [F(46), 0.72, "expo"],
      [F(54), 0.76, "out"],
    ]);
    camRoll = track(t, [
      [F(0), 0],
      [F(46), -2.2, "inOut"],
      [F(54), -2.4],
    ]);
    portalSurge = track(t, [
      [F(0), 0.18],
      [F(24), 0.55, "inOut"],
      [F(48), 0.95, "expo"],
    ]);
    bgBlur = track(t, [
      [F(0), 1.4],
      [F(54), 3.4, "inOut"],
    ]);
    midBlur = 0.6;
    fgBlur = 7.0;
    camHandheld = 0.25;
  } else if (shot === 2) {
    // SHOT 2: BLISTERING 10-FRAME WHIP-PAN REVEAL (Flint -> Dark Spearman!)
    camX = track(t, [
      [F(54), 595],
      [F(69), 602, "inOut"],
      [F(79), 1478, "expo"], // Blistering whip-pan with overshoot!
      [F(86), 1418, "out"], // Crisp elastic settle right on Dark Spearman!
      [F(108), 1408, "out"],
    ]);
    camY = track(t, [
      [F(54), 584],
      [F(74), 572, "inOut"],
      [F(86), 582, "out"],
      [F(108), 576, "out"],
    ]);
    camZoom = track(t, [
      [F(54), 1.44],
      [F(69), 1.48, "inOut"],
      [F(75), 1.16, "out"], // Brief whip-pan zoom-dip amplifies lateral speed!
      [F(82), 1.48, "expo"],
      [F(108), 1.54, "out"],
    ]);
    camRoll = track(t, [
      [F(54), -1.0],
      [F(74), 3.4, "expo"],
      [F(85), 1.6, "out"],
      [F(108), 1.4],
    ]);
    // Directional whip-pan speed smear right across frames 70..79
    if (frame >= 70 && frame <= 79) {
      whipStrength = Math.sin(((frame - 70) / 9) * Math.PI);
    }
    if (frame >= 80 && frame <= 86) {
      camShake = (1 - (frame - 80) / 6) * 6;
    }
    bgBlur = 2.4 + whipStrength * 5;
    midBlur = 1.0 + whipStrength * 4;
    fgBlur = 6.5 + whipStrength * 6;
    portalSurge = frame >= 80 ? 0.72 : 0.3;
  } else if (shot === 3) {
    // SHOT 3: OVER-THE-SHOULDER (OTS) DUEL FRAMING + LIVE RACK-FOCUS SWAP!
    camX = track(t, [
      [F(108), 905],
      [F(166), 935, "inOut"],
    ]);
    camY = track(t, [
      [F(108), 580],
      [F(166), 572, "inOut"],
    ]);
    camZoom = track(t, [
      [F(108), 1.3],
      [F(166), 1.38, "inOut"],
    ]);
    camRoll = track(t, [
      [F(108), -0.8],
      [F(166), 0.8, "inOut"],
    ]);
    // Rack-Focus Pull: f108..f132 Flint razor-sharp / fg Spearman blurred -> f132..f152 pulls focus onto fg Spearman!
    const rackP = smoothstep((frame - 132) / 18);
    heroBlur = mix(0, 5.2, rackP);
    fgBlur = mix(8.5, 0.35, rackP);
    midBlur = mix(2.2, 6.2, rackP);
    bgBlur = mix(4.2, 8.2, rackP);
    camHandheld = 0.22;
  } else if (shot === 4) {
    // SHOT 4: LOW-ANGLE HIGH-SPEED CHASE CAM!
    camX = flintX + 110;
    camY = track(t, [
      [F(166), 634],
      [F(196), 610, "inOut"],
      [F(224), 618, "out"],
    ]);
    camZoom = track(t, [
      [F(166), 1.24],
      [F(194), 1.34, "inOut"],
      [F(224), 1.28, "out"],
    ]);
    camRoll = -3.8; // Aggressive kinetic chase tilt!
    camShake = 2.6;
    camHandheld = 0.55;
    bgBlur = 2.8;
    midBlur = 1.4;
    fgBlur = 7.2;
  } else if (shot === 5) {
    // SHOT 5: WORM'S-EYE SKYWARD LEAP & AERIAL ARC FOLLOW CAM (hands off continuously into Shot 6 at x = 1120!)
    camX = mix(840, 1120, smoothstep((frame - 224) / 56));
    camY = track(t, [
      [F(224), 630],
      [F(250), 368, "out"], // Tilts high into the sky with the Fractured Moon & floating islands behind Flint!
      [F(280), 596, "inOut"],
    ]);
    camZoom = track(t, [
      [F(224), 1.32],
      [F(250), 1.02, "out"], // Pulls wide at the aerial apex so bridge plunges far below!
      [F(280), 1.04, "inOut"],
    ]);
    camRoll = track(t, [
      [F(224), -3.6],
      [F(252), 4.4, "inOut"], // Sweeping aerial horizon roll through the slash apex!
      [F(280), -2.2, "out"],
    ]);
    bgBlur = 0.8;
    midBlur = 0.3;
    fgBlur = 5.0;
    camHandheld = 0.38;
  } else {
    // SHOT 6: HEAVY LANDING IMPACT + 2.5D ORBITAL STANDOFF ARC-DOLLY & COUNTER-ZOLLY!
    camX = track(t, [
      [F(280), 1120],
      [F(336), 1190, "out"],
    ]);
    camY = track(t, [
      [F(280), 596],
      [F(336), 524, "out"],
    ]);
    camZoom = track(t, [
      [F(280), 1.04],
      [F(336), 1.24, "out"],
    ]);
    camZolly = track(t, [
      [F(280), 0],
      [F(336), 0.24, "out"], // Compresses the glowing Rift Portal right between both rivals!
    ]);
    camRoll = track(t, [
      [F(280), -2.2],
      [F(336), 1.4, "inOut"],
    ]);
    if (frame >= 280 && frame <= 291) {
      camShake = (1 - (frame - 280) / 11) * 12;
    }
    bgBlur = 1.2;
    midBlur = 0.4;
    fgBlur = 5.2;
    portalSurge = 0.65;
  }

  const cam: CameraState = {
    x: camX,
    y: camY,
    zoom: camZoom,
    roll: camRoll,
    shake: camShake,
    handheld: camHandheld,
    zolly: camZolly,
  };

  // Hero-plane Dark Spearman pose (Shots 2, 5, 6)
  const enemyPoseHero = makeEnemyStandPose(enemyX, t, enemySpearLift);

  // Foreground Over-The-Shoulder Dark Spearman (Shot 3 on Plane 5, depth = 1.34!)
  // IMPORTANT: Render JointDrivenEnemy at native HERO_SCALE (1.15) inside a uniform 2D SVG scale(2.05)
  // so head, armor, limbs, and proportions scale UNIFORMLY instead of stretching bone lengths thin!
  const otsEnemyPose: StickPose = {
    x: 0,
    y: 0,
    facing: -1,
    pelvisY: -110,
    bodyRot: 0,
    lowerSpine: 12 + Math.sin(t * 2.2) * 1.4,
    upperSpine: 6,
    headTilt: -10,
    thighF: 24,
    kneeF: 26,
    thighB: -22,
    kneeB: 18,
    armF: 44,
    elbowF: 36,
    armB: -16,
    elbowB: 38,
    weaponWorldLocalDeg: 44 + Math.sin(t * 2.2) * 2.2,
    weaponSlide: 22,
  };

  const otsNode =
    shot === 3 ? (
      <g transform="translate(1310 1130) scale(2.05)">
        <JointDrivenEnemy
          pose={otsEnemyPose}
          t={t}
          velocity={{ x: 0, y: 0 }}
          scale={HERO_SCALE}
          eyeFlare={1.0}
          spearGlow={1.0}
          uid={`${u}-ots-enemy`}
        />
      </g>
    ) : null;

  // Exact blade-tracked sub-frame slash trail during Shot 5's actual swing (f250+, ZERO premature arc!)
  const leapBladeHistory =
    shot === 5 && frame >= 251 && frame <= 272
      ? Array.from({ length: 8 }, (_, k) => {
          const sf = Math.max(250, frame - k * 0.42);
          const su = clamp((sf - 224) / 56);
          const sx = mix(640, 1000, su);
          const sy = FLOOR_Y - Math.sin(su * Math.PI) * 365;
          const sp = springFlintPose(POSE_LEAP_RISE, POSE_LEAP_SLASH, sf, fps, 250);
          return getFlintBladeWorld(sx, sy, HERO_SCALE, sp, sf / fps);
        })
      : [];

  return (
    <AbsoluteFill style={{ background: "#060414", overflow: "hidden" }}>
      <RiftCamera cam={cam} t={t}>
        <RiftRealm25D
          t={t}
          bgBlur={bgBlur}
          midBlur={midBlur}
          heroBlur={heroBlur}
          fgBlur={fgBlur}
          hideDefaultFgPillars={shot === 3 || shot === 1}
          foregroundExtra={otsNode}
          portalX={portalX}
          portalY={portalY}
          portalSurge={portalSurge}
          windX={shot === 4 ? 140 : shot === 2 && whipStrength > 0.1 ? 260 : 54}
        >
          {/* Clipped wet-stone reflections on the obsidian walkway */}
          <defs>
            <clipPath id={`${u}-refl-clip`}>
              <rect x={-650} y={778} width={3300} height={42} />
            </clipPath>
          </defs>
          {flintY >= FLOOR_Y - 30 ? (
            <g clipPath={`url(#${u}-refl-clip)`} opacity={0.24}>
              <g transform={`translate(0 ${FLOOR_Y}) scale(1 -0.28) translate(0 ${-FLOOR_Y})`}>
                <FlintRig
                  x={flintX}
                  y={rigY}
                  view={flintView}
                  facing={1}
                  scale={HERO_SCALE}
                  pose={flintPose}
                  velocityX={flintVelX}
                  uid={`${u}-flint-refl`}
                />
              </g>
            </g>
          ) : null}

          {/* Contact shadows (scale down smoothly as Flint leaps skyward in Shot 5!) */}
          <ellipse
            cx={flintX}
            cy={FLOOR_Y + 3}
            rx={(flintView === "front" ? 68 : 82) * clamp(1 - (FLOOR_Y - flintY) / 480, 0.35, 1)}
            ry={14 * clamp(1 - (FLOOR_Y - flintY) / 480, 0.35, 1)}
            fill="#090617"
            opacity={0.72 * clamp(1 - (FLOOR_Y - flintY) / 440, 0.25, 1)}
          />
          {showEnemyHero ? (
            <ellipse cx={enemyX} cy={FLOOR_Y + 3} rx={86} ry={14} fill="#090617" opacity={0.72} />
          ) : null}

          {/* Shot 4 Chase Cam: Blazing Gold/Violet Dash Afterimage Ghosts! */}
          {chaseGhosts.map((g, idx) => (
            <g key={idx} opacity={g.opacity} style={{ mixBlendMode: "screen" }}>
              <FlintRig
                x={g.x}
                y={g.y}
                view="side"
                facing={1}
                scale={HERO_SCALE}
                pose={g.pose}
                velocityX={flintVelX}
                enableIdle={false}
                uid={`${u}-ghost-${idx}`}
              />
            </g>
          ))}

          {/* Shot 4 & Shot 6 Ground Dust Bursts */}
          {shot === 4 ? (
            <>
              {[170, 182, 194, 206, 218].map((df, idx) => {
                const p = (frame - df) / 11;
                if (p < 0 || p > 1) return null;
                const dx = mix(380, 1340, Math.pow(clamp((df - 166) / 56), 0.92));
                return <GroundDustBurst key={idx} x={dx - 24} y={FLOOR_Y} progress={p} dir={-1} intensity={1.1} seed={idx + 1} />;
              })}
            </>
          ) : null}
          {shot === 6 && frame >= 280 && frame <= 298 ? (
            <GroundDustBurst x={flintX} y={FLOOR_Y} progress={(frame - 280) / 18} dir={0} intensity={1.55} seed={99} />
          ) : null}

          {/* Shot 5: Exact Blade-Tracked Tapered Slash Ribbon (computed directly from Flint's FK blade tip & hilt!) */}
          {leapBladeHistory.length >= 2 ? (
            <CombatSlashRibbon
              pose={{
                x: flintX,
                y: flintY,
                facing: 1,
                pelvisY: -114,
                bodyRot: 0,
                lowerSpine: 0,
                upperSpine: 0,
                headTilt: 0,
                thighF: 0,
                kneeF: 0,
                thighB: 0,
                kneeB: 0,
                armF: 0,
                elbowF: 0,
                armB: 0,
                elbowB: 0,
                weaponWorldLocalDeg: 0,
                weaponSlide: 0,
              }}
              subHistory={leapBladeHistory}
              coreColor="#FFF3B0"
              midColor="#FFB020"
              outerColor="#A855F7"
              gradId={`${u}-leap-ribbon`}
            />
          ) : null}

          {/* HERO MODULAR CEL-SHADED FLINT */}
          <FlintRig
            x={flintX}
            y={rigY}
            view={flintView}
            facing={1}
            scale={HERO_SCALE}
            pose={flintPose}
            velocityX={flintVelX}
            uid={`${u}-flint`}
          />

          {/* HERO-PLANE DARK SPEARMAN (Shots 2, 5, 6) */}
          {showEnemyHero ? (
            <JointDrivenEnemy
              pose={enemyPoseHero}
              t={t}
              velocity={{ x: 0, y: 0 }}
              scale={HERO_SCALE}
              eyeFlare={enemyEyeFlare}
              spearGlow={0.96}
              uid={`${u}-enemy`}
            />
          ) : null}

          {/* Shot 6 Landing Spark Surge */}
          {shot === 6 ? (
            <ClashSparks
              t={t}
              bursts={[
                {
                  at: F(280),
                  x: flintX,
                  y: FLOOR_Y - 16,
                  count: 22,
                  radius: 240,
                  duration: 0.65,
                  color: rift.solarGoldLight,
                  secondary: rift.arcaneVioletLight,
                  seed: 88,
                },
              ]}
            />
          ) : null}
        </RiftRealm25D>
      </RiftCamera>

      {/* Shot 2: Soft Optical Horizontal Whip-Pan Motion Blur Smear Streaks */}
      {whipStrength > 0.04 ? (
        <AbsoluteFill style={{ pointerEvents: "none", opacity: whipStrength * 0.58, mixBlendMode: "screen" }}>
          <svg viewBox="0 0 1920 1080" width="100%" height="100%" preserveAspectRatio="none">
            <defs>
              <filter id={`${u}-whip-blur`} x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="28 3" />
              </filter>
              <linearGradient id={`${u}-whip-grad`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#A855F7" stopOpacity={0} />
                <stop offset="28%" stopColor="#A855F7" stopOpacity={0.75} />
                <stop offset="56%" stopColor="#FFF3B0" stopOpacity={0.95} />
                <stop offset="82%" stopColor="#FFB020" stopOpacity={0.65} />
                <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
              </linearGradient>
            </defs>
            <g filter={`url(#${u}-whip-blur)`}>
              {Array.from({ length: 14 }, (_, i) => {
                const y = 110 + i * 68 + (i % 3) * 14;
                const h = 8 + (i % 4) * 7;
                const xOff = ((i * 237) % 420) - 210;
                return <rect key={i} x={xOff} y={y} width={1920} height={h} fill={`url(#${u}-whip-grad)`} opacity={0.32 + (i % 3) * 0.16} />;
              })}
            </g>
          </svg>
        </AbsoluteFill>
      ) : null}

      {/* Shot 4 Chase Cam: High-Speed Radial Anime Speed Lines! */}
      {shot === 4 ? (
        <SpeedLines t={t} intensity={0.78} cx={1060} cy={580} color={rift.solarGoldLight} />
      ) : null}

      {/* Cinematic Vignette & Widescreen Letterbox */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "radial-gradient(ellipse at 52% 48%, transparent 56%, rgba(6,4,20,0.52) 100%)",
        }}
      />
      <Letterbox amount={0.9} />
    </AbsoluteFill>
  );
};
