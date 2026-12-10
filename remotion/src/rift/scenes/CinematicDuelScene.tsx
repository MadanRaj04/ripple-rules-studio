import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { rift } from "../brand/tokens";
import { JointDrivenEnemy } from "../characters/EnemyRig";
import { JointDrivenFlint, type FlintExpressionType } from "../characters/FlintRig";
import { STEP2_CLASH_TIMES, STEP2_LOCK_RANGE, STEP2_SPEAR, STEP2_SWORD } from "../combat/step2Training";
import { sampleSpline, segmentContact, solveStickWorld } from "../combat/spline";
import { DepthPlane, RiftCamera, type CameraState } from "../engine/camera";
import { clamp, mix, track, useUid } from "../engine/math";
import { ImpactOverlay, SpeedLines } from "../fx/ImpactFrames";
import { MagicParticles } from "../fx/MagicParticles";
import { Letterbox } from "../fx/RiftHUD";
import { RiftPortal } from "../fx/RiftPortal";
import { BladeLockLightning, ClashImpactFX, DashSpeedLines, GroundDustBurst, StickmanGhost } from "../fx/StickCombatFX";

const F = (fr: number) => fr / 24;

const DUST_CUES: { f: number; fighter: "sword" | "spear"; dir: number; intensity: number }[] = [
  { f: 4, fighter: "spear", dir: 1, intensity: 0.9 },
  { f: 13, fighter: "spear", dir: 1, intensity: 1.05 },
  { f: 25, fighter: "sword", dir: -1, intensity: 0.95 },
  { f: 40, fighter: "sword", dir: 0, intensity: 1.1 },
  { f: 77, fighter: "sword", dir: -1, intensity: 0.95 },
  { f: 87, fighter: "spear", dir: -1, intensity: 1.05 },
  { f: 93, fighter: "sword", dir: 0, intensity: 1.05 },
  { f: 96, fighter: "sword", dir: 1, intensity: 1.4 },
  { f: 107, fighter: "sword", dir: -1, intensity: 1.3 },
  { f: 119, fighter: "spear", dir: 1, intensity: 0.95 },
  { f: 155, fighter: "sword", dir: -1, intensity: 1.15 },
  { f: 155, fighter: "spear", dir: 1, intensity: 1.15 },
];

const HEAVY_CLASH_FRAMES = new Set([22, 123, 135]);

/**
 * Step 5 — Full Cinematic Rift Realms Duel (168 frames @ 24 fps = 7.00s).
 * Combines:
 *  - Approved 3-layer closed-path cel-shaded modular puppets (Flint + Rift Blade vs. Dark Spearman + Dark Spear)
 *  - Mathematically verified 168-frame choreography (7 exact 0.0 px clashes, 2-bone IK feet, 0 collisions)
 *  - Full first-draft cinematic pipeline:
 *      * 2.5D multi-plane `RiftCamera` + `DepthPlane` sequence (establishing wide, whip push-ins,
 *        aerial vault tilt, flurry tight shots, Dutch-angle X Blade-Lock zoom, recoil pull-back)
 *      * Painterly `fractured-avenue-bg.jpg` + towering live `RiftPortal` opening into `rift-realm-vista.jpg`
 *      * Background & blurred foreground `MagicParticles` (solar embers + violet diamond shards)
 *      * Radial anime `SpeedLines` on leap & torpedo dash + 2-frame high-contrast sakuga `ImpactOverlay` on X-Lock!
 *      * Widescreen cinema `Letterbox` & automatic 16:9 / 9:16 dual-aspect framing!
 */
export const CinematicDuelScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUid();
  const t = frame / fps;
  const scale = 1.15;

  const isUpright = (rot: number) => {
    const m = ((rot % 360) + 360) % 360;
    return m <= 12 || m >= 348;
  };

  const swordPose = sampleSpline(STEP2_SWORD, t);
  const spearPose = sampleSpline(STEP2_SPEAR, t);
  const swordJoints = solveStickWorld(swordPose, "sword", scale);
  const spearJoints = solveStickWorld(spearPose, "spear", scale);

  // Instantaneous velocities (px/s) driving cloth & cape secondary motion
  const prevT = Math.max(0, t - 2 / fps);
  const swPrev = sampleSpline(STEP2_SWORD, prevT);
  const spPrev = sampleSpline(STEP2_SPEAR, prevT);
  const dtVel = Math.max(1e-3, t - prevT);
  const swordVel = { x: (swordPose.x - swPrev.x) / dtVel, y: (swordPose.y - swPrev.y) / dtVel };
  const spearVel = { x: (spearPose.x - spPrev.x) / dtVel, y: (spearPose.y - spPrev.y) / dtVel };

  // Dense 8-sample sub-frame weapon history for tapered curved slash ribbons
  const sampleSubHist = (tl: typeof STEP2_SWORD, kind: "sword" | "spear") =>
    Array.from({ length: 8 }, (_, k) => {
      const p = sampleSpline(tl, Math.max(0, t - k * 0.011));
      const j = solveStickWorld(p, kind, scale);
      return { start: j.weaponStart, end: j.weaponEnd, hilt: j.weaponHilt, upright: isUpright(p.bodyRot) };
    });

  const swordSub = sampleSubHist(STEP2_SWORD, "sword");
  const spearSub = sampleSubHist(STEP2_SPEAR, "spear");

  // Active clashes at exact verified 0.0 px contact points
  const activeClashes = STEP2_CLASH_TIMES.map((ct, idx) => {
    const lt = t - ct;
    if (lt < -1e-4 || lt > 0.36) return null;
    const sj = solveStickWorld(sampleSpline(STEP2_SWORD, ct), "sword", scale);
    const pj = solveStickWorld(sampleSpline(STEP2_SPEAR, ct), "spear", scale);
    const pt = segmentContact(sj.weaponStart, sj.weaponEnd, pj.weaponStart, pj.weaponEnd).point;
    const cf = Math.round(ct * fps);
    return { pt, lt: Math.max(0, lt), heavy: HEAVY_CLASH_FRAMES.has(cf), seed: idx + 1, cf };
  }).filter((x): x is NonNullable<typeof x> => x !== null);

  const inLock = t >= STEP2_LOCK_RANGE[0] - 1e-4 && t <= STEP2_LOCK_RANGE[1] + 1e-4;
  const lockPt = segmentContact(swordJoints.weaponStart, swordJoints.weaponEnd, spearJoints.weaponStart, spearJoints.weaponEnd).point;

  // Torpedo Dash Afterimages & Wind-Shear Lines (f97..f108)
  const dashStrength = (() => {
    if (frame < 97 || frame > 108) return 0;
    if (frame <= 100) return clamp((frame - 97) / 3);
    if (frame <= 105) return 1;
    return clamp(1 - (frame - 105) / 3);
  })();

  const dashGhosts =
    dashStrength > 0.05
      ? [1, 2, 3].map((lag) => {
          const p = sampleSpline(STEP2_SWORD, Math.max(0, t - lag * 0.028));
          return {
            joints: solveStickWorld(p, "sword", scale),
            opacity: dashStrength * (0.44 - lag * 0.1),
            tint: lag === 1 ? rift.solarGold : rift.arcaneVioletLight,
          };
        })
      : [];

  // Dynamic Character Expressions & Weapon Glow
  const flintExpression: FlintExpressionType =
    inLock || dashStrength > 0.25 || activeClashes.some((c) => c.lt < 0.2)
      ? "fierce"
      : frame >= 156
        ? "smirk"
        : "determined";

  const flintSwordGlow = inLock ? 1.0 : activeClashes.some((c) => c.lt < 0.22) ? 0.98 : dashStrength > 0.1 ? 0.94 : 0.78;
  const enemyEyeFlare = inLock ? 1.0 : activeClashes.some((c) => c.lt < 0.22) ? 0.92 : 0.35;
  const enemySpearGlow = inLock ? 1.0 : activeClashes.some((c) => c.lt < 0.22) ? 0.96 : 0.8;

  /* ======================== MULTI-BEAT CINEMATIC CAMERA SEQUENCE ======================== */
  const midX = (swordPose.x + spearPose.x) * 0.5;
  const minY = Math.min(swordPose.y, spearPose.y);
  const spread = Math.abs(swordPose.x - spearPose.x);

  // Beat-choreographed cinematic zoom curve (establishing -> whip push-in -> vault pull -> flurry push -> dash wide -> X-lock dramatic zoom -> recoil pull-back)
  const seqZoom = track(t, [
    [F(0), 1.04],
    [F(6), 1.06, "out"],
    [F(13), 1.24, "expo"], // Whip push-in on Clash #1!
    [F(22), 1.30, "inOut"], // Tight impact on Clash #2!
    [F(33), 1.06, "out"], // Pull cleanly wide for high Front-Flip Vault!
    [F(44), 1.14, "inOut"], // Pivot frame
    [F(49), 1.26, "expo"], // Push into 3-Hit Flurry!
    [F(60), 1.32, "inOut"], // Low parry tight shot
    [F(72), 1.28, "inOut"], // Rising uppercut
    [F(84), 1.02, "out"], // Pull wide for Backflip + Staff-Spin!
    [F(103), 1.04, "inOut"], // Wide frame catching full Anime Torpedo Dash!
    [F(112), 1.18, "out"], // Dive low under high sweep
    [F(123), 1.30, "expo"], // Inside power slash Clash #6!
    [F(135), 1.34, "expo"], // Climax X Blade-Lock Impact!
    [F(145), 1.46, "inOut"], // Slow dramatic tension push-in during X-Lock!
    [F(153), 1.08, "expo"], // Explosive recoil pull-back!
    [F(168), 1.12, "out"], // Heroic closing standoff settle
  ]);

  // Safety clamp so wide leaps/dashes never crop fighters off-edge
  const safeSpreadMaxZoom = clamp(1.52 - spread / 2150, 1.0, 1.48);
  const clashZoomPunch = activeClashes.reduce((acc, c) => {
    if (c.lt > 0.2) return acc;
    return Math.max(acc, Math.sin((c.lt / 0.2) * Math.PI) * (c.heavy ? 0.065 : 0.03));
  }, 0);
  const camZoom = Math.min(seqZoom, safeSpreadMaxZoom) + clashZoomPunch;

  // Dynamic Dutch-angle roll matching combat beats
  const camRoll = track(t, [
    [F(0), 0],
    [F(13), -1.8, "expo"],
    [F(22), 2.2, "inOut"],
    [F(32), 0, "out"],
    [F(49), -1.6, "out"],
    [F(60), 1.8, "inOut"],
    [F(72), -2.0, "inOut"],
    [F(84), 0, "out"],
    [F(102), -2.4, "out"], // Tilts dynamically into Flint's torpedo dash!
    [F(112), 0, "out"],
    [F(123), 2.4, "expo"],
    [F(135), -3.2, "expo"], // Dramatic Dutch angle on Final X Blade-Lock!
    [F(145), -3.6, "inOut"],
    [F(154), 0, "expo"],
    [F(168), 0],
  ]);

  // Vertical framing tracks high aerial vaults & dips low on ground parries
  const targetY = clamp(minY - 190, 495, 625);
  const camX = mix(960, midX, 0.72);

  // Impulse shake on clashes + high-tension vibration during X Blade-Lock
  const clashShake = activeClashes.reduce((acc, c) => {
    if (c.lt > 0.2) return acc;
    return Math.max(acc, (1 - c.lt / 0.2) * (c.heavy ? 18 : 10));
  }, inLock ? 4.5 : 0);

  const cam: CameraState = {
    x: camX,
    y: targetY,
    zoom: camZoom,
    roll: camRoll,
    shake: clashShake,
    handheld: 0.35,
  };

  // Rift Portal surge energy pulses on heavy clashes & Final X Blade-Lock!
  const portalSurge = clamp(
    (inLock ? 0.78 : 0) +
      activeClashes.reduce((acc, c) => Math.max(acc, c.heavy ? Math.max(0, 1 - c.lt / 0.3) * 0.85 : 0), 0),
  );

  // Radial anime SpeedLines on Opening Leap (f6..f13) & Torpedo Dash (f97..f108)!
  const leapLines = frame >= 6 && frame <= 13 ? Math.sin(((frame - 6) / 7) * Math.PI) * 0.7 : 0;
  const speedLinesIntensity = clamp(Math.max(leapLines, dashStrength * 0.92));

  return (
    <AbsoluteFill style={{ background: rift.riftVoidDeep }}>
      <RiftCamera cam={cam} t={t}>
        {/* ======================== LAYER 0 (depth 0.50): PAINTERLY FRACTURED AVENUE BACKDROP ======================== */}
        <DepthPlane depth={0.5}>
          <Img
            src={staticFile("realms/fractured-avenue-bg.jpg")}
            style={{
              position: "absolute",
              left: -340,
              top: -180,
              width: 2600,
              height: 1440,
              objectFit: "cover",
              filter: "brightness(0.56) contrast(1.1) saturate(1.12)",
            }}
          />
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <defs>
              <linearGradient id={`s5Fog${u}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0C081E" stopOpacity={0.28} />
                <stop offset="68%" stopColor="#0A071A" stopOpacity={0.62} />
                <stop offset="100%" stopColor="#05030D" stopOpacity={0.96} />
              </linearGradient>
            </defs>
            <rect width={1920} height={1080} fill={`url(#s5Fog${u})`} />
          </svg>
        </DepthPlane>

        {/* ======================== LAYER 1 (depth 0.72): TOWERING RIFT PORTAL + AMBIENT EMBERS ======================== */}
        <DepthPlane depth={0.72}>
          <RiftPortal t={t} x={960} y={440} open={0.78} scale={0.95} surge={portalSurge} />
          <MagicParticles t={t} count={38} windX={48} intensity={0.78} seed={11} />
        </DepthPlane>

        {/* ======================== LAYER 2 (depth 1.00): HERO COMBAT ARENA (FLINT vs. DARK SPEARMAN) ======================== */}
        <DepthPlane depth={1.0}>
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs>
              <linearGradient id={`s5Fl${u}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#120E24" stopOpacity={0.92} />
                <stop offset="36%" stopColor="#0B0818" stopOpacity={0.97} />
                <stop offset="100%" stopColor="#05030B" stopOpacity={1} />
              </linearGradient>
              <linearGradient id={`s5Hor${u}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={rift.arcaneViolet} stopOpacity={0} />
                <stop offset="22%" stopColor={rift.arcaneVioletLight} stopOpacity={0.55} />
                <stop offset="50%" stopColor={rift.solarGoldLight} stopOpacity={0.85} />
                <stop offset="78%" stopColor={rift.arcaneVioletLight} stopOpacity={0.55} />
                <stop offset="100%" stopColor={rift.arcaneViolet} stopOpacity={0} />
              </linearGradient>
              <clipPath id={`s5FlClip${u}`}>
                <rect x={-700} y={782} width={3320} height={420} />
              </clipPath>
            </defs>

            {/* Dark Reflective Fractured Street Ground Plane (exact boot-sole grounding at y = 782!) */}
            <rect x={-700} y={782} width={3320} height={580} fill={`url(#s5Fl${u})`} />
            {/* Subtle glowing violet floor perspective seams + Rift cracks */}
            <g opacity={0.16} stroke={rift.arcaneVioletLight} strokeWidth={1.6}>
              {Array.from({ length: 15 }, (_, i) => {
                const gx = -40 + i * 150;
                const spreadX = (gx - 960) * 1.9;
                return <line key={i} x1={gx} y1={782} x2={960 + spreadX} y2={1220} />;
              })}
              <line x1={-700} y1={850} x2={2620} y2={850} opacity={0.5} />
              <line x1={-700} y1={945} x2={2620} y2={945} opacity={0.32} />
            </g>
            {/* Luminous Rift Horizon Rim Line */}
            <line x1={-500} y1={782} x2={2420} y2={782} stroke={`url(#s5Hor${u})`} strokeWidth={3.6} />

            {/* Wet-Street Mirrored Reflections anchored directly at y = 782 */}
            <g clipPath={`url(#s5FlClip${u})`} opacity={0.22}>
              <g transform="translate(0 782) scale(1 -0.62) translate(0 -782)">
                <StickmanGhost joints={spearJoints} tint="#E11D48" opacity={0.72} scale={scale} />
                <StickmanGhost joints={swordJoints} tint={rift.solarGold} opacity={0.8} scale={scale} />
                {activeClashes.map((c) => (
                  <circle key={c.seed} cx={c.pt.x} cy={c.pt.y} r={82 * (1 - c.lt / 0.36)} fill={rift.solarGoldLight} opacity={0.62} />
                ))}
              </g>
            </g>

            {/* Dynamic Grounded Contact Shadows */}
            {[spearPose, swordPose].map((p, idx) => {
              const airFade = clamp(1 - (780 - p.y) / 340);
              return (
                <ellipse
                  key={idx}
                  cx={p.x}
                  cy={785}
                  rx={72 * (0.55 + 0.45 * airFade)}
                  ry={10 * (0.55 + 0.45 * airFade)}
                  fill="#030208"
                  opacity={0.72 * airFade}
                />
              );
            })}

            {/* Ground Launch, Landing & Brake Dust Bursts */}
            {DUST_CUES.map((cue, idx) => {
              const dt = t - F(cue.f);
              if (dt < 0 || dt > 0.34) return null;
              const pAt = sampleSpline(cue.fighter === "sword" ? STEP2_SWORD : STEP2_SPEAR, F(cue.f));
              return (
                <GroundDustBurst
                  key={idx}
                  x={pAt.x}
                  y={782}
                  progress={clamp(dt / 0.34)}
                  dir={cue.dir}
                  intensity={cue.intensity}
                  seed={idx * 17 + cue.f}
                />
              );
            })}

            {/* Torpedo Dash Wind-Shear Lines & Translucent Afterimages */}
            {dashStrength > 0.02 ? (
              <DashSpeedLines x={swordPose.x} y={swordJoints.pelvis.y} dir={-1} strength={dashStrength} frame={frame} />
            ) : null}
            {dashGhosts.map((g, idx) => (
              <StickmanGhost key={idx} joints={g.joints} tint={g.tint} opacity={g.opacity} scale={scale} />
            ))}

            {/* Dark Spearman — Modular Cel-Shaded Puppet Rig (Blooming Dark Spear + Red Cape + Armor!) */}
            <JointDrivenEnemy
              pose={spearPose}
              velocity={spearVel}
              t={t}
              eyeFlare={enemyEyeFlare}
              spearGlow={enemySpearGlow}
              scale={scale}
              subHistory={spearSub}
              uid={`s5-en-${u}`}
            />

            {/* Flint — Modular Cel-Shaded Puppet Rig (Closed-Path 3-Layer Shading + Blooming Rift Blade!) */}
            <JointDrivenFlint
              pose={swordPose}
              velocity={swordVel}
              t={t}
              expression={flintExpression}
              swordGlow={flintSwordGlow}
              scale={scale}
              subHistory={swordSub}
              uid={`s5-fl-${u}`}
            />

            {/* Clash Shockwaves, 8-Point Star Flares & Gravity-Bouncing Sparks */}
            {activeClashes.map((c) => (
              <ClashImpactFX key={c.seed} pt={c.pt} lt={c.lt} heavy={c.heavy} seed={c.seed} />
            ))}

            {/* Live Electric Arcs crackling during Final X Blade-Lock */}
            {inLock ? <BladeLockLightning pt={lockPt} frame={frame} intensity={1.0} /> : null}
          </svg>
        </DepthPlane>

        {/* ======================== LAYER 3 (depth 1.25): BLURRED FOREGROUND MAGICAL EMBERS ======================== */}
        <DepthPlane depth={1.25} blur={1.4}>
          <MagicParticles t={t} count={18} mode="foreground" windX={95} intensity={0.75} seed={17} />
        </DepthPlane>
      </RiftCamera>

      {/* ======================== SCREEN-SPACE CINEMA ACTION FX ======================== */}
      {/* Radial Anime SpeedLines on Opening Leap & Anime Torpedo Dash */}
      <SpeedLines t={t} intensity={speedLinesIntensity} cx={960} cy={580} color={rift.solarGoldLight} />

      {/* 2-Frame High-Contrast Sakuga Impact Overlay + Dual Crystalline Shockwaves on Final X Blade-Lock (f135)! */}
      <ImpactOverlay t={t} at={F(135)} cx={960} cy={530} impactFramesDur={0.082} color={rift.solarGoldLight} />

      {/* Subtle Widescreen Cinema Vignette & Letterbox Bars */}
      <svg
        viewBox="0 0 1920 1080"
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <radialGradient id={`s5Vig${u}`} cx="50%" cy="50%" r="72%">
            <stop offset="56%" stopColor="#000000" stopOpacity={0} />
            <stop offset="100%" stopColor="#03020A" stopOpacity={0.52} />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill={`url(#s5Vig${u})`} />
      </svg>
      <Letterbox amount={1} />
    </AbsoluteFill>
  );
};
