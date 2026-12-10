import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { rift } from "../brand/tokens";
import {
  FlintRig,
  springFlintPose,
  type FlintExpressionType,
  type FlintPose,
} from "../characters/FlintRig";
import { RiftCamera, type CameraState } from "../engine/camera";
import { clamp, mix, track, useUid } from "../engine/math";
import { RiftRealm25D } from "../environment/RiftRealm25D";
import { ClashSparks } from "../fx/MagicParticles";
import { Letterbox } from "../fx/RiftHUD";

const F = (fr: number) => fr / 24;
const FLOOR_Y = 780;
const HERO_SCALE = 1.15;

// Exact bone lengths inside <FlintRig /> (rig-local px)
const RIG_THIGH = 52;
const RIG_SHIN = 50;
const RIG_HIP_Y = -114;
const RIG_FOOT_SOLE = 12;

/**
 * Exact 2-bone analytical Leg IK solver for `<FlintRig />`.
 * Maps desired rig-local foot sole `(footX, footY)` (where `footY = 0` is the bridge surface)
 * into `{ hip, knee, ankle }` angles so grounded boots NEVER float and walking feet NEVER slide!
 */
const solveFlintLegIK = (
  hipX: number,
  hipY: number,
  footX: number,
  footY: number,
  ankleBias = 0,
): { hip: number; knee: number; ankle: number } => {
  const tx = footX - hipX;
  const ty = footY - RIG_FOOT_SOLE - hipY; // ankle target relative to hip
  const maxReach = RIG_THIGH + RIG_SHIN - 0.4;
  const d = clamp(Math.hypot(tx, ty), 14, maxReach);

  const cosKnee = clamp((d * d - RIG_THIGH * RIG_THIGH - RIG_SHIN * RIG_SHIN) / (2 * RIG_THIGH * RIG_SHIN), -1, 1);
  const kneeRad = Math.acos(cosKnee); // >= 0 bends shin backward while knee points forward (+X)

  const baseRad = Math.atan2(-tx, ty);
  const cosAlpha = clamp((RIG_THIGH * RIG_THIGH + d * d - RIG_SHIN * RIG_SHIN) / (2 * RIG_THIGH * d), -1, 1);
  const alphaRad = Math.acos(cosAlpha);
  const hipRad = baseRad - alphaRad;

  const hip = (hipRad * 180) / Math.PI;
  const knee = (kneeRad * 180) / Math.PI;
  const ankle = -(hip + knee) + ankleBias;
  return { hip, knee, ankle };
};

/** Helper to attach exact IK-planted feet onto any FlintPose */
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

// Shot 1: Heroic overlook lookout stance (holding Rift Blade low/relaxed, cape billowing in canyon wind)
const POSE_LOOKOUT_A: FlintPose = withPlantedFeet(
  {
    torsoLean: 4,
    headTilt: -6,
    frontShoulder: -14,
    frontElbow: -20,
    backShoulder: 18,
    backElbow: -14,
    frontHip: 0,
    frontKnee: 0,
    backHip: 0,
    backKnee: 0,
    capeFlow: 1.05,
    expression: "determined",
    swordGlow: 0.42,
    swordAngle: 86, // blade held casually down-forward at rest
    showSword: true,
    openHands: false,
  },
  { x: 30, y: 0 },
  { x: -26, y: 0 },
  3,
);

const POSE_LOOKOUT_AWE: FlintPose = withPlantedFeet(
  {
    ...POSE_LOOKOUT_A,
    torsoLean: -2,
    headTilt: -14, // looks up in awe at the towering Rift Portal & floating islands
    frontShoulder: -22,
    frontElbow: -28,
    capeFlow: 1.18,
    expression: "awe",
    swordGlow: 0.52,
    swordAngle: 78,
  },
  { x: 30, y: 0 },
  { x: -26, y: 0 },
  2,
);

// Shot 3: Front-facing hero poses (symmetrical front view!)
const POSE_FRONT_ALERT: FlintPose = {
  torsoLean: 0,
  headTilt: 0,
  frontShoulder: -28,
  frontElbow: 10,
  backShoulder: 28,
  backElbow: -10,
  frontHip: -10,
  frontKnee: 0,
  backHip: 10,
  backKnee: 0,
  capeFlow: 0.55,
  expression: "determined",
  swordGlow: 0,
  showSword: false,
  openHands: false,
};

const POSE_FRONT_SMIRK: FlintPose = {
  torsoLean: 0,
  headTilt: -3,
  frontShoulder: -38,
  frontElbow: 24,
  backShoulder: 38,
  backElbow: -24,
  frontHip: -12,
  frontKnee: 0,
  backHip: 12,
  backKnee: 0,
  capeFlow: 0.9,
  expression: "smirk",
  swordGlow: 0,
  showSword: false,
  openHands: false,
};

// Shot 4 & 5: Low Draw -> Iconic ~60° Up-Forward Rift Blade Hero Guard!
const POSE_LOW_DRAW: FlintPose = withPlantedFeet(
  {
    torsoLean: 8,
    headTilt: -4,
    frontShoulder: -22,
    frontElbow: -28,
    backShoulder: 26,
    backElbow: -32,
    frontHip: 0,
    frontKnee: 0,
    backHip: 0,
    backKnee: 0,
    capeFlow: 0.5,
    expression: "determined",
    swordGlow: 0.3,
    swordAngle: 68,
    showSword: true,
    openHands: false,
  },
  { x: 38, y: 0 },
  { x: -34, y: 0 },
  8,
);

// Exact ~60° up-forward guard: frontShoulder (-56) + frontElbow (-42) + 90 + swordAngle (38) = +30° from straight UP = 60° above horizontal!
const POSE_HERO_GUARD: FlintPose = withPlantedFeet(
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
    capeFlow: 1.25,
    expression: "fierce",
    swordGlow: 1.0,
    swordAngle: 38,
    showSword: true,
    openHands: false,
  },
  { x: 46, y: 0 },
  { x: -44, y: 0 },
  14,
);

/**
 * Step 6 — 2.5D Environment & 5-Shot Cinema Camera Showcase with Flint (288 frames @ 24 fps = 12.00s).
 *
 * Directed Cinema Sequence:
 *  - Shot 1 (f0–f62,   0.0–2.6s): High Crane Establishing Descent through floating islands & upper arch to Flint on the sky-bridge
 *  - Shot 2 (f62–f134, 2.6–5.6s): Lateral Tracking Stride (exact IK foot-locked walk, 0 slide) with blurred foreground pillar parallax wipe!
 *  - Shot 3 (f134–f190, 5.6–7.9s): Low-Angle Front-View Dolly Push-In + Rack-Focus Background Blur + Determined -> Smirk shift
 *  - Shot 4 (f190–f238, 7.9–9.9s): Tight 3/4 Action Close-Up — Spring-snapped ~60° Guard & Rift Blade Ignition Spark Surge!
 *  - Shot 5 (f238–f288, 9.9–12.0s): Sweeping Epic Pull-Back Reveal showcasing the full 7-layer 2.5D Rift Realms sky-bridge!
 */
export const Flint25DShowcaseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUid();
  const t = frame / fps;

  // Determine active shot (1..5)
  const shot = frame < 62 ? 1 : frame < 134 ? 2 : frame < 190 ? 3 : frame < 238 ? 4 : 5;

  /* ======================== FLINT WORLD POSITION, VIEW & POSE ======================== */
  const WALK_START_X = 610;
  const WALK_DIST = 528; // 3 exact full stride cycles (176 world px/cycle -> zero start/end pop!)
  const END_X = WALK_START_X + WALK_DIST; // 1138

  // Smooth S-curve stride travel during Shot 2 (f62..f130)
  const walkU = shot === 1 ? 0 : shot === 2 ? smoothstep((frame - 62) / 68) : 1;
  const prevWalkU = shot === 1 ? 0 : shot === 2 ? smoothstep((Math.max(62, frame - 1) - 62) / 68) : 1;
  const flintX = WALK_START_X + walkU * WALK_DIST;
  const velX = (walkU - prevWalkU) * WALK_DIST; // px/frame for automatic cape trail lag!

  const view: "side" | "front" = shot === 3 ? "front" : "side";

  // Build Flint's exact pose per shot
  let pose: FlintPose;
  let hipDropY = 0;

  if (shot === 1) {
    pose = frame < 36 ? POSE_LOOKOUT_A : springFlintPose(POSE_LOOKOUT_A, POSE_LOOKOUT_AWE, frame, fps, 36);
    hipDropY = 2.5;
  } else if (shot === 2) {
    // Exact 2-bone IK foot-locked purposeful stride across the 2.5D sky-bridge!
    const dist = walkU * WALK_DIST;
    const cycleLen = 176; // world px per 2-step cycle
    const stepAmpRig = (cycleLen * 0.25) / HERO_SCALE; // half-step reach in rig-local px (~38.3)
    const cyclePos = dist / cycleLen;
    const uCyc = cyclePos - Math.floor(cyclePos);
    const walkEnergy = Math.sin(walkU * Math.PI); // 0 at start/stop, 1 at full stride

    let fFootX: number;
    let fFootY: number;
    let bFootX: number;
    let bFootY: number;
    let fAnkleBias = 0;
    let bAnkleBias = 0;

    if (uCyc < 0.5) {
      // Front foot is PLANTED STANCE (moves -stepAmp -> +stepAmp backward in rig space = 0 world slide!)
      const p = uCyc * 2;
      fFootX = mix(stepAmpRig, -stepAmpRig, p);
      fFootY = 0;
      // Back foot is SWINGING forward cleanly above the stones
      const sw = smoothstep(p);
      bFootX = mix(-stepAmpRig, stepAmpRig, sw);
      bFootY = -Math.sin(p * Math.PI) * 24 * walkEnergy;
      bAnkleBias = Math.sin(p * Math.PI) * 14 * walkEnergy;
    } else {
      // Back foot is PLANTED STANCE (0 world slide!)
      const p = (uCyc - 0.5) * 2;
      bFootX = mix(stepAmpRig, -stepAmpRig, p);
      bFootY = 0;
      // Front foot is SWINGING forward cleanly above the stones
      const sw = smoothstep(p);
      fFootX = mix(-stepAmpRig, stepAmpRig, sw);
      fFootY = -Math.sin(p * Math.PI) * 24 * walkEnergy;
      fAnkleBias = Math.sin(p * Math.PI) * 14 * walkEnergy;
    }

    // Subtle organic double-bounce vertical hip bob during stride
    hipDropY = 8 + Math.cos(cyclePos * Math.PI * 4) * 4.5 * walkEnergy;
    const armSwing = Math.sin(cyclePos * Math.PI * 2) * 22 * walkEnergy;

    pose = withPlantedFeet(
      {
        torsoLean: 4 + 7 * walkEnergy,
        headTilt: -4 - 3 * walkEnergy,
        frontShoulder: -24 - armSwing * 0.45,
        frontElbow: -30 - Math.max(0, armSwing * 0.25),
        backShoulder: 18 + armSwing,
        backElbow: -20 - Math.max(0, -armSwing * 0.35),
        frontHip: 0,
        frontKnee: 0,
        backHip: 0,
        backKnee: 0,
        capeFlow: 0.72 + walkEnergy * 0.42,
        expression: "determined",
        swordGlow: 0.58,
        swordAngle: 64 + armSwing * 0.28, // Rift Blade carried cleanly off the stones in step
        showSword: true,
        openHands: false,
      },
      { x: fFootX, y: fFootY, ankleBias: fAnkleBias },
      { x: bFootX, y: bFootY, ankleBias: bAnkleBias },
      hipDropY,
    );
  } else if (shot === 3) {
    // Symmetrical front view hero dolly push-in (alert -> smug smirk!)
    pose = frame < 154 ? POSE_FRONT_ALERT : springFlintPose(POSE_FRONT_ALERT, POSE_FRONT_SMIRK, frame, fps, 154);
    hipDropY = 0;
  } else {
    // Shot 4 & Shot 5: Snappy spring into ~60° Rift Blade Guard + Ignition Surge!
    const baseGuard = frame < 194 ? POSE_LOW_DRAW : springFlintPose(POSE_LOW_DRAW, POSE_HERO_GUARD, frame, fps, 194);
    const ignitePulse = frame >= 204 ? clamp((frame - 204) / 6) : 0;
    const expr: FlintExpressionType = frame >= 200 ? "fierce" : "determined";
    const capeSurge = frame >= 204 && frame <= 228 ? Math.sin(((frame - 204) / 24) * Math.PI) * 0.45 : 0;
    pose = {
      ...baseGuard,
      expression: expr,
      swordGlow: mix(0.35, 1.0, ignitePulse),
      capeFlow: baseGuard.capeFlow + capeSurge,
    };
    hipDropY = frame < 194 ? 8 : 14;
  }

  // Grounding Y shift so IK-solved / bent-knee poses keep soles strictly on FLOOR_Y = 780!
  // Note: inside <FlintRig />, HIP_Y is -114, so shifting root by +hipDropY * HERO_SCALE aligns the solved IK feet to FLOOR_Y!
  const rigY = FLOOR_Y + hipDropY * HERO_SCALE;

  /* ======================== 5-SHOT CINEMA CAMERA CHOREOGRAPHY ======================== */
  let camX = 960;
  let camY = 540;
  let camZoom = 1.0;
  let camRoll = 0;
  let camShake = 0;
  let camHandheld = 0.28;
  let bgBlur = 0.6;
  let midBlur = 0.2;
  let fgBlur = 5.0;

  if (shot === 1) {
    // SHOT 1: High Crane Establishing Descent (from fractured moon & floating islands DOWN to Flint on sky-bridge!)
    camX = track(t, [
      [F(0), 960],
      [F(24), 860, "inOut"],
      [F(62), 760, "out"],
    ]);
    camY = track(t, [
      [F(0), 115],
      [F(20), 260, "inOut"],
      [F(50), 575, "out"],
      [F(62), 590, "out"],
    ]);
    camZoom = track(t, [
      [F(0), 0.9],
      [F(36), 0.98, "inOut"],
      [F(62), 1.08, "out"],
    ]);
    camRoll = track(t, [
      [F(0), -1.4],
      [F(44), 0, "out"],
      [F(62), 0],
    ]);
    bgBlur = track(t, [
      [F(0), 0.4],
      [F(62), 1.2, "inOut"],
    ]);
    midBlur = 0.2;
    fgBlur = 5.5;
  } else if (shot === 2) {
    // SHOT 2: Smooth Lateral Tracking Shot with Blurred Foreground Pillar Parallax Wipe!
    camX = flintX + 58;
    camY = track(t, [
      [F(62), 602],
      [F(98), 584, "inOut"],
      [F(134), 592, "out"],
    ]);
    camZoom = track(t, [
      [F(62), 1.14],
      [F(98), 1.2, "inOut"],
      [F(134), 1.16, "out"],
    ]);
    camRoll = track(t, [
      [F(62), -0.8],
      [F(96), 0.9, "inOut"],
      [F(134), 0, "out"],
    ]);
    bgBlur = 2.0;
    midBlur = 0.8;
    fgBlur = 6.2;
    camHandheld = 0.34;
  } else if (shot === 3) {
    // SHOT 3: Low-Angle Front-View Hero Dolly Push-In + Rack-Focus Depth-of-Field!
    camX = track(t, [
      [F(134), END_X],
      [F(190), END_X + 4, "out"],
    ]);
    camY = track(t, [
      [F(134), 594],
      [F(190), 558, "out"],
    ]);
    camZoom = track(t, [
      [F(134), 1.26],
      [F(158), 1.48, "inOut"],
      [F(190), 1.66, "out"],
    ]);
    camRoll = track(t, [
      [F(134), 0],
      [F(190), -1.6, "inOut"],
    ]);
    // Rack-focus smoothly melts the floating islands & archways into creamy cinema bokeh!
    bgBlur = track(t, [
      [F(134), 1.8],
      [F(172), 6.8, "out"],
      [F(190), 7.2],
    ]);
    midBlur = track(t, [
      [F(134), 0.9],
      [F(172), 4.2, "out"],
      [F(190), 4.6],
    ]);
    fgBlur = 8.5;
    camHandheld = 0.22;
  } else if (shot === 4) {
    // SHOT 4: Tight 3/4 Action Close-Up — Rift Blade Ignition + Impulse Shake!
    camX = track(t, [
      [F(190), END_X + 54],
      [F(204), END_X + 68, "expo"],
      [F(238), END_X + 76, "out"],
    ]);
    camY = track(t, [
      [F(190), 586],
      [F(204), 564, "expo"],
      [F(238), 558, "out"],
    ]);
    camZoom = track(t, [
      [F(190), 1.54],
      [F(204), 1.72, "expo"],
      [F(214), 1.68, "out"],
      [F(238), 1.76, "inOut"],
    ]);
    camRoll = track(t, [
      [F(190), 1.0],
      [F(204), 2.4, "expo"],
      [F(238), 2.0, "out"],
    ]);
    // Crisp camera impact shake right on Rift Blade ignition (f204..f214)
    if (frame >= 204 && frame <= 215) {
      camShake = (1 - (frame - 204) / 11) * 11;
    }
    bgBlur = 6.0;
    midBlur = 3.5;
    fgBlur = 8.0;
    camHandheld = 0.4;
  } else {
    // SHOT 5: Sweeping Epic Pull-Back Reveal across the full 2.5D Shattered Sky-Bridge!
    camX = track(t, [
      [F(238), END_X + 76],
      [F(276), 1045, "out"],
      [F(288), 1030, "out"],
    ]);
    camY = track(t, [
      [F(238), 558],
      [F(276), 516, "out"],
      [F(288), 510, "out"],
    ]);
    camZoom = track(t, [
      [F(238), 1.74],
      [F(274), 0.94, "out"],
      [F(288), 0.92, "out"],
    ]);
    camRoll = track(t, [
      [F(238), 2.0],
      [F(272), 0, "out"],
      [F(288), 0],
    ]);
    // Rack-focus pulls cleanly back to deep crisp landscape focus!
    bgBlur = track(t, [
      [F(238), 5.8],
      [F(274), 0.7, "out"],
      [F(288), 0.6],
    ]);
    midBlur = track(t, [
      [F(238), 3.4],
      [F(274), 0.2, "out"],
      [F(288), 0.2],
    ]);
    fgBlur = 4.8;
    camHandheld = 0.24;
  }

  const cam: CameraState = {
    x: camX,
    y: camY,
    zoom: camZoom,
    roll: camRoll,
    shake: camShake,
    handheld: camHandheld,
  };

  // Rift Portal energy surge synced with Flint's blade ignition!
  const portalSurge =
    frame >= 204
      ? 0.35 + Math.exp(-(frame - 204) * 0.14) * 0.65 + Math.sin(t * 4) * 0.08
      : 0.22 + Math.sin(t * 2.5) * 0.06;

  // Blade center in world coordinates during Shot 4 ignition (keeps shards cleanly around the blade, never over Flint's face!)
  const bladeIgniteWorld = { x: END_X + 188, y: FLOOR_Y - 266 };
  const ignitionFlash =
    frame >= 204 && frame <= 216 ? Math.sin(((frame - 204) / 12) * Math.PI) : 0;

  // Wind surging outward from the glowing Rift Portal on the right -> blows particles & Flint's cape LEFT (-X) in unison!
  const sceneWindX = shot >= 4 ? -115 : -82;

  return (
    <AbsoluteFill style={{ background: "#060414", overflow: "hidden" }}>
      <RiftCamera cam={cam} t={t}>
        <RiftRealm25D
          t={t}
          bgBlur={bgBlur}
          midBlur={midBlur}
          fgBlur={fgBlur}
          portalX={1580}
          portalY={462}
          portalSurge={portalSurge}
          windX={sceneWindX}
        >
          {/* Soft mirrored wet-stone reflection of Flint clipped cleanly onto the obsidian walkway */}
          <defs>
            <clipPath id={`${u}-refl-clip`}>
              <rect x={-650} y={778} width={3300} height={42} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${u}-refl-clip)`} opacity={0.24}>
            <g transform={`translate(0 ${FLOOR_Y}) scale(1 -0.28) translate(0 ${-FLOOR_Y})`}>
              <FlintRig
                x={flintX}
                y={rigY}
                view={view}
                facing={1}
                scale={HERO_SCALE}
                pose={pose}
                velocityX={velX}
                windX={sceneWindX}
                uid={`${u}-refl`}
              />
            </g>
          </g>

          {/* Grounded Contact Shadow Ellipse directly beneath Flint's boots on y = 780 */}
          <ellipse
            cx={flintX}
            cy={FLOOR_Y + 3}
            rx={view === "front" ? 68 : 82}
            ry={14}
            fill="#090617"
            opacity={0.72}
          />
          {/* Subtle golden/violet ground aura when Rift Blade is ignited */}
          {shot >= 4 && frame >= 204 ? (
            <ellipse
              cx={flintX + 40}
              cy={FLOOR_Y + 2}
              rx={135}
              ry={20}
              fill={rift.arcaneViolet}
              opacity={0.28 + ignitionFlash * 0.25}
              style={{ mixBlendMode: "screen" }}
            />
          ) : null}

          {/* HERO MODULAR CEL-SHADED FLINT RIG */}
          <FlintRig
            x={flintX}
            y={rigY}
            view={view}
            facing={1}
            scale={HERO_SCALE}
            pose={pose}
            velocityX={velX}
            windX={sceneWindX}
            uid={`${u}-flint`}
          />

          {/* Rift Blade Ignition Flare + Floating Shards (Shot 4 & 5!) */}
          {frame >= 202 ? (
            <g>
              {ignitionFlash > 0.02 ? (
                <g transform={`translate(${bladeIgniteWorld.x} ${bladeIgniteWorld.y})`} opacity={ignitionFlash * 0.85}>
                  <circle r={110 * ignitionFlash + 30} fill={rift.solarGoldLight} opacity={0.35} style={{ mixBlendMode: "screen" }} />
                  <polygon
                    points="0,-135 16,-16 135,0 16,16 0,135 -16,16 -135,0 -16,-16"
                    fill="#FFF3B0"
                    opacity={0.92}
                  />
                </g>
              ) : null}

              {/* Orbiting Rift energy diamond shards framed cleanly around the ignited blade (never blocking Flint's face!) */}
              {Array.from({ length: 5 }, (_, i) => {
                const ang = t * 2.2 + (i / 5) * Math.PI * 2;
                const radX = 48 + (i % 2) * 20;
                const radY = 58 + (i % 3) * 16;
                const sx = Math.max(END_X + 108, bladeIgniteWorld.x + Math.cos(ang) * radX);
                const sy = bladeIgniteWorld.y + Math.sin(ang) * radY;
                const fadeIn = clamp((frame - 204) / 10);
                const sz = 9 + (i % 3) * 3.5;
                return (
                  <polygon
                    key={i}
                    points={`0,${-sz * 1.5} ${sz * 0.7},0 0,${sz * 1.5} ${-sz * 0.7},0`}
                    fill={i % 2 === 0 ? "#FFB020" : "#E879F9"}
                    stroke="#14112B"
                    strokeWidth={2.4}
                    opacity={fadeIn * 0.9}
                    transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${(ang * 57 + 25).toFixed(1)})`}
                  />
                );
              })}

              {/* Radial spark burst right at frame 204 ignition */}
              <ClashSparks
                t={t}
                bursts={[
                  {
                    at: F(204),
                    x: bladeIgniteWorld.x,
                    y: bladeIgniteWorld.y,
                    count: 28,
                    radius: 310,
                    duration: 0.75,
                    color: rift.solarGoldLight,
                    secondary: rift.arcaneVioletLight,
                    seed: 42,
                  },
                ]}
              />
            </g>
          ) : null}
        </RiftRealm25D>
      </RiftCamera>

      {/* Subtle warm-violet cinematic vignette & widescreen letterbox */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 52% 48%, transparent 56%, rgba(6,4,20,0.52) 100%)",
        }}
      />
      <Letterbox amount={0.9} />
    </AbsoluteFill>
  );
};
