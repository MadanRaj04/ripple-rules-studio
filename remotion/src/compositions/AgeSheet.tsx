import React from "react";
import { AbsoluteFill } from "remotion";
import { fonts } from "../brand/fonts";
import { actorItem } from "../stage3d/actor3d";
import type { PoseName } from "../character/rig";
import type { LookName } from "../character/looks";
import { Stage, basis, project, quad, type Cam3, type Item } from "../stage3d/stage";

/** Dev sheet for the 3D actors' `age` (EP06): Pip and Theo at the ages the story uses, on one floor, against height lines
 *  every 50 cm. Pip from thirty down to six; Theo from thirty to fifty-two, capped and bare. */
const PIP = [30, 17, 15, 13, 11, 9, 8, 7, 6];
const THEO: [number, LookName][] = [[30, "theo"], [37, "theoBare"], [45, "theoBare"], [52, "theoWorkBare"], [54, "theoGlasses"], [6, "theoBoy"], [6, "paperBoy"]];

export const AgeSheet: React.FC<{ pose?: PoseName; yaw?: number }> = ({ pose = "stand", yaw = 150 }) => {
  const cam: Cam3 = { x: 0, y: 230, z: -1500, yaw: 0, pitch: 2, fov: 62 };
  const B = basis(cam);
  const items: Item[] = [
    ...PIP.map((age, i) => actorItem({ id: `p${i}`, look: "pip", age, keys: [{ t: 0, x: -900 + i * 225, z: 300, yaw, pose, expr: "happy", motion: "none" }] }, 1)),
    ...THEO.map(([age, look], i) => actorItem({ id: `t${i}`, look, age, keys: [{ t: 0, x: -640 + i * 215, z: -420, yaw, pose, expr: "neutral", motion: "none" }] }, 1)),
  ];
  const label = (x: number, z: number, s: string) => {
    const p = project(B, [x, 0, z]);
    return p ? <text key={`${x}${z}`} x={p.s[0]} y={p.s[1] + 42} fontSize={26} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill="#2B2B2B">{s}</text> : null;
  };
  return (
    <AbsoluteFill style={{ background: "#E9E2D2" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <Stage
          cam={cam}
          backdrop={<rect width={1920} height={1080} fill="#E9E2D2" />}
          under={[
            quad([-3000, 0, -1400], [3000, 0, -1400], [3000, 0, 420], [-3000, 0, 420], "#CDBFA4"),
            ...[100, 200, 300, 400].map((y) => ({ kind: "line" as const, a: [-1100, y, 420] as [number, number, number], b: [1100, y, 420] as [number, number, number], stroke: "#B8AA8C", width: 2 })),
          ]}
          items={items}
        />
        {PIP.map((a, i) => label(-900 + i * 225, 300, String(a)))}
        {THEO.map(([a], i) => label(-640 + i * 215, -420, String(a)))}
      </svg>
    </AbsoluteFill>
  );
};
