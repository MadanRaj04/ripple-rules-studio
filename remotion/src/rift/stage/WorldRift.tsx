import React from "react";
import { StickFigure } from "../../character/StickFigure";
import { LOOKS } from "../../character/looks";
import { POSES } from "../../character/rig";
import { ShadowWarden } from "../character/ShadowWarden";
import type { WardenState } from "../engine/keyframes";
import { clamp, mix, useUid } from "../engine/math";
import { RiftPortal, riftPolyPts } from "../fx/RiftPortal";
import { Eyes, Glimpse } from "./RiftStage";
import { WARDEN_POSES } from "./presets";

/**
 * THE TEAR IN THE 3D STREET (EP05): the Rift portal standing on the road, drawn at its projected point so it
 * belongs to the street (the user: no cut to another world, "keep it in the original street"). Everything seen
 * THROUGH the tear is clipped to the tear's own jagged outline (not an ellipse): the floating city, the citadel
 * under its moon, the eyes, and the Shadow Warden, which comes out OF the tear (its clip grows from the opening
 * outward as it pushes through) instead of appearing from nowhere.
 *
 * sx, sy: the tear's centre on screen; k: screen pixels per world unit there. The tear is 6.5 m tall at open 1.
 */
export type WorldRiftProps = {
  sx: number;
  sy: number;
  k: number;
  t: number;
  open: number;
  surge?: number;
  city?: number;
  citadel?: number;
  /** 0..1 the two enormous eyes open inside */
  eyes?: number;
  /** 0..1 the Warden appears inside the tear; wardenOut 0..1 it pushes out through it into the street */
  wardenIn?: number;
  wardenOut?: number;
  /** 0..1 its claw reaches out and down toward the street (toward screen x `reachDir` -1 left / 1 right) */
  wardenReach?: number;
  reachDir?: number;
  /** 0..1 it reels back (Pip hit the tear) */
  wardenReel?: number;
  /** 0..1 the half of Pip that went through travels into the tear (a gold glowing silhouette), -1 none */
  ghost?: number;
  /** screen x offset of the ghost's start (where Pip hit the edge), in tear half-widths (-1 left edge) */
  ghostFrom?: number;
};

const HALF_H_WORLD = 650;

export const WorldRift: React.FC<WorldRiftProps> = (p) => {
  const u = useUid();
  const open = clamp(p.open);
  if (open <= 0.005) return null;
  const scale = (HALF_H_WORLD * p.k) / 390;
  const rw = mix(10, 265, Math.pow(open, 0.85)) * scale;
  const rh = mix(130, 390, Math.pow(open, 0.65)) * scale;
  const pts = riftPolyPts(p.t, p.sx, p.sy, open, scale);
  const clipStr = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const grown = (f: number) => pts.map(([x, y]) => `${(p.sx + (x - p.sx) * f).toFixed(1)},${(p.sy + (y - p.sy) * f).toFixed(1)}`).join(" ");

  // the Warden: idle stance, mixed toward a reach and a recoil
  const wIn = clamp(p.wardenIn ?? 0);
  const wOut = clamp(p.wardenOut ?? 0);
  const reach = clamp(p.wardenReach ?? 0);
  const reel = clamp(p.wardenReel ?? 0);
  const base = WARDEN_POSES.idle as unknown as WardenState;
  const dir = p.reachDir ?? -1;
  const wScale = 1.25 * p.k * (1 + wOut * 0.3);
  const warden: WardenState = {
    ...base,
    emerge: wIn,
    x: p.sx + dir * -rw * 0.05,
    // it hangs in the tear's lower half, the smoke trailing into the road
    y: p.sy + rh * 0.45 - (1 - wIn) * rh * 0.2,
    torsoTilt: mix(base.torsoTilt, dir * -14, reach) + reel * 16 * -dir,
    headPitch: mix(base.headPitch, 12, reach),
    claw: { x: mix(base.claw.x, dir * 430, reach), y: mix(base.claw.y, 160, reach) },
    offClaw: { x: mix(base.offClaw.x, -dir * 240, reel), y: mix(base.offClaw.y, -320, reel) },
    hitFlash: reel > 0.05 ? reel * (1 - reel) * 4 : 0,
    rage: Math.max(base.rage ?? 0, reach * 0.6),
  };

  const ghost = p.ghost ?? -1;
  const gFrom = p.ghostFrom ?? -0.8;

  return (
    <g>
      <defs>
        <clipPath id={`wrIn${u}`}>
          <polygon points={clipStr} />
        </clipPath>
        <clipPath id={`wrOut${u}`}>
          <polygon points={grown(1 + wOut * 2.6)} />
        </clipPath>
        <filter id={`wrGold${u}`} x="-50%" y="-50%" width="200%" height="200%">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.74  0 0 0 0 0.22  0 0 0 1 0" result="gold" />
          <feGaussianBlur in="gold" stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="gold" />
          </feMerge>
        </filter>
      </defs>
      <RiftPortal t={p.t} x={p.sx} y={p.sy} open={open} scale={scale} surge={p.surge ?? 0} />
      <Glimpse cx={p.sx} cy={p.sy} rw={rw} rh={rh} city={clamp(p.city ?? 0)} citadel={clamp(p.citadel ?? 0)} t={p.t} u={`w${u}`} clip={clipStr} />
      {(p.eyes ?? 0) > 0.01 ? (
        <g clipPath={`url(#wrIn${u})`}>
          <Eyes cx={p.sx} cy={p.sy} rw={rw} rh={rh} k={clamp(p.eyes ?? 0)} n={1} big t={p.t} seed={3} />
        </g>
      ) : null}
      {wIn > 0.01 ? (
        <g clipPath={`url(#wrOut${u})`}>
          <g transform={`translate(${warden.x} ${warden.y}) scale(${wScale}) translate(${-warden.x} ${-warden.y})`}>
            <ShadowWarden state={warden} scale={1} t={p.t} />
          </g>
        </g>
      ) : null}
      {ghost >= 0 && ghost < 1 ? (
        <g clipPath={`url(#wrOut${u})`} opacity={ghost < 0.15 ? ghost / 0.15 : 1 - Math.max(0, (ghost - 0.6) / 0.4)}>
          <g
            transform={`translate(${mix(p.sx + gFrom * rw, p.sx, ghost)} ${mix(p.sy + rh * 0.98, p.sy + rh * 0.3, ghost)}) scale(${p.k * mix(1, 0.4, ghost)})`}
            filter={`url(#wrGold${u})`}
          >
            <StickFigure pose={POSES.reachForward} expression="determined" look={LOOKS.pip} t={p.t} grounded />
          </g>
        </g>
      ) : null}
    </g>
  );
};
