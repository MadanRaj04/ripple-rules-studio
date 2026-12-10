import React from "react";

export type HandPose = "open" | "point" | "grip" | "fist";

export type HandPt = { x: number; y: number };

export type HandAnchor = {
  /** prop-attachment point in figure space */
  x: number;
  y: number;
  /** forearm orientation in degrees (0 = +x, 90 = +y) */
  angleDeg: number;
};

const forearmAngle = (elbow: HandPt, hand: HandPt) => (Math.atan2(hand.y - elbow.y, hand.x - elbow.x) * 180) / Math.PI;

/** Local prop-attachment offset (in hand-aligned coordinates: +x along forearm, +y palm side). */
const ANCHOR_LOCAL: Record<HandPose, { x: number; y: number }> = {
  open: { x: 10, y: -2 },
  point: { x: 18, y: -2 },
  grip: { x: 9, y: 2 },
  fist: { x: 8, y: 0 },
};

/**
 * Single prop-attachment anchor point aligned to forearm angle (for phones, spoons, notes, alarms, tools).
 */
export const handAnchor = (elbow: HandPt, hand: HandPt, pose: HandPose = "grip"): HandAnchor => {
  const angleDeg = forearmAngle(elbow, hand);
  const rad = (angleDeg * Math.PI) / 180;
  const loc = ANCHOR_LOCAL[pose];
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    x: hand.x + loc.x * c - loc.y * s,
    y: hand.y + loc.x * s + loc.y * c,
    angleDeg,
  };
};

type Rim = { dx: number; dy: number; color: string; op: number } | null;

const handShape = (pose: HandPose, fill: string, strokeColor: string, keyPrefix: string) => {
  switch (pose) {
    case "open":
      return (
        <g key={keyPrefix}>
          {/* palm */}
          <ellipse cx={6} cy={0} rx={7.5} ry={6.5} fill={fill} />
          {/* thumb */}
          <path d="M 4 -4 L 11 -11.5" stroke={fill} strokeWidth={4.2} strokeLinecap="round" />
          {/* splayed fingers */}
          <path d="M 10 -4 L 20 -7.5" stroke={fill} strokeWidth={3.6} strokeLinecap="round" />
          <path d="M 11 -1 L 22 -1.5" stroke={fill} strokeWidth={3.6} strokeLinecap="round" />
          <path d="M 10.5 2.5 L 21 4" stroke={fill} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M 8.5 5.2 L 17.5 8.5" stroke={fill} strokeWidth={3.2} strokeLinecap="round" />
        </g>
      );
    case "point":
      return (
        <g key={keyPrefix}>
          {/* compact closed palm */}
          <ellipse cx={6} cy={1} rx={7.5} ry={6.8} fill={fill} />
          {/* thumb tucked up */}
          <path d="M 4 -4 L 10 -9.5" stroke={fill} strokeWidth={4} strokeLinecap="round" />
          {/* extended index finger */}
          <path d="M 9 -3 L 24 -3.2" stroke={fill} strokeWidth={4} strokeLinecap="round" />
          {/* curled lower fingers */}
          <path d="M 10 2.5 Q 13 4.5 9.5 6.8" stroke={strokeColor} strokeOpacity={0.28} strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>
      );
    case "grip":
      return (
        <g key={keyPrefix}>
          {/* palm base */}
          <ellipse cx={5} cy={0.5} rx={7} ry={6.8} fill={fill} />
          {/* opposing thumb arc */}
          <path d="M 4 -5.5 Q 12 -10 15.5 -4.5" stroke={fill} strokeWidth={4.2} fill="none" strokeLinecap="round" />
          {/* curled grip fingers */}
          <path d="M 7 6.5 Q 16 7.5 16 1.5" stroke={fill} strokeWidth={4.6} fill="none" strokeLinecap="round" />
          {/* inner grip crease */}
          <path d="M 9 1.5 Q 12.5 2 12.5 -1" stroke={strokeColor} strokeOpacity={0.22} strokeWidth={1.8} fill="none" strokeLinecap="round" />
        </g>
      );
    case "fist":
    default:
      return (
        <g key={keyPrefix}>
          <rect x={-2} y={-8} width={17} height={16} rx={7.5} fill={fill} />
          {/* thumb wrapped across knuckles */}
          <path d="M 2 -6.5 Q 9 -6.5 11.5 -1" stroke={strokeColor} strokeOpacity={0.26} strokeWidth={2.2} fill="none" strokeLinecap="round" />
          <path d="M 11 2.5 L 14 2.5" stroke={strokeColor} strokeOpacity={0.2} strokeWidth={1.8} strokeLinecap="round" />
        </g>
      );
  }
};

/**
 * Articulated SVG hand aligned to the forearm angle (`elbow -> hand`).
 * Renders optional directional rim highlight underneath matching `StickFigure` style.
 */
export const ArticulatedHand: React.FC<{
  elbow: HandPt;
  hand: HandPt;
  pose: HandPose;
  color: string;
  creaseColor?: string;
  rim?: Rim;
}> = ({ elbow, hand, pose, color, creaseColor = "#12112A", rim = null }) => {
  const angle = forearmAngle(elbow, hand);
  return (
    <g>
      {rim ? (
        <g transform={`translate(${hand.x + rim.dx} ${hand.y + rim.dy}) rotate(${angle})`} opacity={rim.op}>
          {handShape(pose, rim.color, rim.color, "rim")}
        </g>
      ) : null}
      <g transform={`translate(${hand.x} ${hand.y}) rotate(${angle})`}>{handShape(pose, color, creaseColor, "main")}</g>
    </g>
  );
};
