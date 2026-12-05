import { Joints, StickFigure } from "../character/StickFigure";
import { BUILDS, POSES, PoseName, Motion, addPose, lerpPose, motionLayer, solve } from "../character/rig";
import { ExpressionName } from "../character/expressions";
import { LOOKS, Look, LookName } from "../character/looks";
import { blinkAmount, breathing, saccade } from "../character/motion";
import { Basis, Ease, Item, V3, floorEllipse, project, track } from "./stage";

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
export type Actor3 = {
  id: string;
  look: LookName;
  keys: Actor3Key[];
  seed?: number;
  scale?: number;
  /** height of the hip joint when seated (the seat's top, sunk a little into the cushion). Sitting actors'
   *  x/z is where the hip rests on the seat, so it must be over the seat, not in front of it. Default: knee
   *  height of the build (feet flat on the floor), so build seats at about 86 for adults (a sofa cushion). */
  seatY?: number;
};

/** the seated pose on the 3D stage: thighs slope gently down to the knee (a person sinks into a sofa at the
 *  hip), shins drop straight to the floor. Seen from the front the lap then shows as thighs coming toward the
 *  lens and down, instead of flat stubs at hip height. */
const SIT3 = { ...POSES.sit, hB: 72, kB: -76, hF: 70, kF: -73 };
const poseOf = (n: PoseName) => (n === "sit" ? SIT3 : POSES[n]);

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

/** half-widths of the body (shoulders, hips) when the figure is posed in 3D */
const SW = 19;
const HW = 12;

/**
 * The figure is posed in 3D: the rig's pose gives each joint in the body's own plane (forward, up), the
 * limbs get their side of the body, the whole skeleton is turned to the actor's yaw and stood in the
 * world: feet on the floor when standing, hip on the seat when sitting. Every joint then goes through the
 * real camera, so a seated lap, a knee coming toward the lens or a 3/4 view come out in true perspective.
 */
export const actorItem = (a: Actor3, t: number, light?: Light3): Item => {
  const x = num(a.keys, "x", t, 0);
  const z = num(a.keys, "z", t, 0);
  const yaw = num(a.keys, "yaw", t, 180);
  const seed = a.seed ?? 1;
  const look = LOOKS[a.look] as Look;
  const L = BUILDS[look.build ?? "adult"];
  const pose = step<PoseName>(a.keys, "pose", t, "stand");
  const motion = step<Motion>(a.keys, "motion", t, "idle").v;
  const expr = step<ExpressionName>(a.keys, "expr", t, "neutral").v;
  // pose changes blend over 0.5 s (stand -> sit is a sit-down, not a jump cut)
  const u = Math.max(0, Math.min(1, (t - pose.since) / 0.5));
  const k = u * u * (3 - 2 * u);
  let p = lerpPose(poseOf(pose.prev), poseOf(pose.v), k);
  p = addPose(p, motionLayer(motion, t, seed).d);
  p = addPose(p, breathing(t, seed, motion === "idle" ? 1 : 0.3));
  const sitK = pose.v === "sit" ? (pose.prev === "sit" ? 1 : k) : pose.prev === "sit" ? 1 - k : 0;
  const s = a.scale ?? 1;

  // body-plane skeleton, hip at the origin, y down
  const sk = solve(p, false, L);
  const standHip = Math.max(sk.footB.y, sk.footF.y);
  // seated hip height: by default the height that puts the sitting feet flat on the floor (a seat at knee height)
  const sitSk = solve(SIT3, false, L);
  const seatHip = a.seatY ?? Math.max(sitSk.footB.y, sitSk.footF.y);
  const hipY = (standHip + (seatHip - standHip) * sitK) * s;
  const ry = (yaw * Math.PI) / 180;
  const f = [Math.sin(ry), Math.cos(ry)]; // forward on the floor (x, z)
  const r = [Math.cos(ry), -Math.sin(ry)]; // the body's right

  return {
    at: [x, hipY, z],
    bias: 40,
    draw: [
      floorEllipse(x + f[0] * 30 * sitK, z + f[1] * 30 * sitK, 46 * s, 30 * s, "#1A1410", 0.3),
      {
        kind: "custom",
        render: (B: Basis) => {
          // the "front" limbs are the ones on the camera's side of the body, as in the 2D rig
          const toCam = [B.cam.x - x, B.cam.z - z];
          const near = r[0] * toCam[0] + r[1] * toCam[1] >= 0 ? 1 : -1;
          const W = (q: { x: number; y: number }, lat: number): V3 => [
            x + (f[0] * q.x + r[0] * lat * near) * s,
            hipY - q.y * s,
            z + (f[1] * q.x + r[1] * lat * near) * s,
          ];
          // a seated lap: knees a little wider than the shoulders and feet tucked a little inside them, so from
          // the front each leg shows its knee angle; much wider and the thighs read as sideways bars
          const kl = (q: { x: number; y: number }) => HW + Math.max(0, q.x) * (0.1 + 0.2 * sitK);
          const world: Record<keyof Joints, V3> = {
            hip: W(sk.hip, 0),
            neck: W(sk.neck, 0),
            shoulder: W(sk.shoulder, 0),
            headC: W(sk.headC, 0),
            shoulderF: W(sk.shoulder, SW),
            shoulderB: W(sk.shoulder, -SW),
            elbowF: W(sk.elbowF, SW),
            handF: W(sk.handF, SW),
            elbowB: W(sk.elbowB, -SW),
            handB: W(sk.handB, -SW),
            hipF: W(sk.hip, HW),
            hipB: W(sk.hip, -HW),
            kneeF: W(sk.kneeF, kl(sk.kneeF)),
            footF: W(sk.footF, kl(sk.kneeF) * (1 - 0.2 * sitK)),
            kneeB: W(sk.kneeB, -kl(sk.kneeB)),
            footB: W(sk.footB, -kl(sk.kneeB) * (1 - 0.2 * sitK)),
          };
          const hp = project(B, world.hip);
          if (!hp) return null;
          const kk = (B.f / hp.z) * s;
          // which way the figure faces on screen, and how far it is turned toward the lens
          const viewYaw = Math.atan2(x - B.cam.x, z - B.cam.z);
          const rel = ry - viewYaw;
          const fx = Math.sin(rel);
          const fz = Math.cos(rel);
          const facing: 1 | -1 = fx >= 0 ? 1 : -1;
          const turn = fz < 0 ? Math.min(1, Math.atan2(-fz, Math.abs(fx)) / (Math.PI / 2)) : 0;
          const joints = {} as Joints;
          for (const key of Object.keys(world) as (keyof Joints)[]) {
            const q = project(B, world[key]);
            if (!q) return null;
            joints[key] = { x: (facing * (q.s[0] - hp.s[0])) / kk, y: (q.s[1] - hp.s[1]) / kk };
          }
          // knees nearer the lens than the hip: the lap is in front of the body
          const kz = project(B, world.kneeF);
          const lap = sitK > 0.5 && !!kz && (kz.z + (project(B, world.kneeB)?.z ?? kz.z)) / 2 < hp.z - 25;
          if (lap) {
            // cheat the lap to the lens, as animators do: a thigh pointing at the camera is foreshortened to a
            // stub, so show at least ~60% of its length, sliding knee and foot down the screen together (lower
            // on screen = nearer on the floor, so the feet just read as set a little further forward)
            const w = Math.min(1, (sitK - 0.5) * 2);
            for (const [h, kn, ft] of [["hipF", "kneeF", "footF"], ["hipB", "kneeB", "footB"]] as const) {
              const v = { x: joints[kn].x - joints[h].x, y: joints[kn].y - joints[h].y };
              const len = Math.hypot(v.x, v.y);
              const m = 0.6 * L.thigh;
              if (len >= m) continue;
              let d = len > 1 ? { x: v.x / len, y: v.y / len + 0.6 } : { x: 0, y: 1 };
              const dl = Math.hypot(d.x, d.y);
              d = { x: d.x / dl, y: d.y / dl };
              const dx = (joints[h].x + d.x * m - joints[kn].x) * w;
              const dy = (joints[h].y + d.y * m - joints[kn].y) * w;
              joints[kn] = { x: joints[kn].x + dx, y: joints[kn].y + dy };
              joints[ft] = { x: joints[ft].x + dx, y: joints[ft].y + dy };
            }
          }
          const side = light ? (((light.x > hp.s[0] ? 1 : -1) * facing) as 1 | -1) : null;
          return (
            <g transform={`translate(${hp.s[0].toFixed(1)} ${hp.s[1].toFixed(1)}) scale(${(kk * facing).toFixed(4)} ${kk.toFixed(4)})`}>
              <StickFigure
                pose={p}
                expression={expr}
                look={a.look}
                t={t}
                seed={seed}
                grounded={false}
                turn={turn}
                joints={joints}
                lap={lap}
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
