import React from "react";
import { shade } from "../brand/color";
import type { HandProp } from "../engine/types";
import type { V3 } from "./stage";

/**
 * A HAND HOLDING A THING, in 3D. The hand is the channel's plain ROUND hand: no fingers, no thumb (the user: "keep the
 * rounded hands itself, the fingers look scary"). What makes a hold read is the size of the hand, the direction of the
 * thing, what is drawn over what, and contact.
 *
 * The held object has a real place and direction in the room, so it turns with the body and the camera:
 *   phone, reading  the screen faces the holder's eyes. A camera in front of them sees the phone's BACK with the hand over
 *                   its lower half; only a camera behind them sees the screen, and then the hand is behind the phone
 *   phone, receiver at the ear: the screen (the ear and mouth pieces) against the cheek, the hand outside it, the top at the
 *                   ear and the bottom toward the mouth
 *   pen, pencil     through the hand, which covers the grip: the point comes out below, on the paper, and the other end
 *                   above, leaning back toward the shoulder
 *   butter, cap     the dish stands on the hand; the hand is over the cap's peak
 * Real sizes: 200 units = 1 m (a phone 8 x 16.5 cm, a handset 21 cm, a pencil 19 cm).
 */
type P2 = { x: number; y: number };
export type Held3Props = {
  kind: HandProp;
  /** the hand's centre, elbow, head centre */
  ha: V3;
  el: V3;
  head: V3;
  headR: number;
  /** the body's forward and right, and which side of it this hand is on */
  f: V3;
  r: V3;
  side: 1 | -1;
  /** 0 = held out to read, 1 = at the ear */
  ear: number;
  /** a pen's direction, from the hand to its tip, when it isn't writing on a table in front of the body (a wall, a door frame) */
  tip?: V3;
  cam: V3;
  pr: (q: V3) => P2 | null;
  /** pixels per unit at the hand, and the hand's own size (a child's is smaller) */
  k: number;
  hs: number;
  /** the hand itself: the same round hand an empty arm ends in */
  hand: React.ReactNode;
  /** its radius, in units (before hs) */
  palm: number;
};

const add = (...v: V3[]): V3 => v.reduce<V3>((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [0, 0, 0]);
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));
const UP: V3 = [0, 1, 0];
const n1 = (v: number) => v.toFixed(1);

/** a pen in a hand. d: from the hand to the point (writing on a table in front: ahead, down, a little inward); `tip`: from the
 *  hand's centre to the point. The arm is set back from the paper by it, so the point is ON the line (actor3d `hold.pen`) */
export const penGrip = (f: V3, out: V3, hs: number, dir?: V3) => {
  const d = norm(dir ?? add(mul(f, 0.5), [0, -0.82, 0], mul(out, -0.28)));
  const reach = 9 + 11.5 * hs;
  return { d, reach, tip: mul(d, reach) };
};

export const Held3: React.FC<Held3Props> = ({ kind, ha, head, headR, f, r, el, side, ear, tip, cam, pr, k, hs, hand, palm }) => {
  const line = (pts: V3[]) => {
    const q = pts.map(pr);
    return q.every(Boolean) ? (q as P2[]).map((c, i) => `${i ? "L" : "M"} ${n1(c.x)} ${n1(c.y)}`).join(" ") : null;
  };
  const face = (key: string, pts: V3[], fill: string, round = 0) => {
    const d = line(pts);
    return d ? <path key={key} d={`${d} Z`} fill={fill} stroke={round ? fill : "none"} strokeWidth={round * k} strokeLinejoin="round" /> : null;
  };
  const hp = pr(ha);
  if (!hp) return null;
  const out = mul(r, side);

  if (kind === "phone" || kind === "receiver") {
    // the frame: n = the way the screen faces, u = its top, e = across it
    const toEye = sub(add(head, mul(f, headR * 0.7)), ha);
    const back0 = -dot(toEye, f);
    // read at about 60 degrees or steeper: held close under the chin it would lie flat, and nobody holds it so
    const nRead = norm(add(toEye, mul(f, -(Math.max(back0, Math.abs(toEye[1]) * 1.6) - back0))));
    const nEar = norm(add(mul(out, -0.8), mul(f, -0.6)));
    // the arm hanging down: the phone hangs in the hand along the thigh, its screen in, its top past the hand
    const fa = norm(sub(ha, el));
    const h0 = Math.max(0, Math.min(1, (-fa[1] - 0.78) / 0.16)) * (1 - ear);
    const hang = h0 * h0 * (3 - 2 * h0);
    const mix3 = (a: V3, b: V3, c: V3) => add(mul(a, (1 - ear) * (1 - hang)), mul(b, ear), mul(c, hang));
    const n = norm(mix3(nRead, nEar, add(mul(out, -1), mul(f, -0.3))));
    const u0 = mix3(add(UP, mul(f, 0.25)), add(UP, mul(f, -0.42)), add(fa, mul(f, 0.25)));
    const u = norm(sub(u0, mul(n, dot(u0, n))));
    const e = mul(cross(n, u), side);
    const phone = kind === "phone";
    const HW = 8.2;
    const HH = phone ? 16.5 : 17;
    const T = phone ? 1.1 : 2.6;
    // the hand has the lower half, so the thing stands up out of it
    const C = add(ha, mul(u, phone ? 10 : 1), mul(n, 4.6 * hs + T));
    const P = (a: number, b: number, c: number): V3 => add(C, mul(e, a), mul(u, b), mul(n, c));
    const seesScreen = dot(n, sub(cam, C)) > 0;
    if (!phone) {
      // the handset goes through the hand, its ear and mouth pieces turned in to the head
      const dark = "#24504D";
      const a = pr(P(0, -HH, 0));
      const handle = line([P(0, 15, -1.5), P(0, 8, -3.2), P(0, -8, -3.2), P(0, -15, -1.5)]);
      return (
        <g>
          {a ? <path d={`M ${n1(a.x)} ${n1(a.y)} q ${n1(-20 * k)} ${n1(30 * k)} ${n1(-8 * k)} ${n1(60 * k)} t ${n1(4 * k)} ${n1(62 * k)}`} fill="none" stroke={dark} strokeWidth={3 * k} /> : null}
          {[1, -1].map((s) => {
            const d = line([P(0, s * 14.5, -1), P(0, s * 16, 5.5)]);
            return d ? <path key={s} d={d} stroke="#1B403D" strokeWidth={11 * k} strokeLinecap="round" fill="none" /> : null;
          })}
          {handle ? <path d={handle} stroke={dark} strokeWidth={7.6 * k} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
          {hand}
        </g>
      );
    }
    const rect = (w: number, b0: number, b1: number, c: number) => [P(-w, b0, c), P(w, b0, c), P(w, b1, c), P(-w, b1, c)];
    const rim = "#4A4F5A";
    const lens = (key: string, a: number, b: number, rad: number) => {
      const [c, ex, ey] = [pr(P(a, b, -T)), pr(P(a + rad, b, -T)), pr(P(a, b + rad, -T))];
      if (!c || !ex || !ey) return null;
      return <path key={key} transform={`matrix(${[ex.x - c.x, ex.y - c.y, ey.x - c.x, ey.y - c.y, c.x, c.y].map((v) => v.toFixed(3)).join(" ")})`} d="M 1 0 A 1 1 0 1 1 -1 0 A 1 1 0 1 1 1 0 Z" fill="#0E1015" />;
    };
    const body = (
      <g>
        {face("s1", [P(-HW, -HH, -T), P(-HW, HH, -T), P(-HW, HH, T), P(-HW, -HH, T)], rim, 1.2)}
        {face("s2", [P(HW, -HH, -T), P(HW, HH, -T), P(HW, HH, T), P(HW, -HH, T)], rim, 1.2)}
        {face("s3", [P(-HW, HH, -T), P(HW, HH, -T), P(HW, HH, T), P(-HW, HH, T)], rim, 1.2)}
        {face("s4", [P(-HW, -HH, -T), P(HW, -HH, -T), P(HW, -HH, T), P(-HW, -HH, T)], rim, 1.2)}
        {seesScreen ? (
          <>
            {face("front", rect(HW, -HH, HH, T), "#15171D", 1.6)}
            {face("screen", rect(HW - 1.1, -HH + 1.6, HH - 1.6, T), "#CFEAF0")}
            {face("bar", rect(HW - 1.1, HH - 6, HH - 1.6, T), "#5E8FB0")}
            {face("l1", [P(-HW + 2.6, 6, T), P(HW - 4, 6, T), P(HW - 4, 8, T), P(-HW + 2.6, 8, T)], "#FFFFFF")}
            {face("l2", [P(-HW + 2.6, 2, T), P(HW - 6.4, 2, T), P(HW - 6.4, 4, T), P(-HW + 2.6, 4, T)], "#FFFFFF")}
          </>
        ) : (
          <>
            {face("back", rect(HW, -HH, HH, -T), "#2E323C", 1.6)}
            {face("cam", [P(HW - 7.6, HH - 7.8, -T), P(HW - 1.4, HH - 7.8, -T), P(HW - 1.4, HH - 1.4, -T), P(HW - 7.6, HH - 1.4, -T)], "#454B58", 1.2)}
            {lens("c1", HW - 5.8, HH - 3.2, 1.3)}
            {lens("c2", HW - 3.1, HH - 5.8, 1.3)}
          </>
        )}
      </g>
    );
    return seesScreen ? <g>{hand}{body}</g> : <g>{body}{hand}</g>;
  }

  if (kind === "pen" || kind === "pencil") {
    const { d, reach: TIP } = penGrip(f, out, hs, tip);
    const LEN = kind === "pen" ? 35 : 40;
    const barrel = (a: number, b: number, col: string, wd: number, cap: "butt" | "round" = "butt") => {
      const s = line([add(ha, mul(d, a)), add(ha, mul(d, b))]);
      return s ? <path key={`${a}`} d={s} stroke={col} strokeWidth={wd * k} strokeLinecap={cap} fill="none" /> : null;
    };
    return (
      <g>
        {kind === "pen" ? (
          <>
            {barrel(TIP - 3.4, TIP, "#8F979E", 2, "round")}
            {barrel(TIP - 6.5, TIP - 3, "#B9C0C6", 3.6)}
            {barrel(TIP - LEN, TIP - 6, "#243B5E", 5, "round")}
          </>
        ) : (
          <>
            {barrel(TIP - 2.2, TIP, "#3A3A40", 1.6, "round")}
            {barrel(TIP - 6, TIP - 2, "#EBD3A6", 3.2)}
            {barrel(TIP - LEN + 4, TIP - 5.4, "#E9B23A", 5)}
            {barrel(TIP - LEN + 3, TIP - LEN + 6, "#B9C0C6", 5.4)}
            {barrel(TIP - LEN, TIP - LEN + 3.4, "#E58C86", 5.2)}
          </>
        )}
        {hand}
      </g>
    );
  }

  // a dish or a cap (they face the lens whatever the camera)
  const toward = (pr(head)?.x ?? 0) >= hp.x ? 1 : -1;
  const R = palm * hs;
  const at = (x: number, y: number) => `translate(${n1(hp.x)} ${n1(hp.y)}) scale(${k.toFixed(4)}) translate(${n1(x)} ${n1(y)})`;
  if (kind === "butter")
    return (
      <g>
        {hand}
        <g transform={at(0, -R * 0.5)}>
          <rect x={-22} y={-25} width={44} height={17} rx={3} fill="#F6D56B" stroke="#C99A2E" strokeWidth={1.6} />
          <path d="M -22 -19 H 22" stroke="#FBE79A" strokeWidth={2.4} />
          <path d="M -33 -9 H 33 L 27 2 H -27 Z" fill="#F4F1E8" stroke="#A9A292" strokeWidth={1.8} strokeLinejoin="round" />
          <path d="M -29 -3 H 29" stroke="#5E8FB0" strokeWidth={2} />
        </g>
      </g>
    );
  return (
    <g>
      <g transform={at(toward * 24, 0)}>
        <path d="M -36 4 A 36 33 0 0 1 36 4 Z" fill="#17B890" />
        <path d="M -36 4 A 36 33 0 0 1 -6 -28.6 Q -22 -16 -23 4 Z" fill="#000" opacity={0.12} />
        <rect x={toward > 0 ? -60 : -8} y={-2} width={68} height={10} rx={5} fill="#12805F" />
      </g>
      {hand}
    </g>
  );
};

/** the round hand: the same circle with the same outline for everyone, empty or holding */
export const RoundHand: React.FC<{ x: number; y: number; r: number; k: number; skin: string }> = ({ x, y, r, k, skin }) => (
  <circle cx={x} cy={y} r={r} fill={skin} stroke={shade(skin, 0.28)} strokeWidth={1.5 * k} />
);
