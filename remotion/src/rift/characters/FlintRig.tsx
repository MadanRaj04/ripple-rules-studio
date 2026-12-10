import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, mix, type Vec2 } from "../engine/math";
import { solveStickWorld, type StickJoints, type StickPose } from "../combat/spline";

/**
 * Modular Cel-Shaded 2D Puppet Rig for FLINT (Rift Realms).
 *
 * Construction Rules Enforced:
 *  - ZERO single-stroke stick limbs (`<line>` / open `<path>`).
 *  - EVERY body part is a closed SVG `<path>` silhouette with 3 distinct layers:
 *      1. Exact brand-palette base fill
 *      2. Clipped cel-shading layer (darker shadow `<path>` + crisp highlight/rim)
 *      3. Uniform outer Rift Void contour (`stroke="#14112B"`, consistent width, rounded joins)
 *  - Exact ~1:3.5 head-to-body proportion ratio matching Flint's T-Pose Character Sheet
 *    (Head Ø 90 px, standing height ~315 px from boot sole to crown).
 *  - Nested `<g>` bone hierarchy where every child's local `(0, 0)` is its exact joint pivot,
 *    with overlapping rounded joint-seal caps supporting up to 130° rotation without gaps or pinches.
 *  - Built-in secondary motion (subtle idle breathing + 3–4 frame delayed cape trail wave)
 *    and Remotion `spring()` pose interpolation (`damping: 14, stiffness: 160`).
 */

export const FLINT_COLORS = {
  headBase: "#FFB020",
  headShadow: "#E88A00",
  headHighlight: "#FFF3B0",
  capeBase: "#7C3AED",
  capeShadow: "#4C1D95",
  capeHighlight: "#9F67FF",
  capeTrim: "#FFB020",
  tunicBase: "#26243D",
  tunicShadow: "#1A182B",
  tunicHighlight: "#3B375C",
  strapBase: "#3A334F",
  strapShadow: "#1F1B30",
  beltBase: "#3E344D",
  buckleGold: "#FFB020",
  limbBase: "#EDE9FE",
  limbShadow: "#C4B5FD",
  limbBackBase: "#DDD6FE",
  limbBackShadow: "#A78BFA",
  ink: "#14112B",
  bladeCore: "#A855F7",
  bladeCoreLight: "#E879F9",
  bladeEdge: "#FFB020",
  bladeEdgeBright: "#FFF3B0",
  hiltBase: "#47416B",
  hiltDark: "#2B2742",
} as const;

export type FlintExpressionType = "determined" | "fierce" | "smirk" | "shocked" | "awe" | "battered";

export type FlintHandGesture = "relaxed" | "spread" | "fist" | "point";

export type FlintPose = {
  /** Forward/backward torso lean in degrees (+ = lean forward/right) */
  torsoLean: number;
  /** Head tilt relative to torso in degrees (+ = tilt forward/down) */
  headTilt: number;
  /** Front shoulder angle in degrees (0 = straight down, -90 = straight forward/right, +90 = back/left) */
  frontShoulder: number;
  /** Front elbow bend in degrees (negative bends forearm forward/up) */
  frontElbow: number;
  /** Back shoulder angle in degrees (0 = straight down, -90 = straight forward, +90 = back) */
  backShoulder: number;
  /** Back elbow bend in degrees */
  backElbow: number;
  /** Front hip angle in degrees (0 = straight down, -45 = thigh forward/right, +45 = thigh back) */
  frontHip: number;
  /** Front knee bend in degrees (+ bends shin backward/down, e.g. 0..130) */
  frontKnee: number;
  /** Back hip angle in degrees */
  backHip: number;
  /** Back knee bend in degrees (0..130) */
  backKnee: number;
  /** Cape flow drive (-1..+2; positive sweeps cape heroically backward) */
  capeFlow: number;
  /** Swappable facial expression preset */
  expression: FlintExpressionType;
  /** Rift Blade bloom & energy intensity (0..1) */
  swordGlow: number;
  /** Optional sword wrist rotation offset (degrees) */
  swordAngle?: number;
  /** Optional ankle angle overrides (degrees); if omitted, boots stay level when standing */
  frontAnkle?: number;
  backAnkle?: number;
  /** Optional toggle to hide Rift Blade (e.g., Neutral T-Pose) */
  showSword?: boolean;
  /** Optional open-finger hands (e.g., Neutral T-Pose / unarmed relaxed) vs. clenched combat fists */
  openHands?: boolean;
  /** Optional expressive per-hand articulated finger gesture override */
  frontHandGesture?: FlintHandGesture;
  backHandGesture?: FlintHandGesture;
};

export const FLINT_DEFAULT_POSE: FlintPose = {
  torsoLean: 0,
  headTilt: 0,
  frontShoulder: -16,
  frontElbow: -12,
  backShoulder: 16,
  backElbow: -10,
  frontHip: -10,
  frontKnee: 8,
  backHip: 10,
  backKnee: 8,
  capeFlow: 0.3,
  expression: "determined",
  swordGlow: 0.75,
  swordAngle: -10,
  showSword: true,
  openHands: false,
};

/** Snappy spring-driven pose interpolation (damping 14, stiffness 160 — never linear tweening!) */
export const springFlintPose = (
  from: FlintPose,
  to: FlintPose,
  frame: number,
  fps: number,
  startFrame = 0,
): FlintPose => {
  const p = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.9 },
  });
  const lerp = (a: number, b: number) => a + (b - a) * p;
  return {
    torsoLean: lerp(from.torsoLean, to.torsoLean),
    headTilt: lerp(from.headTilt, to.headTilt),
    frontShoulder: lerp(from.frontShoulder, to.frontShoulder),
    frontElbow: lerp(from.frontElbow, to.frontElbow),
    backShoulder: lerp(from.backShoulder, to.backShoulder),
    backElbow: lerp(from.backElbow, to.backElbow),
    frontHip: lerp(from.frontHip, to.frontHip),
    frontKnee: lerp(from.frontKnee, to.frontKnee),
    backHip: lerp(from.backHip, to.backHip),
    backKnee: lerp(from.backKnee, to.backKnee),
    capeFlow: lerp(from.capeFlow, to.capeFlow),
    expression: p > 0.35 ? to.expression : from.expression,
    swordGlow: lerp(from.swordGlow, to.swordGlow),
    swordAngle: lerp(from.swordAngle ?? 0, to.swordAngle ?? 0),
    frontAnkle:
      from.frontAnkle !== undefined || to.frontAnkle !== undefined
        ? lerp(from.frontAnkle ?? 0, to.frontAnkle ?? 0)
        : undefined,
    backAnkle:
      from.backAnkle !== undefined || to.backAnkle !== undefined
        ? lerp(from.backAnkle ?? 0, to.backAnkle ?? 0)
        : undefined,
    showSword: to.showSword ?? from.showSword ?? true,
    openHands: p > 0.5 ? (to.openHands ?? false) : (from.openHands ?? false),
    frontHandGesture: p > 0.45 ? (to.frontHandGesture ?? from.frontHandGesture) : (from.frontHandGesture ?? to.frontHandGesture),
    backHandGesture: p > 0.45 ? (to.backHandGesture ?? from.backHandGesture) : (from.backHandGesture ?? to.backHandGesture),
  };
};

const INK = FLINT_COLORS.ink;
const SW = 4.2; // Uniform Rift Void outer contour strokeWidth across all parts

/* ============================================================ MODULAR CLOSED-PATH BONE PARTS */

/**
 * Build the closed sculpted silhouette `<path>` for a tapered limb segment
 * (Thigh, Shin, UpperArm, Forearm). Local (0,0) = proximal joint; (0,len) = distal joint.
 */
const limbSilhouettePath = (len: number, rTop: number, rBot: number, midBulge = 0): string => {
  const rMidR = (rTop + rBot) * 0.5 + midBulge;
  const rMidL = (rTop + rBot) * 0.5 + midBulge * 0.6;
  return [
    `M ${-rTop},0`,
    `A ${rTop},${rTop} 0 0,1 ${rTop},0`,
    `Q ${rMidR},${(len * 0.5).toFixed(1)} ${rBot},${len}`,
    `A ${rBot},${rBot} 0 0,1 ${-rBot},${len}`,
    `Q ${-rMidL},${(len * 0.5).toFixed(1)} ${-rTop},0`,
    "Z",
  ].join(" ");
};

/**
 * Interior fill + clipped 2-tone cel-shading for a tapered limb segment.
 * Used in Pass 2 directly over the unified Pass-1 contour so knees & elbows bend up to 130°
 * with a 100% seamless Silver Limb interior and ZERO dark robot-hinge cut lines!
 */
const LimbFillAndShade: React.FC<{
  id: string;
  len: number;
  rTop: number;
  rBot: number;
  baseFill: string;
  shadowFill: string;
  cuffAtEnd?: boolean;
  midBulge?: number;
}> = ({ id, len, rTop, rBot, baseFill, shadowFill, cuffAtEnd = false, midBulge = 0 }) => {
  const sil = limbSilhouettePath(len, rTop, rBot, midBulge);
  const rMidR = (rTop + rBot) * 0.5 + midBulge;
  const rMidL = (rTop + rBot) * 0.5 + midBulge * 0.6;

  // Back-edge cel shadow band clipped strictly inside the closed silhouette
  const shPath = [
    `M ${-rTop - 4},${-rTop - 4}`,
    `L ${(-rTop * 0.14).toFixed(1)},${-rTop - 4}`,
    `Q ${(-rMidL * 0.18).toFixed(1)},${(len * 0.5).toFixed(1)} ${(-rBot * 0.12).toFixed(1)},${len + rBot + 4}`,
    `L ${-rBot - 4},${len + rBot + 4}`,
    "Z",
  ].join(" ");

  const hiPath = `M ${(rTop * 0.42).toFixed(1)},${(len * 0.14).toFixed(1)} Q ${(rMidR * 0.46).toFixed(1)},${(len * 0.5).toFixed(1)} ${(rBot * 0.42).toFixed(1)},${(len * 0.82).toFixed(1)}`;

  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={sil} />
        </clipPath>
      </defs>
      <path d={sil} fill={baseFill} />
      <g clipPath={`url(#${id})`}>
        <path d={shPath} fill={shadowFill} />
        <path d={hiPath} fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" opacity={0.55} />
        {cuffAtEnd ? (
          <path
            d={`M ${-rBot - 4},${(len - 8).toFixed(1)} Q 0,${(len - 5).toFixed(1)} ${rBot + 4},${(len - 8).toFixed(1)}`}
            fill="none"
            stroke={INK}
            strokeWidth={2.8}
            strokeLinecap="round"
          />
        ) : null}
      </g>
    </g>
  );
};

/** Chunky stylized cartoon boot/foot matching Flint's T-Pose Character Sheet. Pivot (0, 0) = ankle! */
const FlintFoot: React.FC<{ id: string; baseFill: string; shadowFill: string }> = ({ id, baseFill, shadowFill }) => {
  // Ankle at (0, 0), flat sole sits at y = +12, chunky rounded toe extends to x = +26
  const sil =
    "M -10,-6 C -11,-10 5,-10 9,-4 C 14,-1 25,1 27,7 C 28,11 24,13 18,13 L -8,13 C -13,13 -14,9 -12,4 C -11,0 -10,-3 -10,-6 Z";
  const sh = "M -15,6 L 30,6 L 30,16 L -15,16 Z";
  const hi = "M 6,-1 C 12,0 18,2 21,5";
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={sil} />
        </clipPath>
      </defs>
      <path d={sil} fill={baseFill} />
      <g clipPath={`url(#${id})`}>
        <path d={sh} fill={shadowFill} />
        <path d={hi} fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" opacity={0.65} />
      </g>
      <path d={sil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};

/**
 * Sculpted, Plump Cel-Shaded Cartoon Hand (`FlintHand`) matching Flint's Reference Sheet.
 *
 * Design Rule (Never Spider/Skeleton Fingers!):
 *  - Uses ONE plump, unified, bold-outlined closed Bézier silhouette where the main fingers
 *    sit snugly side-by-side (separated ONLY by clean curved interior ink lines — zero thin gaps!).
 *  - Animates smoothly by flexing the thumb angle, finger-cluster curl, and soft fingertip follow-through
 *    with breathing (`t`) and arm swing (`swingLag`) so the hand feels alive, chunky, and natural.
 *
 * Local pivot `(0, 0)` = wrist center. Thumb sits on the `+X` (inward) edge of the palm.
 */
const FlintHand: React.FC<{
  id: string;
  baseFill: string;
  shadowFill: string;
  open?: boolean;
  gesture?: FlintHandGesture;
  /** Scene time (s) for smooth organic breathing curl */
  t?: number;
  /** Arm angular swing trail bias (-1..+1) driving natural wrist/finger curl follow-through */
  swingLag?: number;
  /** Phase offset so left and right hands breathe naturally out of lockstep */
  phase?: number;
}> = ({ id, baseFill, shadowFill, open = false, gesture, t = 0, swingLag = 0, phase = 0 }) => {
  const mode: FlintHandGesture = gesture ?? (open ? "relaxed" : "fist");

  if (mode === "fist") {
    // Chunky Cartoon Combat Fist: plump rounded knuckles + articulated thumb locking across front!
    const gripBreath = Math.sin(t * 3.0 + phase) * 0.6;
    const palmSil =
      "M -8.5,-4 C -8.5,-9.5 8,-9.5 9.2,-3.5 C 11.5,1 11.2,10.5 7.5,13.8 C 3.5,16.2 -6.5,16.2 -9.2,12.5 C -11.5,8.8 -10,0 -8.5,-4 Z";
    const thumbSil =
      "M 5.5,-1 C 10.5,-1 13.5,3.5 11.5,8.2 C 9.5,11.8 2.5,11.5 -1.5,9.5 C -4.2,8.2 -3.8,3.6 -0.2,3.5 C 2.6,3.4 4.2,2.2 5.5,-1 Z";
    return (
      <g>
        <defs>
          <clipPath id={id}>
            <path d={palmSil} />
          </clipPath>
        </defs>
        <path d={palmSil} fill={baseFill} />
        <g clipPath={`url(#${id})`}>
          <path d="M -14,-12 L -2.5,-12 L -1.5,20 L -14,20 Z" fill={shadowFill} />
          {[-4.8, -0.8, 3.2].map((kx, ki) => (
            <path
              key={ki}
              d={`M ${kx.toFixed(1)},${(6.2 + gripBreath * 0.25).toFixed(1)} L ${kx.toFixed(1)},14.5`}
              fill="none"
              stroke={INK}
              strokeWidth={2.4}
              strokeLinecap="round"
              opacity={0.78}
            />
          ))}
        </g>
        <path d={palmSil} fill="none" stroke={INK} strokeWidth={SW * 0.92} strokeLinejoin="round" strokeLinecap="round" />
        <path d={thumbSil} fill={baseFill} stroke={INK} strokeWidth={3.0} strokeLinejoin="round" />
      </g>
    );
  }

  // Smooth organic curl & thumb flex (0 = neutral reference hand, + = gently curls inward, - = softly opens)
  const lag = clamp(swingLag, -1, 1);
  const breathe = Math.sin(t * 2.6 + phase);
  const curl = (mode === "spread" ? -2.2 : 0) + breathe * 1.4 + lag * 2.2;
  const thumbFlex = (mode === "spread" ? 2.4 : 0) - breathe * 1.1 - lag * 1.5;

  // Plump, unified closed 5-finger human cartoon hand (1 plump inward thumb + 4 plump side-by-side fingers!)
  // ZERO skeleton gaps — all 4 fingers sit snugly side-by-side separated by 3 crisp curved interior crease lines!
  const thX = 16.2 + thumbFlex * 0.9;
  const thY = 14.0 - thumbFlex * 0.35;
  const f1X = 6.8 + curl * 0.72; // Index tip
  const f1Y = 26.8 - curl * 0.32;
  const f2X = 1.6 + curl * 0.85; // Middle tip (longest)
  const f2Y = 28.8 - curl * 0.3;
  const f3X = -3.8 + curl * 0.78; // Ring tip
  const f3Y = 27.6 - curl * 0.25;
  const f4X = -9.0 + curl * 0.65; // Pinky outer tip
  const f4Y = 24.4 - curl * 0.18;

  const handSil = [
    "M -8.6,-3.5",
    "C -8.6,-8.8 8.2,-8.8 9.2,-3.2",
    // Smooth plump outward sweep into inward-side thumb
    `C 13.0,0.4 ${(thX + 1.8).toFixed(1)},${(thY - 6.0).toFixed(1)} ${thX.toFixed(1)},${thY.toFixed(1)}`,
    `C ${(thX - 1.2).toFixed(1)},${(thY + 3.4).toFixed(1)} ${(thX - 5.2).toFixed(1)},${(thY + 2.8).toFixed(1)} ${(thX - 6.6).toFixed(1)},${(thY - 0.6).toFixed(1)}`,
    // Clean soft U-notch between thumb and index finger
    `C 9.2,10.6 8.8,13.6 ${(f1X + 2.4).toFixed(1)},${(f1Y - 6.4).toFixed(1)}`,
    // 1. Index plump rounded tip
    `C ${(f1X + 2.4).toFixed(1)},${(f1Y + 0.8).toFixed(1)} ${(f1X - 1.6).toFixed(1)},${(f1Y + 2.0).toFixed(1)} ${(f1X - 2.6).toFixed(1)},${(f1Y - 0.8).toFixed(1)}`,
    // 2. Middle plump rounded tip
    `C ${(f2X + 1.8).toFixed(1)},${(f2Y + 1.2).toFixed(1)} ${(f2X - 2.0).toFixed(1)},${(f2Y + 1.4).toFixed(1)} ${(f2X - 2.8).toFixed(1)},${(f2Y - 1.4).toFixed(1)}`,
    // 3. Ring plump rounded tip
    `C ${(f3X + 1.6).toFixed(1)},${(f3Y + 1.2).toFixed(1)} ${(f3X - 2.0).toFixed(1)},${(f3Y + 1.2).toFixed(1)} ${(f3X - 2.7).toFixed(1)},${(f3Y - 1.6).toFixed(1)}`,
    // 4. Pinky plump rounded tip sweeping smoothly up outer hand edge to wrist
    `C ${(f4X + 1.4).toFixed(1)},${(f4Y + 1.2).toFixed(1)} ${(f4X - 3.0).toFixed(1)},${(f4Y + 0.4).toFixed(1)} ${(f4X - 3.2).toFixed(1)},${(f4Y - 4.0).toFixed(1)}`,
    `C ${(-13.0 + curl * 0.25).toFixed(1)},13.2 -11.0,3.5 -8.6,-3.5`,
    "Z",
  ].join(" ");

  // Three clean curved interior ink lines separating all 4 plump side-by-side fingers (5 human digits total!)
  const crease1 = `M ${(f1X - 2.6).toFixed(1)},${(f1Y - 0.8).toFixed(1)} Q ${(f1X - 3.2 - curl * 0.18).toFixed(1)},18.6 ${(f1X - 2.2 - curl * 0.32).toFixed(1)},13.4`;
  const crease2 = `M ${(f2X - 2.8).toFixed(1)},${(f2Y - 1.4).toFixed(1)} Q ${(f2X - 3.4 - curl * 0.18).toFixed(1)},18.4 ${(f2X - 2.5 - curl * 0.32).toFixed(1)},13.2`;
  const crease3 = `M ${(f3X - 2.7).toFixed(1)},${(f3Y - 1.6).toFixed(1)} Q ${(f3X - 3.2 - curl * 0.18).toFixed(1)},18.2 ${(f3X - 2.4 - curl * 0.32).toFixed(1)},13.6`;

  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={handSil} />
        </clipPath>
      </defs>
      {/* Layer 1: Plump Silver Limb Base Fill */}
      <path d={handSil} fill={baseFill} />
      {/* Layer 2: Clipped Back-Edge Cel-Shadow + Soft Specular Rim */}
      <g clipPath={`url(#${id})`}>
        <path
          d={`M -16,-12 L -2.8,-12 Q ${(-4.8 + curl * 0.35).toFixed(1)},12 ${(-2.8 + curl * 0.7).toFixed(1)},32 L -16,32 Z`}
          fill={shadowFill}
        />
        <path d="M 4.0,-3 Q 8.0,2 7.2,8.5" fill="none" stroke="#FFFFFF" strokeWidth={2.0} strokeLinecap="round" opacity={0.55} />
      </g>
      {/* Layer 3: Bold Uniform Outer Contour + 3 Clean Interior Finger Crease Lines (5 Human Digits!) */}
      <path d={handSil} fill="none" stroke={INK} strokeWidth={SW * 0.9} strokeLinejoin="round" strokeLinecap="round" />
      <path d={crease1} fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      <path d={crease2} fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      <path d={crease3} fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
};

/* ============================================================ 6 SWAPPABLE CHARACTER-SHEET EXPRESSIONS */
export const FlintExpression: React.FC<{ type: FlintExpressionType }> = ({ type }) => {
  switch (type) {
    case "fierce":
      // BATTLE FIERCE: steep angry brows, sharp glinting eyes, open grit-teeth battle shout!
      return (
        <g>
          <path d="M -11,-12 L 8,-2" fill="none" stroke={INK} strokeWidth={5.2} strokeLinecap="round" />
          <path d="M 33,-12 L 17,-2" fill="none" stroke={INK} strokeWidth={5.2} strokeLinecap="round" />
          <path d="M -3,3 C -3,-4 6,-4 6,3 C 6,10 -3,10 -3,3 Z" fill={INK} />
          <path d="M 1,-0.5 C 1,-2.2 3.6,-2.2 3.6,-0.5 C 3.6,1.2 1,1.2 1,-0.5 Z" fill="#FFFFFF" />
          <path d="M 20,3 C 20,-4 28,-4 28,3 C 28,10 20,10 20,3 Z" fill={INK} />
          <path d="M 23.2,-0.5 C 23.2,-2.2 25.6,-2.2 25.6,-0.5 C 25.6,1.2 23.2,1.2 23.2,-0.5 Z" fill="#FFFFFF" />
          {/* Open grit-teeth shout */}
          <path
            d="M 1,16 C 8,13 20,13 25,16 C 27,24 23,29 13,29 C 3,29 -1,24 1,16 Z"
            fill="#5E1D2F"
            stroke={INK}
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          <path d="M 3,18 L 23,18 L 22,22.5 L 4,22.5 Z" fill="#FFFFFF" />
          <path d="M 7,25.5 Q 13,23.5 19,25.5" fill="none" stroke="#E11D48" strokeWidth={2.5} strokeLinecap="round" />
        </g>
      );

    case "smirk":
      // SMUG SMIRK: cool half-lidded confident eyes + cocked eyebrow + side grin!
      return (
        <g>
          <path d="M -11,-9 L 7,-7" fill="none" stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
          <path d="M 17,-10 Q 25,-15 33,-10" fill="none" stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
          {/* Half-lidded cool eyes */}
          <path d="M -5,1 L 8,1 C 8,8 -4,8 -5,1 Z" fill={INK} />
          <path d="M 1,-0.2 C 1,-1.5 3.2,-1.5 3.2,-0.2 C 3.2,1.1 1,1.1 1,-0.2 Z" fill="#FFFFFF" />
          <path d="M 18,1 L 30,1 C 29,8 18,8 18,1 Z" fill={INK} />
          <path d="M 23,-0.2 C 23,-1.5 25,-1.5 25,-0.2 C 25,1.1 23,1.1 23,-0.2 Z" fill="#FFFFFF" />
          <path d="M -6,1 L 9,1 M 17,1 L 31,1" fill="none" stroke={INK} strokeWidth={3.2} strokeLinecap="round" />
          {/* Smug asymmetric smile */}
          <path d="M 5,19 Q 17,22 26,15" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
          <path d="M 24,13 L 27,17" fill="none" stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
        </g>
      );

    case "shocked":
      // SHOCKED: wide white eyes with tiny pupils + open O mouth!
      return (
        <g>
          <path d="M -11,-15 Q -1,-21 8,-14" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
          <path d="M 16,-14 Q 24,-21 32,-15" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
          <path d="M -10,1 C -10,-11 8,-11 8,1 C 8,13 -10,13 -10,1 Z" fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
          <path d="M -2,1 C -2,-2.2 2.5,-2.2 2.5,1 C 2.5,4.2 -2,4.2 -2,1 Z" fill={INK} />
          <path d="M 15,1 C 15,-11 32,-11 32,1 C 32,13 15,13 15,1 Z" fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
          <path d="M 21.5,1 C 21.5,-2.2 26,-2.2 26,1 C 26,4.2 21.5,4.2 21.5,1 Z" fill={INK} />
          <path
            d="M 6,21 C 6,13 20,13 20,21 C 20,29 6,29 6,21 Z"
            fill="#6B1D2F"
            stroke={INK}
            strokeWidth={3.4}
          />
        </g>
      );

    case "awe":
      // AWE: huge sparkling star-filled eyes + thrilled open smile!
      return (
        <g>
          <path d="M -10,-15 Q 0,-21 8,-15" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d="M 17,-15 Q 25,-21 33,-15" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d="M -9,2 C -9,-10 9,-10 9,2 C 9,14 -9,14 -9,2 Z" fill={INK} />
          <path d="M 0,-6 L 2,0 L 7,2 L 2,4 L 0,10 L -2,4 L -7,2 L -2,0 Z" fill="#FFF3B0" />
          <path d="M 15,2 C 15,-10 32,-10 32,2 C 32,14 15,14 15,2 Z" fill={INK} />
          <path d="M 23.5,-6 L 25.3,0 L 30,2 L 25.3,4 L 23.5,10 L 21.7,4 L 17,2 L 21.7,0 Z" fill="#FFF3B0" />
          <path d="M 7,19 Q 14,26 21,19" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      );

    case "battered":
      // BATTERED: worried tilted brows, tired squinted eyes, bruise scuff, grimace!
      return (
        <g>
          {/* Scuff mark on forehead */}
          <path d="M 12,-22 C 16,-25 25,-21 24,-15 C 21,-12 11,-15 12,-22 Z" fill="#B45309" opacity={0.45} />
          <path d="M -10,-6 L 6,-13" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
          <path d="M 32,-6 L 17,-13" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
          <path d="M -7,3 Q 0,-1 7,3" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d="M 17,3 Q 24,-1 30,3" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d="M 3,20 Q 13,15 23,21" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      );

    case "determined":
    default:
      // DETERMINED (Signature Character Sheet default!): bold angled brows, crisp oval eyes + glint, confident smile!
      return (
        <g>
          <path d="M -11,-12 L 8,-4" fill="none" stroke={INK} strokeWidth={4.8} strokeLinecap="round" />
          <path d="M 33,-12 L 17,-4" fill="none" stroke={INK} strokeWidth={4.8} strokeLinecap="round" />
          <path d="M -3,3 C -3,-4.5 6.5,-4.5 6.5,3 C 6.5,10.5 -3,10.5 -3,3 Z" fill={INK} />
          <path d="M 1,-0.5 C 1,-2.2 3.8,-2.2 3.8,-0.5 C 3.8,1.2 1,1.2 1,-0.5 Z" fill="#FFFFFF" />
          <path d="M 20,3 C 20,-4.5 28.5,-4.5 28.5,3 C 28.5,10.5 20,10.5 20,3 Z" fill={INK} />
          <path d="M 23.2,-0.5 C 23.2,-2.2 25.8,-2.2 25.8,-0.5 C 25.8,1.2 23.2,1.2 23.2,-0.5 Z" fill="#FFFFFF" />
          <path d="M 4,18 Q 14,24 24,17" fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
        </g>
      );
  }
};

/* ============================================================ RIFT BLADE (BLOOMING CRYSTALLINE SWORD) */
export const RiftBlade: React.FC<{ uid: string; glow: number }> = ({ uid, glow }) => {
  const g = Math.max(0, Math.min(1, glow));
  // Pivot (0, 0) = grip center inside Flint's front hand; blade extends straight UP (-Y) length 168 px!
  const bladeOuter = "M -10,-16 L -15,-132 L 0,-172 L 15,-132 L 10,-16 Z";
  const bladeCore = "M -5.5,-22 L -8.5,-128 L 0,-158 L 8.5,-128 L 5.5,-22 Z";
  const crossguard = "M -28,-12 L -22,-22 L -11,-17 L 0,-26 L 11,-17 L 22,-22 L 28,-12 L 16,-8 L 11,-12 L -11,-12 L -16,-8 Z";
  const grip = "M -5,-12 L 5,-12 L 5,22 L -5,22 Z";
  const pommel = "M 0,18 L 10,27 L 0,36 L -10,27 Z";

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-rb-edge`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={FLINT_COLORS.bladeEdge} />
          <stop offset="65%" stopColor="#FFD95A" />
          <stop offset="100%" stopColor={FLINT_COLORS.bladeEdgeBright} />
        </linearGradient>
        <linearGradient id={`${uid}-rb-core`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="48%" stopColor={FLINT_COLORS.bladeCore} />
          <stop offset="85%" stopColor={FLINT_COLORS.bladeCoreLight} />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <filter id={`${uid}-rb-bloom`} x="-60%" y="-25%" width="220%" height="150%">
          <feGaussianBlur stdDeviation={4 + g * 5.5} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer bloom glow silhouette */}
      {g > 0.05 ? (
        <path
          d={bladeOuter}
          fill={`url(#${uid}-rb-edge)`}
          opacity={0.32 + g * 0.4}
          filter={`url(#${uid}-rb-bloom)`}
        />
      ) : null}

      {/* Grip + diamond pommel */}
      <path d={grip} fill={FLINT_COLORS.hiltDark} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
      <path d={pommel} fill={FLINT_COLORS.hiltBase} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />

      {/* Faceted Crystalline Blade: Solar Gold Energy Edge + Magenta/Violet Rift Core */}
      <path d={bladeOuter} fill={`url(#${uid}-rb-edge)`} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
      <path d={bladeCore} fill={`url(#${uid}-rb-core)`} />

      {/* Crystalline lightning fracture lines running up the blade */}
      <path
        d="M 0,-24 L -3.5,-56 L 3.8,-86 L -3,-118 L 0,-156"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.75 + g * 0.25}
      />
      <path
        d="M -3.5,-56 L -10,-70 M 3.8,-86 L 10,-98 M -3,-118 L -9,-128"
        fill="none"
        stroke="#FFF3B0"
        strokeWidth={1.8}
        strokeLinecap="round"
        opacity={0.85}
      />

      {/* Winged Obsidian-Indigo Crossguard + Solar Gold Diamond Gem */}
      <path d={crossguard} fill={FLINT_COLORS.hiltBase} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
      <path d="M 0,-23 L 8,-15 L 0,-7 L -8,-15 Z" fill={FLINT_COLORS.buckleGold} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d="M -2,-17 L 1,-19 L 2,-16 L -1,-14 Z" fill="#FFFFFF" />

      {/* Floating Rift Diamond Sparks when swordGlow is high (matching 3/4 Action sheet!) */}
      {g > 0.55 ? (
        <g opacity={(g - 0.55) / 0.45}>
          <path d="M -24,-96 L -19,-106 L -14,-96 L -19,-86 Z" fill={FLINT_COLORS.bladeEdge} stroke={INK} strokeWidth={2} />
          <path d="M 22,-130 L 26,-139 L 30,-130 L 26,-121 Z" fill={FLINT_COLORS.bladeCoreLight} stroke={INK} strokeWidth={1.8} />
          <path d="M -20,-148 L -17,-154 L -14,-148 L -17,-142 Z" fill="#FFF3B0" />
        </g>
      ) : null}
    </g>
  );
};

/**
 * Shared 2-Bone Seamless Cel-Shaded Limb Renderer driven directly by world joint coordinates
 * `(a -> b -> c)`. Uses our exact 2-pass unified `#14112B` contour + clipped cel-shading so
 * elbows & knees stay 100% seamless up to 130° with ZERO stick-lines and ZERO robot-hinge cuts!
 */
export const WorldCelLimb: React.FC<{
  id: string;
  a: Vec2;
  b: Vec2;
  c: Vec2;
  rTop: number;
  rMid: number;
  rBot: number;
  baseFill: string;
  shadowFill: string;
  facing: number;
  cuffAtEnd?: boolean;
  midBulge?: number;
  endCap?: "none" | "foot" | "hand" | "openHand";
  grounded?: boolean;
}> = ({
  id,
  a,
  b,
  c,
  rTop,
  rMid,
  rBot,
  baseFill,
  shadowFill,
  facing,
  cuffAtEnd = false,
  midBulge = 1.2,
  endCap = "none",
  grounded = true,
}) => {
  const len1 = Math.max(8, Math.hypot(b.x - a.x, b.y - a.y));
  const len2 = Math.max(8, Math.hypot(c.x - b.x, c.y - b.y));
  // Angle so local +Y axis points directly from joint a -> b (and b -> c)
  const ang1 = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90;
  const ang2 = (Math.atan2(c.y - b.y, c.x - b.x) * 180) / Math.PI - 90;
  const fSign = facing >= 0 ? 1 : -1;
  const footRot = grounded ? 0 : ang2;

  return (
    <g>
      {/* Pass 1: Unified outer Rift Void contour across BOTH segments (zero knee/elbow seam line!) */}
      <g transform={`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${ang1.toFixed(2)})`}>
        <path d={limbSilhouettePath(len1, rTop, rMid, midBulge)} fill="none" stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
      </g>
      <g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${ang2.toFixed(2)})`}>
        <path d={limbSilhouettePath(len2, rMid, rBot, midBulge * 0.8)} fill="none" stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
      </g>

      {/* Pass 2: Seamless Base Fill + Clipped Cel-Shading on BOTH segments */}
      <g transform={`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${ang1.toFixed(2)}) scale(${fSign} 1)`}>
        <LimbFillAndShade
          id={`${id}-s1`}
          len={len1}
          rTop={rTop}
          rBot={rMid}
          baseFill={baseFill}
          shadowFill={shadowFill}
          midBulge={midBulge}
        />
      </g>
      <g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${ang2.toFixed(2)}) scale(${fSign} 1)`}>
        <LimbFillAndShade
          id={`${id}-s2`}
          len={len2}
          rTop={rMid}
          rBot={rBot}
          baseFill={baseFill}
          shadowFill={shadowFill}
          cuffAtEnd={cuffAtEnd}
          midBulge={midBulge * 0.8}
        />
      </g>

      {/* Optional sculpted Foot or Hand anchored directly at distal joint c */}
      {endCap === "foot" ? (
        <g transform={`translate(${c.x.toFixed(1)} ${(c.y - 9).toFixed(1)}) rotate(${footRot.toFixed(1)}) scale(${fSign * 0.92} 0.92)`}>
          <FlintFoot id={`${id}-foot`} baseFill={baseFill} shadowFill={shadowFill} />
        </g>
      ) : endCap === "hand" || endCap === "openHand" ? (
        <g transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${ang2.toFixed(1)}) scale(${fSign * 0.88} 0.88)`}>
          <FlintHand id={`${id}-hand`} baseFill={baseFill} shadowFill={shadowFill} open={endCap === "openHand"} />
        </g>
      ) : null}
    </g>
  );
};

/** Tapered Sakuga Slash Ribbon shared by both Flint & Dark Spearman in combat! */
export const CombatSlashRibbon: React.FC<{
  pose: StickPose;
  subHistory: { start: Vec2; end: Vec2; hilt: Vec2; upright: boolean }[];
  coreColor: string;
  midColor: string;
  outerColor: string;
  gradId: string;
}> = ({ pose, subHistory, coreColor, midColor, outerColor, gradId }) => {
  const modRot = ((pose.bodyRot % 360) + 360) % 360;
  const isFlipping = modRot > 12 && modRot < 348;
  const isTurning = Math.abs(pose.facing) < 0.92;
  if (isFlipping || isTurning || subHistory.length < 5) return null;
  if (subHistory.some((h) => !h.upright)) return null;

  const h0 = subHistory[0];
  const hLast = subHistory[subHistory.length - 1];
  const a0 = Math.atan2(h0.end.y - h0.hilt.y, h0.end.x - h0.hilt.x);
  const aL = Math.atan2(hLast.end.y - hLast.hilt.y, hLast.end.x - hLast.hilt.x);
  let dAng = Math.abs(a0 - aL);
  if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
  const degDelta = (dAng * 180) / Math.PI;
  if (degDelta < 25) return null;

  const intensity = clamp((degDelta - 25) / 55);
  const outerPts = subHistory.map((h) => h.end);
  const innerPts = subHistory.map((h, idx) => {
    const k = idx / (subHistory.length - 1);
    const frac = mix(0.28, 0.96, Math.pow(k, 1.35));
    return {
      x: h.hilt.x + (h.end.x - h.hilt.x) * frac,
      y: h.hilt.y + (h.end.y - h.hilt.y) * frac,
    };
  });

  const smoothCurve = (pts: Vec2[], moveFirst: boolean) => {
    let d = moveFirst ? `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}` : `L ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) * 0.5;
      const my = (pts[i].y + pts[i + 1].y) * 0.5;
      d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
    return d;
  };

  const ribbonPath = `${smoothCurve(outerPts, true)} ${smoothCurve([...innerPts].reverse(), false)} Z`;
  const coreLine = smoothCurve(outerPts, true);
  const alpha = 0.4 + intensity * 0.52;

  return (
    <g>
      <defs>
        <linearGradient
          id={gradId}
          gradientUnits="userSpaceOnUse"
          x1={outerPts[0].x}
          y1={outerPts[0].y}
          x2={outerPts[outerPts.length - 1].x}
          y2={outerPts[outerPts.length - 1].y}
        >
          <stop offset="0%" stopColor={coreColor} stopOpacity={alpha} />
          <stop offset="30%" stopColor={midColor} stopOpacity={alpha * 0.85} />
          <stop offset="76%" stopColor={outerColor} stopOpacity={alpha * 0.34} />
          <stop offset="100%" stopColor={outerColor} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={ribbonPath} fill={`url(#${gradId})`} />
      <path d={coreLine} fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" opacity={alpha * 0.92} />
    </g>
  );
};

/**
 * Joint-Driven Modular Cel-Shaded Flint for verified combat scenes!
 * Uses the EXACT approved `<FlintRig />` 3-layer closed-path cel-shaded body parts,
 * seamless 2-pass limb contours, ~1:3.5 hero proportions, broad tattered cape, and blooming
 * Rift Blade anchored strictly to `solveStickWorld()` so all 0.0 px clashes & 2-bone IK foot-plants stay exact!
 */
export const JointDrivenFlint: React.FC<{
  pose: StickPose;
  velocity: Vec2;
  t: number;
  expression?: FlintExpressionType;
  swordGlow?: number;
  scale?: number;
  subHistory?: { start: Vec2; end: Vec2; hilt: Vec2; upright: boolean }[];
  uid?: string;
}> = ({
  pose,
  velocity,
  t,
  expression = "determined",
  swordGlow = 0.9,
  scale = 1.15,
  subHistory = [],
  uid = "flint-combat",
}) => {
  const j: StickJoints = solveStickWorld(pose, "sword", scale);
  const faceSign = pose.facing >= 0 ? 1 : -1;
  const fScale = Math.max(0.48, Math.abs(pose.facing));
  const modRot = ((pose.bodyRot % 360) + 360) % 360;
  const isGrounded = pose.y >= 776 && (modRot < 10 || modRot > 350);

  // Torso & head angles from solved world spine
  const torsoAngleDeg = (Math.atan2(j.chest.y - j.pelvis.y, j.chest.x - j.pelvis.x) * 180) / Math.PI + 90;
  const torsoLen = Math.hypot(j.chest.x - j.pelvis.x, j.chest.y - j.pelvis.y);
  const headAngleDeg = (Math.atan2(j.head.y - j.chest.y, j.head.x - j.chest.x) * 180) / Math.PI + 90;
  // Scale torso vertically to match solved hip->chest distance while keeping exact ~1:3.5 chunky proportions
  const torsoSy = torsoLen / 88;
  const torsoSx = 0.94 * fScale;

  // Heroic velocity- & spine-driven tattered Arcane Violet cape (3.5-frame lagged flutter!)
  const tLag = Math.max(0, t - 3.5 / 24);
  const spineDownX = j.pelvis.x - j.chest.x;
  const spineDownY = j.pelvis.y - j.chest.y;
  const rawTrailX = -velocity.x * 0.22 - faceSign * 98 + spineDownX * 0.55;
  const rawTrailY = -velocity.y * 0.16 + spineDownY * 1.25 + (isGrounded ? 54 : 0);
  const trailLen = Math.hypot(rawTrailX, rawTrailY);
  const capLen = clamp(trailLen, 148, 206);
  const tx = (rawTrailX / Math.max(1, trailLen)) * capLen;
  const ty = (rawTrailY / Math.max(1, trailLen)) * capLen;
  const px = -ty / capLen;
  const py = tx / capLen;
  const w1 = Math.sin(tLag * 14) * 9;
  const w2 = Math.cos(tLag * 19 + 0.8) * 8;

  const c0 = { x: j.chest.x - faceSign * 5, y: j.chest.y - 2 };
  const cMid = { x: c0.x + tx * 0.52 + px * w1 * 0.6, y: c0.y + ty * 0.52 + py * w1 * 0.6 };
  const cTipOuter = { x: c0.x + tx + px * (46 + w1), y: c0.y + ty + py * (46 + w1) };
  const cTipNotch1 = { x: c0.x + tx * 0.84 + px * (18 + w2), y: c0.y + ty * 0.84 + py * (18 + w2) };
  const cTipMid = { x: c0.x + tx * 1.06 - px * (2 - w1 * 0.5), y: c0.y + ty * 1.06 - py * (2 - w1 * 0.5) };
  const cTipNotch2 = { x: c0.x + tx * 0.86 - px * (24 - w2), y: c0.y + ty * 0.86 - py * (24 - w2) };
  const cTipInner = { x: c0.x + tx * 0.94 - px * (44 - w1), y: c0.y + ty * 0.94 - py * (44 - w1) };

  const capeSil = `M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${(cMid.x + px * 32).toFixed(1)},${(cMid.y + py * 32).toFixed(1)} ${cTipOuter.x.toFixed(1)},${cTipOuter.y.toFixed(1)} L ${cTipNotch1.x.toFixed(1)},${cTipNotch1.y.toFixed(1)} L ${cTipMid.x.toFixed(1)},${cTipMid.y.toFixed(1)} L ${cTipNotch2.x.toFixed(1)},${cTipNotch2.y.toFixed(1)} L ${cTipInner.x.toFixed(1)},${cTipInner.y.toFixed(1)} Q ${(cMid.x - px * 24).toFixed(1)},${(cMid.y - py * 24).toFixed(1)} ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Z`;
  const capeLining = `M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${(cMid.x - px * 4).toFixed(1)},${(cMid.y - py * 4).toFixed(1)} ${cTipMid.x.toFixed(1)},${cTipMid.y.toFixed(1)} L ${cTipNotch2.x.toFixed(1)},${cTipNotch2.y.toFixed(1)} L ${cTipInner.x.toFixed(1)},${cTipInner.y.toFixed(1)} Q ${(cMid.x - px * 24).toFixed(1)},${(cMid.y - py * 24).toFixed(1)} ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Z`;
  const capeGoldTrim = `M ${cTipOuter.x.toFixed(1)},${cTipOuter.y.toFixed(1)} L ${cTipNotch1.x.toFixed(1)},${cTipNotch1.y.toFixed(1)} L ${cTipMid.x.toFixed(1)},${cTipMid.y.toFixed(1)} L ${cTipNotch2.x.toFixed(1)},${cTipNotch2.y.toFixed(1)} L ${cTipInner.x.toFixed(1)},${cTipInner.y.toFixed(1)}`;

  // Twin closed-path collar ribbons
  const rib1End = { x: c0.x + tx * 0.56 + px * (30 + w2), y: c0.y + ty * 0.56 + py * (30 + w2) };
  const rib1Sil = `M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${(c0.x + tx * 0.28 + px * (18 + w1)).toFixed(1)},${(c0.y + ty * 0.28 + py * (18 + w1)).toFixed(1)} ${rib1End.x.toFixed(1)},${rib1End.y.toFixed(1)} L ${(rib1End.x - px * 8).toFixed(1)},${(rib1End.y - py * 8).toFixed(1)} Q ${(c0.x + tx * 0.24 + px * (8 + w1)).toFixed(1)},${(c0.y + ty * 0.24 + py * (8 + w1)).toFixed(1)} ${c0.x.toFixed(1)},${(c0.y + 6).toFixed(1)} Z`;

  // Exact Rift Blade alignment to `j.weaponHilt -> j.weaponEnd` (preserves 0.0 px mathematical clashes!)
  const wDx = j.weaponEnd.x - j.weaponHilt.x;
  const wDy = j.weaponEnd.y - j.weaponHilt.y;
  const bladeWorldLen = Math.max(60, Math.hypot(wDx, wDy));
  const bladeRotDeg = (Math.atan2(wDy, wDx) * 180) / Math.PI + 90; // RiftBlade points along -Y (172 px)
  const bladeScale = bladeWorldLen / 172;

  const headSil =
    "M -18,-86 C -26,-96 -28,-105 -25,-111 C -15,-108 -5,-99 3,-89 C 8,-94 14,-97 18,-98 C 17,-91 21,-85 27,-80 C 41,-70 46,-54 45,-38 C 43,-16 24,-2 0,-2 C -25,-2 -45,-20 -45,-46 C -45,-64 -35,-78 -18,-86 Z";
  const tunicBodySil = "M -28,-84 C -10,-90 10,-90 28,-84 L 25,-6 C 10,-2 -10,-2 -25,-6 Z";
  const tunicSkirtSil = "M -25,-12 L 25,-12 L 33,24 C 24,28 14,28 8,25 L 0,6 L -8,25 C -14,28 -24,28 -33,24 Z";
  const tunicSlitSil = "M -11,22 L 0,2 L 11,22 Z";
  const collarScarfSil = "M -34,-84 C -24,-97 24,-97 34,-84 C 36,-75 24,-62 0,-60 C -24,-62 -36,-75 -34,-84 Z";

  return (
    <g>
      {/* 1. Sakuga Tapered Gold-Violet Slash Ribbon */}
      <CombatSlashRibbon
        pose={pose}
        subHistory={subHistory}
        coreColor="#FFFFFF"
        midColor="#FFB020"
        outerColor="#7C3AED"
        gradId={`${uid}-rib`}
      />

      {/* 2. Broad Tattered Arcane Violet Cape + Solar Gold Trim + Ribbon */}
      <g>
        <defs>
          <clipPath id={`${uid}-cape-clip`}>
            <path d={capeSil} />
          </clipPath>
        </defs>
        <path d={rib1Sil} fill={FLINT_COLORS.capeTrim} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
        <path d={capeSil} fill={FLINT_COLORS.capeBase} />
        <g clipPath={`url(#${uid}-cape-clip)`}>
          <path d={capeLining} fill={FLINT_COLORS.capeShadow} />
          <path
            d={`M ${c0.x.toFixed(1)},${c0.y.toFixed(1)} Q ${(cMid.x + px * 14).toFixed(1)},${(cMid.y + py * 14).toFixed(1)} ${cTipNotch1.x.toFixed(1)},${cTipNotch1.y.toFixed(1)}`}
            fill="none"
            stroke={FLINT_COLORS.capeHighlight}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.55}
          />
          <path d={capeGoldTrim} fill="none" stroke={FLINT_COLORS.capeTrim} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
        </g>
        <path d={capeSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round" />
      </g>

      {/* 3. Back Leg + Front Leg (BOTH under tunic skirt & belt, 2-pass seamless cel-shaded limbs!) */}
      <WorldCelLimb
        id={`${uid}-bleg`}
        a={j.pelvis}
        b={j.kneeB}
        c={j.footB}
        rTop={12}
        rMid={10.2}
        rBot={8.6}
        baseFill={FLINT_COLORS.limbBackBase}
        shadowFill={FLINT_COLORS.limbBackShadow}
        facing={faceSign}
        endCap="foot"
        grounded={isGrounded}
      />
      <WorldCelLimb
        id={`${uid}-fleg`}
        a={j.pelvis}
        b={j.kneeF}
        c={j.footF}
        rTop={12.4}
        rMid={10.6}
        rBot={9}
        baseFill={FLINT_COLORS.limbBase}
        shadowFill={FLINT_COLORS.limbShadow}
        facing={faceSign}
        endCap="foot"
        grounded={isGrounded}
      />

      {/* 4. Back Arm */}
      <WorldCelLimb
        id={`${uid}-barm`}
        a={j.chest}
        b={j.elbowB}
        c={j.handB}
        rTop={9.6}
        rMid={8.2}
        rBot={7.2}
        baseFill={FLINT_COLORS.limbBackBase}
        shadowFill={FLINT_COLORS.limbBackShadow}
        facing={faceSign}
        cuffAtEnd
        endCap="hand"
      />

      {/* 5. Obsidian Tunic Torso + Belt + Gold Buckle + Purple Collar + Solar Gold Flame-Drop Head */}
      <g
        transform={`translate(${j.pelvis.x.toFixed(1)} ${j.pelvis.y.toFixed(1)}) rotate(${torsoAngleDeg.toFixed(1)}) scale(${(faceSign * torsoSx).toFixed(3)} ${torsoSy.toFixed(3)})`}
      >
        <defs>
          <clipPath id={`${uid}-tunic-clip`}>
            <path d={tunicBodySil} />
          </clipPath>
          <clipPath id={`${uid}-skirt-clip`}>
            <path d={tunicSkirtSil} />
          </clipPath>
          <clipPath id={`${uid}-collar-clip`}>
            <path d={collarScarfSil} />
          </clipPath>
        </defs>
        <path d={tunicSlitSil} fill={FLINT_COLORS.limbShadow} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
        <path d={tunicSkirtSil} fill={FLINT_COLORS.tunicBase} />
        <g clipPath={`url(#${uid}-skirt-clip)`}>
          <path d="M -38,-14 L -6,-14 L -8,32 L -38,32 Z" fill={FLINT_COLORS.tunicShadow} />
        </g>
        <path d={tunicSkirtSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />

        <path d={tunicBodySil} fill={FLINT_COLORS.tunicBase} />
        <g clipPath={`url(#${uid}-tunic-clip)`}>
          <path d="M -34,-94 L -6,-94 L -8,4 L -34,4 Z" fill={FLINT_COLORS.tunicShadow} />
          <path d="M 8,-74 L 20,-74 L 18,-22 L 8,-22 Z" fill={FLINT_COLORS.tunicHighlight} opacity={0.6} />
          <path d="M 22,-86 L 31,-76 L -22,-14 L -31,-24 Z" fill={FLINT_COLORS.strapBase} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
        </g>
        <path d={tunicBodySil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />

        <path d="M -27,-18 L 27,-18 L 26,-5 L -26,-5 Z" fill={FLINT_COLORS.beltBase} stroke={INK} strokeWidth={3.8} strokeLinejoin="round" />
        <path d="M -9,-20 L 11,-20 L 11,-3 L -9,-3 Z" fill={FLINT_COLORS.buckleGold} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
        <path d="M -3,-15 L 5,-15 L 5,-8 L -3,-8 Z" fill={FLINT_COLORS.tunicShadow} stroke={INK} strokeWidth={2} />

        <path d={collarScarfSil} fill={FLINT_COLORS.capeBase} />
        <g clipPath={`url(#${uid}-collar-clip)`}>
          <path d="M -40,-74 Q 0,-56 40,-74 L 40,-54 L -40,-54 Z" fill={FLINT_COLORS.capeShadow} opacity={0.78} />
          <path d="M -22,-80 Q 0,-68 22,-80" fill="none" stroke={FLINT_COLORS.capeHighlight} strokeWidth={3.4} strokeLinecap="round" opacity={0.7} />
        </g>
        <path d={collarScarfSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      </g>

      {/* Solar Gold Flame-Drop Head anchored cleanly at neck/chest (~1:3.5 stylized hero size!) */}
      <g
        transform={`translate(${j.chest.x.toFixed(1)} ${j.chest.y.toFixed(1)}) rotate(${headAngleDeg.toFixed(1)}) scale(${(faceSign * fScale * 0.94).toFixed(3)} 0.94)`}
      >
        <defs>
          <clipPath id={`${uid}-head-clip`}>
            <path d={headSil} />
          </clipPath>
        </defs>
        <path d={headSil} fill={FLINT_COLORS.headBase} />
        <g clipPath={`url(#${uid}-head-clip)`}>
          <path d="M -50,-42 C -32,-12 18,-6 40,-38 C 48,-52 46,-82 54,-82 L 54,10 L -50,10 Z" fill={FLINT_COLORS.headShadow} />
          <path
            d="M -30,-56 C -26,-75 -8,-84 8,-80 C 12,-79 10,-73 4,-74 C -9,-76 -21,-68 -24,-54 C -25,-50 -31,-51 -30,-56 Z"
            fill={FLINT_COLORS.headHighlight}
            opacity={0.85}
          />
        </g>
        <path d={headSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round" />
        <g transform="translate(0 -48)">
          <FlintExpression type={expression} />
        </g>
      </g>

      {/* 6. Blooming Rift Blade anchored strictly to `j.weaponHilt -> j.weaponEnd` (exact 0.0 px clashes!) */}
      <g
        transform={`translate(${j.weaponHilt.x.toFixed(1)} ${j.weaponHilt.y.toFixed(1)}) rotate(${bladeRotDeg.toFixed(2)}) scale(${bladeScale.toFixed(4)})`}
      >
        <RiftBlade uid={`${uid}-rb`} glow={swordGlow} />
      </g>

      {/* 7. Front Arm + Gripping Fist */}
      <WorldCelLimb
        id={`${uid}-farm`}
        a={j.chest}
        b={j.elbowF}
        c={j.handF}
        rTop={10}
        rMid={8.6}
        rBot={7.4}
        baseFill={FLINT_COLORS.limbBase}
        shadowFill={FLINT_COLORS.limbShadow}
        facing={faceSign}
        cuffAtEnd
        endCap="hand"
      />
    </g>
  );
};

/* ============================================================ MAIN MODULAR PUPPET: <FlintRig /> */
export type FlintRigProps = {
  /** World anchor X (center between feet) */
  x?: number;
  /** World anchor Y (ground contact plane at boot soles!) */
  y?: number;
  /** Camera angle: "side" (3/4 combat profile, default) or "front" (symmetrical front-facing view!) */
  view?: "side" | "front";
  /** Facing direction (+1 right, -1 left) */
  facing?: 1 | -1;
  /** Uniform scale multiplier */
  scale?: number;
  /** Squash & stretch factors around ground anchor */
  squashX?: number;
  squashY?: number;
  /** Declarative combat/animation pose */
  pose: FlintPose;
  /** Optional horizontal velocity (px/frame) for 3–4 frame delayed cape trail lag */
  velocityX?: number;
  /**
   * Optional ambient world wind velocity (px/s):
   *  - `> 0`: wind blows RIGHT (+X)
   *  - `< 0`: wind blows LEFT (-X)
   *  - `0`:   calm indoor air (cape hangs naturally down with gentle drape)
   *  - `undefined`: falls back to declarative `pose.capeFlow` (100% backward-compatible)
   */
  windX?: number;
  /** Disable subtle idle breathing if inspecting a frozen technical T-pose */
  enableIdle?: boolean;
  /** Unique SVG defs namespace for multiple simultaneous Flint instances */
  uid?: string;
};

const RAD = Math.PI / 180;

export const FlintRig: React.FC<FlintRigProps> = ({
  x = 0,
  y = 0,
  view = "side",
  facing = 1,
  scale = 1,
  squashX = 1,
  squashY = 1,
  pose,
  velocityX = 0,
  windX,
  enableIdle = true,
  uid = "flint-rig",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // 3.5-frame delayed time for organic cape secondary lag!
  const tLag = Math.max(0, (frame - 3.5) / fps);

  // Automatic secondary motion: subtle idle breathing (torso micro-bob + head micro-nod)
  const breathY = enableIdle ? Math.sin(t * 2.8) * 2.4 : 0;
  const breathHead = enableIdle ? Math.sin(t * 2.8 - 0.7) * 1.4 : 0;
  const breathArm = enableIdle ? Math.sin(t * 2.8 - 0.4) * 1.2 : 0;

  // Stylized ~1:3.5 Proportions (Feet sole = y 0; Standing head crown ≈ y -296; Flame tuft ≈ -326!)
  const HIP_Y = -114 + breathY;
  const TORSO_H = 88; // hip (-114) -> neck (-202)
  const SHOULDER_UP = 76; // hip -> shoulder height along torso spine
  const THIGH_L = 52;
  const SHIN_L = 50;
  const UARM_L = 48;
  const FARM_L = 44;

  const isFront = view === "front";

  // Compute exact shoulder & neck world-in-rig pivots after torsoLean so arms & cape NEVER detach!
  // True 3/4 Anatomy:
  //  - In `front` view: back-arm = viewer's LEFT (-24), front-arm = viewer's RIGHT (+24)
  //  - In `side` (3/4 facing right) view:
  //      * front-arm (near-camera arm) attaches at the LEFT edge of the torso (-21) under the purple collar!
  //      * back-arm  (far-camera arm)  attaches at the RIGHT edge of the torso (+21) behind the torso!
  const leanRad = pose.torsoLean * RAD;
  const sinL = Math.sin(leanRad);
  const cosL = Math.cos(leanRad);
  const neckX = sinL * TORSO_H;
  const neckY = HIP_Y - cosL * TORSO_H;
  const backShoulderOffset = isFront ? -24 : 21;
  const frontShoulderOffset = isFront ? 24 : -21;
  const backShoulderX = sinL * SHOULDER_UP + cosL * backShoulderOffset;
  const backShoulderY = HIP_Y - cosL * SHOULDER_UP + sinL * backShoulderOffset;
  const frontShoulderX = sinL * SHOULDER_UP + cosL * frontShoulderOffset;
  const frontShoulderY = HIP_Y - cosL * SHOULDER_UP + sinL * frontShoulderOffset;

  // Hip anchor offsets (symmetrical wide stance in front view, 3/4 depth separation in side view)
  const backHipX = isFront ? -14 : -11;
  const frontHipX = isFront ? 14 : 11;

  // Automatic level-boot ankle angles unless explicitly overridden
  const frontAnkle = pose.frontAnkle ?? -(pose.frontHip + pose.frontKnee);
  const backAnkle = pose.backAnkle ?? -(pose.backHip + pose.backKnee);

  // 2–3 Bézier wave points for tattered Arcane Violet cape (3.5-frame lagged flutter + directional windX & velocityX!)
  // Convention for `capeDirX` in Flint's local facing space:
  //   - negative = streaming BACKWARD (-X behind Flint's back)
  //   - zero     = calm indoor air (hangs naturally downward)
  //   - positive = billowing FORWARD (+X in tailwind direction!)
  const hasWind = windX !== undefined;
  const relAirWorldX = hasWind ? windX - velocityX * fps : 0;
  const capeDirX = hasWind
    ? clamp((relAirWorldX * facing) / 85, -1.75, 1.75)
    : -clamp(pose.capeFlow + clamp(-velocityX * facing * 0.04, -0.5, 1.4), -1.6, 1.8);
  const windMag = Math.abs(capeDirX);
  const flutterAmp = hasWind ? (enableIdle ? 1.6 + windMag * 7.2 : 0) : 6 + windMag * 5;

  const w1 = Math.sin(tLag * (5.8 + windMag * 2.4)) * flutterAmp;
  const w2 = Math.cos(tLag * (7.2 + windMag * 2.8) + 0.9) * (flutterAmp * 1.15);
  const w3 = Math.sin(tLag * (8.8 + windMag * 3.1) + 1.8) * (flutterAmp * 0.95);

  const sweepX = hasWind ? -16 + capeDirX * 102 : -32 + capeDirX * 88;
  const dropY = 184 - Math.min(64, windMag * 34); // lifts naturally as wind strength rises in EITHER direction!
  const spreadOut = 42 + windMag * 18;

  // Outer tattered cape silhouette (local (0,0) = neck/shoulder pivot!)
  const capeTipBack = { x: sweepX - spreadOut + w2 * 0.8, y: dropY - 10 + w1 * 0.6 };
  const capeNotch1 = { x: sweepX - spreadOut * 0.45 + w3 * 0.5, y: dropY - 28 + w2 * 0.4 };
  const capeTipMid = { x: sweepX + 4 + w1 * 0.7, y: dropY + 8 + w3 * 0.5 };
  const capeNotch2 = { x: sweepX + spreadOut * 0.55 + w2 * 0.4, y: dropY - 22 + w1 * 0.4 };
  const capeTipFront = {
    x: hasWind ? sweepX + spreadOut + w3 * 0.5 : Math.max(-8, sweepX + spreadOut * 1.15) + w3 * 0.5,
    y: dropY - 6 + w2 * 0.5,
  };

  const backCtrlX = hasWind ? -24 + capeDirX * 42 : -44 + capeDirX * 36;
  const frontCtrlX = hasWind ? 18 + Math.max(0, capeDirX) * 44 : 18 + Math.max(0, capeDirX) * 18;

  const capeSil = [
    "M -18,-6",
    `C ${backCtrlX.toFixed(1)},${(dropY * 0.34 + w1).toFixed(1)} ${(sweepX - spreadOut * 0.85 + w2).toFixed(1)},${(dropY * 0.72).toFixed(1)} ${capeTipBack.x.toFixed(1)},${capeTipBack.y.toFixed(1)}`,
    `L ${capeNotch1.x.toFixed(1)},${capeNotch1.y.toFixed(1)}`,
    `L ${capeTipMid.x.toFixed(1)},${capeTipMid.y.toFixed(1)}`,
    `L ${capeNotch2.x.toFixed(1)},${capeNotch2.y.toFixed(1)}`,
    `L ${capeTipFront.x.toFixed(1)},${capeTipFront.y.toFixed(1)}`,
    `C ${frontCtrlX.toFixed(1)},${(dropY * 0.55 + w2 * 0.4).toFixed(1)} 20,24 16,-4`,
    "Z",
  ].join(" ");

  // Dark Arcane Violet inner lining (`#4C1D95`) visible behind & inside the cape fold!
  const capeLining = [
    "M -12,0",
    `Q ${(sweepX * 0.35 + 10).toFixed(1)},${(dropY * 0.52).toFixed(1)} ${capeTipMid.x.toFixed(1)},${capeTipMid.y.toFixed(1)}`,
    `L ${capeNotch2.x.toFixed(1)},${capeNotch2.y.toFixed(1)}`,
    `L ${capeTipFront.x.toFixed(1)},${capeTipFront.y.toFixed(1)}`,
    `C ${frontCtrlX.toFixed(1)},${(dropY * 0.52).toFixed(1)} 18,22 14,-2`,
    "Z",
  ].join(" ");

  // Gold hem trim band running along the tattered bottom edge
  const capeGoldTrim = [
    `M ${capeTipBack.x.toFixed(1)},${capeTipBack.y.toFixed(1)}`,
    `L ${capeNotch1.x.toFixed(1)},${capeNotch1.y.toFixed(1)}`,
    `L ${capeTipMid.x.toFixed(1)},${capeTipMid.y.toFixed(1)}`,
    `L ${capeNotch2.x.toFixed(1)},${capeNotch2.y.toFixed(1)}`,
    `L ${capeTipFront.x.toFixed(1)},${capeTipFront.y.toFixed(1)}`,
  ].join(" ");

  // Twin flowing collar ribbons (physically follow wind direction — hang softly when calm, stream with windX!)
  const rib1X = hasWind ? (windMag < 0.14 ? -22 : capeDirX * 76) + w2 * 0.8 : -64 + capeDirX * 42 + w2;
  const rib1Y = hasWind ? 52 - Math.min(44, windMag * 32) + w1 : 12 + capeDirX * 14 + w1;
  const rib1MidX = rib1X * 0.52;
  const rib1MidY = rib1Y * 0.45 + w1 * 0.5;
  const rib1AnchorX = rib1X >= 0 ? 12 : -14;
  const rib1Sil = `M ${rib1AnchorX},-4 Q ${rib1MidX.toFixed(1)},${(rib1MidY - 4).toFixed(1)} ${rib1X.toFixed(1)},${rib1Y.toFixed(1)} L ${(rib1X + (rib1X >= 0 ? -7 : 8)).toFixed(1)},${(rib1Y + 9).toFixed(1)} Q ${rib1MidX.toFixed(1)},${(rib1MidY + 6).toFixed(1)} ${rib1AnchorX >= 0 ? 8 : -10},4 Z`;

  const rib2X = hasWind ? (windMag < 0.14 ? -14 : capeDirX * 62) + w3 * 0.8 : -54 + capeDirX * 36 + w3;
  const rib2Y = hasWind ? 66 - Math.min(42, windMag * 28) + w2 : 34 + capeDirX * 8 + w2;
  const rib2End = { x: rib2X, y: rib2Y };
  const rib2MidX = rib2X * 0.52;
  const rib2MidY = rib2Y * 0.52 + w2 * 0.5;
  const rib2AnchorX = rib2X >= 0 ? 10 : -12;
  const rib2TipSign = rib2X >= 0 ? -1 : 1;
  const rib2Sil = `M ${rib2AnchorX},2 Q ${rib2MidX.toFixed(1)},${(rib2MidY - 2).toFixed(1)} ${rib2X.toFixed(1)},${rib2Y.toFixed(1)} L ${(rib2X + rib2TipSign * 9).toFixed(1)},${(rib2Y + 7).toFixed(1)} Q ${rib2MidX.toFixed(1)},${(rib2MidY + 7).toFixed(1)} ${rib2AnchorX >= 0 ? 6 : -8},10 Z`;

  // Compact, iconic Flame-Drop Head Silhouette matching Flint's T-Pose Character Sheet (Ø ~90px, compact curved tuft!)
  const headSil =
    "M -18,-86 C -26,-96 -28,-105 -25,-111 C -15,-108 -5,-99 3,-89 C 8,-94 14,-97 18,-98 C 17,-91 21,-85 27,-80 C 41,-70 46,-54 45,-38 C 43,-16 24,-2 0,-2 C -25,-2 -45,-20 -45,-46 C -45,-64 -35,-78 -18,-86 Z";

  // Obsidian Tunic Closed Silhouettes (local (0,0) = hip pivot!)
  const tunicBodySil =
    "M -28,-84 C -10,-90 10,-90 28,-84 L 25,-6 C 10,-2 -10,-2 -25,-6 Z";
  const tunicSkirtSil =
    "M -25,-12 L 25,-12 L 33,24 C 24,28 14,28 8,25 L 0,6 L -8,25 C -14,28 -24,28 -33,24 Z";
  const tunicSlitSil = "M -11,22 L 0,2 L 11,22 Z";
  const collarScarfSil =
    "M -34,-84 C -24,-97 24,-97 34,-84 C 36,-75 24,-62 0,-60 C -24,-62 -36,-75 -34,-84 Z";

  // Front-View Tattered Arcane Violet Cape (symmetrical when calm; sweeps dynamically LEFT/RIGHT with crosswind `windX`!)
  const fShift = hasWind ? capeDirX * 64 : 0;
  const fLift = hasWind ? Math.min(36, windMag * 22) : 0;
  const frontWave = enableIdle ? Math.sin(tLag * (4.5 + windMag * 2.5)) * (hasWind ? 2.5 + windMag * 5.5 : 4) : 0;
  const frontCapeSil = [
    "M -30,-4",
    `C ${(-62 + fShift * 0.35).toFixed(1)},48 ${(-84 + fShift * 0.72).toFixed(1)},${(112 - fLift * 0.5).toFixed(1)} ${(-84 + fShift + frontWave).toFixed(1)},${(168 - fLift).toFixed(1)}`,
    `L ${(-72 + fShift * 0.96 + frontWave * 0.7).toFixed(1)},${(178 - fLift * 0.9).toFixed(1)}`,
    `L ${(-52 + fShift * 0.88 + frontWave * 0.5).toFixed(1)},${(152 - fLift * 0.8).toFixed(1)}`,
    `L ${(-30 + fShift * 0.82 + frontWave * 0.3).toFixed(1)},${(172 - fLift * 0.75).toFixed(1)}`,
    `L ${(fShift * 0.76).toFixed(1)},${(154 - fLift * 0.7).toFixed(1)}`,
    `L ${(30 + fShift * 0.82 - frontWave * 0.3).toFixed(1)},${(172 - fLift * 0.75).toFixed(1)}`,
    `L ${(52 + fShift * 0.88 - frontWave * 0.5).toFixed(1)},${(152 - fLift * 0.8).toFixed(1)}`,
    `L ${(72 + fShift * 0.96 - frontWave * 0.7).toFixed(1)},${(178 - fLift * 0.9).toFixed(1)}`,
    `L ${(84 + fShift - frontWave).toFixed(1)},${(168 - fLift).toFixed(1)}`,
    `C ${(84 + fShift * 0.72).toFixed(1)},${(112 - fLift * 0.5).toFixed(1)} ${(62 + fShift * 0.35).toFixed(1)},48 30,-4`,
    "Z",
  ].join(" ");
  const frontCapeInner = [
    "M -22,6",
    `C ${(-48 + fShift * 0.38).toFixed(1)},66 ${(-62 + fShift * 0.75).toFixed(1)},${(120 - fLift * 0.5).toFixed(1)} ${(-66 + fShift * 0.92).toFixed(1)},${(170 - fLift * 0.9).toFixed(1)}`,
    `L ${(-52 + fShift * 0.88).toFixed(1)},${(152 - fLift * 0.8).toFixed(1)}`,
    `L ${(-30 + fShift * 0.82).toFixed(1)},${(172 - fLift * 0.75).toFixed(1)}`,
    `L ${(fShift * 0.76).toFixed(1)},${(154 - fLift * 0.7).toFixed(1)}`,
    `L ${(30 + fShift * 0.82).toFixed(1)},${(172 - fLift * 0.75).toFixed(1)}`,
    `L ${(52 + fShift * 0.88).toFixed(1)},${(152 - fLift * 0.8).toFixed(1)}`,
    `L ${(66 + fShift * 0.92).toFixed(1)},${(170 - fLift * 0.9).toFixed(1)}`,
    `C ${(62 + fShift * 0.75).toFixed(1)},${(120 - fLift * 0.5).toFixed(1)} ${(48 + fShift * 0.38).toFixed(1)},66 22,6`,
    "Z",
  ].join(" ");
  const frontCapeGoldTrim = [
    `M -28,2 C ${(-58 + fShift * 0.35).toFixed(1)},52 ${(-78 + fShift * 0.72).toFixed(1)},${(112 - fLift * 0.5).toFixed(1)} ${(-79 + fShift + frontWave).toFixed(1)},${(167 - fLift).toFixed(1)}`,
    `L ${(-71 + fShift * 0.96 + frontWave * 0.7).toFixed(1)},${(174 - fLift * 0.9).toFixed(1)}`,
    `M 28,2 C ${(58 + fShift * 0.35).toFixed(1)},52 ${(78 + fShift * 0.72).toFixed(1)},${(112 - fLift * 0.5).toFixed(1)} ${(79 + fShift - frontWave).toFixed(1)},${(167 - fLift).toFixed(1)}`,
    `L ${(71 + fShift * 0.96 - frontWave * 0.7).toFixed(1)},${(174 - fLift * 0.9).toFixed(1)}`,
  ].join(" ");

  const backLimbBase = isFront ? FLINT_COLORS.limbBase : FLINT_COLORS.limbBackBase;
  const backLimbShadow = isFront ? FLINT_COLORS.limbShadow : FLINT_COLORS.limbBackShadow;

  const frontLegNode = (
    <g id="front-leg" transform={`translate(${frontHipX} ${HIP_Y.toFixed(1)}) rotate(${pose.frontHip.toFixed(2)})`}>
      <path d={limbSilhouettePath(THIGH_L, 12.8, 11, 1.6)} fill="none" stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
      <g transform={`translate(0 ${THIGH_L}) rotate(${pose.frontKnee.toFixed(2)})`}>
        <path d={limbSilhouettePath(SHIN_L, 11, 9.4, 1.2)} fill="none" stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
      </g>
      <LimbFillAndShade
        id={`${uid}-f-thigh`}
        len={THIGH_L}
        rTop={12.8}
        rBot={11}
        baseFill={FLINT_COLORS.limbBase}
        shadowFill={FLINT_COLORS.limbShadow}
        midBulge={1.6}
      />
      <g id="front-knee" transform={`translate(0 ${THIGH_L}) rotate(${pose.frontKnee.toFixed(2)})`}>
        <LimbFillAndShade
          id={`${uid}-f-shin`}
          len={SHIN_L}
          rTop={11}
          rBot={9.4}
          baseFill={FLINT_COLORS.limbBase}
          shadowFill={FLINT_COLORS.limbShadow}
          midBulge={1.2}
        />
        <g id="front-ankle" transform={`translate(0 ${SHIN_L}) rotate(${frontAnkle.toFixed(2)})`}>
          <FlintFoot id={`${uid}-f-foot`} baseFill={FLINT_COLORS.limbBase} shadowFill={FLINT_COLORS.limbShadow} />
        </g>
      </g>
    </g>
  );

  // Compute organic wrist & finger follow-through lag from horizontal motion & arm swing
  const handTime = enableIdle ? t : 0;
  const frontSwingLag = clamp(velocityX * facing * 0.035 + (pose.frontShoulder - 14) * 0.012, -1, 1);
  const backSwingLag = clamp(velocityX * facing * 0.035 + (pose.backShoulder + 18) * 0.012, -1, 1);
  const frontHandMirror = isFront ? -1 : 1;
  const backHandMirror = isFront ? 1 : -1;
  const frontWristRot = pose.showSword === false && enableIdle ? Math.sin(tLag * 2.8) * 3.5 - frontSwingLag * 7 : 0;
  const backWristRot = enableIdle ? Math.sin(tLag * 2.8 + 1.6) * 3.5 - backSwingLag * 7 : 0;

  const frontArmNode = (
    <g
      id="front-arm"
      transform={`translate(${frontShoulderX.toFixed(1)} ${frontShoulderY.toFixed(1)}) rotate(${(pose.frontShoulder - breathArm).toFixed(2)})`}
    >
      <path d={limbSilhouettePath(UARM_L, 10.5, 9)} fill="none" stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
      <g transform={`translate(0 ${UARM_L}) rotate(${pose.frontElbow.toFixed(2)})`}>
        <path d={limbSilhouettePath(FARM_L, 9, 7.8)} fill="none" stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
      </g>
      <LimbFillAndShade
        id={`${uid}-f-uarm`}
        len={UARM_L}
        rTop={10.5}
        rBot={9}
        baseFill={FLINT_COLORS.limbBase}
        shadowFill={FLINT_COLORS.limbShadow}
      />
      <g id="front-elbow" transform={`translate(0 ${UARM_L}) rotate(${pose.frontElbow.toFixed(2)})`}>
        <LimbFillAndShade
          id={`${uid}-f-farm`}
          len={FARM_L}
          rTop={9}
          rBot={7.8}
          baseFill={FLINT_COLORS.limbBase}
          shadowFill={FLINT_COLORS.limbShadow}
          cuffAtEnd
        />
        <g id="front-hand" transform={`translate(0 ${FARM_L})`}>
          {pose.showSword !== false ? (
            <g transform={`translate(2 4) rotate(${(90 + (pose.swordAngle ?? 0)).toFixed(2)})`}>
              <RiftBlade uid={`${uid}-sword`} glow={pose.swordGlow} />
            </g>
          ) : null}
          <g transform={`rotate(${frontWristRot.toFixed(2)}) scale(${frontHandMirror} 1)`}>
            <FlintHand
              id={`${uid}-f-hand`}
              baseFill={FLINT_COLORS.limbBase}
              shadowFill={FLINT_COLORS.limbShadow}
              open={pose.openHands}
              gesture={pose.frontHandGesture}
              t={handTime}
              swingLag={frontSwingLag}
              phase={0}
            />
          </g>
        </g>
      </g>
    </g>
  );

  return (
    <g
      id="root"
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(facing * scale * squashX).toFixed(4)} ${(scale * squashY).toFixed(4)})`}
    >
      {/* ========================= LAYER 1: CAPE BACK (pivots at tilted neck/shoulders!) ========================= */}
      <g id="cape-back" transform={`translate(${neckX.toFixed(1)} ${neckY.toFixed(1)})`}>
        {isFront ? (
          <g>
            <defs>
              <clipPath id={`${uid}-fcape-clip`}>
                <path d={frontCapeSil} />
              </clipPath>
            </defs>
            {/* Broad symmetrical tattered cape framing BOTH sides of Flint (exact FRONT T-Pose sheet!) */}
            <path d={frontCapeSil} fill={FLINT_COLORS.capeBase} />
            <g clipPath={`url(#${uid}-fcape-clip)`}>
              {/* Deep dark-violet inner cape lining visible behind legs */}
              <path d={frontCapeInner} fill={FLINT_COLORS.capeShadow} />
              {/* Crisp violet highlights on outer flared side folds */}
              <path d="M -36,16 C -60,68 -74,116 -74,160" fill="none" stroke={FLINT_COLORS.capeHighlight} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
              <path d="M 36,16 C 60,68 74,116 74,160" fill="none" stroke={FLINT_COLORS.capeHighlight} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
              {/* Signature Solar Gold trim edging both outer cape flanks */}
              <path d={frontCapeGoldTrim} fill="none" stroke={FLINT_COLORS.capeTrim} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <path d={frontCapeSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <defs>
              <clipPath id={`${uid}-cape-clip`}>
                <path d={capeSil} />
              </clipPath>
            </defs>
            {/* Twin flowing gold-trimmed collar ribbons */}
            <path d={rib1Sil} fill={FLINT_COLORS.capeTrim} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
            <path d={rib2Sil} fill={FLINT_COLORS.capeBase} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
            <path
              d={`M ${(rib2End.x + rib2TipSign * 14).toFixed(1)},${(rib2End.y - 3).toFixed(1)} L ${rib2End.x.toFixed(1)},${rib2End.y.toFixed(1)} L ${(rib2End.x + rib2TipSign * 9).toFixed(1)},${(rib2End.y + 7).toFixed(1)} Z`}
              fill={FLINT_COLORS.capeTrim}
            />

            {/* Broad Tattered Arcane Violet Cape: Base -> Clipped Lining & Folds -> Gold Hem Trim -> Rift Void Outline */}
            <path d={capeSil} fill={FLINT_COLORS.capeBase} />
            <g clipPath={`url(#${uid}-cape-clip)`}>
              <path d={capeLining} fill={FLINT_COLORS.capeShadow} />
              <path
                d={`M -16,0 Q ${(sweepX * 0.55 - 18).toFixed(1)},${(dropY * 0.5).toFixed(1)} ${capeNotch1.x.toFixed(1)},${capeNotch1.y.toFixed(1)} L ${capeTipBack.x.toFixed(1)},${capeTipBack.y.toFixed(1)} Z`}
                fill={FLINT_COLORS.capeShadow}
                opacity={0.45}
              />
              <path
                d={`M -10,6 Q ${(sweepX * 0.45 - 6).toFixed(1)},${(dropY * 0.45).toFixed(1)} ${capeTipMid.x.toFixed(1)},${(capeTipMid.y - 16).toFixed(1)}`}
                fill="none"
                stroke={FLINT_COLORS.capeHighlight}
                strokeWidth={4.2}
                strokeLinecap="round"
                opacity={0.55}
              />
              <path d={capeGoldTrim} fill="none" stroke={FLINT_COLORS.capeTrim} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
            </g>
            <path d={capeSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round" />
          </g>
        )}
      </g>

      {/* ========================= LAYER 2: BACK / LEFT LEG (emerge cleanly under tunic skirt!) ========================= */}
      <g id="back-leg" transform={`translate(${backHipX} ${HIP_Y.toFixed(1)}) rotate(${pose.backHip.toFixed(2)})`}>
        <path d={limbSilhouettePath(THIGH_L, 12.5, 10.8, 1.4)} fill="none" stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
        <g transform={`translate(0 ${THIGH_L}) rotate(${pose.backKnee.toFixed(2)})`}>
          <path d={limbSilhouettePath(SHIN_L, 10.8, 9.2, 1)} fill="none" stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
        </g>
        <LimbFillAndShade
          id={`${uid}-b-thigh`}
          len={THIGH_L}
          rTop={12.5}
          rBot={10.8}
          baseFill={backLimbBase}
          shadowFill={backLimbShadow}
          midBulge={1.4}
        />
        <g id="back-knee" transform={`translate(0 ${THIGH_L}) rotate(${pose.backKnee.toFixed(2)})`}>
          <LimbFillAndShade
            id={`${uid}-b-shin`}
            len={SHIN_L}
            rTop={10.8}
            rBot={9.2}
            baseFill={backLimbBase}
            shadowFill={backLimbShadow}
            midBulge={1}
          />
          <g id="back-ankle" transform={`translate(0 ${SHIN_L}) rotate(${backAnkle.toFixed(2)}) scale(${isFront ? -1 : 1} 1)`}>
            <FlintFoot id={`${uid}-b-foot`} baseFill={backLimbBase} shadowFill={backLimbShadow} />
          </g>
        </g>
      </g>

      {/* ========================= LAYER 2B: FRONT / RIGHT LEG (also cleanly under tunic skirt & belt!) ========================= */}
      {frontLegNode}

      {/* ========================= LAYER 3: BACK / LEFT ARM ========================= */}
      <g
        id="back-arm"
        transform={`translate(${backShoulderX.toFixed(1)} ${backShoulderY.toFixed(1)}) rotate(${(pose.backShoulder + breathArm).toFixed(2)})`}
      >
        <path d={limbSilhouettePath(UARM_L, 10.2, 8.8)} fill="none" stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
        <g transform={`translate(0 ${UARM_L}) rotate(${pose.backElbow.toFixed(2)})`}>
          <path d={limbSilhouettePath(FARM_L, 8.8, 7.6)} fill="none" stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
        </g>
        <LimbFillAndShade
          id={`${uid}-b-uarm`}
          len={UARM_L}
          rTop={10.2}
          rBot={8.8}
          baseFill={backLimbBase}
          shadowFill={backLimbShadow}
        />
        <g id="back-elbow" transform={`translate(0 ${UARM_L}) rotate(${pose.backElbow.toFixed(2)})`}>
          <LimbFillAndShade
            id={`${uid}-b-farm`}
            len={FARM_L}
            rTop={8.8}
            rBot={7.6}
            baseFill={backLimbBase}
            shadowFill={backLimbShadow}
            cuffAtEnd
          />
          <g transform={`translate(0 ${FARM_L}) rotate(${backWristRot.toFixed(2)}) scale(${backHandMirror} 1)`}>
            <FlintHand
              id={`${uid}-b-hand`}
              baseFill={backLimbBase}
              shadowFill={backLimbShadow}
              open={pose.openHands}
              gesture={pose.backHandGesture}
              t={handTime}
              swingLag={backSwingLag}
              phase={1.7}
            />
          </g>
        </g>
      </g>

      {/* In Front View, BOTH arms emerge symmetrically from underneath the torso & purple collar scarf! */}
      {isFront ? frontArmNode : null}

      {/* ========================= LAYER 4: TORSO (Hip Pivot) + HEAD (Neck Pivot) ========================= */}
      <g id="torso" transform={`translate(0 ${HIP_Y.toFixed(1)}) rotate(${pose.torsoLean.toFixed(2)})`}>
        <defs>
          <clipPath id={`${uid}-tunic-clip`}>
            <path d={tunicBodySil} />
          </clipPath>
          <clipPath id={`${uid}-skirt-clip`}>
            <path d={tunicSkirtSil} />
          </clipPath>
          <clipPath id={`${uid}-collar-clip`}>
            <path d={collarScarfSil} />
          </clipPath>
        </defs>

        {/* Split Tunic Bottom Skirt with Inner Lighter Slit */}
        <path d={tunicSlitSil} fill={FLINT_COLORS.limbShadow} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
        <path d={tunicSkirtSil} fill={FLINT_COLORS.tunicBase} />
        <g clipPath={`url(#${uid}-skirt-clip)`}>
          <path d="M -38,-14 L -6,-14 L -8,32 L -38,32 Z" fill={FLINT_COLORS.tunicShadow} />
        </g>
        <path d={tunicSkirtSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />

        {/* Obsidian Tunic Chest: Base -> Side Shadow + Diagonal Baldric Strap + Highlight -> Contour */}
        <path d={tunicBodySil} fill={FLINT_COLORS.tunicBase} />
        <g clipPath={`url(#${uid}-tunic-clip)`}>
          {/* Left-side cel shadow */}
          <path d="M -34,-94 L -6,-94 L -8,4 L -34,4 Z" fill={FLINT_COLORS.tunicShadow} />
          {/* Right-chest subtle highlight */}
          <path d="M 8,-74 L 20,-74 L 18,-22 L 8,-22 Z" fill={FLINT_COLORS.tunicHighlight} opacity={0.6} />
          {/* Diagonal Leather Chest Strap (closed polygon, exact Character Sheet placement!) */}
          <path
            d="M 22,-86 L 31,-76 L -22,-14 L -31,-24 Z"
            fill={FLINT_COLORS.strapBase}
            stroke={INK}
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          <path d="M 18,-78 L -24,-25 L -21,-22 L 21,-75 Z" fill="#534970" opacity={0.55} />
        </g>
        <path d={tunicBodySil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />

        {/* Waist Belt + Signature Solar Gold Buckle */}
        <path
          d="M -27,-18 L 27,-18 L 26,-5 L -26,-5 Z"
          fill={FLINT_COLORS.beltBase}
          stroke={INK}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
        <path
          d="M -9,-20 L 11,-20 L 11,-3 L -9,-3 Z"
          fill={FLINT_COLORS.buckleGold}
          stroke={INK}
          strokeWidth={3.4}
          strokeLinejoin="round"
        />
        <path d="M -3,-15 L 5,-15 L 5,-8 L -3,-8 Z" fill={FLINT_COLORS.tunicShadow} stroke={INK} strokeWidth={2} />
      </g>

      {/* In 3/4 Side View, Near Arm + Rift Blade sit cleanly in front of the tunic side & chest,
          while tucking naturally UNDERNEATH the draped purple collar scarf! */}
      {!isFront ? frontArmNode : null}

      {/* ========================= LAYER 5: DRAPED PURPLE COLLAR SCARF + SOLAR GOLD HEAD ========================= */}
      <g id="collar-and-head" transform={`translate(0 ${HIP_Y.toFixed(1)}) rotate(${pose.torsoLean.toFixed(2)})`}>
        {/* Draped Arcane Violet Collar Scarf wrapping cleanly OVER both shoulder tops */}
        <path d={collarScarfSil} fill={FLINT_COLORS.capeBase} />
        <g clipPath={`url(#${uid}-collar-clip)`}>
          <path d="M -40,-74 Q 0,-56 40,-74 L 40,-54 L -40,-54 Z" fill={FLINT_COLORS.capeShadow} opacity={0.78} />
          <path
            d="M -22,-80 Q 0,-68 22,-80"
            fill="none"
            stroke={FLINT_COLORS.capeHighlight}
            strokeWidth={3.4}
            strokeLinecap="round"
            opacity={0.7}
          />
          <path d="M -24,-73 Q 0,-61 24,-73" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" opacity={0.55} />
        </g>
        <path d={collarScarfSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />

        {/* -------- HEAD (Child of Torso, pivots directly at Neck `(0, -88)`) -------- */}
        <g id="head" transform={`translate(0 ${-TORSO_H}) rotate(${(pose.headTilt + breathHead).toFixed(2)})`}>
          <defs>
            <clipPath id={`${uid}-head-clip`}>
              <path d={headSil} />
            </clipPath>
          </defs>
          {/* Layer 1: Solar Gold Base */}
          <path d={headSil} fill={FLINT_COLORS.headBase} />
          {/* Layer 2: Clipped Lower Crescent Cel-Shadow (`#E88A00`) + Glossy Top-Left Highlight (`#FFF3B0`) */}
          <g clipPath={`url(#${uid}-head-clip)`}>
            <path
              d="M -50,-42 C -32,-12 18,-6 40,-38 C 48,-52 46,-82 54,-82 L 54,10 L -50,10 Z"
              fill={FLINT_COLORS.headShadow}
            />
            {/* Top-left glossy highlight crescent */}
            <path
              d="M -30,-56 C -26,-75 -8,-84 8,-80 C 12,-79 10,-73 4,-74 C -9,-76 -21,-68 -24,-54 C -25,-50 -31,-51 -30,-56 Z"
              fill={FLINT_COLORS.headHighlight}
              opacity={0.85}
            />
            {/* Flame tuft bright rim */}
            <path
              d="M -25,-113 C -18,-108 -10,-100 -5,-92"
              fill="none"
              stroke={FLINT_COLORS.headHighlight}
              strokeWidth={3.2}
              strokeLinecap="round"
              opacity={0.75}
            />
          </g>
          {/* Layer 3: Uniform Outer Rift Void Contour */}
          <path d={headSil} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round" />

          {/* Swappable Character-Sheet Expression (dead-center on x=0 in front view, 3/4 forward in side view!) */}
          <g transform={`translate(${isFront ? -12 : 0} -48)`}>
            <FlintExpression type={pose.expression} />
          </g>
        </g>
      </g>
    </g>
  );
};
