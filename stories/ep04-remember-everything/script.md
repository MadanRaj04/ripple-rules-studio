# EP04 — What If You Remembered Everything? (Tagged Script v1)

> **Format key:**
> - `[SPEAKER: narrator | pip | npc_a | npc_b]` — multi-speaker dialogue routing (narrator never reads quoted character speech).
> - `[STAKES]`, `[BIG QUESTION]`, `[BIG QUESTION (implied): ...]`, `[HEAD FAKE]`, `[RE-HOOK]` — Story Loop v2.2 tags.
> - `[V]` — visual, cinematography (`camera` preset — zero consecutive repeats), foreground silhouette, acting/hand pose, progressive `visualState`, beat `foley`, and diegetic UI notes.
> - `*word*` — caption emphasis (mint highlight; auto-stripped by `scripts/tts-sanitize.mjs`).

---

## Scene 1 — `pitch` (Cold Open · ~0:00–0:45)

> [V] **Cold-Open Visual Rule:** Atmospheric tease only — NO climax diagram or finale graphic.
> [V] HUD (`StakesTracker`, top-left): `DAY 1 / 14` · `RECALL 100%` (calm).
> [V] Shot 1: `camera: wide`, `foreground: doorframe`, office conference room, 8:00 AM. Pip standing at a table (`handPose: { F: "grip" }` holding clicker, `expr: worried`); Vance (`npc_b`) seated across (`expr: deadpan`). Foley: `whoosh` on open.

[STAKES]
[SPEAKER: narrator] Eight o'clock on a Tuesday morning, and your rent depends on the next five minutes.

[SPEAKER: narrator] You've been rehearsing this client pitch for three weeks, and your hands are still shaking.

> [V] Shot 2: `camera: closeup` on Pip (`blurBg: true`, atmospheric tint + rim light). Laptop screen flickers black. Foley: `thud` + `glitch`. Pip `expr: panicked`.

[SPEAKER: narrator] You press the spacebar to open the final financial slide, and your laptop dies *flat*.

[SPEAKER: npc_b] That's fine, Pip. Just walk us through page thirty-eight from memory.

> [V] Shot 3: `camera: ots` (`foreground: shoulder` left) looking past Vance toward Pip. Mint ripple ring fires around Pip (`sfx/ripple.wav`). `BIG QUESTION (implied): How can you survive a blank screen with forty-two pages of numbers?`

[BIG QUESTION (implied): Can you survive a dead laptop in front of Vance?]
[SPEAKER: narrator] You open your mouth to stall, and freeze.

> [V] Shot 4: `camera: pov` (`foreground: deskEdge`) looking down at the blank table—and crisp translucent text flashes *mentally* in your head (atmospheric tease, no finale chart). Foley: `reveal`.

[HEAD FAKE]
[SPEAKER: narrator] You don't just remember the headline.

[SPEAKER: narrator] You see page thirty-eight like it's taped to the back of your eyelids, down to the missing comma in footnote four.

> [V] Shot 5: `camera: medium` on Pip (`expr: smirk`, `handPose: { F: "point", B: "open" }`). SpeechBubble pops (`sfx: pop`).

[SPEAKER: pip] Fourteen point six percent margin, capped in October, and footnote four has a typo in the shipping code.

> [V] Shot 6: `camera: closeup` on Vance (`expr: shocked` → `smirk`), nodding slowly. Subtle dark tint.

[RE-HOOK]
[SPEAKER: narrator] At eight o'clock sharp, your brain quietly stopped *deleting* anything.

[SPEAKER: narrator] At first, total recall feels like the ultimate cheat code.

[SPEAKER: narrator] Fourteen days from now, you'll realize why the human brain fights so hard to *erase*.

> [V] Title card (safe-zone clamped, above 210px captions): **WHAT IF YOU REMEMBERED EVERYTHING?** → ripple transition into Logo Sting (2.4s).

---

## Scene 2 — `office_win` (The Rule & The First Catch · ~0:48–1:55)

> [V] HUD (`StakesTracker`, top-left): `DAY 1 / 14` · `RECALL 100%` (calm).
> [V] Shot 1: `camera: wide`, `foreground: deskEdge`, office bullpen. Rule Card slams (`sfx: pop` + `ripple`): **RULE CHANGED — MEMORY DECAY: NORMAL → OFF (100% RETENTION)**.

[SPEAKER: narrator] By noon, Vance hands you the Northbridge account, the biggest contract on the floor.

> [V] Shot 2: `camera: medium` on Vance (`npc_b`, `handPose: { F: "grip" }` holding coffee mug with a tiny yellow sticky note visible on the side: `"Rollout risk — keep it simple"` — **PLANT #1**). DocumentOverlay (`kind: memo`, `header: "ACCOUNT LEAD: NORTHBRIDGE"`, `stamp: "PROMOTED"`, `sfx: pop`).

[SPEAKER: npc_b] Keep Northbridge happy through the board review, and your raise clears next month.

[SPEAKER: narrator] You glance at the yellow sticky note on Vance's mug, and your brain files it like a photograph.

> [V] Shot 3: `camera: ots` (`foreground: shoulder` right) on Pip (`expr: smirk`, `handPose: { F: "open" }`).

[SPEAKER: narrator] On your lunch walk, you buy a black coffee and glance at the paper receipt once.

[SPEAKER: narrator] Fourteen digits, four, nine, zero, two, eight, locked in your skull like a tattoo.

> [V] **PLANT #2:** Pip glances at the blue receipt (`handProp`). Shot 4: `camera: closeup` on Pip (`expr: sideEye`, `blurBg: true`). Back in the office hallway at 3:00 PM.

[STAKES]
[SPEAKER: narrator] By three o'clock, you think you've finally outrun paycheck-to-paycheck life, until Vance steps into the hallway.

[SPEAKER: npc_b] Remember, I told the client we'd absorb the shipping delay ourselves.

> [V] Shot 5: `camera: medium` showing both Pip and Vance cleanly separated (`zIndex: 2` vs `1`). Pip answers before thinking (`expr: deadpan`, `handPose: { F: "point" }`). SpeechBubble (`sfx: pop`).

[SPEAKER: pip] Actually, on April twelfth at two-fourteen, you emailed them the exact opposite. Paragraph three.

> [V] Shot 6: `camera: closeup` on Vance (`expr: sideEye` → `cross`). Foley: `thud`.

[SPEAKER: narrator] Nobody laughs.

[SPEAKER: narrator] Vance doesn't thank you for saving the account, he just closes his folder and walks away.

[SPEAKER: narrator] Because people don't actually want someone in the room who keeps *receipts* on every sentence they've ever spoken.

---

## Scene 3 — `dinner` (Day 2 · Friendship Friction & The Forgetting Curve · ~1:55–3:20)

> [V] HUD (`StakesTracker`, top-left): `DAY 2 / 14` · `RECALL 100%` (warn).
> [V] Shot 1: `camera: wide`, `foreground: doorframe`, kitchen/diner table, dusk. Pip (`visualState: { exhaustion: 0.18 }`) across from Theo (`npc_a`, wearing driver cap, `expr: happy`, `handPose: { F: "grip" }` holding mug).

[STAKES]
[SPEAKER: narrator] The next evening, you meet your best friend Theo to celebrate the promotion.

[SPEAKER: npc_a] Proud of you, Pip. My eight-fifty-five Route fourteen bus passes right past your lobby now, wave if you're ever early.

> [V] **PLANT #3:** Theo's 8:55 AM Route 14 stop right across from Pip's lobby.
> [V] Shot 2: `camera: medium` on Pip (`expr: sideEye`). The words *"Route fourteen"* echo subtly. Foley: `whoosh`.

[BIG QUESTION (implied): What happens when the rule keeps the grudges you were supposed to outgrow?]
[SPEAKER: narrator] That's when the rule shows you its first real tooth.

[SPEAKER: narrator] The words Route fourteen don't just bring up tomorrow's bus, they snap open a rainy Saturday two years ago.

> [V] Shot 3: `camera: closeup` on Pip (`blurBg: true`, `expr: determined` → `angry`). Inline **In-Plot Science `FactCard`** slides cleanly into right safe zone (`sfx: pop`): **FORGETTING CURVE · ~70% GONE IN 24H** — *"Normally, your brain deletes ~70% of raw details within a day so old sting fades." Source: H. Ebbinghaus (1885).*

[SPEAKER: narrator] Normally, your brain drops about seventy percent of raw daily detail within twenty-four hours.

[SPEAKER: narrator] That's not a design flaw, it's the filter that lets old arguments soften until you can still sit across from the people you love.

[SPEAKER: narrator] Tonight, your filter is *off*.

> [V] Shot 4: `camera: ots` (`foreground: shoulder` left) over Theo toward Pip (`handPose: { F: "point" }`). SpeechBubble (`sfx: pop`).

[HEAD FAKE]
[SPEAKER: pip] Funny you mention Route fourteen. Two years ago, when you bailed on helping me move, you said you got stuck on Route fourteen at six-thirty.

[SPEAKER: pip] Except I just remembered the transit notice on the wall that week, Route fourteen wasn't even running at six-thirty.

> [V] Shot 5: `camera: closeup` on Theo (`expr: hurt` → `deadpan`). Foley: `thud`. Long beat of silence (1.2s hold; music dips).

[SPEAKER: narrator] Theo puts his mug down very slowly.

[SPEAKER: npc_a] You've been sitting on that for two years?

[SPEAKER: npc_a] If you're going to put our friendship on trial, Pip, I'm not sitting in the witness box.

> [V] Shot 6: `camera: wide`, `foreground: doorframe`. Theo stands, walks out through the door. Foley: `knock`/`thud` door shut. Pip sits alone (`expr: tired`, `visualState: { exhaustion: 0.3 }`).

[RE-HOOK]
[SPEAKER: narrator] You don't chase him, because your brain is already replaying the exact scrape of his chair, at full volume, on a loop.

[SPEAKER: narrator] And by day eleven, it isn't just Theo's voice that refuses to fade.

---

## Scene 4 — `qa_freeze` (Day 11 · The Fan Effect · ~3:20–5:05)

> [V] HUD (`StakesTracker`, top-left): `DAY 11 / 14` · `RECALL LOAD: CRITICAL` (warn → critical).
> [V] Shot 1: `camera: medium`, street walking to work. Pip (`visualState: { exhaustion: 0.52 }`, `expr: tired`, drooping lids + under-eye bags). Layered background sensory clutter (subtle floating numbers/tags).

[SPEAKER: narrator] Eleven days without deleting a single byte.

[SPEAKER: narrator] Every grocery jingle, every license plate, every stranger's cough on the morning train sits in the front row of your skull, equally loud, equally urgent.

> [V] Shot 2: `camera: wide`, `foreground: deskEdge`, office pre-board Q&A room. Vance (`npc_b`) and two colleagues seated; Pip standing at the table (`handPose: { F: "grip" }` gripping a thick 42-page binder).

[STAKES]
[SPEAKER: narrator] Friday afternoon, two o'clock: Vance calls a dry-run Q&A for the Northbridge contract.

[SPEAKER: npc_b] Give me the Q-three rollout margin, Pip. Just the one number.

> [V] Shot 3: `camera: closeup` on Pip (`blurBg: true`, `expr: worried` → `panicked`, `visualState: { exhaustion: 0.65 }`). Foley: `alarm` (soft single ping) + `whoosh`.

[BIG QUESTION]
[SPEAKER: narrator] You have eleven days of flawless memory, so why is remembering *more* suddenly making you slower?

> [V] Shot 4: `camera: pov` (`foreground: deskEdge`), looking across at Vance's impatient stare while an inline **`FactCard`** pops into the right safe zone (`sfx: pop`): **THE FAN EFFECT · 4-CHUNK LIMIT** — *"More facts linked to one cue slow retrieval down; focus holds only ~4 chunks at once." Source: Anderson (1974); Cowan (2001).*

[HEAD FAKE]
[SPEAKER: narrator] Cognitive psychologists call it the *fan effect*.

[SPEAKER: narrator] Your conscious focus only holds about four chunks at a time, and the more facts you attach to a single word, the slower your brain gets at pulling the right one out.

[SPEAKER: narrator] When Vance says Q-three, your brain doesn't pull *one* margin.

[SPEAKER: narrator] It fires forty-seven Q-three figures from three emails, two old decks, and a podcast you overheard on Tuesday, all colliding at the exact same doorway.

> [V] Shot 5: `camera: ots` (`foreground: shoulder` left) on Pip frozen mid-sentence (`expr: panicked`, `handPose: { F: "fist", B: "fist" }`). SpeechBubble (`sfx: pop`).

[SPEAKER: pip] It's... fourteen, no, eleven point eight, wait, that was the...

[SPEAKER: npc_b] Stop.

> [V] Shot 6: `camera: medium` on Vance sliding a slim red review sheet across the table. DocumentOverlay (`kind: notice`, `header: "FINAL BOARD REVIEW"`, `body: "Monday 9:00 AM sharp. One shot to keep the Northbridge account."`, `stamp: "FINAL"`, `sfx: pop`). Foley: `thud`.

[RE-HOOK]
[SPEAKER: npc_b] You have the weekend. Monday morning, nine sharp, you brief the board live, or I hand Northbridge to someone who can finish a sentence.

[SPEAKER: narrator] So you lock yourself in your apartment for forty-eight hours, convinced that total silence will finally clear your head.

---

## Scene 5 — `flat_night` (Day 13 · The Silence Trap & The Unedited Replay · ~5:05–6:50)

> [V] HUD (`StakesTracker`, top-left): `DAY 13 / 14` · `11:00 PM` (critical).
> [V] Shot 1: `camera: wide`, `foreground: doorframe`, dark bedroom/flat, rain outside (`weather: { kind: "rain", intensity: 0.5 }`). Pip sitting on the edge of the bed (`visualState: { exhaustion: 0.85 }`, `expr: tired`, `handPose: { F: "grip" }` gripping the 42-page binder).

[STAKES]
[SPEAKER: narrator] Sunday night, eleven o'clock. Ten hours until the boardroom, and you haven't made it past page four.

[SPEAKER: narrator] You pull the curtains, turn off your phone, and sit in dead silence so nothing new can get in.

> [V] Shot 2: `camera: closeup` on Pip (`blurBg: true`, `expr: worried` → `tired`). Inline **`FactCard`** (`sfx: pop`): **REAL CONDITION · HSAM** — *"Fewer than 100 people have Highly Superior Autobiographical Memory; old grief hits like it happened minutes ago." Source: UC Irvine (2006).*

[BIG QUESTION (implied): Why does blocking out the world make the noise inside louder?]
[HEAD FAKE]
[SPEAKER: narrator] Except shutting out the room doesn't quiet a brain that cannot forget.

[SPEAKER: narrator] In the real world, fewer than a hundred people have a condition called hyperthymesia, near-total autobiographical recall.

[SPEAKER: narrator] They don't describe it as a superpower. They describe being trapped in involuntary playback, where a bad night from years ago hits with the exact sting of five minutes ago.

> [V] Shot 3: `camera: medium`, warm memory tint shift. Pip drops the binder (`foley: thud`).

[SPEAKER: narrator] And right there in the dark, your brain pulls that rainy Saturday two years ago back to the front, unedited.

> [V] Shot 4: `camera: ots` (`foreground: shoulder` right) looking toward the window/radio corner. Foley: `reveal`.

[SPEAKER: narrator] Not the version your pride kept, the *raw* recording.

[SPEAKER: narrator] In the background, your own kitchen radio is murmuring a traffic alert you completely tuned out while packing boxes: a three-car pileup on Fifth, Route fourteen buses rerouted straight to General Hospital.

> [V] Shot 5: `camera: closeup` on Pip (`expr: shocked` → `sad`, `blurBg: true`).

[SPEAKER: narrator] And the next frame, Sunday morning, Theo handing you a spare roll of tape, a pale blue clinic wristband peeking half an inch under his cuff.

[SPEAKER: pip] He didn't bail on me. He drove a passenger to the ER... and never even threw it in my face.

> [V] Shot 6: `camera: wide` — Pip looking at the wall clock (`11:18 PM`) and the thick 42-page binder on the floor.

[RE-HOOK]
[SPEAKER: narrator] Your perfect memory didn't prove Theo betrayed you.

[SPEAKER: narrator] It proved you spent two years punishing your best friend because your anger edited out the part that didn't fit.

---

## Scene 6 — `lobby_choice` & `boardroom` (Day 14 · Five Minutes to Nine · ~6:50–8:15)

> [V] HUD (`StakesTracker`, top-left): `DAY 14 / 14` · `05:00` (`survivalTimer` counting down from 300s, `tone: critical`).
> [V] Shot 1: `camera: wide`, `foreground: doorframe`, office street/lobby entrance in morning rain, 8:55 AM. Pip (`visualState: { exhaustion: 0.92 }`, `expr: determined`, clutching the 42-page binder). Across the street, Theo's Route 14 bus pulls up to the curb. Foley: `whoosh`.

[STAKES]
[SPEAKER: narrator] Monday morning, eight fifty-five. Five minutes until Vance walks into the boardroom.

[SPEAKER: narrator] Through the glass lobby doors, Route fourteen pulls up to the red light, Theo behind the wheel.

> [V] Shot 2: `camera: closeup` on Pip (`blurBg: true`, `expr: worried`).

[BIG QUESTION]
[SPEAKER: narrator] Five minutes to cram forty-two pages and save your apartment, or step outside and fix the friend you wronged?

> [V] Shot 3: `camera: medium` — Pip sets the heavy binder down on the lobby bench (`foley: thud`), grabs one blank white index card and a pen from the reception desk, and sprints into the rain. Foley: `whoosh`.

[HEAD FAKE]
[SPEAKER: narrator] You leave the binder on the bench.

> [V] Shot 4: `camera: ots` (`foreground: shoulder` left) at the bus door. Theo (`npc_a`, `expr: shocked` → `calm`) opens the folding door. Foley: `knock`. SpeechBubble (`sfx: pop`).

[SPEAKER: pip] Route fourteen was rerouted to General Hospital that night. I saw the wristband. I misread the whole thing, Theo, I'm sorry.

[SPEAKER: npc_a] You remembered the wristband?

[SPEAKER: npc_a] Get back inside before Vance fires you. Coffee's on you tonight.

> [V] Shot 5: `camera: pov` (`foreground: deskEdge`) inside the boardroom, 8:59 AM. Vance (`npc_b`, `expr: deadpan`) sits across the table, his coffee mug with the yellow sticky note right in front of him (`"Rollout risk — keep it simple"`). Pip lays ONE handwritten index card on the table (`sfx: pop`).

[SPEAKER: narrator] You walk into the boardroom soaked, sixty seconds to spare, with zero slides and a single handwritten index card.

[SPEAKER: npc_b] Where is your deck?

> [V] Shot 6: `camera: medium` on Pip (`expr: determined` → `calm`, `visualState: { exhaustion: 0.7 }`, `handPose: { F: "open", B: "open" }`). Inline **`FactCard`** (`sfx: pop`): **COGNITIVE OFFLOADING** — *"Writing one core cue on paper frees working memory from interference." Source: Risko & Gilbert (2016).*

[SPEAKER: narrator] Putting the one thing that matters on paper lets your overcrowded head finally stop fighting itself.

[SPEAKER: narrator] You don't recite forty-two pages. You answer the single line from the sticky note on Vance's mug.

[SPEAKER: pip] Three risks can delay Northbridge, customs, warehouse capacity, and Friday handoffs. We cut all three by staging stock locally.

> [V] Shot 7: `camera: closeup` on Vance (`expr: calm` → `smirk`), tapping the index card once. Foley: `reveal`.

[SPEAKER: npc_b] That's the cleanest briefing I've heard all year. The account is yours.

---

## Scene 7 — `morning_after` (Day 15 · Quiet Head · ~8:15–8:50)

> [V] HUD (`StakesTracker`, top-left): `DAY 15` · `RESET` (`tone: calm`).
> [V] Shot 1: `camera: wide`, `foreground: doorframe`, sunlit bedroom, morning (`tod: day`). Soft mint ripple ring (`sfx/ripple.wav`) fades across Pip (`visualState: { exhaustion: 0 }`, `expr: calm`).

[SPEAKER: narrator] At midnight, fourteen days to the second, the rule quietly flips back off.

> [V] Shot 2: `camera: medium` on Pip pulling a crumpled blue coffee receipt from their jacket pocket (`handPose: { F: "grip" }`).

[HEAD FAKE]
[SPEAKER: narrator] Tuesday morning, you reach into your pocket and pull out yesterday's blue coffee receipt.

[SPEAKER: narrator] You try to recite the fourteen-digit code, and nothing comes.

> [V] Shot 3: `camera: closeup` on Pip (`blurBg: true`, `expr: relief` → `happy`).

[SPEAKER: narrator] You don't panic. For the first time in two weeks, your head is *quiet*.

[SPEAKER: narrator] Because forgetting isn't a bug in the human brain.

[SPEAKER: narrator] Forgetting is the only reason you get to choose what's worth *keeping*.

---

## Scene 8 — `report` (Ripple Report & End Card · ~8:50–9:25)

> [V] `RippleReport` overlay (safe-zone compliant) + `EndCard`.

[SPEAKER: narrator] Time for the Ripple Report.

[SPEAKER: narrator] Real science: psychologists found that healthy brains drop roughly seventy percent of raw details within twenty-four hours, and fewer than a hundred people on Earth have verified hyperthymesia, most of whom call involuntary playback exhausting.

[SPEAKER: narrator] The fourteen-day switch is our what-if, so here's the question for the comments.

[BIG QUESTION]
[SPEAKER: narrator] If you gained total recall for two weeks, what breaks first: your job, your friendships, or your peace of mind?

> [V] `EndCard` overlay: **NEXT RULE: What If Everyone Could Hear Your Thoughts for One Hour?**

[SPEAKER: narrator] Vote below. And next time, what if everything could pass through *walls*?
