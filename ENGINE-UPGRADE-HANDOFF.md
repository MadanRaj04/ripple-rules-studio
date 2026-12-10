# Engine Upgrade & EP04 Handoff (`2026-12-08`)

This document summarizes every change made to `ripple-rules-studio` during the 5-phase engine upgrade (from `.agents/rules/ripple-engine-spec.md`) and the `EP04-RememberEverything` staging pass. It is written so another agent or developer can inspect, extend, or selectively revert any piece cleanly.

> **Important status note:** Nothing has been committed to git yet — all changes are in the working tree (`git status`). Four pre-existing untracked thumbnail files (`remotion/src/compositions/ThumbNoSleepV2.tsx`, `ThumbPhoneV3.tsx`, `remotion/src/thumb-gravity-v3-entry.tsx`, `thumb-v2-entry.tsx`) were already present before this work and were not touched.

---

## 1. Backward Compatibility & Verification Status

All existing episodes (`EP01-GravityOff`, `EP02-GravityOff24h`, `EP03-NoSleep`) and thumbnails remain backward-compatible. All new fields on `EpisodeSpec`, `SceneSpec`, `ActorSpec`, `Actor3SpecKey`, `StickFigure`, and `office.tsx` are strictly optional and default to legacy behavior when omitted.

Verified commands (all passing at the time of handoff):
- `npm run preflight -- no-sleep`: **5/5 PASS** (`typecheck`, `1324/1324 anchors`, `motion audit: Clean`, `3D sort scan: No sort cycles`, `story lint: 0 errors`).
- `npm run preflight -- remember-everything --story`: **5/5 PASS** (`typecheck`, `446/446 anchors`, `motion audit: Clean`, `3D sort scan: No sort cycles`, `story lint --strict: 0 errors, 0 warnings`).
- `node scripts/tts-sanitize.mjs --self-test`: **4/4 PASS**.
- `node scripts/lint-story.mjs --self-test`: **PASS**.
- Visual QA: 21 stills rendered and inspected from `EP04-RememberEverything` via `scripts/frames.mjs` + `scripts/stills.mjs`.

---

## 2. Engine Upgrade Summary (Phases 1–5)

### Phase 1 — Cinematography, Framing Presets & 2.5D Depth
- **Created:** [remotion/src/engine/cinematography.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/cinematography.tsx)
  - `CAMERA_PRESETS` (`wide`, `medium`, `closeup`, `ots`, `pov`) with subtle eased push-in/drift (`resolveCameraPreset()`).
  - `ForegroundFrame`: renders dark foreground framing silhouettes (`doorframe`, `deskEdge`, `shoulder`) anchored in **1920×1080 lens space** with subtle camera-coupled parallax (plus peripheral POV vignette) so high zoom never pushes silhouettes off-screen.
  - `sortDeterministic()` for stable z-order (`zIndex` → `layer` → `y` → stable index).
  - `checkBlockingGuardrails()` for detecting overlapping actor boxes / occluded faces.
- **Edited:**
  - [remotion/src/engine/types.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/types.ts): added `CameraPreset`, `ForegroundKind`, `CameraKey.preset`, `CameraKey.foreground`, `CameraKey.foregroundSide`, `CameraKey.blurBg`, `ActorSpec.zIndex`, `ActorSpec.rimBoost`. (Kept `types.ts` 100% type-only so Node scripts can import episode files directly.)
  - [remotion/src/engine/SceneContext.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/SceneContext.tsx): added `presetDepthMode` where background layers take a static max `2px` blur (`blurBg` active; never animated per-frame). Legacy `dof` behavior is untouched when `presetDepthMode` is false.
  - [remotion/src/engine/Entities.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/Entities.tsx): wired `rimBoost` subtle rim glow on foreground subjects.
  - [remotion/src/engine/Scene.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/Scene.tsx): wired preset resolution, `ForegroundFrame`, deterministic sorting, and `presetDepthMode`.
- **Showcase composition:** [remotion/src/compositions/DevCinematography.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/compositions/DevCinematography.tsx) (`Dev-P1-Cinematography`).

### Phase 2 — Character Acting, Hands, Live Speech & Progressive Visual State (2D + 3D)
- **Created:** [remotion/src/character/hands.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/character/hands.tsx)
  - `Hand` SVG poses (`open`, `point`, `grip`, `fist`) rotated along the forearm vector, plus `handAnchor()` for attaching hand-held props.
- **Edited (2D rig):**
  - [remotion/src/character/expressions.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/character/expressions.ts): preserved existing expressions (`worried`, `determined`, etc.) and added `tired`, `sideEye`, `smirk`, `deadpan`, `panicked`, `EyeType` `"tired" | "panic"`, and under-eye `bags`.
  - [remotion/src/character/motion.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/character/motion.ts): added `speechEnergy(t, activeLine, seed)` for deterministic lip-sync mouth openness and micro head-nodding during active spoken lines.
  - [remotion/src/character/StickFigure.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/character/StickFigure.tsx): added optional `handPose`, `speaking`, `headNod`, and `visualState: { exhaustion, frost, ageLevel }` (progressive posture slump, under-eye bags, drooping lids, frost tint/crystals, hair greying & brow lines).
  - [remotion/src/engine/Entities.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/Entities.tsx): wired `handPose`, `handProp`, `speaking`, and `visualState` into 2D `ActorView`.
- **Edited (3D `stage3d` rig):**
  - [remotion/src/stage3d/actor3d.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/stage3d/actor3d.tsx) & [remotion/src/stage3d/SceneStage.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/stage3d/SceneStage.tsx): wired `Actor3SpecKey.visualState` (slump + head exhaustion/frost/age overlays) and `Actor3SpecKey.speak` + `speechEnergy()` so 3D characters animate their mouths and nod live while speaking.
- **Showcase composition:** [remotion/src/compositions/DevCharacterActing.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/compositions/DevCharacterActing.tsx) (`Dev-P2-CharacterActing`).

### Phase 3 — Multi-Speaker Audio, Strict `-14 dB` Ducking, TTS Sanitizer & Foley
- **Created:**
  - [remotion/src/engine/audioMix.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/audioMix.ts): `lineText()`, `lineSpeaker()`, `STRICT_DUCK_DB = -14`, `dbToGain()`, `buildSpeechDuckCurve()`, `FOLEY_MAP`, `FOLEY_VOLUME`.
  - [remotion/scripts/tts-sanitize.mjs](file:///d:/AI/What%20If/ripple-rules-studio/remotion/scripts/tts-sanitize.mjs): `sanitizeForTts()` (strips `*emphasis*`, markdown, stage brackets, normalizes punctuation), `detectNarratorQuotes()` (flags narrator lines containing quoted character speech), and `auditWavFile()` (post-synthesis RMS/silence/clipping audit).
  - Synthesized SFX assets: `remotion/public/sfx/knock.wav`, `remotion/public/sfx/thud.wav`.
- **Edited:**
  - [remotion/src/engine/types.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/types.ts) & [remotion/src/engine/timing.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/timing.ts): widened `SceneSpec.lines` from `string[]` to `DialogueEntry[]` (`string | { text, speaker? }`), added `voice.speakers`, `EpisodeSpec.strictDucking`, `music.duckDb`, `SceneSpec.duckAmbience`, and `OverlaySpec.sfx`.
  - [remotion/src/engine/music.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/music.ts) & [remotion/src/engine/Scene.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/Scene.tsx): wired `-14 dB` smooth speech ducking for both music beds and scene ambience (opt-in via `strictDucking` / `duckDb` so EP01–EP03 mixes are unchanged), plus automatic overlay-reveal foley (`sfx: "pop" | "whoosh" | ...`).
  - [remotion/scripts/voice.mjs](file:///d:/AI/What%20If/ripple-rules-studio/remotion/scripts/voice.mjs): routes each line to its speaker profile in `ep.voice.speakers`, sanitizes text before TTS, runs `auditWavFile()` post-check, and keys cache entries by speaker + sanitized text.
  - [remotion/scripts/sfx.mjs](file:///d:/AI/What%20If/ripple-rules-studio/remotion/scripts/sfx.mjs): added `--only=<name>` flag and generators for `knock.wav` and `thud.wav`.
- **Showcase composition:** [remotion/src/compositions/DevAudioMix.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/compositions/DevAudioMix.tsx) (`Dev-P3-AudioMix`).

### Phase 4 — Diegetic UI, Safe Zones & Reusable Stakes Tracker
- **Created:**
  - [remotion/src/engine/safeZone.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/safeZone.ts): `SAFE_ZONE` constants (respects outer margins and bottom `210px` caption zone), `clampToSafeZone()`, `placeInSafeZone()` (avoids actor head bounding boxes).
  - [remotion/src/overlays/DiegeticUI.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/overlays/DiegeticUI.tsx): `StakesTracker` (`hourTemp`, `survivalTimer`, `age`, `dayCount`, `letterTicker`), `SpeechBubble`, `FactCard`, and `DocumentOverlay` (`letter` / `memo` / `report` / `notice` with optional stamp and `side: "left" | "right" | "center"`).
- **Edited:**
  - [remotion/src/engine/types.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/types.ts) & [remotion/src/engine/Scene.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/engine/Scene.tsx): added `SceneSpec.stakesHud` and overlay types `"speechBubble"`, `"factCard"`, `"document"`, plus `weather` & `ripples` rendering on `stage3d` scenes.
- **Showcase composition:** [remotion/src/compositions/DevDiegeticUI.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/compositions/DevDiegeticUI.tsx) (`Dev-P4-DiegeticUI`).

### Phase 5 — Story-Loop & Shot-Variety Linter
- **Created:** [remotion/scripts/lint-story.mjs](file:///d:/AI/What%20If/ripple-rules-studio/remotion/scripts/lint-story.mjs)
  - Enforces: (1) Cold-Open Visual Rule (no `diagram`/`report`/`endCard` in cold open or cold-open montage slices), (2) Shot Variety Rule (no consecutive identical `camera` presets), (3) Multi-Speaker Quote Rule (narrator never reads quoted character speech), (4) 7–10 min pacing warning, and (5) In-Plot Science check (flags isolated empty-void science lectures without characters).
- **Edited:**
  - [remotion/scripts/preflight.mjs](file:///d:/AI/What%20If/ripple-rules-studio/remotion/scripts/preflight.mjs): integrated `lint-story.mjs` as gate #5; passing `--story` runs it with `--strict`.
  - [remotion/src/Root.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/Root.tsx): registered `Dev-P1-Cinematography`, `Dev-P2-CharacterActing`, `Dev-P3-AudioMix`, `Dev-P4-DiegeticUI`, `Dev-P5-StoryLoop`, and `EP04-RememberEverything`.
- **Showcase composition:** [remotion/src/compositions/DevStoryLoop.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/compositions/DevStoryLoop.tsx) (`Dev-P5-StoryLoop`).

---

## 3. EP04 (`remember-everything`) Additions

- **Story bible & script:**
  - [stories/ep04-remember-everything/README.md](file:///d:/AI/What%20If/ripple-rules-studio/stories/ep04-remember-everything/README.md): locked 14-day Tuesday→Monday calendar, loop map, plants/payoffs, and cited science (Ebbinghaus 1885, Anderson 1974, Cowan 2001, Parker et al. 2006 / HSAM, Risko & Gilbert 2016).
  - [stories/ep04-remember-everything/script.md](file:///d:/AI/What%20If/ripple-rules-studio/stories/ep04-remember-everything/script.md): 1,245 spoken words, 85 multi-speaker lines.
- **Episode & bespoke boards:**
  - [remotion/src/episodes/remember-everything.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/episodes/remember-everything.ts) (registered in [remotion/src/episodes/index.ts](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/episodes/index.ts)): 24 scenes alternating `office`, `street`, `terrace`, and `bedroom` 3D rooms + 5 bespoke boards. Currently `voice.provider: "none"` for Studio staging review, with `voice.speakers` pre-wired to existing VoxCPM2 profiles (`explainer`, `warm-guy`, `explainer-alt`, `british`).
  - [remotion/src/overlays/Memory.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/overlays/Memory.tsx): 5 word-keyed boards (`memoryFilter`, `fanEffect`, `rawReplay`, `memoryDilemma` wipe-up into 3D street, `reportMemory` right column `x: 1410..1860`).
  - [remotion/src/stage3d/rooms/office.tsx](file:///d:/AI/What%20If/ripple-rules-studio/remotion/src/stage3d/rooms/office.tsx): optional props `laptopOff`, `mugNote`, `binder`, `card` (all default `0`, leaving EP03 identical).

---

## 4. Updated Documentation Files

- [HANDOFF.md](file:///d:/AI/What%20If/ripple-rules-studio/HANDOFF.md): top status section updated with Phases 1–5 and EP04 staging status.
- [references/lessons-learned.md](file:///d:/AI/What%20If/ripple-rules-studio/references/lessons-learned.md): appended Lessons #84–#89 (lens-space foreground frames, 3D vs 2D staging bar, `terrace.tsx` doorstep `x: 855` occlusion fix, `office.tsx` Pip close-up bookcase angle `yaw: 122–125`, em-dash anchor tokenization, `StakesTracker` flex gap & `TitleCard` timing).
- [references/project-history.md](file:///d:/AI/What%20If/ripple-rules-studio/references/project-history.md): added `2026-12-08` milestones for the engine upgrade and EP04 staging.
- [SKILL.md](file:///d:/AI/What%20If/ripple-rules-studio/SKILL.md), [references/episode-format.md](file:///d:/AI/What%20If/ripple-rules-studio/references/episode-format.md), [references/story-loop.md](file:///d:/AI/What%20If/ripple-rules-studio/references/story-loop.md), [references/writing-guide.md](file:///d:/AI/What%20If/ripple-rules-studio/references/writing-guide.md): documented the new multi-speaker syntax, `--story` preflight flag, safe-zone overlays, and story-loop linting rules.

---

## 5. Complete File Inventory (Changes Made in This Pass)

### Modified Tracked Files (24)
| File | Role |
|---|---|
| `remotion/src/engine/types.ts` | Optional types for camera presets, hands/visualState, multi-speaker lines, stakesHud, diegetic overlays, `Memory.tsx` diagram names, 3D `visualState`/`speak` |
| `remotion/src/engine/Scene.tsx` | Wired presets, `ForegroundFrame`, deterministic sort, `-14 dB` ambience ducking, overlay foley, diegetic UI, `Memory.tsx` diagrams, 3D `weather`/`ripples` |
| `remotion/src/engine/SceneContext.tsx` | Static max `2px` background blur in `presetDepthMode` |
| `remotion/src/engine/Entities.tsx` | Wired `rimBoost`, `handPose`, `handProp`, `speaking`, `visualState` |
| `remotion/src/engine/timing.ts` | Support for `DialogueEntry` (`string \| { text, speaker }`) |
| `remotion/src/engine/music.ts` | Support for strict `-14 dB` ducking curve when opted in |
| `remotion/src/character/StickFigure.tsx` | Optional `handPose`, `speaking`, `headNod`, `visualState` |
| `remotion/src/character/expressions.ts` | Added `tired`, `sideEye`, `smirk`, `deadpan`, `panicked`, `bags` |
| `remotion/src/character/motion.ts` | Added `speechEnergy()` |
| `remotion/src/stage3d/actor3d.tsx` | Optional 3D `visualState` & `speaking` / `headNod` |
| `remotion/src/stage3d/SceneStage.tsx` | Feeds `speechEnergy()` into 3D actors on `speak` / speaker match |
| `remotion/src/stage3d/rooms/office.tsx` | Optional `laptopOff`, `mugNote`, `binder`, `card` props (default `0`) |
| `remotion/src/episodes/index.ts` | Exported `remember-everything` |
| `remotion/src/Root.tsx` | Registered `Dev-P1`..`Dev-P5` and `EP04-RememberEverything` |
| `remotion/scripts/voice.mjs` | Multi-speaker profile routing, TTS sanitizer, WAV audit |
| `remotion/scripts/sfx.mjs` | `--only` flag + `knock.wav` / `thud.wav` synthesis |
| `remotion/scripts/preflight.mjs` | Added `lint-story.mjs` gate (`--story` strict flag) |
| `HANDOFF.md`, `SKILL.md`, `references/*.md` (5 files) | Documentation of engine upgrades, EP04 status, and Lessons #84–#89 |

### New Files Created (17 + `stories/ep04-remember-everything/`)
- **Engine & character:** `remotion/src/engine/cinematography.tsx`, `remotion/src/engine/audioMix.ts`, `remotion/src/engine/safeZone.ts`, `remotion/src/character/hands.tsx`
- **Overlays & episode:** `remotion/src/overlays/DiegeticUI.tsx`, `remotion/src/overlays/Memory.tsx`, `remotion/src/episodes/remember-everything.ts`
- **Dev showcases:** `remotion/src/compositions/DevCinematography.tsx`, `DevCharacterActing.tsx`, `DevAudioMix.tsx`, `DevDiegeticUI.tsx`, `DevStoryLoop.tsx`
- **Scripts & SFX:** `remotion/scripts/tts-sanitize.mjs`, `remotion/scripts/lint-story.mjs`, `remotion/public/sfx/knock.wav`, `remotion/public/sfx/thud.wav`
- **Story docs:** `stories/ep04-remember-everything/README.md`, `stories/ep04-remember-everything/script.md`
- **This handoff:** `ENGINE-UPGRADE-HANDOFF.md`
