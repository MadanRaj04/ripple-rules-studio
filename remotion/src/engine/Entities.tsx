import React from "react";
import { motion as M, palette } from "../brand/tokens";
import { StickFigure, ScarfMode } from "../character/StickFigure";
import { POSES, PoseName, Motion, addPose, lerpPose, motionLayer } from "../character/rig";
import { ExpressionName } from "../character/expressions";
import { LOOKS, SKIN, crowdHair, crowdOutfit, crowdSkin } from "../character/looks";
import { SETS } from "../world/sets";
import { PropShape } from "../world/props";
import { RippleRing } from "../world/fx";
import { easeFn, resolveAt, sampleNumber, sampleStep } from "./timing";
import { useScene } from "./SceneContext";
import type { ActorSpec, PropSpec, RopeEnd, SceneSpec, TimedScene } from "./types";

/** Resolve the scene key light (scene override > set default). */
export const sceneLight = (spec: SceneSpec) => {
  if (spec.light === false) return null;
  const def = SETS[spec.set].light;
  const l = spec.light ?? def;
  if (!l) return null;
  return { side: l.side === "left" ? -1 : 1, color: l.color ?? palette.sun, strength: l.strength ?? 0.85 };
};

/** Where an actor is at time t (world coords, actor plane). Shared with overlays (name tags). */
export const actorState = (a: ActorSpec, t: number, scene: TimedScene) => {
  const k = a.keys;
  return {
    x: sampleNumber(k, "x", t, scene, 960),
    y: sampleNumber(k, "y", t, scene, 900),
    scale: sampleNumber(k, "scale", t, scene, 1),
    rot: sampleNumber(k, "rot", t, scene, 0),
    opacity: sampleNumber(k, "opacity", t, scene, 1),
  };
};

export const Actor: React.FC<{ a: ActorSpec; seed: number }> = ({ a, seed }) => {
  const { t, scene, spec } = useScene();
  const grounded = a.grounded ?? true;
  const st = actorState(a, t, scene);
  const facing = sampleStep(a.keys, "facing", t, scene, 1 as 1 | -1).value;
  const mo = sampleStep<typeof a.keys[number], Motion>(a.keys, "motion", t, scene, grounded ? "idle" : "float").value;
  const expr = sampleStep<typeof a.keys[number], ExpressionName>(a.keys, "expr", t, scene, "neutral").value;
  const ps = sampleStep<typeof a.keys[number], PoseName>(a.keys, "pose", t, scene, grounded ? "stand" : "float");
  const scarfKey = sampleStep<typeof a.keys[number], ScarfMode | undefined>(a.keys, "scarf", t, scene, undefined).value;

  const blendT = Math.min(1, Math.max(0, (t - ps.since) / M.poseBlend));
  const base = lerpPose(POSES[ps.prev] ?? POSES.stand, POSES[ps.value] ?? POSES.stand, easeFn("smooth")(blendT));
  const layer = motionLayer(mo, t, seed);
  const pose = addPose(base, layer.d);

  const scarf: ScarfMode = scarfKey ?? (mo === "run" ? "trail" : !grounded || mo === "float" || mo === "flail" ? "up" : mo === "walk" ? "flutter" : "hang");
  const look = LOOKS[a.look];
  const light = sceneLight(spec);
  const s = st.scale * look.size;

  // contact shadow
  let shadow: React.ReactNode = null;
  if (a.shadowY !== null) {
    const sy = a.shadowY ?? (grounded ? st.y : undefined);
    if (sy !== undefined) {
      const lift = Math.max(0, sy - st.y - (grounded ? 0 : 110 * s));
      const k = Math.max(0.15, 1 - lift / 600);
      shadow = <ellipse cx={st.x} cy={sy + 2} rx={48 * s * k} ry={9 * s * k} fill={palette.ink} opacity={0.45 * k * st.opacity} />;
    }
  }

  const ripples = (a.ripples ?? []).map((r, i) => {
    const rt = t - resolveAt(r, scene);
    return <RippleRing key={i} x={st.x} y={grounded ? st.y : st.y - 20 * s} t={rt} scale={s} flat={grounded} />;
  });

  return (
    <g opacity={st.opacity}>
      {shadow}
      {ripples}
      <g transform={`translate(${st.x} ${st.y + layer.bob * s}) rotate(${st.rot + layer.spin}) scale(${s * facing} ${s})`}>
        <StickFigure
          pose={pose}
          expression={expr}
          look={typeof a.outfit === "number" && a.look !== "pip" ? { ...LOOKS[a.look], ...SKIN[crowdSkin(a.outfit)] } : a.look}
          outfit={typeof a.outfit === "number" ? crowdOutfit(a.outfit) : a.outfit}
          hair={a.hair ?? (typeof a.outfit === "number" ? crowdHair(a.outfit) : undefined)}
          t={t}
          seed={seed}
          grounded={grounded}
          scarf={scarf}
          light={light && a.lit !== false ? { side: (light.side * facing) as 1 | -1, color: light.color, strength: light.strength } : null}
        />
      </g>
    </g>
  );
};

/** world point of a rope end (an actor's hand height, or a fixed point) */
const ropePoint = (e: RopeEnd, spec: SceneSpec, t: number, scene: TimedScene) => {
  if ("x" in e) return { x: e.x, y: e.y };
  const a = (spec.actors ?? []).find((x) => x.id === e.actor);
  if (!a) return { x: 0, y: 0 };
  const st = actorState(a, t, scene);
  const s = st.scale * LOOKS[a.look].size;
  const grounded = a.grounded ?? true;
  return { x: st.x, y: grounded ? st.y - 150 * s : st.y - 40 * s };
};

const Rope: React.FC<{ p: PropSpec }> = ({ p }) => {
  const { t, scene, spec } = useScene();
  if (!p.from || !p.to) return null;
  const a = ropePoint(p.from, spec, t, scene);
  const b = ropePoint(p.to, spec, t, scene);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const sag = Math.max(10, 80 - len * 0.05) + Math.sin(t * 2) * 6;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2 + sag;
  const d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
  return (
    <g>
      <path d={d} stroke={palette.ink} strokeOpacity={0.5} strokeWidth={10} fill="none" strokeLinecap="round" transform="translate(0 4)" />
      <path d={d} stroke={p.color ?? palette.creamDim} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={d} stroke={palette.indigo300} strokeWidth={7} strokeDasharray="4 10" fill="none" strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

export const Prop: React.FC<{ p: PropSpec; seed: number }> = ({ p, seed }) => {
  const { t, scene } = useScene();
  if (p.kind === "rope") return <Rope p={p} />;
  const k = p.keys;
  const x = sampleNumber(k, "x", t, scene, 0);
  const y = sampleNumber(k, "y", t, scene, 0);
  const rot = sampleNumber(k, "rot", t, scene, 0);
  const scale = sampleNumber(k, "scale", t, scene, 1);
  const opacity = sampleNumber(k, "opacity", t, scene, 1);
  const sd = p.seed ?? seed;
  const driftStart = p.drift === undefined || p.drift === false ? null : p.drift === true ? 0 : resolveAt(p.drift, scene);
  const dt = driftStart === null ? 0 : Math.max(0, t - driftStart);
  const ramp = Math.min(1, dt / 1.5);
  const bob = driftStart === null ? 0 : Math.sin(dt * 0.9 + sd) * 10 * ramp;
  const spin = driftStart === null ? 0 : dt * (p.spin ?? 8 + (sd % 5) * 4) * (sd % 2 ? 1 : -1) * ramp;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rot + spin}) scale(${scale * (p.flip ? -1 : 1)} ${scale})`} opacity={opacity}>
      <PropShape kind={p.kind} t={t} seed={sd} color={p.color} />
    </g>
  );
};
