import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { JointDrivenEnemy } from "../characters/EnemyRig";
import { JointDrivenFlint, type FlintExpressionType } from "../characters/FlintRig";
import { BladeLockLightning, ClashImpactFX, DashSpeedLines, GroundDustBurst, StickmanGhost } from "../fx/StickCombatFX";
import { STEP2_CLASH_TIMES, STEP2_LOCK_RANGE, STEP2_SPEAR, STEP2_SWORD } from "../combat/step2Training";
import { sampleSpline, segmentContact, solveStickWorld } from "../combat/spline";
import { clamp, hash, mix } from "../engine/math";

const F = (fr: number) => fr / 24;

const DUST_CUES: { f: number; fighter: "sword" | "spear"; dir: number; intensity: number }[] = [
  { f: 4, fighter: "spear", dir: 1, intensity: 0.9 },
  { f: 13, fighter: "spear", dir: 1, intensity: 1.0 },
  { f: 25, fighter: "sword", dir: -1, intensity: 0.95 },
  { f: 40, fighter: "sword", dir: 0, intensity: 1.05 },
  { f: 77, fighter: "sword", dir: -1, intensity: 0.9 },
  { f: 87, fighter: "spear", dir: -1, intensity: 1.0 },
  { f: 93, fighter: "sword", dir: 0, intensity: 1.0 },
  { f: 96, fighter: "sword", dir: 1, intensity: 1.35 },
  { f: 107, fighter: "sword", dir: -1, intensity: 1.25 },
  { f: 119, fighter: "spear", dir: 1, intensity: 0.9 },
  { f: 155, fighter: "sword", dir: -1, intensity: 1.1 },
  { f: 155, fighter: "spear", dir: 1, intensity: 1.1 },
];

const HEAVY_CLASH_FRAMES = new Set([22, 123, 135]);

/**
 * Step 4 — Character & Weapon Swap Stage (168 frames @ 24 fps = 7.00s).
 * Swaps Character-Sheet-faithful Flint (Rift Blade) & Shadow Warden (Rift Spear) directly onto
 * our mathematically verified Step 2 2-bone-IK skeleton + Step 3 sakuga FX & dynamic camera!
 */
export const CharacterSwapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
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

  // Instantaneous velocities (px/s) for realistic trailing cape, gold ribbons & crimson scarf!
  const prevT = Math.max(0, t - 2 / fps);
  const swPrev = sampleSpline(STEP2_SWORD, prevT);
  const spPrev = sampleSpline(STEP2_SPEAR, prevT);
  const dtVel = Math.max(1e-3, t - prevT);
  const swordVel = { x: (swordPose.x - swPrev.x) / dtVel, y: (swordPose.y - swPrev.y) / dtVel };
  const spearVel = { x: (spearPose.x - spPrev.x) / dtVel, y: (spearPose.y - spPrev.y) / dtVel };

  // Dense 8-sample sub-frame weapon history for silky curved slash ribbons
  const sampleSubHist = (tl: typeof STEP2_SWORD, kind: "sword" | "spear") =>
    Array.from({ length: 8 }, (_, k) => {
      const p = sampleSpline(tl, Math.max(0, t - k * 0.011));
      const j = solveStickWorld(p, kind, scale);
      return { start: j.weaponStart, end: j.weaponEnd, hilt: j.weaponHilt, upright: isUpright(p.bodyRot) };
    });

  const swordSub = sampleSubHist(STEP2_SWORD, "sword");
  const spearSub = sampleSubHist(STEP2_SPEAR, "spear");

  const activeClashes = STEP2_CLASH_TIMES.map((ct, idx) => {
    const lt = t - ct;
    if (lt < -1e-4 || lt > 0.36) return null;
    const sj = solveStickWorld(sampleSpline(STEP2_SWORD, ct), "sword", scale);
    const pj = solveStickWorld(sampleSpline(STEP2_SPEAR, ct), "spear", scale);
    const pt = segmentContact(sj.weaponStart, sj.weaponEnd, pj.weaponStart, pj.weaponEnd).point;
    const cf = Math.round(ct * fps);
    return { pt, lt: Math.max(0, lt), heavy: HEAVY_CLASH_FRAMES.has(cf), seed: idx + 1, cf };
  }).filter((x): x is NonNullable<typeof x> => x !== null);

  const heavyImpactFlash = HEAVY_CLASH_FRAMES.has(frame) ? 1 : 0;
  const inLock = t >= STEP2_LOCK_RANGE[0] - 1e-4 && t <= STEP2_LOCK_RANGE[1] + 1e-4;
  const lockPt = segmentContact(swordJoints.weaponStart, swordJoints.weaponEnd, spearJoints.weaponStart, spearJoints.weaponEnd).point;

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
            opacity: dashStrength * (0.42 - lag * 0.1),
            tint: lag === 1 ? "#FFB020" : "#A78BFA",
          };
        })
      : [];

  // Dynamic Character-Sheet Facial Expressions synced to combat intensity!
  const flintExpression: FlintExpressionType =
    inLock || dashStrength > 0.25 || activeClashes.some((c) => c.lt < 0.2)
      ? "fierce"
      : frame >= 156
        ? "smirk"
        : "determined";

  const flintSwordGlow = inLock ? 1.0 : activeClashes.some((c) => c.lt < 0.22) ? 0.96 : dashStrength > 0.1 ? 0.92 : 0.72;
  const wardenEyeFlare = inLock ? 1 : activeClashes.some((c) => c.lt < 0.2) ? 0.9 : 0.3;
  const wardenSpearGlow = inLock ? 1.0 : activeClashes.some((c) => c.lt < 0.22) ? 0.95 : 0.75;

  // Dynamic Cinematography Camera
  const midX = (swordPose.x + spearPose.x) * 0.5;
  const dist = Math.abs(swordPose.x - spearPose.x);
  const baseZoom = clamp(1.13 - Math.max(0, dist - 280) * 0.00042, 0.98, 1.13);
  const clashPunch = activeClashes.reduce((acc, c) => {
    if (c.lt > 0.22) return acc;
    const punch = Math.sin((c.lt / 0.22) * Math.PI) * (c.heavy ? 0.065 : 0.032);
    return Math.max(acc, punch);
  }, 0);
  const zoom = baseZoom + clashPunch;

  const shakeMag = activeClashes.reduce((acc, c) => {
    if (c.lt > 0.16) return acc;
    return Math.max(acc, (1 - c.lt / 0.16) * (c.heavy ? 12 : 7.5));
  }, inLock ? 2.2 : 0);
  const shX = (hash(frame, 3) - 0.5) * 2 * shakeMag;
  const shY = (hash(frame, 9) - 0.5) * 2 * shakeMag;

  const camFocusX = mix(960, midX, 0.55);
  const camFocusY = 615;

  return (
    <AbsoluteFill style={{ background: "#0B1922", overflow: "hidden" }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          {/* High-contrast midnight-violet / deep-teal arena backdrop (makes Flint's Gold/Violet & Warden's Crimson POP!) */}
          <radialGradient id="s4-sky" cx="50%" cy="46%" r="68%">
            <stop offset="0%" stopColor="#264C63" />
            <stop offset="48%" stopColor="#162E42" />
            <stop offset="100%" stopColor="#0A1220" />
          </radialGradient>

          <linearGradient id="s4-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#151C28" />
            <stop offset="28%" stopColor="#0D111A" />
            <stop offset="100%" stopColor="#06080D" />
          </linearGradient>

          <linearGradient id="s4-horizon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity={0} />
            <stop offset="22%" stopColor="#7C3AED" stopOpacity={0.5} />
            <stop offset="50%" stopColor="#A7F3FF" stopOpacity={0.8} />
            <stop offset="78%" stopColor="#7C3AED" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
          </linearGradient>

          <radialGradient id="s4-vig" cx="50%" cy="50%" r="72%">
            <stop offset="55%" stopColor="#000000" stopOpacity={0} />
            <stop offset="100%" stopColor="#03040A" stopOpacity={0.58} />
          </radialGradient>

          <linearGradient id="s4-ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8E8FF" stopOpacity={0.26} />
            <stop offset="70%" stopColor="#8B5CF6" stopOpacity={0.11} />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
          </linearGradient>
          <filter id="s4-ray-blur" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="24" />
          </filter>

          <clipPath id="s4-floor-clip">
            <rect x={-600} y={782} width={3120} height={360} />
          </clipPath>
        </defs>

        {/* 1. Atmospheric Sky & Feathered Volumetric Rays */}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#s4-sky)" />
        <g filter="url(#s4-ray-blur)" opacity={0.62}>
          <polygon points="280,-20 560,-20 920,782 600,782" fill="url(#s4-ray)" />
          <polygon points="860,-20 1160,-20 1440,782 1120,782" fill="url(#s4-ray)" />
          <polygon points="1400,-20 1580,-20 1820,782 1600,782" fill="url(#s4-ray)" />
        </g>

        {/* Ambient floating Rift diamond motes (character sheet motif!) */}
        <g opacity={0.36}>
          {Array.from({ length: 24 }, (_, i) => {
            const px = ((hash(i, 1) * 1920 + t * (16 + hash(i, 2) * 24)) % 1920 + 1920) % 1920;
            const py = 120 + hash(i, 4) * 630 + Math.sin(t * 1.4 + i) * 14;
            const s = 2.2 + hash(i, 6) * 2.8;
            return (
              <polygon
                key={i}
                points={`${px},${py - s * 1.4} ${px + s},${py} ${px},${py + s * 1.4} ${px - s},${py}`}
                fill={i % 3 === 0 ? "#FFB020" : "#C4B5FD"}
              />
            );
          })}
        </g>

        {/* 2. Dynamic Camera World Group */}
        <g
          transform={`translate(${(960 + shX).toFixed(1)} ${(camFocusY + shY).toFixed(1)}) scale(${zoom.toFixed(4)}) translate(${(-camFocusX).toFixed(1)} ${(-camFocusY).toFixed(1)})`}
        >
          {/* Wet Obsidian Floor + Perspective Grid + Horizon Glow */}
          <rect x={-600} y={782} width={3120} height={540} fill="url(#s4-floor)" />
          <g opacity={0.14} stroke="#8B7BFF" strokeWidth={1.5}>
            {Array.from({ length: 13 }, (_, i) => {
              const gx = 120 + i * 160;
              const spread = (gx - 960) * 1.85;
              return <line key={i} x1={gx} y1={782} x2={960 + spread} y2={1160} />;
            })}
            <line x1={-600} y1={845} x2={2520} y2={845} opacity={0.55} />
            <line x1={-600} y1={930} x2={2520} y2={930} opacity={0.35} />
          </g>
          <line x1={-400} y1={782} x2={2320} y2={782} stroke="url(#s4-horizon)" strokeWidth={3.5} />

          {/* Mirrored Floor Reflections anchored at y=782 */}
          <g clipPath="url(#s4-floor-clip)" opacity={0.2}>
            <g transform="translate(0 782) scale(1 -0.62) translate(0 -782)">
              <StickmanGhost joints={spearJoints} tint="#FF4D5A" opacity={0.68} scale={scale} />
              <StickmanGhost joints={swordJoints} tint="#FFB020" opacity={0.76} scale={scale} />
              {activeClashes.map((c) => (
                <circle key={c.seed} cx={c.pt.x} cy={c.pt.y} r={75 * (1 - c.lt / 0.36)} fill="#FFB020" opacity={0.55} />
              ))}
            </g>
          </g>

          {/* Ground Contact Shadows */}
          {[spearPose, swordPose].map((p, idx) => {
            const airFade = clamp(1 - (780 - p.y) / 340);
            return (
              <ellipse
                key={idx}
                cx={p.x}
                cy={785}
                rx={68 * (0.55 + 0.45 * airFade)}
                ry={9.5 * (0.55 + 0.45 * airFade)}
                fill="#02040A"
                opacity={0.65 * airFade}
              />
            );
          })}

          {/* Ground Dust Bursts */}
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

          {/* Torpedo Dash Wind-Shear Speed Lines & Arcane Violet/Gold Afterimages */}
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
            eyeFlare={wardenEyeFlare}
            spearGlow={wardenSpearGlow}
            scale={scale}
            subHistory={spearSub}
            uid="s4-enemy"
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
            uid="s4-flint"
          />

          {/* Clash Shockwaves, 8-Point Star Flares & Gravity-Bouncing Sparks */}
          {activeClashes.map((c) => (
            <ClashImpactFX key={c.seed} pt={c.pt} lt={c.lt} heavy={c.heavy} seed={c.seed} />
          ))}

          {/* Live Electric Arcs crackling during Final X Blade-Lock */}
          {inLock ? <BladeLockLightning pt={lockPt} frame={frame} intensity={0.95} /> : null}
        </g>

        {/* 3. Subtle 1-Frame Sakuga Impact Flash on Heavy Clashes */}
        {heavyImpactFlash > 0 ? <rect x={0} y={0} width={1920} height={1080} fill="#FFF8DC" opacity={0.18} /> : null}

        {/* 4. Vignette & Widescreen Letterbox */}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#s4-vig)" />
        <rect x={0} y={0} width={1920} height={54} fill="#05070A" />
        <rect x={0} y={1026} width={1920} height={54} fill="#05070A" />
      </svg>
    </AbsoluteFill>
  );
};
