# EP05 upload copy: "What If Everything Could Pass Through Walls?"

Files: `remotion/out/EP05-BirthOfTheRift-4K.mp4` (upload this), `remotion/out/EP05-BirthOfTheRift-fixed.mp4` (1080p,
limited), `remotion/out/Thumb-PassThroughWalls.png` (thumbnail, Still `Thumb-PassThroughWalls`, component
`ThumbThrough`). Runtime 7:46. Loudness -16.3 LUFS, true peak -1.5 dBFS after the limiter.
After the first render, the channel reveal was redesigned (lesson 149), then Flint in the reveal and the end card was
changed to the new modular rig in hero poses (user's change, `FLINT_REVEAL_POSE` / `FLINT_END_POSE` in
`overlays/Rift.tsx`). Both scenes were re-rendered and spliced into the raw render. The SUBSCRIBE button was then recoloured so it reads
(lesson 150), and the end card was spliced in again. **Upload `EP05-BirthOfTheRift-4K-final.mp4`**
(`-fixed-final` is the 1080p). Superseded, can be deleted: `EP05-BirthOfTheRift-4K.mp4` (the reveal-only fix),
`*-v1.mp4`, `*-v2.mp4`. The raw render `EP05-BirthOfTheRift.mp4` still has the old reveal and end card.
Chapter times are from `node scripts/frames.mjs birth-of-the-rift cold_open@0 ch1@0 ch2@0 the_crack@0 the_split@0
the_fight@0 the_choice@0 report@0` (30 fps). Frames pulled from the final render at 0:47 and 2:43 confirm them.

## Title (pick one; under 60 characters)

1. **What If Everything Could Pass Through Walls?** (44; the channel's `What If …?` format, recommended)
2. What If Walls Only Mostly Worked? (33)
3. What If Nothing Stayed Where You Put It? (40)

It stays a stealth transition (README): the title and thumbnail read as a normal Ripple Rules episode, and the Rift
is the surprise. The thumbnail ("WRONG / HOUSE!", Pip's head and hands pushed through a living-room wall) shows the
gag; the title asks the question. Together they don't repeat each other. Alternative thumbnail words, if a second
version is wanted for A/B testing: "NOT / AGAIN".

## Description (copy-paste)

```
Today, walls only MOSTLY work. Your hand goes straight through your coffee mug, your best friend's keys drop through the floor, and his train leaves at ten.

Every time something hits something hard, one time in a hundred, it goes through. You have two hours to get Theo's keys back across a city where nobody dares lean on anything. Then the air above the road cracks open, and the rule turns out to be much bigger than anyone thought.

⏱ Chapters
0:00 Through the mug
0:47 One in a Hundred
1:36 Everyone Tiptoes
2:43 The Crack
3:44 The Split
4:31 The Fight
5:27 The Choice
6:34 Ripple Report

🔬 The real science (Ripple Report)
• Quantum tunnelling: a particle behaves like a wave, and when that wave meets a thin barrier, part of it bounces back and part leaks through (George Gamow, 1928).
• It is why the Sun shines. Its core isn't hot enough to push protons together the classical way; they fuse because they tunnel through the electric barrier between them (Atkinson & Houtermans, 1929).
• The flash memory in your phone writes data by pushing electrons through a thin insulating layer (Fowler–Nordheim tunnelling).
• For something as big as your hand, the odds of tunnelling through a wall are one in a number with about as many zeros as there are atoms in your hand. In practice: never.
• Some physicists think our universe may sit in a "false vacuum" that could, in principle, tunnel into a lower state. Current estimates put the odds far beyond the age of the universe (Andreassen, Frost & Schwartz, 2018). The crack in this story is where real physics stops and our what-if begins.

🗳 Where do we go next? Vote in the comments:
A: Flint enters the floating city where gravity died.
B: Flint storms the citadel where nobody ever sleeps.
C: Pip stays here and finds out what happens if your age runs backwards.

🌊⚔ From today this channel has two sides. Ripple & Rift: Pip bends the rules of our world, and Flint fights through the realms those broken rules built.
Change the rules. Survive the realms. Subscribe to follow both sides.

Animation, story, music and sound design are original to Ripple & Rift.

#WhatIf #QuantumPhysics #Animation
```

The vote and the last paragraph name Flint and the channel's new name. They are below the fold (YouTube shows the
first two lines), so the stealth survives for anyone who hasn't opened the description. For full stealth, move both
into the pinned comment instead.

## Pinned comment

```
Vote! Where do we go next?
A: Flint enters the floating city where gravity died
B: Flint storms the citadel where nobody ever sleeps
C: Pip stays here: what if your age ran backwards?
Reply with A, B or C. We'll build the winning world next.
```

## Tags (comma-separated, 441 characters; YouTube allows 500)

```
what if, what if everything could pass through walls, walk through walls, pass through walls, quantum tunnelling, quantum tunneling, quantum physics explained, quantum physics for beginners, how does the sun shine, wave particle duality, false vacuum, physics animation, science explained, what if animation, what if video, hypothetical scenario, animated story, stickman animation, ripple rules, ripple and rift, rift realms, what if series
```

## Upload settings

- Audience: not made for kids (teens and adults).
- Category: Education (or Entertainment).
- End screen: the EP04 video ("What If You Remembered Everything?") and Subscribe, over the last 15 seconds. The end
  card ("CHANGE THE RULES. / SURVIVE THE REALMS.") leaves the middle free for them.
- **Channel switch on upload day** (the video announces "Welcome to Ripple and Rift"): rename the channel to
  **Ripple & Rift** and paste the new channel description from `rift-realms/brand/ripple_and_rift_brand_kit.md` §4.
  The handle can stay `@RippleRules`. This is your call; the episode works either way, but the name in the video
  and on the channel should match.

## Short: "Walls only mostly work" (`Short-EP05-Walls`, 38 s, 1080x1920)

**Upload file:** `remotion/out/Short-EP05-Walls-final.mp4` (1080x1920, 42 MB; audio finished to -14.4 LUFS, peaks -1.5 dBFS).
Built from the episode's own scenes and voice takes (`remotion/src/shorts/ep05-walls.ts`): Pip falls through a wall
into a stranger's living room in the first second, then the newspaper gag, the rule (1 IN 100), the hand through the
mug, the air cracking, "Wait. That wasn't supposed to happen.", and two eyes opening in the tear. End card: "WHAT CAME
THROUGH?" with an arrow down to the related-video link. Flint and the channel reveal stay hidden for the episode.

**Post it after the episode is live** (the related-video link needs the episode), the same day or the next.

**Title** (pick one; Shorts titles are read in one glance):
- A. He leaned on a wall and fell into a stranger's house
- B. What if everything could pass through walls?
- C. One time in a hundred, things pass through walls

**Description:**

```
Today, walls only *mostly* work. One time in a hundred, anything that hits something hard goes straight through it.
Then the air itself cracks.

What came through? Watch the full episode (linked above the title).

#shorts #whatif #animation #science #quantumphysics
```

**Settings:**
- **Related video:** the full EP05 episode. This is the link the end card's arrow points at.
- Audience: not made for kids. Category: Education (or Entertainment).
- Pinned comment: "What do you think came through? The full episode answers it (link above the title)."
