import React from "react";
import { shade, tint } from "../brand/color";
import { StickFigure, Joints } from "../character/StickFigure";
import { BUILDS, POSES, PoseName, Motion, addPose, lerpPose, motionLayer, solve } from "../character/rig";
import { ExpressionName } from "../character/expressions";
import { LOOKS, Look, LookName } from "../character/looks";
import { blinkAmount, breathing, saccade } from "../character/motion";
import { Basis, Ease, Item, V3, floorEllipse, project, track } from "./stage";

/**
 * A character on the 3D stage, rigged in 3D.
 *
 * The rig's pose (joint angles) gives each joint in the body's own plane; the skeleton is then built in
 * the world: limbs on their own side of a body with real width and depth (shoulders at the edges of the
 * torso, hips apart), turned to the actor's yaw, feet on the floor or hip on the seat. Seated, the arms
 * are solved by 3D IK so the hands rest on the knees. Every joint goes through the real camera and the
 * body is drawn part by part in depth order: torso as a box (front and side faces, so a turn shows), each
 * limb segment, hands, shoes, hood and head. Only the head is drawn by StickFigure (face, cap, hair).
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
  /** height of the hip joint when seated. Sitting actors' x/z is where the hip rests on the seat, so it must
   *  be over the seat, not in front of it. Default: the height that puts the feet flat on the floor (about
   *  86 for adults, a sofa cushion). */
  seatY?: number;
};

/** the seated pose on the 3D stage: a slight forward lean, thighs sloping gently down to the knee (a person
 *  sinks into a sofa at the hip), shins straight down to the floor */
const SIT3 = { ...POSES.sit, lean: 6, hB: 72, kB: -76, hF: 70, kF: -73 };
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

/* ---------------------------------------------------------------- small 3D vector kit */
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
const lerp3 = (a: V3, b: V3, k: number): V3 => add(a, mul(sub(b, a), k));

/** two-bone IK: elbow and hand for a shoulder reaching for a target, the elbow bending toward `pole` */
const ik2 = (S: V3, T: V3, a: number, b: number, pole: V3): { elbow: V3; hand: V3 } => {
  const to = sub(T, S);
  const d = Math.max(Math.abs(a - b) + 1, Math.min(a + b - 0.5, len(to)));
  const dir = norm(to);
  const x = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a * a - x * x));
  const pn = norm(sub(pole, mul(dir, dot(pole, dir))));
  return { elbow: add(add(S, mul(dir, x)), mul(pn, h)), hand: add(S, mul(dir, d)) };
};

/** body proportions in 3D: dressed figures have a real torso; Pip is a stick figure (limbs off a line) */
const bodyOf = (look: Look) =>
  look.outfit ? { sw: 27, hw: 14, topW: 31, botW: 26, depth: 13, splay: 5 } : { sw: 7, hw: 6, topW: 0, botW: 0, depth: 0, splay: 3 };

type Part = { z: number; node: React.ReactNode };
type S2 = { x: number; y: number; z: number };
const f1 = (n: number) => n.toFixed(1);
const poly = (pts: { x: number; y: number }[]) => pts.map((c, j) => `${j ? "L" : "M"} ${f1(c.x)} ${f1(c.y)}`).join(" ");

export const actorItem = (a: Actor3, t: number, light?: Light3): Item => {
  const x = num(a.keys, "x", t, 0);
  const z = num(a.keys, "z", t, 0);
  const yaw = num(a.keys, "yaw", t, 180);
  const seed = a.seed ?? 1;
  const look = LOOKS[a.look] as Look;
  const L = BUILDS[look.build ?? "adult"];
  const o = look.outfit;
  const body = bodyOf(look);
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
  const sitSk = solve(SIT3, false, L);
  const seatHip = a.seatY ?? Math.max(sitSk.footB.y, sitSk.footF.y);
  const hipY = (standHip + (seatHip - standHip) * sitK) * s;
  const ry = (yaw * Math.PI) / 180;
  const f: V3 = [Math.sin(ry), 0, Math.cos(ry)]; // forward
  const r: V3 = [Math.cos(ry), 0, -Math.sin(ry)]; // the body's right

  return {
    at: [x, hipY, z],
    bias: 40,
    draw: [
      floorEllipse(x + f[0] * 34 * sitK, z + f[2] * 34 * sitK, 50 * s, 32 * s, "#1A1410", 0.3),
      {
        kind: "custom",
        render: (B: Basis) => {
          // the rig's "front" limbs are the ones on the camera's side of the body
          const toCam: V3 = [B.cam.x - x, 0, B.cam.z - z];
          const near = dot(r, toCam) >= 0 ? 1 : -1;
          const W = (q: { x: number; y: number }, lat: number): V3 => [
            x + (f[0] * q.x + r[0] * lat * near) * s,
            hipY - q.y * s,
            z + (f[2] * q.x + r[2] * lat * near) * s,
          ];
          // seated knees part a little wider than the hips, feet tucked just inside the knees
          const kl = (q: { x: number; y: number }) => body.hw + Math.max(0, q.x) * (0.08 + 0.22 * sitK);
          const pts = {
            hip: W(sk.hip, 0),
            neck: W(sk.neck, 0),
            shoulder: W(sk.shoulder, 0),
            headC: W(sk.headC, 0),
            shF: W(sk.shoulder, body.sw),
            shB: W(sk.shoulder, -body.sw),
            hipF: W(sk.hip, body.hw),
            hipB: W(sk.hip, -body.hw),
            kneeF: W(sk.kneeF, kl(sk.kneeF)),
            kneeB: W(sk.kneeB, -kl(sk.kneeB)),
            footF: W(sk.footF, kl(sk.kneeF) * (1 - 0.15 * sitK)),
            footB: W(sk.footB, -kl(sk.kneeB) * (1 - 0.15 * sitK)),
            // arms as posed by the rig, hanging a little out from the body
            elF: W(sk.elbowF, body.sw + body.splay),
            haF: W(sk.handF, body.sw + body.splay * 1.6),
            elB: W(sk.elbowB, -body.sw - body.splay),
            haB: W(sk.handB, -body.sw - body.splay * 1.6),
          };
          // seated and idle: hands rest on the knees (3D IK, elbows out and back)
          if (sitK > 0 && motion === "idle") {
            const reach = (sh: V3, hp: V3, kn: V3, side: number) => {
              const target = add(lerp3(hp, kn, 0.78), [0, 9 * s, 0]);
              return ik2(sh, target, L.upperArm * s, L.foreArm * s, add(add(mul(r, side * near), mul(f, -0.6)), [0, -0.2, 0]));
            };
            const rf = reach(pts.shF, pts.hipF, pts.kneeF, 1);
            const rb = reach(pts.shB, pts.hipB, pts.kneeB, -1);
            pts.elF = lerp3(pts.elF, rf.elbow, sitK);
            pts.haF = lerp3(pts.haF, rf.hand, sitK);
            pts.elB = lerp3(pts.elB, rb.elbow, sitK);
            pts.haB = lerp3(pts.haB, rb.hand, sitK);
          }

          const pr = (q: V3): S2 | null => {
            const c = project(B, q);
            return c ? { x: c.s[0], y: c.s[1], z: c.z } : null;
          };
          const S = {} as Record<keyof typeof pts, S2>;
          for (const key of Object.keys(pts) as (keyof typeof pts)[]) {
            const q = pr(pts[key]);
            if (!q) return null;
            S[key] = q;
          }
          const kk = (B.f / S.hip.z) * s;

          // the lap "cheated" to the lens: a thigh pointing at the camera is foreshortened to a stub, so show at
          // least ~60% of its length (knee and foot slide down the screen together, which reads as feet set a
          // little further forward; the hand resting on that knee rides along)
          if (sitK > 0.5) {
            const w = Math.min(1, (sitK - 0.5) * 2);
            for (const [h, kn, ft, ha, el] of [["hipF", "kneeF", "footF", "haF", "elF"], ["hipB", "kneeB", "footB", "haB", "elB"]] as const) {
              const v = { x: S[kn].x - S[h].x, y: S[kn].y - S[h].y };
              const l = Math.hypot(v.x, v.y);
              const m = 0.6 * L.thigh * kk;
              if (l >= m) continue;
              let d = l > 1 ? { x: v.x / l, y: v.y / l + 0.6 } : { x: 0, y: 1 };
              const dl = Math.hypot(d.x, d.y);
              d = { x: d.x / dl, y: d.y / dl };
              const dx = (S[h].x + d.x * m - S[kn].x) * w;
              const dy = (S[h].y + d.y * m - S[kn].y) * w;
              const mv = (key: keyof typeof S, q: number) => (S[key] = { ...S[key], x: S[key].x + dx * q, y: S[key].y + dy * q });
              mv(kn, 1);
              mv(ft, 1);
              if (motion === "idle") {
                mv(ha, 0.78 * sitK);
                mv(el, 0.35 * sitK);
              }
            }
          }

          const parts: Part[] = [];
          // a limb is one piece (no seam at the elbow or knee), drawn as layers: [points, colour, width], each
          // with a thin darker outline that keeps limbs of one colour apart where they cross (arms over a lap)
          type Layer = [S2[], string, number];
          const limb = (layers: Layer[], key: string, z: number) =>
            parts.push({
              z,
              node: (
                <g key={key}>
                  {layers.map(([q, c, w], i) => (
                    <g key={i}>
                      <path d={poly(q)} stroke={shade(c, 0.28)} strokeWidth={(w + 3) * kk} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      <path d={poly(q)} stroke={c} strokeWidth={w * kk} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </g>
                  ))}
                </g>
              ),
            });
          const zOf = (...q: S2[]) => q.reduce((m, c) => m + c.z, 0) / q.length;
          const camDir = (q: V3): V3 => norm(sub([B.cam.x, B.cam.y, B.cam.z], q));
          const farSide = (q: V3) => dot(sub(q, pts.hip), camDir(pts.hip)) < -2;

          /* arms: skin, sleeve over it; hands */
          for (const [sh, el, ha, side] of [["shF", "elF", "haF", "F"], ["shB", "elB", "haB", "B"]] as const) {
            const back = farSide(pts[el]);
            const skin = back ? look.limbBack : look.limb;
            const chain = [S[sh], S[el], S[ha]];
            const top = o ? (back ? shade(o.topColor, 0.14) : tint(o.topColor, 0.08)) : skin;
            const layers: Layer[] = !o ? [[chain, skin, L.limbWidth]] : o.longSleeves ? [[chain, top, 18]] : [[chain, skin, L.limbWidth], [[S[sh], S[el]], top, 19]];
            limb(layers, `arm${side}`, zOf(...chain));
            parts.push({ z: S[ha].z - 3, node: <circle key={`h${side}`} cx={S[ha].x} cy={S[ha].y} r={9 * kk} fill={skin} stroke={shade(skin, 0.28)} strokeWidth={1.5 * kk} /> });
          }
          /* legs: trousers over skin; shoes point the way the feet point */
          for (const [hp2, kn, ft, side] of [["hipF", "kneeF", "footF", "F"], ["hipB", "kneeB", "footB", "B"]] as const) {
            const back = farSide(pts[kn]);
            const skin = back ? look.limbBack : look.limb;
            const pants = o && o.bottom !== "none" && o.bottom !== "skirt" ? (back ? shade(o.bottomColor, 0.16) : o.bottomColor) : null;
            const shorts = o?.bottom === "shorts";
            const chain = [S[hp2], S[kn], S[ft]];
            const layers: Layer[] = !pants ? [[chain, skin, L.limbWidth]] : shorts ? [[chain, skin, L.limbWidth], [[S[hp2], S[kn]], pants, 19]] : [[chain, pants, 19]];
            // standing, the legs sit just behind the hem of the top; seated, the lap comes forward on its own
            limb(layers, `leg${side}`, zOf(...chain) + 6 * (1 - sitK));
            if (o) {
              const toe = pr(add(pts[ft], mul(f, 16 * s)));
              const heel = S[ft];
              if (toe) {
                const vx = toe.x - pr(pts[ft])!.x;
                const vy = toe.y - pr(pts[ft])!.y;
                const vl = Math.hypot(vx, vy);
                const rx = Math.max(vl * 0.75, 9 * kk);
                const cx = heel.x + vx * 0.45;
                const cy = heel.y + vy * 0.45 + 2 * kk;
                const ang = vl > 0.5 ? (Math.atan2(vy, vx) * 180) / Math.PI : 0;
                parts.push({
                  z: Math.min(heel.z, toe.z) - 1,
                  node: <ellipse key={`s${side}`} cx={cx} cy={cy} rx={rx} ry={7.5 * kk} fill={back ? shade(o.shoes, 0.2) : o.shoes} transform={`rotate(${ang.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`} />,
                });
              }
            }
          }

          /* torso: a box with real width and depth, so turning the body shows its side */
          const upv = norm(sub(pts.shoulder, pts.hip));
          const fwd0 = norm(cross(r, upv));
          const fw = dot(fwd0, f) < 0 ? mul(fwd0, -1) : fwd0;
          if (o) {
            const ext = sitK > 0.5 ? 4 : 12;
            const topC = add(pts.neck, mul(upv, -4 * s));
            const botC = add(pts.hip, mul(upv, -ext * s));
            const corner = (c: V3, wdt: number, lat: number, dp: number): V3 => add(add(c, mul(r, lat * wdt * s)), mul(fw, dp * body.depth * s));
            const box = {
              tlf: corner(topC, body.topW, -1, 1),
              trf: corner(topC, body.topW, 1, 1),
              brf: corner(botC, body.botW, 1, 1),
              blf: corner(botC, body.botW, -1, 1),
              tlb: corner(topC, body.topW, -1, -1),
              trb: corner(topC, body.topW, 1, -1),
              brb: corner(botC, body.botW, 1, -1),
              blb: corner(botC, body.botW, -1, -1),
            };
            type BK = keyof typeof box;
            const faces: { q: BK[]; n: V3; color: string; front?: boolean }[] = [
              { q: ["tlf", "trf", "brf", "blf"], n: fw, color: o.topColor, front: true },
              { q: ["trb", "tlb", "blb", "brb"], n: mul(fw, -1), color: shade(o.topColor, 0.12) },
              { q: ["trf", "trb", "brb", "brf"], n: r, color: shade(o.topColor, 0.2) },
              { q: ["tlb", "tlf", "blf", "blb"], n: mul(r, -1), color: shade(o.topColor, 0.2) },
              { q: ["tlb", "trb", "trf", "tlf"], n: upv, color: shade(o.topColor, 0.06) },
            ];
            const center = lerp3(topC, botC, 0.5);
            const sp = {} as Record<BK, S2>;
            for (const key of Object.keys(box) as BK[]) {
              const q = pr(box[key]);
              if (!q) return null;
              sp[key] = q;
            }
            const nodes: React.ReactNode[] = [];
            for (const [i, fc] of faces.entries()) {
              if (dot(fc.n, camDir(center)) <= 0) continue;
              const d = poly(fc.q.map((c) => sp[c])) + " Z";
              nodes.push(<path key={`f${i}`} d={d} fill={fc.color} stroke={fc.color} strokeWidth={9 * kk} strokeLinejoin="round" />);
              if (fc.front && o.top === "hoodie") {
                // drawstrings and the front pocket, laid on the front face
                const at = (u2: number, v2: number) => pr(lerp3(lerp3(box.tlf, box.trf, u2), lerp3(box.blf, box.brf, u2), v2));
                const acc = o.accent ?? tint(o.topColor, 0.5);
                const st = [at(0.42, 0.06), at(0.42, 0.3), at(0.56, 0.06), at(0.55, 0.28)];
                const pk = [at(0.24, 0.62), at(0.76, 0.62), at(0.8, 0.86), at(0.2, 0.86)];
                if (st.every(Boolean)) nodes.push(<path key="str" d={`${poly([st[0]!, st[1]!])} ${poly([st[2]!, st[3]!])}`} stroke={acc} strokeWidth={2.6 * kk} strokeLinecap="round" />);
                if (pk.every(Boolean)) nodes.push(<path key="pk" d={poly(pk as S2[]) + " Z"} fill={shade(o.topColor, 0.16)} />);
              }
            }
            parts.push({ z: pr(center)!.z + 4, node: <g key="torso">{nodes}</g> });
            if (o.top === "hoodie") {
              // the hood bunched behind the neck
              const hd = pr(add(add(pts.neck, mul(fw, -15 * s)), mul(upv, 3 * s)));
              if (hd) parts.push({ z: hd.z + 2, node: <ellipse key="hood" cx={hd.x} cy={hd.y} rx={24 * kk} ry={13 * kk} fill={shade(o.topColor, 0.22)} /> });
            }
          } else {
            limb([[[S.hip, S.neck], look.limb, L.torsoWidth]], "torso", zOf(S.hip, S.neck) + 3);
          }
          if (look.scarf) {
            const a1 = pr(add(pts.neck, mul(r, -15 * s)));
            const b1 = pr(add(pts.neck, mul(r, 15 * s)));
            const t0 = pr(add(add(pts.neck, mul(r, -9 * s)), mul(fw, 6 * s)));
            const t1 = pr(add(add(add(pts.neck, mul(r, -16 * s)), mul(fw, 9 * s)), [0, -40 * s, 0]));
            if (a1 && b1 && t0 && t1) {
              parts.push({ z: t0.z - 1, node: <path key="sct" d={poly([t0, t1])} stroke={shade(look.scarf, 0.12)} strokeWidth={13 * kk} strokeLinecap="round" /> });
              parts.push({ z: S.neck.z - 2, node: <path key="scb" d={poly([a1, b1])} stroke={look.scarf} strokeWidth={17 * kk} strokeLinecap="round" /> });
            }
          }

          /* head: StickFigure draws it (face, cap, hair), turned by the angle between yaw and the lens */
          const viewYaw = Math.atan2(x - B.cam.x, z - B.cam.z);
          const rel = ry - viewYaw;
          const fx = Math.sin(rel);
          const fz = Math.cos(rel);
          const facing: 1 | -1 = fx >= 0 ? 1 : -1;
          const turn = fz < 0 ? Math.min(1, Math.atan2(-fz, Math.abs(fx)) / (Math.PI / 2)) : 0;
          const map: Record<keyof Joints, keyof typeof S> = {
            hip: "hip", neck: "neck", shoulder: "shoulder", headC: "headC", elbowB: "elB", handB: "haB", elbowF: "elF", handF: "haF",
            kneeB: "kneeB", footB: "footB", kneeF: "kneeF", footF: "footF", shoulderB: "shB", shoulderF: "shF", hipB: "hipB", hipF: "hipF",
          };
          const joints = {} as Joints;
          for (const key of Object.keys(map) as (keyof Joints)[]) {
            const q = S[map[key]];
            joints[key] = { x: (facing * (q.x - S.hip.x)) / kk, y: (q.y - S.hip.y) / kk };
          }
          const side = light ? (((light.x > S.hip.x ? 1 : -1) * facing) as 1 | -1) : null;
          parts.push({
            z: S.headC.z - 6,
            node: (
              <g key="head" transform={`translate(${f1(S.hip.x)} ${f1(S.hip.y)}) scale(${(kk * facing).toFixed(4)} ${kk.toFixed(4)})`}>
                <StickFigure
                  part="head"
                  pose={p}
                  expression={expr}
                  look={a.look}
                  t={t}
                  seed={seed}
                  grounded={false}
                  turn={turn}
                  joints={joints}
                  light={light && side ? { side, color: light.color, strength: light.strength ?? 0.8 } : null}
                  life={{ blink: blinkAmount(t, seed), look: saccade(t, seed) }}
                />
              </g>
            ),
          });
          parts.sort((p1, p2) => p2.z - p1.z);
          return <g>{parts.map((q) => q.node)}</g>;
        },
      },
    ],
  };
};
