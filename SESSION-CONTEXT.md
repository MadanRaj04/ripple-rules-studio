# Session context: Ripple Rules studio (bring a new Claude session up to date)

Paste or attach this file at the start of a new session. It was first written for the move from the cloud
session to the laptop (2026-12-04) and updated on 2026-12-05.

**Current status (2026-12-05):**
- EP02 is voiced, rendered, finished and **uploaded to YouTube**. Never re-render it.
- Post-upload staging fixes are done in the engine.
- The 2.5D 3D stage pilot (`Pilot25D`) has gone through five rounds of user feedback.
- The story-loop method is saved (`references/story-loop.md` v2.1, with long-form rules). The EP03 story v3.1 ("What If Nobody Ever
  Needed Sleep?", `stories/ep03-no-sleep/`) is approved and voiced (runtime 10:06.0 with the midnight hold).
- The `stage3d` scene type is built (rooms: bedroom, office, street, terrace). EP03 (cold open to end card)
  is staged end to end.
- **Next:** a full render of EP03 (`EP03-NoSleep`) for the user's review. The Part 4–6 boards live in `src/overlays/Science.tsx` and `World.tsx`; the street room's options are listed in its header.

Read `SKILL.md` first. It lists the reference docs in order, starting with `references/lessons-learned.md`
(every correction so far) and `references/project-history.md` (the full story). Detailed feature notes are
in `HANDOFF.md`.

## 0. First thing to do
```
git pull origin main          # everything is committed and pushed to main
cd remotion
npm install
npx tsc --noEmit              # should be clean
node scripts/motion-audit.mjs gravity-off-24h   # should show only the 12 known, deliberate findings (see §5)
```
Requirements: Node >= 22.18 (scripts import the `.ts` episode files directly) and ffmpeg on PATH.
On this laptop Remotion can use its own Chrome; `REMOTION_BROWSER` is only needed in the cloud.

## 1. The project
- "Ripple Rules": a what-if explainer series with stick figures, made in **Remotion 4** (SVG).
  The repo is `ripple-rules-studio`, branch `main`, and the Remotion project is in `remotion/`.
- Current episode: **EP02 "What If Earth's Gravity Switched Off for 24 Hours?"**
  - Spec: `remotion/src/episodes/gravity-off-24h.ts`
  - Composition: `EP02-GravityOff24h`
  - Thumbnail: `Thumb-GravityOff24h-v2` (phone-first redesign; v1 `Thumb-GravityOff24h` had a poor CTR)
- Cast:
  - Pip: the hero. Coral head, mint scarf. The scarf is the physics indicator.
  - Theo: best friend, green cap.
  - Mrs. Okafor, Mr. Lee, the kids and the astronaut.

## 2. How the user works (follow these)
- **Test with stills or short reels, never full renders**, until the final render.
  - Stills: `node scripts/filmstrip.mjs EP02-GravityOff24h --scene=<id> --at=<sec|L1+0.5> --n=1 --scale=0.5`
  - Reel: `node scripts/reel.mjs EP02-GravityOff24h --scale=0.5 --out=out/x.mp4 --clips=scene@at@secs,...`
- **Learn techniques from the reference explainer, but don't copy its look.**
- **Actions must match the narration on the word.** Key actions to word anchors such as
  `"L2:phone"`, `"L1:next#2"` or `"L3:walls-0.3+0.5"`. `node scripts/words.mjs gravity-off-24h` prints
  every word's time.
- They review a reel and report problems with timestamps. Before saying something is fixed:
  - find the cause in the engine, not just the scene;
  - fix it everywhere;
  - run the motion audit;
  - check stills.
- Report plainly what was verified and how (stills, contact sheet, audit).

## 3. Feedback history (don't regress these)
1. **Teleporting, snappy motion, people jumping into place.**
   - Fixed: grabs pull the body in at a believable speed and release gently.
   - Fixed: grips start at their key.
   - Fixed: softer pose springs, slower for bigger moves.
   - Fixed: changes of motion style cross-fade, and changing direction is a turn.
   - Fixed: the flail is calmer.
   - Fixed: push-off glides use the `push` ease.
2. **Reflective ground and a grey band:** the camera showed past the set's edge. `keepInSet` in
   `Scene.tsx` now clamps zoom and position.
3. **Nobody walks or runs in zero-g.** They push off, coast, pull hand over hand, or get hauled.
4. **No sitting in mid-air.**
   - Floating people tuck (`crouchFloat`).
   - When gravity returns: fall, flare the limbs, land in a crouch (`landCrouch`), then sit (`sitKnees`).
5. **Hand-offs:** a passed object is caught, held and pushed on, never chased by a moving arm.
6. **Hands must never hide behind the head** (it read as armless).
   - In `rig.ts`, `clearOfHead` fans free raised arms out to the side.
   - In `StickFigure.tsx`, a hand that is gripping draws over the head, and a free front hand only
     tucks behind the head when it is over the face.
   - A pose can opt out with `hc: 0`.
   - Poses fixed: `curl`, `glide`, `wave`, `holdHead`.
7. **Immersion.** Nothing may stick to the screen:
   - Dust, leaves and debris live in the world on a parallax layer (`layerWindow`).
   - No blurred droplets "on the lens" and no bokeh discs in outdoor scenes. Bokeh is for insert shots only.
   - The film grain is re-seeded every frame.
   - Skies are saturated, with a horizon bloom on the sun's side.
   - Sunbeams through windows start at the sill, so the view outside stays clear.
8. **The world obeys the rule.** With gravity off, birds don't fly in flocks. Stranded birds tumble
   and flap in place (`SkyLife` / `Birds` in `world/life.tsx`, using `gravityAt`).
9. Adults are about 4 heads tall and kids about 3.2 (`BUILDS`). Actors are scaled per set.

10. **EP03 render review (2026-12-06):** bed body and arms, a boxed clock with a decal face, the mower
    held by IK, fog at the ends of every road, real desk heights, laptop and bookcase drawn as one item,
    crowd file lines (no walking through people), tram/bus backs, wheels and seats (seat rule), terrace
    rooms behind the windows, and real coastlines on the globe. See lessons 62–73.

11. **Vehicle recheck (2026-12-06):** the tram lost its side (a wall bias), Pip sat/stood/walked back (key
    order), a convoy bus lost its roof and the desk covered the laptop (sort cycles). Fixed at the root in the
    sort; `sort-debug.mjs --scan` now guards it. See lessons 74–78.

12. **Guards (2026-12-06):** `references/3d-qa-checklist.md` logs all 36 issues with rules and guards;
    `npm run preflight -- <episode>` must pass before any render.
13. **Far buildings (2026-12-06):** the user saw a wall of towers across the end of the street. Street rows
    now run on into the fog; window views (bedroom, office) are solid blocks in rows facing the viewer, under
    the fog. Checklist issue 37, lesson 80.
14. **Bus ceiling (2026-12-06):** the bus had no roof from inside; it has a ceiling now (issue 38, lesson 81).
    Render scripts now clean up their temp bundles (188 had filled C:).
15. **Scored music (2026-12-06):** EP02's feedback said the music stayed calm through the danger. EP03 now has
    13 cues made by ACE-Step 1.5 on the local GPU (`scripts/music-score.mjs`), one per stretch, following
    the stakes. Lesson 82; setup in HANDOFF.md.

16. **EP04 overhaul (2026-12-10):** the user saw EP04 reusing EP03's office, ugly side hair from behind, flat
    cameras and no effects. EP04 now has its own five sets, all-angle hair, aimed cinematic cameras and 3D recall
    tags, swarms and playback frames. Lessons 90–96. Next: EP05 (`flint` speaker is ready).

17. **EP05 Birth of the Rift (2026-12-12):** EP04 finished (4K, limited, upload copy). EP05 staged: 3D Pip's world
    (kitchen, landing, avenue, stranger's room, station) switching to the painted Rift look at the narrator's
    "Wait." (user's choice), Flint and Mrs. Okafor voices designed, voiced. Lessons 107–112. Next: music cues,
    the user's Studio review, then render.
    **Review fixes done (2026-12-12):** the tear and split are in 3D, props are modelled, and the actors were
    restaged (lessons 113–125). New checklist: `references/scene-verification.md`. The Flint scenes are the
    user's (made elsewhere; drop them into `public/episodes/birth-of-the-rift/clips/<scene>.mp4`). Music
    cues are done.

## 4. Engine map (`remotion/src`)
- `engine/Scene.tsx`: renders a scene:
  - sets, weather passes, actors and props, effects, colour grade, `Finish` (grain and vignette), overlays;
  - `keepInSet` camera clamp.
- `engine/Entities.tsx`: `solveActor`, which is all motion as a pure function of time:
  - pose springs, motion layers, kinematics, grips with arm IK, hang pull;
  - outputs used by the audit: `pull`, `short`, `hidden`, `headW`.
- `engine/timing.ts`:
  - `resolveAt` (word anchors with summed offsets);
  - `sampleStep`;
  - eases: `smooth`, `out`, `in`, `push`, `drop`.
- `engine/physics.ts`: `gravityAt`, wind and the cloth chain.
- `character/rig.ts`:
  - poses (`POSES`) and builds;
  - `solve` (forward kinematics), `reachArm` (IK), `clearOfHead`, `overFace`.
- `character/motion.ts`: `JOINT_DYN` (feel), springs and anticipation.
- `character/StickFigure.tsx`: drawing and draw order.
- World:
  - `world/sets.tsx`: sets and `Sky`;
  - `world/palettes.ts`: colours;
  - `world/life.tsx`: birds, planes, steam, foreground;
  - `world/weather.tsx`;
  - `world/fx.tsx`;
  - `world/depth.tsx`: perspective ground and rooms;
  - `world/crowd.tsx`.
- Helpers in `remotion/scripts`:
  - `motion-audit.mjs [--scene=id] [--grips]`: checks every actor and prop at 30 fps for teleports,
    jerks, spins, arm snaps, elbow flips, out-of-reach grips, sitting or walking in mid-air, and hands
    hidden by the head for more than 0.4 s. **Every finished scene must pass it.**
  - `probe.mjs <scene> <actor> t...`: the solved rig at given moments.
  - `words.mjs`, `reel.mjs`, `filmstrip.mjs`, `retention.mjs`, `storyboard.mjs`, `voice.mjs`, `sfx.mjs`,
    `music.mjs` (the original music beds; see HANDOFF.md).

## 5. Known, accepted audit findings (12, after the explainer voice-over)
- `pulled`: Theo hauling Pip in (anchor), the chain settling.
- One small `elbow-flip` of about 20 px (kitchen).
- `no-reach` of about 20–25 px: two short windows in air-leaves, and Theo's hand leaving the wall at the
  push-off in the hours race (2 frames).
- One `arm-hidden` flag just over 0.4 s: Theo during the countdown.
- A prop stopping hard where a `burst` or `shake` hook marks the impact (coffee blob, the car/bus/boat
  splashing down in fallback) is treated as a landing and not reported.

## 6. Done on the laptop (2026-12-05), kept for reference
The voice-over, the timing re-checks, the final render and the thumbnail below are all done and EP02 is
uploaded. What is next is in `references/project-history.md` §6.
1. **Voice-over**: designed narrator voices cloned with accelerated VoxCPM2 (see HANDOFF.md, step 1).
   Close VoiceStudio, then `cd remotion && npm run voice -- gravity-off-24h`.
   - The episode uses `voice: { provider: "voxcpm", ref: "voices/explainer", seed: 7, sentencePause: 0.5 }`
     and `lineGap: 0.9`. Never time-stretch or style-prompt the narrator: the user found it artificial.
   - Done: `voice.mjs` writes per-word timings into the manifest (`words`, via `scripts/align-words.py`),
     so word anchors and the caption highlight use the real spoken timing instead of an estimate.
     Timings come from wav2vec2 forced alignment of the script (~20–30 ms), snapped to the sound after
     pauses; `voice.mjs <id> --realign` redoes them without re-voicing.
2. After voicing, real timing shifts things:
   - re-run `node scripts/motion-audit.mjs gravity-off-24h`;
   - run `npm run storyboard -- EP02-GravityOff24h`;
   - render a short reel of the action-heavy moments to check that actions still land on their words.
3. **Final render:** `npx remotion render EP02-GravityOff24h out/EP02-GravityOff24h.mp4`. It takes about
   40–45 minutes on 4 cores, and should be faster on this laptop.
4. Thumbnail: `npx remotion still Thumb-GravityOff24h out/Thumb-GravityOff24h.png`.

## 7. House rules
- Keep the user's personal details out of anything sent to outside services.
- Don't put model names in commits.
- Commit and push finished work to `main`.
- Update `HANDOFF.md` and the reference docs when the engine or rules change.
