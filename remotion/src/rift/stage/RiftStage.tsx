import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { StickFigure } from "../../character/StickFigure";
import { LOOKS } from "../../character/looks";
import { POSES, addPose, lerpPose, motionLayer, solve, type Pose } from "../../character/rig";
import type { At, RiftFigKey, RiftSpec, SceneSpec, TimedScene } from "../../engine/types";
import { resolveAt } from "../../engine/timing";
import { rift } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { FlintRig } from "../character/FlintRig";
import { BladeMotionTrail } from "../character/RiftBlade";
import { ShadowWarden } from "../character/ShadowWarden";
import { DepthPlane, RiftCamera, type CameraState } from "../engine/camera";
import { flintSwordWorld, type FlintState, type WardenState } from "../engine/keyframes";
import { applyEase, clamp, hash, mix, useUid, type EaseKind } from "../engine/math";
import { ImpactOverlay, SpeedLines } from "../fx/ImpactFrames";
import { ClashSparks, MagicParticles, type SparkBurst } from "../fx/MagicParticles";
import { FracturedHUD, HeroTitleSlam } from "../fx/RiftHUD";
import { RiftPortal } from "../fx/RiftPortal";
import { FLINT_POSES, WARDEN_POSES } from "./presets";

/**
 * THE PAINTED RIFT STAGE (EP05 on). A scene with `rift` renders here instead of the 3D stage: the painted avenue,
 * the tear, Flint and the Shadow Warden (the Rift Realms rigs), and the Ripple world's people as 2D figures.
 * Everything is keyed to words like any scene (`at: "L2:tear"`), in the 1920×1080 stage (ground y ≈ 880).
 */

type Timed<T> = T & { s: number };
type KeyLike = { at: At; ease?: EaseKind; cut?: boolean };

/** resolve and sort keys; a field a key leaves out carries forward from the key before (not at/ease/cut/visible) */
const timed = <T extends KeyLike>(keys: T[] | undefined, timing: TimedScene): Timed<T>[] => {
  const sorted = (keys ?? []).map((k) => ({ ...k, s: resolveAt(k.at, timing) })).sort((a, b) => a.s - b.s);
  const out: Timed<T>[] = [];
  for (const k of sorted) {
    const prev = out[out.length - 1];
    if (!prev) {
      out.push(k);
      continue;
    }
    const { at: _a, ease: _e, cut: _c, s: _s, visible: _v, ...rest } = prev as Timed<T> & { visible?: boolean };
    void _a; void _e; void _c; void _s; void _v;
    out.push({ ...rest, ...k } as Timed<T>);
  }
  return out;
};

/** the two keys around t and the eased blend between them (a `cut` key holds the previous one until it lands) */
const seg = <T extends { s: number; ease?: EaseKind; cut?: boolean }>(keys: T[], t: number): [T, T, number] => {
  if (t <= keys[0].s) return [keys[0], keys[0], 0];
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i];
    if (t < b.s) {
      const a = keys[i - 1];
      if (b.cut) return [a, a, 0];
      return [a, b, applyEase((t - a.s) / Math.max(1e-4, b.s - a.s), b.ease ?? "inOut")];
    }
  }
  const last = keys[keys.length - 1];
  return [last, last, 0];
};
const num = (keys: Timed<KeyLike & { v: number }>[], t: number, dflt: number) => {
  if (!keys.length) return dflt;
  const [a, b, u] = seg(keys, t);
  return mix(a.v, b.v, u);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mixAny = (a: any, b: any, u: number): any => {
  if (typeof a === "number" && typeof b === "number") return mix(a, b, u);
  if (a && b && typeof a === "object" && "x" in a && "y" in a) return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) };
  return u < 0.5 ? a : b;
};
const mixState = <S extends object>(a: S, b: S, u: number): S => {
  const o: Record<string, unknown> = {};
  for (const k of Object.keys(a)) o[k] = mixAny((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], u);
  return o as S;
};

type FlintKey = NonNullable<RiftSpec["flint"]>[number];
const flintOf = (k: FlintKey): FlintState => {
  const p = FLINT_POSES[k.pose ?? "idle"];
  return {
    ...p,
    visible: k.visible ?? true,
    x: k.x ?? 960,
    y: (k.y ?? 880) + p.dy,
    facing: k.facing ?? 1,
    expr: k.expr ?? p.expr,
    bladePhase: k.phase ?? p.bladePhase,
    bladeGlow: k.glow ?? p.bladeGlow,
    trailBoost: k.trail ?? p.trailBoost,
    bodyRot: k.rot ?? p.bodyRot,
  };
};
const sampleFlintKeys = (keys: Timed<FlintKey>[], t: number): FlintState => {
  const [a, b, u] = seg(keys, t);
  const A = flintOf(a);
  if (a === b) return A;
  const B = flintOf(b);
  if (!A.visible || !B.visible) return A;
  return mixState(A, B, u);
};
type WardenKey = NonNullable<RiftSpec["warden"]>[number];
const wardenOf = (k: WardenKey): WardenState => {
  const pose = k.pose ?? "idle";
  const p = WARDEN_POSES[pose];
  return {
    ...p,
    x: k.x ?? p.x,
    y: k.y ?? p.y,
    emerge: k.emerge ?? (pose === "hidden" ? 0 : Math.max(p.emerge, pose === "shatter" ? 0.1 : 1)),
    shatter: k.shatter ?? p.shatter,
    heartCrack: k.heartCrack ?? p.heartCrack,
    hitFlash: k.hitFlash ?? p.hitFlash,
  };
};

const TONE = { gold: [rift.solarGoldLight, rift.pureWhite], violet: [rift.arcaneVioletLight, rift.crimsonEye], mint: [rift.mintBright, rift.solarGoldLight] } as const;

/* ------------------------------------------------------------------ set dressing */
const Lamppost: React.FC<{ x: number; y: number; h: number; bend: number }> = ({ x, y, h, bend }) => {
  const tx = x + bend * h * 0.38;
  const ty = y - h + Math.abs(bend) * h * 0.08;
  return (
    <g>
      <path d={`M ${x} ${y} Q ${x} ${y - h * 0.62} ${tx} ${ty}`} stroke="#1A1726" strokeWidth={11} fill="none" strokeLinecap="round" />
      <path d={`M ${x + 3} ${y} Q ${x + 3} ${y - h * 0.62} ${tx + 3} ${ty}`} stroke="#3B3552" strokeWidth={3} fill="none" opacity={0.7} />
      <rect x={x - 16} y={y - 6} width={32} height={8} rx={2} fill="#1A1726" />
      <g transform={`translate(${tx} ${ty}) rotate(${bend * 40})`}>
        <path d="M -6 0 L 44 -4 L 50 6 L 0 8 Z" fill="#1A1726" />
        <ellipse cx={30} cy={7} rx={16} ry={4} fill="#FFE3A8" opacity={0.85} />
      </g>
    </g>
  );
};

const Bus: React.FC<{ x: number; y: number; s: number; tilt: number }> = ({ x, y, s, tilt }) => {
  // side view, 12 m single-decker in the channel's yellow; tilts about the wheel on the tear's side
  const W = 520;
  const H = 150;
  const pivot = tilt >= 0 ? W / 2 - 70 : -W / 2 + 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt} ${pivot} 0)`}>
      <ellipse cx={0} cy={6} rx={W * 0.5} ry={12} fill="#000" opacity={0.35 * (1 - Math.min(1, Math.abs(tilt) / 25))} />
      <rect x={-W / 2} y={-H - 20} width={W} height={H} rx={18} fill="#E8B530" />
      <rect x={-W / 2} y={-H - 20} width={W} height={26} rx={14} fill="#F3CB55" />
      <rect x={-W / 2} y={-46} width={W} height={18} fill="#C9931E" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={-W / 2 + 26 + i * 80} y={-H + 18} width={66} height={56} rx={6} fill="#33405A" stroke="#1E2535" strokeWidth={3} />
      ))}
      <rect x={W / 2 - 42} y={-H + 12} width={30} height={92} rx={4} fill="#2A3348" />
      <rect x={-W / 2 + 6} y={-H - 8} width={86} height={18} rx={4} fill="#1E2535" />
      <text x={-W / 2 + 49} y={-H + 6} fill="#FFB347" fontSize={13} fontFamily={fonts.display} fontWeight={700} textAnchor="middle">
        14
      </text>
      {[-W / 2 + 90, W / 2 - 110].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={-14} r={30} fill="#16141F" />
          <circle cx={cx} cy={-14} r={13} fill="#8A8FA0" />
        </g>
      ))}
    </g>
  );
};

const Railing: React.FC<{ x: number; y: number; w: number; bend: number }> = ({ x, y, w, bend }) => {
  const mid = x + w / 2;
  const sag = 26 + bend * 30;
  const rail = (h: number) => `M ${x} ${y - h} Q ${mid} ${y - h + sag} ${x + w} ${y - h}`;
  return (
    <g>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const px = x + f * w;
        const lean = f === 0.5 ? bend * 14 : 0;
        return <line key={f} x1={px} y1={y} x2={px + lean} y2={y - 112 + (f === 0.5 ? sag * 0.6 : 0)} stroke="#262236" strokeWidth={8} strokeLinecap="round" />;
      })}
      <path d={rail(112)} stroke="#2E2944" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={rail(60)} stroke="#2E2944" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Car: React.FC<{ x: number; y: number; tilt: number; flip: boolean }> = ({ x, y, tilt, flip }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M -170 -30 L -150 -70 L -80 -78 L -40 -118 L 70 -118 L 110 -78 L 170 -66 L 178 -30 Z" fill="#2B2A3C" />
    <path d="M -30 -110 L 62 -110 L 96 -80 L -62 -80 Z" fill="#4C4A6E" opacity={0.9} />
    <path d="M -40 -118 L 70 -118" stroke="#8F86C0" strokeWidth={3} opacity={0.7} />
    <rect x={-176} y={-34} width={356} height={10} rx={4} fill="#1C1B28" />
    {[-104, 112].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-22} r={26} fill="#121019" />
        <circle cx={cx} cy={-22} r={10} fill="#6C6884" />
      </g>
    ))}
  </g>
);

const Suitcase: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-6} y={-14} width={12} height={16} rx={3} fill="none" stroke="#2B2B2B" strokeWidth={5} />
    <rect x={-46} y={0} width={92} height={120} rx={12} fill="#2F6E8C" />
    <rect x={-46} y={0} width={92} height={120} rx={12} fill="none" stroke="#1F4C62" strokeWidth={4} />
    <line x1={-20} y1={6} x2={-20} y2={114} stroke="#1F4C62" strokeWidth={4} />
    <line x1={20} y1={6} x2={20} y2={114} stroke="#1F4C62" strokeWidth={4} />
    <rect x={-30} y={50} width={26} height={16} rx={3} fill="#F2E9D8" />
  </g>
);

/* ------------------------------------------------------------------ what the tear shows */
export const Glimpse: React.FC<{ cx: number; cy: number; rw: number; rh: number; city: number; citadel: number; t: number; u: string; clip?: string }> = ({ cx, cy, rw, rh, city, citadel, t, u, clip }) => {
  if (city <= 0.01 && citadel <= 0.01) return null;
  const towers = Array.from({ length: 9 }, (_, i) => {
    const bx = cx - rw * 0.8 + (i / 8) * rw * 1.6 + (hash(i, 3) - 0.5) * 40;
    const by = cy + rh * 0.25 - hash(i, 5) * rh * 0.6 + Math.sin(t * 0.7 + i) * 14;
    const h = 120 + hash(i, 7) * 220;
    const w = 40 + hash(i, 9) * 50;
    const rot = (hash(i, 11) - 0.5) * 40 + Math.sin(t * 0.4 + i * 2) * 4;
    return { bx, by, h, w, rot, i };
  });
  return (
    <g>
      <defs>
        <clipPath id={`gl${u}`}>
          {clip ? <polygon points={clip} /> : <ellipse cx={cx} cy={cy} rx={rw * 0.86} ry={rh * 0.88} />}
        </clipPath>
        <linearGradient id={`gc${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD27A" />
          <stop offset="60%" stopColor="#F4A64A" />
          <stop offset="100%" stopColor="#C9733A" />
        </linearGradient>
        <linearGradient id={`gn${u}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#070912" />
          <stop offset="100%" stopColor="#1B1426" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#gl${u})`}>
        {/* EP02: the city where gravity switched off (towers adrift in a gold sky) */}
        <g opacity={city * (1 - citadel)}>
          <rect x={cx - rw} y={cy - rh} width={rw * 2} height={rh * 2} fill={`url(#gc${u})`} />
          <circle cx={cx + rw * 0.3} cy={cy - rh * 0.45} r={rh * 0.16} fill="#FFF3C9" opacity={0.85} />
          {towers.map((b) => (
            <g key={b.i} transform={`translate(${b.bx} ${b.by}) rotate(${b.rot})`}>
              <rect x={-b.w / 2} y={-b.h} width={b.w} height={b.h} fill={b.i % 2 ? "#7A5A62" : "#8E6B5C"} />
              {Array.from({ length: Math.floor(b.h / 30) }, (_, r) => (
                <rect key={r} x={-b.w / 2 + 6} y={-b.h + 10 + r * 30} width={b.w - 12} height={8} fill="#FFE6A6" opacity={0.55} />
              ))}
              <path d={`M ${-b.w / 2} 0 L ${-b.w / 4} 26 L ${b.w / 5} 14 L ${b.w / 2} 30 L ${b.w / 2} 0 Z`} fill="#5E4650" />
            </g>
          ))}
        </g>
        {/* EP03: the citadel where nobody sleeps, under a moon stuck at three */}
        <g opacity={citadel}>
          <rect x={cx - rw} y={cy - rh} width={rw * 2} height={rh * 2} fill={`url(#gn${u})`} />
          {/* a full moon hanging low (it never sets: the night that never ends). A plain moon: clock hands on it
              read as a clock (the user, EP05) */}
          <g transform={`translate(${cx - rw * 0.25} ${cy - rh * 0.42})`}>
            <circle r={rh * 0.3} fill="#E9D9B8" opacity={0.12} />
            <circle r={rh * 0.17} fill="#EFE3C6" />
            <circle cx={-rh * 0.05} cy={-rh * 0.04} r={rh * 0.035} fill="#D2C3A2" />
            <circle cx={rh * 0.06} cy={rh * 0.05} r={rh * 0.025} fill="#D2C3A2" />
            <circle cx={rh * 0.02} cy={-rh * 0.09} r={rh * 0.018} fill="#D2C3A2" />
          </g>
          <path
            d={`M ${cx - rw} ${cy + rh} L ${cx - rw * 0.7} ${cy + rh * 0.2} L ${cx - rw * 0.55} ${cy + rh * 0.3} L ${cx - rw * 0.4} ${cy - rh * 0.25} L ${cx - rw * 0.25} ${cy + rh * 0.1}
                L ${cx - rw * 0.05} ${cy - rh * 0.55} L ${cx + rw * 0.12} ${cy + rh * 0.05} L ${cx + rw * 0.3} ${cy - rh * 0.3} L ${cx + rw * 0.48} ${cy + rh * 0.15}
                L ${cx + rw * 0.7} ${cy + rh * 0.05} L ${cx + rw} ${cy + rh * 0.5} L ${cx + rw} ${cy + rh} Z`}
            fill="#05060C"
          />
          {Array.from({ length: 26 }, (_, i) => (
            <rect key={i} x={cx - rw * 0.6 + hash(i, 21) * rw * 1.2} y={cy - rh * 0.1 + hash(i, 23) * rh * 0.7} width={6} height={9} fill="#FFB44A" opacity={0.75} />
          ))}
        </g>
      </g>
    </g>
  );
};

export const Eyes: React.FC<{ cx: number; cy: number; rw: number; rh: number; k: number; n: number; big: boolean; t: number; seed: number }> = ({ cx, cy, rw, rh, k, n, big, t, seed }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const open = clamp((k * n - i * 0.6) / 1);
      if (open <= 0) return null;
      const ex = big ? cx : cx + (hash(i + seed, 31) - 0.5) * rw * 1.3;
      const ey = big ? cy - rh * 0.05 : cy + (hash(i + seed, 33) - 0.5) * rh * 1.3;
      const sz = big ? 3.2 : 0.8 + hash(i + seed, 35) * 0.6;
      const blink = Math.sin(t * 1.7 + i * 2.3) > 0.985 ? 0.1 : 1;
      return (
        <g key={i} transform={`translate(${ex} ${ey}) scale(${sz} ${sz * open * blink})`}>
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${s * 26} 0) rotate(${s * 12})`}>
              <ellipse rx={20} ry={11} fill={rift.crimsonEye} opacity={0.35} transform="scale(1.6)" />
              <path d="M -18 0 Q 0 -12 18 0 Q 0 9 -18 0 Z" fill={rift.crimsonEye} />
              <ellipse rx={3} ry={7} fill="#2A0508" />
            </g>
          ))}
        </g>
      );
    })}
  </g>
);

const Star: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const r = 60 * k * (1 + Math.sin(t * 3) * 0.05);
  const pts = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.28 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.4} fill={rift.solarGoldLight} opacity={0.18 * k} />
      <circle cx={x} cy={y} r={r * 1.2} fill={rift.mintBright} opacity={0.22 * k} />
      <polygon points={pts} fill={rift.pureWhite} />
      <polygon points={pts} fill={rift.solarGoldLight} opacity={0.6} transform={`rotate(45 ${x} ${y}) scale(1)`} style={{ transformOrigin: `${x}px ${y}px` }} />
    </g>
  );
};

/* ------------------------------------------------------------------ a 2D figure from the Ripple world */
type FigSpec = NonNullable<RiftSpec["figures"]>[number];
const figPose = (a: RiftFigKey, b: RiftFigKey, u: number, t: number, seed: number) => {
  const pa = POSES[a.pose ?? "stand"];
  const pb = POSES[b.pose ?? a.pose ?? "stand"];
  let pose: Pose = a === b ? pa : lerpPose(pa, pb, u);
  const motion = (u < 0.5 ? a.motion : b.motion) ?? "idle";
  const m = motionLayer(motion, t, seed);
  pose = addPose(pose, m.d);
  return { pose, bob: m.bob };
};

const Figure: React.FC<{ f: FigSpec; keys: Timed<RiftFigKey>[]; t: number; capOff: number; idx: number; gold?: number }> = ({ f, keys, t, capOff, idx }) => {
  const [a, b, u] = seg(keys, t);
  const x = mix(a.x ?? 960, b.x ?? a.x ?? 960, u);
  const y = mix(a.y ?? 880, b.y ?? 880, u);
  const rot = mix(a.rot ?? 0, b.rot ?? 0, u);
  const facing = (u < 0.5 ? a.facing : b.facing) ?? 1;
  const op = mix(a.opacity ?? 1, b.opacity ?? 1, u);
  const expr = (u < 0.5 ? a.expr : b.expr) ?? "neutral";
  const { pose, bob } = figPose(a, b, u, t, idx * 7 + 3);
  const s = f.scale ?? 0.9;
  const base = LOOKS[f.look];
  const capGone = t >= capOff;
  const look = capGone ? { ...base, accessory: "none" as const } : base;
  // the cap tumbling away toward the tear
  const cu = clamp((t - capOff) / 1.2);
  const sk = f.suitcase ? solve(pose, true) : null;
  const footY = sk ? Math.max(sk.footF.y, sk.footB.y) : 0;
  const lightCol = f.light === "gold" ? rift.solarGoldLight : rift.arcaneVioletLight;
  return (
    <g opacity={op}>
      <ellipse cx={x} cy={y + 4} rx={60 * s} ry={10 * s} fill="#000" opacity={0.3 * clamp(1 - Math.abs(rot) / 80)} />
      <g transform={`translate(${x} ${y - bob * s}) rotate(${rot}) scale(${facing * s} ${s})`}>
        <StickFigure pose={pose} expression={expr} look={look} t={t} seed={idx * 11 + 5} grounded light={{ side: 1, color: lightCol, strength: 0.9 }} />
        {sk ? <Suitcase x={sk.handF.x + 4} y={sk.handF.y - footY - 2} rot={-18 - Math.sin(t * 9) * 6} /> : null}
      </g>
      {capOff < 1e8 && cu > 0 && cu < 1 ? (
        <g transform={`translate(${x + facing * cu * 520} ${y - 330 * s - Math.sin(cu * Math.PI) * 140}) rotate(${cu * 720})`} opacity={1 - cu}>
          <path d="M -26 0 Q -24 -26 0 -28 Q 24 -26 26 0 Z" fill="#2FB98F" />
          <path d="M 20 -2 L 50 2 L 22 6 Z" fill="#23906F" />
        </g>
      ) : null}
    </g>
  );
};

/* ------------------------------------------------------------------ the stage */
export const RiftStage: React.FC<{ spec: SceneSpec; timing: TimedScene; t: number }> = ({ spec, timing, t }) => {
  const r = spec.rift as RiftSpec;
  const u = useUid();
  const T = React.useMemo(() => {
    const R = (k: At | undefined, d = 1e9) => (k === undefined ? d : resolveAt(k, timing));
    return {
      cam: timed(r.cam, timing),
      dim: timed(r.dim, timing),
      portal: timed(r.portal, timing),
      pull: timed(r.pull, timing),
      warden: timed(r.warden, timing),
      flint: timed(r.flint, timing),
      hud: timed(r.hud?.fracture, timing),
      busTilt: timed(r.bus?.tilt, timing),
      figs: (r.figures ?? []).map((f) => ({ f, keys: timed(f.keys, timing), from: R(f.from, -1e9), until: R(f.until), capOff: R(f.capOff) })),
      sparks: (r.sparks ?? []).map((s, i): SparkBurst => {
        const [c1, c2] = TONE[s.tone ?? "gold"];
        return { at: R(s.at), x: s.x, y: s.y, count: s.count ?? 30, color: c1, secondary: c2, radius: s.radius ?? 380, duration: 0.65, seed: i * 4 + 3 };
      }),
      impacts: (r.impacts ?? []).map((s) => ({ ...s, s: R(s.at) })),
      shake: (r.shake ?? []).map((s) => ({ ...s, s: R(s.at) })),
      speed: (r.speed ?? []).map((s) => ({ ...s, a: R(s.at), b: R(s.until) })),
      eyes: (r.eyes ?? []).map((e) => ({ ...e, a: R(e.at), b: R(e.until) })),
      glimpse: r.glimpse ? { city: R(r.glimpse.city), citadel: R(r.glimpse.citadel), until: R(r.glimpse.until) } : null,
      form: r.form ? { ...r.form, a: R(r.form.at), b: R(r.form.until) } : null,
      ghost: r.ghost ? { ...r.ghost, a: R(r.ghost.at) } : null,
      streaks: (r.streaks ?? []).map((s) => ({ ...s, a: R(s.at) })),
      counter: r.counter ? { ...r.counter, a: R(r.counter.at), b: R(r.counter.until), keys: timed(r.counter.keys.map((k) => ({ ...k, ease: "linear" as const })), timing) } : null,
      star: r.star ? { ...r.star, a: R(r.star.at) } : null,
      pebble: r.pebble ? { ...r.pebble, hits: r.pebble.hits.map((h) => R(h)) } : null,
      title: r.title ? { ...r.title, a: R(r.title.at), b: R(r.title.until) } : null,
    };
  }, [r, timing]);

  /* camera */
  const [ca, cb, cu] = seg(T.cam, t);
  const shake = T.shake.reduce((s, k) => (t >= k.s && t < k.s + (k.dur ?? 0.5) ? s + (1 - (t - k.s) / (k.dur ?? 0.5)) * k.amp : s), 0);
  const cam: CameraState = { x: mix(ca.x, cb.x, cu), y: mix(ca.y, cb.y, cu), zoom: mix(ca.zoom, cb.zoom, cu), roll: mix(ca.roll ?? 0, cb.roll ?? 0, cu), shake, handheld: r.handheld ?? 0.4 };

  /* the tear */
  const P = T.portal.length ? seg(T.portal, t) : null;
  const pv = (k: "open" | "x" | "y" | "scale" | "surge", d: number) => (P ? mix(P[0][k] ?? d, P[1][k] ?? P[0][k] ?? d, P[2]) : d);
  const open = pv("open", 0);
  const px = pv("x", 1180);
  const py = pv("y", 470);
  const pscale = pv("scale", 1.08);
  const rw = mix(10, 265, Math.pow(clamp(open), 0.85)) * pscale;
  const rh = mix(130, 390, Math.pow(clamp(open), 0.65)) * pscale;
  const pull = num(T.pull, t, 0);

  /* the cast */
  const warden = T.warden.length ? (() => {
    const [a, b, w] = seg(T.warden, t);
    return a === b ? wardenOf(a) : mixState(wardenOf(a), wardenOf(b), w);
  })() : null;
  const flint = T.flint.length ? sampleFlintKeys(T.flint, t) : null;
  const flintPrev = T.flint.length ? sampleFlintKeys(T.flint, t - 0.04) : null;
  const flintVel = flint?.visible && flintPrev?.visible ? { x: (flint.x - flintPrev.x) / 0.04, y: (flint.y - flintPrev.y) / 0.04 } : { x: 0, y: 0 };
  const trail = flint?.visible
    ? Array.from({ length: 8 }, (_, k) => {
        const w = flintSwordWorld(sampleFlintKeys(T.flint, t - k * 0.018), 1.08);
        return { hilt: w.hilt, tip: w.tip };
      })
    : [];

  const busTilt = r.bus ? (T.busTilt.length ? num(T.busTilt, t, 0) : pull * 14 * Math.sign(px - r.bus.x)) : 0;
  const brightness = num(T.dim, t, 1);
  const fracture = num(T.hud, t, 1);
  const speedK = T.speed.reduce((s, k) => Math.max(s, t >= k.a && t <= k.b ? clamp(Math.min((t - k.a) / 0.2, (k.b - t) / 0.2)) : 0), 0);
  const speedAt = T.speed.find((k) => t >= k.a && t <= k.b);

  // glimpse: city fades in, crossfades to the citadel, fades out
  const G = T.glimpse;
  const cityK = G ? clamp((t - G.city) / 0.5) * clamp((G.until - t) / 0.5) : 0;
  const citK = G ? clamp((t - G.citadel) / 0.5) : 0;

  return (
    <AbsoluteFill style={{ background: rift.riftVoidDeep }}>
      <RiftCamera cam={cam} t={t}>
        <DepthPlane depth={0.55}>
          <Img
            src={staticFile(r.bg === "vista" ? "realms/rift-realm-vista.jpg" : "realms/fractured-avenue-bg.jpg")}
            style={{ position: "absolute", left: -240, top: -135, width: 2400, height: 1350, objectFit: "cover", filter: `brightness(${brightness}) saturate(1.1)` }}
          />
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <defs>
              <radialGradient id={`rw${u}`} cx={`${(px / 1920) * 100}%`} cy={`${(py / 1080) * 100}%`} r="60%">
                <stop offset="0%" stopColor={rift.arcaneViolet} stopOpacity={0.36 * clamp(open)} />
                <stop offset="55%" stopColor={rift.solarGold} stopOpacity={0.12 * clamp(open)} />
                <stop offset="100%" stopColor={rift.riftVoidDeep} stopOpacity={0.4} />
              </radialGradient>
            </defs>
            <rect width={1920} height={1080} fill={`url(#rw${u})`} style={{ mixBlendMode: "screen" }} />
          </svg>
        </DepthPlane>

        <DepthPlane depth={0.8}>
          <MagicParticles t={t} count={40 + Math.round(pull * 30)} mode={pull > 0.2 ? "vortex" : "embers"} vortexCenter={{ x: px, y: py }} windX={50} intensity={0.4 + clamp(open) * 0.4 + pull * 0.5} seed={4} />
        </DepthPlane>

        <DepthPlane depth={1.0}>
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {(r.posts ?? []).map((p, i) => (
              <Lamppost key={i} x={p.x} y={p.y} h={p.h ?? 420} bend={pull * clamp((px - p.x) / 900, -1, 1)} />
            ))}
            {r.bus ? <Bus x={r.bus.x} y={r.bus.y} s={r.bus.scale ?? 0.8} tilt={busTilt} /> : null}
            {(r.cars ?? []).map((c, i) => (
              <Car key={i} x={c.x} y={c.y} tilt={c.tilt ?? 0} flip={Boolean(c.flip)} />
            ))}
          </svg>
          <RiftPortal t={t} x={px} y={py} open={open} scale={pscale} surge={pv("surge", 0)} />
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {open > 0.3 ? <Glimpse cx={px} cy={py} rw={rw} rh={rh} city={cityK} citadel={citK} t={t} u={u} /> : null}
            {T.eyes.map((e, i) => {
              const k = clamp((t - e.a) / 0.9) * clamp((e.b - t) / 0.4);
              return k > 0 ? <Eyes key={i} cx={px} cy={py} rw={rw} rh={rh} k={k} n={e.n ?? 1} big={Boolean(e.big)} t={t} seed={i * 13} /> : null;
            })}
            {T.star ? <Star x={T.star.x} y={T.star.y} k={clamp((t - T.star.a) / 0.6)} t={t} /> : null}
            {warden ? <ShadowWarden state={warden} scale={1.06} t={t} /> : null}
            {r.railing ? <Railing x={r.railing.x} y={r.railing.y} w={r.railing.w} bend={pull} /> : null}
            {T.figs.map(({ f, keys, from, until, capOff }, i) =>
              t >= from && t < until && keys.length ? <Figure key={f.id} f={f} keys={keys} t={t} capOff={capOff} idx={i} /> : null,
            )}
            {T.ghost && t >= T.ghost.a && t < T.ghost.a + T.ghost.dur ? (() => {
              const g = T.ghost;
              const k = clamp((t - g.a) / g.dur);
              const e = applyEase(k, "out");
              const s = g.scale ?? 0.9;
              return (
                <g opacity={(1 - k) * 0.9} style={{ filter: "sepia(1) saturate(5) hue-rotate(-8deg) brightness(1.5)" }}>
                  <g transform={`translate(${mix(g.from[0], g.to[0], e)} ${mix(g.from[1], g.to[1], e)}) scale(${s})`}>
                    <StickFigure pose={POSES[g.pose ?? "reachForward"]} expression="determined" look={g.look} t={t} grounded />
                  </g>
                </g>
              );
            })() : null}
            {T.form && t >= T.form.a && t < T.form.b + 0.4 ? (() => {
              const F = T.form;
              const k = clamp((t - F.a) / Math.max(0.1, F.b - F.a));
              return (
                <g>
                  {Array.from({ length: 46 }, (_, i) => {
                    const a0 = hash(i, 41) * Math.PI * 2 + k * 2.4;
                    const d = (1 - applyEase(clamp(k * (0.8 + hash(i, 43) * 0.4)), "in")) * (160 + hash(i, 45) * 260);
                    return <circle key={i} cx={F.x + Math.cos(a0) * d} cy={F.y + Math.sin(a0) * d * 0.8} r={2 + hash(i, 47) * 4} fill={i % 3 ? rift.solarGoldLight : rift.pureWhite} opacity={0.4 + k * 0.6} />;
                  })}
                  <circle cx={F.x} cy={F.y} r={20 + k * 70} fill={rift.solarGoldLight} opacity={0.25 + k * 0.5} />
                  <circle cx={F.x} cy={F.y} r={8 + k * 30} fill={rift.pureWhite} opacity={k} />
                </g>
              );
            })() : null}
            {T.streaks.map((s, i) => {
              const dur = s.dur ?? 0.45;
              const k = (t - s.a) / dur;
              if (k < 0 || k > 1.2) return null;
              const e = applyEase(clamp(k), "out");
              const hx = mix(s.from[0], s.to[0], e);
              const hy = mix(s.from[1], s.to[1], e);
              const tx = mix(s.from[0], s.to[0], Math.max(0, e - 0.25));
              const ty = mix(s.from[1], s.to[1], Math.max(0, e - 0.25));
              const [c1] = TONE[s.tone ?? "violet"];
              return (
                <g key={i} opacity={clamp(1.2 - k)}>
                  <line x1={tx} y1={ty} x2={hx} y2={hy} stroke={c1} strokeWidth={10} strokeLinecap="round" opacity={0.5} />
                  <line x1={tx} y1={ty} x2={hx} y2={hy} stroke={rift.pureWhite} strokeWidth={3} strokeLinecap="round" />
                  <circle cx={hx} cy={hy} r={9} fill={rift.pureWhite} />
                </g>
              );
            })}
            {T.pebble ? (() => {
              const pb = T.pebble;
              const last = pb.hits.length - 1;
              let out: React.ReactNode = null;
              pb.hits.forEach((h, i) => {
                const k = (t - (h - 0.28)) / 0.28;
                if (k < 0 || k > (i === last ? 2.6 : 2.2)) return;
                let x: number;
                let y: number;
                if (k <= 1) {
                  x = mix(pb.x - 230, pb.x - 8, k);
                  y = mix(pb.y - 40, pb.y - 120, k) - Math.sin(k * Math.PI) * 40;
                } else if (i === last) {
                  x = mix(pb.x - 8, pb.x + 260, (k - 1) / 1.6);
                  y = pb.y - 120 + (k - 1) * 30;
                } else {
                  x = mix(pb.x - 8, pb.x - 160, (k - 1) / 1.2);
                  y = pb.y - 120 + ((k - 1) / 1.2) ** 2 * 120;
                }
                out = (
                  <g>
                    <circle cx={x} cy={y} r={8} fill="#8C8798" stroke="#2A2638" strokeWidth={2} />
                    {i === last && k > 1 && k < 1.8 ? <circle cx={pb.x} cy={pb.y - 120} r={(k - 1) * 70} fill="none" stroke={rift.mintBright} strokeWidth={4} opacity={1.8 - k} /> : null}
                  </g>
                );
              });
              return (
                <g>
                  <Lamppost x={pb.x} y={pb.y} h={360} bend={0} />
                  {out}
                </g>
              );
            })() : null}
            {flint ? (
              <>
                <BladeMotionTrail samples={trail} boost={flint.trailBoost} phase={flint.bladePhase} />
                <FlintRig state={flint} scale={1.08} t={t} vel={flintVel} shadowOpacity={clamp(1 - (880 - flint.y) / 140) * 0.55} />
              </>
            ) : null}
          </svg>
          <ClashSparks t={t} bursts={T.sparks} />
        </DepthPlane>

        <DepthPlane depth={1.28} blur={1.5}>
          <MagicParticles t={t} count={14} mode="foreground" windX={90} intensity={0.6} seed={9} />
        </DepthPlane>
      </RiftCamera>

      {speedK > 0 ? <SpeedLines t={t} intensity={speedK * 0.9} cx={speedAt?.x ?? 960} cy={speedAt?.y ?? 540} color={TONE[speedAt?.tone ?? "gold"][0]} /> : null}
      {T.impacts.map((k, i) => (
        <ImpactOverlay key={i} t={t} at={k.s} cx={k.x} cy={k.y} color={k.tone === "mint" ? rift.mintBright : rift.solarGold} />
      ))}
      {T.counter && t >= T.counter.a && t < T.counter.b ? (
        <div style={{ position: "absolute", right: 90, top: 300, textAlign: "right", opacity: clamp(Math.min((t - T.counter.a) / 0.2, (T.counter.b - t) / 0.3)) }}>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: rift.arcaneVioletLight }}>{T.counter.label}</div>
          <div style={{ fontFamily: fonts.mythic, fontWeight: 900, fontSize: 150, lineHeight: 1, color: rift.solarGoldLight, textShadow: `0 0 30px ${rift.solarGold}` }}>
            {Math.floor(num(T.counter.keys, t, 0))}
          </div>
        </div>
      ) : null}
      {r.hud ? <FracturedHUD t={t} fracture={fracture} label={r.hud.label} status={r.hud.status} /> : null}
      {T.title ? <HeroTitleSlam t={t} at={T.title.a} until={T.title.b} name={T.title.name} subtitle={T.title.sub} /> : null}
    </AbsoluteFill>
  );
};
