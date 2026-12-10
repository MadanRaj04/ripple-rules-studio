import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { rift } from "../brand/tokens";
import { ClashFlares, SkidDust, SmearFans } from "../combat/CombatFX";
import { FlintFighter, RiftLancer } from "../combat/Fighters";
import { DUEL_DUST, DUEL_FLARES, DUEL_HIT_STOPS, DUEL_SMEARS, FLINT_TIMELINE, LANCER_TIMELINE, toRawTime } from "../combat/duelChoreography";
import { sampleTimeline, warpCombatTime } from "../combat/skeleton";
import { DepthPlane, RiftCamera, type CameraState } from "../engine/camera";
import { clamp, track, useUid } from "../engine/math";
import { ImpactOverlay, SpeedLines } from "../fx/ImpactFrames";
import { MagicParticles } from "../fx/MagicParticles";
import { Letterbox } from "../fx/RiftHUD";
import { RiftPortal } from "../fx/RiftPortal";

/**
 * High-Speed Stick Nodes / Alan Becker-Grade Sword vs. Spear Combat Duel (510 frames @ 30fps = 17.0s).
 * Engineered directly from analysis of `Practice sword spear fight.mp4` and `Zen Vs Pish`:
 *  - Agile 12-joint FK martial skeletons (Flint with Rift Blade vs. Shadow Lancer with Arcane Spear)
 *  - True 3–5 frame simultaneous HIT-STOP freezes on every steel clash
 *  - Ghost dash afterimages, bold solid 90°–240° smear crescents, cross-flare clash sparks,
 *    skidding dust puffs, blade-lock zoom tension, and supersonic cross-arena finisher!
 */
export const SwordDuelScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUid();

  const rawT = frame / fps;
  const { t, inHitStop } = warpCombatTime(rawT, DUEL_HIT_STOPS);

  // Sample exact combat poses + instantaneous velocities for cape/scarf physics
  const flint = sampleTimeline(FLINT_TIMELINE, t);
  const flintPrev = sampleTimeline(FLINT_TIMELINE, Math.max(0, t - 0.035));
  const flintVel = { x: (flint.x - flintPrev.x) / 0.035, y: (flint.y - flintPrev.y) / 0.035 };

  const lancer = sampleTimeline(LANCER_TIMELINE, t);
  const lancerPrev = sampleTimeline(LANCER_TIMELINE, Math.max(0, t - 0.035));
  const lancerVel = { x: (lancer.x - lancerPrev.x) / 0.035, y: (lancer.y - lancerPrev.y) / 0.035 };

  // Dynamic midpoint camera tracking BOTH fighters (tightening on blade-locks & aerial vaults!)
  const midX = (flint.x + lancer.x) * 0.5;
  const midY = Math.min(flint.y, lancer.y) - 140;
  const spread = Math.abs(flint.x - lancer.x);
  const autoZoom = clamp(1.48 - spread / 2600, 1.02, 1.42);
  const lockZoom = track(t, [
    [0, 1.0],
    [8.0, 1.0],
    [8.4, 1.24, "out"],
    [9.9, 1.32, "inOut"],
    [10.2, 0.96, "expo"],
    [12.3, 0.96],
    [12.66, 1.18, "expo"],
    [13.4, 1.02, "out"],
    [14.7, 1.24, "inOut"],
  ]);

  const camX = t > 14.3 ? flint.x - 80 : midX;
  const camY = t > 14.3 ? 670 : clamp(midY, 540, 690);
  const camZoom = autoZoom * lockZoom;

  // Punchy impulse camera shake triggered on every clash flare!
  let shake = inHitStop ? 18 : 0;
  for (const f of DUEL_FLARES) {
    if (rawT >= f.at && rawT < f.at + 0.35) {
      shake += (1 - (rawT - f.at) / 0.35) * (f.shockwave ? 24 : 13);
    }
  }

  const cam: CameraState = {
    x: camX,
    y: camY,
    zoom: camZoom,
    roll: t >= 8.15 && t <= 10.1 ? -2.2 : t >= 12.5 && t <= 12.9 ? 3.2 : 0,
    shake,
    handheld: 0.35,
  };

  // Ghost afterimages trailing behind fighters during supersonic dashes & kicks (Zen 00:05!)
  const flintGhosts =
    flint.afterimage > 0.1
      ? [0.04, 0.08].map((dt, idx) => ({
          pose: sampleTimeline(FLINT_TIMELINE, Math.max(0, t - dt)),
          op: flint.afterimage * (idx === 0 ? 0.34 : 0.16),
        }))
      : [];
  const lancerGhosts =
    lancer.afterimage > 0.1
      ? [0.04, 0.08].map((dt, idx) => ({
          pose: sampleTimeline(LANCER_TIMELINE, Math.max(0, t - dt)),
          op: lancer.afterimage * (idx === 0 ? 0.34 : 0.16),
        }))
      : [];

  const speedLines =
    (t >= 0.72 && t <= 1.08 ? 0.85 : 0) +
    (t >= 12.42 && t <= 12.88 ? 0.95 : 0);

  return (
    <AbsoluteFill style={{ background: rift.riftVoidDeep }}>
      <RiftCamera cam={cam} t={rawT}>
        {/* LAYER 0: Painterly Dark-Fantasy Avenue (subtly darkened so glowing fighters & smears pop 100%!) */}
        <DepthPlane depth={0.5}>
          <Img
            src={staticFile("realms/fractured-avenue-bg.jpg")}
            style={{
              position: "absolute",
              left: -280,
              top: -150,
              width: 2480,
              height: 1380,
              objectFit: "cover",
              filter: "brightness(0.58) contrast(1.08) saturate(1.05)",
            }}
          />
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <defs>
              <linearGradient id={`duelFl${u}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0D091D" stopOpacity={0} />
                <stop offset="76%" stopColor="#090616" stopOpacity={0.78} />
                <stop offset="100%" stopColor="#05030C" stopOpacity={0.96} />
              </linearGradient>
            </defs>
            <rect width={1920} height={1080} fill={`url(#duelFl${u})`} />
          </svg>
        </DepthPlane>

        {/* LAYER 1: Distant Glowing Rift Portal + Ambient Embers */}
        <DepthPlane depth={0.72}>
          <RiftPortal t={rawT} x={960} y={440} open={0.72} scale={0.9} />
          <MagicParticles t={rawT} count={34} windX={45} intensity={0.65} seed={11} />
        </DepthPlane>

        {/* LAYER 2: HERO DUEL ARENA — Crisp Ground Line, Dust, Afterimages, Fighters, Smears, Sparks! */}
        <DepthPlane depth={1.0}>
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {/* Crisp luminous ground reflection horizon line (gives crystal-clear Stick Nodes foot grounding!) */}
            <line x1={-300} y1={846} x2={2220} y2={846} stroke={rift.arcaneVioletLight} strokeWidth={2.5} opacity={0.35} />
            <ellipse cx={flint.x} cy={846} rx={58} ry={10} fill="#04020A" opacity={clamp(1 - (840 - flint.y) / 220) * 0.7} />
            <ellipse cx={lancer.x} cy={846} rx={58} ry={10} fill="#04020A" opacity={clamp(1 - (840 - lancer.y) / 220) * 0.7} />

            {/* Ground Skid & Dash Dust Clouds */}
            <SkidDust rawT={rawT} events={DUEL_DUST} />

            {/* Supersonic Ghost Afterimages (Zen Vs Pish style!) */}
            {flintGhosts.map((g, i) => (
              <FlintFighter key={`fg${i}`} pose={g.pose} scale={1.18} t={rawT} ghostOpacity={g.op} />
            ))}
            {lancerGhosts.map((g, i) => (
              <RiftLancer key={`lg${i}`} pose={g.pose} scale={1.2} t={rawT} ghostOpacity={g.op} />
            ))}

            {/* Bold Solid Stick-Nodes Smear Crescents (behind & around strikes) */}
            <SmearFans t={t} smears={DUEL_SMEARS} />

            {/* Rival Shadow Lancer (Arcane Spear) */}
            <RiftLancer pose={lancer} scale={1.2} t={rawT} vel={lancerVel} />

            {/* Flint — The Rift-Strider (Rift Blade) */}
            <FlintFighter pose={flint} scale={1.18} t={rawT} vel={flintVel} />

            {/* Explosive Cross-Flares, Shockwave Halos & Metallic Sparks */}
            <ClashFlares rawT={rawT} flares={DUEL_FLARES} />
          </svg>
        </DepthPlane>

        {/* LAYER 3: Fast Foreground Embers */}
        <DepthPlane depth={1.25} blur={1.2}>
          <MagicParticles t={rawT} count={14} mode="foreground" windX={85} intensity={0.65} seed={17} />
        </DepthPlane>
      </RiftCamera>

      {/* SCREEN-SPACE ACTION FX */}
      <SpeedLines t={rawT} intensity={speedLines} cx={960} cy={620} color={rift.solarGoldLight} />
      {/* 2-Frame Inverted Anime Impact Frame on the Supersonic Cross-Arena Finisher! */}
      <ImpactOverlay t={rawT} at={toRawTime(12.66)} cx={960} cy={620} impactFramesDur={0.095} color={rift.solarGoldLight} />
      <Letterbox amount={1} />
    </AbsoluteFill>
  );
};
