# Handoff: EP02 "What If Earth's Gravity Switched Off for 24 Hours?" (updated 2026-12-04)

## Done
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
- **Docs:** `SKILL.md`, `references/style-guide.md`, `character-bible.md`, `episode-format.md` updated with
  the colour rules, cast skin rules, new sets, props, overlays and hooks.

## Next steps
1. **Voice-over for EP02.** The episode still says `voice: { provider: "sapi" }`.
   - On Windows: `npm run voice -- gravity-off-24h` (uses the built-in voice).
   - Anywhere else: set the provider to `"elevenlabs"` with a voice id and `ELEVENLABS_API_KEY`, then run
     the same command.
   - Without a voice, timing is estimated from word counts (0.36 s/word) and the video has no narration.
2. Re-run `npm run storyboard -- EP02-GravityOff24h` after voicing (real timing shifts scenes), check it.
3. Final render: `npx remotion render EP02-GravityOff24h out/EP02-GravityOff24h.mp4` (≈40–45 min on 4 cores).
4. Thumbnail: `npx remotion still Thumb-GravityOff24h out/Thumb-GravityOff24h.png`.
5. Optional polish noticed in review: the countdown ring covers the characters in the kitchen at hour 24;
   the "YOU, RIGHT NOW" compare panel sits over Pip's head in the kitchen mass scene.

## Rendering on a cloud / offline machine
Remotion normally downloads its own Chrome. If it can't, pass an installed one:
`--browser-executable=<path-to-chrome>` for `remotion render` / `remotion still`, and
`REMOTION_BROWSER=<path>` for `scripts/storyboard.mjs`.
