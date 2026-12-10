import React from "react";
import { AbsoluteFill } from "remotion";
import { StickFigure } from "../character/StickFigure";
import { POSES } from "../character/rig";
import { LOOKS, type Hair } from "../character/looks";

/** QA sheet: every hairstyle (rows) side-on, three-quarter, facing the camera, three-quarter away, from behind. */
const HAIRS: Hair[] = ["short", "long", "bob", "bun", "curly", "spiky"];
const VIEWS: { label: string; turn: number; away: number }[] = [
  { label: "side", turn: 0, away: 0 },
  { label: "3/4", turn: 0.5, away: 0 },
  { label: "front", turn: 1, away: 0 },
  { label: "3/4 away", turn: 0, away: 0.55 },
  { label: "behind", turn: 0, away: 1 },
];

export const HairViews: React.FC = () => (
  <AbsoluteFill style={{ background: "#D8D2C4" }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
      {VIEWS.map((v, c) => (
        <text key={v.label} x={300 + c * 330} y={40} fontSize={26} textAnchor="middle" fill="#333">{v.label}</text>
      ))}
      {HAIRS.map((h, r) => (
        <g key={h}>
          <text x={30} y={130 + r * 170} fontSize={26} fill="#333">{h}</text>
          {VIEWS.map((v, c) => (
            <g key={v.label} transform={`translate(${300 + c * 330} ${125 + r * 170 + 255}) scale(1.1)`}>
              <StickFigure pose={POSES.stand} expression="neutral" look={{ ...LOOKS.manager, hair: h, hairColor: "#2A2238" }} t={0.4} turn={v.turn} away={v.away} part="head" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);
