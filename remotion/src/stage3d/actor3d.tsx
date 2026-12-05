import { StickFigure } from "../character/StickFigure";
import { POSES, PoseName, Motion, addPose, lerpPose, motionLayer } from "../character/rig";
import { ExpressionName } from "../character/expressions";
import { LookName } from "../character/looks";
import { blinkAmount, breathing, saccade } from "../character/motion";
import { Ease, Item, V3, floorEllipse, track } from "./stage";

/**
 * A character on the 3D stage: a flat figure stood at its feet, scaled by distance, sorted with the
 * furniture, and turned by the angle between the way it faces (yaw) and the way the camera looks:
 * facing the lens = turn 1 (front view), facing across the frame = profile, in between = 3/4.
 */
export type Actor3Key = {
  t: number;
  x?: number;
  z?: number;
  /** direction the body faces, degrees: 0 = away from the default camera (+z), 180 = toward it, 90 = +x */
  yaw?: number;
  pose?: PoseName;
  expr?: ExpressionName;
  motion?: Motion;
  ease?: Ease;
};
export type Actor3 = { id: string; look: LookName; keys: Actor3Key[]; seed?: number; scale?: number };

const num = (keys: Actor3Key[], k: "x" | "z" | "yaw", t: number, dflt: number) => {
  const ks = keys.filter((q) => q[k] !== undefined).map((q) => [q.t, q[k] as number, q.ease] as [number, number, Ease?]);
  return ks.length ? track(t, ks) : dflt;
};
const step = <T,>(keys: Actor3Key[], k: "pose" | "expr" | "motion", t: number, dflt: T): { v: T; prev: T; since: number } => {
  let v = dflt;
  let prev = dflt;
  let since = -1e9;
  for (const q of keys) {
    if (q[k] === undefined || q.t > t) continue;
    prev = v;
    v = q[k] as T;
    since = q.t;
  }
  return { v, prev, since };
};

export type Light3 = { x: number; color: string; strength?: number };

/** camYaw: the camera's yaw (deg); light: a screen x the warm rim light comes from */
export const actorItem = (a: Actor3, t: number, camYaw: number, light?: Light3): Item => {
  const x = num(a.keys, "x", t, 0);
  const z = num(a.keys, "z", t, 0);
  const yaw = num(a.keys, "yaw", t, 180);
  const seed = a.seed ?? 1;
  const pose = step<PoseName>(a.keys, "pose", t, "stand");
  const motion = step<Motion>(a.keys, "motion", t, "idle").v;
  const expr = step<ExpressionName>(a.keys, "expr", t, "neutral").v;
  // pose changes blend over 0.45 s (stand -> sit is a sit-down, not a jump cut)
  const u = Math.max(0, Math.min(1, (t - pose.since) / 0.45));
  const k = u * u * (3 - 2 * u);
  let p = lerpPose(POSES[pose.prev], POSES[pose.v], k);
  const mo = motionLayer(motion, t, seed);
  p = addPose(p, mo.d);
  p = addPose(p, breathing(t, seed, motion === "idle" ? 1 : 0.3));

  // the body's forward direction, seen from the camera
  const rel = ((yaw - camYaw) * Math.PI) / 180;
  const fx = Math.sin(rel); // + = toward screen right
  const fz = Math.cos(rel); // + = away from the camera
  const facing: 1 | -1 = fx >= 0 ? 1 : -1;
  const turn = fz < 0 ? Math.min(1, Math.atan2(-fz, Math.abs(fx)) / (Math.PI / 2)) : 0;
  const s = a.scale ?? 1;

  const at: V3 = [x, 0, z];
  return {
    at: [x, 60, z],
    draw: [
      floorEllipse(x, z, 46 * s, 22 * s, "#1A1410", 0.32),
      {
        kind: "bill",
        at,
        render: (sx, sy, kk) => {
          const side = light ? ((light.x > sx ? 1 : -1) * facing) as 1 | -1 : null;
          return (
            <g transform={`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${(kk * s * facing).toFixed(4)} ${(kk * s).toFixed(4)})`}>
              <StickFigure
                pose={p}
                expression={expr}
                look={a.look}
                t={t}
                seed={seed}
                grounded
                turn={turn}
                light={light && side ? { side, color: light.color, strength: light.strength ?? 0.8 } : null}
                life={{ blink: blinkAmount(t, seed), look: saccade(t, seed) }}
              />
            </g>
          );
        },
      },
    ],
  };
};
