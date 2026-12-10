import React from "react";
import { Composition, Folder } from "remotion";
import { FlintRigPreview } from "./compositions/FlintRigPreview";
import { FlintShowcase } from "./compositions/FlintShowcase";
import { BirthOfFlintScene } from "./scenes/BirthOfFlintScene";
import { CharacterSwapScene } from "./scenes/CharacterSwapScene";
import { CinematicDuelScene } from "./scenes/CinematicDuelScene";
import { EffectsPracticeScene } from "./scenes/EffectsPracticeScene";
import { Flint25DCameraMovesScene } from "./scenes/Flint25DCameraMovesScene";
import { Flint25DShowcaseScene } from "./scenes/Flint25DShowcaseScene";
import { MultiRealm25DShowcaseScene } from "./scenes/MultiRealm25DShowcaseScene";
import { SpatialEnvironments25DScene } from "./scenes/SpatialEnvironments25DScene";
import { StickmanPracticeScene } from "./scenes/StickmanPracticeScene";
import { SwordDuelScene } from "./scenes/SwordDuelScene";
import { TrainingSessionScene } from "./scenes/TrainingSessionScene";

/** Rift Realms (Flint) compositions, ported unchanged from D:/AI/What If/rift-realms-studio on 2026-12-10.
 *  Mounted in the main Root inside a "Rift" folder. */
export const RiftCompositions: React.FC = () => {
  return (
    <>
      <Folder name="Character-Rig-QA">
        <Composition
          id="FlintRigPreview"
          component={FlintRigPreview}
          durationInFrames={120}
          fps={24}
          width={1920}
          height={1080}
        />
      </Folder>
      <Folder name="Practice-Step-By-Step">
        <Composition
          id="Step1-StickmanPractice"
          component={StickmanPracticeScene}
          durationInFrames={78}
          fps={24}
          width={1920}
          height={1080}
        />
        <Composition
          id="Step2-TrainingSession"
          component={TrainingSessionScene}
          durationInFrames={168}
          fps={24}
          width={1920}
          height={1080}
        />
        <Composition
          id="Step3-EffectsAndJuice"
          component={EffectsPracticeScene}
          durationInFrames={168}
          fps={24}
          width={1920}
          height={1080}
        />
        <Composition
          id="Step4-CharacterSwap"
          component={CharacterSwapScene}
          durationInFrames={168}
          fps={24}
          width={1920}
          height={1080}
        />
        <Composition
          id="Step5-CinematicDuel"
          component={CinematicDuelScene}
          durationInFrames={168}
          fps={24}
          width={1920}
          height={1080}
        />
        <Composition
          id="Step5-CinematicDuel-Short"
          component={CinematicDuelScene}
          durationInFrames={168}
          fps={24}
          width={1080}
          height={1920}
        />
        <Composition
          id="Step6-25DCameraShots"
          component={Flint25DShowcaseScene}
          durationInFrames={288}
          fps={24}
          width={1920}
          height={1080}
        />
        <Composition
          id="Step6-25DCameraShots-Short"
          component={Flint25DShowcaseScene}
          durationInFrames={288}
          fps={24}
          width={1080}
          height={1920}
        />
        <Composition
          id="Step7-25DCameraMoves"
          component={Flint25DCameraMovesScene}
          durationInFrames={336}
          fps={24}
          width={1920}
          height={1080}
        />
        <Composition
          id="Step7-25DCameraMoves-Short"
          component={Flint25DCameraMovesScene}
          durationInFrames={336}
          fps={24}
          width={1080}
          height={1920}
        />
        <Composition
          id="Step8-25DBiomesShowcase"
          component={MultiRealm25DShowcaseScene}
          durationInFrames={360}
          fps={24}
          width={1920}
          height={1080}
        />
        <Composition
          id="Step8-25DBiomesShowcase-Short"
          component={MultiRealm25DShowcaseScene}
          durationInFrames={360}
          fps={24}
          width={1080}
          height={1920}
        />
        <Composition
          id="Step9-25DInteriorAndRooftop"
          component={SpatialEnvironments25DScene}
          durationInFrames={300}
          fps={24}
          width={1920}
          height={1080}
        />
        <Composition
          id="Step9-25DInteriorAndRooftop-Short"
          component={SpatialEnvironments25DScene}
          durationInFrames={300}
          fps={24}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Sword-Combat">
        <Composition
          id="SwordDuel-16x9"
          component={SwordDuelScene}
          durationInFrames={510}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="SwordDuel-Short"
          component={SwordDuelScene}
          durationInFrames={510}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Vertical-Slice">
        <Composition
          id="BirthOfFlint-16x9"
          component={BirthOfFlintScene}
          durationInFrames={900}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="BirthOfFlint-Short"
          component={BirthOfFlintScene}
          durationInFrames={900}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Dev-Showcase">
        <Composition
          id="Dev-FlintCombatRig"
          component={FlintShowcase}
          durationInFrames={360}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>
    </>
  );
};
