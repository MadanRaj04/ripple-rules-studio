import type { EpisodeSpec, SceneSpec } from "../engine/types";
// .ts extension: the node scripts (voice, music, preflight) load episode files directly
import { STAGE } from "./birth-of-the-rift.stage.ts";

/**
 * EP 05 (long form, ~8.5 min) — What If Everything Could Pass Through Walls? (Birth of the Rift)
 *
 * Story & continuity: stories/ep05-birth-of-the-rift/ (script.md v2 + README.md). Pays off EP04's end-card tease.
 * The channel's turn: Ripple Rules becomes Ripple & Rift. Pip's world is 3D (kitchen, landing, avenue, a stranger's
 * front room, the station); when the narrator breaks ("Wait.") the painted Rift look takes over (src/rift/stage),
 * where the tear opens, Flint is born and the fight happens; the 3D world comes back for the station.
 * Staging lives in birth-of-the-rift.stage.ts.
 *
 * Audio: VoxCPM2 multi-speaker voices (narrator, Pip, Theo, Mrs. Okafor, and Flint's new designed voice), scored
 * cues by ACE-Step 1.5 (`music.beds`).
 */
const chapter = (id: string, n: number, title: string, sub: string): SceneSpec => ({
  id,
  set: "void",
  setProps: { rings: false },
  enter: "ripple",
  chapter: title,
  lines: [],
  minSeconds: 3.2,
  overlays: [{ type: "chapter", at: 0, until: "end", number: n, title, sub }],
  sfx: [
    { at: 0.05, src: "sfx/whoosh.wav", volume: 0.45 },
    { at: 0.35, src: "sfx/impact.wav", volume: 0.45 },
  ],
});
/** HUD: the clock, and the minutes left until Theo's 10:00 train. They tick down from the last scene's value
 *  over the scene's first 1.5 s: the deadline stays in view the whole way (a visual open loop) */
const hud = (tag: string, left?: number, prev?: number) =>
  left === undefined
    ? { primary: "SATURDAY", tag, secondary: "THEO'S TRAIN · 10:00" }
    : {
        primary: "SATURDAY",
        tag,
        secondary: "THEO'S TRAIN · 10:00 · {n} MIN LEFT",
        count: { from: prev ?? left, to: left, at: 0.3, until: prev !== undefined && prev !== left ? 1.8 : 0.31, ease: "out" as const },
      };
const N = (text: string) => ({ speaker: "narrator" as const, text });
const MUSIC = "episodes/birth-of-the-rift/music";
const TAIL = "instrumental underscore for a narrated animated story, no vocals, leaves room for the voice";

export const birthOfTheRift: EpisodeSpec = {
  id: "birth-of-the-rift",
  title: "What If Everything Could Pass Through Walls?",
  voice: {
    provider: "voxcpm",
    ref: "voices/explainer",
    seed: 11,
    sentencePause: 0.48,
    speakers: {
      narrator: { ref: "voices/explainer", seed: 11, speed: 1.0 },
      pip: { ref: "voices/warm-guy", seed: 19, speed: 1.02 },
      // npc_a = Theo (as in EP04), npc_b = Mrs. Okafor (an older woman), flint = Flint (designed for EP05)
      npc_a: { ref: "voices/british-alt", seed: 23, speed: 0.98 },
      npc_b: { ref: "voices/warm-elder", seed: 31, speed: 0.96 },
      flint: { ref: "voices/flint", seed: 37, speed: 1.04 },
    },
  },
  lineGap: 0.8,
  voiceVolume: 0.85,
  strictDucking: true,
  music: {
    // EP05 review: the music was ~21 dB under the voice (0.28, -14 dB duck) and nobody heard it; at 0.38 / -10 dB a
    // render measured it ~17 dB under (lines are 0.8 s apart, so it never rises between them) and the user still
    // couldn't hear it. Now 0.5 / -6 dB: ~8 dB under the voice while anyone speaks, still clear of the words
    volume: 0.5,
    duck: 0.2,
    duckDb: -6,
    beds: [
      { from: "cold_open", src: `${MUSIC}/cold_open.wav`, bpm: 104, prompt: `Saturday morning rush with something quietly wrong: quirky pizzicato, ticking clock, light kit, 104 BPM, playful but urgent, ${TAIL}` },
      { from: "rule", src: `${MUSIC}/rule.wav`, bpm: 96, prompt: `Curious science wonder: glassy mallets, soft synth arpeggios, warm bass, 96 BPM, bright and inquisitive, ${TAIL}` },
      { from: "okafor_door", src: `${MUSIC}/okafor_door.wav`, bpm: 88, volume: 0.9, prompt: `A cosy old building and a kind neighbour: light acoustic guitar, soft clarinet, 88 BPM, gently comedic and warm, ${TAIL}` },
      { from: "tiptoe_street", src: `${MUSIC}/tiptoe_street.wav`, bpm: 112, prompt: `Sneaky tiptoe comedy on a sunny street: staccato pizzicato, woodblock, muted brass hits, 112 BPM, playful and careful, ${TAIL}` },
      { from: "theo_call", src: `${MUSIC}/theo_call.wav`, bpm: 124, volume: 1.1, prompt: `Running late for a friend's train: driving staccato strings, ticking hi-hat, pulsing bass, 124 BPM, urgent and building, ${TAIL}` },
      { from: "the_crack", src: `${MUSIC}/the_crack.wav`, bpm: 60, key: "D minor", volume: 1.1, prompt: `Something impossible hangs in the air: low drone, glassy shimmer, distant reversed piano, 60 BPM, eerie stillness and wrongness, ${TAIL}` },
      { from: "tear", src: `${MUSIC}/tear.wav`, bpm: 80, key: "D minor", volume: 1.2, prompt: `A portal rips open over a city street: epic dark orchestral, huge low drums, brass swells, 80 BPM, ominous mythic awe, ${TAIL}` },
      { from: "the_split", src: `${MUSIC}/the_split.wav`, bpm: 90, key: "D minor", volume: 1.2, prompt: `A hero is born from light: tense strings rising into heroic brass and pounding drums, 90 BPM, building to a triumphant hit, ${TAIL}` },
      { from: "the_fight", src: `${MUSIC}/the_fight.wav`, bpm: 140, key: "E minor", volume: 1.25, prompt: `High-tempo sword fight against a giant monster: taiko drums, driving strings, distorted guitar edge, 140 BPM, relentless action, ${TAIL}` },
      { from: "the_choice", src: `${MUSIC}/the_choice.wav`, bpm: 70, volume: 1.0, fade: 1.5, prompt: `A bittersweet farewell to the other half of yourself: solo piano and warm strings, 70 BPM, tender, rising to a hopeful swell, ${TAIL}` },
      { from: "platform", src: `${MUSIC}/platform.wav`, bpm: 92, fade: 1.2, prompt: `Relief on a sunny station platform, then wistful wonder: acoustic guitar, soft piano, gentle pad, 92 BPM, warm, ${TAIL}` },
      { from: "report", src: `${MUSIC}/report.wav`, bpm: 100, fade: 4, prompt: `Confident playful outro with a new epic edge: plucks, claps, light beat with a cinematic drum hit, 100 BPM, upbeat, ${TAIL}` },
    ],
  },
  captions: true,
  progress: true,
  scenes: [
    /* ============================================================ COLD OPEN: THE KITCHEN (08:00) */
    {
      id: "cold_open",
      ...STAGE.cold_open,
      set: "void",
      hud: hud("08:00 AM", 120),
      ripples: [{ at: "L3:through", x: 960, y: 560, scale: 0.6, flat: false }],
      hooks: [{ type: "punch", at: "L3:through", zoom: 1.08, dur: 0.6 }],
      sfx: [
        { at: 0.1, src: "sfx/tick.wav", volume: 0.3 },
        { at: "L0:ten", src: "sfx/pop.wav", volume: 0.3 },
        { at: "L3:through", src: "sfx/ripple.wav", volume: 0.55 },
      ],
      lines: [
        N("Eight o'clock. Your best friend Theo leaves the city on the ten o'clock train."),
        N("You have the keys to his old flat. They have to be handed in by ten."),
        N("Miss that, and he loses his deposit. Two months' rent."),
        N("You grab your coffee, and your hand goes straight *through* the mug."),
        N("Not around it. Not past it. Through solid ceramic."),
      ],
    },
    {
      id: "keys",
      ...STAGE.keys,
      set: "void",
      hud: hud("08:01 AM", 119, 120),
      hooks: [
        { type: "shake", at: "L0:Once", dur: 0.2, amp: 5 },
        { type: "shake", at: "L0:Twice", dur: 0.2, amp: 6 },
        { type: "shake", at: "L0:third", dur: 0.25, amp: 7 },
        { type: "glitch", at: "L1:floor", dur: 0.25 },
      ],
      musicDips: [{ at: "L1:drop", until: "L1:floor+0.4", level: 0.15 }],
      sfx: [
        { at: "L0:Once", src: "sfx/knock.wav", volume: 0.5 },
        { at: "L0:Twice", src: "sfx/knock.wav", volume: 0.5 },
        { at: "L0:third", src: "sfx/knock.wav", volume: 0.5 },
        { at: "L0:in", src: "sfx/ripple.wav", volume: 0.5 },
        { at: "L1:once", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L1:twice", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L1:floor", src: "sfx/ripple.wav", volume: 0.6 },
      ],
      lines: [
        N("You thump it down on the counter. Once. Twice. The third time, it sinks *in*."),
        N("It clips Theo's keys on the way. They bounce once, twice, and drop through the *floor*."),
      ],
    },
    {
      id: "teaser",
      set: "void",
      enter: "cut",
      hold: 2.2,
      // each slice shows one impossible thing clearly: a cyclist through a lamppost, Pip into a wall, the crack
      montage: [
        { scene: "tiptoe_street", at: "L2:lamppost-1.2", seconds: 3.2 },
        { scene: "lean_wall", at: "L0:hard-1.6", seconds: 2.4 },
        { scene: "the_crack", at: "L0:nothing-1.0", seconds: 4.0 },
      ],
      overlays: [
        { type: "teaser", at: "L0:nothing", until: "L0.end+0.3", text: "1 in 100", sub: "nothing stays where you put it" },
        { type: "title", at: "L1.end", until: "end", kicker: "What if everything could", line: "Pass Through Walls?", highlight: "WALLS" },
      ],
      hooks: [{ type: "glitch", at: "L1:you", dur: 0.12 }],
      sfx: [
        { at: "L0:nothing", src: "sfx/impact.wav", volume: 0.35 },
        { at: "L1:you-0.35", src: "sfx/riser.wav", volume: 0.45 },
        { at: "L1:you", src: "sfx/glitch.wav", volume: 0.35 },
      ],
      lines: [N("Today, nothing in the world stays where you put it."), N("And before Theo's train leaves, that includes *you*.")],
    },
    {
      id: "sting",
      set: "void",
      setProps: { rings: false },
      enter: "ripple",
      chrome: false,
      lines: [],
      minSeconds: 2.5,
      overlays: [{ type: "logoSting", at: 0 }],
      sfx: [{ at: 0.3, src: "sfx/ripple.wav", volume: 0.5 }],
    },
    {
      id: "rule",
      set: "void",
      enter: "ripple",
      lines: [],
      minSeconds: 3.8,
      actors: [
        {
          id: "pip",
          look: "pip",
          keys: [
            { at: 0, x: 1610, y: 880, scale: 1.15, pose: "stand", expr: "neutral", facing: -1 },
            { at: 1.2, pose: "shrug", expr: "smirk" },
            { at: 2.4, pose: "point", expr: "happy" },
          ],
        },
      ],
      overlays: [{ type: "ruleCard", at: 0.15, until: "end", rule: "Solid Things:", oldValue: "ALWAYS SOLID", newValue: "1 IN 100", number: 5 }],
      ripples: [{ at: 1.3, x: 1610, y: 700, scale: 0.65, flat: false }],
      sfx: [
        { at: 1.2, src: "sfx/impact.wav", volume: 0.5 },
        { at: 1.35, src: "sfx/ripple.wav", volume: 0.45 },
      ],
    },

    /* ============================================================ CHAPTER 1: ONE IN A HUNDRED */
    chapter("ch1", 1, "One in a Hundred", "Walls only mostly work."),
    {
      id: "rule_explain",
      ...STAGE.rule_explain,
      // retention beats (punch-ins on the stressed words, speed lines on runs)
      hooks: [
        { type: "punch", at: "L0:mostly", zoom: 1.1, dur: 0.9 },
        { type: "punch", at: "L3:through", zoom: 1.08, dur: 1 },
        { type: "punch", at: "L7:hundred", zoom: 1.1, dur: 1.2 },
      ],
      set: "void",
      hud: hud("08:02 AM", 118, 119),
      overlays: [
        { type: "stamp", at: "L0:mostly", until: "L1-0.1", text: "MOSTLY", color: "mint", x: 1300, y: 380, rot: -6 },
        { type: "diagram", name: "waveSplit", at: "L2", until: "L8.end", beats: { hit: "L3:wall", through: "L3:through", name: "L4:tunnelling", atoms: "L6:atoms", hundred: "L7:hundred" } },
      ],
      sfx: [
        { at: "L0:mostly", src: "sfx/pop.wav", volume: 0.4 },
        { at: "L3:through", src: "sfx/ripple.wav", volume: 0.4 },
        { at: "L7:hundred", src: "sfx/impact.wav", volume: 0.45 },
      ],
      lines: [
        N("Here is the rule. Today, walls only *mostly* work."),
        N("In real physics, tiny particles don't always stop when they hit a wall."),
        N("An electron isn't really a little ball. It behaves more like a wave."),
        N("When that wave hits a thin wall, part of it bounces back, and part leaks *through*."),
        N("It's called quantum tunnelling. It's real, and the phone in your pocket depends on it."),
        N("For something as big as your hand, the odds are almost nothing."),
        N("One chance in a number with as many zeroes as there are atoms in your hand."),
        N("Today, it's one in a *hundred*."),
        N("Every time something hits something hard, one time in a hundred, it goes through."),
      ],
    },
    {
      id: "ear_floor",
      ...STAGE.ear_floor,
      set: "void",
      hud: hud("08:05 AM", 115, 118),
      sfx: [{ at: "L1:keys", src: "sfx/pop.wav", volume: 0.35 }],
      lines: [{ speaker: "npc_b", text: "Oh! Goodness me!" }, N("And somewhere below your floor, Mrs. Okafor has just found your keys.")],
    },

    /* ============================================================ CHAPTER 2: EVERYONE TIPTOES */
    chapter("ch2", 2, "Everyone Tiptoes", "A city learning the rule the hard way."),
    {
      id: "okafor_door",
      ...STAGE.okafor_door,
      set: "void",
      hud: hud("08:10 AM", 110, 115),
      ambience: "room",
      sfx: [{ at: "L1:keys", src: "sfx/reveal.wav", volume: 0.35 }],
      lines: [
        N("Mrs. Okafor opens her door holding a bowl of soup."),
        N("Theo's keys are at the bottom, under the carrots."),
        { speaker: "npc_b", text: "They came through my ceiling, dear. It has been a very strange morning." },
      ],
    },
    {
      id: "tiptoe_street",
      ...STAGE.tiptoe_street,
      // retention beats (punch-ins on the stressed words, speed lines on runs)
      hooks: [
        { type: "punch", at: "L1:gone", zoom: 1.14, dur: 1 },
        { type: "punch", at: "L2:lamppost", zoom: 1.1, dur: 1 },
        { type: "punch", at: "L3:tiptoes", zoom: 1.08, dur: 1 },
      ],
      set: "void",
      hud: hud("08:40 AM", 80, 110),
      ambience: "city",
      sfx: [
        { at: "L1:kicks", src: "sfx/thud.wav", volume: 0.35 },
        { at: "L1:Off", src: "sfx/knock.wav", volume: 0.45 },
        { at: "L1:Off#2", src: "sfx/knock.wav", volume: 0.45 },
        { at: "L1:gone", src: "sfx/ripple.wav", volume: 0.5 },
        { at: "L2:lamppost", src: "sfx/ripple.wav", volume: 0.45 },
        { at: "L3:tiptoes", src: "sfx/pop.wav", volume: 0.3 },
      ],
      lines: [
        N("Outside, the whole street is learning the rule the hard way."),
        N("A kid kicks a football at a wall. Off. Off. Then *gone*."),
        N("A cyclist hits a lamppost and comes out the other side, still pedalling."),
        N("So the city learns fast. Nobody slams a door. Nobody stamps. Everyone *tiptoes*."),
      ],
    },
    {
      id: "lean_wall",
      ...STAGE.lean_wall,
      // retention beats (punch-ins on the stressed words, speed lines on runs)
      hooks: [
        { type: "punch", at: "L0:hard", zoom: 1.12, dur: 1 },
      ],
      set: "void",
      hud: hud("08:52 AM", 68, 80),
      ambience: "city",
      sfx: [{ at: "L0:hard+0.1", src: "sfx/ripple.wav", volume: 0.6 }],
      lines: [N("You stop to catch your breath and lean on a wall. A little too *hard*.")],
    },
    {
      id: "stranger_room",
      ...STAGE.stranger_room,
      set: "void",
      hud: hud("08:52 AM", 68),
      ambience: "room",
      hooks: [{ type: "shake", at: 0.3, dur: 0.35, amp: 10 }],
      sfx: [
        { at: 0.3, src: "sfx/thud.wav", volume: 0.6 },
        { at: "L1:agree", src: "sfx/pop.wav", volume: 0.3 },
      ],
      lines: [N("You land on your back in a stranger's living room."), N("A man on the sofa lowers his newspaper. You both agree not to mention it.")],
    },
    {
      id: "theo_call",
      ...STAGE.theo_call,
      set: "void",
      hud: hud("09:15 AM", 45, 68),
      ambience: "city",
      ambienceOut: "L3:cracking",
      hooks: [
        { type: "punch", at: "L0:rings", zoom: 1.08, dur: 1 },
        { type: "speedlines", at: "L2:runs", until: "L2.end" },
        // it rings until Pip answers, then the call runs while Theo talks
        { type: "insert", at: "L0:rings", until: "L1.end+0.1", shot: "phone", screen: "call", title: "THEO", answer: "L1-0.35", tone: "day" },
        { type: "punch", at: "L3:glass", zoom: 1.14, dur: 0.7 },
        { type: "glitch", at: "L3:glass", dur: 0.18 },
      ],
      musicDips: [{ at: "L3:glass", until: "end", level: 0, fall: 0.05 }],
      sfx: [
        { at: "L0:rings", src: "sfx/phone-ring.wav", volume: 0.3, until: "L1-0.35" },
        { at: "L3:glass", src: "sfx/sting.wav", volume: 0.6 },
      ],
      hold: 0.8,
      lines: [
        N("Nine fifteen. The station is ten minutes away. Your phone rings."),
        { speaker: "npc_a", text: "You're late, and I can't miss this train. I'm coming to you." },
        N("So Theo runs toward you, dragging his whole life in one suitcase."),
        N("That's when the air in front of you makes a sound like cracking *glass*."),
      ],
    },

    /* ============================================================ THE CRACK (3D) */
    {
      id: "the_crack",
      ...STAGE.the_crack,
      set: "void",
      chapter: "The Crack",
      hud: hud("09:20 AM", 40, 45),
      ambience: "wind",
      ripples: [{ at: "L7:out", x: 700, y: 560, scale: 0.9, flat: false }],
      overlays: [{ type: "diagram", name: "falseVacuum", at: "L1", until: "L4.end+0.2", beats: { marble: "L2:marble", never: "L3:never", slip: "L4:trillion" } }],
      hooks: [
        { type: "burst", at: "L7:shatters", x: 820, y: 520, kind: "glass", count: 40, scale: 1.2 },
        { type: "glitch", at: "L7:shatters", dur: 0.4 },
        { type: "shake", at: "L7:shatters", dur: 0.6, amp: 14 },
        { type: "flash", at: "L7:shatters+0.05", dur: 0.3 },
      ],
      musicDips: [{ at: "L4.end", until: "L5:begins", level: 0.05 }],
      sfx: [
        { at: "L0:nothing", src: "sfx/reveal.wav", volume: 0.4 },
        { at: "L4:trillion", src: "sfx/glitch.wav", volume: 0.3 },
        { at: "L7:out", src: "sfx/ripple.wav", volume: 0.5 },
        { at: "L7:shatters", src: "sfx/impact.wav", volume: 0.7 },
      ],
      lines: [
        N("Hanging above the road is a crack. Not in a wall. In *nothing*."),
        N("Some physicists think our whole universe might be sitting behind a wall too."),
        N("Like a marble resting in a little dent, right next to a cliff."),
        N("The odds of it tunnelling out are so small it may never happen."),
        N("Not in a trillion lifetimes of the universe."),
        N("This is where real physics stops, and our what-if *begins*."),
        N("Today, even the universe gets one chance in a hundred."),
        N("Your ripple pulses out, the way it always does. And it *shatters*."),
      ],
    },

    /* ============================================================ THE TEAR (the Rift look) */
    {
      id: "tear",
      ...STAGE.tear,
      set: "void",
      enter: "cut",
      ambience: "storm",
      hooks: [
        { type: "shake", at: "L2:rips", dur: 0.9, amp: 12 },
        { type: "punch", at: "L7:open", zoom: 1.15, dur: 1.3 },
        { type: "glitch", at: 0, dur: 0.35 },
        { type: "glitch", at: "L1:happen", dur: 0.3 },
        { type: "letterbox", at: "L7:open", until: "end" },
      ],
      musicDips: [{ at: 0, until: "L2:rips-0.1", level: 0.05 }],
      sfx: [
        { at: 0.02, src: "sfx/glitch.wav", volume: 0.45 },
        { at: "L1:happen", src: "sfx/glitch.wav", volume: 0.4 },
        { at: "L2:rips", src: "sfx/thunder.wav", volume: 0.7 },
        { at: "L4:Skyscrapers", src: "sfx/whoosh.wav", volume: 0.35 },
        { at: "L5:turns", src: "sfx/whoosh.wav", volume: 0.5 },
        { at: "L7:open", src: "sfx/sting.wav", volume: 0.6 },
      ],
      lines: [
        N("Wait."),
        N("That wasn't supposed to happen."),
        N("The crack rips open, taller than a house."),
        N("And through it, you see places that shouldn't exist."),
        N("Skyscrapers floating loose in a golden sky. A city under a moon stuck at three in the morning."),
        N("The wind turns. Everything on the street starts sliding toward the tear."),
        N("Including Theo. His suitcase drags him across the road like a kite."),
        N("And inside the tear, two enormous eyes *open*."),
      ],
    },
    {
      id: "the_split",
      ...STAGE.the_split,
      set: "void",
      chapter: "The Split",
      ambience: "storm",
      hooks: [
        { type: "letterbox", at: 0, until: "end" },
        { type: "freeze", at: "L3:tear", dur: 0.3 },
        { type: "lightning", at: "L3:tear+0.05" },
      ],
      musicDips: [{ at: "L3:tear-0.05", until: "L3:tear+0.4", level: 0.1, fall: 0.05 }],
      sfx: [
        { at: "L0:halfway", src: "sfx/thunder.wav", volume: 0.5 },
        { at: "L1:Theo", src: "sfx/impact.wav", volume: 0.55 },
        { at: "L3:run", src: "sfx/whoosh.wav", volume: 0.5 },
        { at: "L3:tear", src: "sfx/impact.wav", volume: 0.8 },
        { at: "L3:tear+0.05", src: "sfx/reveal.wav", volume: 0.5 },
        { at: "L5:through", src: "sfx/ripple.wav", volume: 0.5 },
      ],
      lines: [
        N("Something made of broken shadows drags itself halfway into your street."),
        N("It reaches for the nearest thing that's moving. Theo."),
        N("You are not a fighter. You're the one who asks *why*."),
        N("You run anyway. You shove Theo clear, and hit the edge of the *tear*."),
        N("Remember what a wave does when it hits a wall?"),
        N("Part of it bounces back. And part of it goes *through*."),
      ],
    },
    {
      id: "flint_born",
      ...STAGE.flint_born,
      set: "void",
      ambience: "storm",
      hooks: [
        { type: "letterbox", at: 0, until: "end" },
        { type: "flash", at: "L2:Gold", dur: 0.3, color: "#FFD27A" },
      ],
      sfx: [
        { at: 0.02, src: "sfx/whoosh.wav", volume: 0.5 },
        { at: "L1-0.05", src: "sfx/whoosh.wav", volume: 0.5 },
        { at: "L1", src: "sfx/riser.wav", volume: 0.5 },
        { at: "L2:Gold", src: "sfx/reveal.wav", volume: 0.6 },
        { at: "L3:cape-0.2", src: "sfx/whoosh.wav", volume: 0.4 },
        { at: "L4:splinter", src: "sfx/sting.wav", volume: 0.45 },
        { at: "L5", src: "sfx/impact.wav", volume: 0.8 },
        { at: "L6:Flint", src: "sfx/impact.wav", volume: 0.6 },
      ],
      lines: [
        N("The part of you that bounced back is lying on the road. Still you."),
        N("The part that went through comes back *changed*."),
        N("Gold where you're coral. Sharp where you're round."),
        N("A strip of that violet sky becomes a cape."),
        N("And a splinter of the crack becomes a *blade*."),
        { speaker: "flint", text: "Relax. I'm the half of you that doesn't stop to think." },
        N("His name is Flint."),
        N("And he's already grinning."),
      ],
    },

    /* ============================================================ THE FIGHT */
    {
      id: "the_fight",
      ...STAGE.the_fight,
      set: "void",
      chapter: "The Fight",
      ambience: "storm",
      hooks: [{ type: "letterbox", at: 0, until: "end" }],
      sfx: [
        { at: "L0:slams", src: "sfx/impact.wav", volume: 0.7 },
        { at: "L0:flips", src: "sfx/whoosh.wav", volume: 0.5 },
        { at: "L0:strikes", src: "sfx/impact.wav", volume: 0.55 },
        { at: "L1:Once", src: "sfx/impact.wav", volume: 0.5 },
        { at: "L1:Twice", src: "sfx/impact.wav", volume: 0.5 },
        { at: "L3:Off", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L3:Off#2", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L3:Off#3", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L3:Through", src: "sfx/ripple.wav", volume: 0.55 },
      ],
      musicDips: [{ at: "L3", until: "L4.end", level: 0.12 }],
      lines: [
        N("The creature slams the road. Flint flips off a car roof and strikes."),
        N("Once. Twice. Sparks skid off its armour."),
        N("Nothing. That shell is far too thick to cut from the outside."),
        N("Then you watch a pebble bounce off a lamppost. Off. Off. Off. *Through*."),
        N("One in a hundred. You do the maths before you can stop yourself."),
        { speaker: "pip", text: "Don't cut it! Hit it a hundred times! One of them goes through!" },
        { speaker: "flint", text: "Now *that's* my kind of science." },
      ],
    },
    {
      id: "swing73",
      ...STAGE.swing73,
      set: "void",
      ambience: "storm",
      hooks: [
        { type: "letterbox", at: 0, until: "L4" },
        { type: "freeze", at: "L1:through", dur: 0.25 },
        { type: "flash", at: "L3:cracks", dur: 0.35 },
      ],
      musicDips: [{ at: "L4:stops", until: "L5", level: 0.2 }],
      ambienceOut: "L4:stops",
      sfx: [
        ...[0.15, 0.55, 0.95, 1.35, 1.75, 2.15, 2.55, 2.95].map((d) => ({ at: `L0+${d}`, src: "sfx/impact.wav", volume: 0.3 })),
        { at: "L1:through", src: "sfx/reveal.wav", volume: 0.7 },
        { at: "L1:through+0.02", src: "sfx/impact.wav", volume: 0.8 },
        { at: "L3:cracks", src: "sfx/thunder.wav", volume: 0.7 },
        { at: "L4:thud", src: "sfx/thud.wav", volume: 0.8 },
        { at: "L5:humming", src: "sfx/riser.wav", volume: 0.3 },
      ],
      lines: [
        N("He swings faster than you can count. Ten. Thirty. Sixty."),
        N("On swing seventy-three, the blade doesn't hit the shell. It slides *through* it."),
        N("Straight into the glowing heart."),
        N("The creature cracks apart and drags itself, roaring, back into the tear."),
        N("The wind stops. The bus drops back onto its wheels with a *thud*."),
        N("But the tear doesn't close. It hangs over the street, humming."),
      ],
    },

    /* ============================================================ THE CHOICE */
    {
      id: "the_choice",
      ...STAGE.the_choice,
      set: "void",
      chapter: "The Choice",
      ambience: "wind",
      overlays: [{ type: "question", at: "L5", until: "L5.end+0.3", text: "Keep yourself whole, or close the door?" }],
      hooks: [{ type: "insert", at: "L6", until: "L6.end+0.2", shot: "phone", screen: "message", title: "TRAIN · 10:00", text: "Platform 2 · departs in 16 min", tone: "day" }],
      musicDips: [{ at: "L5", until: "L5.end+0.3", level: 0.35 }],
      sfx: [
        { at: "L1:more", src: "sfx/sting.wav", volume: 0.4 },
        { at: "L6", src: "sfx/tick.wav", volume: 0.4 },
      ],
      lines: [
        N("You stand next to Flint. Same height. Same grin. Nothing else alike."),
        N("Inside the tear, more eyes are opening. That thing wasn't the only one."),
        { speaker: "flint", text: "While it's open, they'll keep coming." },
        { speaker: "flint", text: "Someone has to hold the door from the other side." },
        N("If he goes through and it seals, half of you stays over there. For good."),
        N("Keep yourself whole, or close the door on half of you?"),
        N("And Theo's train leaves in sixteen minutes."),
      ],
    },
    {
      id: "goodbye",
      ...STAGE.goodbye,
      set: "void",
      ambience: "wind",
      ambienceOut: "L3:star",
      sfx: [
        { at: "L2:raises", src: "sfx/reveal.wav", volume: 0.5 },
        { at: "L3:seals", src: "sfx/whoosh.wav", volume: 0.5 },
        { at: "L3:star", src: "sfx/sting.wav", volume: 0.55 },
      ],
      lines: [
        N("You already know what he'd do. Because it's what you would do."),
        { speaker: "pip", text: "One in a hundred. Keep swinging." },
        N("Flint steps back into the light and raises his blade."),
        N("The tear seals into one bright star over your street."),
      ],
    },

    /* ============================================================ THE STATION (3D) */
    {
      id: "platform",
      ...STAGE.platform,
      // retention beats (punch-ins on the stressed words, speed lines on runs)
      hooks: [
        { type: "speedlines", at: 0.1, until: "L0:spare" },
      ],
      set: "void",
      hud: hud("09:59 AM", 1, 40),
      ambience: "city",
      sfx: [
        { at: "L0:hand", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L1:safe", src: "sfx/reveal.wav", volume: 0.4 },
      ],
      lines: [
        N("You reach the station with one minute to spare and hand Theo his keys."),
        N("They still smell of Mrs. Okafor's soup. His deposit is safe."),
        { speaker: "npc_a", text: "Your friend with the sword. He had your laugh." },
      ],
    },
    {
      id: "alone",
      ...STAGE.alone,
      // retention beats (punch-ins on the stressed words, speed lines on runs)
      hooks: [
        { type: "punch", at: "L2:somewhere", zoom: 1.12, dur: 1.4 },
      ],
      set: "void",
      hud: hud("10:00 AM"),
      ambience: "city",
      overlays: [
        { type: "teaser", at: "L1:gravity-0.6", until: "L1:nobody-0.6", text: "The floating city", sub: "the day gravity switched off" },
        { type: "teaser", at: "L1:nobody-0.5", until: "L1.end+0.3", text: "The citadel", sub: "the night nobody slept" },
      ],
      musicDips: [{ at: "L3", until: "L3.end+0.5", level: 0.3 }],
      sfx: [
        { at: "L1:gravity", src: "sfx/whoosh.wav", volume: 0.35 },
        { at: "L1:nobody", src: "sfx/whoosh.wav", volume: 0.35 },
        { at: "L2:somewhere", src: "sfx/reveal.wav", volume: 0.5 },
      ],
      lines: [
        N("And now you know why those places looked familiar."),
        N("A city where gravity switched off. A city where nobody ever slept."),
        N("Every rule you ever bent didn't snap back. It went *somewhere*."),
        N("And now, half of you lives there."),
      ],
    },

    /* ============================================================ RIPPLE REPORT + THE CHANNEL'S TWO SIDES */
    {
      id: "report",
      set: "void",
      enter: "ripple",
      chapter: "Ripple Report",
      overlays: [{ type: "diagram", name: "reportTunnel", at: 0.1, until: "end", beats: { sun: "L1:Sun", fuse: "L3:tunnel", phone: "L4:phone's", waves: "L5:split", leak: "L5:leaks", ours: "L6:ours" } }],
      sfx: [
        { at: "L1:Sun", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L4:phone's", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L5:split", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L3:tunnel+1.3", src: "sfx/reveal.wav", volume: 0.3 },
        { at: "L5:leaks+1.0", src: "sfx/ripple.wav", volume: 0.35 },
        { at: "L6:ours", src: "sfx/impact.wav", volume: 0.4 },
      ],
      lines: [
        N("Ripple Report. Here's the part that's real."),
        N("Quantum tunnelling is the reason the Sun shines."),
        N("The Sun's core isn't hot enough to push protons together the normal way."),
        N("They fuse because, now and then, they tunnel through the barrier between them."),
        N("Your phone's memory works the same way, pushing electrons through a thin wall."),
        N("And waves really do split at a barrier. Part bounces back, part leaks through."),
        N("The portal, the monster and the twin with a sword? That part is *ours*."),
      ],
    },
    {
      id: "reveal",
      set: "void",
      enter: "cut",
      overlays: [{ type: "diagram", name: "channelReveal", at: 0.05, until: "end", beats: { crack: "L0:two", welcome: "L1:Ripple", pip: "L2:Pip", flint: "L3:Flint" } }],
      sfx: [
        { at: "L0:two", src: "sfx/glitch.wav", volume: 0.45 },
        { at: "L1:Ripple", src: "sfx/sting.wav", volume: 0.55 },
        { at: "L2:Pip", src: "sfx/ripple.wav", volume: 0.4 },
        { at: "L3:Flint", src: "sfx/impact.wav", volume: 0.45 },
      ],
      lines: [
        N("Because from today, this channel has two sides."),
        N("Welcome to Ripple and Rift."),
        N("On this side, Pip bends the rules of our world."),
        N("On the other, Flint fights through the realms those broken rules built."),
      ],
    },
    {
      id: "vote",
      set: "void",
      enter: "cut",
      overlays: [{ type: "diagram", name: "realmVote", at: 0.05, until: "end", beats: { a: "L1", b: "L2", c: "L3", vote: "L4:Vote" } }],
      sfx: [
        { at: "L1", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L2", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L3", src: "sfx/pop.wav", volume: 0.35 },
      ],
      lines: [
        N("So where do we go next? You choose."),
        N("Option A: Flint enters the floating city where gravity died."),
        N("Option B: Flint storms the citadel where nobody ever sleeps."),
        N("Option C: Pip stays here and finds out what happens if your age runs backwards."),
        N("Vote in the comments, and we'll build the winning world next."),
      ],
    },
    {
      id: "end",
      set: "void",
      enter: "ripple",
      chrome: false,
      hold: 2.5,
      overlays: [{ type: "diagram", name: "duoEnd", at: 0.05, until: "end", beats: { tag: "L0:Change" } }],
      lines: [N("Change the rules. Survive the realms.")],
    },
  ],
};
