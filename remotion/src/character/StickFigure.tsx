import React, { useId } from "react";
import { mix, shade, tint } from "../brand/color";
import { EXPRESSIONS, ExpressionName, EyeType, Face } from "./expressions";
import { ArticulatedHand, HandPose } from "./hands";
import { Hair, LOOKS, Look, LookName, Outfit } from "./looks";
import { BUILDS, Build, Pose, PROPORTIONS, overFace, solve } from "./rig";

export type ScarfMode = "hang" | "trail" | "up" | "flutter";

/** Progressive physical stakes accumulated across an episode (each 0..1). */
export type CharacterVisualState = {
  exhaustion?: number;
  frost?: number;
  ageLevel?: number;
};

/** Key light as seen in figure space: side -1 = light from the back, +1 = from the front. */
export type FigureLight = { side: -1 | 1; color: string; strength?: number };

export type StickFigureProps = {
  pose: Pose;
  expression: ExpressionName;
  look: LookName | Look;
  /** per-actor overrides (crowds) */
  outfit?: Outfit | null;
  hair?: Hair;
  /** seconds — drives blink + scarf flutter */
  t: number;
  seed?: number;
  grounded?: boolean;
  scarf?: ScarfMode;
  /** physics-driven scarf: figure-space angle per segment (engine/physics.ts clothAngles); overrides `scarf` */
  scarfAngles?: number[];
  /** body build (default: the look's, else adult) */
  build?: Build;
  /** physics in figure space: gravity 0 … 1 and the air velocity past the body (px/s) — clothes respond */
  physics?: { g: number; air: Pt };
  /** rim light on the lit edge of head, body, limbs and clothes */
  light?: FigureLight | null;
  /** force eyes closed (blink override) */
  blink?: boolean;
  /** IK-solved arm joints (figure space) that replace the posed ones; set by grips */
  arms?: { elbowF?: Pt; handF?: Pt; elbowB?: Pt; handB?: Pt };
  /** which hands are closed around something (drawn as a fist) */
  fists?: { F?: boolean; B?: boolean };
  /** optional articulated SVG hand poses aligned to forearm angle (falls back to legacy circle when omitted) */
  handPose?: { F?: HandPose; B?: HandPose };
  /** dialogue-synced mouth energy (0 = silent, 1 = peak syllable openness) */
  speaking?: number;
  /** progressive visual state modifiers (exhaustion, frost, ageLevel: 0..1) */
  visualState?: CharacterVisualState;
  /** face life from the motion brain: blink (0 open … 1 shut), gaze darts, expression cross-fade, head pop */
  life?: { blink?: number; look?: [number, number]; prevExpression?: ExpressionName; exprBlend?: number; pop?: number };
  /** body turn toward the camera: 0 = profile (the rig's native view), 1 = facing the camera, between = 3/4.
   *  The skeleton is treated as 3D (limbs get their own side: back limbs on one side of the body, front
   *  limbs on the other) and rotated about the vertical axis, so a seated figure faces out of the screen. */
  turn?: number;
  /** joints already posed in 3D and projected by a real camera (figure units, hip-relative). When given they
   *  replace the rig's own 2D solve; `turn` then only sets the face and garment widths. */
  joints?: Joints;
  /** draw only the head (face, hair, cap): the 3D stage draws the body itself (stage3d/actor3d) */
  part?: "all" | "head";
  /** head size against the adult head (a child's, stage3d `age`): scales the head about its own centre */
  headScale?: number;
  /** 0 = the face is toward the camera … 1 = the camera sees the back of the head (the face fades out) */
  away?: number;
  /** draw the back arm and leg in the same colour as the front ones. The darker back limbs give depth side-on;
   *  facing the camera square they make one arm look greyed out (the user, EP03 thumbnail). Off by default. */
  evenLimbs?: boolean;
};

export type Joints = Record<"hip" | "neck" | "shoulder" | "headC" | "elbowB" | "handB" | "elbowF" | "handF" | "kneeB" | "footB" | "kneeF" | "footF" | "shoulderB" | "shoulderF" | "hipB" | "hipF", { x: number; y: number }>;

const L = PROPORTIONS;
type Pt = { x: number; y: number };

const SCARF_BASE: Record<ScarfMode, { angle: number; amp: number; freq: number }> = {
  hang: { angle: -40, amp: 7, freq: 0.5 },
  trail: { angle: -96, amp: 16, freq: 2.2 },
  up: { angle: -165, amp: 22, freq: 0.7 },
  flutter: { angle: -70, amp: 26, freq: 1.4 },
};

const f2 = (n: number) => n.toFixed(2);
const P = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"} ${f2(p.x)} ${f2(p.y)}`).join(" ");
const lerpPt = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/**
 * Limbs bend in a soft curve instead of a hard corner: a quadratic Bézier whose control point is
 * chosen so the curve passes exactly through the joint (B(0.5) = joint), sampled as a polyline.
 */
const limbPts = (a: Pt, b: Pt, c: Pt, n = 12): Pt[] => {
  const ctrl = { x: 2 * b.x - (a.x + c.x) / 2, y: 2 * b.y - (a.y + c.y) / 2 };
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push({ x: u * u * a.x + 2 * u * t * ctrl.x + t * t * c.x, y: u * u * a.y + 2 * u * t * ctrl.y + t * t * c.y });
  }
  return out;
};
/** the first `len` pixels of a polyline */
const cutPts = (pts: Pt[], len: number): Pt[] => {
  const out: Pt[] = [pts[0]];
  let left = len;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (d >= left) {
      out.push(lerpPt(pts[i - 1], pts[i], left / (d || 1)));
      return out;
    }
    left -= d;
    out.push(pts[i]);
  }
  return out;
};
const ptsLen = (pts: Pt[]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);
const limb = (a: Pt, b: Pt, c: Pt, sharp = 0) => (sharp > 0.5 ? P([a, b, c]) : P(limbPts(a, b, c)));

/** A stroked path with an optional rim-light crescent on the lit side. */
const Stroke: React.FC<{ d: string; color: string; width: number; rim?: { dx: number; dy: number; color: string; op: number } | null }> = ({ d, color, width, rim }) => (
  <>
    {rim ? <path d={d} transform={`translate(${rim.dx} ${rim.dy})`} stroke={rim.color} strokeOpacity={rim.op} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
    <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </>
);

const LONG_TOPS = new Set(["dress", "coat", "labcoat"]);
const TOP_EXT: Record<string, number> = { tee: 8, hoodie: 14, jacket: 14, sweater: 10, suit: 16, labcoat: 74, dress: 82, coat: 66, vest: 10, overalls: 18 };

export const StickFigure: React.FC<StickFigureProps> = ({
  pose,
  expression,
  look: lookIn,
  outfit: outfitIn,
  hair: hairIn,
  t,
  seed = 1,
  grounded = true,
  scarf = "hang",
  scarfAngles,
  build,
  physics,
  light = null,
  blink,
  arms,
  fists,
  handPose,
  speaking = 0,
  visualState,
  headScale = 1,
  life,
  turn = 0,
  joints,
  part = "all",
  away,
  evenLimbs = false,
}) => {
  const uid = useId().replace(/:/g, "");
  const look: Look = typeof lookIn === "string" ? LOOKS[lookIn] : lookIn;
  const outfit = outfitIn === undefined ? look.outfit : outfitIn;
  const hair = hairIn ?? look.hair;
  const face: Face = EXPRESSIONS[expression] ?? EXPRESSIONS.neutral;
  const sk0 = { ...solve(pose, grounded, BUILDS[build ?? look.build ?? "adult"]), ...(arms ?? {}) };
  // body turn: x in figure space is the forward axis. Rotating the body toward the camera folds the
  // forward axis into depth (a thigh pointing forward shortens to a stub, as seen from the front) and opens
  // the sides out: back limbs swing to one side of the torso, front limbs to the other. Points nearer the
  // camera sit a little lower (the camera looks slightly down), so forward thighs still read as a lap.
  const th = (Math.max(0, Math.min(1, turn)) * Math.PI) / 2;
  const cs = Math.cos(th);
  const sn = Math.sin(th);
  const SW = 19;
  const HW = 12;
  const tp = (q: Pt, z: number): Pt => ({ x: q.x * cs - z * sn, y: q.y + q.x * sn * 0.2 });
  // a knee out in front opens a little to the side, so a seated lap reads as a V, not one stick
  const kz = (q: Pt) => HW + Math.max(0, q.x - sk0.hip.x) * 0.22;
  const skT = {
    ...sk0,
    hip: tp(sk0.hip, 0),
    neck: tp(sk0.neck, 0),
    shoulder: tp(sk0.shoulder, 0),
    headC: tp(sk0.headC, 0),
    elbowB: tp(sk0.elbowB, -SW),
    handB: tp(sk0.handB, -SW),
    elbowF: tp(sk0.elbowF, SW),
    handF: tp(sk0.handF, SW),
    kneeB: tp(sk0.kneeB, -kz(sk0.kneeB)),
    footB: tp(sk0.footB, -kz(sk0.kneeB)),
    kneeF: tp(sk0.kneeF, kz(sk0.kneeF)),
    footF: tp(sk0.footF, kz(sk0.kneeF)),
    shoulderB: tp(sk0.shoulder, -SW),
    shoulderF: tp(sk0.shoulder, SW),
    hipB: tp(sk0.hip, -HW),
    hipF: tp(sk0.hip, HW),
  };
  // keep the feet on the ground line after the turn
  if (grounded && sn > 0) {
    const dy = Math.max(skT.footB.y, skT.footF.y) - Math.max(sk0.footB.y, sk0.footF.y);
    (Object.keys(skT) as (keyof typeof skT)[]).forEach((k) => {
      const v = skT[k];
      if (typeof v !== "number") (skT as Record<string, unknown>)[k] = { x: v.x, y: v.y - dy };
    });
  }
  const sk = joints
    ? { ...skT, ...joints, headAngle: (Math.atan2(joints.headC.x - joints.neck.x, joints.neck.y - joints.headC.y) * 180) / Math.PI }
    : skT;

  const rim = light ? { dx: light.side * 3.4, dy: -1.6, color: light.color, op: light.strength ?? 0.9 } : null;
  const rimBack = rim ? { ...rim, op: rim.op * (evenLimbs ? 1 : 0.45) } : null;
  const limbBack = evenLimbs ? look.limb : look.limbBack;

  // body axes
  const ux = sk.neck.x - sk.hip.x;
  const uy = sk.neck.y - sk.hip.y;
  const ul = Math.hypot(ux, uy) || 1;
  const u = { x: ux / ul, y: uy / ul }; // hip -> neck
  const p = { x: -u.y, y: u.x }; // forward (perpendicular)

  // deterministic blink every ~3.4s, 3 frames long
  const blinkPeriod = 3.4 + (seed % 5) * 0.37;
  const isBlink = blink ?? ((t + seed * 0.9) % blinkPeriod < 0.1);

  /* ------------------------------------------------------------ scarf */
  let scarfTail = "";
  let scarfBand = "";
  if (look.scarf) {
    const n = sk.neck;
    const a = { x: n.x - p.x * 17 * cs + 17 * sn + u.x * -6, y: n.y - p.y * 17 * cs + u.y * -6 };
    const b = { x: n.x + p.x * 15 * cs - 15 * sn + u.x * -2, y: n.y + p.y * 15 * cs + u.y * -2 };
    scarfBand = `M ${f2(a.x)} ${f2(a.y)} L ${f2(b.x)} ${f2(b.y)}`;
    const cfg = SCARF_BASE[scarf];
    let q = { x: a.x + p.x * 4, y: a.y + p.y * 4 };
    const pts = [q];
    const segs = scarfAngles ? scarfAngles.length : scarf === "hang" ? 4 : 6;
    const segLen = scarfAngles ? 14 : scarf === "hang" ? 12 : 15;
    for (let i = 0; i < segs; i++) {
      const wav = Math.sin(t * Math.PI * 2 * cfg.freq - i * 0.75 + seed) * cfg.amp * (0.35 + i / segs);
      const ang = ((scarfAngles ? scarfAngles[i] : cfg.angle + wav) * Math.PI) / 180;
      q = { x: q.x + Math.sin(ang) * segLen, y: q.y + Math.cos(ang) * segLen };
      pts.push(q);
    }
    const left: string[] = [];
    const right: string[] = [];
    pts.forEach((c, i) => {
      const nb = pts[Math.min(i + 1, pts.length - 1)];
      const pv = pts[Math.max(i - 1, 0)];
      const dx = nb.x - pv.x;
      const dy = nb.y - pv.y;
      const len = Math.hypot(dx, dy) || 1;
      const w = 11 - (i / (pts.length - 1)) * 3;
      left.push(`${f2(c.x + (-dy / len) * w)} ${f2(c.y + (dx / len) * w)}`);
      right.unshift(`${f2(c.x - (-dy / len) * w)} ${f2(c.y - (dx / len) * w)}`);
    });
    const end = pts[pts.length - 1];
    const prev = pts[pts.length - 2];
    const notch = lerpPt(end, prev, 0.45);
    scarfTail = `M ${left.join(" L ")} L ${f2(notch.x)} ${f2(notch.y)} L ${right.join(" L ")} Z`;
  }

  /* ------------------------------------------------------------ clothes */
  const o = outfit;
  const sleeveW = 19;
  const legW = 19;
  const sleevePath = (sh: Pt, el: Pt, ha: Pt) => {
    const pts = limbPts(sh, el, ha);
    return P(cutPts(pts, o?.longSleeves ? ptsLen(pts) - 9 : Math.hypot(el.x - sh.x, el.y - sh.y) * 0.55));
  };
  const pantsPath = (hip: Pt, kn: Pt, ft: Pt) => {
    if (!o || o.bottom === "none" || o.bottom === "skirt") return null;
    const pts = sn > 0.5 ? [hip, kn, ft] : limbPts(hip, kn, ft);
    return P(cutPts(pts, o.bottom === "shorts" ? Math.hypot(kn.x - hip.x, kn.y - hip.y) * 0.8 : ptsLen(pts) - 9));
  };
  const shoe = (kn: Pt, ft: Pt, color: string, key: string) => {
    const dx = ft.x - kn.x;
    const dy = ft.y - kn.y;
    const dl = Math.hypot(dx, dy) || 1;
    const fw = { x: dy / dl, y: -dx / dl };
    const c = { x: ft.x + fw.x * 6, y: ft.y + fw.y * 6 };
    return <ellipse key={key} cx={c.x} cy={c.y} rx={12} ry={7.5} fill={color} transform={`rotate(${(Math.atan2(fw.y, fw.x) * 180) / Math.PI} ${c.x} ${c.y})`} />;
  };

  const torsoGarment = (() => {
    if (!o) return null;
    // physics: long hems billow up and out when weightless and swing with the air flowing past
    const long = LONG_TOPS.has(o.top) || o.top === "labcoat";
    const float = long && physics ? 1 - Math.max(0, Math.min(1, physics.g)) : 0;
    const ext = (TOP_EXT[o.top] ?? 10) * (1 - 0.28 * float);
    const flare = (o.top === "dress" ? 30 : o.top === "coat" || o.top === "labcoat" ? 14 : 0) + float * (20 + Math.sin(t * 1.3 + seed) * 6);
    const top = { x: sk.neck.x - u.x * 2, y: sk.neck.y - u.y * 2 };
    const bot = { x: sk.hip.x - u.x * ext, y: sk.hip.y - u.y * ext };
    const hw = 21 * (1 + 0.45 * sn);
    const bw = (17 + flare) * (1 + 0.45 * sn);
    const tl = { x: top.x - p.x * hw, y: top.y - p.y * hw };
    const tr = { x: top.x + p.x * hw, y: top.y + p.y * hw };
    const sway = long && physics ? { x: Math.max(-22, Math.min(22, physics.air.x * 0.03)), y: Math.max(-14, Math.min(14, physics.air.y * 0.02)) } : { x: 0, y: 0 };
    const br = { x: bot.x + p.x * bw + sway.x, y: bot.y + p.y * bw + sway.y };
    const bl = { x: bot.x - p.x * bw + sway.x, y: bot.y - p.y * bw + sway.y };
    const body = P([tl, tr, br, bl]) + " Z";
    const shadeSide = light ? -light.side : -1;
    const sh = shadeSide > 0 ? P([top, tr, br, bot]) + " Z" : P([top, tl, bl, bot]) + " Z";
    const at = (k: number, s = 0): Pt => ({ x: top.x + (bot.x - top.x) * k + p.x * s, y: top.y + (bot.y - top.y) * k + p.y * s });
    const acc = o.accent ?? tint(o.topColor, 0.5);
    const details: React.ReactNode[] = [];
    switch (o.top) {
      case "hoodie":
        details.push(<path key="str" d={`${P([at(0.05, 4), at(0.3, 5)])} ${P([at(0.05, 10), at(0.28, 11)])}`} stroke={acc} strokeWidth={2.5} strokeLinecap="round" />);
        details.push(<path key="pk" d={P([at(0.62, -6), at(0.62, 14), at(0.82, 16), at(0.82, -8)]) + " Z"} fill={shade(o.topColor, 0.18)} />);
        break;
      case "jacket":
      case "vest":
        details.push(<path key="zip" d={P([at(0.02, 6), at(1, 6)])} stroke={acc} strokeWidth={3} strokeOpacity={0.8} />);
        details.push(<path key="col" d={P([at(0, -12), at(0.14, 2), at(0, 10)])} stroke={shade(o.topColor, 0.25)} strokeWidth={5} fill="none" strokeLinejoin="round" />);
        break;
      case "suit":
        details.push(<path key="shirt" d={P([at(0, -6), at(0.32, 4), at(0, 14)]) + " Z"} fill="#F1EADC" />);
        details.push(<path key="tie" d={P([at(0.02, 3), at(0.02, 7), at(0.42, 7), at(0.48, 4.5), at(0.42, 2)]) + " Z"} fill={acc} />);
        break;
      case "labcoat":
        details.push(<path key="lap" d={`${P([at(0, -10), at(0.3, 4)])} ${P([at(0, 14), at(0.3, 4)])}`} stroke={shade(o.topColor, 0.18)} strokeWidth={3.5} strokeLinecap="round" />);
        details.push(<path key="slit" d={P([at(0.3, 4), at(1, 4)])} stroke={shade(o.topColor, 0.22)} strokeWidth={2.5} />);
        details.push(<rect key="pen" x={at(0.32, 10).x - 1.5} y={at(0.32, 10).y - 8} width={3} height={10} fill={acc} transform={`rotate(0)`} />);
        break;
      case "sweater":
        details.push(<path key="band" d={P([at(0.38, -16), at(0.38, 16), at(0.5, 16), at(0.5, -16)]) + " Z"} fill={acc} fillOpacity={0.55} />);
        break;
      case "dress":
        details.push(<path key="belt" d={P([at(0.42, -15), at(0.42, 15), at(0.48, 16), at(0.48, -16)]) + " Z"} fill={acc} />);
        break;
      case "coat":
        details.push(<circle key="b1" cx={at(0.3, 6).x} cy={at(0.3, 6).y} r={2.6} fill={acc} />);
        details.push(<circle key="b2" cx={at(0.5, 6).x} cy={at(0.5, 6).y} r={2.6} fill={acc} />);
        break;
      case "overalls":
        details.push(<path key="strap" d={`${P([at(0, -8), at(0.4, -6)])} ${P([at(0, 9), at(0.4, 8)])}`} stroke={shade(o.topColor, 0.2)} strokeWidth={3.5} />);
        details.push(<rect key="patch" x={at(0.3, 2).x - 6} y={at(0.3, 2).y - 5} width={12} height={10} rx={2} fill={acc} />);
        break;
      default:
        details.push(<path key="neck" d={`M ${f2(at(0, -7).x)} ${f2(at(0, -7).y)} Q ${f2(at(0.08, 3).x)} ${f2(at(0.08, 3).y)} ${f2(at(0, 12).x)} ${f2(at(0, 12).y)}`} stroke={shade(o.topColor, 0.25)} strokeWidth={3} fill="none" />);
    }
    const skirt =
      o.bottom === "skirt" ? (
        <path
          d={P([
            { x: sk.hip.x - p.x * 15 + u.x * 6, y: sk.hip.y - p.y * 15 + u.y * 6 },
            { x: sk.hip.x + p.x * 15 + u.x * 6, y: sk.hip.y + p.y * 15 + u.y * 6 },
            { x: sk.hip.x + p.x * 27 - u.x * 44, y: sk.hip.y + p.y * 27 - u.y * 44 },
            { x: sk.hip.x - p.x * 27 - u.x * 44, y: sk.hip.y - p.y * 27 - u.y * 44 },
          ]) + " Z"}
          fill={o.bottomColor}
          stroke={o.bottomColor}
          strokeWidth={8}
          strokeLinejoin="round"
        />
      ) : null;
    const hood =
      o.top === "hoodie" ? <ellipse cx={sk.neck.x - p.x * 12 * cs + u.x * 2} cy={sk.neck.y - p.y * 12 * cs + u.y * 2} rx={19 + 8 * sn} ry={13} fill={shade(o.topColor, 0.2)} /> : null;
    return {
      hood,
      node: (
        <g>
          {skirt}
          {rim ? <path d={body} transform={`translate(${rim.dx} ${rim.dy})`} fill={rim.color} fillOpacity={rim.op} stroke={rim.color} strokeOpacity={rim.op} strokeWidth={10} strokeLinejoin="round" /> : null}
          <path d={body} fill={o.topColor} stroke={o.topColor} strokeWidth={10} strokeLinejoin="round" />
          <path d={sh} fill="#12112A" fillOpacity={0.16} />
          {details}
        </g>
      ),
    };
  })();

  const longTop = o ? LONG_TOPS.has(o.top) : false;
  const sleeveCol = o ? tint(o.topColor, 0.12) : look.limb;

  const backLeg = (
    <g>
      <Stroke d={limb(sk.hipB, sk.kneeB, sk.footB, sn)} color={limbBack} width={L.limbWidth} rim={rimBack} />
      {o && pantsPath(sk.hipB, sk.kneeB, sk.footB) ? <Stroke d={pantsPath(sk.hipB, sk.kneeB, sk.footB)!} color={shade(o.bottomColor, evenLimbs ? 0 : 0.2)} width={legW} rim={rimBack} /> : null}
      {o ? shoe(sk.kneeB, sk.footB, shade(o.shoes, evenLimbs ? 0 : 0.2), "sb") : null}
    </g>
  );
  const frontLeg = (
    <g>
      <Stroke d={limb(sk.hipF, sk.kneeF, sk.footF, sn)} color={look.limb} width={L.limbWidth} rim={rim} />
      {o && pantsPath(sk.hipF, sk.kneeF, sk.footF) ? <Stroke d={pantsPath(sk.hipF, sk.kneeF, sk.footF)!} color={o.bottomColor} width={legW} rim={rim} /> : null}
      {o ? shoe(sk.kneeF, sk.footF, o.shoes, "sf") : null}
    </g>
  );
  const backArm = (
    <g>
      <Stroke d={limb(sk.shoulderB, sk.elbowB, sk.handB)} color={limbBack} width={L.limbWidth} rim={rimBack} />
      {o ? <Stroke d={sleevePath(sk.shoulderB, sk.elbowB, sk.handB)} color={shade(o.topColor, evenLimbs ? 0 : 0.25)} width={sleeveW} rim={rimBack} /> : null}
      {handPose?.B ? (
        <ArticulatedHand elbow={sk.elbowB} hand={sk.handB} pose={handPose.B} color={limbBack} rim={rimBack} />
      ) : (
        <circle cx={sk.handB.x} cy={sk.handB.y} r={fists?.B ? 10.5 : 8.5} fill={limbBack} />
      )}
    </g>
  );
  const frontArm = (
    <g>
      <Stroke d={limb(sk.shoulderF, sk.elbowF, sk.handF)} color={look.limb} width={L.limbWidth} rim={rim} />
      {o ? <path d={sleevePath(sk.shoulderF, sk.elbowF, sk.handF)} stroke="#12112A" strokeOpacity={0.28} strokeWidth={sleeveW + 5} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {o ? <Stroke d={sleevePath(sk.shoulderF, sk.elbowF, sk.handF)} color={sleeveCol} width={sleeveW} rim={rim} /> : null}
      {handPose?.F ? (
        <ArticulatedHand elbow={sk.elbowF} hand={sk.handF} pose={handPose.F} color={look.limb} rim={rim} />
      ) : (
        <>
          {rim ? <circle cx={sk.handF.x + rim.dx} cy={sk.handF.y + rim.dy} r={8.5} fill={rim.color} fillOpacity={rim.op} /> : null}
          <circle cx={sk.handF.x} cy={sk.handF.y} r={fists?.F ? 10.5 : 8.5} fill={look.limb} />
        </>
      )}
    </g>
  );
  const torso = o ? torsoGarment?.node : <Stroke d={`M ${f2(sk.hip.x)} ${f2(sk.hip.y)} L ${f2(sk.neck.x)} ${f2(sk.neck.y)}`} color={look.limb} width={L.torsoWidth} rim={rim} />;

  /* ------------------------------------------------------------ face */
  // the face sits toward the way the figure faces; turned to the camera it is centred
  const fx = 9 * cs;
  const eyeY = -4;
  const eyes: [number, number][] = [
    [fx - 14, eyeY],
    [fx + 13, eyeY],
  ];
  const bl = life?.blink ?? (isBlink ? 1 : 0);
  const eyeType: EyeType = face.eyes === "closed" ? "closed" : bl > 0.7 ? "closed" : bl > 0.25 && face.eyes !== "happy" ? "half" : face.eyes;
  const dart = life?.look ?? [0, 0];
  const [lx, ly] = [face.look[0] + dart[0], face.look[1] + dart[1]];
  const shine = "#FFF4E0";

  const exhaustion = Math.max(0, Math.min(1, visualState?.exhaustion ?? 0));
  const frost = Math.max(0, Math.min(1, visualState?.frost ?? 0));
  const ageLevel = Math.max(0, Math.min(1, visualState?.ageLevel ?? 0));

  const renderEye = ([ex, ey]: [number, number], i: number) => {
    switch (eyeType) {
      case "big":
        return (
          <g key={i}>
            <circle cx={ex} cy={ey} r={12} fill="#FFF4E0" />
            <circle cx={ex + lx * 0.8} cy={ey + ly * 0.8} r={5.5} fill={look.face} />
            <circle cx={ex + lx * 0.8 + 2} cy={ey + ly * 0.8 - 2.2} r={1.8} fill={shine} />
          </g>
        );
      case "panic":
        return (
          <g key={i}>
            <circle cx={ex} cy={ey} r={13} fill="#FFF4E0" stroke={look.face} strokeWidth={1.8} />
            <circle cx={ex + lx * 0.6} cy={ey + ly * 0.6} r={3.1} fill={look.face} />
            <circle cx={ex + lx * 0.6 + 1.1} cy={ey + ly * 0.6 - 1.2} r={1} fill={shine} />
          </g>
        );
      case "tired":
        return (
          <g key={i}>
            <circle cx={ex + lx * 0.7} cy={ey + 3 + ly * 0.5} r={5} fill={look.face} />
            {/* heavy drooping eyelid hood */}
            <path d={`M ${ex - 9.5} ${ey - 2} Q ${ex} ${ey + 3.5} ${ex + 9.5} ${ey - 1}`} fill={look.head} stroke={look.face} strokeWidth={3.8} strokeLinecap="round" />
          </g>
        );
      case "closed":
        return <path key={i} d={`M ${ex - 7} ${ey} Q ${ex} ${ey + 5} ${ex + 7} ${ey}`} stroke={look.face} strokeWidth={4} fill="none" strokeLinecap="round" />;
      case "happy":
        return <path key={i} d={`M ${ex - 7} ${ey + 3} Q ${ex} ${ey - 7} ${ex + 7} ${ey + 3}`} stroke={look.face} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      case "half":
        return (
          <g key={i}>
            <circle cx={ex + lx} cy={ey + 1 + ly} r={5.5} fill={look.face} />
            <path d={`M ${ex - 8} ${ey - 2} L ${ex + 8} ${ey - 2}`} stroke={look.face} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      default:
        return (
          <g key={i}>
            <circle cx={ex + lx} cy={ey + ly} r={6.2} fill={look.face} />
            <circle cx={ex + lx + 2} cy={ey + ly - 2.2} r={1.9} fill={shine} />
          </g>
        );
    }
  };

  const prevFace: Face | null = life?.prevExpression ? EXPRESSIONS[life.prevExpression] ?? null : null;
  const browK = life?.exprBlend ?? 1;
  const brows: [number, number] | null =
    face.brows && prevFace?.brows && browK < 1
      ? [prevFace.brows[0] + (face.brows[0] - prevFace.brows[0]) * browK, prevFace.brows[1] + (face.brows[1] - prevFace.brows[1]) * browK]
      : face.brows;
  const renderBrow = ([ex, ey]: [number, number], i: number) => {
    if (!brows) return null;
    const [tilt, lift] = brows;
    const by = ey - 19 + lift - (eyeType === "big" ? 5 : 0);
    const rot = i === 0 ? tilt : -tilt;
    return <line key={`b${i}`} x1={ex - 8} y1={by} x2={ex + 8} y2={by} stroke={look.face} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${rot} ${ex} ${by})`} />;
  };

  const mx = fx;
  const my = 19;
  const tongue = "#E9798A";
  const sp = Math.max(0, Math.min(1, speaking));
  const mouth = (() => {
    const s = { stroke: look.face, strokeWidth: 4.5, fill: "none", strokeLinecap: "round" as const };
    if (sp > 0.08 && face.mouth !== "none") {
      const rx = face.mouth === "o" ? 5 + sp * 2.5 : 7.5 + sp * 2.8;
      const ry = 2.2 + sp * 6.8;
      return (
        <g>
          <ellipse cx={mx} cy={my + 2.5} rx={rx} ry={ry} fill={look.face} />
          {sp > 0.45 ? <ellipse cx={mx} cy={my + 2.5 + ry * 0.48} rx={rx * 0.55} ry={ry * 0.32} fill={tongue} /> : null}
        </g>
      );
    }
    switch (face.mouth) {
      case "smile":
        return <path d={`M ${mx - 8} ${my - 1} Q ${mx} ${my + 7} ${mx + 8} ${my - 1}`} {...s} />;
      case "grin":
        return (
          <g>
            <path d={`M ${mx - 12} ${my - 3} Q ${mx} ${my + 17} ${mx + 12} ${my - 3} Z`} fill={look.face} />
            <ellipse cx={mx + 1} cy={my + 6} rx={5} ry={2.6} fill={tongue} />
          </g>
        );
      case "open":
        return (
          <g>
            <ellipse cx={mx} cy={my + 3} rx={8} ry={11} fill={look.face} />
            <ellipse cx={mx} cy={my + 9} rx={5} ry={3.2} fill={tongue} />
          </g>
        );
      case "o":
        return <ellipse cx={mx} cy={my + 2} rx={5} ry={6.5} fill={look.face} />;
      case "flat":
        return <path d={`M ${mx - 8} ${my + 1} L ${mx + 8} ${my + 1}`} {...s} />;
      case "frown":
        return <path d={`M ${mx - 9} ${my + 5} Q ${mx} ${my - 3} ${mx + 9} ${my + 5}`} {...s} />;
      case "wobble":
        return <path d={`M ${mx - 10} ${my + 2} q 3.3 -4 6.6 0 q 3.3 4 6.6 0 q 3.3 -4 6.6 0`} {...s} />;
      case "smirk":
        return <path d={`M ${mx - 8} ${my + 2} Q ${mx + 2} ${my + 6} ${mx + 10} ${my - 3}`} {...s} />;
      default:
        return null;
    }
  })();

  /* ------------------------------------------------------------ hair + accessories (head space) */
  const R = L.headR;
  const hc = ageLevel > 0.05 ? mix(look.hairColor, "#DDDAD3", Math.min(0.88, ageLevel * 0.9)) : look.hairColor;
  // Hair is drawn for the view: side-on (turn 0) the hair sits on the back of the head; turned to the camera
  // (turn 1) it frames the face symmetrically; seen from behind (away 1) it covers the whole back of the head.
  // (Side-on shapes alone made a turned or retreating head read as one flap of hair stuck to a bald head.)
  const frontness = sn; // 0 side-on .. 1 facing the camera
  const curtain = (k: number) => {
    switch (hair) {
      case "long":
        return <path transform={`scale(${k} 1)`} d={`M ${-R + 2} -6 Q ${-R - 6} 40 ${-R + 10} 62 L ${-10} 56 Q -20 20 -10 -10 Z`} fill={hc} />;
      case "bob":
        return <path transform={`scale(${k} 1)`} d={`M ${-R - 2} -8 Q ${-R - 6} 30 ${-R + 8} 40 L -14 38 Q -24 10 -18 -12 Z`} fill={hc} />;
      default:
        return null;
    }
  };
  const hairBack = (() => {
    switch (hair) {
      case "long":
      case "bob":
        // side-on: one curtain behind the head; toward the camera a second, mirrored one fades in on the other side
        return (
          <g>
            {curtain(1)}
            {frontness > 0.3 ? <g opacity={Math.min(1, (frontness - 0.3) / 0.35)}>{curtain(-1)}</g> : null}
          </g>
        );
      case "bun":
        return <circle cx={-28 * (1 - frontness)} cy={-48 - 6 * frontness} r={17} fill={hc} />;
      default:
        return null;
    }
  })();
  // the back of the head: hair over the whole skull (how far down depends on the style), drawn over the face as it fades
  const hairFromBehind = (() => {
    // the skull cap: the head circle (radius R + 2, centred) from the top down to y = down, the lower edge dipping at the nape
    const skull = (down: number) => {
      const xe = Math.sqrt(Math.max(0, (R + 2) ** 2 - down * down));
      return <path d={`M ${-xe} ${down} A ${R + 2} ${R + 2} 0 1 1 ${xe} ${down} Q 0 ${down + 12} ${-xe} ${down} Z`} fill={hc} />;
    };
    switch (hair) {
      case "long":
        return <g>{skull(18)}<path d={`M ${-R - 2} 0 Q ${-R - 4} 44 ${-R + 8} 64 Q 0 72 ${R - 8} 64 Q ${R + 4} 44 ${R + 2} 0 Z`} fill={hc} /></g>;
      case "bob":
        return <g>{skull(14)}<path d={`M ${-R - 2} 0 Q ${-R - 5} 30 ${-R + 6} 42 Q 0 48 ${R - 6} 42 Q ${R + 5} 30 ${R + 2} 0 Z`} fill={hc} /></g>;
      case "bun":
        return <g>{skull(22)}<circle cx={0} cy={-R - 4} r={17} fill={hc} /></g>;
      case "short":
      case "spiky":
        return skull(26);
      case "curly":
        return <g fill={hc}>{skull(22)}{[-40, -20, 0, 20, 40].map((x, i) => <circle key={i} cx={x} cy={-26 - Math.cos((x / R) * 1.3) * 16} r={14} />)}</g>;
      default:
        return null;
    }
  })();
  const hairFront = (() => {
    const sideDome = `M ${-R - 2} -2 A ${R + 2} ${R + 2} 0 0 1 ${R + 2} -6 Q ${R - 6} -26 ${R - 22} -26 Q ${8} -34 ${-8} -28 Q ${-26} -24 ${-R + 2} -12 Z`;
    // facing the camera: a symmetric cap with a soft fringe across the forehead
    const frontDome = `M ${-R - 2} -2 A ${R + 2} ${R + 2} 0 0 1 ${R + 2} -2 Q ${R - 4} -20 ${R - 18} -24 Q 0 -30 ${-R + 18} -24 Q ${-R + 4} -20 ${-R - 2} -2 Z`;
    const dome = frontness > 0.55 ? frontDome : sideDome;
    switch (hair) {
      case "short":
      case "bun":
      case "long":
      case "bob":
        return <path d={dome} fill={hc} />;
      case "spiky":
        return (
          <g fill={hc}>
            <path d={dome} />
            <path d={`M -30 -36 L -26 -58 L -14 -42 L -6 -64 L 4 -44 L 16 -60 L 22 -40 L 34 -50 L 34 -30 Z`} />
          </g>
        );
      case "curly":
        return (
          <g fill={hc}>
            {[-38, -24, -8, 8, 24, 36].map((x, i) => (
              <circle key={i} cx={x} cy={-30 - Math.cos((x / R) * 1.4) * 14} r={14} />
            ))}
            <circle cx={-42} cy={-14} r={11} />
          </g>
        );
      case "tuft":
        return <path d="M -6 -44 q 4 -18 14 -14 q -8 2 -4 12" fill="none" stroke={hc} strokeWidth={5} strokeLinecap="round" />;
      default:
        return null;
    }
  })();
  const accessory = (() => {
    const c = look.accessoryColor;
    switch (look.accessory) {
      case "cap":
      case "pilotCap":
        return (
          <g>
            <path d={`M ${-R - 1} -12 A ${R + 1} ${R + 1} 0 0 1 ${R + 1} -12 Z`} fill={c} />
            <rect x={18 * cs - 27 * sn} y={-18} width={54} height={10} rx={5} fill={shade(c, 0.15)} />
            {look.accessory === "pilotCap" ? <circle cx={6} cy={-30} r={6} fill="#C9B26B" /> : null}
          </g>
        );
      case "beanie":
        return (
          <g>
            <path d={`M ${-R - 2} -12 A ${R + 2} ${R + 2} 0 0 1 ${R + 2} -12 Z`} fill={c} />
            <rect x={-R - 3} y={-20} width={R * 2 + 6} height={12} rx={6} fill={shade(c, 0.15)} />
            <circle cx={0} cy={-R - 8} r={9} fill={c} />
          </g>
        );
      case "glasses":
        return (
          <g stroke={c} strokeWidth={3.5} fill="none">
            <circle cx={eyes[0][0]} cy={eyes[0][1]} r={11.5} />
            <circle cx={eyes[1][0]} cy={eyes[1][1]} r={11.5} />
            <line x1={eyes[0][0] + 11.5} y1={eyeY} x2={eyes[1][0] - 11.5} y2={eyeY} />
          </g>
        );
      case "headphones":
        return (
          <g>
            <path d={`M -40 -6 A 42 42 0 0 1 40 -22`} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" />
            <rect x={-46} y={-14} width={16} height={26} rx={7} fill={c} />
          </g>
        );
      case "helmet":
        return (
          <g>
            <circle r={R + 16} fill="#FFFFFF" fillOpacity={0.1} stroke={c} strokeWidth={6} />
            <path d={`M -30 -40 A 50 50 0 0 1 10 -56`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
        );
      default:
        return null;
    }
  })();

  const { headC, headAngle } = sk;
  const gid = `hg${uid}`;
  const rimArc = light
    ? light.side > 0
      ? `M ${R * 0.15} ${-R * 0.99} A ${R} ${R} 0 0 1 ${R * 0.6} ${R * 0.8}`
      : `M ${-R * 0.15} ${-R * 0.99} A ${R} ${R} 0 0 0 ${-R * 0.6} ${R * 0.8}`
    : null;

  // a free front hand over the FACE would hide it: tuck that arm behind the head instead. A hand
  // on the top or back of the head (clutching it) or one holding on (pole, tape, a friend) stays
  // in front, or the hand vanishes and the figure reads as armless.
  const armBehindHead = !fists?.F && (overFace(sk, sk.handF, R) || overFace(sk, lerpPt(sk.elbowF, sk.handF, 0.5), R));

  const faceOp = Math.max(0, Math.min(1, (0.62 - (away ?? 0)) / 0.24));
  const head = (
      <g transform={`translate(${f2(headC.x)} ${f2(headC.y)}) rotate(${f2(headAngle)}) scale(${f2((1 + (life?.pop ?? 0) * 0.07) * headScale)} ${f2((1 + (life?.pop ?? 0) * 0.04) * headScale)})`}>
        <defs>
          <radialGradient id={gid} cx="36%" cy="30%" r="78%">
            <stop offset="0%" stopColor={look.headLight} />
            <stop offset="42%" stopColor={look.head} />
            <stop offset="100%" stopColor={look.headShade} />
          </radialGradient>
        </defs>
        {(away ?? 0) < 0.45 ? hairBack : null}
        {rim ? <circle cx={rim.dx * 1.2} cy={rim.dy} r={R} fill={rim.color} fillOpacity={rim.op} /> : null}
        <circle r={R} fill={`url(#${gid})`} />
        {rimArc ? <path d={rimArc} stroke={light!.color} strokeOpacity={(light!.strength ?? 0.9) * 0.9} strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
        {hairFront}
        <g opacity={faceOp}>
        {look.blush ? (
          <g fill={look.headShade} opacity={0.55}>
            <ellipse cx={fx - 26} cy={10} rx={7} ry={4} />
            <ellipse cx={fx + 25} cy={10} rx={7} ry={4} />
          </g>
        ) : null}
        {eyes.map(renderEye)}
        {face.bags || exhaustion > 0.12 ? (
          <g opacity={face.bags ? Math.max(0.75, exhaustion) : exhaustion * 0.9} fill="none" stroke={look.face} strokeWidth={2.4} strokeLinecap="round">
            {eyes.map(([ex, ey], i) => (
              <g key={`bag${i}`}>
                <path d={`M ${ex - 7.5} ${ey + 9.5} Q ${ex} ${ey + 14} ${ex + 7.5} ${ey + 9.5}`} strokeOpacity={0.55} />
                {exhaustion > 0.5 || face.bags ? (
                  <path d={`M ${ex - 5.5} ${ey + 13} Q ${ex} ${ey + 16.2} ${ex + 5.5} ${ey + 13}`} strokeOpacity={0.32} strokeWidth={1.8} />
                ) : null}
              </g>
            ))}
          </g>
        ) : null}
        {ageLevel > 0.12 ? (
          <g opacity={ageLevel * 0.65} fill="none" stroke={look.face} strokeWidth={1.8} strokeLinecap="round">
            <path d={`M ${fx - 12} -28 Q ${fx} -31 ${fx + 12} -28`} />
            <path d={`M ${fx - 9} -23 Q ${fx} -25.5 ${fx + 9} -23`} />
            <path d={`M ${fx - 20} 12 Q ${fx - 17} 20 ${fx - 13} 25`} />
            <path d={`M ${fx + 20} 12 Q ${fx + 17} 20 ${fx + 13} 25`} />
          </g>
        ) : null}
        {eyes.map(renderBrow)}
        {mouth}
        {face.sweat ? <path d="M 40 -22 q 6 10 0 14 q -6 -4 0 -14 Z" fill="#BDEFFF" opacity={0.9} /> : null}
        {face.eyes === "panic" ? <path d="M -38 -16 q -5 9 0 12 q 5 -3 0 -12 Z" fill="#BDEFFF" opacity={0.85} /> : null}
        {frost > 0.1 ? (
          <g>
            {/* subtle icy rim + frost glints */}
            <circle r={R} fill="#A5E8FF" fillOpacity={frost * 0.22} />
            <circle r={R - 1} fill="none" stroke="#D8F5FF" strokeWidth={3.5} strokeOpacity={frost * 0.65} />
            <g stroke="#EBF9FF" strokeWidth={2.2} strokeLinecap="round" opacity={frost * 0.85}>
              <path d="M -18 -34 L -18 -24 M -23 -29 L -13 -29" />
              <path d="M 24 -26 L 24 -18 M 20 -22 L 28 -22" />
            </g>
            {/* cold breath mist puff */}
            <ellipse
              cx={fx + 26 + ((t * 14 + seed * 3) % 18)}
              cy={my + 2 - ((t * 5) % 6)}
              rx={9 + frost * 6}
              ry={5 + frost * 3}
              fill="#E2F6FF"
              opacity={frost * 0.48 * (1 - ((t * 14 + seed * 3) % 18) / 18)}
            />
          </g>
        ) : null}
        {exhaustion > 0.25 ? <circle r={R} fill="#1E2540" fillOpacity={exhaustion * 0.14} /> : null}
        </g>
        {(away ?? 0) > 0.2 ? <g opacity={Math.min(1, ((away ?? 0) - 0.2) / 0.25)}>{hairFromBehind}</g> : null}
        {/* glasses sit on the face: they fade with it (from behind they floated on the back of the head) */}
        {look.accessory === "glasses" ? <g opacity={faceOp}>{accessory}</g> : accessory}
      </g>
  );
  if (part === "head") return head;

  return (
    <g>
      {backLeg}
      {backArm}
      {armBehindHead ? frontArm : null}
      {torsoGarment?.hood ?? null}
      {look.scarf ? <path d={scarfTail} fill={shade(look.scarf, 0.12)} stroke={shade(look.scarf, 0.12)} strokeWidth={3} strokeLinejoin="round" /> : null}
      {longTop ? frontLeg : null}
      {torso}
      {longTop ? null : frontLeg}
      {look.scarf ? <path d={scarfBand} stroke={look.scarf} strokeWidth={17} strokeLinecap="round" /> : null}
      {head}
      {armBehindHead ? null : frontArm}
    </g>
  );
};
