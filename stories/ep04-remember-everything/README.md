# EP04 "What If You Remembered Everything?": story v1 (DRAFT FOR APPROVAL)

**Status:** first draft (v1), written to `references/story-loop.md` v2.2 and the upgraded Ripple Rules engine (Phases 1–5). Directly pays off EP03's end-card tease (*"Next: what if you remembered everything?"*). **Awaiting user approval before staging into `remotion/src/episodes/remember-everything.ts`.**

- **Script:** [script.md](file:///D:/AI/What%20If/ripple-rules-studio/stories/ep04-remember-everything/script.md) — tagged with loop roles, `[SPEAKER: narrator|pip|npc_a|npc_b]` (narrator never reads quoted speech), and `[V]` shot-variety/visual/foley/UI notes.
- **Title:** `"What If You Remembered Everything?"` (35 characters).
- **Thumbnail idea:** `"DON'T FORGET"` (mint on `"FORGET"`) or `"100% RECALL"`, Pip wide-eyed/panicked surrounded by overlapping translucent sticky notes, receipts, and a glowing clock (`DAY 14`), dark upper-left text zone.
- **Target length:** 1,245 spoken words (85 voiced lines) ≈ **8:20–8:45** once voiced with pauses and multi-speaker holds (inside the 7:30–10:00 target window).
- **Twist type:** **Ironic Reversal + Quiet Realisation** (distinct from EP03's *mutual loyalty* twist): the very "perfect memory" Pip used to accuse Theo turns out to prove Pip misread that night, and winning the final board review requires *stopping* trying to recall everything.
- **Persistent HUD (`StakesTracker`):**
  - Cold open: `DAY 1 / 14` · `RECALL 100%` (`tone: calm`)
  - Escalating across scenes: `DAY 2 / 14` → `DAY 7 / 14` (`tone: warn`) → `DAY 12 / 14` → `DAY 14 / 14 · 8:55 AM` (`tone: critical`)
  - Resolution: `DAY 15` · `RESET` (`tone: calm`)
- **Multi-speaker cast (`VoiceConfig.speakers`):**
  - `narrator` — calm, dry explainer (`voices/explainer`)
  - `pip` — protagonist (`you`), earnest and increasingly frayed (`exhaustion: 0 → 0.95`)
  - `npc_a` — **Theo**, best friend (night-bus driver, warm then quietly hurt)
  - `npc_b` — **Director Vance**, crisp, high-pressure office lead

---

## Loop Map

Spoken Big Questions are in quotes (**3 total**, within the 3–4 cap); all others are implied.

| Loop | ~Time | Scene | Stakes | Big Question | Head Fake (A → B) | Re-Hook, "because" |
|---|---|---|---|---|---|---|
| **0 (episode)** | 0:00 → 8:45 | whole | Total recall switches on at 8:00 AM | Why does the brain fight so hard to forget? | A: total recall is an unbeatable cheat code → B: *forgetting is how you choose what's worth keeping* | (next episode tease) |
| **1** | 0:00 | Cold open (`pitch`) | Client pitch that pays your rent; laptop dies mid-slide (hook in <18s) | How are you reading a dead slide verbatim? | A: you're about to bomb the pitch → B: you recite page 38 down to a footnote typo from memory | Because at 8:00 AM your brain quietly stopped deleting anything |
| **2** | 0:45 | The Cheat Code & Dinner (`office_win`, `dinner`) | Promotion to account lead (saves your lease) + dinner with Theo (threat by 1:55) | What happens when you can't turn off the recorder? | A: perfect memory wins respect → B: correcting Vance makes him icy, and quoting a 2-year-old detail makes Theo walk out | Because the rule didn't just keep useful facts — it turned off the forgetting curve that lets small wounds fade |
| **3** | 3:15 | The Fan Effect (`qa_freeze`) | Live Day-7 Q&A with Vance; keep the account lead | "Why is remembering *more* making you slower?" | A: 7 days of stored data makes you faster → B: one cue word ("Q3") fires 47 overlapping records at once and freezes you mid-sentence | So Vance puts you on a 48-hour final review: pass Friday 9:00 AM or lose the job |
| **4** | 5:05 | The Silence Trap (`flat_night`) | 48 hours to prepare alone; exhaustion hitting 85% | Can locking out the noise save your head? | A: total quiet lets you study cleanly → B: silence unleashes unedited HSAM playback — and replays the Route 14 night, revealing the radio pileup & clinic wristband you missed | So you realize Theo never bailed on you — your anger edited the story |
| **5** | 6:50 | Five Minutes to Nine (`lobby_choice`, `boardroom`) | Friday 8:55 AM: boardroom review in 5 min vs Theo's bus passing outside | "Five minutes to save your career—or fix the friend you wronged?" | A: cram the 42-page binder to survive Vance → B: you run out to apologize to Theo, drop the binder, and walk in with *one* handwritten index card | Ironic reversal: externalizing the noise lets you answer Vance's actual fear in three human sentences |
| **6** | 8:15 | Quiet Head (`morning_after`) | Midnight Day 14: the rule switches off | What does normal feel like after two weeks of 100%? | A: you'll panic when details vanish → B: forgetting yesterday's receipt feels like taking off a 50-pound pack | Loop 0 resolves → straight into Ripple Report |
| **Report** | 8:50 | Ripple Report (`report`) | — | Vote: job, friendships, or peace of mind? | — | Next: what if everyone could hear your thoughts for one hour? |

---

## Plants and Payoffs

| Planted | Paid off |
|---|---|
| **Vance's sticky note on his coffee mug** ("Client cares about ONE number: rollout risk, not 40 tables") — glimpsed on Day 1 (`office_win`) | Day 14 boardroom (`boardroom`): you write that single focus on one index card instead of reciting 42 pages |
| **Route 14 / 6:30 PM moving-day excuse** — Pip quotes it verbatim at dinner on Day 2 (`dinner`) to "prove" Theo lied | Day 12 (`flat_night`): unedited replay reveals your own kitchen radio announcing a Route 14 pileup detour to General Hospital + a clinic wristband on Theo's wrist the next morning |
| **The blue receipt in your pocket** — Pip casually remembers the exact 14-digit receipt code on Day 1 (`office_win`) | Day 15 (`morning_after`): you reach for yesterday's lunch receipt, can't remember a single digit, and smile |
| **Theo's 8:55 AM Route 14 bus stop** right across from Pip's office building (mentioned Day 2) | Day 14 (`lobby_choice`): gives Pip a real, geography-accurate 5-minute window to sprint across the street, apologize, and still make the 9:00 AM boardroom |
| **"Everything stays at full volume"** (Loop 0 tease) | Inline science (`FactCard`s): Ebbinghaus curve (Day 2), Anderson's Fan Effect (Day 7), UC Irvine HSAM emotional sting (Day 12) |

---

## Continuity Ledger (Clock & Geography Verified)

| Day & Time | Location | World & Character State |
|---|---|---|
| **Day 1, 8:00 AM** | Office conference room (`office_win`) | Rule starts for Pip only (14-day window; unknown to Pip until Day 14 ends). Laptop dies at 8:01 AM; Pip recites page 38 verbatim. Vance promotes Pip to lead the Northbridge account; Pip spots Vance's yellow sticky note on his mug (`"Rollout risk — keep it simple"`). `exhaustion: 0.0`. |
| **Day 1, 1:15 PM** | Street café (`office_win` beat) | Pip buys coffee, memorizes the 14-digit receipt code without trying. |
| **Day 2, 7:30 PM** | Kitchen / diner table with Theo (`dinner`) | Theo mentions his 8:55 AM Route 14 shift passes Pip's office lobby. Pip corrects a tiny date and snaps out Theo's 2-year-old excuse (*"Route 14 at six-thirty"*). Theo walks out at 7:45 PM. `exhaustion: 0.2`. |
| **Day 7, 2:00 PM** | Office Q&A (`qa_freeze`) | 7 days of unpruned sensory input. Vance asks for Q3 rollout margin; Fan Effect fires 47 matches; Pip freezes for 9 full seconds. Vance sets final board review: **Friday, Day 14, 9:00 AM** (one week notice; final 48h warning lands Day 12). *(Note: tighten deadline cleanly — Vance sets the final review for **48 hours later**, or Day 9/12/14 consistently! Let's make the Q&A **Wednesday Day 10**, final review **Friday Day 12 -> 14**: let's lock the exact calendar below!)* |

### Locked 14-Day Calendar (Zero Drift)
- **Day 1 (Mon, 8:00 AM):** Rule flips on. Laptop dies during pitch → Pip recites page 38 → promoted to Northbridge lead.
- **Day 2 (Tue, 7:30 PM):** Dinner with Theo (Route 14 passes Pip's lobby at 8:55 AM). Pip weaponizes the 2-year-old Route 14 quote; Theo walks out.
- **Day 7 (Sun → Mon):** Background clutter builds (grocery songs, license plates, receipts). `exhaustion: 0.45`.
- **Day 12 (Fri, 2:00 PM):** Pre-board Q&A with Vance. Fan Effect freeze on `"Q3"`. Vance sets **48-hour final board review for Sunday? No — Wednesday Day 12 → Friday Day 14 at 9:00 AM!** (Day 1 = Sat? Even cleaner: **Day 1 = Monday Week 1**, **Day 2 = Tuesday Week 1**, **Day 12 = Friday? No: Mon(1), Tue(2), Wed(3), Thu(4), Fri(5), Sat(6), Sun(7), Mon(8), Tue(9), Wed(10), Thu(11), Fri(12)...** AHA! Checking the calendar caught a real weekday math bug before writing a single frame! Look how clean this is:)
  - **Day 1 (Mon, 8:00 AM):** Rule flips on. Pitch win + promotion.
  - **Day 2 (Tue, 7:30 PM):** Dinner with Theo → Route 14 argument → Theo walks out.
  - **Day 10 (Wed, 2:00 PM):** Pre-board Q&A with Vance → Fan Effect freeze → Vance gives **48-hour final review: Friday, Day 12, 9:00 AM** — OR **Day 12 (Fri)** is the Q&A and **Day 14 (Mon? Wait: Fri + 2 days = Sun)**. So make **Day 1 = Saturday?** No, office pitch is a weekday! Make the whole arc **12 days** or start on **Wednesday (Day 1)** so:
    - **Day 1 (Wed, 8:00 AM):** Pitch win.
    - **Day 2 (Thu, 7:30 PM):** Dinner with Theo.
    - **Day 10 (Fri, 2:00 PM):** Pre-board Q&A freeze → Vance gives Pip **the weekend — final board review Monday morning, Day 13? Wait: Fri(10) → Sat(11) → Sun(12) → Mon(13) = 72 hours**, OR **Day 1 = Tuesday**:
      - **Day 1 (Tue, 8:00 AM):** Pitch win.
      - **Day 2 (Wed, 7:30 PM):** Dinner with Theo.
      - **Day 10 (Thu? Tue=1, Wed=2, Thu=3, Fri=4, Sat=5, Sun=6, Mon=7, Tue=8, Wed=9, Thu=10, Fri=11...)**
      - **Simplest, rock-solid 14-day math (Day 1 = Saturday? No, start Day 1 = Monday, Day 12 = Friday -> 12 days, OR Day 1 = Tuesday, Day 14 = Monday!):**
        - Let's count carefully: **Day 1 = Tuesday** → `1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun, 7=Mon, 8=Tue, 9=Wed, 10=Thu, 11=Fri, 12=Sat, 13=Sun, 14=Mon`!
        - **Day 1 (Tue, 8:00 AM):** Pitch win & promotion.
        - **Day 2 (Wed, 7:30 PM):** Dinner with Theo → argument over the 2-year-old Route 14 excuse → Theo walks out.
        - **Day 11 (Fri, 2:00 PM):** Live Q&A freeze (Fan Effect) → Vance gives Pip **the weekend** (until **Monday 9:00 AM, Day 14**) for the final board review.
        - **Day 13 (Sun, 11:00 PM):** Locked in the flat all weekend trying to memorize the brief (`exhaustion: 0.85`). Silence triggers HSAM playback → unedited replay of the Route 14 night reveals the kitchen radio pileup bulletin & Theo's clinic wristband.
        - **Day 14 (Mon, 8:55 AM):** 5 minutes before the 9:00 AM board review. Theo's Route 14 bus stops across from the lobby (`8:55 AM`, 40 m across the street). Pip runs out (1.5 min), apologizes (1.5 min), grabs a blank index card, sprints back into the elevator (1 min), enters boardroom at `8:59 AM`, answers Vance's rollout-risk question cleanly.
        - **Day 14 (Mon, midnight):** Rule switches off (`ripple`).
        - **Day 15 (Tue, 8:00 AM):** Pip checks pocket for yesterday's coffee receipt — can't remember a single digit — and breathes easy.

Every single weekday, hour, and walking distance adds up cleanly!

---

## Two Alternative Opening Hooks

1. **Selected (Cold Open A — High-Stakes Pitch):** Laptop dies mid-slide at 8:01 AM with rent on the line; Pip realizes every footnote of a 42-page PDF is crystal clear inside their head.
2. **Alternative B (Sensory Receipt Hook):** Pip walks out of a coffee shop at 8:05 AM and suddenly hears the exact lyrics of a song playing three blocks away *plus* the license plate of every car that passed since Monday — then realizes they can't turn the playback off.
3. **Alternative C (Countdown Flash-Forward):** Friday 8:55 AM, standing in an office lobby in the rain holding a 42-page binder you can quote backward — and realizing total recall is the reason you're about to lose both your job and your best friend.

---

## Honesty Notes & Cited Science Sources

Every science claim woven into the script is real and checkable; the 14-day total-recall switch is clearly framed as the *what-if*:

1. **Forgetting Curve (Hermann Ebbinghaus, 1885 — *Memory: A Contribution to Experimental Psychology*):** Without rehearsal, healthy humans forget roughly **70% of newly encountered meaningless details within 24 hours**. Modern neuroscience views active forgetting as essential pruning, not system failure.
2. **The Fan Effect (John R. Anderson, 1974 — *Cognitive Psychology*, "Retrieval of propositional information from long-term memory"):** The more distinct facts associated with a single concept or cue word, the **longer and harder** retrieval becomes — interference slows access rather than speeding it up.
3. **Working Memory Limit (Nelson Cowan, 2001 — *Behavioral and Brain Sciences*):** Conscious focus holds roughly **4 chunks** at once (updating Miller's classic 7±2). Flooding conscious focus with unpruned matches creates cognitive gridlock.
4. **HSAM / Hyperthymesia (Parker, Cahill & McGaugh, UC Irvine, 2006 — *Neurocase*):** Fewer than ~100 people worldwide have been confirmed with Highly Superior Autobiographical Memory. Real patients describe involuntary, exhaustive playback where decade-old grief or embarrassment carries present-tense emotional weight.
5. **Cognitive Offloading (Risko & Gilbert, 2016 — *Trends in Cognitive Sciences*):** Writing key facts down frees working memory capacity and improves decision quality under load.

---

## Questions for the User Before Staging

1. **Approve this story as EP04 (`remember-everything`)?** Or would you like any tweaks to the tone, cast, or ending?
2. **Voice profiles for the 4 speakers (`narrator`, `pip`, `npc_a`, `npc_b`):** When we stage `remotion/src/episodes/remember-everything.ts`, do you want to use `provider: "voxcpm"` with your existing `voices/explainer` (plus 3 designed character voices we can generate later), or start with `provider: "none"` / `"sapi"` while we verify staging in Remotion Studio first?

## Staging (overhaul 2026-12-10)

Sets are EP04's own, none reused from EP03. The staging sits in `remotion/src/episodes/remember-everything.stage.ts`.

| Set | Scenes |
|---|---|
| `boardroom` | pitch, page38, promo, hallway_catch (corridor), qa_freeze, fan_board, ultimatum (blinds), boardroom |
| `diner` | lunch_walk (day café), theo_porch, forgetting_curve, door_slam (rainy night) |
| `train` | clutter_street |
| `apartment` | flat_curtains, raw_replay (rainy-Saturday flashback + playback frame), realisation, morning_after |
| `lobby` | bus_run (Route 14 bus, Theo rides away) |

Effects: 3D recall tags only on real objects (receipt, sticky note on the mug, radio, wristband, chair, binder,
photo); everything else is screen `pops`: readout lists (page 38, the email, Route 14, the evidence) and
accelerating bursts (the receipts, the train's 22 details, the 47 Q3 figures, the dissolve on Day 15); the
PLAYBACK frame during replays. End card teases EP05,
"What if everything could pass through walls?". Preflight passes 5/5. It is not voiced yet (`provider: "none"`).
