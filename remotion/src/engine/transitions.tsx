import React from "react";
import { AbsoluteFill, Easing } from "remotion";
import type { TransitionPresentation, TransitionPresentationComponentProps } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { palette } from "../brand/tokens";

type P = Record<string, unknown>;
const ease = Easing.bezier(0.65, 0, 0.35, 1);

/** Branded transition: the next scene opens inside an expanding mint ripple. */
const RippleWipe: React.FC<TransitionPresentationComponentProps<P>> = ({ children, presentationDirection, presentationProgress }) => {
  if (presentationDirection === "exiting") return <AbsoluteFill>{children}</AbsoluteFill>;
  const r = ease(presentationProgress) * 1150;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${r}px at 50% 50%)` }}>{children}</AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={960} cy={540} r={Math.max(0, r - 4)} fill="none" stroke={palette.mint} strokeWidth={14} opacity={1 - presentationProgress * 0.6} />
        <circle cx={960} cy={540} r={Math.max(0, r * 0.7)} fill="none" stroke={palette.mint} strokeWidth={5} opacity={0.5 * (1 - presentationProgress)} />
      </svg>
    </AbsoluteFill>
  );
};

export const rippleWipe = (): TransitionPresentation<P> => ({ component: RippleWipe, props: {} });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const presentationFor = (kind: "ripple" | "fade" | "whip"): TransitionPresentation<any> => {
  switch (kind) {
    case "fade":
      return fade();
    case "whip":
      return slide({ direction: "from-right" });
    default:
      return rippleWipe();
  }
};
