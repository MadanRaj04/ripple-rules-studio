# Character bible

## Pip (host — "you")

Pip is a stickman with a round coral head, a thick cream line body and a mint scarf.
Pip *is the viewer*: the narration says "you" and Pip acts it out.

| Part | Spec | Code |
|---|---|---|
| Head | Coral circle r=46, soft lower-right shade (`coralShade`), highlight arc top-left (`coralLight`) | `StickFigure.tsx` |
| Face | Offset 9 px toward the facing direction (3/4 view). Dot eyes, eyebrows, simple mouth | `expressions.ts` |
| Body | Torso 15 px, limbs 13 px, round caps, round hands (no fingers), no clothes | `rig.ts` `PROPORTIONS` |
| Scarf | Mint band at the neck + tapered ribbon tail with notched end. Tail mode follows motion (`hang`, `flutter`, `trail`, `up`) | `StickFigure.tsx` |
| Ripple | Mint rings at the feet (grounded) or around the body (floating) on rule changes | actor `ripples` |
| Height | ~300 px at scale 1 (feet to head top) | — |

**Facing the camera:** pass `evenLimbs` to `StickFigure` so the back arm and leg are not drawn darker
(that shading only makes sense side-on).

**Upgrades over the original sketch:** eyebrows (emotion reads at thumbnail size), head shading,
fabric scarf with physics, back limbs in a darker cream for depth, procedural motion cycles.

## Cast (`looks.ts`)

| Look | Who | Notes |
|---|---|---|
| `pip` | Pip | only coral character |
| `theo` | best friend | natural skin, mint cap |
| `pipCap`, `theoBare` | EP03's last night | Pip wearing Theo's driver cap; Theo without it |
| `neighbor` | Mrs. Okafor | natural skin, hair bun |
| `kid` | child | small (0.72), hair tuft |
| `theoWork`, `theoWorkBare`, `theoGlasses` | Theo in his driver's uniform, without the cap, with reading glasses | EP06; age him with `age`, not with a new look |
| `theoCapLow` | Theo in uniform, cap pulled right down, no hair below it | EP06, Day 15 until Pip lifts the cap: grey sideburns would give the twist away |
| `theoBoy`, `paperBoy` | Theo at six (with `age: 6`), and the blank cut-out left when Pip forgets him | EP06 |
| `doctor`, `shopkeeper` | one-scene parts | EP06 |

Hair reads from every angle: front (symmetric dome + fringe), three-quarter, profile, and behind (skull cap +
back panel). Check `Dev-HairViews` after any change to `StickFigure` hair.
| `scientist` | expert / explainer | glasses |
| `crowd`, `crowdBeanie` | background people | natural skin, generated clothes |

**Skin and clothes.** Everyone except Pip has a natural skin tone from `SKIN` in `looks.ts`
(`light`, `fair`, `tan`, `brown`, `deep`) and wears clothes. Nobody is lavender or purple.
For crowds, give an actor `outfit: <number>`: that seed picks a generated outfit
(`crowdOutfit`), hair (`crowdHair`) and skin tone (`crowdSkin`), so the same seed always gives
the same person and a crowd looks varied.

Add a recurring character by adding a look with a `SKIN` tone and an outfit; give each one an accessory
(cap, bun, beanie, glasses, tuft, headphones) so they read in silhouette.

## Poses (`POSES` in `rig.ts`)

`stand relaxed wave shock think point reachUp reachDown reachForward celebrate sad shrug sit lie float starfish holdOn curl anchor hug chainLink grab`
and (EP03) `lookUp` (chin up at the sky), `watch` (checking a wristwatch), `shout` (leaning in, fists low), `armsOut`
(arms flung wide: "for YEARS"), `knock` (fist raised to a door; alternate with `reachForward` to hammer), and the
seated set `sitDrive` (hands on a wheel), `sitWatch`, `sitPoint`, `sitSleep` (chin on the chest). On the 3D stage
every `sit*` pose takes the seat's hip height and the seated legs; only `sit` and `sitSleep` rest the hands on the knees.

**Hands are plain round circles, on everybody, always. No fingers, no thumbs** (the user: "the fingers look scary", lesson 169). From EP06 a
hand is 11.5 units in radius (a child's is smaller). Pip is right-handed; Theo writes with his left.

For holding objects or people, see "Holding things (grips)" in `episode-format.md`.

Angles are in degrees: 0 = limb down, +90 = forward, 180 = up; negative = backward.
Arms raised straight up hide behind the big head, so raised poses spread arms forward/back (±100–150°).

### Pip and Theo at other ages (EP06)

`age` on a 3D actor changes the body, so the look stays the same person. Check `Dev-AgeSheet` and `Dev-AgeSheet-Seated` after any change.

| Age | Height (share of adult) | Notes |
|---|---|---|
| 6 / 7 / 8 | 0.65 / 0.69 / 0.73 | head nine tenths of an adult's, the adult scarf reaches almost to the floor |
| 11 / 13 / 15 | 0.81 / 0.89 / 0.96 | height starts to drop here, so a change is visible from thirteen down |
| 17 and up | about 1 | no visible difference from thirty |
| 34 to 52 | 1 | hair greys and lines appear step by step; all grey at fifty-two |

Source: CDC stature-for-age medians (boys), https://www.cdc.gov/growthcharts/data/zscore/statage.csv. Voices: `voices/pip-kid`
(eight and seven), `voices/theo-old` (fifties). Mrs. Okafor is `warm-elder`. Vance is never "he".

## Motion cycles (`motionLayer`)

`none idle walk run float flail swim wave tremble swing` — layered on top of the current pose.
Defaults: grounded actors `idle`, floating actors `float`.

## Expressions (`EXPRESSIONS`)

`neutral happy shocked scared think determined sad worried sleep smug awe calm hurt relief angry cross`
(`angry`: brows hard down, mouth open, shouting; `cross`: the same brows, mouth shut, between shouts).

Emotion comes from eyes + brows + mouth only. Big white eyes (`shocked`, `scared`, `awe`) are for
peaks — use them on thumbnails and at most once or twice per scene.
Blinks are automatic (every ~3.4 s, seeded per actor).

## Checking changes

Render the model sheet after any rig change:

```
npx remotion still CharacterSheet out/sheet.png --frame=20
```
