# Handoff: visual overhaul + long-form EP02 (paused 2026-12-04)

## Done (compiles: `npx tsc --noEmit` is clean)
- **Clothes for every non-Pip character.**
  - `src/character/looks.ts`: Outfit, Hair and Accessory types, the 12-look cast, and `crowdOutfit(seed)` / `crowdHair(seed)`.
  - `src/character/StickFigure.tsx` (v2): garments, sleeves, pants/skirts, shoes, hair styles, accessories, rim light, gradient head, eye shine and Pip's blush.
  - **Natural skin tones** (`SKIN` in looks.ts). Nobody is lavender/purple any more; only Pip is coral.
  - Check it with the `CastSheet` composition (Dev folder).
- **Engine** (`src/engine/types.ts`):
  - Scene `light`, `grade`, `hooks`, `chapter`, `chrome`, `montage`.
  - Actor `outfit` (an Outfit, or a number for a generated outfit), `hair`, `lit`.
  - Prop `flip`, `color`, `rope`.
  - Hooks: punch, shake, flash, letterbox, freeze, speedlines, glitch (all in `src/engine/Scene.tsx`).
  - Montage cold open: renders muted slices of other scenes.
  - Chapter progress bar: `src/engine/Episode.tsx` + `ChapterProgress`.
- **Overlays:** chapter, teaser, stamp, compare, countdown, callout, list, fact, question, plus kinetic captions. In captions, `*word*` marks an emphasis word; the asterisks are stripped for TTS.
- **Sets:** new `kitchen`, `park`, `ocean`, `orbit`, and the old sets were upgraded. **Props:** 24 new ones. **FX:** god rays, bokeh, particles, colour grades, light leak.
- **SFX:** added impact, tick, riser, glitch (`npm run sfx`).
- **EP02 script:** `src/episodes/gravity-off-24h.ts`. About 1,750 words, 43 scenes, 6 chapters + report, expected about 11 min. It is registered as composition `EP02-GravityOff24h`.

## Next steps
1. **No purple environments.** The user does not want everything in purple/indigo; each environment should have its own natural palette.
   - Give each set its own palette, for example:
     - bedroom: warm wood/cream
     - kitchen: white/sage tiles
     - street: brick/concrete/blue sky
     - park: greens + blue sky
     - ocean: blue/teal
     - orbit: black + real blue Earth
   - Today the sets pull from `palette.indigo*` in `src/world/sets.tsx` and `src/world/props.tsx`. Add an `env` palette per set (e.g. `src/world/palettes.ts`) and swap the indigo references.
   - Keep the brand colours (midnight, mint, cream) for UI overlays and the void/infographic set only.
   - Also make the SKY gradients natural blues and oranges.
   - Give crowd skin tones variety: pick from `SKIN` by seed, the way `crowdOutfit` does.
2. `node scripts/voice.mjs gravity-off-24h`. This needs Windows SAPI, i.e. the local machine. In a cloud/Linux session, set `voice.provider` to `"none"` (estimated timing) or ElevenLabs.
3. `node scripts/storyboard.mjs EP02-GravityOff24h`, then review every scene and fix the framing. EP02 has never been previewed yet.
4. Add a `Thumb-GravityOff24h` still in `Root.tsx`.
5. Render (about 45 min): `npx remotion render EP02-GravityOff24h out/EP02-GravityOff24h.mp4`.
6. Update `SKILL.md` and `references/*.md` with the new hooks, overlays, sets, wardrobe and skin rules.
