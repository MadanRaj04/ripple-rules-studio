# Project history (from scratch to now)

This is how Ripple Rules was built, in order. It shows *why* the engine looks the way it does. For the
rules that came out of each step, see `lessons-learned.md`. For feature details, see `HANDOFF.md`.

## 0. Before code: the channel idea (before 2026-12-04)

The user wrote a YouTube starter kit and the main-character notes (now in `channel-brand-kit.md`):
- the name, tagline and logo idea;
- the colours and fonts;
- the thumbnail rules;
- a 6–8 minute video template ending in a Ripple Report;
- 10 episode ideas;
- the host Pip: coral head, cream line body, mint scarf, and a mint ripple whenever a rule changes.

The format was modelled on a what-if stickman explainer. The plan from day one was to turn the finished
pipeline into a reusable Claude skill for weekly episodes.

## 1. Studio and pilot (2026-12-04)

- Built `ripple-rules-studio/` as a skill-ready folder: `SKILL.md`, `references/`, and the `remotion/`
  engine (Remotion 4, React, TypeScript, SVG).
- **Episodes are data files** (`src/episodes/<id>.ts`). The engine draws everything:
  - the character rig (poses, motion cycles);
  - sets and props;
  - camera, overlays, captions;
  - voice timing and transitions.
- EP01 `gravity-off`: a ~2 min pilot. Brand compositions: `Logo`, `Banner`, `IntroSting`, `CharacterSheet`,
  and the thumbnails.
- EP02 `gravity-off-24h` drafted as the first long-form episode, with a dressed cast (Theo, Mrs. Okafor,
  Mr. Lee, kids, astronaut).

## 2. Look and animation passes (2026-12-04)

1. **Natural colours.** The user disliked the all-purple look. Every set got a natural palette
   (`world/palettes.ts`), people got natural skin and clothes, and brand colours became UI only. Fonts were
   bundled. EP02 thumbnail made.
2. **Grips with arm IK:** people really hold objects and each other.
3. **Animation overhaul (`character/motion.ts`):**
   - springs, anticipation, overlapping action;
   - breathing, blinks, eye darts;
   - curved limbs;
   - the filmstrip tool.
4. **Environment pass:**
   - perspective ground planes, depth of field, room shells;
   - birds, planes, steam;
   - weather (rain, storm, snow, fog, zero-g debris);
   - insert cutaways, background crowds, ambient sound beds;
   - a retention report (dead stretches).
5. **Physics overhaul:** per-scene gravity, wind, the scarf as a cloth chain, adult proportions (~4 heads),
   set-scaled actors.
6. **Action overhaul:** word anchors so every action lands on its spoken word. Action props and poses were
   added, and EP02 was restaged scene by scene.
7. **Smoothness pass** after the user's reel review (teleporting, snapping): engine fixes plus
   `motion-audit.mjs`. EP02 went from 651 findings to 12 deliberate ones.
8. **Hands never hide behind the head; immersion fixes:** world-anchored particles, richer skies, clear
   windows, birds tumbling in zero-g.
9. `SESSION-CONTEXT.md` written so the work could move from a cloud session to the user's laptop.

## 3. Voice, timing, music, render (2026-12-05, on the laptop)

1. **Voice-over:**
   - First voiced with the local VoiceStudio app (OmniVoice).
   - The user preferred VoxCPM2, so it was set up accelerated (nano-vllm-voxcpm, flash-attn) in
     `D:/AI/What If/voxcpm-accel`.
   - Cloning the reference copied its fast pace, and every slow-down sounded artificial.
   - So 12 narrator voices were *designed* from descriptions. The user picked `explainer`.
   - EP02 was voiced at 10:08 (123 lines) with `sentencePause` 0.5 and `lineGap` 0.9, plus 8 new story beats.
2. **Word timing:** forced alignment of the script with wav2vec2 (20–30 ms accuracy) replaced whisper (which
   put starts after pauses early). Captions light each word as it is spoken.
3. **Storyboard and review fixes:**
   - real kitchen walls;
   - one fridge;
   - Pip kept visible;
   - unique SVG ids, so walls no longer vanished in Studio.
4. **Music:** five original beds composed sample by sample (`scripts/music.mjs`), crossfaded per chapter and
   ducked under the narrator. Mix: voice 0.8, music ~17 dB under while he speaks, -16 LUFS.
5. **Render on the GPU** (angle, 12 tabs), 6.6x faster. Finishing:
   - peak limiter (the true peak was +0.5 dBFS);
   - 4K lanczos upscale with NVENC for a better YouTube encode.
6. Banner adjusted. **EP02 uploaded to YouTube.**

## 4. Post-upload fixes (2026-12-05; EP02 not re-rendered)

The user watched the upload and found:
- callouts stuck in place while their objects moved;
- a shadow painting over a car;
- squatting instead of sitting;
- a building climb staged mid-street;
- slow ocean rain.

All were fixed in the engine and scene, checked with stills, and written into the style guide's
"Staging checklist". A follow-up found the bench sitters side-on to a front-facing bench. Fix: the rig's
`turn` (body toward the camera) and front-facing sitters.

## 5. True 2.5D: the 3D stage (2026-12-05)

The user asked for real 2.5D like their reference video (`references/what_if_you_had_500_EQ.mp4` plus
online references): tilted cameras, several angles of one room, and immersive zooms. The pilot was a test,
not an episode.

1. **`src/stage3d/stage.tsx`:** a true perspective renderer.
   - Camera position, yaw, pitch and fov.
   - Near-plane clipping, so the camera can fly through a window.
   - Back-face culling and flat shading.
   - Depth of field.
   - `Pilot25D` (24 s): fly-in from the street through a window, a wide push, a 3/4 orbit, a close-up with
     depth of field, and a crane up.
2. **Seating, round 1:** sitters floated in front of the sofa with stub legs. The joints were then posed in 3D
   and projected, with the hip on the seat.
3. **Seating, round 2:** thighs read as sideways bars under the hoodie. Seated legs were drawn over the hem,
   with narrower knees and the cheated thigh length.
4. **Seating, round 3:** from the user's reference frame, the 3D rig. The torso is a box that turns, both arms
   show, hands rest on the knees by IK, and sitters turn toward each other.
5. **Layering:** fixed body layer order and heads on the collar. The stage now does a bounding-box painter
   sort, and the furniture was split into simple solids (mug on the table, legs under the top).
6. **Props:** plants grow from the soil on stems.

## 5b. Story improvements begin (2026-12-05)

- The user supplied a "story-loop" skill (the Dopamine Addiction Loop: Stakes, Big Question, Head Fake,
  Re-Hook).
- It was adapted to the channel in `references/story-loop.md` (draft).
- It was tested on a first EP03 draft, "What If Nobody Ever Needed Sleep?" (`stories/ep03-no-sleep/`:
  12 loops plus an episode loop, ~6:50).
- The user's answers on v1: teens and adults, not kids; twists are welcome; the Day 6 tone is fine if it
  helps retention; at least 7 minutes (10 is fine); any ending, as long as it holds viewers.
- **EP03 v2** followed them: the exam became a job interview, and coffee, night-sky and friendship loops were
  added, with a dilemma → twist → payoff ending (~1,200 words, ~8:00).
- `story-loop.md` was **saved as v1** with these rules, plus two named patterns: the escalating stakes chapter
  and the dilemma ending.
- A review of v2 then found six problems: 14 spoken questions, stakes with nothing at risk, guessable head
  fakes, "Meanwhile" jumps, a Loop 0 that spoiled the twists, and rushed drama with plot holes.
- `story-loop.md` **v2** added long-form rules:
  - 5–7 scene loops;
  - at most 3–4 spoken questions;
  - the stakes, guess and domino tests;
  - no spoilers in Loop 0;
  - no deus ex machina;
  - a continuity ledger;
  - the hero earns the ending.
- **EP03 v3** was rewritten to these rules (~1,530 words, ~10:00, six scene loops). - A review of v3 found three timing and logic snags (the tram, the coffee callback, Theo's rescue), fixed in
  **v3.1**. The skill became **v2.1**: a clock and geography check, a callback check, and a general ending step.
- v3.1 is close to final and waiting for the user's approval before it is voiced.

- **2026-12-06, EP03 render review:** the user's notes on the first full render were fixed: bodies in
  bed, the clock, the mower, fog where the world ends, the office, crowd collisions, vehicle layering,
  wheels and seats, terrace interiors and a real globe. Next: re-render EP03.

- **2026-12-06, vehicle recheck:** the user caught the tram with no side wall after the review fixes. A
  full check of every tram and bus shot found sort cycles at the root of the layering faults; the sort was
  fixed and `scripts/sort-debug.mjs` added to scan for them before rendering.

- **2026-12-06, guards:** all EP03 3D faults logged in `references/3d-qa-checklist.md`; `npm run preflight`
  (typecheck, anchors, key order, motion audit, sort scan) now gates every render.
- **2026-12-06, far buildings:** in Studio the user saw the distant city standing across the end of the
  street as a wall facing the camera. The street's rows now run on into the fog, and the window views are
  real blocks in rows (checklist issue 37).
- **2026-12-06, EP02 thumbnail v2:** EP02's thumbnail had a poor CTR. It was redesigned for the phone feed
  (`Thumb-GravityOff24h-v2`, component `ThumbPhone`): Pip clinging to a lamppost, a bus, a house and sea
  water falling up into space, and "DON'T / LET GO". To be swapped on YouTube by the user (lessons-learned 83).
- **2026-12-10, engine upgrade committed and Rift ported:** the engine upgrade (camera presets, hands and speech,
  multi-speaker audio, diegetic UI, story linter) and EP04 "Remember Everything" staging were checked (preflight 5/5
  on EP03 and EP04; EP03 stills match the final render) and committed. The Rift Realms brand kit came in; its
  "Birth of the Rift" script became EP05; Flint's project was ported into `remotion/src/rift/`.
- **2026-12-06, EP03 final render:** preflight PASS, rendered at 1080p, peak-limited and upscaled to 4K
  (`out/EP03-NoSleep-4K.mp4`); hook thumbnail `Thumb-NoSleep` ("+8 HOURS / FOREVER"). Next: the user's review and upload.
- **2026-12-08, Engine Upgrade Phases 1–5:** upgraded cinematography (`cinematography.tsx` lens-space foreground
  frames, shot presets, deterministic z-order), character acting (`hands.tsx`, 5 new expressions, `speechEnergy()`,
  progressive `visualState` in both 2D and 3D `stage3d`), multi-speaker audio & -14 dB ducking (`audioMix.ts`,
  `tts-sanitize.mjs`, `voice.mjs` speakers, `knock.wav`/`thud.wav`), diegetic UI & safe zones (`safeZone.ts`,
  `DiegeticUI.tsx`), and strict story/shot-variety linting (`lint-story.mjs` in `preflight.mjs`). Five `Dev-P1`..`Dev-P5`
  showcase compositions added; EP01–EP03 100% backward-compatible.
- **2026-12-08, EP04 staged (`remember-everything` — "What If You Remembered Everything?"):** approved story bible &
  multi-speaker script (`stories/ep04-remember-everything/`), 5 bespoke word-keyed visual boards (`src/overlays/Memory.tsx`),
  optional 3D office props (`laptopOff`, `mugNote`, `binder`, `card`), 3D `weather`/`ripples` support in `Scene.tsx`,
  and 24-scene `src/episodes/remember-everything.ts` (`EP04-RememberEverything`). Passes 5/5 strict preflight and
  visual QA across 21 rendered stills. Next: user review in Remotion Studio, multi-speaker VoxCPM2 voicing, ACE-Step
  music scoring, and phone-first EP04 thumbnail.
- **2026-12-12, EP05 final render:** "What If Everything Could Pass Through Walls?" (`birth-of-the-rift`, the Ripple &
  Rift transition special, with Antigravity's Flint scenes). Preflight 5/5, rendered at 1080p in 15 min (7:46),
  peak-limited (-16.3 LUFS, -1.5 dBFS) and upscaled to 4K (`out/EP05-BirthOfTheRift-4K.mp4`). Thumbnail
  `Thumb-PassThroughWalls` ("WRONG / HOUSE!", component `ThumbThrough`); upload copy in
  `stories/ep05-birth-of-the-rift/upload.md`. The user kept "tear" as voiced.
- **2026-12-12, EP05 fixes and first Short:** the channel reveal redesigned on one axis (lesson 149), the user's new
  modular Flint on the reveal and end card, and a readable SUBSCRIBE button (lesson 150), each scene re-rendered alone
  and spliced in (`out/EP05-BirthOfTheRift-4K-final.mp4`). Then the first Short, `Short-EP05-Walls` (38 s, 1080x1920):
  a new `ShortCut` composition that re-frames the episode's scenes and reuses its voice takes (`src/shorts`).
- **2026-12-15, EP06 script v1 (draft for approval):** "Your Age Runs Backwards", option C of EP05's vote. Every midnight you
  lose a year; the years go to Theo; a real mouse experiment gives the way out. 137 lines, ~9:35 estimated. Story, ledger
  and sources in `stories/ep06-age-in-reverse/`.
- **2026-12-17, EP06 voiced, staged and scored:** "What If Your Age Ran Backwards?" (`EP06-AgeInReverse`, 9:42). The user approved the
  script on 2026-12-16. 137 lines in six voices (two designed for it: Pip as a child, Theo in his fifties), 13 cues, ten 3D
  sets (seven new, plus the flat dressed for two people), nine boards, and a real age rig (`age`, CDC heights). One wording changed: "*small*" for "*shorter*" at thirteen.
  Preflight 5/5. Not rendered: waiting for the user. Lessons 152-165.
- **2026-12-17, EP06 first Studio review by the user:** the head is really stuck in the railings; jumps in time are labelled and memories look like old
  photos; phones, the receiver, pens and pencils are held properly (`stage3d/hold3d.tsx`), with the channel's round hands; Pip's laptop is the
  shared model with a real inbox. New: `asset-library.md`, checks run per scene, the scan sees exactly what is drawn. Lessons 166-176.
- **2026-12-17, EP06 street closed (user note):** the sunny street ends in T-junctions with houses across them instead of open sky; two walkers
  no longer spin round at a cut. Lessons 177-179.
- **2026-12-17, EP06 rendered and finished on the user's word:** 9:42, HD and 4K. Four slips at cuts were found in the finished video and patched (nine
  ranges, 85 s). New: `cut-sheet.mjs`, `finish.mjs`, three checks in `stage-audit`, the `band` layout for Shorts. The first EP06 Short is finished;
  two more are drafts. Lessons 180-183.

## 6. Next (agreed with the user)

1. **3D rooms in episodes:** done 2026-12-05. The `stage3d` scene type (room builders plus word-anchored
   camera and actor keys); first rooms: bedroom and office. EP03's cold open and Part 1 are staged with it. Then the `street` room
   (real scale, 200 units = 1 m: shops, lamps, big screen, night bus, dog, robin) and Part 2 "The City That
   Never Sleeps". Then the tram, the `terrace` room (Theo's street in the blackout) and Part 3 "One Free Hour".
2. **Stage EP03** (staged end to end on 2026-12-05, next a full render; the Ripple Report got a word-keyed column of the student's sleep clock, the dolphin's half-brain and the three answers, and the teaser was rebuilt around the midnight clock; Part 6 "Midnight" as the drop/dilemma boards, the run to the last bus, the bench, the city falling asleep with a dream and waking at 2 p.m. in the same street by day, 2026-12-05; Part 5 "Day Six" as world-montage boards, a 3D bedroom with a thought bubble and the news/dam/countdown boards on 2026-12-05; Part 4 "The Science" was drawn as two full-frame diagrams with word-anchored beats on 2026-12-05). The story was approved (v3.1) and the narration voiced on 2026-12-05 (runtime 10:03.0 with holds). Next come sets,
   actors and word-anchored actions, with 3D rooms for the interiors (office, tram, bus, news studio).
3. The next episodes from the idea list in `channel-brand-kit.md`.
