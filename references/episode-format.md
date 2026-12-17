# Episode format (EpisodeSpec)

Full types: `remotion/src/engine/types.ts`. Template: `remotion/src/episodes/gravity-off.ts`.

```ts
export const myEpisode: EpisodeSpec = {
  id: "no-sleep",                       // folder name for VO, composition defaultOutName
  title: "What If Nobody Needed Sleep?",
  voice: { provider: "voxcpm", ref: "voices/explainer", seed: 7, sentencePause: 0.5 }, // designed voice (remotion/voices/), accelerated VoxCPM2; sentencePause = real silence between a line's sentences; seeds: { "<scene>:<line>": n } re-rolls one take
  lineGap: 0.9,                         // seconds between narration lines (default 0.28): slower rhythm, no stretching
  voiceVolume: 0.8,                     // narration level in the mix (default 1)
  music: {                              // cues from scripts/music-score.mjs (or beds from music.mjs), all -16 LUFS
    volume: 0.32,                       // master level (default 0.15)
    duck: 0.5,                          // level under the narrator (gaps under ~1 s stay ducked: no pumping)
    beds: [                             // each loops from its scene until the next bed; fade = crossfade in, s (1.5)
      { from: "wake", src: "music/curious.wav" },
      { from: "ch5", src: "music/danger.wav" },
      { from: "drop", src: null, fade: 0.05 },   // null = silence (a dead stop under an impact)
      { from: "fallback", src: "music/resolve.wav", fade: 4 },
    ],
  },                                    // or the old form: { src: "music/pad.wav", volume: 0.12 }
  captions: true,
  scenes: [ /* SceneSpec[] */ ],
};
```

The episode file must keep **type-only imports** (`import type ...`) so `scripts/voice.mjs` can load it with plain Node.

## Time anchors (`At`)

| Anchor | Means |
|---|---|
| `2.5` | 2.5 s after the scene starts |
| `"L1"` | when narration line 1 starts (0-based) |
| `"L1+0.4"` / `"L1-0.2"` | offset from that |
| `"L2.end"` | when line 2 finishes |
| `"L2:phone"` | when the word "phone" is spoken in line 2 (first match, case-insensitive, punctuation ignored) |
| `"L1:next#2"` | the 2nd "next" in line 1 |
| `"L2:Together+0.3"` | offset from a word (several offsets are summed: `"L2:pull+0.5-0.1"`). Write a whole-number offset with a decimal: `"L1:hop-4.0"` (`"L1:hop-4"` does not parse) |
| `"end"`, `"end-1"` | scene end |
| `"start+1"` | same as `1` |

Always prefer line anchors: scene length comes from the real VO, so seconds drift when a line changes.
**Put actions on the word that names them** (`"L1:reach"`, `"L2:slam"`): the viewer should see it as they
hear it. Word times come from VO word timings (`words` in the manifest) when present, otherwise they are
estimated from character counts plus pauses after punctuation. A misspelt word throws at render time,
and `node scripts/retention.mjs <episode>` resolves every anchor, so run it after editing.
`node scripts/words.mjs <episode> <scene>` prints the time of every word.

## HUD that changes inside a scene

`hud` also takes `primaries: [{ at, text }]` and `secondaries: [{ at, text }]`: the main figure and the second line are replaced on
a word, with a short mint pulse. EP06 counts ages with them (`YOU 11` / `THEO 49`, always sixty together).

## SceneSpec

| Field | Notes |
|---|---|
| `id` | unique in the episode; also used in VO filenames |
| `set` | `bedroom` `street` `sky` `rooftop` `void` |
| `setProps` | static options (see sets below) |
| `setKeys` | animated numeric set options: `[{ at: 0, altitude: 0 }, { at: "end", altitude: 1, ease: "in" }]` |
| `hud` | `{ primary, tag?, tags?, secondary?, count? }`. `tags: [{at, tag}]` changes the time tag on a word (a clock passing nine). `secondary` may contain `{n}`; `count` animates it (`from/to`, or `keys: [{at, v, ease}]` for multi-stage). EP05 uses it for a deadline countdown ("{n} MIN LEFT", ticking down from the last scene's value: `hud(tag, left, prev)`), a visual open loop |
| `lines` | narration, one sentence each |
| `camera` | keys `{ at, x, y, zoom?, roll?, ease? }`; x/y = world point at frame centre |
| `follow` | `[{ actor, at, until?, dx?, dy? }]` camera tracks an actor |
| `headroom` | px the camera may rise above the top of the set into open sky (outdoor sets). Use it for climbs and lift-offs so the camera really goes up with the actor and the ground drops away by parallax |
| `actors` | see below |
| `props` | `{ kind, keys, drift?, spin?, layer?, seed? }` |
| `overlays` | see below |
| `ripples` | world ripple bursts `{ at, x, y, scale?, flat? }` |
| `fx` | `{ rain?, dust? }` |
| `sfx` | `[{ at, src: "sfx/ripple.wav", volume? }]` |
| `musicDips` | `[{ at, until, level?, fall?, rise? }]`: the music drops out for a twist (to `level`, default 0.08, by `at`; back up after `until`). Pair with a `sting.wav` at `"<word>-0.6"` |
| `enter` | how the scene *enters* (transition): `cut` (default) `ripple` `fade` `whip` (0.6 s overlap) |
| `minSeconds`, `hold` | minimum length / extra seconds after the last line |

Eases: `smooth` (default), `linear`, `snap`, `out`, `in`, `spring`. A key's `ease` shapes the segment *arriving* at that key.

## Actors

```ts
{
  id: "pip", look: "pip",
  grounded: false,            // false = floating: (x,y) is the hip and the body can rotate
  shadowY: 860,               // floor y for the contact shadow, null = none
  layer: "mid",               // back | mid | front
  ripples: ["L3+0.2"],
  keys: [
    { at: 0, x: 960, y: 880, pose: "stand", expr: "neutral", motion: "idle", facing: 1 },
    { at: "L1", pose: "shock", expr: "shocked" },
    { at: "L2", x: 1300, motion: "walk" },          // x is interpolated L1 → L2
  ],
}
```

Numeric fields (`x y scale rot opacity`) interpolate between the keys that set them. Discrete fields
(`pose expr motion facing scarf`) switch at their key; poses spring into place (≈0.35–0.5 s, with overlap and a little overshoot).
For a value to hold and then move, repeat it: `{ at: "L1", x: 960 }, { at: "L2", x: 1300 }`.

Grounded actors: `y` = feet. At scale 1 the head top is ~300 px above `y`.

### Holding things (grips)

A key can set what each hand holds; the arm bends to reach it (IK) and a floating actor **hangs**
from it: the body is placed so the posed hand sits on the target, so the pose decides how they hang.

```ts
grip: { F: { prop: "lamp", dy: -300 }, B: { prop: "lamp", dy: -250 } }   // both hands on a prop (prop-local offset)
grip: { F: { actor: "n1" } }                                           // hold another actor's hand (default their back hand)
grip: { B: { x: 690, y: 762 } }                                        // a fixed world point (railing)
grip: null                                                             // let go (arms swing back to the pose)
```

- Give the prop an `id` to grip it. Grips follow moving/drifting props.
- A grip starts at its key (before it the hand is free); a grip keyed at 0 is already closed on frame 0.
- Hands close over 0.45 s; gripping hands are drawn as fists. A hanging body is hauled onto a new grip
  at ~420 px/s (0.5–1.6 s) and drifts back to its keyed path just as gently when it lets go, so nothing
  jumps. Still, **key the body where it actually hangs**: `node scripts/motion-audit.mjs <ep> --grips`
  prints the exact x/y for every hanging grip, and `node scripts/probe.mjs <scene> <actor> <t>...`
  shows the solved body, shoulder, hands, foot and reach at any moment.
- `hang: false` grips only reach: put the body within arm's length (the audit reports `no-reach`).
- `hang` can also be set per key (`hang: false` = just reach, the body stays put; `true` = hang from it),
  e.g. reaching for an alarm from bed, passing a bottle along a line.
- `hang` (actor option) defaults to true when floating, false when grounded (grounded actors only reach).
- Use poses that keep hands **clear of the head**: `grab` (pole, railing, car door), `chainLink`
  (human chains: front hand forward, back hand trailing for the next person), `anchor`, `reachDown`.
  `holdOn` puts both hands overhead, where the big head hides them, so avoid it with grips.
- Typical angles: flag on a pole to its left: `pose: "grab", facing: -1, rot: -56`; chain going left:
  `pose: "chainLink", facing: -1, rot: -45`; floating up above something you hold: `rot` ≈ 110–150.

Ease `drop` = a fall under gravity that lands and bounces twice (use it for landings).
Ease `push` = a push-off in zero-g: speed builds over the first 15%, then a steady coast. Use it for
anything shoved or launched (gliding off a wall, a tossed bottle, popping toast); `out` starts at ~3× the
average speed and reads as a jump for long moves. `ricochet()` in the episode file builds constant-speed
bounces with a burst on each contact.
`facing` changes play as a quick turn (0.35 s) and `motion` changes cross-fade (0.8 s); pose springs are
slower for bigger moves. Never key a 90° rotation or a 300 px move in under ~0.6 s unless it's an impact.

### 3D stage: holding a bar, seats, fog (`stage3d`)

- An `actor3d` key can carry `grip: { f, y, w }`: both hands close on a bar `f` units in front of the body, at
  height `y`, `w` wide (a mower handle, a pram, a trolley). The arms bend by IK.
- **A prop that moves while it is held:** use its room's grab point instead. Rooms return `anchors`
  (`{ p, r }`: the bar's middle and direction); `grip: { anchor: "suitHandle", w: 40 }` (both hands) or
  `hold: { anchor: "suitHandle" }` (one hand) stay on the prop however it is keyed. The avenue's suitcase takes
  `suitX/Y/Z`, `suitYaw`, `suitTilt` (about its width, so 90–110 lays it flat in the air) and `suitHandle`
  (0.6 by default, 1 fully out). A grip in front of the body drifts off a separately keyed prop, because actor
  and set keys ease differently (lesson 145).
- `hold.keys`: waypoints `{ at, p, ease? }` for a hand that rests, moves on a word, and rests again (lesson
  143). The preflight 3D scan fails if any `hold` or `grip` is beyond the arm (lesson 144).
- Room items can set `seat: "base"` (a cushion, always drawn under the sitter) or `seat: [nx, ny, nz]` (a
  backrest's outward normal). Actor items carry `actor: true`.
- A room can return `fog: { color, start, end, ground?, after? }`. Items farther than `start` fade into a
  screen-space band; `after` drawables (a skyline) are drawn over it. `fogBand()` places the band by hand.

- A desk or table top that a seated person's knees go under: give its item (top and legs together)
  `table: true`. Parts that hold up a seat (a chair stem, bench legs) go in the seat's own item.

### Ages, carried things and notes on the 3D stage (EP06)

| `actor3d` field | What it does |
|---|---|
| `age: 8` or `[{ at, v }]` | real height (CDC medians), a nearly grown head and thin limbs under twenty; greying and lines from the mid-thirties. One value per shot: cut to the next age, never grow on screen |
| `ground: 80` or `[{ at, v, ease }]` | the height of the floor under the feet, keyed for stairs and stools |
| `carry: [{ kind, hand?, from?, until? }]` | an object drawn in the hand: `phone` `receiver` `butter` `pencil` `pen` `cap`. `hand: "F"` (the right hand for anyone who carries, default) or `"B"`; a `hold` uses the same hand. `tip: [x, y, z]` or keys: a pen's direction when it isn't writing on a table in front of the body (a wall, a door frame) |
| `handed: 1 \| -1` | which side hand "F" is, so nothing changes hands when the camera crosses over (default 1 = right for anyone with `carry`; lesson 172) |
| `jump: true` (on a key) | a new place on a camera cut: a walker's direction is not read across it, so nobody spins round before the cut (lesson 178) |
| `hold: { pen: true, at, other }` | the pen's POINT is at `at` (key it along the writing); `other` is the hand that steadies the paper |
| `onTable: 150` | sits with the hands on a table this high: they are drawn over its top, elbows out (lesson 174) |
| `typing: { from?, until? }` | with a `grip` at the keys: the hands go up and down by turns |
| `stuck: { p, n, from?, until? }` | the body on one side of the plane through `p` with normal `n` (a row of bars), the head on the other (the railings; pose `stuckBars`) |
| `note: At` | a folded note pinned to the scarf from that time on |

- Hands are round, always (lesson 169). Models for anything held or put on a table: `asset-library.md`.
- Another time: the overlay `{ type: "timeTag", at, until?, text: "24 YEARS AGO" }` and the scene fields `memory: true` with `chrome: false`
  (old-photo frame and colours, no HUD, no progress bar; lesson 167).
- Poses added for these: `phoneRead` (reading a phone held at chest height), `stuckBars` (both hands on railings).
- Speakers `pip_kid` and `theo_old` are Pip and Theo at another age. The actor with id `pip` or `theo` moves its mouth for them.
- First poses and holds: key them at `-1`, or the scene opens with people sitting down (lesson 154).
- `age` is a share of the adult's 356 units: at eight the shoulder is at y 153 and the arm is 78 long. Use a stool
  (`apartment` with `ep6: 1, stool: 1`, stand at x -700, z 218, `ground: 80`) for anything above his head.

### Action poses

EP06 added `sitTable` (forearms on a table edge), `sitPhone`, `phoneEar`, `phoneFar` (arm's length), `achyBack`, `kneeGrab` and `pistol`
(a one-legged squat on the phone), and the motion `swing` (legs swinging from a seat that's too high).


`floorSit` (on the floor, legs out — not on an invisible chair), `sitKnees` (knees up, arms around them),
`landCrouch` (impact), `pull` (hauling someone in), `glide` (arms ahead, pushed off), `workHigh`
(hands up at a window), `workLow` (crouched, hands at the floor), `brace` (pushing something heavy),
`holdHead` (after a bonk), `crouchFloat` (tucked, ready to push off). New expressions: `hurt`, `relief`.

Seated characters must sit on something you can see: a bench, chair, bed or sofa with pose `sit`, and they face
the way the seat faces. The `bench` prop is seen from the front, so its sitters take `turn: 1` (facing the camera);
sitting side-on on a front-facing bench breaks the 2.5D illusion. Front-facing sitters on a bench at scale s on
floor F: actor y = F + 14 (feet just in front of the bench), bench y = F. Profile sitting is only for seats drawn
in profile (a chair seen side-on). `floorSit` on bare floor reads as squatting at video size: use it only when the
script says "on the floor", and then legs out, never tucked.

Actor key `turn` (0 … 1) turns the body toward the camera: 0 = profile (default), 1 = facing the camera, 0.5 =
3/4. The rig treats the skeleton as 3D, so a forward thigh foreshortens into a lap and the limbs open to the sides.

## Overlays

| type | fields | default life |
|---|---|---|
| `title` | `kicker`, `line`, `highlight` (word shown in mint), `band: true` (a soft dark band behind the words, for pale pictures) | 4 s |
| `nameTag` | `actor`, `name`, `role?`, `dx?`, `dy?` (follows the actor) | 3 s |
| `meter` | `actor`, `label`, `from?`, `to`, `tone?` (`alert` `joy` `calm` `cool`), `unit?` (default `%`), `dx?`, `dy?`: a feeling/stat bar riding above a character ("PANIC 87%"). Don't stack it on a `nameTag` or `compare` that says the same thing | 3.2 s |
| `stat` | `label`, `from`, `to`, `unit?`, `verdict?`, `sub?`, `max?` | 4.5 s |
| `bigWord` | `text`, `sub?`, `y?` | 2.6 s |
| `ruleCard` | `rule`, `oldValue`, `newValue`, `number?` (strike + stamp + ripples) | 3.6 s |
| `diagram` | `name: "earthSpin"`, `tangentAt?`, `departAt?` | to scene end |
| `diagram` | `name: "sleepBrain"`, `"adenosine"` (`src/overlays/Science.tsx`), `"daySix"`, `"trySleep"`, `"newsDam"`, `"drop"`, `"dilemma"`, `"dream"`, `"reportSleep"` (`src/overlays/World.tsx`); `beats: { name: At }` (every step keyed to a word; each component lists the beat names it reads). Works over a `stage3d` scene too (`trySleep` is a thought bubble over the bedroom) | to scene end |
| `report` | `fact`, `source?`, `question`, `options[3]` | to scene end |
| `endCard` | `nextRule` | to scene end |
| `logoSting` | `duo: true` for Ripple & Rift (every episode since EP05); without it, the old Ripple Rules mark | 2.4 s |
| `diagram` (EP06) | `voiceNote` `teenBrain` `mice` `amnesia` `scarfNote` `missedCalls` `reportAge` `ageVote` `ageEnd` (`src/overlays/Age.tsx`); check them all in `Dev-Boards` | to scene end |
| `chapter` | `number`, `title`, `sub?` (full-screen card; mark the scene with `chapter`) | 3.2 s |
| `teaser` | `text`, `sub?` ("BUT THAT'S NOT THE WORST PART") | 2.6 s |
| `stamp` | `text`, `x?`, `y?`, `rot?`, `color?`: `mint`/`cream`/`alert` | 2 s |
| `compare` | `title?`, `left {label,value}`, `right {label,value}`, `winner?`, `place?` (`center` default, `top` keeps the middle of the frame clear when an actor is there) | 5 s |
| `countdown` | `label`, `from`, `to`, `unit?`, `decimals?`, `x?`, `y?`, `size?` (move/shrink the ring off the cast) | 4 s |
| `callout` | `text`, `actor?` / `prop?` (a prop id) or `x`/`y`, `side?`, `dx?`, `dy?`. Anything that moves must be followed with `actor` or `prop`; fixed `x`/`y` only for things that stay put. The label never leaves the top of the frame | 3 s |
| `list` | `title`, `items[]`, `step?` (builds up) | 8 s |
| `fact` | `text`, `label?` (full-width banner) | 4.5 s |
| `question` | `text` (one line to the viewer) | 3.5 s |

All take `at` and an optional `until`. Keep stamps, callouts and panels out of the bottom 200 px
(captions live there); a stamp at `y` ≥ 820 will cover the subtitles.

In captions, `*word*` in a line marks an emphasis word (shown bigger, in mint); the asterisks
are stripped before text-to-speech.

## Scene-level extras

| field | what it does |
|---|---|
| `hooks` | edit punctuation: `punch` (zoom, `zoom?` `dur?` `x?` `y?`), `shake` (`dur?` `amp?`), `flash` (`color?` `dur?`), `letterbox` (`until?`), `freeze` (`dur?` `label?` `sub?`), `speedlines` (`until?`), `glitch` (`dur?`), `focus` (rack focus: background goes soft, `until?` `amount?`), `burst` (particles at `x`,`y`: `kind?` `sparks` `debris` `confetti` `dust` `splash` `glass`, `count?` `scale?`), `lightning` (bolt + flash), `insert` (cutaway shot, see below) |
| `ambience` | sound bed: picked automatically (storm/rain/wind weather first, else by set: street/rooftop `city`, park `park`, kitchen/bedroom `room`, ocean `ocean`, sky `wind`, orbit `space`). 3D (`stage3d`) scenes take it from the room: street/terrace `city`, bedroom/office `room`. Give a name under `public/amb` to override, `false` for silence. `ambienceOut: At` fades the bed out over 2 s from that word (the city going quiet). Storms also get thunder on every lightning strike |
| `physics` | `{ gravity?, wind?, gust? }`. gravity 0 (weightless) … 1 (Earth), a number or keys `[{ at, g, ease? }]` (e.g. gravity coming back). Default 0 when `setProps.zeroG` or weather `zeroG`, else 1. wind −1 … 1 (+ blows right), default from `weather`. Scarves, long clothes, floating limbs, ropes and crowds all follow it. `updraft: [{ at, v, ease? }]` (v 0 … 1) adds air rushing straight up (e.g. the atmosphere leaving) |
| `weather` | `{ kind, intensity?, wind? }`. kind: `clear` `rain` `storm` (rain + dim + auto lightning) `snow` `wind` (streaks + tumbling leaves) `fog` `dust` (glinting motes) `zeroG` (weightless debris rising). Drawn at three depths: behind, around and in front of the actors |
| `dof` | depth-of-field strength (default 1). The background softens automatically as the camera zooms in; `0` keeps everything sharp |
| `autoBeats` | default `true`: in any stretch over 6 s with nothing new on screen the camera creeps in slowly. `false` to disable |
| `grade` | `none` `warm` `cool` `alarm` `night` `dream` (overrides the set default) |
| `light` | `{ side, color?, strength? }` rim light on actors, or `false` |
| `fx` | `rain dust stars floaters rays bokeh leaves snow bubbles` (booleans; older, flat; prefer `weather`) |
| `chapter` | marks the first scene of a chapter (drives the progress bar) |
| `chrome: false` | hides the HUD and progress bar (stings, end card) |
| `montage` | cold open: `[{ scene, at?, seconds, label? }]` plays muted slices of other scenes (no HUD, captions or text overlays; their `diagram` overlays do play). A `title` overlay is opaque: start it after the last slice that should be seen |
| `enter` | `cut` (default), `ripple`, `fade`, `whip` |
| `minSeconds`, `hold` | minimum length / extra air after the last line |

## Set options for ambient life

Outdoor sets (and views through windows) have flocks of birds, an occasional plane with a contrail,
lit windows that switch on and off, rooftop steam and blurred foreground framing (bushes, grass,
plants at the bottom edge). Switch any off with `setProps`: `birds: false`, `plane: false`,
`steam: false`, `fg: false`. Floors, roads and roofs are perspective planes (see `world/depth.tsx`).
The bedroom and kitchen are full boxes: a perspective ceiling and side walls (`RoomShell`) share the
floor's vanishing point.

Background crowds (street and park): `setProps.crowd`: `walk` `stand` `float` (rising, tumbling)
`hold` (each person is drawn with their own lamp pole: about 40% hug it, the rest cling with both hands
and stream like a flag along the wind, never "walking" on a wall), default none; `crowdCount` (default 14). They are
faceless and sit at depth 0.82, so they never compete with the cast.

## Insert shots (cutaways)

A hook `{ type: "insert", at, until?, dur?, shot, ... }` cuts away from the wide shot for a close-up
(default 2.6 s), then cuts back. Overlays are hidden while it is on; a soft whoosh plays on the cut.
Use one wherever a story scene sits on one framing for a long time.

| shot | fields | what you see |
|---|---|---|
| `phone` | `screen`: `map` `news` `message` `call`; `title?` `text?` (message lines split on `\|`) | Pip's hand holding a phone |
| `clock` | `zeroG?` | alarm clock shaking and ringing (drifts if zeroG) |
| `grab` | | Theo's hand catching Pip's wrist from above |
| `object` | `prop`, `zeroG?` | any prop big in frame (coffeeBlob, toast, mug, flame...) |
| `topdown` | `title?` | the street from above: a human chain anchored to a lamp post |
| `headline` | `title?` `text?` | newspaper front page |

`tone?` sets the blurred backdrop: `warm` `cool` `day` `night` `dusk`.

## Sets: coordinates

| Set | World size | Key coordinates | Options |
|---|---|---|---|
| `bedroom` | 1920×1080 | floor y 900 · mattress top y≈720, x 1194–1794 · pillow x≈1370 · nightstand top y 760, x 900–1080 · window x 220–760, y 190–640 · shelf y 420 | `tod`, `zeroG` (shelf items float); setKey `blanketLift` 0–1 |
| `street` | 3600×1080 | sidewalk y 800–906 (stand at y≈860) · kerb 906 · road y 922+ (car y≈968) · lamp posts: place `lampPost` props at y 850 | `tod` |
| `sky` | 1920×1080 | open sky; city below | `tod`; setKey `altitude` 0–1 (>0.5 = stars/space, curved horizon) |
| `rooftop` | 1920×1080 | roof floor y 880 · railing top y 756 · water tank x 1600 | `tod` |
| `kitchen` | 1920×1080 | counter top y 720 (items sit at y≈690) · floor y 980 · fridge x 1440 · window x 1300–1760, y 170–520 · hanging lamp x 1062 · wall clock x 1196 · side walls | `tod`, `zeroG` (counter items float), `fridge: false` (hide the set's fridge when the scene animates a `fridge` prop instead) |
| `park` | 3200×1080 | grass from y 800 (stand at y≈860) · path y≈900–950 · pond centre x 0.72·w, y 1000 | `tod`; setKey `uproot` 0–1 (trees lift) |
| `ocean` | 2400×1080 | horizon y 600 · wave rows y 680–890 · near water y 900 | `tod`; setKeys `lift` 0–1 (water rises into blobs; to bring it back, key it to 0 in under a second, never over the whole scene) and `fall` 0–1 (ocean rain: fast falling drops with streaks and splashes) |
| `orbit` | 1920×1080 | black space + stars | `earthX`, `earthY`, `earthR` (Earth scale, prop is 400 px wide at 1), `moon` (bool), `moonX`, `moonY` |
| `void` | 1920×1080 | abstract backdrop for graphics (the only set in brand colours) | `rings` (bool), `grid` (bool), `tone`: `midnight`/`indigo`/`alert` |

`tod`: `dawn` `day` `dusk` `night`.

## Props

`mug coffeeBlob book pillow alarm car ball plant bird phone lampPost bench bike water cat plane tree dog fish flame toast cereal bus umbrella balloon chair table cloud moon earth satellite boat leaf rope kettle fridge rock wave door roofDoor tapeRoll tapeStrip towel coffeePot toaster facade`
(lampPost/bench/bike/tree/chair/table/fridge/roofDoor are drawn from their base; `facade` from its bottom-LEFT corner; the rest from their centre).
`facade` is the side of an apartment building close up: 900 px wide, 7 floors of 280 px (`FACADE_FLOOR`) with a
number plate by the left edge of each, roof parapet + water tank on top. Floor n is centred on `y - (n - 0.5) * 280`.
Use it whenever the script climbs, falls or floats past "the side of the building"; key the actor so his body (key y
~130 below the floor centre) passes each floor on the word that names it.
Props are drawn in real materials (`mat` in `world/palettes.ts`); `color` overrides the main colour of car, bus, book, boat, balloon, umbrella, tree, leaf, cloud, wave.
`drift: true` or `drift: "L2"` adds zero-g bob and spin from that moment; `spin` sets degrees/second.

Action props with a state value `v` (0 … 1, keyable on prop keys like x/y):
`door` (v = open), `roofDoor` (stair hut, v = open), `tapeRoll`, `tapeStrip` (v = how much is laid),
`towel` (v = stuffed flat), `coffeePot`, `toaster`. Grip a prop and move both together to show work being
done: e.g. the tape roll travels along the window while the strip's `v` grows behind it.

## Engine Upgrade Extensions (Phases 1–5, 100% Optional)

All existing EP01–EP03 fields remain valid. New episodes may opt into:

- **Cinematography & 3-Layer Depth (`camera` presets):** `CameraKey` accepts `preset?: "wide" | "medium" | "closeup" | "ots" | "pov"`, `target?: string` (actor id), `drift?: { zoom?, x?, y? }`, `foreground?: "doorframe" | "deskEdge" | "shoulder" | { kind, side?, opacity?, color? } | null`, `blurBg?: boolean` (static `2px` max on tight `closeup`, never animated). `closeup`/`ots` apply a soft dark atmospheric tint (`rgba(6, 12, 28, 0.28)`) over the background + directional rim lighting on characters. `zIndex` on actors/props enforces deterministic z-order; `blockingCheck` emits dev warnings on overlaps/stacking. Never repeat identical consecutive `preset` values.
- **Character Acting & Visual State:**
  - `ActorKey.handPose?: { F?: "open" | "point" | "grip" | "fist"; B?: ... }` renders forearm-aligned articulated SVG hands; attach props via `PropSpec.handProp: { actor, hand?, dx?, dy?, alignAngle? }`.
  - 7 storytelling expressions available in `EXPRESSIONS`: `tired`, `sideEye`, `smirk`, `deadpan`, `worried`, `panicked`, `determined`.
  - `ActorKey.visualState?: { exhaustion?, frost?, ageLevel? }` (0..1, smoothly interpolated) visibly accumulates stakes across scenes.
  - `ActorKey.speak?: boolean` (or matching `DialogueLine.speaker === actor.id`) drives dialogue-synced mouth and head-nod micro-life.
- **Multi-Speaker Audio, `-14 dB` Ducking & Beat Foley:**
  - `SceneSpec.lines` accepts `(string | { text: string; speaker?: "narrator" | "pip" | "npc_a" | "npc_b" })[]`, routed via `VoiceConfig.speakers`. `scripts/voice.mjs` pre-sanitizes text (`scripts/tts-sanitize.mjs`) and post-checks WAV takes for clipping or abnormal silence.
  - `EpisodeSpec.strictDucking: true` (or `MusicSpec.duckDb: -14`, `SceneSpec.duckAmbience: true`) ducks both music and ambience beds by **-14 dB** whenever any dialogue clip is active.
  - **Keep the music audible (lessons 140, 146).** Under narration, the music should sit about 8 dB under the
    voice. The cues are at -15/-16 LUFS and the VO at about -18. EP05 uses `volume: 0.5, duckDb: -6`. Lines
    are 0.8 s apart and pauses under 1 s stay ducked, so the ducked level is what the viewer hears nearly all the
    time. At 0.38 / -10 dB a render measured it ~17 dB under, and the user still couldn't hear it. `volume:
    0.28` with `duckDb: -14` (EP04) is ~21 dB under. Check it with a 30 s audio-only render (`--codec=wav
    --frames=a-b`), not by arithmetic.
  - `SceneSpec.foley?: { at, kind: "whoosh" | "pop" | "knock" | "alarm" | "thud" | "reveal", volume? }[]` and optional `sfx?: FoleyKind | boolean` on overlays trigger beat-level foley.
- **Diegetic UI & Safe Zones:**
  - `SceneSpec.stakesHud?: { mode: "hourTemp" | "survivalTimer" | "age" | "dayCount" | "letterTicker", label, value?, count?, secondaryLabel?, secondaryCount?, unit?, max?, letters?, corner?, tone? }`.
  - New tactile `OverlaySpec` variants: `speechBubble`, `factCard`, `document` (all clamped inside `SAFE_ZONE` — 64 px sides, 56 px top, 210 px above captions — and auto-avoiding actor heads).

## Shorts cut from an episode (`src/shorts`, composition `ShortCut`)

A Short is a data file, not a new episode. `src/shorts/<id>.ts` exports a `ShortSpec`, registered in `src/shorts/index.ts`
and in Root.tsx as `Short-<Name>` (1080x1920, `component={ShortCut}`, `calculateMetadata={calculateShortMetadata}`).
The types are in `src/shorts/types.ts` and the timeline maths in `src/shorts/plan.ts` (pure: shot starts, footage
offsets, voice placement, sound effects).
- **Pictures:** each shot is a window into one of the source episode's scenes, played in `preview` mode (silent: no
  audio, captions, HUD or text overlays, diagrams still play) and seen through a 9:16 crop. `frame` keys
  `{ t, cx, cy, z }` pan and zoom it. At `z: 1` the full source height fills the Short, a 607 px wide window of the
  1920 px frame; `z` can't go below 1. The scenes are SVG, so the crop is redrawn sharp, not upscaled. Footage past
  the scene's end freezes on its last frame (the end card's push-in).
- **Footage start:** `at` (a scene anchor), or `sync: { word, at }` (a word of the shot's first voice line lands on a
  moment of the scene, e.g. "through" on the football's "gone"), or by default the first voice line's own start
  minus `lead`. Then lines from the same scene keep their native timing (and the episode's dramatic pauses).
- **Voice:** the episode's own takes, by manifest key (`"tear:1"`), optionally trimmed to start at a word (`from`).
  No new voicing is needed, and the voice and the picture were already made for each other.
- **Sound effects:** the source scene's own `sfx` that fall inside each window replay automatically; add more per shot.
- **Music:** beds on the Short's timeline (`"<shot>:v<i>:<word>"` anchors), ducked under the voice (`duck`, default
  -6 dB).
- **Captions:** built from the takes' word timings, 1–3 words at a time, upper case, the spoken word highlighted
  (mint, or gold with `tone: "rift"`). `captionY` per shot, or a list that switches at a camera cut, keeps them off
  faces and bodies (lesson 151).
- **Text:** `title` (the first-frame hook, two lines, gone before it covers anyone), `stamp` (a slammed card, e.g.
  1 IN 100), `tag` (a small pill under the title), `glitch` bursts, and `endCard` (hold, then a dimmed push-in with
  two lines and a CTA pill with an arrow down to YouTube's related-video link).
- **Strip on top:** `band: 400` on the spec gives the title and the `count` their own strip of brand ink, with the picture below it. Use it
  for every new Short (lesson 183): no words on faces, and the window is 767 px wide instead of 607. Captions then go at `captionY: 1460`.
- **Counter:** `count: [{ at, text }]` per shot is a label that changes on words ("AGE 22"). It is hidden while the title is up.
- **Boards:** `board: { rect, scene?, at? }` with `paneTop` cuts an explanation board out of a scene and shows it 960 px wide above the picture.
- **End card:** `tone: "ripple"` is cream and mint for Pip's Shorts; the default is the Rift's gold.
- **Finish:** `node scripts/finish.mjs Short-<Name> --gain=<-14 minus measured>`, then `cut-sheet.mjs` on the result.
- **Vertical safe area:** keep text between y 190 and ~1450 and away from the right ~140 px (YouTube's buttons).
- **Check:** `node scripts/short-plan.mjs <id>` prints every shot's start frame, footage offset, voice lines and
  sound effects (pick still frames from it). Stills: bundle once
  (`npx remotion bundle --out-dir=<dir>`), then `npx remotion still <dir> Short-<Name> x.png --frame=N` per frame.
  A `--scale=0.3 --muted` render (under 2 min for 40 s) shows the whole cut.

## Compositions to register (src/Root.tsx)

```tsx
<Composition id="EP02-NoSleep" component={Episode} durationInFrames={300} fps={30} width={1920} height={1080}
  defaultProps={{ episodeId: "no-sleep", captions: true, timing: null }}
  calculateMetadata={calculateEpisodeMetadata} />
```

Duration, timing and per-scene start frames are computed by `calculateEpisodeMetadata` from the VO manifest.
