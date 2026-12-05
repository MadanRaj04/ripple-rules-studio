# EP03 "What If Nobody Ever Needed Sleep?": story v3.1 (APPROVED 2026-12-05)

**Status:** third draft plus the v3 review fixes (v3.1), written with `references/story-loop.md` v2.1. Approved by the
review on 2026-12-05 after two polishes (no repeated "cars pull over"; Theo's driver cap planted in
the `[V]` notes). Built as `remotion/src/episodes/no-sleep.ts` (composition `EP03-NoSleep`): narration
voiced (457.4 s of narration, runtime 10:06.0 with holds); fully staged (cold open to end card), checked in stills; next a full render.

- **Script:** `script.md`. It is tagged with the loop steps and with on-screen notes (`[V]`). The clean
  voice-over text is every line without its tags and notes.
- **Title:** "What If Nobody Ever Needed Sleep?" (34 characters).
- **Thumbnail idea:** "NEVER SLEEP AGAIN?", with Pip wide-eyed in front of a lit-up night city.
- **Length:** ~1,560 words, 135 voiced lines, about **10:10** at EP02's pace (EP02: 1,544 words ran 10:08 with
  pauses and visual holds). The real runtime comes from the voice-over (`scripts/runtime.mjs`). There is room
  to trim to ~9:00 if a scene drags (the Day 2 city beats are the easiest cut).
- **Story clock (HUD):**
  - `HOURS AWAKE 20` in the cold open;
  - then `DAY 1 / 7` … `DAY 7 · 11:30 PM`;
  - `HOURS ASLEEP 14` at the end.
- **Cast:** Pip (you), Theo (best friend, night-bus driver), the manager, the cat, robins, crowds.

## History

### v1 → v2: the user's answers (2026-12-05)

The audience became teens and adults (the exam became a job interview), the runtime went up to at least 7
minutes, and the ending was chosen for retention.

### v2 → v3: the review of v2 (2026-12-05)

| Problem in v2 | Fix in v3 |
|---|---|
| 14 spoken "Big Questions" made the formula audible | 2 spoken questions in the story (science, dilemma). The rest are implied, noted as `[BIG QUESTION (implied)]` |
| `[STAKES]` on perks and observations (free hours, coffee, stars, dreams) | Stakes only where "you" can lose something against a clock: the interview, Theo's birthday, the grid, the free hour, the brain, midnight. The rest became untagged beats |
| Guessable head fakes (dreams, "free time or more work?", "what could go wrong?", "nothing works") | Each head fake passes the guess test: the guitar list → the 16-hour contract; panic → stars; "four minutes" → explosion; "nothing works" → the dam breaks; door slammed → "I was coming to find you" |
| Listicle jumps ("Meanwhile…") | A domino chain; see the loop map's "because" column |
| Loop 0 spoiled the fight and the race to bed | Loop 0 teases the mystery only: "what those hours were really *for*" and "a single clock will force the hardest choice of your life" |
| Rushed drama, a magic phone alert, blackout continuity, Pip choosing home | Six scenes with room; the fight has 9 lines; sleep returns through the rule's own logic (same start second → same limit second, measured by scientists); rolling blackouts with a stated scope; Pip chooses Theo |

### v3 → v3.1: the review of v3 (2026-12-05)

The review found the domino chain sound, with three timing and logic snags:

| Snag in v3 | Fix in v3.1 |
|---|---|
| Pip was already on a tram when the 9 p.m. blackout closed the office, then still arrived only 4 minutes late | The office shuts at 8:45 before the cut; the tram leaves at 8:50; the lights die two stops away; Pip lingers under the stars and walks; Theo was told 9:20, so 9:24 is four minutes late |
| "That coffee queue makes sense now" contradicted the Day 2 joke (nobody feels tired, so caffeine can't be why they queue) | "Normally, caffeine keeps you awake by blocking it." The coffee joke stands on its own |
| Theo, on foot with his coat on, "coming to find you" 3 km away with two minutes left | Theo is still at the wheel, engine running: "I was driving straight to your office. Soon as the last passenger got off." He kills the engine at 11:59. A seen beat of cars pulling over, hazard lights blinking, comes before midnight |

### Render review (2026-12-06)

The user watched the full render and listed about 25 staging faults (bed, clock, mower, the void past
the roads, office, crowd collisions, bus and tram layering, terrace facades, the globe). All were fixed
and checked in stills; see `references/lessons-learned.md` 62–73. The episode needs a re-render.

## Loop map

Times are estimates; the voice-over will set the real ones. Big Questions in quotes are spoken; the rest are
implied.

| Loop | ~Time | Scene | Stakes | Big Question | Head Fake (A → B) | Re-Hook, "because" |
|---|---|---|---|---|---|---|
| **0 (episode)** | 0:00 → 9:15 | whole | Eight extra hours, for everyone | What were those hours really *for*? What choice is coming? | A: free time is a superpower → B: *the superpower was sleep* | (next episode) |
| 1 | 0:00 | Cold open | 3 a.m., dream-job interview in 6 h, wide awake | Why can't you sleep, and why do you feel so good? | A: it's just you → B: the whole city is up; neighbour mowing | Because everyone stopped needing sleep *at the same second* |
| 2 | 0:55 | The rule and the job | Rent, a flat of your own: the interview | What's the catch? | A: the free hours are yours (the guitar list) → B: a 16-hour contract; they belong to your boss | Because of the shift, you miss Theo's birthday; "It's fine. Next week." |
| 3 | 2:20 | The city that never sleeps | A city that never switches off; the grid is running flat out | How long can the power hold? | A: keep everything on → B: rolling blackouts, one hour per district | Because your office goes dark at nine, you get your first free hour, with Theo |
| 4 | 4:00 | One free hour | One hour to win back your best friend | Will he forgive you? | A: the blackout means panic → B: quiet, stars (a beat); A: "four minutes" is nothing → B: he explodes; you shout back | Because you're lost after the fight, you can't remember the way home |
| 5 | 5:35 | The science | The whole city forgetting and angry | "Why are our brains *breaking*?" | A: no sleep needed, so the brain is fine → B: the rule removed the *tiredness*, not sleep's *job* (waste, filing, the alarm: that's why Theo exploded) | So adenosine keeps climbing, with no feeling to warn you |
| 6 | 6:50 | The stakes | Day 6: pilots, surgeons, drivers; the 11-day record | Is sleep gone forever? | A: nothing works, sleep is gone → B: sleep was dammed up, and every brain hits its limit at the same second | So sleep returns at midnight for everyone, all at once |
| 7 | 7:50 | The twist: the dilemma | People will drop where they stand; Theo is driving the last bus | "Your bed, or your best friend?" | A: you choose safety → B: you run to Theo; A: he'll slam the door → B: he was driving straight to you | So you'll fall asleep on a bench, together, after you both say sorry |
| 8 | 8:55 | The twist: midnight | Midnight on a bench | What happens when eight billion brains switch off? | A: chaos → B: stillness; you *dream* | Because you slept, you wake up 14 h later, and Loop 0 resolves |
| Report | 9:30 | Ripple Report | – | Vote: grid, memories or friendships | – | Next: what if you remembered *everything*? |

There are six scene loops (2–7) plus the cold open and the midnight payoff. Small beats inside the scenes
keep a surprise every 20–45 s: the six-hour interview, the coffee queue, Theo's bus, the dreaming cat, the
robins, the stars.

## Plants and payoffs

| Planted | Paid off |
|---|---|
| "All at the same *second*" (cold open) | Every brain hits its limit at the same second (Day 7) |
| "What those hours were really *for*" (Loop 0) | "the hours your brain spent keeping you… *you*" |
| "A single clock will force the hardest choice" | The dilemma: your bed or your best friend |
| Theo always drives the last bus, so nobody gets left behind (Day 2) | He's driving the last bus at midnight, straight to your office |
| Theo's birthday, "It's fine. Next week." | The fight: years of cancelling |
| The cat dreaming; you can't remember your last dream | You *dream* on the bench |
| The stars gone (Day 2) | The stars back in the blackout (Day 3) |
| Your angry week (the fight) | The science: the alarm reacts ~60% more strongly |

## Continuity ledger

| When | World state |
|---|---|
| Day 0, midnight | The rule starts for all 8 billion people at the same second |
| Day 1 | Interview 9 a.m. to 3 p.m.; first shift 4 p.m. to 8 a.m. Theo's birthday dinner at 8 p.m. is missed |
| Day 2 | The city runs 24 h; lights never off; the grid runs flat out; no stars; robins sing at night |
| Day 3 | Rolling blackouts begin: each district dark for **one hour a night**, in turn. Outside that hour, power, trams, traffic lights and phones work. Pip's district is dark 9–10 p.m.; the office shuts at 8:45; Pip boards the tram at 8:50 (20 min ride, promised Theo 9:20); the power cuts at 9:00 two stops short; Pip watches the stars, walks, and arrives at 9:24. Pip is lost after the fight |
| Days 4–5 | Forgetting and anger spread; the science |
| Day 6 | Pilots grounded, surgeons stop; drivers confused at working traffic lights |
| Day 7, noon | Scientists on the news (TV and phones work): the countdown to midnight |
| Day 7, evening | Every bus runs people home; Theo drives the last one; 11:30 p.m. the dilemma (3 km each way); Pip runs ~28 min; 11:58 the bus reaches its last stop, Theo still at the wheel; 11:59 he kills the engine; cars pull over with hazard lights |
| Day 7, midnight | Everyone falls asleep at once; buses parked, cars pulled over |
| Day 8, ~2 p.m. | Everyone wakes up together, 14 h later |

## Two alternative opening hooks

1. **Rule first:** "Tonight at midnight, sleep is cancelled. For everyone. Forever." Then: "And in nine hours,
   you have the interview you've waited two years for."
2. **Feeling first:** "It's three a.m. You haven't slept in twenty hours. And you have never felt *better* in
   your life."

## Honesty notes (Ripple Report and science lines)

- **"A third of your life, about twenty-six years":** adults sleep ~7–9 h a day. Over a ~79-year life that is
  ~26 years. Keep "about".
- **Brain waste clearing:** Xie et al., *Science* 2013, "Sleep drives metabolite clearance from the adult
  brain". In sleeping mice the space between brain cells grew ~60% and waste cleared faster.
- **Memory filing:** sleep consolidates the day's memories into long-term memory. This is well established.
- **The brain's alarm:** Yoo et al., *Current Biology* 2007. After one night without sleep, the amygdala (the
  brain's threat "alarm") reacted ~60% more strongly to negative images, with weaker control from the
  prefrontal cortex.
- **Adenosine:** it builds up in the brain during waking hours and is a major driver of "sleep pressure".
  Caffeine works by blocking adenosine receptors. Real science, simplified as "blocking it".
- **The 1964 student:** Randy Gardner (17) stayed awake ~264 h (~11 days) for a science fair. Observers
  reported memory lapses, trouble speaking and perceptual problems or hallucinations. Afterwards he slept
  ~14 h 40 min.
- **Dolphins:** unihemispheric slow-wave sleep. One half of the brain sleeps while the other stays awake, and
  one eye is often open.
- **Cats:** typically 12–16 h a day ("up to sixteen"). Cats do have REM sleep, with twitching paws.
- **Robins at night:** in real cities, European robins sing at night near streetlights and busy roads.
  Fuller et al., *Biology Letters* 2007, found daytime noise was an even stronger predictor than light. The
  story's all-night lights and traffic would drive both.
- **Electricity and rolling blackouts:** demand is usually lowest overnight, so grids are planned around a
  night dip. Rolling blackouts (load shedding by area, in turn) are a real grid tool.
- **The what-if part:** these are fiction built on the rule:
  - the rule removes the *feeling* of tiredness, but the brain still needs what sleep does;
  - adenosine "damming up" until every brain hits the same limit;
  - the 6-hour interview and 16-hour shifts;
  - everyone sleeping and waking at once.
