---
name: ripple-rules-video
description: Produce a "Ripple Rules" what-if stickman episode (the user's YouTube channel) end to end — script, episode data, designed-voice narration, word-timed captions, staging checks, 2.5D/3D stage scenes, MP4 render, finishing and upload copy, thumbnail — using the house Remotion engine, the host character Pip, and the channel's brand. Use when the user asks for a new Ripple Rules / what-if episode, a Short cut from one, a thumbnail, fixes to an episode, or changes to Pip, the cast, the sets, the 3D stage or the overlays.
---

# Ripple Rules — episode production skill

Everything lives in this folder:

```
ripple-rules-studio/
├── SKILL.md                  ← you are here (workflow)
├── README.md                 ← human quick-start + folder map
├── references/
│   ├── lessons-learned.md    ← every correction so far (read first)
│   ├── story-loop.md         ← retention method for scripts (v2, long-form rules): Stakes → Big Question → Head Fake → Re-Hook
│   ├── channel-brand-kit.md  ← the founding kit: identity, Pip, thumbnails, titles, upload
│   ├── project-history.md    ← how it was built, step by step, and what is next
│   ├── reference-analysis.md ← what the reference videos do, and how we adapted them
│   ├── style-guide.md        ← palette, type, layout, motion, set rules
│   ├── character-bible.md    ← Pip, cast, poses, expressions, how to extend the rig
│   ├── episode-format.md     ← EpisodeSpec schema, time anchors, set coordinates, overlay types
│   └── writing-guide.md      ← narration voice, episode structure, Ripple Report honesty, titles
├── stories/<ep-id>/          ← script drafts: README.md (loop map, notes) + script.md (tagged)
└── remotion/                 ← the engine (Remotion 4, React, TypeScript)
    ├── src/brand/            tokens.ts (single source of truth), fonts, Logo
    ├── src/character/        rig (poses + motion cycles, arm IK), motion.ts (springs, secondary motion, blinks), expressions, looks, StickFigure
    ├── src/world/            sets (backgrounds), props, fx (ripples, rain, dust, grain)
    ├── src/overlays/         HUD, title, name tag, stat meter, rule card, big word, diagram, report, end card, captions
    │                         (Science.tsx: the EP03 brain and adenosine explainers; World.tsx: the day-six montage,
    │                          the try-to-sleep thought bubble, the news/dam/countdown boards, the drop board, the
    │                          dilemma map, the dream bubble and the Ripple Report column; all driven by word-anchored `beats`)
    ├── src/engine/           types (episode schema), timing, Scene, Episode, transitions
    ├── src/episodes/         one .ts file per episode + index.ts registry
    ├── src/stage3d/          the true-perspective 3D stage (stage.tsx) and 3D-rigged actors (actor3d.tsx)
    ├── src/compositions/     thumbnails, logo, banner, intro sting, character sheet, Pilot25D
    ├── scripts/              voice.mjs (+ clone_narration.py, align-words.py, tts-sanitize.mjs), music-score.mjs (+ music_acestep.py), music.mjs, sfx.mjs, storyboard.mjs,
    │                         filmstrip.mjs, reel.mjs, stills.mjs, runtime.mjs, words.mjs, motion-audit.mjs,
    │                         probe.mjs, retention.mjs, lint-story.mjs, preflight.mjs
    ├── voices/               designed narrator voices (ref.flac + ref.txt + voice.json)
    └── public/               episodes/<id>/vo (generated), sfx, music
```

## Read first (in this order)

1. `references/lessons-learned.md`: every correction the user has made. Never repeat one.
   `references/3d-qa-checklist.md`: every 3D stage fault found so far, its rule and its guard. Read it before building
   or changing any 3D room, prop, vehicle or shot.
   **Open both again while you build, not only at the start: before each scene, look up the lessons that touch it.**
   `references/asset-library.md`: the models, rooms and props we already have. Look there before drawing anything; reuse or extend.
   `references/scene-verification.md`: the checklist every scene, actor and prop is verified against with stills
   (story sense, facing, tilt, holds, occlusion, prop quality, text fit, portals, sound). Use it on every scene.
2. `references/channel-brand-kit.md`: the channel's founding kit (identity, Pip, thumbnails, titles, upload).
3. `references/project-history.md`: how the engine got here, and what is next.
4. `references/style-guide.md` (look, staging checklist, 2.5D staging), `character-bible.md`,
   `episode-format.md` (schema), `writing-guide.md` (script), `reference-analysis.md` (reference studies).
5. `HANDOFF.md`: detailed feature notes and setup (voice engine, finishing). `SESSION-CONTEXT.md`: current
   status, for a new session.

## Working with the user

- Test with stills, filmstrips or short reels; render only when the user asks for it.
- Every action lands on its spoken word.
- When they report a problem:
  1. find the engine-level cause;
  2. fix it everywhere;
  3. run the motion audit;
  4. look at stills of every changed beat;
  5. say exactly what was verified.
- Then add the lesson to `references/lessons-learned.md`.
- When they send a reference, match it.
- Uploaded episodes are never re-rendered.

## Workflow for a new episode

Work inside `remotion/`. Do the steps in order; each one has a check.

0. **Story first:** draft the script with `references/story-loop.md` into `stories/<ep-id>/` (loop map, tagged script, honesty notes) and get the user's approval before building anything. Once it's approved, generate the episode file's `lines` from `script.md` (every voiced line once, in order; split scenes at the `[V]` notes) with a small Node script, so no line is retyped by hand. Voice it, then stage. From then on, edit a line in both files.
1. **Pick the rule** and the angle. Read `references/writing-guide.md`. Decide the one physical/social consequence that carries the episode, plus a real science fact for the Ripple Report. Check the fact.
2. **Write the narration** as scenes → lines (one short sentence per line, second person, present tense). Follow the 9-beat structure in the writing guide. Audience is teens and adults, not kids. A full episode is at least 7 min, target 8–10 (about 1,200–1,550 words); a Short is 45–60 s, only when asked.
3. **Author the episode** as `src/episodes/<id>.ts` (copy `gravity-off.ts` as the template), then register it in `src/episodes/index.ts` and add a `<Composition>` block in `src/Root.tsx` (copy EP01; set `id` and `episodeId`). Use only poses, expressions, looks, sets, props and overlays that exist (see `references/episode-format.md`); anchor every visual to narration with `"L<n>"` anchors, never raw seconds, so VO edits don't break sync.
4. **Type-check:** `npx tsc --noEmit`. Fix every error.
5. **Voice:** `node scripts/voice.mjs <id>` → writes `public/episodes/<id>/vo/*.wav` + `manifest.json`. Lines are cached by text hash; editing one line re-voices only that line. Provider is set in the episode. The channel narrator is `voxcpm`: a designed voice from `remotion/voices/<name>/` (`ref: "voices/explainer"`), cloned per line by `scripts/clone_narration.py` on accelerated VoxCPM2 (setup in HANDOFF.md; close VoiceStudio first, one model fits the GPU). Cloning copies the reference's pace, so never time-stretch or style-prompt the narrator; pace it with `sentencePause` (voice) and `lineGap` (episode) and, if still short, more script. Other providers: `voicestudio` (OmniVoice/VoxCPM2 through the VoiceStudio app), `sapi`, `elevenlabs`. Takes are saved one by one, so re-run to resume; `--limit=N` voices just N lines as a test. New takes are then aligned word by word (`scripts/align-words.py`: wav2vec2 forced alignment of the script, starts snapped to the sound after pauses) into the manifest's `words`, so `"L2:phone"` anchors and the caption highlight hit the spoken word; `--realign` redoes every take's timing without re-voicing, `--no-align` skips it. New voice: `clone_narration.py --design "<description>" --script sample.txt --seed N --out voices/<name>/ref.flac`.
5a. **Listen back:** `scripts/listen.py <id>` (with VoiceStudio's Python) transcribes every take without seeing the script and lists the lines it hears differently. List the heteronyms (tear, wind, close, lead, live, read, bow, minute, wound) and listen to those lines yourself: Whisper can't judge them (lesson 163).
5b. **Runtime:** `node scripts/runtime.mjs <id>` prints each scene's start and the total, exactly as rendered. `node scripts/words.mjs <id> [scene]` prints every spoken word's time for anchoring.
6. **Storyboard check:** `node scripts/storyboard.mjs <CompositionId>` → `out/storyboard/<comp>/sheet.jpg`. Look at it. Check that Pip is on screen and readable in every shot, that overlays don't collide with each other or with captions (bottom 200 px), that nothing important falls off-frame during camera moves, and that each scene shows what its narration says. For a single scene, add `--scene=<sceneId> --per=8 --scale=0.6`. To check motion (a grab, a landing, a pose change), use `node scripts/filmstrip.mjs <CompositionId> --scene=<id> --at=L1 --n=12` instead of rendering video. Fix and repeat.
6.0. **Scene by scene, while building (lesson 171):** finish each scene before starting the next: `check-anchors`, `stage-audit`, `sort-debug --scan --scene=<id>`, then
   one still per shot at full size, zoomed in on hands, held things and screens. Is it physically possible, and is it how the real world looks?
   Fix it there. The whole-episode checks below then find nothing new, and the episode is done in one pass.
6.1. **Shot list in pictures (3D episodes):** `node scripts/shots.mjs <CompositionId> [--scenes=a,b] [--ends]` → `out/shots/<comp>/sheet-<n>.jpg`, one labelled still per camera shot. Look at every one: people inside furniture, hidden props and a twist given away early are found only here (lessons 153, 156, 159). A 60-shot batch takes about 10 minutes.
6.2. **Stage audit (3D episodes):** `node scripts/stage-audit.mjs <id>` must report 0: slow turns, slides without walking, too-fast people, walkers facing the wrong way (`crab`), camera keys out of order, whip pans, props and poses that change a frame late or early at a cut (lessons 155, 178, 180). After a render, `node scripts/cut-sheet.mjs out/X.mp4` and look at every sheet, then `node scripts/finish.mjs X --gain=<dB>`.
6a. **Motion audit:** `node scripts/motion-audit.mjs <id> [--scene=<id>] [--grips]` steps every actor at 30 fps and reports teleports, jerks, spins, arm snaps, elbow flips, out-of-reach grips, sitting/walking in mid-air and hands hidden by the head. Every finished scene must pass, apart from deliberate findings that are documented. Then check stills of every changed beat: `node scripts/stills.mjs <CompositionId> <outDir> <frame...> [--scale=0.5]`, tiled with ffmpeg `xstack`. Go through the Staging checklist in `references/style-guide.md` scene by scene.
6b. **Retention check:** `node scripts/retention.mjs <episodeId>` lists every stretch over 6 s with nothing new on screen (3D cameras and actors, Rift keys and diagram beats count, lesson 142). In story scenes, fill the long ones with a beat: a `meter` on a character, a `burst`, a `punch`, a `focus` pull, an expression change or a new camera key. Give each outdoor/emotional scene a `weather`.
6c. **Preflight (gates every render):** `npm run preflight -- <id>` (in `remotion/`) runs the typecheck, anchors and key
   order, the motion audit and the 3D layering scan. All four must PASS, then the stills check in
   `references/3d-qa-checklist.md` (vehicles and doorways frame by frame). A Studio render skips npm, so run it
   before telling the user an episode is ready.
6d. **Measure the mix:** a sound-only render and `ebur128` before the real one (lesson 165). Target -15.5 to -16.5 LUFS.
7. **Render** only when the user asks, and only after 6c: `npx remotion render <CompositionId> out/<id>.mp4`. Or let them use Studio (`npm run dev`).
   On a machine that can't download Remotion's Chrome (cloud/offline), pass an installed one: `--browser-executable=<path>` for `remotion render`/`still`, and `REMOTION_BROWSER=<path>` for `scripts/storyboard.mjs`.
7b. **Finish and upload:**
   - **Peak limiter:** audio only, video copied; see `HANDOFF.md`.
   - **4K copy:** a lanczos upscale with NVENC, because YouTube gives 4K uploads a better codec.
   - **Title:** "What If …?", under 60 characters.
   - **Description:** the channel description plus chapters.
   - **Tags, hashtags and pinned comment:** from `references/channel-brand-kit.md`.
   - **Shorts:** cut 20-second Shorts from the episode.
8. **Thumbnail:** add a `<Still>` using `Thumbnail` (max 4 words, one word highlighted, Pip on the right with a strong expression), then `npx remotion still Thumb-<Name> out/thumb-<id>.png`.

## Hard rules (brand)

- Only **Pip** is coral (`#FF5A4E`).
- **Two colour worlds.** Locations use natural colours (`src/world/palettes.ts`: wood bedroom, sage kitchen, brick street, green park, blue ocean, blue Earth). Brand indigo/mint/cream is for UI only: overlays, captions, chapter cards, diagrams and the `void` set. No purple people, props or skies.
- Everyone except Pip has a natural skin tone and clothes; crowds get varied skin from `outfit: <seed>`.
- Every rule change gets a **mint ripple** (actor `ripples`, scene `ripples`, `ruleCard`, or the ripple transition). It is the channel's signature; don't use it decoratively elsewhere.
- One idea per shot. Pip readable at all times (at least ~250 px tall on screen, or a close-up).
- Captions stay on (burned in, mint active word). Keep overlays out of the bottom 200 px.
- Every episode ends with **Ripple Report** (one true, checkable fact + a 3-option question) and the **end card** teasing the next rule.
- Never use someone else's characters, logos, music or footage. The SFX in `public/` are synthesised in-house by `scripts/sfx.mjs` and the music is scored on our own GPU by `scripts/music-score.mjs` (ACE-Step 1.5, MIT licence; EP02's beds by `scripts/music.mjs`).

## 2.5D / 3D stage (`remotion/src/stage3d/`)

For true perspective rooms shot from several angles: an establishing wide, a tilted 3/4 orbit, a close-up
with depth of field, a crane, and fly-ins through windows.

- `stage.tsx` holds the camera (`Cam3`: x, y, z, yaw, pitch, fov), building helpers (`box`, `quad`,
  `floorEllipse`, `haze`), `track()` for keyed moves, and `Stage`, which draws `under` (the room shell),
  the sorted `items`, `over`, and depth of field.
- **Items are layered by 3D bounding boxes.** Each item must be ONE simple solid: a table top, each leg and
  each mug are separate items. Give `bounds` for billboards and custom drawings. A sitter uses `bias` to
  draw in front of its seat.
- **`actor3d.tsx` is the 3D rig.** Keys are `{t, x, z, yaw, pose, expr, motion}`; for a seated actor, x/z is
  where the hip rests on the seat.
  - The torso is a box that turns with the yaw, and shoulders and hips sit at the body's edges.
  - Seated and idle, the hands rest on the knees by IK.
  - The body is drawn in a fixed layer order chosen from which way it faces the lens.
  - StickFigure draws only the head.
  - Default seat height is ~86, with the feet flat on the floor.
- The reference scene is `src/compositions/Pilot25D.tsx` (Dev folder).
- **In an episode, a scene uses the stage with `stage3d: { room, cam, actors }`** (set `set: "void"`):
  - `room` names a builder in `src/stage3d/rooms/` (`bedroom`, `office`, `street`, `terrace`). The scene's `setProps`/`setKeys`
    are the room's options (a curtain opening on a word, the wall clock's `hour` racing for a time-lapse).
  - `cam` is a list of word-anchored keys `{at, x, y, z, yaw, pitch, fov, ease, cut, focus, blur}`. A key
    eases in from the one before; `cut: true` is a hard cut. Punch-ins and the retention creep narrow fov.
  - `actors` are 3D rigs with word-anchored keys `{at, x, z, yaw, tilt, pose, expr, motion}`, plus `from`/
    `until`, `seatY`, `bedY`, `headOnly`. The HUD, overlays, inserts, captions and sound work as usual.
  - Each room's header comment lists its marks (where people sit and stand) and options.
  - **Camera direction:** yaw 0 looks +z, 90 looks +x, 180 looks -z; **positive pitch looks DOWN, negative UP**;
    fov is horizontal.
  - **Outdoor rooms are at real scale: 200 units = 1 m** (an adult is ~356). The `street` room is a long
    night street (shops both sides, lamps, a big screen, a night bus with Theo, a dog, a robin); options
    `power`, `flicker`, `sky` (`night`/`glow`), `stars`, `screen`/`screenSub`, `bus`/`busZ`, `dog*`, `robin`/`sing`.
    Wide decals (signs, screens) go through `decal()`, which splits them into ~50-unit perspective strips.
  - Crowds walk at 250–290 units/s with linear keys (the rig's walk cycle covers ~270–290/s).
  - Scene `hold` adds seconds after the last line (a reply on the last word needs ~1.2 s before the iris).
  - **Riding a vehicle:** a camera key or actor key with `ride: "tramZ"` takes its z relative to that moving set
    value, so the camera travels inside the tram and a seated passenger stays in their seat. Never hand-sync.
    Keep a vehicle's speed continuous: ease "in" to cruise, "linear" at cruise, "out" to stop (a cubic ramp
    of T s covers v·T/3).
  - The street also has the tram (`tram`, `tramZ`, `tramPax`, `tramMin`, `tramStop`) and the blackout as a wave
    (`darkZ`: lights beyond it are off; key it down the street). `terrace` is a dark residential street of
    terraced houses: Theo's candlelit hall and front door (`theoDoor` 0..1 swings it; `hall`), moon, stars,
    a corner street-name plate whose letters scramble (`sign`, `signFade`). Stars and the Milky Way are
    `starDome()` in `rooms/sky.tsx`.
  - **Realism kit (EP03 review):** `Room.fog` hides where the world ends (never end a road in the void);
    mark seats with `seat` so sitters draw on them; put a thing and what sits on it in one custom drawable
    (`drawOne`); hands on a bar with `grip {f, y, w}`; walkers in file lines so nobody passes through anyone;
    vehicles need backs, wheels along the axle, and wide front/rear bounds. See lessons 62–73.
  - **Hold numeric keys before a turn.** A yaw set at 2 s and the next at 25 s eases across all 23 s: the
    actor drifts round mid-argument. Add a key with the old value just before every turn.
- **Before rendering a 3D episode, run `node scripts/sort-debug.mjs <episode> --scan`.** Any moment it lists is a
  frame where something may draw in the wrong layer; `<scene>@<t>` prints the cycle. Fix by splitting items
  or merging supporting parts into one item, never with a big `bias`.
- Before calling a 3D scene done, check stills of every shot and during camera moves. Look for:
  - feet on the floor and hips on seats;
  - heads on collars;
  - both arms visible;
  - props on tables and nothing floating;
  - correct layering.

## Extending the system

- New pose / expression / character look → `src/character/rig.ts`, `expressions.ts`, `looks.ts`; verify on the `CharacterSheet` composition (`npx remotion still CharacterSheet out/sheet.png --frame=20`).
- New set → add a component to `src/world/sets.tsx` and to `SETS`, add the name to `SetName` in `engine/types.ts`, and document its coordinates in `references/episode-format.md`.
- New prop → `src/world/props.tsx` + `PropKind`.
- New 3D room → `src/stage3d/rooms/<name>.tsx` built from `kit.ts` (`shell`, `cityBand`, `solid`), added to
  `ROOMS` in `rooms/index.ts`. Outside scenery goes in `under` (before the shell); every piece of furniture
  is one simple solid. Write the marks and options in the header comment.
- After staging: `node scripts/check-anchors.mjs <id>`, then stills at `node scripts/frames.mjs <id>
  scene@anchor ...` frames, then `node scripts/motion-audit.mjs <id>` (2D actors only).
- New overlay → component in `src/overlays/Overlays.tsx`, a variant in `OverlaySpec`, a case in `OverlayItem` (`engine/Scene.tsx`), a default life in `DEFAULT_LIFE`.
- Brand change → `src/brand/tokens.ts` only.
- Every SVG `<defs>` id must carry `useUid()` (`src/world/uid.ts`).
- After any engine or rule change, update `HANDOFF.md`, the matching reference doc and `references/lessons-learned.md`.

## House rules

- **Document as you go, without being asked.** Every improvement, change, upgrade or lesson is written into
  the repo's `.md` files in the same piece of work: `references/lessons-learned.md` (corrections and mistakes),
  `HANDOFF.md` (engine notes), the matching reference doc, `references/project-history.md` (milestones and next
  steps) and `SKILL.md` (workflow/tools). A topic with no home gets a new file in `references/`. This repo is the
  skill: anything left only in chat is lost.
- Keep the user's personal details out of anything sent to outside services and out of published files.
- No model names in commit messages and no Co-Authored-By lines.
- Commit and push finished work to `main`.
- Never edit source files with PowerShell text replacement (it breaks UTF-8); use the Edit tool or Node.
