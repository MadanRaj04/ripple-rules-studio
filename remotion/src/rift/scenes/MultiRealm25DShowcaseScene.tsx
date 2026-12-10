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
  NeonFracturedCity25D,
  ObsidianVolcanoForge25D,
  RiftRealm25D,
  WhisperingCrystalForest25D,
} from "../environment";
import { Letterbox } from "../fx/RiftHUD";

const F = (fr: number) => fr / 24;
const FLOOR_Y = 780;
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
const POSE_AWE_LOOKOUT: FlintPose = withPlantedFeet(
  {
    torsoLean: -2,
    headTilt: -14,
    frontShoulder: -24,
    frontElbow: -30,
    backShoulder: 18,
    backElbow: -16,
    frontHip: 0,
    frontKnee: 0,
    backHip: 0,
    backKnee: 0,
    capeFlow: 0.72,
    expression: "awe",
    swordGlow: 0.65,
    swordAngle: 64,
    showSword: true,
    openHands: false,
  },
  { x: 32, y: 0 },
  { x: -28, y: 0 },
  3,
);

const POSE_FORGE_READY: FlintPose = withPlantedFeet(
  {
    torsoLean: 8,
    headTilt: -4,
    frontShoulder: -26,
    frontElbow: -30,
    backShoulder: 24,
    backElbow: -32,
    frontHip: 0,
    frontKnee: 0,
    backHip: 0,
    backKnee: 0,
    capeFlow: 0.85,
    expression: "determined",
    swordGlow: 0.45,
    swordAngle: 64,
    showSword: true,
    openHands: false,
  },
  { x: 38, y: 0 },
  { x: -34, y: 0 },
  8,
);

const POSE_FORGE_GUARD60: FlintPose = withPlantedFeet(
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
    capeFlow: 1.45,
    expression: "fierce",
    swordGlow: 1.0,
    swordAngle: 38, // exact ~60° up-forward hero guard!
    showSword: true,
    openHands: false,
  },
  { x: 46, y: 0 },
  { x: -44, y: 0 },
  14,
);

const POSE_FRONT_DET: FlintPose = {
  torsoLean: 0,
  headTilt: 0,
  frontShoulder: -26,
  frontElbow: 8,
  backShoulder: 26,
  backElbow: -8,
  frontHip: -10,
  frontKnee: 0,
  backHip: 10,
  backKnee: 0,
  capeFlow: 0.7,
  expression: "determined",
  swordGlow: 0,
  showSword: false,
  openHands: false,
};

const POSE_FRONT_SMIRK: FlintPose = {
  ...POSE_FRONT_DET,
  headTilt: -3,
  frontShoulder: -38,
  frontElbow: 22,
  backShoulder: 38,
  backElbow: -22,
  capeFlow: 1.15,
  expression: "smirk",
};

/**
 * Step 8 — 4-Biome 2.5D Environments Showcase (360 frames @ 24 fps = 15.00s).
 *
 * Showcases all 4 modular 7-plane 2.5D Rift Realms biomes with a signature camera move in each:
 *  - Realm 1 (f0–f90):    Fractured Neon Avenue       — Rain-slicked lateral tracking walk + foreground bollard parallax wipe
 *  - Realm 2 (f90–f180):  Crystal Sanctum Forest      — High crane descent through hanging luminous vines & canopy god-rays
 *  - Realm 3 (f180–f270): Obsidian Caldera Forge      — Dutch-tilt push-in past swaying iron chains + ~60° Rift Blade ignition
 *  - Realm 4 (f270–f360): Shattered Sky-Bridge        — Hitchcock Vertigo Dolly-Zoom ("zolly") + Front-View Smirk reveal
 */
export const MultiRealm25DShowcaseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUid();
  const t = frame / fps;

  const realm = frame < 90 ? 1 : frame < 180 ? 2 : frame < 270 ? 3 : 4;
  const lf = frame - (realm - 1) * 90; // local frame 0..89 inside active biome
  const lt = lf / fps;

  /* ======================== FLINT BLOCKING PER REALM ======================== */
  let flintX = 960;
  let flintView: "side" | "front" = "side";
  let pose: FlintPose = POSE_AWE_LOOKOUT;
  let hipDrop = 3;
  let velX = 0;

  if (realm === 1) {
    // Realm 1 (Neon City): Zero-slide IK foot-locked walk (2 full cycles = 352 px) toward the tearing Rift Portal!
    const walkU = smoothstep(lf / 84);
    const prevU = smoothstep(Math.max(0, lf - 1) / 84);
    const walkDist = 352;
    flintX = 640 + walkU * walkDist;
    velX = (walkU - prevU) * walkDist;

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
      bfy = -Math.sin(p * Math.PI) * 24 * walkEnergy;
    } else {
      const p = (uCyc - 0.5) * 2;
      bfx = mix(stepAmpRig, -stepAmpRig, p);
      bfy = 0;
      ffx = mix(-stepAmpRig, stepAmpRig, smoothstep(p));
      ffy = -Math.sin(p * Math.PI) * 24 * walkEnergy;
    }

    hipDrop = 8 + Math.cos(cyc * Math.PI * 4) * 4.5 * walkEnergy;
    const armSwing = Math.sin(cyc * Math.PI * 2) * 20 * walkEnergy;

    pose = withPlantedFeet(
      {
        torsoLean: 4 + 7 * walkEnergy,
        headTilt: -4 - 3 * walkEnergy,
        frontShoulder: -24 - armSwing * 0.45,
        frontElbow: -30,
        backShoulder: 18 + armSwing,
        backElbow: -20,
        frontHip: 0,
        frontKnee: 0,
        backHip: 0,
        backKnee: 0,
        capeFlow: 0.78 + walkEnergy * 0.4,
        expression: "determined",
        swordGlow: 0.62,
        swordAngle: 64 + armSwing * 0.25,
        showSword: true,
        openHands: false,
      },
      { x: ffx, y: ffy },
      { x: bfx, y: bfy },
      hipDrop,
    );
  } else if (realm === 2) {
    // Realm 2 (Crystal Forest): Flint stands gazing up in wonder at the bioluminescent canopy!
    flintX = 820;
    hipDrop = 3;
    pose = POSE_AWE_LOOKOUT;
  } else if (realm === 3) {
    // Realm 3 (Obsidian Forge): Flint snaps from ready into his ~60° fierce Rift Blade guard!
    flintX = 920;
    pose = lf < 26 ? POSE_FORGE_READY : springFlintPose(POSE_FORGE_READY, POSE_FORGE_GUARD60, lf, fps, 26);
    hipDrop = lf < 26 ? 8 : mix(8, 14, clamp((lf - 26) / 10));
  } else {
    // Realm 4 (Shattered Sky-Bridge): Front-view hero Vertigo Dolly-Zoom!
    flintX = 960;
    flintView = "front";
    hipDrop = 0;
    pose = lf < 36 ? POSE_FRONT_DET : springFlintPose(POSE_FRONT_DET, POSE_FRONT_SMIRK, lf, fps, 36);
  }

  const rigY = FLOOR_Y + hipDrop * HERO_SCALE;

  /* ======================== SIGNATURE CAMERA PER BIOME ======================== */
  let camX = 960;
  let camY = 580;
  let camZoom = 1.1;
  let camRoll = 0;
  let camShake = 0;
  let camZolly = 0;
  let bgBlur = 1.0;
  let midBlur = 0.4;
  let fgBlur = 5.2;

  if (realm === 1) {
    // Neon Avenue: Rain-slicked lateral tracking shot + foreground bollard wipe
    camX = flintX + 70;
    camY = track(lt, [
      [F(0), 605],
      [F(45), 584, "inOut"],
      [F(90), 590, "out"],
    ]);
    camZoom = track(lt, [
      [F(0), 1.14],
      [F(50), 1.22, "inOut"],
      [F(90), 1.16, "out"],
    ]);
    camRoll = track(lt, [
      [F(0), -0.9],
      [F(48), 0.9, "inOut"],
      [F(90), 0, "out"],
    ]);
    bgBlur = 1.8;
    midBlur = 0.7;
    fgBlur = 6.0;
  } else if (realm === 2) {
    // Crystal Forest: High crane descent through hanging luminous vines & canopy god-rays -> hero reveal
    camX = track(lt, [
      [F(0), 1020],
      [F(54), 860, "out"],
      [F(90), 840, "out"],
    ]);
    camY = track(lt, [
      [F(0), 145],
      [F(52), 585, "out"],
      [F(90), 572, "out"],
    ]);
    camZoom = track(lt, [
      [F(0), 0.92],
      [F(54), 1.16, "out"],
      [F(90), 1.34, "inOut"],
    ]);
    camRoll = track(lt, [
      [F(0), 1.4],
      [F(54), 0, "out"],
      [F(90), -0.8, "inOut"],
    ]);
    bgBlur = track(lt, [
      [F(0), 0.6],
      [F(90), 3.4, "inOut"],
    ]);
    midBlur = track(lt, [
      [F(0), 0.2],
      [F(90), 1.6, "inOut"],
    ]);
    fgBlur = 5.8;
  } else if (realm === 3) {
    // Obsidian Volcano Forge: Aggressive Dutch-tilt push-in past swaying iron chains + blade ignition shake!
    camX = track(lt, [
      [F(0), 1040],
      [F(32), 975, "expo"],
      [F(90), 960, "out"],
    ]);
    camY = track(lt, [
      [F(0), 598],
      [F(32), 570, "expo"],
      [F(90), 562, "out"],
    ]);
    camZoom = track(lt, [
      [F(0), 1.04],
      [F(30), 1.46, "expo"],
      [F(90), 1.58, "out"],
    ]);
    camRoll = track(lt, [
      [F(0), -1.2],
      [F(30), -2.8, "expo"],
      [F(90), -2.0, "out"],
    ]);
    if (lf >= 28 && lf <= 38) {
      camShake = (1 - (lf - 28) / 10) * 10;
    }
    bgBlur = track(lt, [
      [F(0), 1.2],
      [F(90), 4.6, "out"],
    ]);
    midBlur = track(lt, [
      [F(0), 0.4],
      [F(90), 2.2, "out"],
    ]);
    fgBlur = 6.8;
  } else {
    // Shattered Sky-Bridge: Hitchcock Vertigo Dolly-Zoom ("zolly") + Front-View Hero Smirk!
    camX = 960;
    camY = 578;
    camZoom = 1.36;
    camZolly = track(lt, [
      [F(0), -0.2],
      [F(66), 0.64, "expo"],
      [F(90), 0.68, "out"],
    ]);
    camRoll = track(lt, [
      [F(0), 0],
      [F(72), -1.8, "inOut"],
      [F(90), -2.0],
    ]);
    bgBlur = 2.0;
    midBlur = 0.7;
    fgBlur = 6.5;
  }

  const cam: CameraState = {
    x: camX,
    y: camY,
    zoom: camZoom,
    roll: camRoll,
    shake: camShake,
    handheld: 0.28,
    zolly: camZolly,
  };

  // Brief Rift flash on realm-hop cuts (f90, f180, f270)
  const cutDist = Math.min(Math.abs(frame - 90), Math.abs(frame - 180), Math.abs(frame - 270));
  const hopFlash = cutDist <= 4 ? (1 - cutDist / 5) * 0.72 : 0;

  // Physical ambient wind per biome (px/s) synced strictly with rain, fireflies, volcanic embers & cape!
  const realmWindX = realm === 1 ? -95 : realm === 2 ? 72 : realm === 3 ? -105 : 108;

  // Shared hero character + clipped wet-ground reflection + grounded shadow
  const heroSlot = (
    <>
      <defs>
        <clipPath id={`${u}-refl-clip`}>
          <rect x={-680} y={778} width={3360} height={42} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${u}-refl-clip)`} opacity={realm === 1 ? 0.34 : 0.22}>
        <g transform={`translate(0 ${FLOOR_Y}) scale(1 -0.28) translate(0 ${-FLOOR_Y})`}>
          <FlintRig
            x={flintX}
            y={rigY}
            view={flintView}
            facing={1}
            scale={HERO_SCALE}
            pose={pose}
            velocityX={velX}
            windX={realmWindX}
            uid={`${u}-refl`}
          />
        </g>
      </g>
      <ellipse cx={flintX} cy={FLOOR_Y + 3} rx={flintView === "front" ? 68 : 82} ry={14} fill="#080514" opacity={0.72} />
      <FlintRig
        x={flintX}
        y={rigY}
        view={flintView}
        facing={1}
        scale={HERO_SCALE}
        pose={pose}
        velocityX={velX}
        windX={realmWindX}
        uid={`${u}-flint`}
      />
    </>
  );

  return (
    <AbsoluteFill style={{ background: "#060414", overflow: "hidden" }}>
      <RiftCamera cam={cam} t={t}>
        {realm === 1 ? (
          <NeonFracturedCity25D t={t} bgBlur={bgBlur} midBlur={midBlur} fgBlur={fgBlur} portalX={1520} portalY={475} portalSurge={0.45}>
            {heroSlot}
          </NeonFracturedCity25D>
        ) : realm === 2 ? (
          <WhisperingCrystalForest25D t={t} bgBlur={bgBlur} midBlur={midBlur} fgBlur={fgBlur} windX={realmWindX}>
            {heroSlot}
          </WhisperingCrystalForest25D>
        ) : realm === 3 ? (
          <ObsidianVolcanoForge25D t={t} bgBlur={bgBlur} midBlur={midBlur} fgBlur={fgBlur} windX={realmWindX}>
            {heroSlot}
          </ObsidianVolcanoForge25D>
        ) : (
          <RiftRealm25D t={t} bgBlur={bgBlur} midBlur={midBlur} fgBlur={fgBlur} hideDefaultFgPillars portalX={960} portalY={470} portalSurge={0.65} windX={realmWindX}>
            {heroSlot}
          </RiftRealm25D>
        )}
      </RiftCamera>

      {/* Brief golden-violet dimensional flash bridging each realm hop */}
      {hopFlash > 0.02 ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: "radial-gradient(circle at 50% 50%, #FFF3B0 0%, #A855F7 55%, rgba(20,17,43,0) 100%)",
            opacity: hopFlash,
            mixBlendMode: "screen",
          }}
        />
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
