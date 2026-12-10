import React, { createContext, useContext } from "react";
import { useUid } from "../world/uid";
import type { SceneSpec, TimedScene } from "./types";

export type Cam = { x: number; y: number; zoom: number; roll: number };

export type SceneCtxValue = {
  spec: SceneSpec;
  scene: TimedScene;
  /** seconds since scene start */
  t: number;
  cam: Cam;
  setW: number;
  setH: number;
  /** resolved set options (static setProps merged with animated setKeys) */
  setValues: Record<string, number | string | boolean>;
  /** depth of field 0..1: how strongly layers off the actor plane are blurred (rises with camera zoom) */
  dof?: number;
  /** fast-render 2.5D preset depth mode: disables animated dof blur; caps background blur to static 2px on closeup */
  presetDepthMode?: boolean;
  /** static background blur in px (max 2, applied only to depth < 1 layers in presetDepthMode) */
  staticBgBlur?: number;
  /** boost/ensure directional rim light on characters (active on closeup/ots shots) */
  rimBoost?: boolean;
};

const Ctx = createContext<SceneCtxValue | null>(null);

export const SceneProvider: React.FC<{ value: SceneCtxValue; children: React.ReactNode }> = ({ value, children }) => (
  <Ctx.Provider value={value}>{children}</Ctx.Provider>
);

export const useScene = (): SceneCtxValue => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useScene() must be used inside a scene");
  return v;
};

export const SCREEN = { w: 1920, h: 1080 };

/** SVG transform for a parallax layer. depth 1 = the plane actors live on, <1 farther, >1 closer. */
export const layerTransform = (cam: Cam, setW: number, setH: number, depth: number) => {
  const cx = setW / 2;
  const cy = setH / 2;
  const ox = cx + (cam.x - cx) * depth;
  const oy = cy + (cam.y - cy) * depth;
  const z = 1 + (cam.zoom - 1) * depth;
  return `translate(${SCREEN.w / 2} ${SCREEN.h / 2}) rotate(${cam.roll}) scale(${z}) translate(${-ox} ${-oy})`;
};

/** Convert a world point on the actor plane (depth 1) to screen pixels — used by overlays like name tags. */
export const worldToScreen = (cam: Cam, x: number, y: number) => {
  const dx = (x - cam.x) * cam.zoom;
  const dy = (y - cam.y) * cam.zoom;
  const r = (cam.roll * Math.PI) / 180;
  return {
    x: SCREEN.w / 2 + dx * Math.cos(r) - dy * Math.sin(r),
    y: SCREEN.h / 2 + dx * Math.sin(r) + dy * Math.cos(r),
  };
};

/** the part of a parallax layer that is on screen, in that layer's own coordinates (+200 px margin) */
export const layerWindow = (cam: Cam, setW: number, setH: number, depth: number) => {
  const ox = setW / 2 + (cam.x - setW / 2) * depth;
  const oy = setH / 2 + (cam.y - setH / 2) * depth;
  const z = 1 + (cam.zoom - 1) * depth;
  const W = SCREEN.w / z + 400;
  const H = SCREEN.h / z + 400;
  return { left: ox - W / 2, top: oy - H / 2, W, H };
};
export type LayerWindow = ReturnType<typeof layerWindow>;

export const Layer: React.FC<{ depth: number; blur?: number; opacity?: number; children: React.ReactNode }> = ({
  depth,
  blur = 0,
  opacity = 1,
  children,
}) => {
  const { cam, setW, setH, dof = 0, presetDepthMode = false, staticBgBlur = 0 } = useScene();
  const u = useUid();
  // depth of field: legacy mode softens layers off actor plane with zoom; presetDepthMode never animates blur
  // and applies at most a static 2px blur on background layers (depth < 1) during tight close-ups.
  const dist = Math.min(1, Math.abs(1 - depth));
  const total = presetDepthMode
    ? depth < 1 && staticBgBlur > 0
      ? Math.min(2, staticBgBlur)
      : blur
    : Math.round((blur + dof * dist * 11) * 2) / 2;
  blur = total;
  const id = `blur${String(blur).replace(".", "_")}${u}`;
  return (
    <g transform={layerTransform(cam, setW, setH, depth)} opacity={opacity}>
      {blur > 0 ? (
        <>
          <defs>
            <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation={blur} />
            </filter>
          </defs>
          <g filter={`url(#${id})`}>{children}</g>
        </>
      ) : (
        children
      )}
    </g>
  );
};
