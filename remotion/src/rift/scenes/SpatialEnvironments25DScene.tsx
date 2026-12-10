import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  FlintRig,
  springFlintPose,
  type FlintPose,
} from "../characters/FlintRig";
import { RiftCamera, type CameraState } from "../engine/camera";
import { clamp, mix, track, useUid } from "../engine/math";
import {
  ArcaneLoftRoom25D,
  GlassObservatoryAtrium25D,
  SkyscraperRooftop25D,
} from "../environment";
import { Letterbox } from "../fx/RiftHUD";

const F = (fr: number) => fr / 24;
const HERO_SCALE = 1.15;

const RIG_THIGH = 52;
const RIG_SHIN = 50;
const RIG_HIP_Y = -114;
const RIG_FOOT_SOLE = 12;

/** Exact 2-bone analytical Leg IK for `<FlintRig />` (0 floating feet, 0 floor slide!) */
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

/* ============================================================ POSE PRESETS */

const POSE_LOFT_AWE: FlintPose = withPlantedFeet(
  {
    torsoLean: -2,
    headTilt: -10,
    frontShoulder: 16, // Near left arm hangs naturally alongside left hip under purple collar!
    frontElbow: -14,
    backShoulder: -24, // Far right arm hangs naturally on forward side of torso!
    backElbow: -10,
    frontHip: 0,
    frontKnee: 0,
    backHip: 0,
    backKnee: 0,
    capeFlow: 0.2,
    expression: "awe",
    swordGlow: 0,
    showSword: false,
    openHands: true, // Articulated 5-digit animated fingers opening gently in wonder!
    frontHandGesture: "relaxed",
    backHandGesture: "relaxed",
  },
  { x: 28, y: 0 },
  { x: -26, y: 0 },
  3,
);

const POSE_ROOF_LOOKOUT: FlintPose = withPlantedFeet(
  {
    torsoLean: 6,
    headTilt: -6,
    frontShoulder: -24,
    frontElbow: -30,
    backShoulder: 22,
    backElbow: -20,
    frontHip: 0,
    frontKnee: 0,
    backHip: 0,
    backKnee: 0,
    capeFlow: 1.35, // High-altitude rooftop wind!
    expression: "determined",
    swordGlow: 0.65,
    swordAngle: 64,
    showSword: true,
    openHands: false,
  },
  { x: 34, y: 0 },
  { x: -30, y: 0 },
  5,
);

const POSE_ROOF_GUARD60: FlintPose = withPlantedFeet(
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
    capeFlow: 1.55,
    expression: "fierce",
    swordGlow: 1.0,
    swordAngle: 38, // exact ~60° up-forward hero guard!
    showSword: true,
    openHands: false,
  },
  { x: 42, y: 0 },
  { x: -40, y: 0 },
  12,
);

const POSE_OBS_FRONT_DET: FlintPose = {
  torsoLean: 0,
  headTilt: -2,
  frontShoulder: -24,
  frontElbow: 8,
  backShoulder: 24,
  backElbow: -8,
  frontHip: -10,
  frontKnee: 0,
  backHip: 10,
  backKnee: 0,
  capeFlow: 0.45,
  expression: "determined",
  swordGlow: 0,
  showSword: false,
  openHands: false,
};

const POSE_OBS_FRONT_SMIRK: FlintPose = {
  ...POSE_OBS_FRONT_DET,
  headTilt: -4,
  frontShoulder: -38,
  frontElbow: 24,
  backShoulder: 38,
  backElbow: -24,
  capeFlow: 0.85,
  expression: "smirk",
};

/**
 * Step 9 — 3 Non-Bridge Spatial 2.5D Environments Showcase (300 frames @ 24 fps = 12.50s).
 *
 * Breaks completely out of the flat horizontal bridge layout with 3 distinct spatial worlds:
 *  - World 1 (f0–f100):   Flint's Skyline Loft Bedroom  — Indoor room with REAL parallax city outside the panoramic window!
 *  - World 2 (f100–f200): 40-Story Skyscraper Rooftop   — Elevated corner parapet perch overlooking a plunging sunset skyline!
 *  - World 3 (f200–f300): Grand Starlight Glass Dome    — High crane past a spinning golden Ceiling Orrery onto celestial marble!
 */
export const SpatialEnvironments25DScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUid();
  const t = frame / fps;

  const world = frame < 100 ? 1 : frame < 200 ? 2 : 3;
  const lf = frame - (world - 1) * 100; // 0..99 inside active world
  const lt = lf / fps;

  let flintX = 960;
  let floorY = 780;
  let flintView: "side" | "front" = "side";
  let pose: FlintPose = POSE_LOFT_AWE;
  let hipDrop = 3;
  let velX = 0;

  if (world === 1) {
    // World 1 (Skyline Loft Bedroom): Flint paces casually across the woven rug (1 full IK foot-locked cycle = 176 px) then looks up in awe!
    floorY = 780;
    const walkU = smoothstep(lf / 64);
    const prevU = smoothstep(Math.max(0, lf - 1) / 64);
    const walkDist = 176; // 1 exact cycle -> zero start/end pop!
    flintX = 790 + walkU * walkDist;
    velX = (walkU - prevU) * walkDist;

    if (lf <= 64) {
      const cycleLen = 176;
      const stepAmpRig = (cycleLen * 0.25) / HERO_SCALE;
      const cyc = (walkU * walkDist) / cycleLen;
      const uCyc = cyc - Math.floor(cyc);
      const walkEnergy = Math.sin(walkU * Math.PI);

      let ffx: number;
      let ffy: number;
      let bfx: number;
      let bfy: number;
      if (uCyc < 0.5) {
        const p = uCyc * 2;
        ffx = mix(stepAmpRig, -stepAmpRig, p);
        ffy = 0;
        bfx = mix(-stepAmpRig, stepAmpRig, smoothstep(p));
        bfy = -Math.sin(p * Math.PI) * 20 * walkEnergy;
      } else {
        const p = (uCyc - 0.5) * 2;
        bfx = mix(stepAmpRig, -stepAmpRig, p);
        bfy = 0;
        ffx = mix(-stepAmpRig, stepAmpRig, smoothstep(p));
        ffy = -Math.sin(p * Math.PI) * 20 * walkEnergy;
      }

      hipDrop = 6 + Math.cos(cyc * Math.PI * 4) * 3.5 * walkEnergy;
      const armSwing = Math.sin(cyc * Math.PI * 2) * 18 * walkEnergy;
      pose = withPlantedFeet(
        {
          torsoLean: 3 + 4 * walkEnergy,
          headTilt: -4,
          frontShoulder: 14 - armSwing, // Near left arm swings naturally at left side!
          frontElbow: -16,
          backShoulder: -20 + armSwing, // Far right arm swings naturally on forward side!
          backElbow: -14,
          frontHip: 0,
          frontKnee: 0,
          backHip: 0,
          backKnee: 0,
          capeFlow: 0.22 + walkEnergy * 0.25,
          expression: "determined",
          swordGlow: 0,
          showSword: false,
          openHands: true,
        },
        { x: ffx, y: ffy },
        { x: bfx, y: bfy },
        hipDrop,
      );
    } else {
      hipDrop = 3;
      pose = springFlintPose(
        { ...POSE_LOFT_AWE, expression: "determined", headTilt: -2 },
        POSE_LOFT_AWE,
        lf,
        fps,
        64,
      );
    }
  } else if (world === 2) {
    // World 2 (40-Story Skyscraper Rooftop): Flint perched heroically on the ELEVATED right parapet corner ledge (y = 708!)
    flintX = 1365;
    floorY = 708;
    pose = lf < 48 ? POSE_ROOF_LOOKOUT : springFlintPose(POSE_ROOF_LOOKOUT, POSE_ROOF_GUARD60, lf, fps, 48);
    hipDrop = lf < 48 ? 5 : mix(5, 12, clamp((lf - 48) / 10));
  } else {
    // World 3 (Grand Starlight Glass Observatory): Front-View Flint on the celestial compass marble floor!
    flintX = 960;
    floorY = 780;
    flintView = "front";
    hipDrop = 0;
    pose = lf < 58 ? POSE_OBS_FRONT_DET : springFlintPose(POSE_OBS_FRONT_DET, POSE_OBS_FRONT_SMIRK, lf, fps, 58);
  }

  const rigY = floorY + hipDrop * HERO_SCALE;

  /* ======================== TAILORED CAMERA PER SPATIAL WORLD ======================== */
  let camX = 960;
  let camY = 540;
  let camZoom = 1.05;
  let camRoll = 0;
  let camShake = 0;
  let bgBlur = 0.8;
  let midBlur = 0.2;
  let fgBlur = 5.2;

  if (world === 1) {
    // Loft Interior: Smooth lateral dolly pan across the cozy room so the twilight city skyline visibly parallaxes OUTSIDE the window!
    camX = track(lt, [
      [F(0), 790],
      [F(66), 990, "inOut"],
      [F(100), 1020, "out"],
    ]);
    camY = track(lt, [
      [F(0), 555],
      [F(100), 540, "inOut"],
    ]);
    camZoom = track(lt, [
      [F(0), 0.98],
      [F(66), 1.18, "inOut"],
      [F(100), 1.34, "out"],
    ]);
    bgBlur = track(lt, [
      [F(0), 0.6],
      [F(100), 3.2, "inOut"],
    ]);
    midBlur = track(lt, [
      [F(0), 0.2],
      [F(100), 1.4, "inOut"],
    ]);
    fgBlur = 5.5;
  } else if (world === 2) {
    // Skyscraper Rooftop: Dramatic upward crane & diagonal dolly push-in toward Flint perched 40 stories up on the corner ledge!
    camX = track(lt, [
      [F(0), 960],
      [F(50), 1240, "inOut"],
      [F(100), 1340, "out"],
    ]);
    camY = track(lt, [
      [F(0), 625],
      [F(46), 495, "inOut"],
      [F(100), 520, "out"],
    ]);
    camZoom = track(lt, [
      [F(0), 0.94],
      [F(50), 1.16, "inOut"],
      [F(100), 1.38, "out"],
    ]);
    camRoll = track(lt, [
      [F(0), -1.4],
      [F(52), 1.6, "inOut"],
      [F(100), 1.0, "out"],
    ]);
    if (lf >= 50 && lf <= 59) {
      camShake = (1 - (lf - 50) / 9) * 8;
    }
    bgBlur = track(lt, [
      [F(0), 0.5],
      [F(100), 3.0, "inOut"],
    ]);
    midBlur = 0.5;
    fgBlur = 5.4;
  } else {
    // Starlight Glass Observatory: Sweeping vertical crane descent past the spinning golden Ceiling Orrery onto Flint below!
    camX = track(lt, [
      [F(0), 960],
      [F(100), 960],
    ]);
    camY = track(lt, [
      [F(0), 215],
      [F(58), 575, "out"],
      [F(100), 558, "out"],
    ]);
    camZoom = track(lt, [
      [F(0), 0.94],
      [F(58), 1.12, "inOut"],
      [F(100), 1.36, "out"],
    ]);
    camRoll = track(lt, [
      [F(0), 1.2],
      [F(58), 0, "out"],
      [F(100), -1.0, "inOut"],
    ]);
    bgBlur = track(lt, [
      [F(0), 0.4],
      [F(100), 3.4, "inOut"],
    ]);
    midBlur = track(lt, [
      [F(0), 0.1],
      [F(100), 1.4, "inOut"],
    ]);
    fgBlur = 5.8;
  }

  const cam: CameraState = {
    x: camX,
    y: camY,
    zoom: camZoom,
    roll: camRoll,
    shake: camShake,
    handheld: 0.24,
  };

  // Subtle clean flash on world cuts (f100, f200)
  const cutDist = Math.min(Math.abs(frame - 100), Math.abs(frame - 200));
  const cutFlash = cutDist <= 3 ? (1 - cutDist / 4) * 0.48 : 0;

  // Physical ambient wind per world (px/s): indoors = 0 (calm drape), 40-story rooftop = +125 (tailwind blowing RIGHT toward skyline!)
  const worldWindX = world === 2 ? 125 : 0;

  const heroNode = (
    <>
      {world === 3 ? (
        <>
          <defs>
            <clipPath id={`${u}-obs-refl`}>
              <rect x={-680} y={778} width={3360} height={80} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${u}-obs-refl)`} opacity={0.22}>
            <g transform={`translate(0 ${floorY}) scale(1 -0.28) translate(0 ${-floorY})`}>
              <FlintRig x={flintX} y={rigY} view={flintView} facing={1} scale={HERO_SCALE} pose={pose} velocityX={velX} windX={worldWindX} uid={`${u}-refl`} />
            </g>
          </g>
        </>
      ) : null}
      <ellipse cx={flintX} cy={floorY + 3} rx={flintView === "front" ? 66 : 78} ry={13} fill="#080514" opacity={0.68} />
      <FlintRig x={flintX} y={rigY} view={flintView} facing={1} scale={HERO_SCALE} pose={pose} velocityX={velX} windX={worldWindX} uid={`${u}-flint`} />
    </>
  );

  return (
    <AbsoluteFill style={{ background: "#060414", overflow: "hidden" }}>
      <RiftCamera cam={cam} t={t}>
        {world === 1 ? (
          <ArcaneLoftRoom25D t={t} bgBlur={bgBlur} midBlur={midBlur} fgBlur={fgBlur}>
            {heroNode}
          </ArcaneLoftRoom25D>
        ) : world === 2 ? (
          <SkyscraperRooftop25D t={t} bgBlur={bgBlur} midBlur={midBlur} fgBlur={fgBlur} windX={worldWindX}>
            {heroNode}
          </SkyscraperRooftop25D>
        ) : (
          <GlassObservatoryAtrium25D t={t} bgBlur={bgBlur} midBlur={midBlur} fgBlur={fgBlur}>
            {heroNode}
          </GlassObservatoryAtrium25D>
        )}
      </RiftCamera>

      {cutFlash > 0.02 ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: "radial-gradient(circle at 50% 50%, #FFF3B0 0%, #A855F7 60%, rgba(20,17,43,0) 100%)",
            opacity: cutFlash,
            mixBlendMode: "screen",
          }}
        />
      ) : null}

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "radial-gradient(ellipse at 52% 48%, transparent 56%, rgba(6,4,20,0.48) 100%)",
        }}
      />
      <Letterbox amount={0.9} />
    </AbsoluteFill>
  );
};
