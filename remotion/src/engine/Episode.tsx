import React, { useMemo } from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { palette } from "../brand/tokens";
import { EPISODES } from "../episodes";
import { Scene } from "./Scene";
import { EpisodeCtx } from "./EpisodeContext";
import { ChapterProgress } from "../overlays/Overlays";
import { resolveTiming } from "./timing";
import { presentationFor } from "./transitions";
import { planMusic } from "./music";
import type { EpisodeTiming, VoManifest } from "./types";

export type EpisodeProps = {
  episodeId: string;
  captions: boolean;
  /** filled in by calculateMetadata — leave null */
  timing: EpisodeTiming | null;
};

const sceneFrames = (seconds: number, fps: number) => Math.ceil(seconds * fps);

export const calculateEpisodeMetadata: CalculateMetadataFunction<EpisodeProps> = async ({ props, abortSignal }) => {
  const ep = EPISODES[props.episodeId];
  if (!ep) throw new Error(`Unknown episode "${props.episodeId}". Add it to src/episodes/index.ts`);
  let manifest: VoManifest | null = null;
  try {
    const res = await fetch(staticFile(`episodes/${ep.id}/vo/manifest.json`), { signal: abortSignal });
    if (res.ok) manifest = (await res.json()) as VoManifest;
  } catch {
    manifest = null; // no VO yet: durations are estimated from word counts
  }
  const timing = resolveTiming(ep, manifest);
  const fps = 30;
  const tf = Math.round(timing.transitionSeconds * fps);
  let total = 0;
  ep.scenes.forEach((s, i) => {
    if (i > 0 && (s.enter ?? "cut") !== "cut") total -= tf;
    const frames = sceneFrames(timing.scenes[i].seconds, fps);
    timing.scenes[i].startFrame = total;
    timing.scenes[i].frames = frames;
    total += frames;
  });
  return {
    durationInFrames: Math.max(1, total),
    props: { ...props, timing },
    defaultOutName: ep.id,
  };
};

export const Episode: React.FC<EpisodeProps> = ({ episodeId, captions, timing }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const ep = EPISODES[episodeId];
  const music = useMemo(() => (ep && timing ? planMusic(ep, timing, fps, durationInFrames) : []), [ep, timing, fps, durationInFrames]);
  if (!ep || !timing) return <AbsoluteFill style={{ background: palette.midnight }} />;

  // chapter progress bar (episode chrome)
  const chapters: { title: string; start: number; end: number }[] = [];
  ep.scenes.forEach((s, i) => {
    if (!s.chapter) return;
    if (chapters.length) chapters[chapters.length - 1].end = timing.scenes[i].startFrame ?? 0;
    chapters.push({ title: s.chapter, start: timing.scenes[i].startFrame ?? 0, end: durationInFrames });
  });
  let cur = 0;
  timing.scenes.forEach((ts, i) => {
    if ((ts.startFrame ?? 0) <= frame) cur = i;
  });
  const curStart = timing.scenes[cur].startFrame ?? 0;
  const curEnd = curStart + (timing.scenes[cur].frames ?? 0);
  const chromeOn = ep.progress !== false && ep.scenes[cur].chrome !== false && frame >= (chapters[0]?.start ?? Infinity);
  const chromeVis = chromeOn ? Math.min(1, (frame - curStart) / 12, (curEnd - frame) / 6 + (ep.scenes[cur + 1]?.chrome === false ? 0 : 1)) : 0;
  const tf = Math.round(timing.transitionSeconds * fps);
  const showCaptions = captions && ep.captions !== false;

  return (
    <EpisodeCtx.Provider value={{ ep, timing }}>
    <AbsoluteFill style={{ background: palette.midnight }}>
      <TransitionSeries>
        {ep.scenes.flatMap((s, i) => {
          const nodes: React.ReactNode[] = [];
          const kind = s.enter ?? "cut";
          if (i > 0 && kind !== "cut") {
            nodes.push(<TransitionSeries.Transition key={`tr-${s.id}`} presentation={presentationFor(kind)} timing={linearTiming({ durationInFrames: tf })} />);
          }
          nodes.push(
            <TransitionSeries.Sequence key={s.id} durationInFrames={sceneFrames(timing.scenes[i].seconds, fps)} name={`${i + 1}. ${s.id}`}>
              <Scene spec={s} timing={timing.scenes[i]} captions={showCaptions} />
            </TransitionSeries.Sequence>,
          );
          return nodes;
        })}
      </TransitionSeries>
      <ChapterProgress chapters={chapters} frame={frame} total={durationInFrames} visible={Math.max(0, chromeVis)} />
      {music.map((b) => (
        <Sequence key={b.key} from={b.from} durationInFrames={b.frames} name={`Music ${b.src}`} layout="none">
          {/* "extend": the volume callback gets frames on the episode timeline, not restarted at every loop */}
          <Audio src={staticFile(b.src)} volume={b.volume} loop loopVolumeCurveBehavior="extend" />
        </Sequence>
      ))}
    </AbsoluteFill>
    </EpisodeCtx.Provider>
  );
};
