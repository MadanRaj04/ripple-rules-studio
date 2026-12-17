import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AgeEndDiagram, AgeVoteDiagram, AmnesiaDiagram, MiceDiagram, MissedCallsDiagram, ReportAgeDiagram, ScarfNoteDiagram, TeenBrainDiagram, VoiceNoteDiagram } from "../overlays/Age";

/** Dev: the EP06 boards at fixed moments, one per frame, over a plain wall: `node scripts/stills.mjs Dev-Boards <dir> 0 1 2` */
const beats = (names: string[], step = 1.5) => Object.fromEntries(names.map((n, i) => [n, 0.5 + i * step]));
const V = beats(["mail", "rec", "long", "sent", "resign", "biscuit", "crack", "twice"]);
const T = beats(["plan", "twenties", "build"]);
const M = beats(["join", "heal", "older", "split", "recover"]);
const A = beats(["lose", "grow", "seven", "theo"], 2.4);
const C = beats(["calls", "teen", "note"]);
const R = beats(["join", "older", "split", "recover", "eye", "date", "young", "safety", "ours"]);
const O = beats(["a", "b", "c", "vote"]);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SHOTS: [React.FC<any>, Record<string, number>, number][] = [
  [VoiceNoteDiagram, V, 4.2], [VoiceNoteDiagram, V, 11.15],
  [TeenBrainDiagram, T, 2.9], [TeenBrainDiagram, T, 5.5],
  [MiceDiagram, M, 4.9], [MiceDiagram, M, 8.5],
  [AmnesiaDiagram, A, 4.6], [AmnesiaDiagram, A, 9.2],
  [MissedCallsDiagram, C, 5], [ReportAgeDiagram, R, 3.2],
  [ReportAgeDiagram, R, 12], [ReportAgeDiagram, R, 14],
  [AgeVoteDiagram, O, 6], [AgeEndDiagram, beats(["next", "sub"]), 4],
  [ScarfNoteDiagram, beats(["dont", "theo"]), 4],
];
export const DevBoards: React.FC = () => {
  const [D, b, lt] = SHOTS[useCurrentFrame()] ?? SHOTS[0];
  return (
    <AbsoluteFill style={{ background: "#C9B994" }}>
      <D lt={lt} life={60} t={lt} beats={b} />
    </AbsoluteFill>
  );
};
