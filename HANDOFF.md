# Handoff: Ripple Rules engine (EP03 rendered; Engine Upgrade Phases 1–5 & EP04 staged; updated 2026-12-08)

Status:
- EP02 is voiced (10:08), rendered, limited, upscaled to 4K and uploaded to YouTube. It is not to be
  re-rendered.
- EP03 `no-sleep` ("What If Nobody Ever Needed Sleep?") is fully staged, voiced, scored, and rendered
  (`out/EP03-NoSleep-4K.mp4`, thumbnail `Thumb-NoSleep`). 100% backward-compatible after all engine upgrades
  (`npm run preflight -- no-sleep` passes 5/5).
- **Engine Upgrade Phases 1–5 completed (2026-12-08)** with full EP01–EP03 backward compatibility and five
  visual `Dev-P1`..`Dev-P5` showcase compositions in `src/Root.tsx`:
  - **Phase 1 (Cinematography & 2.5D Depth):** `src/engine/cinematography.tsx` (`wide`/`medium`/`closeup`/`ots`/`pov`
    presets, lens-space `ForegroundFrame` silhouettes with camera-coupled parallax + POV vignette, deterministic
    `sortDeterministic`, `checkBlockingGuardrails`, static max `2px` background blur in preset depth mode).
  - **Phase 2 (Character Acting, Hands & Visual State):** `src/character/hands.tsx` (`open`/`point`/`grip`/`fist`),
    new expressions (`tired`, `sideEye`, `smirk`, `deadpan`, `panicked`), `speechEnergy()` live mouth + head-nod
    micro-life, progressive `visualState: { exhaustion, frost, ageLevel }` wired into BOTH 2D `StickFigure` and
    3D `stage3d/actor3d.tsx` (`Actor3SpecKey.visualState`, `speak`).
  - **Phase 3 (Multi-Voice Audio, -14 dB Ducking & Foley):** `src/engine/audioMix.ts` (`STRICT_DUCK_DB = -14`,
    `buildSpeechDuckCurve`, `FOLEY_MAP`), `scripts/tts-sanitize.mjs` (markdown/asterisk strip + quote audit +
    WAV silence/clip check), multi-speaker `voice.speakers` routing in `scripts/voice.mjs`, synthesized `knock.wav`
    and `thud.wav`.
  - **Phase 4 (Diegetic UI & Safe Zones):** `src/engine/safeZone.ts` (`SAFE_ZONE`, `placeInSafeZone` avoiding
    actor heads & bottom 210 px captions), `src/overlays/DiegeticUI.tsx` (`StakesTracker`, `SpeechBubble`,
    `FactCard`, `DocumentOverlay`).
  - **Phase 5 (Story Rules & Linter):** `scripts/lint-story.mjs` integrated into `scripts/preflight.mjs`
    (`--story` strict flag for Cold-Open Visual Rule, Shot Variety, Multi-Speaker Quotes, 7–10 min pacing,
    In-Plot Science).
- **EP04 `remember-everything` ("What If You Remembered Everything?") staged & QA-verified in stills (2026-12-08):**
  - Story bible & approved multi-speaker script: `stories/ep04-remember-everything/` (`README.md`, `script.md`;
    1,245 spoken words, 85 lines, locked 14-day calendar).
  - Episode `src/episodes/remember-everything.ts` (`EP04-RememberEverything`): 24 scenes alternating all four 3D
    `stage3d` rooms (`office` with optional `laptopOff`/`mugNote`/`binder`/`card`, `street` daytime/rainy with
    moving crowds + Route 14 bus, `terrace`, `bedroom` rain/sunlit) plus 5 bespoke word-keyed boards in
    `src/overlays/Memory.tsx` (`memoryFilter`, `fanEffect`, `rawReplay`, `memoryDilemma` wipe-up into 3D street,
    `reportMemory` right-hand Ripple Report column). `Scene.tsx` now also renders `weather` and `ripples` on
    `stage3d` scenes.
  - Passes all 5 strict preflight gates (`npm run preflight -- remember-everything --story`: 0 errors, 0 warnings,
    446/446 anchors, 0 motion glitches, 0 3D sort cycles) and verified across 21 rendered QA stills.
  - Currently `voice.provider: "none"` for fast Studio review; multi-speaker VoxCPM2 profiles (`explainer`,
    `warm-guy`, `explainer-alt`, `british`) are pre-wired in `voice.speakers` for the voicing pass.
- **EP04 overhaul (2026-12-10, after the user's review):** five new EP04-only 3D sets (`boardroom`, `diner`,
  `apartment`, `train`, `lobby` + Route 14 bus; shared props in `stage3d/rooms/furniture.tsx`), per-scene staging
  in `src/episodes/remember-everything.stage.ts` (`aim()` cameras with DoF, cuts, rolls), 3D recall effects in
  `src/stage3d/recall.tsx` (`tags` on real objects, screen `pops` lists/bursts, `replay`; actor `hold` for poles), hair that reads from every angle
  (`Dev-HairViews` QA still). The end card now teases EP05 ("What if everything could pass through walls?"), and
  `"flint"` is a `SpeakerId`. Preflight 5/5. Not voiced yet. Lessons 90–96.
- **EP04 finished (2026-12-11):** voiced (85 lines, 390 s, runtime 8:09; narrator explainer, Pip warm-guy, Theo
  british-alt, Vance warm-woman), 11 ACE-Step cues (`music.beds`), thumbnail `Thumb-RememberEverything`
  (component `ThumbRecall`), upload copy in `stories/ep04-remember-everything/upload.md`. Render:
  `out/EP04-RememberEverything.mp4` → limiter → `-4K.mp4` (recipe below).
- **EP05 finished (2026-12-12):** "What If Everything Could Pass Through Walls?", runtime 7:46, rendered in 15 min.
  `out/EP05-BirthOfTheRift.mp4` → limiter (`-fixed`) → `-4K.mp4`. Thumbnail `Thumb-PassThroughWalls` (component
  `ThumbThrough`), upload copy in `stories/ep05-birth-of-the-rift/upload.md` (incl. the channel switch to Ripple &
  Rift on upload day).
- **Rift Realms (Flint) ported in (2026-12-10):** `remotion/src/rift/` is `D:/AI/What If/rift-realms-studio/src` copied
  unchanged (brand, Flint rigs, Rift Blade, combat choreography, FX, 2.5D realm sets, scenes); `RiftRoot.tsx` mounts its
  compositions under the "Rift" folder in Studio; its backgrounds are in `public/realms/`. Its fonts still load from Google
  Fonts at render time (Cinzel is not bundled yet). Next: EP05 "Birth of the Rift" (`stories/ep05-birth-of-the-rift/`).
- **EP06 `age-in-reverse` rendered (2026-12-17):** "What If Your Age Ran Backwards?",
  composition `EP06-AgeInReverse`, 137 lines, runtime 9:42 (lint counts 9.76 min with overlaps). Story, ledger and sources:
  `stories/ep06-age-in-reverse/`.
  - `src/episodes/age-in-reverse.ts` (story, HUD, sound) + `.stage.ts` (cameras, actors, set keys; `poised()` sets every
    first pose and hold before frame 1). Ages are data: `age` on each actor, and both ages always add up to sixty.
  - Rooms: `apartment` with `ep6: 1` (dressing in `rooms/flat6.tsx`), `rooms/places.tsx` (`school`, `clinic`, `shop`, `okafor`),
    `rooms/seaside.tsx` (`seahouse`, `seastep`, `coast`), `landing` with `bag`. Boards and the Ripple & Rift sting:
    `src/overlays/Age.tsx`. QA views: `Dev-Rooms`, `Dev-Boards`, `Dev-AgeSheet`, `Dev-AgeSheet-Seated`.
  - New voices `voices/pip-kid` and `voices/theo-old` (speakers `pip_kid`, `theo_old`), 13 ACE-Step cues.
  - New tools: `scripts/shots.mjs` (one labelled still per camera shot), `scripts/stage-audit.mjs` (3D keys and cameras),
    `scripts/listen.py` (Whisper on every take). Lessons 152-165.
  - Checked: preflight 5/5 with `--story`, stage audit 0, every shot seen in stills, sound-only mix -16.5 LUFS / -0.1 dBFS
    (so `--gain=0.5`).
  - **Rendered (14 min) and finished:** upload `out/EP06-AgeInReverse-4K.mp4`; 1080p is `-final.mp4`. 17458 frames, -16.1 LUFS, -1.5 dBFS, BT.709. Nine
    short patches fix slips at cuts (lessons 180-182). Posting text and chapters: `stories/ep06-age-in-reverse/upload.md`. ER-100 news
    checked 2026-12-17, the script still holds. **Uploaded to YouTube**
    with the user's own thumbnail (told 2026-12-23): don't re-render it or make another thumbnail. The user wants no more
    Shorts for it. From the next episode on, thumbnails are Claude Code's job.
  - **Shorts:** `Short-EP06-ThirtyToEight` is finished (`out/Short-EP06-ThirtyToEight-final.mp4`, 32 s). `Short-EP06-Fifteen` and
    `Short-EP06-TwoMice` are written as drafts only: no stills checked, not rendered, and not on the `band` layout yet (lesson 183).
  - **User's first Studio review (2026-12-17), lessons 166-176:** `stage3d/hold3d.tsx` (phone, receiver, pen, pencil, butter, cap in a ROUND hand, no
    fingers), `stageActors()` in `SceneStage.tsx` (one list of actors for the picture and the scan), actor fields `handed`, `stuck`, `onTable`,
    `typing`, `hold.pen`/`other`, `carry.tip`, scene fields `timeTag`, `memory`. `laptop` takes a `page`; `laptopItems` for typing.
  - **Second review note (2026-12-17), lessons 177-179:** the street of `beat_bus` and `twenty_two` ends in T-junctions closed by houses
    (`avenue` with `tee: 1`, off by default so EP05 is unchanged); `twenty_two` opens on a wide; `jump` on actor keys; `stage-audit` finds `crab`.
    Hand radius is 11.5 in scenes with `age` or `carry`, 9 elsewhere, so EP04 and EP05 are unchanged. Models: `references/asset-library.md`.
- Every correction is listed in `references/lessons-learned.md`.
- **EP05 `birth-of-the-rift` staged (2026-12-12):** "What If Everything Could Pass Through Walls?", the channel's turn to
  Ripple & Rift. `src/episodes/birth-of-the-rift.ts` (story, audio) + `.stage.ts` (cameras, actors, Rift keys),
  composition `EP05-BirthOfTheRift`. 28 scenes:
  - 3D sets: `apartment` kitchen side (`kitchen`: fridge ticket, sinking mug `mugSink`, falling keys `keysX/keysY`;
    `stranger`: recoloured flat + newspaper `paper`), new `landing` (Mrs. Okafor's door 3B, soup bowl), new
    `avenue` (daytime terraces, shops, football `ballX/Y/Z`, cyclist `bikeZ`, bus `busZ`, crack `crack`/`crackOpen`,
    `dusk`), new `station` (platform, canopy, train `trainZ`, board and clock `hour`, `star`).
  - Rift look: `SceneSpec.rift` drives `src/rift/stage/RiftStage.tsx` (painted avenue background, portal, glimpse,
    eyes, Shadow Warden, Flint by named poses from `src/rift/stage/presets.ts`, 2D figures with suitcase and cap,
    bus, lampposts, railing, cars, pebble, sparks, impacts, shakes, speed lines, swing counter, star, HUD, title slam).
    Keys are word-anchored and carry forward (lesson 108).
  - Overlays in `src/overlays/Rift.tsx`: `waveSplit`, `falseVacuum`, `reportTunnel`, `channelReveal`, `realmVote`,
    `duoEnd`.
  - Voices: narrator explainer, Pip warm-guy, Theo british-alt, Mrs. Okafor `voices/warm-elder` (designed),
    Flint `voices/flint` (designed, 157 Hz). 12 ACE-Step cues in `music.beds` (not generated yet).
  - `aim()` in the stage file takes `sx` to put the subject at a screen x (left of an inset board).
  - **Review fixes (2026-12-12, lessons 113–125, `references/scene-verification.md`):**
    - The tear and the split are now 3D, in the avenue. `WorldRift` draws the portal at its projected point,
      with avenue options `riftCity`, `riftCitadel`, `riftEyes`, `riftSurge`, `wardenIn`, `wardenOut`,
      `wardenReach`, `reachX`, `wardenReel`, `ghost`, `ghostFrom`, `pull`, and Theo's suitcase `suitX`,
      `suitZ`, `suitYaw`, `suitTilt`.
    - New prop kit `stage3d/rooms/props.tsx`.
    - Engine changes:
      - Actors auto-face their travel direction.
      - `Actor3Spec.grip` (both hands, with keyed height).
      - `hold.to` / `hold.linear` (a moving hand).
      - `SfxSpec.until` / `dur` (cut a sound).
      - Phone insert `answer` (the live call screen).
      - A clip slot: `public/episodes/<ep>/clips/<scene>.mp4` replaces a scene's picture.
    - New sfx `sfx/phone-ring.wav` (ffmpeg two-tone).
    - The Flint scenes (`flint_born`, `the_fight`, `swing73`, `the_choice`, `goodbye`) are the user's, made
      elsewhere and dropped into the clip slot. The painted `spec.rift` stage stays as their placeholder.
    - **Retention pass (2026-12-12, lessons 140–142):**
      - Music is now audible: `volume 0.38, duckDb -10`, about 14 dB under the voice.
      - The HUD counts down the minutes to Theo's train.
      - Punch-ins land on the stressed words; speed lines on the runs; a shake when the tear rips.
      - The Ripple Report has two new beats: the protons fuse, and the wave splits.
      - `retention.mjs` now sees 3D and Rift keys.
      - `hold.keys` (hand waypoints) and a reach check: the preflight 3D scan fails if a `hold` or `grip` is
        beyond the arm (lessons 143–144).
      - Grab points on props (`RoomBuild.anchors`, `grip/hold.anchor`): Theo's hands lock to his suitcase handle.
        In the tear scene his case flies ahead like a kite and drags him (lesson 145). Music raised to 0.5 / -6 dB
        after a measured render (lesson 146).

## Done
- **EP03 Ripple Report, end card, teaser (2026-12-05).** `reportSleep` in `World.tsx`: a column beside the report
  panel (the 1964 student's sleep clock filling to 14 h 40 min over the bed; the dolphin under its brain seen from
  above, one half asleep, one eye opening on "open"; the three answers lighting in turn; Pip waving at the
  comments). The end card was already complete. The teaser now cuts window → the run against the crowd → the
  dilemma's midnight clock ("!" on "clock"), with the title moved to "choice"; montage slices now play their
  diagrams. Runtime 10:06.0.
- **EP03 Part 6: midnight (2026-12-05).** Boards `drop` (the news isn't gently, a drop meter, wheel/stairs/street,
  wiping up into 3D) and `dilemma` (WORK between YOUR BED and THEO'S LAST STOP, 3 km each way, a midnight clock:
  ONLY TIME FOR ONE) in `World.tsx`, and `dream` (two 11-year-olds on a hill under the stars, a shooting star).
  The street room gained a bus convoy (`busCount`, `busGap`, `busTheo`, `busTheoSelf`, `busPax`, `busLights`,
  `busHazard`, `busDoor` with folding glass leaves and a real doorway), cars (`cars`, `carDrive`, `carPull`,
  `hazard`), `stopSign`, `benches`, `homes` (the flats going dark window by window) and `day` (2 p.m. in the same
  street). New poses `knock`, `sitDrive`, `sitWatch`, `sitPoint`, `sitSleep`; new looks `pipCap`, `theoBare`.
  Scenes: the bus convoy and the drop board, the dilemma map, the run against the crowd to the empty last bus,
  the doors, the bench, every car pulling over; midnight (hazards off, windows dark, asleep heads together, the
  dream); wake (under Theo's cap, the same high wide by day, walking off together). Runtime 10:06.0.
- **EP03 Part 5: day six, sheep, the news (2026-12-05).** `src/overlays/World.tsx` (shares the helpers exported
  from `Science.tsx`): `daySix` (an airport board flipping to GROUNDED with a pilot who won't fly, a surgeon
  stopping; cars stuck at a green light, the front driver's "?" map pin; a sepia 1964 science-fair photo with a
  day counter to 11, lost words and a figure that isn't there; the planet on day six and the AWAKE switch stuck
  ON), `trySleep` (a thought bubble over the 3D bedroom: counting sheep, a lullaby, "GRAVEL, PART 47"; then the
  brain bubble STILL ON), `newsDam` (the noon briefing multiplying into a wall of screens, volunteers' meters at
  the limit line, SLEEP behind the dam of THE RULE cracking and leaking, 24 brains filling in step from SAME START
  to SAME LIMIT, a live 12:00:00 countdown to midnight and everyone getting a "z" at once). The sheep scene is a
  `stage3d` bedroom scene at 8:30 a.m. (after the night shift).
- **EP03 Part 4: science diagrams (2026-12-05).** `src/overlays/Science.tsx`: `sleepBrain` (the city turning
  angry in pairs and panels, the brain cracking, tiredness vs the job, a microscope view of cells with waste
  washed out by fluid as the gaps open, the sleeping mouse and +60% wider, memory cards filed into a
  long-term cabinet, the alarm (amygdala) calm then +60%, Theo and you shouting, the library with books piling
  on the floor) and `adenosine` (the level rising inside a brain silhouette as the hours tick, caffeine
  blocking the receptors, the feeling switched off while the chemical keeps rising, a five-day chart still
  climbing). Both take `beats` (named word anchors); `check-anchors.mjs` walks them.
- **EP03 Part 3: tram, `terrace` room, riding cameras (2026-12-05).** The street gained a tram (rails, overhead
  wire, shelter, lit cabin with seated passengers and a driver, a departure board `tramMin`) and the blackout
  as a wave (`darkZ`); the sky clears and stars come out as the power goes. New `terrace` room: terraced houses
  in the blackout, Theo's candlelit hall and swinging front door (`theoDoor`), moon, stars and the Milky Way
  (`rooms/sky.tsx` `starDome`), a corner street-name plate whose letters scramble (`signFade`). Engine: `ride`
  on camera and 3D-actor keys (z relative to a moving set value); `hud.tags` (the time tag changes on a word);
  3D scenes take their ambience from the room, and `ambienceOut` fades it on a word. Rig: poses `lookUp`,
  `watch`, `shout`, `armsOut`; expressions `angry`, `cross`. Streetlights are two items (pole, arm). Scenes:
  tram (the stop, the ride, 9:00, the wave of dark, everyone climbing out, the stars), doorstep (the row, the
  slam), lost (the corner, a dolly zoom as the street name scrambles). Episode helper `riders()`.
- **`street` room + EP03 Part 2 (2026-12-05).** `src/stage3d/rooms/street.tsx`: a night street at real scale
  (200 units = 1 m) with fixed shops both sides (gym, bakery, coffee, laundry with lit interiors and neon
  signs), random buildings beyond, lamps with radial light pools, a big screen (ad, or a BREAKING layout via
  `screen`/`screenSub`), the N7 night bus with Theo at the wheel (`bus`, `busZ`, `theoExpr`), a dog (`dogT0`,
  `dogZ0`, `dogV`, `dogX`), a robin on a lamp (`robin`, `sing`), and `power`/`flicker`/`sky`/`stars`. Wide
  decals use `decal()` perspective strips. The bedroom gained a `cat` (breathing, `twitch`, `dream` bubble).
  `stage.tsx`: `orderItems` drops items wholly behind the camera (they chained sort cycles). Episode helpers
  `crowd()` and `queue()` in `no-sleep.ts`. `check-anchors` now flags only word anchors past the scene end
  (plain numbers past it are deliberate walk-through keys). `blackouts` has `hold: 1.2` for "Fine.".
- **`stage3d` scene type + EP03 opening (2026-12-05).** `SceneSpec.stage3d = { room, cam, actors, handheld }`
  renders `src/stage3d/SceneStage.tsx` in place of the 2D world; HUD, overlays, inserts, captions and audio
  are unchanged. Camera keys are word-anchored (`sampleCam3`: each move eases with the key it ends on,
  `cut: true` holds then jumps, `focus`/`blur` give DOF); a hand-held sway is layered on (`handheld`, 0 to
  turn it off); the 2D `cam.zoom` (punches, retention creep) narrows the fov. Rooms live in
  `src/stage3d/rooms/` (`kit.ts`: `shell`, `cityBand`, `solid`, `item`; `bedroom.tsx`: window to a lit city
  and a neighbour mowing at 3 a.m., options `tod`, `curtain`, `clock`, `neighbour`; `office.tsx`: wall clock
  `hour` for time-lapses, `contract`, `phone`, marks in its header). The 3D rig gained `tilt` (lying down),
  `bedY`, `ground`, `headOnly`, and passes `away` to StickFigure so the back of a head shows no face.
  New: `manager` look, `paper` insert (a document with a circled clause), the rule card stacks long values.
  Helpers: `scripts/check-anchors.mjs` and `scripts/frames.mjs` (see Test helpers).
- **2.5D stage + pilot (2026-12-05).** `remotion/src/stage3d/stage.tsx` is a true perspective renderer for flat-
  coloured 3D sets: camera with position, yaw, pitch, fov; near-plane clipping (the camera can fly through a
  window); back-face culling and one-light flat shading; boxes, quads with holes (windows), floor ellipses;
  painter's sort by 3D bounding boxes (`orderItems`: two boxes apart along an axis with the camera on
  one side are ordered by that, then a topological sort; overlapping boxes fall back to distance + bias), so
  each item must be ONE simple solid (table top and legs, mugs, sofa seat and back are separate items; give
  `bounds` for billboards and custom drawings); depth of field (everything past focus + range is
  blurred). `stage3d/actor3d.tsx` is a 3D rig: the rig's pose angles give the skeleton in the body's plane,
  then it is built in the world with real body width and depth (shoulders at the torso's edges, hips apart),
  turned to the actor's yaw, feet on the floor or hip on the seat. Seated + idle, 3D two-bone IK rests the
  hands on the knees. Every joint is projected and the body is drawn in a FIXED layer order chosen from which way it faces
  the lens (facing: far arm, far leg, hood, torso, near leg, head, near arm; seated: torso, legs, then arms
  resting on the knees, the far upper arm behind the body when turned well away; back to the lens: arms and
  legs behind the torso) - never re-sorted per frame by depth, which made hands and legs flicker. Parts: torso as a
  box (front + side faces, so a 3/4 turn shows; hoodie strings/pocket on the front face, hood behind the
  neck), each arm and leg as one outlined piece, hands, shoes pointing along the feet. Only the head comes
  from StickFigure (`part="head"`). Seated pose SIT3: thighs slope to the knee, default seat height puts the
  feet flat (~86); a thigh pointing at the lens is cheated to >=60% of its length on screen. Pilot:
  `src/compositions/Pilot25D.tsx` (Dev folder, 24 s): fly-in from the street through a floor-3 window, wide push
  with drift, Theo walks in and sits, tilted 3/4 orbit, medium close-up with DOF, crane up. Output
  `out/Pilot25D.mp4` (renders in ~40 s). Not yet wired into episode SceneSpecs: next step is a `stage3d` scene
  type (room builders + shot list) so episodes can use it.
- **Rig `turn`** (StickFigure prop, actor key): 0 profile … 1 facing the camera. EP02 roof sitters now face out
  of the bench (`turn: 1`); the `bench` prop is redrawn as a front-view bench with a visible seat top.
- **Post-upload fixes (2026-12-05, EP02 already on YouTube, not re-rendered):** callouts follow moving props
  (`prop` on callouts, label clamped on screen; toast/bus/GPS/station); actor floor shadows drawn in their own pass
  before props so they no longer paint over a car in front; roof sitters on a bench with `sit`; the "fourth floor,
  fifth, sixth" climb restaged beside a new `facade` prop (numbered floors on the words, camera rises via the new
  scene `headroom`); ocean rain is now fast falling drops (`fall` set key on the ocean set) and the lifted water
  drops in 0.7 s on "water". Lessons: "Staging checklist" in `references/style-guide.md`. `scripts/probe.mjs`
  path fixed for Windows.
- **Natural colours everywhere.** `remotion/src/world/palettes.ts` holds real materials (`mat`) and one
  palette per set (`env`). Bedroom = warm wood/cream, kitchen = white + sage tiles, street = brick/concrete/
  blue sky, park = greens, ocean = blues, orbit = black space + blue Earth, rooftop = tar/concrete/iron.
  Brand indigo/mint is now UI-only (overlays, chapter cards, diagrams, `void` set). Props are drawn in real
  materials. Shadows are neutral, not indigo.
- **Crowd skin variety:** `crowdSkin(seed)` in `looks.ts`; any actor with `outfit: <number>` gets a varied
  natural skin tone.
- **Fonts bundled** in `remotion/public/fonts` (no Google Fonts fetch at render time).
- **EP02 storyboard reviewed** (all 40 scenes, estimated timing ≈ 11:07). Fixed: purple globe in the
  spin diagram, purple cars, plum awnings, "UNKNOWN" stamp covering captions.
- **Thumbnail:** `Thumb-GravityOff24h` (sky background, "GRAVITY / OFF FOR / 24 HOURS", "What if?" badge).
  Its CTR was poor; it was replaced by **`Thumb-GravityOff24h-v2`** (`src/compositions/ThumbPhone.tsx`):
  Pip clinging to a lamppost, a bus, a house and sea water falling up into space, and the words
  "DON'T / LET GO". Render it with `npx remotion still Thumb-GravityOff24h-v2 out/Thumb-GravityOff24h-v2.png`.
  `ThumbPhone` takes `lines`, `highlight`, `chip`, `expression`, `fig` (Pip's hip x/y, rotation, scale) and
  `pose` overrides, so it can be reused for later episodes. See lessons-learned 83.
- **EP03 thumbnail:** `Thumb-NoSleep` (`src/compositions/ThumbNoSleep.tsx`): "+8 HOURS / FOREVER", Pip upright in
  bed at 3:00, and a city with every light on. Render it with `npx remotion still Thumb-NoSleep out/Thumb-NoSleep.png`.
- **Docs:** `SKILL.md`, `references/style-guide.md`, `character-bible.md`, `episode-format.md` updated with
  the colour rules, cast skin rules, new sets, props, overlays and hooks.

- **Grips:** actors hold props, points and each other's hands (`grip` key, arm IK). Hanging actors
  hang from the gripping hand.
- **Animation overhaul** (`src/character/motion.ts`): spring pose transitions with overlapping action and
  anticipation, lean into travel, air drag on floating limbs, landing squash, speed ghosts, breathing,
  graded/double blinks, eye darts, expression cross-fade + head pop, curved limbs, livelier walk cycle,
  layered camera drift. Captions: more space between words, gentler pop.
- **Filmstrip tool:** `scripts/filmstrip.mjs` renders a run of frames from one moment for motion checks.

- **Environment pass (2.5D, living world, weather, retention)** — modelled on the techniques of a
  reference explainer the user shared (perspective rooms, shallow depth of field, birds, rim light):
  - `world/depth.tsx`: perspective ground planes on every set (street, park, rooftop, kitchen, bedroom).
  - Depth of field from camera zoom (`Layer` blur), `focus` hook, `dof` scene field.
  - `world/life.tsx`: bird flocks at two depths, planes + contrails, rooftop steam, blurred foreground
    framing; building windows switch on/off over time.
  - `world/weather.tsx`: `weather` per scene (rain, storm with lightning, snow, wind, fog, dust, zeroG
    debris) at three depths; `burst` and `lightning` hooks.
  - `meter` overlay (feeling bar above a character).
  - `engine/retention.ts` + `scripts/retention.mjs`: dead-stretch report; automatic slow push-in in gaps.
  - EP02: weather on 18 scenes, storm in `fallback`, landing dust + confetti in `drop`, meters and
    punches in the long gaps (dead time cut from 324 s to ~120 s, mostly animated cards).
  - Rooms and coverage pass:
    - `RoomShell` (`world/depth.tsx`): perspective ceiling + side walls in bedroom and kitchen.
    - `overlays/Inserts.tsx`: `insert` hook cutaways (phone, clock, grab, object, top-down, headline);
      8 placed in EP02.
    - `world/crowd.tsx`: background crowds (walk/stand/float/hold) on street and park sets.
    - `engine/ambience.ts`: per-scene sound beds, thunder on lightning, whoosh on insert cuts.
  - Physics pass:
    - `engine/physics.ts`: per-scene gravity (keyable) and gusting wind; cloth chain for the scarf;
      `drop` ease. Long clothes, floating limbs, ropes, crowds react to it.
    - Adult builds ~4 heads tall, kids 3.2 (`BUILDS` in `character/rig.ts`); per-set `actorScale`.
    - Grab close-up redrawn as a real wrist clasp; rooftop grab restaged (Pip streams downwind).

  - Action pass (every action matches the narration):
    - Word anchors (`"L2:phone"`, `"L1:next#2"`), key-level `hang`, prop state `v`, action props
      (door, roof door, tape roll/strip, towel, coffee pot, toaster), action poses (floorSit, sitKnees,
      landCrouch, pull, glide, workHigh, workLow, brace, holdHead, crouchFloat), `hurt`/`relief`,
      `physics.updraft`, movable countdown ring.
    - Crowd `hold` redesigned: people hug their pole or stream like flags (no walking on walls).
    - EP02 restaged scene by scene: alarm reach, push-offs, coffee pour, toast, cat glide, head bonk,
      bouncing kids, chain grabbing one by one, phone grab while drifting, roof door pull + slam,
      Mrs. Okafor taping the window, Mr. Lee stuffing a towel under the door, bottles passed hand to
      hand, floor sitting at hour 24, landing on the floor when gravity returns, updraft at the end.

  - Smoothness pass (after review of the action reel): engine fixes for everything that read as
    teleporting or snappy:
    - hang pulls blend in and out over distance (no body jumps when grabbing or letting go);
    - grips start at their key (they were active from frame 0);
    - softer pose springs, slower for bigger moves; motion changes cross-fade; facing changes turn;
    - flail is a readable 0.8 s paddle, not a 0.4 s blur; `out` ease softened; new `push` ease;
    - the camera never shows past the edge of a set (the grey band / mirrored ground at zoom < 1).
  - Motion audit (`scripts/motion-audit.mjs`): steps every actor through the real engine at 30 fps and
    reports teleports, jerks, spins, arm snaps, elbow flips, out-of-reach grips, sitting in mid-air and
    walking in mid-air. EP02 went from 651 findings to 0 apart from deliberate hauls.
    Also `scripts/words.mjs` (word times) and `scripts/probe.mjs` (solved rig at a moment).
  - Hands never hide behind the head: raised arms fan clear of it, holding hands draw in front,
    `curl` hugs the shins, `glide` reaches ahead, `wave` stays forward of the face, `holdHead` rubs
    the back of the head. The audit reports `arm-hidden`.
  - Immersion pass: air particles are world-anchored (parallax), no lens droplets / bokeh in
    outdoor scenes, animated grain + lighter vignette, richer skies with a horizon bloom, clear
    window views (beams start at the sill), birds tumble when gravity is off.
  - EP02 restaged again for physical sense: wake reach on his side, door push-off glide, pot reach,
    cat wall push, kids ricocheting between two lamp posts, chain members drifting into place one by
    one, Pip pushing off the post to the phone, Theo anchored at the roof hut hauling Pip in and through
    the door, bottles tossed hand to hand, hovering (not sitting) at the countdown, a real fall and
    landing, Pip swinging round his grip in the updraft.
  - Review fixes (2026-12-05, from watching EP02 in Studio):
    - Kitchen repainted with real walls: warm wall colour, shaded side walls, ceiling, skirting, a wall
      clock (its second hand runs) and a calendar. Before, the white cabinets on a pale wall read as no walls.
    - `setProps: { fridge: false }` hides the kitchen's own fridge; the `mass` scene animates a fridge prop,
      and both were showing (two fridges at 1:56).
    - The cat-scene bonk (1:42) and the Pip/Theo race (hour sixteen) now push off and hit the bedroom's
      side walls, not empty air. The bedroom set is one frame wide (1920), and the camera never shows
      past a set's edge, so its side walls are the outer ~70 px of the frame: wall contacts sit at
      x ≈ 40 (left) and x ≈ 1890 (right) on the actor plane.
    - Walls missing in Studio only: Studio keeps neighbouring scenes mounted (six kitchens at once), so
      fixed SVG ids (`kWall`, `kTile`, ...) were duplicated and `url(#kWall)` picked a copy in a hidden
      scene, which paints nothing. Every `<defs>` id now carries `useUid()` (`src/world/uid.ts`); new
      sets, props and overlays must do the same.
  - **Scored music (from EP03): `scripts/music-score.mjs <episode>`** makes one instrumental cue per stretch
    of scenes with **ACE-Step 1.5** on the local GPU (MIT licence, free to monetise), each cue made to its
    stretch's length so it plays through once, normalised to -16 LUFS. The cues are the `music.beds` with a
    `prompt` (mood, instruments, tempo; never an artist or song name) and a `bpm` (pin it: left alone, the
    planner picked 70 BPM for the city rush) and, on dark cues, a minor `key` (it gave the chase E♭ major); `--dry` lists them, `--only=a,b` remakes some, unchanged cues
    are cached (`public/episodes/<id>/music/cues.json`). `--provider=elevenlabs` uses ElevenLabs Music instead
    (needs `ELEVENLABS_API_KEY` and a paid plan for commercial use).
    - Setup: ACE-Step 1.5 cloned to `D:/AI/What If/ace-step-1.5`, `uv sync --python 3.11` (the default
      Python 3.14/3.15 is too new), uv cache on D: (`UV_CACHE_DIR`). Weights in its `checkpoints/` (~10 GB,
      first run). The driver `scripts/music_acestep.py` uses the 2B turbo DiT and the **0.6B** planner LM with
      CPU offload (the 1.7B planner ran out of memory on the 8 GB GPU). About 40-80 s per cue; close
      VoiceStudio / the narrator model first. Override paths with `RR_ACESTEP_DIR`, `RR_ACESTEP_PYTHON`.
    - I can't listen: check each cue's shape on a spectrogram (`showspectrumpic`) and its loudness
      (`ebur128`), and ask the user to listen in Studio.
  - Music (EP02): `scripts/music.mjs` (`npm run music`) composes five original beds sample by sample (no samples,
    no AI model, free to monetise): `curious`, `wander`, `danger`, `countdown`, `resolve`, each looping
    seamlessly and normalised to -16 LUFS. Episodes take `music.beds` (one bed per stretch of scenes,
    crossfaded, `src: null` for silence) and `music.duck` (level under the narrator), planned per frame
    by `src/engine/music.ts`. EP02: `voiceVolume: 0.8`, music `volume: 0.32, duck: 0.5` (music ~17 dB under the
    voice while he speaks, mix -16 LUFS), beds change on the chapter cards and stop
    dead when gravity returns. Looping beds need `loopVolumeCurveBehavior="extend"` on the `<Audio>`:
    by default the volume callback's frame restarts at every loop, which put the fades and ducking in
    the wrong places (and left Studio's preview silent).

### EP03 render review fixes (2026-12-06)

- `stage.tsx`: `Fog` with `fogBand()`; `Item.actor` and `Item.seat` with `seatOrder()` in `orderItems` (used
  when `frontOf` returns 0); `drawOne()` is exported for custom drawables that order their own parts.
- `actor3d.tsx`: `grip {f, y, w}` (both hands on a bar by two-bone IK).
- `rooms/decal.tsx`: `decal()` puts flat art on a face in perspective strips (the clock face).
- Rooms: bedroom `sleeper` and the mower; office desk at 148 with `laptop()` and a one-item bookcase;
  street and terrace extended to ±90000 with fog; terrace window rooms, door reveals and back rows; tram
  rear, band and wheel fixes; bus wheels inside the side items.
- `overlays/earth.tsx`: an orthographic globe from hand-drawn coastlines (used by `World.tsx`).

### Vehicle recheck and the sort (2026-12-06)

- `stage.tsx`: `frontOf` gives no constraint when separating axes disagree; `screenHull` clips boxes at the near
  plane and the sort tests projected outlines (`hullsOverlap`); `Item.table` with `tableOrder`; one `pairOrder`
  shared with `scripts/sort-debug.mjs` (`sortInternals`).
- Street: tram and bus sides in panels between doors with lintels; tram windows spaced per wall stretch; inside
  faces on the bus front/back and tram front; dim unlit bus cabin; bench legs in the seat item.
- Office: chair stem in the cushion item, post in the backrest item; desk legs and top one `table` item.

### Twist stings and music drop-outs (2026-12-06)

- Scene `musicDips: [{ at, until, level?, fall?, rise? }]`: `src/engine/music.ts` multiplies the music gain down
  to `level` (0.08) around a twist, on top of the narrator ducking. Anchors are checked by preflight.
- `scripts/sfx.mjs` adds `sting.wav` and `reveal.wav` (peak 0.6 s in: cue at `"<word>-0.6"`). Running the whole
  script rewrites the ambience files (not byte-identical): restore them with git if you only wanted new sounds.
- Check a twist in the mix with an audio-only render of a few seconds (`npx remotion render <comp> x.wav
  --codec=wav --frames=a-b`, ~35 s) and momentary loudness (`ffmpeg -v verbose ... ebur128=framelog=verbose`).

### Bus ceiling and temp bundles (2026-12-06)

- Street bus: the roof is one item with a ceiling face under it (and a strip light while `busLights` is on).
- `stills`, `filmstrip`, `storyboard`, `reel` scripts delete their temp bundle on exit (they filled C:).

### Far buildings (2026-12-06)

- Street: the building rows run from `B_NEAR` (-34000) to `B_FAR` (52000), shops between `Z_NEAR` and `Z_FAR`,
  plain `far` blocks beyond that fade toward the horizon colour and lose windows with distance; the skyline
  across the far end is gone. Once `darkZ` reaches `Z_NEAR`, everything is dark.
- `cityBand` (kit): solid blocks in rows along streets, `facing` "-z" or "+x", `ref` for the nearest row when
  a city is split around the fog. Bedroom and office draw far rows, then `fogBand`, then near rows.

## Setup and finishing notes (EP02 steps 1–5 are done; kept as the recipe for the next episodes)
1. **Narrator: designed voices on accelerated VoxCPM2** (`provider: "voxcpm"`). EP02 uses
   `voice: { provider: "voxcpm", ref: "voices/explainer", seed: 7, sentencePause: 0.5 }` and `lineGap: 0.9`.
   - **Why:** VoxCPM2 sounds best, but through VoiceStudio it runs ~5x real time with no accelerator, and
     its clone of "What if 2" read at ~4 words/s; every way of slowing it (time-stretch, slowed reference,
     style prompt) sounded artificial. So the narrator is now a *designed* voice: VoxCPM2 voice design
     made 12 candidates from text descriptions with an unhurried pace built in; the user picked
     `explainer` (#12) for EP02 and liked `warm-guy`, `warm-woman(-alt)`, `british(-alt)`, `explainer-alt`.
     Each lives in `remotion/voices/<name>/` (`ref.flac` + `ref.txt` + `voice.json` with the description
     and seed that made it). Cloning from that sample copies its voice *and* its pace.
   - **Engine:** `scripts/clone_narration.py` (nano-vllm-voxcpm: Triton + FlashAttention), ~0.55 s per second of audio
     on the RTX 3070 laptop. Env: `D:/AI/What If/voxcpm-accel/.venv` (Python 3.11, torch 2.8 cu128,
     triton-windows 3.4, flash-attn 2.8.3 community wheel for cu128/torch2.8/cp311, sha256 checked against
     the release). Model weights: VoiceStudio's cached `openbmb/VoxCPM2`. Override with `RR_VOXCPM_PYTHON`
     / `RR_VOXCPM_MODEL`. Close VoiceStudio first: one TTS model fits the 8 GB GPU.
   - **8 GB notes:** context 1024 tokens (warmup at 4096 OOMs), KV cache fixed at 32 blocks (auto-sizing
     comes out negative; with exactly enough blocks a long take crashed the worker), generation capped at
     2 tokens per character (~2.5x the expected length). Reference clips are encoded by the audio VAE in
     a separate process before the engine loads (in-engine, clips over ~11 s OOM) and cached under
     `%LOCALAPPDATA%/ripple-rules/voxcpm2-latents`.
   - **Pacing without stretching:** `sentencePause` voices each sentence of a line on its own and joins
     them with real silence; `lineGap` (episode) sets the air between lines. Runtime per saved voice,
     measured on 20 EP02 lines before these were added: explainer 8m22s, explainer-alt 9m01s, warm-guy
     9m32s, warm-woman 9m41s, warm-woman-alt 9m17s, british 10m25s, british-alt 9m42s. EP02 also got 8
     new beats (kitchen crumbs, cat with no down, floating dog, chain, jogger, boiling water, Pip/Theo race,
     cars falling back). Voiced 2026-12-05: 123 lines, 449.7 s of narration, runtime 10:08 (word alignment clean).
   - **New voices:** `python scripts/clone_narration.py --design "<description>" --script sample.txt
     --seed N --out voices/<name>/ref.flac`, then copy sample.txt to `ref.txt`.
   - Older providers still work: `voicestudio` (OmniVoice with `tempo`/`durations`), `sapi`, `elevenlabs`.
2. Re-run `npm run storyboard -- EP02-GravityOff24h` after voicing (real timing shifts scenes), check it.
3. Final render: `npx remotion render EP02-GravityOff24h out/EP02-GravityOff24h.mp4` (`remotion.config.ts` renders on the GPU with `angle` and 12 tabs: 150 frames in 21 s on the RTX 3070 laptop vs 139 s with Chrome's default software drawing; the full episode ≈ 45 min instead of ≈ 3.5 h).
   Then look at both sides of every cut: `node scripts/cut-sheet.mjs out/X.mp4` (lesson 180), and finish the file in one go:
   `node scripts/finish.mjs X --gain=<target minus measured> [--patch=a-b:file]` (limiter, patches, exact BT.709 colours, HD and 4K,
   measured at the end; about 5 min; lessons 181-182). The separate steps it replaces (EP02, 2026-12-05: render 14 min, limiter seconds, upscale 6 min):
   - **Peak limiter** (the render's true peak hit +0.5 dBFS where sfx stack up): audio only, video copied —
     `ffmpeg -i out/X.mp4 -map 0 -c:v copy -af "aresample=192000,alimiter=limit=0.84:attack=5:release=60:level=disabled,aresample=48000" -c:a aac -b:a 320k -movflags +faststart out/X-fixed.mp4`
     (peaks -1.5 dBFS, loudness unchanged).
   - **4K upload copy** (YouTube gives 4K uploads a better codec and bitrate, which also cleans up the 1080p
     stream): `ffmpeg -i out/X.mp4 -vf scale=3840:2160:flags=lanczos -c:v h264_nvenc -preset p7 -tune hq -rc vbr -cq 18 -b:v 0 -maxrate 80M -bufsize 160M -profile:v high -pix_fmt yuv420p -c:a copy -movflags +faststart out/X-4K.mp4`
     (~24 Mbps, 1.8 GB for 10 min). A native `--scale=2` render would be a little crisper but several times slower.
   - **Fixing one scene after the final render** (EP05's channel reveal, 2026-12-12: 27 s instead of a 15 min
     re-render). It works when the scene starts and ends on a cut (`enter: "cut"` on it and on the next scene) and the
     fix is visual only (same lines, same sfx).
     1. Find the frames: `node scripts/frames.mjs <ep> <scene>@0 <next>@0` gives A and B.
     2. Render only those: `npx remotion render <Comp> out/X-scene.mp4 --frames=A-(B-1)`, then check that
        `ffprobe -count_frames` says B-A.
     3. Splice it into the master's video, keep the limited audio from `X-fixed.mp4`, and encode the 1080p and
        the 4K in one pass:
     `ffmpeg -i out/X.mp4 -i out/X-scene.mp4 -i out/X-fixed.mp4 -filter_complex "[0:v]split=2[m1][m2];[m1]trim=end_frame=A,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[m2]trim=start_frame=B,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0,format=yuv420p,split=2[v1][v2];[v2]scale=3840:2160:flags=lanczos[v4]" -map "[v1]" -map 2:a -c:v libx264 -preset slow -crf 16 -c:a copy -movflags +faststart out/X-v2-fixed.mp4 -map "[v4]" -map 2:a -c:v h264_nvenc -preset p7 -tune hq -rc vbr -cq 18 -b:v 0 -maxrate 80M -bufsize 160M -profile:v high -pix_fmt yuv420p -c:a copy -movflags +faststart out/X-v2-4K.mp4`
     Check the frame count, and look at frames A-1, A, B-1 and B.
     Several scenes at once (EP05's end card and reveal, after the user's new Flint poses): render each range, then
     `concat=n=` one more segment per scene, taking the gaps between them from the raw render with
     `trim=start_frame=..:end_frame=..`. Always splice into the RAW Remotion render `X.mp4`, never into the encoded
     `X-fixed.mp4`: each re-encode of an already-encoded file loses a little detail. Only the audio comes from `-fixed`.
     A scene that enters with a transition starts at its `frames.mjs` @0 frame, which already counts the overlap.
   - **Short** (`src/shorts/<id>.ts`, composition `Short-<Name>`, see `episode-format.md`): check the timeline with
     `node scripts/short-plan.mjs <id>`, then stills, then
     `npx remotion render Short-<Name> out/Short-<Name>.mp4 --crf=16` (38 s took 1 min 20 s). Finish the audio for
     phones, a little louder than the episode (-14 LUFS, peaks -1.5 dBFS):
     `ffmpeg -i out/Short-X.mp4 -map 0 -c:v copy -af "volume=<gain>dB,aresample=192000,alimiter=limit=0.84:attack=5:release=60:level=disabled,aresample=48000" -c:a aac -b:a 320k -movflags +faststart out/Short-X-final.mp4`
     with <gain> = -14 minus the measured loudness (EP05 Short: measured -15.8, +1.8 dB gave -14.4 LUFS after the limiter).
4. Thumbnail: `npx remotion still Thumb-GravityOff24h out/Thumb-GravityOff24h.png`.
5. Done: `voice.mjs` writes per-word timings into the manifest (`words`) via `scripts/align-words.py`,
   and both word anchors and the caption highlight use them. Needs VoiceStudio's venv python (or
   `RR_ALIGN_PYTHON`); `--no-align` skips it, `--realign` aligns every take again without re-voicing.
   - **Forced alignment** (default): torchaudio's `WAV2VEC2_ASR_BASE_960H` (English CTC, 360 MB, in the
     torch hub cache at `~/.cache/torch/hub/checkpoints`; downloaded 2026-12-05) lines the script's own
     letters up with the audio: word starts within ~20–30 ms, all of EP02 in ~30 s on CPU. Its greedy
     transcript is compared with the script (letter by letter) to warn about garbled takes (lines of
     4+ words). `RR_ALIGN_ENGINE=whisper` uses faster-whisper instead (also the automatic fallback):
     it put words after a pause 0.3–0.5 s early and ran ~0.08 s early mid-phrase.
   - Then every start is checked against the take's audio: a word right after a pause starts where the
     sound starts (EP02's 81 sentence starts: median error 0.29 s with whisper, under 0.01 s now).
     `python scripts/align-words.py --snap <manifest>` re-applies just that step to a manifest.
   - Captions used to spread a line's duration over its words by length (start and end matched, the
     middle drifted); they now light each word at its aligned start.

## Test helpers
- `node scripts/stills.mjs <CompositionId> <outDir> <frame...> [--scale=0.5]`: single PNG frames for checks.
- `node scripts/runtime.mjs <episodeId>`: scene start times and the total runtime as rendered.
- `node scripts/check-anchors.mjs <episodeId> [--scene=id]`: resolves every `at`/`until`/`from` (montage
  slices against the scene they show); fails on misspelled words, missing lines, times past the scene end.
- `node scripts/frames.mjs <episodeId> scene@anchor ...`: episode frame numbers for stills.mjs.
- `bash scripts/sheet.sh <episodeId> <outDir> <scale> scene@anchor ...`: renders those stills and tiles them 3
  across into `<outDir>/sheet.png` (one image to review a whole batch).

- `npm run preflight -- <episodeId>`: typecheck + check-anchors (with key order) + motion audit + sort scan;
  exit 1 on any failure. Run before every render.
- `node scripts/check-anchors.mjs` also fails when keys setting the same value are written out of time order
  (the engine plays keys by time, so such a key jumps the queue).
- `node scripts/sort-debug.mjs <episodeId> --scan [--step=0.5] [--scene=id]`: samples every stage3d scene and lists
  moments where the painter's sort had to break a cycle (something may draw in the wrong layer). With
  `<scene>@<t>` instead of `--scan` it prints that moment's draw order, the broken pairs and the cycle behind each.

## Rendering on a cloud / offline machine
Remotion normally downloads its own Chrome. If it can't, pass an installed one:
`--browser-executable=<path-to-chrome>` for `remotion render` / `remotion still`, and
`REMOTION_BROWSER=<path>` for `scripts/storyboard.mjs`.
