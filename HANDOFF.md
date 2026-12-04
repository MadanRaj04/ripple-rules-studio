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

## Next steps
1. **Voice-over for EP02.** The episode still says `voice: { provider: "sapi" }`.
   - On Windows: `npm run voice -- gravity-off-24h` (uses the built-in voice).
   - Anywhere else: set the provider to `"elevenlabs"` with a voice id and `ELEVENLABS_API_KEY`, then run
     the same command.
   - Without a voice, timing is estimated from word counts (0.36 s/word) and the video has no narration.
2. Re-run `npm run storyboard -- EP02-GravityOff24h` after voicing (real timing shifts scenes), check it.
3. Final render: `npx remotion render EP02-GravityOff24h out/EP02-GravityOff24h.mp4` (≈40–45 min on 4 cores).
4. Thumbnail: `npx remotion still Thumb-GravityOff24h out/Thumb-GravityOff24h.png`.
5. When voicing, have `voice.mjs` write per-word timings into the manifest (`words`) so word anchors
   use the real timing instead of the estimate.

## Rendering on a cloud / offline machine
Remotion normally downloads its own Chrome. If it can't, pass an installed one:
`--browser-executable=<path-to-chrome>` for `remotion render` / `remotion still`, and
`REMOTION_BROWSER=<path>` for `scripts/storyboard.mjs`.
