# Channel brand kit (where Ripple Rules started)

This is the channel's founding document. It was the user's "YouTube Starter Kit" and "Main Character" notes,
written before any code existed. The engine and the other references grew from it. Where the engine later
changed a rule, the change is marked **Now:** with a pointer to the doc that replaced it.

## 1. Identity

- **Channel:** Ripple Rules. Tagline: *"Change one rule. Follow the ripples."*
  - Handle: @RippleRules.
  - Backup names: Rulebreak Lab, Tiny Paradox, Pip's What-Ifs.
- **Concept:** each episode changes one rule of the world (gravity, sleep, memory, time). A tiny character,
  Pip, lives through the ripples. Each episode goes funny first, then scientific, then emotional.
- **Format inspiration:** "what if" stickman story videos (the user's reference was a what-if stickman
  explainer). The channel keeps its own hook, character, look and voice, so it stands apart. Learn the
  techniques; never copy the look (see `reference-analysis.md`).
- **Unique twist:** every video ends with a **Ripple Report**. It gives one real science fact and a "what
  would break first?" prediction that viewers vote on in the comments.

## 2. Host character: Pip (the original design notes)

- **Look:** a stickman with a round coral head, thin cream limbs and a mint scarf. A mint ripple ring on the
  floor ties him to the channel logo.
- **Head:** a coral circle with two dot eyes and a simple mouth. Emotion comes from the eyes and mouth only:
  - round eyes for happy;
  - big eyes and an open mouth for shocked;
  - a flat mouth for thinking.
- **Body:** one thick cream line with round ends. No fingers, no clothes, no details, so he is quick to animate.
- **Scarf:** his signature. Its tail shows motion: it trails back when he runs and floats up when gravity is
  off. **Now:** the scarf is a physics cloth chain driven by gravity and wind (`engine/physics.ts`).
- **Ripple:** a mint ring appears under him or around him whenever the rule changes. It is the channel's
  recurring visual cue.
- **Colours:** only Pip is coral.
  - **Originally** everything else was indigo, mint or cream.
  - **Now:** the user rejected the all-purple look. Locations use natural per-environment palettes and
    every other character has natural skin tones and clothes. Brand indigo/mint/cream is for UI only:
    overlays, captions, chapter cards, diagrams and the `void` set. See `style-guide.md`.
- **Why he works:**
  - the coloured head and scarf make him recognisable even as a tiny thumbnail;
  - the ripple is the trademark, and thumbnails can use it to say "something just changed".
- **Cast added later:** see `character-bible.md` (Theo, Mrs. Okafor, Mr. Lee, kids, astronaut).

## 3. Logo, banner, colours, fonts

- **Logo:** Pip's coral face at the centre of mint ripples. It works as a circle avatar at tiny sizes, and
  the rings animate outward as the 2-second intro sting.
  - Engine: `Logo` (800×800) and `IntroSting` (2.5 s).
- **Banner:** "Ripple Rules / Change one rule. Follow the ripples. / New what-if story every Friday".
  - Upload at 2560×1440 and keep text inside the central 1235×338 safe area.
  - Engine: `Banner`. The rings and Pip are shifted right so the tagline sits clear of them.
- **Brand colours** (single source of truth: `remotion/src/brand/tokens.ts`):

  | Name | Hex |
  |---|---|
  | Midnight | `#1B1A3A` |
  | Coral (Pip) | `#FF5A4E` |
  | Mint ripple | `#3DDBB0` |
  | Cream | `#FFF4E0` |

- **Fonts:** Space Grotesk (titles, thumbnails) and Inter (captions). They are bundled in
  `remotion/public/fonts`.
- **Animation style:** flat shapes, thick outlines, and only one character colour (coral) so Pip always pops.

## 4. Thumbnail system

- At most 4 words and one big emotion.
- Pip on the right.
- Ripples show that something changed.
- The same palette every time.
- Examples:
  - "NO GRAVITY TODAY"
  - "NEVER SLEEP AGAIN?"
  - "PERFECT MEMORY 24/7"
- **Design for the phone feed** (about 360 px wide), where most clicks happen:
  - one focal point: Pip, big, with a peak open-mouth expression and the brightest spot behind his face;
  - strong contrast: a dark area for the words, a bright subject;
  - recognisable everyday objects that show the rule change (a bus falling up beats a diagram);
  - 2–3 words that add curiosity and do not repeat the title (the title is printed right under it).
  - Check it at 360 px next to the last thumbnail before upload.
- Engine:
  - `ThumbPhone` (`src/compositions/ThumbPhone.tsx`), the current layout. EP02 v2 is
    `Thumb-GravityOff24h-v2` ("DON'T / LET GO", Pip clinging to a lamppost);
  - the older `Thumbnail` component, used by EP02 v1 `Thumb-GravityOff24h` (sky, "GRAVITY / OFF FOR / 24
    HOURS"; poor CTR);
  - `ThumbNoSleep`, the EP03 thumbnail `Thumb-NoSleep`. Its hook is the gift without the catch
    ("+8 HOURS / FOREVER"), so the viewer clicks to find out what's wrong with it. The picture: Pip bolt upright
    in bed with both arms up, a glowing 3:00 clock, and a city with every light on through the window. Mint
    ripple rings behind his head lift it off the busy lit windows.
  - Pip faces the camera square with mirrored arms in a thumbnail; never half-turned with the arms going
    opposite ways (EP03 v1 looked awful). Place the joints directly when the rig can't, and pass `evenLimbs` so
    neither arm is shaded darker.
  - `ThumbThrough`, the EP05 thumbnail `Thumb-PassThroughWalls` ("WRONG / HOUSE!"): Pip's head and both hands
    pushed out of a living-room wall, mint ripples spreading across the wallpaper (the episode's phase seam). Only
    what is through the wall is drawn: a forearm coming straight at the camera is foreshortened to nothing, so the
    seam sits at the wrist and only the hand shows (the first version showed whole forearms inside the rings, like
    hands in portholes). Stealth: no Rift, no violet.
  - `ThumbWords` (exported from `ThumbPhone.tsx`) is the shared words block.

## 5. Channel description (copy-paste)

> What happens if you change just one rule of the world?
>
> Ripple Rules turns big "what if" questions into short animated stories. Follow Pip, a tiny curious dot, as
> gravity switches off, sleep disappears or time speeds up, and watch the ripples spread from funny, to
> scientific, to surprisingly emotional.
>
> Every video ends with a Ripple Report: one real science fact and a prediction you can vote on.
>
> New story every Friday.
>
> Subscribe, change a rule, follow the ripples.
>
> Business: (the user's business email; never put it in files sent to outside services)

## 6. Video template

- **0:00 Hook (10 s):** show the rule changing in the first 3 seconds.
- **Funny ripples:** everyday life breaks in small ways.
- **Big ripples:** society, sports, nature, the economy.
- **Twist:** a human moment or consequence nobody expected.
- **Ripple Report:** a real science fact plus a comment question.
- **End card:** a teaser for the next rule. From EP05 the duo end card (`DuoEndDiagram`) has Pip and Flint either
  side of the seam and a SUBSCRIBE pill in a mint-to-gold gradient with plain ink letters (no outline, lesson 150).

Target length: 6–8 minutes, with chapters in the description.

**Now:** at least 7 minutes, target 8–10, for teens and adults (not kids). EP02 runs 10:08. The full 9-beat structure is in `writing-guide.md`.

## 7. Episode ideas (first 10)

1. What if gravity switched off for 24 hours? (**EP02, made and uploaded**; EP01 `gravity-off` was the short pilot)
2. What if nobody ever needed sleep?
3. What if you remembered everything perfectly?
4. What if your age ran backwards?
5. What if the Moon disappeared tonight?
6. What if everyone could hear your thoughts for one hour?
7. What if money disappeared for a week?
8. What if the internet went dark for 30 days?
9. What if you could pause time, but only for 5 seconds a day?
10. What if animals could suddenly talk?

## 8. Titles, tags, upload

- **Title formula:** What If [Rule Changed]? Keep it short and curious, under 60 characters.
- **Tags:** what if, what if animation, animated story, sci-fi story, science explained, ripple rules,
  thought experiment.
- **Hashtags:** #whatif #animation #scifi
- **Pinned comment:** "Which rule should we change next? Vote below."
- **Upload file:** upload the limited 4K copy (see SKILL.md, "Finish and upload").
- **Shorts:** cut a 30–40 s Short from each episode with `ShortCut` (`episode-format.md`, "Shorts cut from an episode"):
  the episode's own scenes re-framed to 9:16 and its own voice takes, hooking in the first 2 s and ending on the cliffhanger
  the episode answers. On YouTube, set the Short's **Related video** to the full episode; the end card's arrow points at it.

## 9. Launch checklist (from the kit)

- Create the channel, add the logo and banner, and paste the description.
- Write 3 scripts before animating any.
- Publish 3 videos in week one, then one per week (Fridays).
- Check titles and thumbnails against this kit before upload.
- Read analytics after 28 days and double down on the top 2 topics.
- Original music and visuals only.
  - **Now:** music is scored per episode by ACE-Step 1.5 on our own GPU (`scripts/music-score.mjs`; MIT
    licence, nobody else's tracks); EP02's beds were composed in-house by `scripts/music.mjs`;
  - SFX are synthesised by `scripts/sfx.mjs`;
  - the narrator is a designed voice (`remotion/voices/`).
