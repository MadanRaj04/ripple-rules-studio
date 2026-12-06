# Ripple Rules Studio

Production kit for the **Ripple Rules** YouTube channel: what-if stories starring **Pip**,
built with [Remotion](https://remotion.dev) (React → MP4). Episodes are plain data files;
the engine handles the character rig, sets, camera, overlays, captions, voice timing and transitions.

This folder is laid out so it can become a Claude Code skill as-is (see `SKILL.md`).

## Quick start

```powershell
cd remotion
npm install
npm run sfx                      # synthesise sound effects + ambience beds (once)
npm run music                    # compose the original music beds (once)
npm run voice -- gravity-off     # generate voice-over + timing manifest
npm run dev                      # open Remotion Studio to preview / tweak
npm run storyboard -- EP01-GravityOff   # contact sheet of every scene -> out/storyboard
npm run render -- EP01-GravityOff out/EP01-GravityOff.mp4
```

Needs Node 22.18+ (scripts load the `.ts` episode files directly) and ffmpeg on PATH. The narrator is
a designed voice from `remotion/voices/`, cloned with accelerated VoxCPM2
(`voice: { provider: "voxcpm", ref: "voices/explainer", seed: 7, sentencePause: 0.5 }`; setup in HANDOFF.md).
Other providers: `voicestudio` (the local VoiceStudio app), `sapi` (Windows placeholder voice) or
`elevenlabs` with `ELEVENLABS_API_KEY`.

## Compositions

| Id | What |
|---|---|
| `EP01-GravityOff` | Pilot episode (~2:10) |
| `Thumb-GravityOff` | 1280×720 thumbnail |
| `Logo` | 800×800 channel avatar |
| `Banner` | 2560×1440 channel art (safe-area aware) |
| `IntroSting` | 2.5 s logo sting |
| `CharacterSheet` | Pip model sheet: all poses, expressions, cast |
| `EP02-GravityOff24h` | EP02 "What If Earth's Gravity Switched Off for 24 Hours?" (10:08, uploaded) |
| `Thumb-GravityOff24h` | EP02 thumbnail v1 (poor CTR, replaced) |
| `Thumb-GravityOff24h-v2` | EP02 thumbnail v2, phone-first (`ThumbPhone`) |
| `Thumb-NoSleep` | EP03 thumbnail ("+8 HOURS / FOREVER") |
| `EP03-NoSleep` | EP03 "What If Nobody Ever Needed Sleep?" (narration voiced; staging in progress) |
| `Pilot25D` | 24 s test of the 3D stage (Dev folder): fly-in, 3/4 orbit, close-up with DOF, crane |

## Making a new episode

1. Copy `remotion/src/episodes/gravity-off.ts` to `<new-id>.ts` and write the scenes.
2. Register it in `remotion/src/episodes/index.ts` and add a composition in `remotion/src/Root.tsx`.
3. `npm run voice -- <new-id>` → `npm run storyboard -- <CompositionId>` → fix → render.

Read `references/` first, starting with `lessons-learned.md` (every correction so far), `channel-brand-kit.md`
and `project-history.md`, then the style guide, character bible, episode format and writing guide.

## Folder map

```
SKILL.md              workflow for Claude (skill entry point)
references/           style guide, character bible, episode schema, writing guide, reference analysis
remotion/
  src/brand/          tokens.ts (colours, type, timing), fonts, Logo
  src/character/      rig.ts (poses, motion cycles, kinematics), expressions, looks, StickFigure
  src/world/          sets, props, fx
  src/overlays/       HUD, title, name tag, stat, rule card, big word, diagram, report, end card, captions
  src/engine/         types (episode schema), timing, Scene, Episode, transitions
  src/episodes/       episode data files + registry
  src/compositions/   thumbnails, brand stills, character sheet
  scripts/            voice.mjs, sfx.mjs, storyboard.mjs, sapi.ps1
  public/             generated VO, sfx, music
  out/                renders (ignored by git)
```
