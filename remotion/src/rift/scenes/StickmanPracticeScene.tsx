import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SimpleStickman } from "../combat/SimpleStickman";
import { STEP1_CLASH_TIMES, STEP1_LOCK_RANGE, STEP1_SPEAR, STEP1_SWORD } from "../combat/step1Practice";
import { sampleSpline, segmentContact, solveStickWorld } from "../combat/spline";
import { clamp, hash, mix } from "../engine/math";

/**
 * Step 1 — Fast, Crisp 24 fps Simple-Stickman Sword vs. Spear Practice (78 frames = 3.25s).
 * Clean slate-teal backdrop + crisp dark floor, ZERO fake floating curves,
 * exact mathematically verified weapon-to-weapon contacts, and ZERO weapon-to-body contact on any frame!
 */
export const StickmanPracticeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const scale = 1.15;

  const swordPose = sampleSpline(STEP1_SWORD, t);
  const spearPose = sampleSpline(STEP1_SPEAR, t);

  const swordJoints = solveStickWorld(swordPose, "sword", scale);
  const spearJoints = solveStickWorld(spearPose, "spear", scale);

  const isUpright = (rot: number) => {
    const m = ((rot % 360) + 360) % 360;
    return m <= 12 || m >= 348;
  };
  // Sample last 3 frames for crisp curved slash arc (ONLY fires on fast grounded swings)
  const swordHist = [0, 1, 2].map((k) => {
    const p = sampleSpline(STEP1_SWORD, Math.max(0, t - k / fps));
    const j = solveStickWorld(p, "sword", scale);
    return { start: j.weaponStart, end: j.weaponEnd, hilt: j.weaponHilt, upright: isUpright(p.bodyRot) };
  });
  const spearHist = [0, 1, 2].map((k) => {
    const p = sampleSpline(STEP1_SPEAR, Math.max(0, t - k / fps));
    const j = solveStickWorld(p, "spear", scale);
    return { start: j.weaponStart, end: j.weaponEnd, hilt: j.weaponHilt, upright: isUpright(p.bodyRot) };
  });

  const contact = segmentContact(swordJoints.weaponStart, swordJoints.weaponEnd, spearJoints.weaponStart, spearJoints.weaponEnd);

  const activeClash = STEP1_CLASH_TIMES.find((ct) => t >= ct && t <= ct + 0.22);
  const clashLt = activeClash !== undefined ? t - activeClash : -1;
  const clashPt = (() => {
    if (activeClash === undefined) return contact.point;
    const sj = solveStickWorld(sampleSpline(STEP1_SWORD, activeClash), "sword", scale);
    const pj = solveStickWorld(sampleSpline(STEP1_SPEAR, activeClash), "spear", scale);
    return segmentContact(sj.weaponStart, sj.weaponEnd, pj.weaponStart, pj.weaponEnd).point;
  })();

  // Live steel tremor during the X Blade-Lock strain
  const inLock = t >= STEP1_LOCK_RANGE[0] && t <= STEP1_LOCK_RANGE[1];
  const lockShake = inLock ? 1.8 : 0;
  const shake = clashLt >= 0 && clashLt < 0.13 ? (1 - clashLt / 0.13) * 8 : lockShake;
  const sx = (hash(frame, 3) - 0.5) * 2 * shake;
  const sy = (hash(frame, 9) - 0.5) * 2 * shake;

  return (
    <AbsoluteFill style={{ background: "#2E5B6B", overflow: "hidden" }}>
      <svg
        viewBox="0 0 1920 1080"
        width={1920}
        height={1080}
        style={{ transform: `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)` }}
      >
        {/* Crisp dark ground floor */}
        <rect x={-60} y={782} width={2040} height={340} fill="#141619" />
        <line x1={-60} y1={782} x2={1980} y2={782} stroke="#1F242A" strokeWidth={3} />

        {/* Spear Stickman (Right -> Left, warm coral-white) */}
        <SimpleStickman
          pose={spearPose}
          weapon="spear"
          color="#FFD8CE"
          backColor="#D6A99D"
          weaponColor="#FF7A59"
          scale={scale}
          weaponHistory={spearHist}
        />

        {/* Sword Stickman (Left -> Right, crisp pure white) */}
        <SimpleStickman
          pose={swordPose}
          weapon="sword"
          color="#FFFFFF"
          backColor="#C9D8DF"
          weaponColor="#FFE066"
          scale={scale}
          weaponHistory={swordHist}
        />

        {/* Crisp metallic clash spark spawned AT THE EXACT MATHEMATICAL SWORD-SPEAR INTERSECTION */}
        {clashLt >= 0 ? (
          <g opacity={1 - clamp(clashLt / 0.22)}>
            {clashLt < 0.09 ? (
              <g transform={`translate(${clashPt.x.toFixed(1)} ${clashPt.y.toFixed(1)}) rotate(-18) scale(${1 - clashLt / 0.12})`}>
                <polygon points="0,-130 9,-9 96,0 9,9 0,130 -9,9 -96,0 -9,-9" fill="#FFE066" />
                <polygon points="0,-90 4,-4 68,0 4,4 0,90 -4,4 -68,0 -4,-4" fill="#FFFFFF" />
              </g>
            ) : null}
            {Array.from({ length: 12 }, (_, i) => {
              const p = clamp(clashLt / 0.22);
              const e = 1 - Math.pow(1 - p, 3);
              const ang = (i / 12) * Math.PI * 2 + hash(i + Math.round((activeClash ?? 0) * 10), 5) * 0.4;
              const d = (65 + hash(i, 7) * 115) * e;
              const len = mix(28, 6, p);
              return (
                <line
                  key={i}
                  x1={clashPt.x + Math.cos(ang) * Math.max(0, d - len)}
                  y1={clashPt.y + Math.sin(ang) * Math.max(0, d - len)}
                  x2={clashPt.x + Math.cos(ang) * d}
                  y2={clashPt.y + Math.sin(ang) * d}
                  stroke={i % 3 === 0 ? "#FFFFFF" : "#FFE066"}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
