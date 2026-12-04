# Episode format (EpisodeSpec)

Full types: `remotion/src/engine/types.ts`. Template: `remotion/src/episodes/gravity-off.ts`.

```ts
export const myEpisode: EpisodeSpec = {
  id: "no-sleep",                       // folder name for VO, composition defaultOutName
  title: "What If Nobody Needed Sleep?",
  voice: { provider: "sapi", voice: "Microsoft David Desktop", rate: 0 },
  music: { src: "music/pad.wav", volume: 0.12 },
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
| `"end"`, `"end-1"` | scene end |
| `"start+1"` | same as `1` |

Always prefer line anchors: scene length comes from the real VO, so seconds drift when a line changes.

## SceneSpec

| Field | Notes |
|---|---|
| `id` | unique in the episode; also used in VO filenames |
| `set` | `bedroom` `street` `sky` `rooftop` `void` |
| `setProps` | static options (see sets below) |
| `setKeys` | animated numeric set options: `[{ at: 0, altitude: 0 }, { at: "end", altitude: 1, ease: "in" }]` |
| `hud` | `{ primary, tag?, secondary?, count? }`. `secondary` may contain `{n}`; `count` animates it (`from/to`, or `keys: [{at, v, ease}]` for multi-stage) |
| `lines` | narration, one sentence each |
| `camera` | keys `{ at, x, y, zoom?, roll?, ease? }`; x/y = world point at frame centre |
| `follow` | `[{ actor, at, until?, dx?, dy? }]` camera tracks an actor |
| `actors` | see below |
| `props` | `{ kind, keys, drift?, spin?, layer?, seed? }` |
| `overlays` | see below |
| `ripples` | world ripple bursts `{ at, x, y, scale?, flat? }` |
| `fx` | `{ rain?, dust? }` |
| `sfx` | `[{ at, src: "sfx/ripple.wav", volume? }]` |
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
(`pose expr motion facing scarf`) switch at their key; poses blend over 0.35 s.
For a value to hold and then move, repeat it: `{ at: "L1", x: 960 }, { at: "L2", x: 1300 }`.

Grounded actors: `y` = feet. At scale 1 the head top is ~300 px above `y`.

## Overlays

| type | fields | default life |
|---|---|---|
| `title` | `kicker`, `line`, `highlight` (word shown in mint) | 4 s |
| `nameTag` | `actor`, `name`, `role?`, `dx?`, `dy?` (follows the actor) | 3 s |
| `stat` | `label`, `from`, `to`, `unit?`, `verdict?`, `sub?`, `max?` | 4.5 s |
| `bigWord` | `text`, `sub?`, `y?` | 2.6 s |
| `ruleCard` | `rule`, `oldValue`, `newValue`, `number?` (strike + stamp + ripples) | 3.6 s |
| `diagram` | `name: "earthSpin"`, `tangentAt?`, `departAt?` | to scene end |
| `report` | `fact`, `source?`, `question`, `options[3]` | to scene end |
| `endCard` | `nextRule` | to scene end |
| `logoSting` | — (2.4 s) | 2.4 s |

All take `at` and an optional `until`.

## Sets: coordinates

| Set | World size | Key coordinates | Options |
|---|---|---|---|
| `bedroom` | 1920×1080 | floor y 900 · mattress top y≈720, x 1194–1794 · pillow x≈1370 · nightstand top y 760, x 900–1080 · window x 220–760, y 190–640 · shelf y 420 | `tod`, `zeroG` (shelf items float); setKey `blanketLift` 0–1 |
| `street` | 3600×1080 | sidewalk y 800–906 (stand at y≈860) · kerb 906 · road y 922+ (car y≈968) · lamp posts: place `lampPost` props at y 850 | `tod` |
| `sky` | 1920×1080 | open sky; city below | `tod`; setKey `altitude` 0–1 (>0.5 = stars/space, curved horizon) |
| `rooftop` | 1920×1080 | roof floor y 880 · railing top y 756 · water tank x 1600 | `tod` |
| `void` | 1920×1080 | abstract backdrop for graphics | `rings` (bool), `tone`: `midnight`/`indigo` |

`tod`: `dawn` `day` `dusk` `night`.

## Props

`mug coffeeBlob water book pillow alarm car ball plant bird phone lampPost bench bike cat`
(lampPost/bench/bike are drawn from their base; the rest from their centre).
`drift: true` or `drift: "L2"` adds zero-g bob and spin from that moment; `spin` sets degrees/second.

## Compositions to register (src/Root.tsx)

```tsx
<Composition id="EP02-NoSleep" component={Episode} durationInFrames={300} fps={30} width={1920} height={1080}
  defaultProps={{ episodeId: "no-sleep", captions: true, timing: null }}
  calculateMetadata={calculateEpisodeMetadata} />
```

Duration, timing and per-scene start frames are computed by `calculateEpisodeMetadata` from the VO manifest.
