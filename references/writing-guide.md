# Writing guide

## Voice

- **Second person, present tense.** "You wake up. Your blanket is on the ceiling."
- One sentence per line, 6–16 words. A line is one VO clip and one caption.
- **Multi-speaker dialogue:** Never make the narrator read quoted character speech — use `{ speaker: "pip" | "npc_a" | "npc_b", text: "..." }` for character lines and plain strings or `{ speaker: "narrator", text: "..." }` for narration.
- **Thriller pacing:** Sensory hook + mystery within the first 20 seconds; concrete personal threat or dilemma by minute 2; weave real cited science directly into plot decisions (`factCard` inside live scenes) instead of isolated lecture blocks.
- Concrete before abstract: show the coffee floating before explaining inertia.
- Calm, curious narrator. Let the visuals be funny; the voice stays dry.
- Numbers are spoken in words in `lines` ("one thousand six hundred and seventy") and written
  as digits in overlays ("1,670 KM/H"). TTS reads digits inconsistently.

## Audience and length (the user's rules)

- **Teens and adults, not kids.** Adult stakes (jobs, interviews, bosses, friends, the city), kept clean.
- **At least 7 minutes; 8–10 is the target.** About 1,200–1,550 words at EP02's pace (~2.5 words per second
  of runtime, with pauses). Shorts only when asked.

## Retention: story loops

Write every script with the story-loop method in `story-loop.md` (Stakes → Big Question → Head Fake →
Re-Hook, cascaded through the 9 beats). It is at v2 (long-form rules: 5–7 scene loops, at most 3–4 spoken questions, every loop caused by the last,
no spoilers in the cold open). The test case is EP03 in
`stories/ep03-no-sleep/`.

## Episode structure (9 beats)

| # | Beat | Length (full ep) | Purpose |
|---|---|---|---|
| 1 | **Cold open** | 15–25 s | Pip mid-situation, the rule visibly broken within 5 s; title card over the action |
| 2 | **Sting** | 2.5 s | logo ripple |
| 3 | **The rule** | 15–30 s | Rule Card strike + stamp; one stat that makes it concrete |
| 4 | **Funny ripples** | 60–120 s | everyday life breaking in small, visual ways (3–6 gags) |
| 5 | **Big ripples** | 60–120 s | society, nature, economy, infrastructure |
| 6 | **The science** | 30–60 s | one clear mechanism, one diagram |
| 7 | **The stakes** | 30–60 s | what happens if it keeps going (HUD counter escalates) |
| 8 | **The twist** | 30–60 s | a human moment nobody expected; usually a second character |
| 9 | **Ripple Report + end card** | 30–40 s | one true fact, a 3-option vote, tease the next rule |

The pilot (`gravity-off`) is a compressed 2-minute version of this structure.
For Shorts (vertical): beats 1, 3, one gag from 4, 6 or 7, and a one-line Report.

## The HUD is the story clock

Pick one clock per episode and keep it: `MINUTE n / 1,440` (24 h), `DAY n / 365`, `YEAR n`.
Jumps in the clock are how the story moves forward. Second line = the stat that is escalating
(`ALTITUDE {n} M`, `HOURS AWAKE {n}`).

## Ripple Report honesty

- The fact must be true and checkable. Put the source or the calculation in the episode file's header comment.
- Say what is real and what is the "what if". Hedge projections ("about", "would").
- The question has 3 options, all defensible, so the comments argue.

## Titles, thumbnails, description

- Title: `What If [Rule Changed]?`, under 60 characters.
- Thumbnail: 2–3 words that add curiosity (never the title again), one line in mint, one big Pip with an
  open-mouth peak expression, everyday objects showing the rule change, dark behind the words. Built for the
  phone feed; see `channel-brand-kit.md` §4.
- Pinned comment: "Which rule should we change next? Vote below."
- Add chapters in the description using the scene start times printed by `scripts/storyboard.mjs` (or quicker,
  `node scripts/frames.mjs <episode> ch1@0 ch2@0 … report@0`, frames at 30 fps).
- Save each episode's title options, description, tags and upload settings in `stories/<episode>/upload.md`
  (EP03's is the template). The description opens with the hook in two lines (all that shows above the fold),
  then a spoiler-free teaser, the chapters, the Ripple Report facts with sources, and the comment question.

## Idea bank (from the starter kit)

1. Gravity switched off for 24 hours ✅ (EP01 pilot)
2. Nobody ever needed sleep ✅ (EP03)
3. You remembered everything perfectly ✅ (EP04)
4. Your age ran backwards (EP06, staged 2026-12-17; `stories/ep06-age-in-reverse/`)
5. The Moon disappeared tonight
6. Everyone could hear your thoughts for one hour
7. Money disappeared for a week
8. The internet went dark for 30 days
9. You could pause time, but only for 5 seconds a day
10. Animals could suddenly talk
