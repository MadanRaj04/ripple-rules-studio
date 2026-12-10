# Ripple Rules — style guide

All values live in `remotion/src/brand/tokens.ts`. Change them there, never inline.

## Palette

| Token | Hex | Use |
|---|---|---|
| `midnight` | `#1B1A3A` | Base background, faces, text on light cards |
| `coral` | `#FF5A4E` | **Pip only** (head). Never on sets, text or extras |
| `mint` | `#3DDBB0` | Ripples, scarf, highlights, active caption word, HUD accent |
| `cream` | `#FFF4E0` | Text, Pip's limbs, cards |
| `indigo900 → indigo100` | `#151433 → #D3D1F0` | **UI and the `void` set only** (infographics, chapter cards, Ripple Report) |
| `creamGlow` | `#FFE7B8` | Lit windows, lamps |

### Two colour worlds

1. **UI world (brand):** midnight, indigo, mint, cream. Used for overlays, captions, HUD, chapter
   cards, stat panels, the `void` set and diagrams. Earth in a diagram is still blue and green.
2. **Real world (natural):** every location uses real colours from `remotion/src/world/palettes.ts`:
   - `mat`: shared materials (oak, walnut, brick, concrete, asphalt, steel, glass, grass, water, ...)
   - `env.<set>`: one palette per set

| Set | Palette |
|---|---|
| bedroom | warm cream plaster walls, oak floor, sage curtains, blue blanket, rust rug |
| kitchen | white walls, sage tiles, white cabinets, dark stone counter, light wood floor |
| street | brick / sandstone / grey buildings, concrete sidewalk, asphalt road, teal-red-green awnings |
| park | green hills and grass, sandy path, blue pond, two foliage greens |
| ocean | blue to deep-teal water, white foam |
| sky | real sky gradient, green ground far below, blue atmosphere rim at altitude |
| orbit | near-black space, faint navy nebula, blue-and-green Earth |
| rooftop | tar roof, concrete ledge, iron railing, wooden water tank, steel AC unit |
| 3D `terrace` (EP03) | the blackout: brick terraces (warm reds, browns, a cream and a sage-grey) under slate roofs, varied doors (Theo's is teal, like his bus), dark windows with the odd candle, a clean navy sky with stars and a pale moon; Theo's hall is the one warm light |
| 3D `street` (EP03) | night: navy sky to warm brown horizon, sodium-warm lamp pools, cream lit windows, teal night bus, neon shop signs in mint/cream/amber; "glow" (a city that never switches off): orange-brown sky `#6A3A24 → #A9582E → #E8904E` |

**Exception (2026-12-10): the Rift.** Flint (*Rift Realms*) wears an arcane-violet cape (`#7C3AED`) and the Rift
void is violet (`#14112B`), per `rift-realms/brand/ripple_and_rift_brand_kit.md`. Violet belongs only to Flint and
to Rift scenes (the tear, the shards, the realms); it never spills onto Pip's world, its people, props or skies.

**No purple in the real world.** No lavender people, purple cars, purple props or purple skies.
Shadows darken toward a neutral near-black (`shade()` in `brand/color.ts`), not toward indigo.

Sky gradients by time of day (`NATURAL_SKY` in `world/palettes.ts`): night (deep navy), dawn
(blue to peach), day (clear blue to pale horizon), dusk (navy to orange). Distant cities use
`DISTANT_CITY[tod]` / `NEAR_CITY[tod]`: hazy blue-grey, warmer at dusk.

Colour grades (`fx.tsx`): `warm` (orange), `cool` (blue), `alarm` (red pulse), `night` (navy
multiply), `dream` (mint, brand moments only).

## Type

| Role | Font | Size @1080p |
|---|---|---|
| Title card line | Space Grotesk 700 | 150 |
| Title kicker | Space Grotesk 700, tracking 14 | 44 |
| Big word | Space Grotesk 700, tracking 30 | 120 |
| HUD | Space Grotesk 700 | 38 / 24 |
| Name tag | Space Grotesk 700, caps, tracking 2 | 30 |
| Captions | Inter 800 | 46 |
| Rule card | Patrick Hand | 78–96 |

Fonts are bundled in `remotion/public/fonts` (Latin, variable, SIL OFL) and loaded by `brand/fonts.ts`, so renders need no internet.

All caps for HUD, tags, labels and title words. Sentence case for captions and report text.
Text on scenes gets the dark shadow (`0 3px 0` + soft glow) instead of boxes.

## Layout (1920×1080)

- HUD: top-left at (64, 46).
- Captions: bottom band, 180 px side margins. Keep everything else out of the bottom ~200 px.
- Title card: lower-middle, over a floor ripple.
- Stat meter: top-centre. Big word: choose `y` so it doesn't sit on Pip.
- Thumbnails: 1280×720, words left (max 4, one in mint), Pip right, inside concentric rings. `bg: "sky"` gives a natural blue-sky scene; `badge` adds a corner tag.
- Banner: content inside 1235×338 centred safe area.

## Depth recipe (the "cinematic flat" look)

| Layer | Depth | Blur | Values |
|---|---|---|---|
| Sky | 0.1–0.15 | 0 | gradient |
| Far skyline | 0.3–0.4 | 3–5 | hazy blue-grey (`DISTANT_CITY`), few lit windows |
| Mid buildings | 0.6–0.8 | 1–2 | brick / sandstone / grey, lit windows |
| Actor plane | 1 | 0 | sharp |
| Foreground | 1.2+ | 6+ | darkest; use sparingly, never over Pip |

Finish layer on every frame: vignette + light static grain (`Finish` in `world/fx.tsx`).

## Motion

- Default ease: smooth in-out. Overlays enter with ease-out (fast in, gentle settle), 0.3–0.6 s.
- Camera: slow pushes (zoom 1 → 1.3 over a line), snap pans only for a comic beat, `follow` for travelling shots. A tiny handheld drift is always on.
- Poses blend over 0.35 s. Characters are never fully still: `idle` breathing or `float` drift.
- **Motion brain** (`remotion/src/character/motion.ts`) runs on every actor automatically; episodes don't
  key any of it:
  - Pose changes are damped springs with overlapping action: torso leads, arms follow, forearms trail,
    a small overshoot, then settle. Big torso/arm moves get a short anticipation dip first.
  - Grounded actors lean into travel and pitch on starts/stops. Floating actors' limbs drag behind
    the direction of travel.
  - Hard stops (landings, slams) squash the body and rebound. Very fast movers get faint speed ghosts.
  - Breathing, head drift, soft blinks (sometimes double), eye darts. An expression change blinks,
    cross-fades the brows and gives the head a small pop.
  - Limbs are drawn as smooth curves through the elbow/knee. An arm that crosses the face is drawn
    behind the head.
- **2.5D depth** (learned from top explainer channels): never a flat backdrop.
  - Floors/roads/roofs are perspective planes (`<Ground>` in `world/depth.tsx`): lines converge,
    near rows spread, the floor shears when the camera pans.
  - Depth of field: wide = sharp, close-up = soft background (automatic from camera zoom; `focus` hook
    for a rack focus).
  - Something always sits in front of the actors on a pan: blurred foreground framing at depth 1.5.
  - Atmosphere at three depths: weather/particles behind, around and in front of the actors.
- **The world is alive:** birds cross the sky in flocks, planes leave contrails, windows switch on and off,
  steam rises, trees sway, debris drifts. A frozen background reads as cheap.
- **Retention rhythm:** something new on screen at least every ~6 s (cut, camera key, expression, meter,
  burst, punch). Run `node scripts/retention.mjs <episode>` and fix the long gaps in story scenes. The
  engine creeps the camera in through any gap you leave.
- **Physics:** one field per scene (gravity + gusting wind, `engine/physics.ts`). Pip's scarf is a
  little cloth chain: it hangs under gravity, streams downwind, whips behind fast moves (each segment
  lags the one before it), and floats up behind the head when weightless. Long coats and dresses
  billow in zero-g; floating limbs drift downwind; ropes sag only with gravity; landings use the `drop`
  ease (fall, land, two small bounces). Grounded people lean into a strong wind.
- **Body proportions:** adults are about 4 heads tall (Pip included: he's a grown-up), kids about 3.2
  heads and smaller (`build: "kid"` in looks). Sets scale everyone to their furniture (`actorScale`:
  kitchen 1.22, bedroom 1.12).
- **Coverage:** don't hold one wide shot for a whole scene. Cut to an `insert` (hand, phone, object,
  top-down) about once per long scene, the way a live-action editor cuts to coverage.
- **Populated world:** streets and parks get a background crowd doing the same thing as the cast
  (holding poles, floating up), so the event feels city-wide.
- Interiors are boxes, not backdrops: ceiling and side walls in perspective.
- **Act out the narration, on the word.** When the voice says "she's taping the windows", we see her
  pulling tape along the frame as the word lands, not standing next to a window. Every verb in a line
  is a key anchored to that word (`"L1:taping"`): reach, grab, push off, pour, slam, pass, land.
  Background extras do something readable and physical (hug a pole, stream like a flag), never a
  walk cycle that goes nowhere.
- Seated people sit on something visible (floor, bed, bench). A landing is a `drop` onto the floor,
  then a crouch or a floor sit, never a sitting pose in mid-air. Floating people tuck (`crouchFloat`),
  they don't sit on air; the pose changes *during* the fall (limbs flare, then crouch for contact).
- **Physically possible moves only.** In zero-g nobody walks or runs: they push off something and coast
  in a straight line (`push` ease), pull themselves hand over hand, or are hauled by someone holding on.
  Bounces happen on something visible (a pole, the ground), with a puff at the contact.
- **Smooth, never snappy.** Every finished scene must pass `node scripts/motion-audit.mjs <episode>`:
  no teleports, jerks, fast spins, snapping arms, popping elbows, grips out of reach, seated-in-air or
  walking-in-air. Remaining `pulled` lines must be deliberate (someone being hauled in). Check the big
  actions with a filmstrip after that.
- **Nothing sticks to the screen.** Anything in the air (dust, leaves, debris, snow) lives in the
  world on a parallax layer and slides past when the camera moves. Screen-fixed specks, blurred
  droplets "on the lens", bokeh discs and frozen grain read as a dirty pane of glass between the
  viewer and the world. Grain is re-seeded every frame; lens bokeh is for insert shots only. Light
  through a window starts at the sill, never washing over the view outside.
- **Saturated, lit skies.** Skies use the rich gradients in `palettes.ts` plus a broad bloom on the
  sun's side of the horizon. Keep window views lightly blurred (1.5), never milky.
- **The world obeys the rule too.** Birds without gravity don't fly in formation: flocks break up
  and stranded birds tumble and flap in place (`SkyLife` reads the scene's gravity).
- **Hands always show.** The head is big; a hand parked behind it makes the figure read as armless.
  The rig fans a free arm that is raised over the head out to the side it leans toward (`clearOfHead`),
  a front hand that is holding something is drawn over the head, and a free front hand is only tucked
  behind the head when it is over the face. A pose that puts hands on the head on purpose sets `hc: 0`.
  Heads are too big to reach the top of, so "ouch" (`holdHead`) rubs the back of the head instead.
  The audit flags `arm-hidden` when a hand stays behind the head for more than 0.4 s.
- Tune feel in `JOINT_DYN` (per-joint delay / damping / frequency), not per episode.
- Check motion with a filmstrip, not a full render:
  `node scripts/filmstrip.mjs <Comp> --scene=<id> --at=L1 --n=12 --step=3 [--crop=x,y,w,h]`.
- Pip's scarf tells you the physics: hangs (still), flutters (walk), trails (run), floats up (zero-g / falling).
- Transitions: `cut` by default; `ripple` when the rule or the "chapter" changes; `fade` for time/tone shifts; `whip` for energetic jumps.

## Sound

- `sfx/ripple.wav` plays on every rule change and big reveal. `pop.wav` for cards/stats, `whoosh.wav` for fast moves.
- **Twists get punch (EP02 feedback: the narrator stayed calm through every twist).** On each real twist the
  music drops out (`musicDips`, from a word or two before to just after the twist word) and `sting.wav` (a dark
  hit) or `reveal.wav` (a good surprise) lands ON the twist word: cue it at `"<word>-0.6"`, volume 0.4-0.6.
  Write twists as short lines ending on the twist word. Keep it to the real twists (EP03: 15 in 10 minutes),
  or they stop landing. The narrator's voice itself is never style-prompted.
- **Music follows the stakes (EP02 feedback: a calm lo-fi bed kept rolling under cars losing their brakes and
  the 10-second countdown, which costs watch time).** From EP03 each stretch gets its own scored cue
  (`scripts/music-score.mjs`, ACE-Step on the local GPU): curious and light early, darker and tenser from the
  midpoint, a chase at the climax, silence for the big moment, relief after. Tense cues sit a little louder
  (bed `volume` ~1.2), sad ones softer. Write the cue prompts from what the scene feels like, with a tempo.
- EP02 music: original beds from `scripts/music.mjs` (`npm run music`), one per stretch of the story, changing on
  chapter cards: `curious` (cold open, part 1), `wander` (the big middle), `danger` (the real danger),
  `countdown` (an accelerating heartbeat), silence for the slam, `resolve` (aftermath to the end).
  All -16 LUFS. The balance the user settled on (EP02): `voiceVolume: 0.8` (narration 2 dB down) and
  music `volume: 0.32, duck: 0.5`. Measured on a render: music ~17 dB under the voice while the narrator
  speaks, rising to ~10 dB under in longer pauses; whole mix -16 LUFS integrated. (Music at 0.5 was
  too loud; the old `pad.wav` at 0.1, ~25 dB under, couldn't be heard.)
- VO is loudness-normalised to −16 LUFS by `scripts/voice.mjs`.
- Every scene has a quiet ambience bed (city, park birds, room tone, wind, rain, storm, ocean, space)
  around −30 to −40 dB, faded in/out on each cut. Thunder lands on lightning; a whoosh on insert cuts.
  Regenerate the beds with `npm run sfx` (writes `public/amb/*.wav`).

## Staging checklist (mistakes already made once; check every scene for them)

- **Labels follow movers.** A callout on anything that moves (a bus, a toast, a satellite) uses `actor` or `prop`,
  never fixed x/y. Point it at what the line is about (the toast in "the toast keeps going", not the coffee).
- **Shadows sit under their owner, not on top of props in front.** Floor shadows are their own pass before each
  layer's props; never draw a shadow inside the actor's group.
- **Sitting needs a seat, and they face the way it faces.** A tucked pose on bare floor reads as squatting. A bench
  seen from the front gets front-facing sitters (`turn: 1`); never sit someone side-on on a front-facing seat.
- **Stage the action where the narration puts it.** "Drifting up the side of your building" happens beside a
  building with floors you can count, not in the middle of the street. Floors / landmarks pass on the words that
  name them.
- **Falling things are fast.** Water, rain and debris falling under gravity cross the frame in under a second,
  stretched into streaks, and splash. A slow drift reads as floating, which is the opposite of the line.
- **Every SVG `<defs>` id carries `useUid()`.** Studio premounts neighbouring scenes; duplicate ids made walls vanish.
- **Sets are finite.** The camera is clamped to the set (a 1920-wide set cannot pan at all); place things inside
  it, or give the scene `headroom` for a climb into open sky.
- **Measure, don't guess.** Loudness (LUFS) before claiming a mix level, a short timed render before quoting a
  render ETA, and stills of every changed scene before calling it fixed.
- **Looping music** needs `loopVolumeCurveBehavior="extend"` and an integer frame index in the volume callback.
- **3D worlds never end in the void (EP03 review).** Ground and roads run far past any shot, and a fog band hides
  the edge. Far buildings are the same blocks as the near ones, lining streets and facing them, fading into
  the fog: never a band of towers facing the camera across the end of a road. Every building and vehicle the camera can circle has a back, a roof, rooms behind its windows and
  wheels that turn along the axle.
- **3D things that touch draw as one.** A laptop on a desk, books on a shelf, a mower's wheels: one custom item
  ordered by camera (`drawOne`), or they flicker. Seats carry `seat` so sitters stay on them.
- **People never pass through people.** Walkers move in file lines at one speed per line.
- **Real sizes and real holds.** Desks ~74 cm, a sleeper's body and arms show under the duvet, anyone pushing
  something holds its handle, and text on a prop is a decal on its face.

- **Full 3D checklist:** `references/3d-qa-checklist.md` (issue log, build rules, stills check S1–S8).
- **Layering is checked, not eyeballed.** `scripts/sort-debug.mjs <episode> --scan` must come back clean (or every
  moment it lists checked in a still) before a 3D render. Vehicles: walls in panels between doors, an inside face
  on every wall, windows along every stretch of wall.
## 2.5D staging (from the reference study, Dec 2026)

- Shoot a room like a film crew: an establishing wide (one-point, back wall square to the lens), then a tilted
  3/4 angle of the same room, then close-ups with the background out of focus. Cut between angles, don't stay
  in one flat side view.
- Rooms are cutaway sets: the fourth wall is left out so wides can stand back; a fly-in through a real window
  hides the switch (the opening fills the frame).
- Camera moves that sell depth: a slow push with a sideways drift (near furniture slides past far walls), a
  slow orbit on the 3/4 angle, a crane up to a high wide. One continuous move never stops and restarts between
  two parts of the same shot.
- Characters keep their depth order with the furniture (a table in front hides their legs) and their size
  falls off with distance.
- Sitters sit IN the seat: hip over the cushion (not at its front edge), feet flat on the floor, thighs coming
  forward out of the body (drawn over the shirt hem), knees just wider than the shoulders (wider reads as
  sideways legs), bodies turned 40-50 degrees toward each other (a 3/4 view, as in a conversation), both arms visible with
  hands resting on the knees, rather than square to the lens. A lap pointed straight at
  the camera reads as tiny legs: angle the body or raise the camera.
- Layering must hold from every camera angle: a prop on a table stays on top of it, table legs stay under
  the top, hands resting on knees stay in front of the legs, the far arm of a turned body goes behind it,
  heads sit on the collar, plants grow out of the soil on stems (nothing floats above its pot or base). Check stills from each shot and during camera moves, not just one angle.
- Framing in 3D rooms: face close-ups at fov 45–50 from ~400 px with headroom; over-the-shoulder at fov
  ~42–46 (the near shoulder and head at the frame edge, the other person in the opposite third); a person
  in bed from the foot of the bed or overhead, never side-on. Keep centred overlay text off the faces.
- The engine for this is `src/stage3d/` (see HANDOFF); the pilot is the `Pilot25D` composition.

## Don't

- No coral outside Pip. No outlines on characters. No gradients on characters.
- No more than two overlays at once (HUD excluded).
- No text smaller than 24 px at 1080p.
- No stock footage, no third-party characters or logos.
