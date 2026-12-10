import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BladeLockLightning,
  ClashImpactFX,
  DashSpeedLines,
  GroundDustBurst,
  StickmanGhost,
  StyledStickman,
} from "../fx/StickCombatFX";
import { STEP2_CLASH_TIMES, STEP2_LOCK_RANGE, STEP2_SPEAR, STEP2_SWORD } from "../combat/step2Training";
import { sampleSpline, segmentContact, solveStickWorld } from "../combat/spline";
import { clamp, hash, mix } from "../engine/math";

const F = (fr: number) => fr / 24;

// Ground launch, landing & brake dust cues synchronized directly to verified Step 2 frames
const DUST_CUES: { f: number; fighter: "sword" | "spear"; dir: number; intensity: number }[] = [
  { f: 4, fighter: "spear", dir: 1, intensity: 0.9 },
  { f: 13, fighter: "spear", dir: 1, intensity: 1.0 },
  { f: 25, fighter: "sword", dir: -1, intensity: 0.95 },
  { f: 40, fighter: "sword", dir: 0, intensity: 1.05 },
  { f: 77, fighter: "sword", dir: -1, intensity: 0.9 },
  { f: 87, fighter: "spear", dir: -1, intensity: 1.0 },
  { f: 93, fighter: "sword", dir: 0, intensity: 1.0 },
  { f: 96, fighter: "sword", dir: 1, intensity: 1.35 }, // explosive torpedo dash launch!
  { f: 107, fighter: "sword", dir: -1, intensity: 1.25 }, // hard heel-brake skid!
  { f: 119, fighter: "spear", dir: 1, intensity: 0.9 },
  { f: 155, fighter: "sword", dir: -1, intensity: 1.1 },
  { f: 155, fighter: "spear", dir: 1, intensity: 1.1 },
];

// Heavy clashes get extra shockwave punch & subtle 1-frame sakuga contrast flash
const HEAVY_CLASH_FRAMES = new Set([22, 123, 135]);

/**
 * Step 3 — Sakuga Visual Effects & Cinematography Stage (168 frames @ 24 fps = 7.00s).
 * Runs directly on our mathematically verified `Step2-TrainingSession` skeleton (0 collisions,
 * 0 floor-clips, 2-bone grounded IK legs, exact 0.0 px weapon contacts) — amplifying every move
 * with luminous blades, tapered curved slash ribbons, dash afterimages, ground dust, bouncing sparks,
 * blade-lock lightning, floor reflections, and dynamic combat camera punch!
 */
export const EffectsPracticeScene: React.FC = () => {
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

  // Dense 8-sample sub-frame weapon history (0.011s steps) for silky curved slash ribbons!
  const sampleSubHist = (tl: typeof STEP2_SWORD, kind: "sword" | "spear") =>
    Array.from({ length: 8 }, (_, k) => {
      const p = sampleSpline(tl, Math.max(0, t - k * 0.011));
      const j = solveStickWorld(p, kind, scale);
      return { start: j.weaponStart, end: j.weaponEnd, hilt: j.weaponHilt, upright: isUpright(p.bodyRot) };
    });

  const swordSub = sampleSubHist(STEP2_SWORD, "sword");
  const spearSub = sampleSubHist(STEP2_SPEAR, "spear");

  // Active clashes (allow overlapping spark tails if flurry beats happen back-to-back!)
  const activeClashes = STEP2_CLASH_TIMES.map((ct, idx) => {
    const lt = t - ct;
    if (lt < -1e-4 || lt > 0.36) return null;
    const sj = solveStickWorld(sampleSpline(STEP2_SWORD, ct), "sword", scale);
    const pj = solveStickWorld(sampleSpline(STEP2_SPEAR, ct), "spear", scale);
    const pt = segmentContact(sj.weaponStart, sj.weaponEnd, pj.weaponStart, pj.weaponEnd).point;
    const cf = Math.round(ct * fps);
    return { pt, lt: Math.max(0, lt), heavy: HEAVY_CLASH_FRAMES.has(cf), seed: idx + 1, cf };
  }).filter((x): x is NonNullable<typeof x> => x !== null);

  // 1-frame sakuga impact flash ONLY on exact frame of heavy clashes (f22, f123, f135)
  const heavyImpactFlash = HEAVY_CLASH_FRAMES.has(frame) ? 1 : 0;

  // Live X Blade-Lock lightning (f135..f145)
  const inLock = t >= STEP2_LOCK_RANGE[0] - 1e-4 && t <= STEP2_LOCK_RANGE[1] + 1e-4;
  const lockPt = segmentContact(swordJoints.weaponStart, swordJoints.weaponEnd, spearJoints.weaponStart, spearJoints.weaponEnd).point;

  // Torpedo Dash Afterimages & Speed Lines (f97..f108!)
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
            tint: lag === 1 ? "#FFF0A8" : "#7EE8FA",
          };
        })
      : [];

  // Dynamic Cinematography Camera: smooth midpoint tracking + contextual zoom + clash punch!
  const midX = (swordPose.x + spearPose.x) * 0.5;
  const dist = Math.abs(swordPose.x - spearPose.x);
  // Subtle zoom: pulls out slightly during wide backflip/dash (dist>460), pushes in gently during close flurry & X-lock!
  const baseZoom = clamp(1.13 - Math.max(0, dist - 280) * 0.00042, 0.98, 1.13);
  // 6-frame impact zoom-punch on clashes
  const clashPunch = activeClashes.reduce((acc, c) => {
    if (c.lt > 0.22) return acc;
    const punch = Math.sin((c.lt / 0.22) * Math.PI) * (c.heavy ? 0.065 : 0.032);
    return Math.max(acc, punch);
  }, 0);
  const zoom = baseZoom + clashPunch;

  // Directional impact shake + live blade-lock micro-tremor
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
          {/* Deep high-contrast twilight-teal sky gradient (keeps bright stickmen & gold/coral blades 100% readable!) */}
          <radialGradient id="s3-sky" cx="50%" cy="46%" r="68%">
            <stop offset="0%" stopColor="#265466" />
            <stop offset="48%" stopColor="#163544" />
            <stop offset="100%" stopColor="#09151E" />
          </radialGradient>

          {/* Wet obsidian arena floor gradient */}
          <linearGradient id="s3-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#141C24" />
            <stop offset="28%" stopColor="#0C1117" />
            <stop offset="100%" stopColor="#06080B" />
          </linearGradient>

          {/* Subtle cyan horizon rim glow */}
          <linearGradient id="s3-horizon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2E7D9B" stopOpacity={0} />
            <stop offset="22%" stopColor="#64D8EE" stopOpacity={0.55} />
            <stop offset="50%" stopColor="#BDF4FF" stopOpacity={0.85} />
            <stop offset="78%" stopColor="#64D8EE" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#2E7D9B" stopOpacity={0} />
          </linearGradient>

          {/* Soft cinematic edge vignette */}
          <radialGradient id="s3-vig" cx="50%" cy="50%" r="72%">
            <stop offset="55%" stopColor="#000000" stopOpacity={0} />
            <stop offset="100%" stopColor="#020508" stopOpacity={0.58} />
          </radialGradient>

          {/* Soft vertical-fade volumetric moonlight ray gradient + blur */}
          <linearGradient id="s3-ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A8ECFF" stopOpacity={0.28} />
            <stop offset="70%" stopColor="#7AD8F5" stopOpacity={0.12} />
            <stop offset="100%" stopColor="#7AD8F5" stopOpacity={0} />
          </linearGradient>
          <filter id="s3-ray-blur" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="24" />
          </filter>

          {/* Clip path strictly for mirrored obsidian floor reflections */}
          <clipPath id="s3-floor-clip">
            <rect x={-600} y={782} width={3120} height={360} />
          </clipPath>
        </defs>

        {/* 1. Atmospheric Sky Backdrop */}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#s3-sky)" />

        {/* Soft volumetric moonlight rays (feathered edges melting into twilight!) */}
        <g filter="url(#s3-ray-blur)" opacity={0.62}>
          <polygon points="280,-20 560,-20 920,782 600,782" fill="url(#s3-ray)" />
          <polygon points="860,-20 1160,-20 1440,782 1120,782" fill="url(#s3-ray)" />
          <polygon points="1400,-20 1580,-20 1820,782 1600,782" fill="url(#s3-ray)" />
        </g>

        {/* Subtle drifting ambient atmosphere particles (slow parallax) */}
        <g opacity={0.32}>
          {Array.from({ length: 24 }, (_, i) => {
            const px = ((hash(i, 1) * 1920 + t * (16 + hash(i, 2) * 24)) % 1920 + 1920) % 1920;
            const py = 120 + hash(i, 4) * 630 + Math.sin(t * 1.4 + i) * 14;
            const r = 1.6 + hash(i, 6) * 2.4;
            return <circle key={i} cx={px} cy={py} r={r} fill={i % 4 === 0 ? "#FFE680" : "#9BEBFF"} />;
          })}
        </g>

        {/* 2. Dynamic Camera World Group */}
        <g
          transform={`translate(${(960 + shX).toFixed(1)} ${(camFocusY + shY).toFixed(1)}) scale(${zoom.toFixed(4)}) translate(${(-camFocusX).toFixed(1)} ${(-camFocusY).toFixed(1)})`}
        >
          {/* Obsidian Arena Floor + Glowing Rim Horizon */}
          <rect x={-600} y={782} width={3120} height={540} fill="url(#s3-floor)" />
          {/* Subtle perspective grid lines on floor (anchors horizontal speed & dashes visually!) */}
          <g opacity={0.14} stroke="#6CCCE6" strokeWidth={1.5}>
            {Array.from({ length: 13 }, (_, i) => {
              const gx = 120 + i * 160;
              const spread = (gx - 960) * 1.85;
              return <line key={i} x1={gx} y1={782} x2={960 + spread} y2={1160} />;
            })}
            <line x1={-600} y1={845} x2={2520} y2={845} opacity={0.55} />
            <line x1={-600} y1={930} x2={2520} y2={930} opacity={0.35} />
          </g>
          <line x1={-400} y1={782} x2={2320} y2={782} stroke="url(#s3-horizon)" strokeWidth={3.5} />

          {/* Mirrored Soft Floor Reflections anchored directly at y=782! */}
          <g clipPath="url(#s3-floor-clip)" opacity={0.2}>
            <g transform="translate(0 782) scale(1 -0.62) translate(0 -782)">
              <StickmanGhost joints={spearJoints} tint="#FF9E82" opacity={0.72} scale={scale} />
              <StickmanGhost joints={swordJoints} tint="#C6F3FF" opacity={0.78} scale={scale} />
              {activeClashes.map((c) => (
                <circle key={c.seed} cx={c.pt.x} cy={c.pt.y} r={75 * (1 - c.lt / 0.36)} fill="#FFE066" opacity={0.55} />
              ))}
            </g>
          </g>

          {/* Ground Contact Shadows (anchored strictly under each fighter's pelvis X, fading when airborne!) */}
          {[
            { p: spearPose, col: "#000000" },
            { p: swordPose, col: "#000000" },
          ].map(({ p }, idx) => {
            const airFade = clamp(1 - (780 - p.y) / 340);
            return (
              <ellipse
                key={idx}
                cx={p.x}
                cy={785}
                rx={64 * (0.55 + 0.45 * airFade)}
                ry={9 * (0.55 + 0.45 * airFade)}
                fill="#020508"
                opacity={0.62 * airFade}
              />
            );
          })}

          {/* Ground Dust Bursts tied to exact launch/landing/brake frames */}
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

          {/* Anime Torpedo Dash Wind-Shear Speed Lines & Translucent Afterimages (f97..f108!) */}
          {dashStrength > 0.02 ? (
            <DashSpeedLines x={swordPose.x} y={swordJoints.pelvis.y} dir={-1} strength={dashStrength} frame={frame} />
          ) : null}
          {dashGhosts.map((g, idx) => (
            <StickmanGhost key={idx} joints={g.joints} tint={g.tint} opacity={g.opacity} scale={scale} />
          ))}

          {/* Spear Stickman (Warm Coral-White + Luminous Flame Spear + Tapered Ribbon) */}
          <StyledStickman
            pose={spearPose}
            weapon="spear"
            color="#FFE2D9"
            backColor="#CE9F92"
            weaponColor="#FF6B4A"
            weaponCore="#FFF3D1"
            glowColor="#FF4522"
            scale={scale}
            subHistory={spearSub}
            gradId="s3-spear-rib"
          />

          {/* Sword Stickman (Crisp Pure White + Luminous Gold Rift Blade + Tapered Ribbon) */}
          <StyledStickman
            pose={swordPose}
            weapon="sword"
            color="#FFFFFF"
            backColor="#BDD4E0"
            weaponColor="#FFD94A"
            weaponCore="#FFFFFF"
            glowColor="#FFAE00"
            scale={scale}
            subHistory={swordSub}
            gradId="s3-sword-rib"
          />

          {/* Clash Shockwaves, 8-Point Star Flares & Gravity-Bouncing Sparks at Exact 0.0 px Contact Points! */}
          {activeClashes.map((c) => (
            <ClashImpactFX key={c.seed} pt={c.pt} lt={c.lt} heavy={c.heavy} seed={c.seed} />
          ))}

          {/* Live Electric Arcs crackling during Final X Blade-Lock (f135..f145)! */}
          {inLock ? <BladeLockLightning pt={lockPt} frame={frame} intensity={0.95} /> : null}
        </g>

        {/* 3. Subtle 1-Frame Sakuga Impact Rim Flash on Heavy Clashes (f22, f123, f135) */}
        {heavyImpactFlash > 0 ? (
          <rect x={0} y={0} width={1920} height={1080} fill="#FFF8DC" opacity={0.18} />
        ) : null}

        {/* 4. Subtle Cinematic Vignette + Clean Widescreen Letterbox Framing */}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#s3-vig)" />
        <rect x={0} y={0} width={1920} height={54} fill="#05070A" />
        <rect x={0} y={1026} width={1920} height={54} fill="#05070A" />
      </svg>
    </AbsoluteFill>
  );
};
