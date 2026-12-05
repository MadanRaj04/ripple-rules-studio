---
name: ripple-rules-video
description: Produce a "Ripple Rules" what-if stickman episode (YouTube channel by the user) end to end — script, episode data, voice-over, storyboard check, MP4 render and thumbnail — using the house Remotion engine, the host character Pip, and the channel's brand. Use when the user asks for a new Ripple Rules / what-if episode, a Short cut from one, a thumbnail, or changes to Pip, the sets or the overlays.
---

# Ripple Rules — episode production skill

Everything lives in this folder:

```
ripple-rules-studio/
├── SKILL.md                  ← you are here (workflow)
├── README.md                 ← human quick-start + folder map
├── references/
│   ├── reference-analysis.md ← what the reference video does, and how we adapted it
│   ├── style-guide.md        ← palette, type, layout, motion, set rules
│   ├── character-bible.md    ← Pip, cast, poses, expressions, how to extend the rig
│   ├── episode-format.md     ← EpisodeSpec schema, time anchors, set coordinates, overlay types
│   └── writing-guide.md      ← narration voice, episode structure, Ripple Report honesty, titles
└── remotion/                 ← the engine (Remotion 4, React, TypeScript)
    ├── src/brand/            tokens.ts (single source of truth), fonts, Logo
    ├── src/character/        rig (poses + motion cycles, arm IK), motion.ts (springs, secondary motion, blinks), expressions, looks, StickFigure
    ├── src/world/            sets (backgrounds), props, fx (ripples, rain, dust, grain)
    ├── src/overlays/         HUD, title, name tag, stat meter, rule card, big word, diagram, report, end card, captions
    ├── src/engine/           types (episode schema), timing, Scene, Episode, transitions
    ├── src/episodes/         one .ts file per episode + index.ts registry
    ├── src/compositions/     thumbnails, logo, banner, intro sting, character sheet
    ├── scripts/              voice.mjs, sfx.mjs, storyboard.mjs, sapi.ps1
    └── public/               episodes/<id>/vo (generated), sfx, music
```

## Workflow for a new episode

Work inside `remotion/`. Do the steps in order; each one has a check.

1. **Pick the rule** and the angle. Read `references/writing-guide.md`. Decide the one physical/social consequence that carries the episode, plus a real science fact for the Ripple Report. Check the fact.
2. **Write the narration** as scenes → lines (one short sentence per line, second person, present tense). Follow the 9-beat structure in the writing guide. Target 6–8 min for a full episode (about 900–1,100 words), 45–60 s for a Short.
3. **Author the episode** as `src/episodes/<id>.ts` (copy `gravity-off.ts` as the template), then register it in `src/episodes/index.ts` and add a `<Composition>` block in `src/Root.tsx` (copy EP01; set `id` and `episodeId`). Use only poses, expressions, looks, sets, props and overlays that exist (see `references/episode-format.md`); anchor every visual to narration with `"L<n>"` anchors, never raw seconds, so VO edits don't break sync.
4. **Type-check:** `npx tsc --noEmit`. Fix every error.
5. **Voice:** `node scripts/voice.mjs <id>` → writes `public/episodes/<id>/vo/*.wav` + `manifest.json`. Lines are cached by text hash; editing one line re-voices only that line. Provider is set in the episode. The channel narrator is `voxcpm`: a designed voice from `remotion/voices/<name>/` (`ref: "voices/explainer"`), cloned per line by `scripts/clone_narration.py` on accelerated VoxCPM2 (setup in HANDOFF.md; close VoiceStudio first, one model fits the GPU). Cloning copies the reference's pace, so never time-stretch or style-prompt the narrator; pace it with `sentencePause` (voice) and `lineGap` (episode) and, if still short, more script. Other providers: `voicestudio` (OmniVoice/VoxCPM2 through the VoiceStudio app), `sapi`, `elevenlabs`. Takes are saved one by one, so re-run to resume; `--limit=N` voices just N lines as a test. New takes are then aligned word by word (`scripts/align-words.py`: wav2vec2 forced alignment of the script, starts snapped to the sound after pauses) into the manifest's `words`, so `"L2:phone"` anchors and the caption highlight hit the spoken word; `--realign` redoes every take's timing without re-voicing, `--no-align` skips it. New voice: `clone_narration.py --design "<description>" --script sample.txt --seed N --out voices/<name>/ref.flac`.
6. **Storyboard check:** `node scripts/storyboard.mjs <CompositionId>` → `out/storyboard/<comp>/sheet.jpg`. Look at it. Check that Pip is on screen and readable in every shot, that overlays don't collide with each other or with captions (bottom 200 px), that nothing important falls off-frame during camera moves, and that each scene shows what its narration says. For a single scene, add `--scene=<sceneId> --per=8 --scale=0.6`. To check motion (a grab, a landing, a pose change), use `node scripts/filmstrip.mjs <CompositionId> --scene=<id> --at=L1 --n=12` instead of rendering video. Fix and repeat.
6b. **Retention check:** `node scripts/retention.mjs <episodeId>` lists every stretch over 6 s with nothing new on screen. In story scenes, fill the long ones with a beat: a `meter` on a character, a `burst`, a `punch`, a `focus` pull, an expression change or a new camera key. Give each outdoor/emotional scene a `weather`.
7. **Render** only when the user asks: `npx remotion render <CompositionId> out/<id>.mp4`. Or let them use Studio (`npm run dev`).
   On a machine that can't download Remotion's Chrome (cloud/offline), pass an installed one: `--browser-executable=<path>` for `remotion render`/`still`, and `REMOTION_BROWSER=<path>` for `scripts/storyboard.mjs`.
8. **Thumbnail:** add a `<Still>` using `Thumbnail` (max 4 words, one word highlighted, Pip on the right with a strong expression), then `npx remotion still Thumb-<Name> out/thumb-<id>.png`.

## Hard rules (brand)

- Only **Pip** is coral (`#FF5A4E`).
- **Two colour worlds.** Locations use natural colours (`src/world/palettes.ts`: wood bedroom, sage kitchen, brick street, green park, blue ocean, blue Earth). Brand indigo/mint/cream is for UI only: overlays, captions, chapter cards, diagrams and the `void` set. No purple people, props or skies.
- Everyone except Pip has a natural skin tone and clothes; crowds get varied skin from `outfit: <seed>`.
- Every rule change gets a **mint ripple** (actor `ripples`, scene `ripples`, `ruleCard`, or the ripple transition). It is the channel's signature; don't use it decoratively elsewhere.
- One idea per shot. Pip readable at all times (at least ~250 px tall on screen, or a close-up).
- Captions stay on (burned in, mint active word). Keep overlays out of the bottom 200 px.
- Every episode ends with **Ripple Report** (one true, checkable fact + a 3-option question) and the **end card** teasing the next rule.
- Never use someone else's characters, logos, music or footage. The SFX in `public/` are synthesised in-house by `scripts/sfx.mjs` and the music beds composed in-house by `scripts/music.mjs`.

## Extending the system

- New pose / expression / character look → `src/character/rig.ts`, `expressions.ts`, `looks.ts`; verify on the `CharacterSheet` composition (`npx remotion still CharacterSheet out/sheet.png --frame=20`).
- New set → add a component to `src/world/sets.tsx` and to `SETS`, add the name to `SetName` in `engine/types.ts`, and document its coordinates in `references/episode-format.md`.
- New prop → `src/world/props.tsx` + `PropKind`.
- New overlay → component in `src/overlays/Overlays.tsx`, a variant in `OverlaySpec`, a case in `OverlayItem` (`engine/Scene.tsx`), a default life in `DEFAULT_LIFE`.
- Brand change → `src/brand/tokens.ts` only.
