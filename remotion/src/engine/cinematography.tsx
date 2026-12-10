import React from "react";
import { interpolate, spring } from "remotion";
import { BUILDS, figureHeight } from "../character/rig";
import { LOOKS, Look } from "../character/looks";
import { useUid } from "../world/uid";
import { actorSize, actorState } from "./Entities";
import { SCREEN, worldToScreen, Cam, useScene } from "./SceneContext";
import { easeFn, resolveAt } from "./timing";
import type { ActorSpec, CameraKey, CameraPreset, ForegroundFrameSpec, ForegroundKind, SceneSpec, TimedScene } from "./types";

/** Preset camera framing parameters (fast-render 2.5D cinematography defaults). */
const PRESET_CONFIG: Record<
  CameraPreset,
  {
    zoom: number;
    /** vertical focus ratio along actor height (0 = feet/hip anchor, 1 = head top) */
    focusH: number;
    /** horizontal offset in world px relative to target (scaled by facing) */
    offsetX: number;
    roll: number;
    /** default gentle push-in zoom delta over the shot */
    driftZoom: number;
    /** default horizontal drift in world px over the shot */
    driftX: number;
    tint: string | null;
    rimBoost: boolean;
    staticBgBlur: number;
    defaultFg: ForegroundKind | null;
  }
> = {
  wide: {
    zoom: 1.0,
    focusH: 0.45,
    offsetX: 0,
    roll: 0,
    driftZoom: 0.035,
    driftX: 16,
    tint: null,
    rimBoost: false,
    staticBgBlur: 0,
    defaultFg: null,
  },
  medium: {
    zoom: 1.32,
    focusH: 0.62,
    offsetX: 36,
    roll: 0,
    driftZoom: 0.05,
    driftX: 14,
    tint: null,
    rimBoost: false,
    staticBgBlur: 0,
    defaultFg: null,
  },
  closeup: {
    zoom: 1.82,
    focusH: 0.84,
    offsetX: 18,
    roll: 0,
    driftZoom: 0.065,
    driftX: 8,
    tint: "rgba(6, 12, 28, 0.28)",
    rimBoost: true,
    staticBgBlur: 2,
    defaultFg: null,
  },
  ots: {
    zoom: 1.54,
    focusH: 0.72,
    offsetX: 86,
    roll: -0.6,
    driftZoom: 0.045,
    driftX: -12,
    tint: "rgba(6, 12, 28, 0.28)",
    rimBoost: true,
    staticBgBlur: 0,
    defaultFg: "shoulder",
  },
  pov: {
    zoom: 1.44,
    focusH: 0.78,
    offsetX: 0,
    roll: 0.9,
    driftZoom: 0.14,
    driftX: 0,
    tint: null,
    rimBoost: true,
    staticBgBlur: 0,
    defaultFg: "deskEdge",
  },
};

export type ResolvedShot = {
  isPresetMode: boolean;
  cam: Cam;
  preset: CameraPreset | null;
  /** atmospheric tint over background on closeup/ots (null on wide/medium/pov) */
  backdropTint: string | null;
  /** strengthen/enable directional rim lighting on characters for closeup/ots */
  rimBoost: boolean;
  /** static background blur in px (capped at 2 on tight closeup; 0 otherwise — never animated) */
  staticBgBlur: number;
  foreground: NormalizedForeground | null;
};

export type NormalizedForeground = {
  kind: ForegroundKind;
  side: "left" | "right";
  opacity: number;
  color: string;
};

export const normalizeForeground = (fg: ForegroundFrameSpec | null | undefined, fallback: ForegroundKind | null): NormalizedForeground | null => {
  if (fg === null) return null;
  const spec = fg ?? fallback;
  if (!spec) return null;
  if (typeof spec === "string") {
    return {
      kind: spec,
      side: spec === "shoulder" ? "left" : "left",
      opacity: spec === "shoulder" ? 0.92 : 0.88,
      color: "#090D1C",
    };
  }
  return {
    kind: spec.kind,
    side: spec.side ?? "left",
    opacity: spec.opacity ?? (spec.kind === "shoulder" ? 0.92 : 0.88),
    color: spec.color ?? "#090D1C",
  };
};

const actorHeadHeight = (actor: ActorSpec, spec: SceneSpec, keyScale: number) => {
  const look = LOOKS[actor.look] as Look;
  const L = BUILDS[look.build ?? "adult"];
  const grounded = actor.grounded ?? true;
  const h = grounded ? figureHeight(look.build) : L.torso + L.neck + L.headR * 2;
  return h * keyScale * actorSize(actor, spec);
};

const targetAnchor = (spec: SceneSpec, timing: TimedScene, targetId: string | undefined, t: number, focusH: number, offsetX: number, setW: number, setH: number) => {
  const actor = targetId ? (spec.actors ?? []).find((a) => a.id === targetId) : (spec.actors ?? [])[0];
  if (!actor) return { x: setW / 2, y: setH / 2 };
  const st = actorState(actor, t, timing);
  const h = actorHeadHeight(actor, spec, st.scale);
  return {
    x: st.x + offsetX,
    y: st.y - h * focusH,
  };
};

/**
 * Resolve preset-driven camera shots with eased push-in/drift (`interpolate` / `spring`).
 * Returns `isPresetMode: false` if no camera key carries `preset`, preserving EP01–EP03 100%.
 */
export const resolveCameraShot = (
  spec: SceneSpec,
  timing: TimedScene,
  t: number,
  fps: number,
  setW: number,
  setH: number,
): ResolvedShot | null => {
  const keys = spec.camera ?? [];
  if (!keys.some((k) => k.preset !== undefined)) return null;

  const sorted = keys
    .map((k, idx) => ({ k, at: resolveAt(k.at, timing), idx }))
    .sort((a, b) => a.at - b.at || a.idx - b.idx);

  // find active shot segment [cur, next]
  let idx = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].at <= t) idx = i;
  }
  const cur = sorted[idx];
  const prev = idx > 0 ? sorted[idx - 1] : null;
  const next = idx + 1 < sorted.length ? sorted[idx + 1] : null;

  const resolveKeyFrame = (entry: { k: CameraKey; at: number }, evalT: number) => {
    const preset: CameraPreset = entry.k.preset ?? "wide";
    const cfg = PRESET_CONFIG[preset];
    const auto = targetAnchor(spec, timing, entry.k.target, evalT, cfg.focusH, cfg.offsetX, setW, setH);
    return {
      preset,
      cfg,
      x: entry.k.x ?? (preset === "wide" && !entry.k.target ? setW / 2 : auto.x),
      y: entry.k.y ?? (preset === "wide" && !entry.k.target ? setH / 2 : auto.y),
      zoom: entry.k.zoom ?? cfg.zoom,
      roll: entry.k.roll ?? cfg.roll,
    };
  };

  const curFrame = resolveKeyFrame(cur, t);
  const segStart = cur.at;
  const segEnd = next ? next.at : timing.seconds;
  const segDur = Math.max(0.25, segEnd - segStart);
  const localT = Math.max(0, t - segStart);

  // eased transition from previous camera key when ease !== "snap" (first 0.55s of beat)
  let x = curFrame.x;
  let y = curFrame.y;
  let zoom = curFrame.zoom;
  let roll = curFrame.roll;

  if (prev && cur.k.ease !== "snap") {
    const prevFrame = resolveKeyFrame(prev, cur.at);
    const blendDur = cur.k.ease === "spring" ? 0.65 : 0.45;
    if (localT < blendDur) {
      const p =
        cur.k.ease === "spring"
          ? spring({ frame: Math.round(localT * fps), fps, config: { damping: 18, stiffness: 120, mass: 0.9 } })
          : easeFn(cur.k.ease ?? "smooth")(interpolate(localT, [0, blendDur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
      x = interpolate(p, [0, 1], [prevFrame.x, curFrame.x]);
      y = interpolate(p, [0, 1], [prevFrame.y, curFrame.y]);
      zoom = interpolate(p, [0, 1], [prevFrame.zoom, curFrame.zoom]);
      roll = interpolate(p, [0, 1], [prevFrame.roll, curFrame.roll]);
    }
  }

  // eased push-in / drift over the duration of the beat
  const driftProg = interpolate(localT, [0, segDur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const easedDrift = easeFn("smooth")(driftProg);
  const dz = cur.k.drift?.zoom ?? curFrame.cfg.driftZoom;
  const dx = cur.k.drift?.x ?? curFrame.cfg.driftX;
  const dy = cur.k.drift?.y ?? 0;

  // subtle operator breath (POV gets slightly stronger eye-level head sway + step bob)
  const isPov = curFrame.preset === "pov";
  const breathX = Math.sin(t * (isPov ? 1.35 : 0.45)) * (isPov ? 6.5 : 2.5) + Math.sin(t * 1.13 + 1.7) * 1.1;
  const breathY = Math.cos(t * (isPov ? 2.7 : 0.33)) * (isPov ? 5.5 : 2.2) + Math.sin(t * 0.97 + 2.3) * 0.9;
  const povRoll = isPov ? Math.sin(t * 1.1) * 0.85 : Math.sin(t * 0.29 + 0.9) * 0.14;

  const cam: Cam = {
    x: x + dx * easedDrift + breathX,
    y: y + dy * easedDrift + breathY,
    zoom: zoom + dz * easedDrift,
    roll: roll + povRoll,
  };

  const staticBgBlur = curFrame.preset === "closeup" && cur.k.blurBg !== false ? Math.min(2, curFrame.cfg.staticBgBlur) : 0;

  return {
    isPresetMode: true,
    cam,
    preset: curFrame.preset,
    backdropTint: curFrame.cfg.tint,
    rimBoost: curFrame.cfg.rimBoost,
    staticBgBlur,
    foreground: normalizeForeground(cur.k.foreground, curFrame.cfg.defaultFg),
  };
};

/**
 * Deterministic z-order sorter within a layer:
 * 1) explicit `zIndex` (default 0)
 * 2) baseline world `y` (lower on screen = closer to camera)
 * 3) original declaration index (stable tie-breaker)
 */
export const sortDeterministic = <T extends { zIndex?: number }>(items: T[], baselineY: (item: T) => number): T[] =>
  items
    .map((item, idx) => ({ item, idx, z: item.zIndex ?? 0, y: baselineY(item) }))
    .sort((a, b) => a.z - b.z || a.y - b.y || a.idx - b.idx)
    .map((e) => e.item);

/**
 * 3-layer foreground framing silhouette (doorframe, desk edge, or OTS shoulder).
 * Anchored in 1920x1080 lens space with subtle camera-driven parallax so foreground silhouettes
 * stay crisply framed at every zoom level (never flying off-screen on closeup/ots/pov).
 */
export const ForegroundFrame: React.FC<{ fg: NormalizedForeground | null; setW: number; setH: number; preset?: CameraPreset | null }> = ({ fg, setW, setH, preset }) => {
  const { cam } = useScene();
  const u = useUid();
  const isRight = fg?.side === "right";
  const col = fg?.color ?? "#090D1C";
  // subtle foreground parallax coupled to camera pan & push-in
  const px = Math.max(-90, Math.min(90, -(cam.x - setW / 2) * 0.12));
  const py = Math.max(-55, Math.min(55, -(cam.y - setH / 2) * 0.08));
  const pz = 1 + Math.max(0, cam.zoom - 1) * 0.08;
  const xform = `translate(${SCREEN.w / 2 + px} ${SCREEN.h / 2 + py}) rotate(${cam.roll * 0.6}) scale(${pz}) translate(${-SCREEN.w / 2} ${-SCREEN.h / 2})`;

  return (
    <g>
      {preset === "pov" ? (
        <>
          <defs>
            <radialGradient id={`povVig${u}`} cx="50%" cy="48%" r="64%">
              <stop offset="52%" stopColor="#040712" stopOpacity={0} />
              <stop offset="100%" stopColor="#040712" stopOpacity={0.58} />
            </radialGradient>
          </defs>
          <rect x={0} y={0} width={SCREEN.w} height={SCREEN.h} fill={`url(#povVig${u})`} />
        </>
      ) : null}
      {fg ? (
      <g transform={xform} opacity={fg.opacity}>
        {fg.kind === "doorframe" ? (
          <g>
            {/* Left & right jambs + top lintel framing the room */}
            <rect x={-120} y={-90} width={255} height={SCREEN.h + 180} fill={col} />
            <rect x={SCREEN.w - 135} y={-90} width={255} height={SCREEN.h + 180} fill={col} />
            <rect x={-120} y={-90} width={SCREEN.w + 240} height={155} fill={col} />
            <line x1={135} y1={65} x2={135} y2={SCREEN.h + 90} stroke="#2B3759" strokeWidth={4} opacity={0.6} />
            <line x1={SCREEN.w - 135} y1={65} x2={SCREEN.w - 135} y2={SCREEN.h + 90} stroke="#2B3759" strokeWidth={4} opacity={0.6} />
          </g>
        ) : fg.kind === "deskEdge" ? (
          <g>
            {/* Foreground table/desk ledge anchored cleanly in lower foreground */}
            <path d={`M -140 ${SCREEN.h - 140} L ${SCREEN.w + 140} ${SCREEN.h - 140} L ${SCREEN.w + 140} ${SCREEN.h + 120} L -140 ${SCREEN.h + 120} Z`} fill={col} />
            <line x1={-140} y1={SCREEN.h - 140} x2={SCREEN.w + 140} y2={SCREEN.h - 140} stroke="#38476E" strokeWidth={6} opacity={0.75} />
            {/* subtle foreground desk object silhouette (mug/notebook edge) on left */}
            <rect x={110} y={SCREEN.h - 188} width={66} height={52} rx={8} fill={col} />
            <path d={`M 176 ${SCREEN.h - 176} Q 198 ${SCREEN.h - 164} 176 ${SCREEN.h - 150}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" />
          </g>
        ) : (
          /* Over-the-shoulder foreground silhouette anchored in lower corner */
          <g transform={isRight ? `translate(${SCREEN.w} 0) scale(-1 1)` : undefined}>
            <path
              d={`M -120 ${SCREEN.h + 120} L -120 ${SCREEN.h - 380} Q 120 ${SCREEN.h - 385} 260 ${SCREEN.h - 245} Q 370 ${SCREEN.h - 125} 430 ${SCREEN.h + 120} Z`}
              fill={col}
            />
            <circle cx={96} cy={SCREEN.h - 495} r={148} fill={col} />
            <path
              d={`M 218 ${SCREEN.h - 570} A 148 148 0 0 1 230 ${SCREEN.h - 425}`}
              fill="none"
              stroke="#486094"
              strokeWidth={5}
              opacity={0.55}
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
      ) : null}
    </g>
  );
};

/* ------------------------------------------------------------------ Blocking Guardrails */

export type BlockingWarning = {
  kind: "stacked-actors" | "foreground-overlap";
  message: string;
  actors: string[];
};

type Rect = { x: number; y: number; w: number; h: number };

const rectsOverlap = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const foregroundObstacleRects = (fg: NormalizedForeground | null): Rect[] => {
  if (!fg) return [];
  if (fg.kind === "doorframe") {
    return [
      { x: 0, y: 0, w: 150, h: SCREEN.h },
      { x: SCREEN.w - 150, y: 0, w: 150, h: SCREEN.h },
      { x: 0, y: 0, w: SCREEN.w, h: 70 },
    ];
  }
  if (fg.kind === "deskEdge") {
    return [{ x: 0, y: SCREEN.h - 135, w: SCREEN.w, h: 135 }];
  }
  // shoulder silhouette corner
  return fg.side === "right"
    ? [{ x: SCREEN.w - 300, y: SCREEN.h - 620, w: 300, h: 620 }]
    : [{ x: 0, y: SCREEN.h - 620, w: 300, h: 620 }];
};

/**
 * Pure blocking check for dev-mode guardrails:
 *  - Detects actors stacked on near-identical coordinates in the same layer.
 *  - Detects actor screen bounding boxes colliding with static foreground framing obstacles.
 */
export const checkBlockingGuardrails = (
  spec: SceneSpec,
  timing: TimedScene,
  t: number,
  cam: Cam,
  fg: NormalizedForeground | null,
): BlockingWarning[] => {
  const warnings: BlockingWarning[] = [];
  const actors = spec.actors ?? [];
  if (!actors.length) return warnings;

  const solved = actors.map((a) => {
    const st = actorState(a, t, timing);
    const h = actorHeadHeight(a, spec, st.scale);
    const s = st.scale * actorSize(a, spec);
    const topLeft = worldToScreen(cam, st.x - 44 * s, st.y - h);
    const botRight = worldToScreen(cam, st.x + 44 * s, st.y);
    const screenBox: Rect = {
      x: Math.min(topLeft.x, botRight.x),
      y: Math.min(topLeft.y, botRight.y),
      w: Math.abs(botRight.x - topLeft.x),
      h: Math.abs(botRight.y - topLeft.y),
    };
    // upper body / head box (most critical to keep unobstructed by foreground silhouettes)
    const headBox: Rect = {
      x: screenBox.x,
      y: screenBox.y,
      w: screenBox.w,
      h: screenBox.h * 0.45,
    };
    return { a, st, layer: a.layer ?? "mid", screenBox, headBox };
  });

  // 1. Identical / stacked actor coordinates in the same layer
  for (let i = 0; i < solved.length; i++) {
    if (solved[i].st.opacity < 0.1) continue;
    for (let j = i + 1; j < solved.length; j++) {
      if (solved[j].st.opacity < 0.1) continue;
      if (solved[i].layer !== solved[j].layer) continue;
      const dist = Math.hypot(solved[i].st.x - solved[j].st.x, solved[i].st.y - solved[j].st.y);
      if (dist < 36) {
        warnings.push({
          kind: "stacked-actors",
          actors: [solved[i].a.id, solved[j].a.id],
          message: `[Blocking] Scene "${spec.id}" @${t.toFixed(2)}s: actors "${solved[i].a.id}" and "${solved[j].a.id}" stack at near-identical coords (dist ${dist.toFixed(0)}px).`,
        });
      }
    }
  }

  // 2. Overlap between actor upper-body bounding box and static foreground framing obstacles
  const obstacles = foregroundObstacleRects(fg);
  if (obstacles.length && fg) {
    for (const s of solved) {
      if (s.st.opacity < 0.1) continue;
      if (obstacles.some((obs) => rectsOverlap(s.headBox, obs))) {
        warnings.push({
          kind: "foreground-overlap",
          actors: [s.a.id],
          message: `[Blocking] Scene "${spec.id}" @${t.toFixed(2)}s: actor "${s.a.id}" overlaps foreground "${fg.kind}" silhouette.`,
        });
      }
    }
  }

  return warnings;
};
