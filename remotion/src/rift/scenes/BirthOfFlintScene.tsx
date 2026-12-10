import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { rift } from "../brand/tokens";
import { ConcreteOverpass } from "../character/ConcreteOverpass";
import { FlintRig } from "../character/FlintRig";
import { BladeMotionTrail } from "../character/RiftBlade";
import { ShadowWarden } from "../character/ShadowWarden";
import { DepthPlane, RiftCamera, type CameraState } from "../engine/camera";
import { flintSwordWorld, sampleFlint, sampleWarden } from "../engine/keyframes";
import { clamp, hash, mix, track, useUid } from "../engine/math";
import { ImpactOverlay, SpeedLines } from "../fx/ImpactFrames";
import { ClashSparks, MagicParticles, type SparkBurst } from "../fx/MagicParticles";
import { ActionCaption, FracturedHUD, HeroTitleSlam, Letterbox, RiftEndSting } from "../fx/RiftHUD";
import { RiftPortal } from "../fx/RiftPortal";

const CAPTIONS: { at: number; until: number; text: string; tone?: "gold" | "mint" | "violet" }[] = [
  { at: 0.4, until: 2.6, text: "A hairline fracture rips open in empty space.", tone: "mint" },
  { at: 2.7, until: 4.5, text: "The HUD snaps. *RULE* *OVERFLOW.*", tone: "gold" },
  { at: 4.8, until: 7.1, text: "Out of the violet storm... two glowing eyes open.", tone: "violet" },
  { at: 7.2, until: 9.1, text: "A claw the size of a city bus slams *downward*—", tone: "violet" },
  { at: 9.5, until: 12.1, text: "When a Ripple collides with a Rift, it *splits.*", tone: "gold" },
  { at: 12.3, until: 14.8, text: "Meet *Flint.* He doesn't ask why—he *grins.*", tone: "gold" },
  { at: 15.1, until: 18.0, text: "Obsidian armor. Too tough to crack from the outside.", tone: "violet" },
  { at: 18.2, until: 20.8, text: "Wait... impossible odds are still *100%.*", tone: "mint" },
  { at: 21.0, until: 22.6, text: "He doesn't jump over the concrete.", tone: "gold" },
  { at: 22.7, until: 24.4, text: "He drives the Rift Blade straight *THROUGH* it!", tone: "mint" },
  { at: 24.6, until: 27.1, text: "One-in-a-trillion alignment. Right on *cue.*", tone: "gold" },
];

const SPARK_BURSTS: SparkBurst[] = [
  { at: 2.1, x: 960, y: 460, count: 24, color: rift.mintBright, secondary: rift.arcaneVioletLight, radius: 340, duration: 0.65, seed: 3 },
  { at: 8.42, x: 775, y: 840, count: 28, color: rift.arcaneVioletLight, secondary: rift.crimsonEye, radius: 330, duration: 0.6, seed: 7 },
  { at: 9.28, x: 860, y: 715, count: 44, color: rift.solarGoldLight, secondary: rift.arcaneVioletLight, radius: 520, duration: 0.85, seed: 11 },
  { at: 11.72, x: 920, y: 585, count: 30, color: rift.solarGoldLight, secondary: rift.pureWhite, radius: 420, duration: 0.6, seed: 15 },
  { at: 16.02, x: 1205, y: 560, count: 32, color: rift.solarGoldLight, secondary: rift.arcaneVioletLight, radius: 390, duration: 0.58, seed: 19 },
  { at: 17.12, x: 1220, y: 520, count: 34, color: rift.solarGold, secondary: rift.pureWhite, radius: 420, duration: 0.58, seed: 23 },
  { at: 22.92, x: 970, y: 705, count: 28, color: rift.mintBright, secondary: rift.solarGoldLight, radius: 340, duration: 0.75, seed: 29 },
  { at: 24.22, x: 1325, y: 605, count: 56, color: rift.solarGoldLight, secondary: rift.arcaneVioletLight, radius: 720, duration: 0.95, seed: 37 },
];

type DustEvent = { at: number; x: number; y: number; dir: 1 | -1 | 0; size: number; dur?: number; seed: number };
const DUST_EVENTS: DustEvent[] = [
  { at: 9.3, x: 775, y: 882, dir: 0, size: 1.35, dur: 0.65, seed: 1 },
  { at: 15.05, x: 740, y: 882, dir: -1, size: 1.0, dur: 0.5, seed: 2 },
  { at: 17.95, x: 620, y: 882, dir: 1, size: 1.1, dur: 0.55, seed: 3 },
  { at: 18.25, x: 520, y: 882, dir: 1, size: 0.95, dur: 0.5, seed: 4 },
  { at: 21.02, x: 430, y: 882, dir: -1, size: 1.25, dur: 0.55, seed: 5 },
  { at: 21.62, x: 615, y: 882, dir: -1, size: 0.75, dur: 0.4, seed: 6 },
  { at: 22.88, x: 845, y: 882, dir: -1, size: 1.15, dur: 0.55, seed: 7 },
];

/** Kinetic anime ground impact dust & debris clouds triggered on landings, launches, and skids. */
const GroundDust: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {DUST_EVENTS.map((d, di) => {
      const dur = d.dur ?? 0.55;
      if (t < d.at || t > d.at + dur) return null;
      const p = clamp((t - d.at) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      return (
        <g key={di} opacity={(1 - p) * 0.72}>
          {/* Expanding ground shockwave ring on 0-dir radial landings */}
          {d.dir === 0 ? (
            <ellipse
              cx={d.x}
              cy={d.y}
              rx={mix(35, 250 * d.size, e)}
              ry={mix(10, 48 * d.size, e)}
              fill="none"
              stroke={rift.solarGoldLight}
              strokeWidth={mix(7, 1.5, p)}
              opacity={0.7}
            />
          ) : null}
          {Array.from({ length: 8 }, (_, i) => {
            const side = d.dir === 0 ? (i % 2 === 0 ? 1 : -1) : d.dir;
            const spread = (0.35 + hash(d.seed * 19 + i, 1) * 0.85) * 145 * d.size;
            const px = d.x + side * spread * e;
            const py = d.y - (12 + hash(d.seed * 19 + i, 2) * 58 * d.size) * e;
            const r = (14 + hash(d.seed * 19 + i, 3) * 24) * d.size * (0.65 + e * 0.6);
            return <circle key={i} cx={px} cy={py} r={r} fill={i % 3 === 0 ? "#8B7AA8" : "#3E3559"} opacity={0.68} />;
          })}
        </g>
      );
    })}
  </g>
);

/**
 * 30-Second "Birth of Flint" Action Vertical Slice (Visual Overhaul v2 — 900 frames @ 30fps).
 * Driven by dense per-beat keyframe curves (`sampleFlint` & `sampleWarden`), exact historical
 * sword motion-trails (`BladeMotionTrail`), velocity-lagging 3-fold cape physics, and ground dust FX.
 */
export const BirthOfFlintScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUid();
  const t = frame / fps;

  // Sample exact keyframed Flint & Shadow Warden states + Flint velocity for cloth cape lag
  const flint = sampleFlint(t);
  const flintPrev = sampleFlint(Math.max(0, t - 0.04));
  const flintVel = flint.visible && flintPrev.visible ? { x: (flint.x - flintPrev.x) / 0.04, y: (flint.y - flintPrev.y) / 0.04 } : { x: 0, y: 0 };
  const warden = sampleWarden(t);

  // Sample 8 historical sub-frames of Flint's exact Rift Blade position for fluid motion-trail smears!
  const bladeTrailSamples = flint.visible
    ? Array.from({ length: 8 }, (_, k) => {
        const s = sampleFlint(Math.max(9.15, t - k * 0.018));
        const w = flintSwordWorld(s, 1.08);
        return { hilt: w.hilt, tip: w.tip };
      })
    : [];

  /* ------------------------------------------------------------ CAMERA CHOREOGRAPHY */
  const camX = track(t, [
    [0, 960],
    [4.4, 960, "inOut"],
    [5.8, 1140, "out"],
    [8.4, 930, "inOut"],
    [9.3, 835, "expo"],
    [11.7, 860, "inOut"],
    [12.4, 810, "out"],
    [14.8, 800, "inOut"],
    [16.05, 1080, "expo"],
    [17.2, 1120, "out"],
    [18.6, 850, "inOut"],
    [21.0, 620, "out"],
    [22.9, 955, "expo"],
    [24.25, 1150, "expo"],
    [26.2, 910, "inOut"],
    [30, 910, "linear"],
  ]);

  const camY = track(t, [
    [0, 520],
    [4.4, 490, "inOut"],
    [5.8, 520, "out"],
    [8.4, 620, "inOut"],
    [9.3, 660, "expo"],
    [12.4, 620, "inOut"],
    [14.8, 610, "inOut"],
    [16.05, 535, "expo"],
    [17.2, 525, "out"],
    [18.6, 625, "inOut"],
    [21.0, 650, "out"],
    [22.9, 640, "expo"],
    [24.25, 590, "expo"],
    [26.2, 610, "inOut"],
    [30, 585, "linear"],
  ]);

  const camZoom = track(t, [
    [0, 1.04],
    [4.4, 1.18, "inOut"],
    [5.6, 1.05, "out"],
    [8.3, 1.16, "in"],
    [9.3, 1.36, "expo"],
    [11.8, 1.24, "out"],
    [14.1, 1.44, "out"],
    [15.2, 1.08, "out"],
    [16.1, 1.26, "expo"],
    [17.2, 1.28, "out"],
    [18.6, 1.04, "inOut"],
    [21.0, 1.26, "out"],
    [22.9, 1.38, "expo"],
    [24.25, 1.22, "expo"],
    [26.6, 1.14, "inOut"],
    [30, 1.18, "linear"],
  ]);

  const camRoll = track(t, [
    [0, 0],
    [8.2, 0],
    [9.3, -2.8, "expo"],
    [11.7, 2.2, "expo"],
    [12.5, -1.0, "out"],
    [16.05, 3.6, "expo"],
    [17.15, -3.2, "expo"],
    [18.5, 0, "out"],
    [21.1, 2.4, "out"],
    [22.9, -3.2, "expo"],
    [25.2, 0, "inOut"],
  ]);

  const shake =
    (t >= 2.0 && t < 2.6 ? (1 - (t - 2.0) / 0.6) * 18 : 0) +
    (t >= 8.4 && t < 9.1 ? (1 - (t - 8.4) / 0.7) * 26 : 0) +
    (t >= 9.28 && t < 10.0 ? (1 - (t - 9.28) / 0.72) * 34 : 0) +
    (t >= 11.7 && t < 12.1 ? (1 - (t - 11.7) / 0.4) * 16 : 0) +
    (t >= 16.0 && t < 16.4 ? (1 - (t - 16.0) / 0.4) * 20 : 0) +
    (t >= 17.1 && t < 17.5 ? (1 - (t - 17.1) / 0.4) * 22 : 0) +
    (t >= 22.88 && t < 23.5 ? (1 - (t - 22.88) / 0.62) * 16 : 0) +
    (t >= 24.2 && t < 25.2 ? (1 - (t - 24.2) / 1.0) * 42 : 0);

  const cam: CameraState = { x: camX, y: camY, zoom: camZoom, roll: camRoll, shake, handheld: 0.4 };

  /* ------------------------------------------------------------ PORTAL & FX TIMINGS */
  const portalOpen = track(t, [
    [0, 0.04],
    [1.8, 0.14, "inOut"],
    [2.6, 0.88, "expo"],
    [4.4, 1.0, "out"],
    [24.4, 1.0, "linear"],
    [26.8, 0.12, "inOut"],
    [30, 0.06, "linear"],
  ]);
  const portalX = track(t, [
    [0, 960],
    [4.5, 960],
    [6.0, 1290, "inOut"],
    [25.5, 1290],
    [27.2, 1180, "inOut"],
  ]);
  const portalY = track(t, [
    [0, 470],
    [4.5, 470],
    [6.0, 500, "inOut"],
    [25.5, 500],
    [27.2, 410, "inOut"],
  ]);
  const mintCrack = t >= 1.7 && t <= 2.6 ? 1 - (t - 1.7) / 0.9 : 0;
  const portalSurge =
    (t >= 8.9 && t <= 9.7 ? 1 - Math.abs(t - 9.25) / 0.45 : 0) +
    (t >= 24.0 && t <= 24.9 ? 1 - Math.abs(t - 24.3) / 0.6 : 0);

  const concreteOpacity = track(t, [
    [0, 0],
    [18.1, 0],
    [18.8, 1, "out"],
    [26.2, 1],
    [27.0, 0, "inOut"],
  ]);
  const phaseRing = track(t, [
    [0, 0],
    [22.7, 0],
    [23.0, 1, "expo"],
    [24.2, 1],
    [25.0, 0, "out"],
  ]);
  const speedIntensity =
    (t >= 15.2 && t <= 17.5 ? 0.82 : 0) +
    (t >= 20.95 && t <= 24.3 ? clamp((t - 20.95) / 0.25) * 0.92 : 0);

  const hudFracture = track(t, [
    [0, 0],
    [1.8, 0],
    [3.0, 1, "expo"],
  ]);
  const letterboxAmount = track(t, [
    [0, 0],
    [2.3, 0],
    [3.3, 1, "inOut"],
    [26.5, 1],
    [27.6, 0, "inOut"],
  ]);

  return (
    <AbsoluteFill style={{ background: rift.riftVoidDeep }}>
      <RiftCamera cam={cam} t={t}>
        {/* LAYER 0 (Depth 0.55): Painterly Fractured Twilight Avenue Backdrop */}
        <DepthPlane depth={0.55}>
          <Img
            src={staticFile("realms/fractured-avenue-bg.jpg")}
            style={{
              position: "absolute",
              left: -240,
              top: -135,
              width: 2400,
              height: 1350,
              objectFit: "cover",
              filter: `brightness(${mix(0.95, 0.72, clamp((t - 3.5) / 2.5))}) saturate(1.12)`,
            }}
          />
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <defs>
              <radialGradient id={`stWash${u}`} cx="62%" cy="48%" r="58%">
                <stop offset="0%" stopColor={rift.arcaneViolet} stopOpacity={0.34 * portalOpen} />
                <stop offset="55%" stopColor={rift.solarGold} stopOpacity={0.14 * portalOpen} />
                <stop offset="100%" stopColor={rift.riftVoidDeep} stopOpacity={0.48} />
              </radialGradient>
            </defs>
            <rect width={1920} height={1080} fill={`url(#stWash${u})`} style={{ mixBlendMode: "screen" }} />
          </svg>
        </DepthPlane>

        {/* LAYER 1 (Depth 0.8): Midground Vortex / Ember Particles */}
        <DepthPlane depth={0.8}>
          <MagicParticles
            t={t}
            count={46}
            mode={t < 9.2 ? "vortex" : "embers"}
            vortexCenter={{ x: portalX, y: portalY }}
            windX={t > 20.9 ? -190 : 55}
            intensity={0.45 + portalOpen * 0.55}
            seed={2}
          />
        </DepthPlane>

        {/* LAYER 2 (Depth 1.0): HERO COMBAT PLANE */}
        <DepthPlane depth={1.0}>
          <RiftPortal t={t} x={portalX} y={portalY} open={portalOpen} scale={1.08} mintCrack={mintCrack} surge={portalSurge} />

          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {/* Shadow Warden Boss (keyframe-driven!) */}
            <ShadowWarden state={warden} scale={1.06} t={t} />

            {/* Fallen Concrete Overpass */}
            <ConcreteOverpass x={985} y={882} scale={1.05} opacity={concreteOpacity} t={t} phaseRing={phaseRing} />

            {/* Quantum-Tunneling Beam piercing straight out the back of the concrete into the Warden's Heart! */}
            {flint.bladePhase > 0.25 ? (
              <g opacity={flint.bladePhase}>
                <polygon points="960,702 1355,585 1355,632 960,718" fill={rift.mintBright} opacity={0.78} />
                <polygon points="960,707 1355,598 1355,619 960,713" fill={rift.pureWhite} opacity={0.95} />
              </g>
            ) : null}

            {/* Ground Landing / Skid / Sprint Dust Clouds */}
            <GroundDust t={t} />

            {/* Automatic Exact Motion-History Sword Ribbon Trail */}
            <BladeMotionTrail samples={bladeTrailSamples} boost={flint.trailBoost} phase={flint.bladePhase} />

            {/* Flint — The Rift-Strider (dense keyframed combat + velocity-lagging cape!) */}
            <FlintRig
              state={flint}
              scale={1.08}
              t={t}
              vel={flintVel}
              shadowOpacity={clamp(1 - (880 - flint.y) / 140) * 0.55}
            />
          </svg>

          <ClashSparks t={t} bursts={SPARK_BURSTS} />
        </DepthPlane>

        {/* LAYER 3 (Depth 1.28): Foreground Glowing Shards */}
        <DepthPlane depth={1.28} blur={1.5}>
          <MagicParticles t={t} count={16} mode="foreground" windX={95} intensity={0.75} seed={9} />
        </DepthPlane>
      </RiftCamera>

      {/* SCREEN-SPACE CINEMA OVERLAYS */}
      <SpeedLines t={t} intensity={speedIntensity} cx={1080} cy={560} color={flint.bladePhase > 0.3 ? rift.mintBright : rift.solarGoldLight} />
      <ImpactOverlay t={t} at={9.22} cx={845} cy={650} color={rift.solarGoldLight} />
      <ImpactOverlay t={t} at={24.2} cx={1180} cy={540} impactFramesDur={0.1} color={rift.solarGold} />

      <Letterbox amount={letterboxAmount} />
      <FracturedHUD t={t} fracture={hudFracture} opacity={t < 27.6 ? 1 : 0} />
      <HeroTitleSlam t={t} at={9.6} until={12.4} name="FLINT" subtitle="THE RIFT-STRIDER" />
      <ActionCaption t={t} lines={CAPTIONS} />
      <RiftEndSting t={t} at={27.7} />
    </AbsoluteFill>
  );
};
