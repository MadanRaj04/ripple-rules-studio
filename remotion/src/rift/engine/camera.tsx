import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { hash } from "./math";

export type CameraState = {
  /** World focal point X in 1920x1080 logical stage coordinates (960 = center). */
  x: number;
  /** World focal point Y in 1920x1080 logical stage coordinates (540 = center). */
  y: number;
  /** Zoom multiplier (1 = full stage, 1.8 = dramatic close-up). */
  zoom: number;
  /** Dutch-angle roll in degrees. */
  roll?: number;
  /** Dynamic impulse shake amplitude in px. */
  shake?: number;
  /** Continuous subtle handheld energy (0..1). */
  handheld?: number;
  /**
   * Optional 2.5D Optical Dolly-Zoom ("Hitchcock Zolly") factor (default 0).
   * Keeps `depth = 1.0` hero subject invariant in screen size while background (`depth < 1`)
   * looms dramatically larger (> 0) or compresses away (< 0), and foreground (`depth > 1`) moves inversely!
   */
  zolly?: number;
};

type CameraCtxValue = {
  cam: CameraState;
  dx: number;
  dy: number;
  t: number;
  isShort: boolean;
};

const CameraCtx = React.createContext<CameraCtxValue>({
  cam: { x: 960, y: 540, zoom: 1 },
  dx: 0,
  dy: 0,
  t: 0,
  isShort: false,
});

export const useRiftCamera = () => React.useContext(CameraCtx);

/**
 * Dual-Aspect 2.5D Cinema Camera.
 * Stages are authored in 1920x1080 virtual coordinates; in 9:16 Shorts (1080x1920)
 * the camera automatically frames the focal subject cleanly with vertical headroom.
 */
export const RiftCamera: React.FC<{
  cam: CameraState;
  t: number;
  children: React.ReactNode;
}> = ({ cam, t, children }) => {
  const { width, height } = useVideoConfig();
  const isShort = height > width;
  const hh = cam.handheld ?? 0.35;
  const fi = Math.floor(t * 30);
  const sh = cam.shake ?? 0;

  const microX = (Math.sin(t * 1.1) * 4 + Math.cos(t * 2.3 + 0.7) * 2) * hh + (hash(fi, 11) - 0.5) * 2 * sh;
  const microY = (Math.cos(t * 0.9 + 0.4) * 3.5 + Math.sin(t * 1.9) * 1.8) * hh + (hash(fi, 23) - 0.5) * 2 * sh;
  const roll = (cam.roll ?? 0) + (Math.sin(t * 0.8) * 0.35) * hh + (hash(fi, 37) - 0.5) * 0.14 * sh;

  // In 9:16 Short mode, scale stage vertically so the 1080 height fills 1920 cleanly and follow focal X.
  const baseScale = isShort ? height / 1080 : width / 1920;
  const effectiveZoom = cam.zoom * (isShort ? 0.88 : 1);

  return (
    <CameraCtx.Provider value={{ cam: { ...cam, zoom: effectiveZoom, roll }, dx: microX, dy: microY, t, isShort }}>
      <AbsoluteFill style={{ overflow: "hidden", background: "#090717" }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 1920,
            height: 1080,
            transformOrigin: "50% 50%",
            transform: `translate(-50%, -50%) scale(${baseScale}) rotate(${roll}deg)`,
          }}
        >
          {children}
        </div>
      </AbsoluteFill>
    </CameraCtx.Provider>
  );
};

/**
 * Depth-aware parallax plane inside RiftCamera.
 * depth < 1: distant backdrop/sky (slower parallax, wider bleed)
 * depth = 1: hero combat plane (Flint, Shadow Warden, Portal, Concrete)
 * depth > 1: foreground magical embers/crystal shards (faster sweep)
 */
export const DepthPlane: React.FC<{
  depth?: number;
  blur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ depth = 1, blur = 0, style, children }) => {
  const { cam, dx, dy } = useRiftCamera();
  const zolly = cam.zolly ?? 0;
  const zollyScale = zolly !== 0 ? Math.max(0.3, Math.pow(1 + zolly, (1 - depth) * 1.4)) : 1;
  const z = (1 + (cam.zoom - 1) * (0.42 + 0.58 * depth)) * zollyScale;
  const ox = (960 - cam.x) * depth * z + dx * depth;
  const oy = (540 - cam.y) * depth * z + dy * depth;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "960px 540px",
        transform: `translate(${ox}px, ${oy}px) scale(${z})`,
        filter: blur > 0 ? `blur(${blur}px)` : undefined,
        pointerEvents: "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
