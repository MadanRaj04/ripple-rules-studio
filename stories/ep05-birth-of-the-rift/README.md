# EP05 "Birth of the Rift" (channel transition special)

- **Finished 2026-12-12:** `remotion/out/EP05-BirthOfTheRift-4K.mp4`, thumbnail `remotion/out/Thumb-PassThroughWalls.png`,
  title, description, tags and settings in `upload.md`.
- **Short (2026-12-12):** `remotion/out/Short-EP05-Walls-final.mp4` (38 s, 1080x1920), cut from the episode by
  `ShortCut` (`remotion/src/shorts/ep05-walls.ts`); its upload copy is at the end of `upload.md`.

- **Script:** `script.md`, **v2** (2026-12-10), rewritten from the review below. Awaiting the user's approval. It was written as "EP04" in
  `rift-realms/brand/ep04_birth_of_the_rift_script.md`; it became **EP05** on 2026-12-10 because EP03's end card
  promises "what if you remembered everything" next, so `remember-everything` is EP04.
- **What it does:** starts as a normal Pip episode ("What If Impossible Odds Happened Every Time?"), reality
  fractures, the Rift tears open, Flint is born, and the channel is revealed as **Ripple & Rift**.
- **Characters:** Pip (`ripple-rules-studio`) and Flint (built in `D:/AI/What If/rift-realms-studio`: `FlintRig`,
  `RiftBlade`, combat choreography, 2.5D realm sets). Since 2026-12-10 the whole Rift project is ported into this
  engine as `remotion/src/rift/` (unchanged; its compositions show in Studio under the "Rift" folder), so one
  episode can use both.
- **Colour rule:** Flint's arcane violet (`#7C3AED`) and the violet rift void appear only in Rift scenes and on
  Flint; Pip's world keeps its no-purple natural palettes (`references/style-guide.md`).
- **Brand kit:** `rift-realms/brand/ripple_and_rift_brand_kit.md` (Flint's bible, tokens, channel name and description).

## Review of the draft against `story-loop.md` v2.1 (2026-12-10)

Draft as received: 110 lines, **1,085 spoken words, ≈ 7:14 estimated** (below the 7:30 minimum; the header's
"~1,280 words / 8:30" is out of date).

**What works:** the rule is broken on screen within 5 s (the hand through the mug); the climax resolves through
the rule's own logic (the pebble through the lamppost is planted, then the blade tunnels through the shell); the
narrator's voice breaking ("Wait. That wasn't supposed to happen.") is a great meta-twist; the EP02/EP03 callbacks
(the bus tilting toward the tear, the realm under a 3:00 AM moon); the report fact is true (the Sun fuses by
tunnelling; flash memory stores charge by tunnelling); a 3-option vote.

| # | Problem (rule broken) | Lines | Suggested fix |
|---|---|---|---|
| 1 | **The rule is incoherent and the science numbers are wrong.** "If something can happen, it always happens" makes contradictory outcomes all happen; a pigeon dropping a twig and a sneeze turning lights green aren't low-odds quantum events. L16 says the keys' odds are "one in a number with twenty-five zeroes" (10^25); the honesty note's real figure is 1 in 10^(10^25), a one followed by ~10^25 zeroes. L18 then calls it "one-in-a-trillion". | L13–L18, L20, L24 | Make the rule **"quantum tunnelling always works"**: anything that touches a barrier slips through it. Mug, keys, wall, the false-vacuum crack and the blade through concrete all follow from it. Cut the pigeon, the sneeze and the coin. Fix the odds line ("a one followed by more zeroes than there are atoms in your hand"). |
| 2 | **No stakes for "you" until ~4:30** (character + something to lose + clock). Beats 1–4 are gags; Theo appears and vanishes. | L1–L31, L21, L48 | Give "you" an adult goal and a clock in the first 3 s, built on the rule. Make Theo the thing to lose: his keys tunnel away in Beat 4, and in Beat 5 the tear pulls *him* toward it, so you run *toward* it. |
| 3 | **Flint is a deus ex machina** ("When a Ripple collides with a Rift, it splits" is never planted). | L55–L62 | Plant real tunnelling physics in Beat 3: when a wave hits a wall, part of it bounces back and part leaks through. Payoff: you hit the tear; the part of you that bounced back is Pip, the part that went through comes back as Flint. True physics and a new character in one twist. |
| 4 | **"You" doesn't earn the ending.** Pip curls up, watches and waves; Flint does everything. | L51–L54, L72–L73, L90 | Make it teamwork. You spot the pebble and shout the rule; Flint uses it. Your choice to go after Theo causes the split in the first place. |
| 5 | **The ending has no dilemma** (the rule: dilemma → decisive choice → twist → payoff). | Beat 8 | Seal the tear and lose the half of you that's on the other side, or leave it open and let the realms leak in. You choose to let Flint go and guard it. The payoff: half of you will always be over there. |
| 6 | **Meta and recap lines** ("Every Friday we bend one rule", "You think you know how this episode goes", "where did the twenty-four weightless hours go?") talk about the show, not the story. | L6–L7, L29–L30, L82–L84 | Keep one deliberate meta moment, the narrator's break (L42–L43). Cut L6–L7 and L29–L30. Turn L82–L84 into what you *see* through the tear (the floating city, the 3 a.m. citadel), not narrator recap. |
| 7 | **POV drift:** "you" is Pip, but the narrator later says "Pip" (L72, L90, L102). | L72, L90, L102 | Keep "you" for Pip in the story; third person only for Flint. The channel-reveal lines can name Pip. |
| 8 | **Beat 4 is a list** (keys, coins, lights, wall), not a domino chain. | L19–L28 | Chain it: your keys tunnel, so you're late; you lean on a wall, so you fall into a living room; Theo comes to help, so he's beside you when the air cracks. |
| 9 | **Science lectures in an empty void** (Beat 3, the false-vacuum diagram) are flagged by the story linter (in-plot science rule). | L10–L18, L36–L40 | Keep Pip on screen (poking the coin or the crack) during both. Mark the vacuum-decay jump as fiction out loud ("This is where real physics stops and our what-if begins"): real vacuum decay would erase everything at the speed of light. |
| 10 | **Spoken questions over the cap** (L27, L28, L83, L84; the vote doesn't count). | — | Cut L27–L28; fix #6 removes L83–L84. |
| 11 | **Lines over 16 words** and em dashes (em dashes break word anchors, lesson 88). | L62, L81, L86, L92, L97, L103 | Split them; swap em dashes for full stops or commas. |
| 12 | **Too short.** | — | The fixes above (Theo's thread, the dilemma, the planted physics) add the ~200–300 words needed for 8:00–8:45. |

**Smaller notes:** Theo's cap is green, not mint (mint is Pip's scarf). Give Flint one spoken line on landing
(multi-speaker voices are now supported) so he has a voice. Packaging: title option C spoils the twist; use A.

## Staging (2026-12-12)

- Looks: 3D through the tear and the split, in the same avenue. The user's review overruled the switch at "Wait."
  The painted Rift look stays only as a placeholder for the Flint scenes (`flint_born` to `goodbye`), which the user
  makes elsewhere and drops into `public/episodes/birth-of-the-rift/clips/<scene>.mp4`. 3D again at the station. Pip's flat is EP04's apartment, shot on the kitchen side; the stranger's flat is the same set recoloured.
- Lines added for the voice pass: Mrs. Okafor's "Oh! Goodness me!" (scene `ear_floor`) so the keys landing below is
  heard, and the vote says "Option A: …" so the letters are read out.
- Voices: Mrs. Okafor `voices/warm-elder`, Flint `voices/flint` (both designed with VoxCPM2; swap by ear).

## v2 (2026-12-10)

- **Title:** "What If Everything Could Pass Through Walls?" (44 characters). It stays a stealth transition: the title
  and thumbnail read as a normal Ripple Rules episode, and the Rift is the surprise.
- **Length:** 112 lines, ~1,210 spoken words, ≈ 8:05 estimated, plus wordless holds (the split, the fight
  flurry, the train) for ≈ 8:40.
- **Speakers:** narrator, `pip` (2 lines), `npc_a` Theo (2), `npc_b` Mrs. Okafor (1), and a new `flint` (5).
  Staging needs `"flint"` added to the speaker union in `engine/types.ts` and a voice profile in `voice.speakers`.
- **Questions spoken in the story:** 3 (the wave, the dilemma, the report aside), plus the vote.

### Loop map

| Loop | Scene | Stakes (you, the risk, the clock) | Head fake (A → B) | Re-hook | Joined by |
|---|---|---|---|---|---|
| 0 | whole episode | "nothing stays where you put it, including *you*" | — | closes in Ch 7 | — |
| 1 | kitchen | Theo's deposit, keys due by 10:00 | you reach for a mug → your hand goes through it | the keys fall through the floor | so you go down for them |
| 2 | kitchen (rule) | the keys are gone | tunnelling is real but tiny → today it's one in a hundred | Mrs. Okafor has the keys | so you go downstairs |
| 3 | stairs, street | you're running late | you lean to rest → you're in a stranger's living room | Theo runs to meet you, then the air cracks | because the rule is still rolling dice |
| 4 | street (crack) | Theo pulled toward the tear | your ripple pulses as always → it shatters; the narrator breaks | eyes open in the tear | so something comes through |
| 5 | street (split) | the claw reaches for Theo | you aren't a fighter → you hit the tear and split; Flint is born | Flint grins | so the fight starts |
| 6 | street (fight) | Flint can't cut the shell | strikes fail → your maths makes swing 73 go *through* | the tear won't close | so someone must hold it |
| 7 | street, station | half of you, and Theo's train | you keep yourself whole → you let Flint go; the realms are the rules you bent | — (Loop 0 closes) | — |

### Plants and payoffs

| Plant | Payoff |
|---|---|
| A wave hitting a wall splits: part bounces back, part goes through (Ch 2) | You hit the tear: Pip bounces back, Flint comes through (Ch 5) |
| One in a hundred; things bounce "off, off, then through" (keys Ch 1, football Ch 3) | The pebble on the lamppost, and Flint's seventy-third swing (Ch 6) |
| Theo's keys, the deposit, the ten o'clock train (Ch 1) | The keys reach Theo at 9:59, still smelling of soup (Ch 7) |
| Mrs. Okafor's soup (Ch 3) | The keys "still smell of Mrs. Okafor's soup" (Ch 7) |
| Glimpses through the tear: a floating city, a 3 a.m. citadel (Ch 4) | They are EP02's and EP03's rules; every bent rule "went somewhere" (Ch 7) |

### Clock and continuity

08:00 kitchen → keys fall → 08:10 Mrs. Okafor → 08:40 street → 09:15 Theo calls (the station is ten minutes away)
→ 09:20 the crack; the HUD clock freezes during the crisis → 09:44 it restarts, Flint leaves → a ten-minute run
→ 09:59 platform. Gentle touches never tunnel (only hits), which is why people can walk and nobody falls
through floors ("everyone tiptoes"). Theo's cap is green.

### Science and honesty notes

- Tunnelling and wave splitting at a barrier (reflection and transmission): standard quantum mechanics;
  Gamow (1928) explained alpha decay with it.
- The Sun fuses protons by tunnelling through their mutual repulsion (Atkinson & Houtermans 1929); its core
  (~15 million K) is far too cool to do it classically.
- Flash memory writes and erases by pushing electrons through a thin oxide by tunnelling (Fowler–Nordheim).
- A hand tunnelling through a table: order-of-magnitude estimates give about 1 in 10^(10^25), a number with
  roughly 10^25 zeroes, about the number of atoms in a hand.
- False vacuum decay: Coleman (1977); with current Higgs and top-quark masses our vacuum looks metastable with a
  lifetime far longer than the universe's age (Andreassen, Frost & Schwartz 2018: ~10^139 years). Said aloud as
  "where real physics stops": a real decay bubble would destroy everything at light speed, not open a portal.
- Fiction, flagged in the report: the 1-in-100 odds, the portal, the realms, the monster and Flint.

### Packaging

- Title A (recommended): "What If Everything Could Pass Through Walls?"
- Title B: "What If Walls Only Worked 99% of the Time?"
- Thumbnail idea (ThumbPhone rules): Pip half through a brick wall, shocked, a violet-gold crack in the sky
  behind; words "IT BROKE".
- **EP04 tease:** EP04's end card currently promises "what if everyone could hear your thoughts". EP04 isn't
  uploaded yet, so its last line should tease this episode instead ("…what if everything could pass through
  walls?"), or EP05 breaks a promise.
