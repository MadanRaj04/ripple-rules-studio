# EP05 "Birth of the Rift" (channel transition special)

- **Script:** `script.md` (draft, not yet reviewed against `story-loop.md`). It was written as "EP04" in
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
