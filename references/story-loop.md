---
name: story-loop
description: Write or rewrite Ripple Rules what-if scripts for high retention with the 4-step Dopamine Loop (Stakes, Big Question, Head Fake, Re-Hook), cascaded through the channel's 9-beat episode structure. Use when drafting, auditing or punching up an episode script, a Short, a cold open or a hook.
status: DRAFT v0.2. The user's original skill, adapted to Ripple Rules; waiting for the user's review (first test, the EP03 story in stories/ep03-no-sleep/)
---

# Story Loop (Ripple Rules edition)

## Core principle

Dopamine peaks when an outcome is **uncertain**, not when the reward arrives. A script keeps the viewer
uncertain with cascading loops: the moment one question resolves, the next is already open. Like a casino
dealing the next hand, never let the story feel "over" or predictable before the next loop has opened.

## The 4-step loop

1. **Stakes (earn attention).**
   - A character to root for. In Ripple Rules this is **you** (second person), embodied by Pip.
   - Something tangible at risk that feels personal.
   - Urgency: the **HUD clock** is our built-in ticking clock (`HOURS AWAKE`, `DAY n / 7`, `MINUTE n / 1,440`).
   - No throat-clearing ("hey guys", "in this video", lore dumps). Drop into the stakes in the first 1–3 s.
2. **Big Question (spark curiosity).** Give just enough for one specific, unspoken question to form ("Will
   you make it home?"). Leave a real information gap; don't over-explain.
3. **Head Fake (contrast).** Use steps 1–2 to make the viewer expect **Outcome A**, then reveal **Outcome B**.
   - The twist must be sharp *and* follow logically from the rule.
   - Never random clickbait.
4. **Re-Hook (cascade).** The consequence of Outcome B opens new stakes or a sharper question at once, with no
   dead air. Good stories run one loop; addictive stories chain them.

## How loops sit in a Ripple Rules episode

Use three levels of loops:

- **Episode loop (Loop 0).**
  - **Opens** in the cold open: the episode's big question plus 2–3 teaser promises (EP02: "one hand will
    decide whether you are still here").
  - **Closes** only in the twist, with a final head fake that re-frames the premise (EP03 draft: "the
    superpower was sleep").
- **Chapter loops.** Each beat of the 9-beat structure (`writing-guide.md`) holds 1–3 loops. Its last
  re-hook carries the viewer across the chapter card.
- **Micro loops.** A new head fake every **20–45 s** in long form, so no section is flat exposition. In the
  science chapter, the head fake *is* the mechanism ("the rule took away the tiredness, not the job sleep
  does").

Where each beat gets its loop:

| 9-beat structure | Loop role |
|---|---|
| Cold open | Loop 1 complete + Loop 0 opened (teasers) + title |
| The rule | Stakes = what the rule gives or takes; head fake = the first thing that goes wrong |
| Funny ripples | 2–3 fast loops; head fakes are visual gags |
| Big ripples | 2 loops scaling up to society; each re-hook raises the scale |
| The science | One loop; the head fake is the mechanism (the surprising *why*) |
| The stakes | One loop; the clock escalates; it ends on the episode's crisis |
| The twist | 2–3 loops; the human moment, usually with a second character; Loop 0 resolves here |
| Ripple Report | Re-hook to the comments (a 3-option vote) |
| End card | Re-hook to the next episode (tease the next rule) |

**Short (30–60 s):** 2–3 tight loops. Loop 1 hooks in 3–5 s, and the first head fake lands by 10–15 s. Pay
off the main question only in the final seconds, or loop back to the opening line.

## Ripple Rules rules on top of the method

- **Head fakes obey the rule and the science.**
  - The strongest twist is a consequence nobody expected that follows from the rule. Pattern: "the rule
    removed X, not Y".
  - Every science claim must be true and checkable. Fiction is marked as the what-if (`writing-guide.md`,
    Ripple Report honesty).
- **Every head fake is seen.** Write a `[V]` note for it: what is on screen, and the word it lands on. In
  the episode file the action is keyed to that word anchor (e.g. `"L2:frozen"`).
- **Plant and pay off.** Plant 2–4 details early (an object, a person, a fear) and pay them off in the
  twist. EP03 draft: the exam, the lost dream, Theo, the bench.
- **Ear-first lines.** Second person, present tense. One sentence per line, 6–16 words. Two- to five-word
  punch lines are allowed at head fakes ("Every light in the city is *on*."). Numbers are spelled out.
  Emphasis is marked `*word*`.
- **Contrast connectors:** "Then…", "Except…", "That's when…", "Which means…", "Instead…".
- **Banned:** generic hype ("you won't believe…"), filler transitions, recap summaries, "in this video".
- **Hide exposition inside stakes and pivots.** Never pause a loop to explain backstory.

## Modes

### A. Audit and rewrite (an existing script or episode file)

1. **Loop diagnostic:** where Stakes are missing (character, risk or urgency), where the Big Question is
   vague, where it turns predictable (no Head Fake), and where viewers likely drop (no Re-Hook). After voicing,
   cross-check with `node scripts/retention.mjs <id>` (dead stretches on screen).
2. **Loop map:** a table with these columns:
   - Loop
   - approximate time
   - chapter
   - Stakes
   - Big Question
   - Head Fake (A → B)
   - Re-Hook
3. **Rewritten script:** tagged (`[STAKES]`, `[BIG QUESTION]`, `[HEAD FAKE]`, `[RE-HOOK]`, `[V]`), plus the
   clean voice-over text (the lines without tags).
4. **Two alternative opening hooks.**

### B. Write from scratch (a topic or rule)

The default is a **full episode** (6–8 min, ~900–1,100 words; EP02's pace is ~2.5 words per second of
runtime, with pauses). Write a Short only if asked.

Deliver, as files in `stories/<ep-id>/`:
- `README.md`: the loop map, plants and payoffs, the HUD clock, two alternative hooks, honesty notes
  (sources) and questions for the user;
- `script.md`: the tagged script.

Once the user approves it, the lines go into `remotion/src/episodes/<id>.ts`.

## Checks before handing a script over

- [ ] Stakes (you, the risk, the clock) within the first 3 s; the rule visibly broken within 5 s.
- [ ] Loop 0 opened in the cold open and closed only in the twist.
- [ ] A head fake every 20–45 s. No loop resolves without the next one opening.
- [ ] Every head fake has a `[V]` note and follows from the rule.
- [ ] Every science line has a source in the honesty notes.
- [ ] Lines are 6–16 words (punch lines excepted), second person, numbers spelled out.
- [ ] The Ripple Report has a true fact and a 3-option vote; the end card teases the next rule.

## Changes from the user's original skill (for review)

1. The default output is a full Ripple Rules episode, not a 45–60 s Short. The Short is still supported.
2. Three levels of loops (episode, chapter, micro) mapped onto the 9-beat structure.
3. "You" plus Pip is the protagonist; the HUD clock supplies urgency.
4. Head fakes must be scientifically honest and *visible* (the `[V]` note and the anchor word).
5. Plants and payoffs added as a step.
6. Two- to five-word punch lines allowed at head fakes, otherwise 6–16 words per line.
7. Output goes into files (`stories/<ep-id>/`) per the house rule, with a review checklist.
