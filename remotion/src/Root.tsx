import React from "react";
import { Composition, Folder, Still } from "remotion";
import { CastSheet, CharacterSheet } from "./compositions/CharacterSheet";
import { AgeSheet } from "./compositions/AgeSheet";
import { DevBoards } from "./compositions/DevBoards";
import { DevRooms } from "./compositions/DevRooms";
import { HairViews } from "./compositions/HairViews";
import { Banner, IntroSting, LogoStill, Thumbnail } from "./compositions/BrandStills";
import { ThumbPhone } from "./compositions/ThumbPhone";
import { ThumbNoSleep } from "./compositions/ThumbNoSleep";
import { ThumbRecall } from "./compositions/ThumbRecall";
import { ThumbThrough } from "./compositions/ThumbThrough";
import { Episode, calculateEpisodeMetadata } from "./engine/Episode";
import { ShortCut, calculateShortMetadata } from "./compositions/ShortCut";
import { PILOT_SECONDS, Pilot25D } from "./compositions/Pilot25D";
import { DevCinematography } from "./compositions/DevCinematography";
import { DevCharacterActing } from "./compositions/DevCharacterActing";
import { DevAudioMix } from "./compositions/DevAudioMix";
import { DevDiegeticUI } from "./compositions/DevDiegeticUI";
import { DevStoryLoop } from "./compositions/DevStoryLoop";
import { RiftCompositions } from "./rift/RiftRoot";

/**
 * Composition registry.
 * To add an episode: create src/episodes/<id>.ts, register it in src/episodes/index.ts,
 * then copy the EP01 block below with a new id + episodeId.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Episodes">
        <Composition
          id="EP01-GravityOff"
          component={Episode}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ episodeId: "gravity-off", captions: true, timing: null }}
          calculateMetadata={calculateEpisodeMetadata}
        />
        <Composition
          id="EP02-GravityOff24h"
          component={Episode}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ episodeId: "gravity-off-24h", captions: true, timing: null }}
          calculateMetadata={calculateEpisodeMetadata}
        />
        <Composition
          id="EP03-NoSleep"
          component={Episode}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ episodeId: "no-sleep", captions: true, timing: null }}
          calculateMetadata={calculateEpisodeMetadata}
        />
        <Composition
          id="EP04-RememberEverything"
          component={Episode}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ episodeId: "remember-everything", captions: true, timing: null }}
          calculateMetadata={calculateEpisodeMetadata}
        />
        <Composition
          id="EP05-BirthOfTheRift"
          component={Episode}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ episodeId: "birth-of-the-rift", captions: true, timing: null }}
          calculateMetadata={calculateEpisodeMetadata}
        />
        <Composition
          id="EP06-AgeInReverse"
          component={Episode}
          durationInFrames={300}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{ episodeId: "age-in-reverse", captions: true, timing: null }}
          calculateMetadata={calculateEpisodeMetadata}
        />
      </Folder>
      <Folder name="Shorts">
        {/* vertical Shorts cut from an episode (src/shorts): its scenes re-framed, its own voice takes */}
        <Composition
          id="Short-EP05-Walls"
          component={ShortCut}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ shortId: "ep05-walls", timing: null }}
          calculateMetadata={calculateShortMetadata}
        />
        <Composition
          id="Short-EP06-ThirtyToEight"
          component={ShortCut}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ shortId: "ep06-thirty-to-eight", timing: null }}
          calculateMetadata={calculateShortMetadata}
        />
        <Composition
          id="Short-EP06-Fifteen"
          component={ShortCut}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ shortId: "ep06-fifteen", timing: null }}
          calculateMetadata={calculateShortMetadata}
        />
        <Composition
          id="Short-EP06-TwoMice"
          component={ShortCut}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ shortId: "ep06-two-mice", timing: null }}
          calculateMetadata={calculateShortMetadata}
        />
      </Folder>
      <Folder name="Thumbnails">
        <Still
          id="Thumb-GravityOff"
          component={Thumbnail}
          width={1280}
          height={720}
          defaultProps={{ lines: ["No", "Gravity", "Today"], highlight: 1, expression: "shocked", pose: "starfish", bg: "midnight", tilt: -14 }}
        />
        <Still
          id="Thumb-GravityOff24h"
          component={Thumbnail}
          width={1280}
          height={720}
          defaultProps={{ lines: ["Gravity", "Off for", "24 Hours"], highlight: 0, expression: "shocked", pose: "starfish", bg: "sky", tilt: -14, badge: "What if?" }}
        />
        {/* EP02 thumbnail v2: phone-first redesign (v1 above had a poor CTR) */}
        <Still
          id="Thumb-GravityOff24h-v2"
          component={ThumbPhone}
          width={1280}
          height={720}
          defaultProps={{ lines: ["Don't", "let go"], highlight: 1, expression: "shocked", fig: { x: 1018, y: 206, rot: -110, s: 1.7 } }}
        />
        <Still
          id="Thumb-NoSleep"
          component={ThumbNoSleep}
          width={1280}
          height={720}
          defaultProps={{ lines: ["+8 hours", "forever"], highlight: 0, expression: "shocked", clock: "3:00", fig: { x: 960, y: 590, s: 1.75 } }}
        />
        <Still
          id="Thumb-RememberEverything"
          component={ThumbRecall}
          width={1280}
          height={720}
          defaultProps={{ lines: ["Can't", "forget"], highlight: 1, chip: "14 DAYS", expression: "panicked", fig: { x: 900, y: 640, s: 1.9 } }}
        />
        <Still
          id="Thumb-PassThroughWalls"
          component={ThumbThrough}
          width={1280}
          height={720}
          defaultProps={{ lines: ["Wrong", "house!"], highlight: 1, expression: "shocked", fig: { x: 930, y: 340, s: 2.8 } }}
        />
      </Folder>
      <Folder name="Brand">
        <Still id="Logo" component={LogoStill} width={800} height={800} />
        <Still id="Banner" component={Banner} width={2560} height={1440} />
        <Composition id="IntroSting" component={IntroSting} durationInFrames={75} fps={30} width={1920} height={1080} />
      </Folder>
      <Folder name="Dev">
        <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={150} fps={30} width={1920} height={1080} />
        <Composition id="CastSheet" component={CastSheet} durationInFrames={150} fps={30} width={1920} height={1080} />
        {/* EP06: the 3D actors by age (height and proportions under twenty, greying from the mid-thirties) */}
        <Composition id="Dev-Boards" component={DevBoards} width={1920} height={1080} fps={30} durationInFrames={20} />
        <Composition id="Dev-Rooms" component={DevRooms} width={1920} height={1080} fps={30} durationInFrames={60} />
        <Still id="Dev-AgeSheet" component={AgeSheet} width={1920} height={1080} />
        <Still id="Dev-AgeSheet-Seated" component={AgeSheet} width={1920} height={1080} defaultProps={{ pose: "sitTable" as const }} />
        <Still id="Dev-HairViews" component={HairViews} width={1920} height={1080} />
        <Composition id="Pilot25D" component={Pilot25D} durationInFrames={PILOT_SECONDS * 30} fps={30} width={1920} height={1080} />
        <Composition id="Dev-P1-Cinematography" component={DevCinematography} durationInFrames={450} fps={30} width={1920} height={1080} />
        <Composition id="Dev-P2-CharacterActing" component={DevCharacterActing} durationInFrames={360} fps={30} width={1920} height={1080} />
        <Composition id="Dev-P3-AudioMix" component={DevAudioMix} durationInFrames={360} fps={30} width={1920} height={1080} />
        <Composition id="Dev-P4-DiegeticUI" component={DevDiegeticUI} durationInFrames={450} fps={30} width={1920} height={1080} />
        <Composition id="Dev-P5-StoryLoop" component={DevStoryLoop} durationInFrames={450} fps={30} width={1920} height={1080} />
      </Folder>
      <Folder name="Rift">
        <RiftCompositions />
      </Folder>
    </>
  );
};
