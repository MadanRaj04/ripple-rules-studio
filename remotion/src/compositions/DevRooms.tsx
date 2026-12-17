import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { SceneSpec, TimedScene } from "../engine/types";
import type { PoseName } from "../character/rig";
import type { LookName } from "../character/looks";
import { SceneStage } from "../stage3d/SceneStage";
import { ROOM_SHOTS } from "./dev-room-shots";

/** Dev: one set and camera per frame (src/compositions/dev-room-shots.ts), to check a new set before any scene is
 *  staged in it: `node scripts/stills.mjs Dev-Rooms <dir> 0 1 2`. */
export type RoomShot = {
  room: string;
  opts?: Record<string, number | string | boolean>;
  from: [number, number, number];
  to: [number, number, number];
  fov?: number;
  actors?: { look: LookName; x: number; z: number; yaw: number; pose: PoseName; age?: number; seatY?: number; tilt?: number; bedY?: number; headOnly?: boolean; ground?: number; expr?: string; hold?: [number, number, number] }[];
};
export const DevRooms: React.FC = () => {
  const s = ROOM_SHOTS[useCurrentFrame()] ?? ROOM_SHOTS[0];
  const [dx, dy, dz] = [0, 1, 2].map((i) => s.to[i] - s.from[i]);
  const spec = {
    id: "dev", set: "void", lines: [],
    stage3d: {
      room: s.room,
      handheld: 0,
      cam: [{ at: 0, x: s.from[0], y: s.from[1], z: s.from[2], yaw: (Math.atan2(dx, dz) * 180) / Math.PI, pitch: (Math.atan2(-dy, Math.hypot(dx, dz)) * 180) / Math.PI, fov: s.fov ?? 48 }],
      actors: (s.actors ?? []).map((a, i) => ({ id: `a${i}`, look: a.look, age: a.age, seatY: a.seatY, bedY: a.bedY, headOnly: a.headOnly, ground: a.ground, hold: a.hold ? { at: a.hold } : undefined, keys: [{ at: 0, x: a.x, z: a.z, yaw: a.yaw, tilt: a.tilt, pose: a.pose, expr: a.expr ?? "neutral", motion: "none" }] })),
    },
  } as unknown as SceneSpec;
  const timing = { id: "dev", start: 0, duration: 10, lines: [] } as unknown as TimedScene;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"><SceneStage spec={spec} timing={timing} t={1} opts={s.opts ?? {}} zoom={1} /></svg>
    </AbsoluteFill>
  );
};
