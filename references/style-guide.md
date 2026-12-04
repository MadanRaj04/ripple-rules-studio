# Ripple Rules — style guide

All values live in `remotion/src/brand/tokens.ts`. Change them there, never inline.

## Palette

| Token | Hex | Use |
|---|---|---|
| `midnight` | `#1B1A3A` | Base background, faces, text on light cards |
| `coral` | `#FF5A4E` | **Pip only** (head). Never on sets, text or extras |
| `mint` | `#3DDBB0` | Ripples, scarf, highlights, active caption word, HUD accent |
| `cream` | `#FFF4E0` | Text, Pip's limbs, cards |
| `indigo900 → indigo100` | `#151433 → #D3D1F0` | The set ramp: far = lighter + blurred, near = darker |
| `creamGlow` | `#FFE7B8` | Lit windows, lamps |
| `extraHead / extraLimb` | lavender | Every non-Pip character |

Sky gradients by time of day (`SKY` in `world/sets.tsx`): night, dawn (indigo → warm cream horizon), day (lavender), dusk.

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

All caps for HUD, tags, labels and title words. Sentence case for captions and report text.
Text on scenes gets the dark shadow (`0 3px 0` + soft glow) instead of boxes.

## Layout (1920×1080)

- HUD: top-left at (64, 46).
- Captions: bottom band, 180 px side margins. Keep everything else out of the bottom ~200 px.
- Title card: lower-middle, over a floor ripple.
- Stat meter: top-centre. Big word: choose `y` so it doesn't sit on Pip.
- Thumbnails: 1280×720, words left (max 4, one in mint), Pip right, inside concentric rings.
- Banner: content inside 1235×338 centred safe area.

## Depth recipe (the "cinematic flat" look)

| Layer | Depth | Blur | Values |
|---|---|---|---|
| Sky | 0.1–0.15 | 0 | gradient |
| Far skyline | 0.3–0.4 | 3–5 | mid indigo, few lit windows |
| Mid buildings | 0.6–0.8 | 1–2 | darker indigo, lit windows |
| Actor plane | 1 | 0 | sharp |
| Foreground | 1.2+ | 6+ | darkest; use sparingly, never over Pip |

Finish layer on every frame: vignette + light static grain (`Finish` in `world/fx.tsx`).

## Motion

- Default ease: smooth in-out. Overlays enter with ease-out (fast in, gentle settle), 0.3–0.6 s.
- Camera: slow pushes (zoom 1 → 1.3 over a line), snap pans only for a comic beat, `follow` for travelling shots. A tiny handheld drift is always on.
- Poses blend over 0.35 s. Characters are never fully still: `idle` breathing or `float` drift.
- Pip's scarf tells you the physics: hangs (still), flutters (walk), trails (run), floats up (zero-g / falling).
- Transitions: `cut` by default; `ripple` when the rule or the "chapter" changes; `fade` for time/tone shifts; `whip` for energetic jumps.

## Sound

- `sfx/ripple.wav` plays on every rule change and big reveal. `pop.wav` for cards/stats, `whoosh.wav` for fast moves.
- Music bed `music/pad.wav` at 0.10–0.15 volume under the voice.
- VO is loudness-normalised to −16 LUFS by `scripts/voice.mjs`.

## Don't

- No coral outside Pip. No outlines on characters. No gradients on characters.
- No more than two overlays at once (HUD excluded).
- No text smaller than 24 px at 1080p.
- No stock footage, no third-party characters or logos.
