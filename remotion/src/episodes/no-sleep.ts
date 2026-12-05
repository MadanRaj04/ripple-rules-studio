import type { EpisodeSpec, SceneSpec } from "../engine/types";

/**
 * EP 03 (long form, ~10 min) — What If Nobody Ever Needed Sleep?
 *
 * Story: stories/ep03-no-sleep/ (script.md v3.1, approved 2026-12-05; README.md has the loop map,
 * the plants and payoffs, the continuity ledger with every in-scene clock, and the honesty notes).
 * Written with references/story-loop.md v2.1: six domino-chained scene loops, two spoken questions.
 *
 * STATUS: narration only. The lines are final and voiced; staging (sets, actors, props, overlays,
 * word-anchored actions) is the next pass. Scenes on "void" are interiors that need a set or a
 * stage3d room (office, tram, bus, brain diagram, news studio). Keep every line in step with
 * script.md: edit both, and re-voice (voice.mjs caches by text, so only changed lines re-voice).
 *
 * Science (see the README's honesty notes): glymphatic clearance in sleeping mice ~60% wider gaps
 * (Xie 2013); amygdala ~60% more reactive after one sleepless night (Yoo 2007); adenosine builds
 * while awake and caffeine blocks its receptors; Randy Gardner 1964, ~264 h awake, slept ~14 h 40 min;
 * dolphins' unihemispheric sleep; city robins singing at night (Fuller 2007).
 */

const chapter = (id: string, n: number, title: string, sub: string): SceneSpec => ({
  id,
  set: "void",
  setProps: { rings: false },
  enter: "ripple",
  chapter: title,
  lines: [],
  minSeconds: 3.4,
  overlays: [{ type: "chapter", at: 0, until: "end", number: n, title, sub }],
  sfx: [
    { at: 0.05, src: "sfx/whoosh.wav", volume: 0.5 },
    { at: 0.35, src: "sfx/impact.wav", volume: 0.5 },
  ],
});
const hud = (primary: string, tag?: string) => ({ primary, tag });

export const noSleep: EpisodeSpec = {
  id: "no-sleep",
  title: "What If Nobody Ever Needed Sleep?",
  // The channel narrator, as EP02: the designed "explainer" voice on accelerated VoxCPM2, no stretching.
  voice: { provider: "voxcpm", ref: "voices/explainer", seed: 7, sentencePause: 0.5 },
  lineGap: 0.9,
  voiceVolume: 0.8,
  music: {
    volume: 0.32,
    duck: 0.5,
    beds: [
      { from: "awake", src: "music/curious.wav" },
      { from: "ch2", src: "music/wander.wav" },
      { from: "ch3", src: "music/pad.wav" },
      { from: "ch4", src: "music/danger.wav" },
      { from: "news", src: "music/countdown.wav", fade: 0.8 },
      // the world falls asleep: the music stops under "still", then the resolve bed wakes with you
      { from: "midnight", src: null, fade: 1.5 },
      { from: "wake", src: "music/resolve.wav", fade: 4 },
    ],
  },
  captions: true,
  progress: true,
  scenes: [
    {
      id: "awake",
      set: "bedroom",
      setProps: { tod: "night" }, grade: "night", hud: hud("HOURS AWAKE 20", "3:00 AM"),
      lines: [
        "It's three a.m. In six hours, you have the job interview you've waited two years for.",
        "You've been lying here in the dark for four hours, wide awake.",
        "And you're not nervous. You're not even tired. You feel... *perfect*.",
      ],
    },
    {
      id: "window",
      set: "street",
      setProps: { tod: "night" }, grade: "night", hud: hud("HOURS AWAKE 20", "3:05 AM"),
      lines: [
        "You open the curtains, expecting a dark, sleeping street.",
        "Every light in the city is *on*.",
        "Your neighbour is mowing his lawn. At three in the *morning*.",
        "At midnight, every person on Earth stopped needing sleep. All at the same *second*.",
      ],
    },
    {
      id: "teaser",
      set: "void",
      enter: "cut",
      lines: [
        "Eight extra hours a day, for everyone. Forever.",
        "Seven days from now, you'll find out what those hours were really *for*.",
        "And a single clock will force the hardest choice of your life.",
      ],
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
      enter: "ripple", hud: hud("DAY 1 / 7", "12:01 AM"),
      lines: [
        "Here is the rule. From now on, nobody on Earth ever feels *tired*.",
        "You used to sleep through a third of your life. About twenty-six years, with your eyes closed.",
        "Now you get all of it back. Eight free hours, every single day.",
        "You make a list. Learn guitar. Write a book. Finally get fit.",
      ],
    },

    chapter("ch1", 1, "The Job", "Eight free hours. Whose are they?"),
    {
      id: "interview",
      set: "void",
      hud: hud("DAY 1 / 7", "9:00 AM"),
      lines: [
        "Nine a.m. This job means the rent paid, and a flat of your own at last.",
        "The manager smiles. \"Since nobody gets tired anymore, we've made the interview a little longer.\"",
        "It lasts six *hours*.",
        "Then she shakes your hand. You got the job.",
      ],
    },
    {
      id: "contract",
      set: "void",
      hud: hud("DAY 1 / 7", "3:00 PM"),
      lines: [
        "She slides the contract across the desk. Your shift is four p.m. to eight a.m.",
        "Sixteen hours. Every *day*.",
        "\"Nobody sleeps now,\" she says. \"So nobody needs to go home.\"",
        "The world didn't give you eight free hours. It gave them to your *boss*.",
      ],
    },
    {
      id: "birthday",
      set: "void",
      hud: hud("DAY 1 / 7", "3:10 PM"),
      lines: [
        "And your first shift starts tonight. The night of Theo's birthday dinner.",
        "Theo has been your best friend since you were eleven. You promised you'd be there.",
        "You type, \"Sorry. New job.\" He replies, \"It's fine. Next week.\"",
        "It doesn't *sound* fine.",
      ],
    },

    chapter("ch2", 2, "The City That Never Sleeps", "Three a.m. is rush hour"),
    {
      id: "rush",
      set: "street",
      setProps: { tod: "night" }, grade: "night", hud: hud("DAY 2 / 7", "3:00 AM"),
      lines: [
        "Every company on Earth made the same deal as yours. So the whole city works through the night.",
        "Three a.m. is now rush hour.",
        "The gym is full at midnight. The bakery never closes. Dogs get walked five times a night.",
        "And rush hour needs coffee. Nobody's tired, but the queue goes round the *block*.",
        "Without mornings, coffee is the only way to tell when your day has started.",
      ],
    },
    {
      id: "nightbus",
      set: "street",
      setProps: { tod: "night" }, grade: "night", hud: hud("DAY 2 / 7", "3:20 AM"),
      lines: [
        "Theo's night bus goes past. For years, he was the only one awake at this hour.",
        "He always drives the last bus of the night, so nobody gets left behind.",
      ],
    },
    {
      id: "cat",
      set: "bedroom",
      setProps: { tod: "day" }, hud: hud("DAY 2 / 7", "8:00 AM"),
      lines: [
        "When you get home at eight, only one of you still sleeps.",
        "The rule only changed humans. The cat still sleeps sixteen hours a day.",
        "Its paws twitch. It's *dreaming*.",
        "You try to remember your last dream. You can't.",
      ],
    },
    {
      id: "grid",
      set: "rooftop",
      setProps: { tod: "night" }, grade: "night", hud: hud("DAY 2 / 7", "3:00 AM"),
      lines: [
        "And a city that never stops never switches off. Not the offices. Not the signs. Not one streetlight.",
        "Power stations were built for a world that switched off at night.",
        "Now they run flat out, all night, every night. Something has to give.",
        "The stars are gone. The sky just glows orange.",
        "Under the streetlights, robins start singing at three a.m. They think it's dawn. Every night.",
      ],
    },
    {
      id: "blackouts",
      set: "void",
      hud: hud("DAY 3 / 7", "6:00 PM"),
      lines: [
        "On day three, the power company gives up keeping everything on.",
        "Every district will go dark for one hour a night, taking turns.",
        "Yours is tonight at nine. Your office shuts at eight forty-five, so nobody gets stuck inside.",
        "For the first time all week, you have one free hour.",
        "You text Theo. \"I'm free tonight. I'll be there at twenty past nine.\"",
        "He sends back one word. \"Fine.\"",
      ],
    },

    chapter("ch3", 3, "One Free Hour", "Sixty minutes to win back a friend"),
    {
      id: "tram",
      set: "street",
      setProps: { tod: "night" }, grade: "night", hud: hud("DAY 3 / 7", "8:50 PM"),
      lines: [
        "Eight fifty. You have one hour, and one best friend to win back.",
        "You hop on the tram to Theo's. It's twenty minutes. You'll even be early.",
        "You're two stops away when the clock hits nine.",
        "The lights go out, and the tram stops dead in the dark.",
        "Everyone climbs out. You brace for shouting, panic, car horns.",
        "Instead, it's *quiet*. For the first time in three days.",
        "People stop in the middle of the street, and look up.",
        "The stars are *back*.",
        "You stand there with everyone, much longer than you meant to. Then you walk the last two stops.",
      ],
    },
    {
      id: "doorstep",
      set: "street",
      setProps: { tod: "night" }, grade: "night", hud: hud("DAY 3 / 7", "9:24 PM"),
      lines: [
        "You reach Theo's door four minutes late.",
        "He looks at his watch. \"Four minutes,\" he says. Then he *explodes*.",
        "He says you've cancelled on him for years, and this week was the last straw.",
        "You should say sorry. Instead, you shout back.",
        "You say things you don't even mean. So does he.",
        "Neither of you can remember how it started. Neither of you can stop.",
        "He slams the door. Your best friend isn't speaking to you anymore.",
      ],
    },
    {
      id: "lost",
      set: "street",
      setProps: { tod: "night" }, grade: "night", hud: hud("DAY 3 / 7", "9:40 PM"),
      lines: [
        "You walk away, shaking. You don't even know why you were so angry.",
        "Then, at the corner, you stop. You can't remember the way home.",
        "Your own street. The one you've lived on for three years. It's *gone*.",
      ],
    },

    chapter("ch4", 4, "The Science", "What sleep was really doing"),
    {
      id: "brain",
      set: "void",
      hud: hud("DAY 5 / 7"),
      lines: [
        "By day five, it isn't just you. The whole city is forgetting. And everyone is *angry*.",
        "Fights in shops. Fights on buses. Old friends who suddenly stop speaking.",
        "If nobody needs sleep anymore, why are our brains *breaking*?",
        "Because the rule took away the *tiredness*. Not the *job* sleep was doing.",
        "Every day, your brain cells make waste.",
        "When you sleep, the gaps between them open up, and fluid washes that waste away.",
        "In sleeping mice, scientists watched those gaps open about sixty percent *wider*.",
        "Sleep is also when your brain files the day, moving memories into long-term storage.",
        "And it calms the part of your brain that sounds the alarm.",
        "After just one sleepless night, that alarm reacts about sixty percent more *strongly*.",
        "That's why Theo exploded. That's why you did too.",
        "Your brain is a library with no librarian. And the books are piling up on the *floor*.",
      ],
    },
    {
      id: "adenosine",
      set: "void",
      hud: hud("DAY 5 / 7"),
      lines: [
        "So something else is piling up too. A chemical called adenosine.",
        "Every hour you're awake, it builds up in your brain. It's what used to make you sleepy.",
        "Normally, caffeine keeps you awake by blocking it.",
        "The rule switched off the *feeling*. It didn't stop the chemical.",
        "After five days, it's still *climbing*.",
      ],
    },

    chapter("ch5", 5, "Day Six", "Nobody can switch off"),
    {
      id: "day6",
      set: "street",
      setProps: { tod: "day" }, grade: "alarm", hud: hud("DAY 6 / 7"),
      lines: [
        "Day six. Pilots are grounded. Surgeons stop operating.",
        "Drivers sit at green lights, trying to remember where they were going.",
        "In nineteen sixty-four, a student stayed awake for eleven days for a science fair.",
        "By the end, he was forgetting words and seeing things that *weren't there*.",
        "The whole planet is now on day *six*. And nobody can switch off.",
      ],
    },
    {
      id: "sheep",
      set: "bedroom",
      setProps: { tod: "night" }, grade: "night", hud: hud("DAY 6 / 7", "2:00 AM"),
      lines: [
        "People try everything. Counting sheep. Lullabies. The most boring lecture ever recorded.",
        "Their eyes close. Their brains don't.",
      ],
    },
    {
      id: "news",
      set: "void",
      hud: hud("DAY 7 / 7", "12:00 PM"),
      lines: [
        "Then, at noon on day seven, scientists go on every news channel.",
        "They've been measuring that chemical in volunteers all week.",
        "Sleep was never *gone*. It's been building up behind the rule, like water behind a dam.",
        "And the dam is about to *break*.",
        "Every brain on Earth started this week at the same second.",
        "So every brain will hit its limit at the same second.",
        "Their best guess is tonight. Midnight. Exactly seven days after it began.",
        "Sleep is coming back. For everyone. All at *once*.",
      ],
    },

    chapter("ch6", 6, "Midnight", "Your bed, or your best friend"),
    {
      id: "drop",
      set: "street",
      setProps: { tod: "dusk" }, hud: hud("DAY 7 / 7", "8:00 PM"),
      lines: [
        "That sounds like good news. It *isn't*.",
        "After a week awake, nobody will drift off gently. They'll drop wherever they *are*.",
        "At the wheel. On the stairs. In the middle of the street.",
        "So the city puts every bus on the road, to get people home before midnight.",
        "And you know Theo. He'll be driving the last one.",
      ],
    },
    {
      id: "dilemma",
      set: "void",
      hud: hud("DAY 7 / 7", "11:30 PM"),
      lines: [
        "Eleven thirty p.m. You're at work. Your bed is three kilometres that way.",
        "And Theo's last bus ends its run three kilometres the *other* way.",
        "If he's still at the wheel at midnight...",
        "Your bed, or your best friend? You only have time for one.",
      ],
    },
    {
      id: "run",
      set: "street",
      setProps: { tod: "night" }, grade: "night", hud: hud("DAY 7 / 7", "11:31 PM"),
      lines: [
        "You turn your back on your bed, and you *run*.",
        "Through streets jammed with people racing the other way.",
        "Eleven fifty-eight. Theo's bus pulls into the last stop. Empty.",
        "You hammer on the door, ready for him to shut it in your face.",
      ],
    },
    {
      id: "busdoors",
      set: "street",
      setProps: { tod: "night" }, grade: "night", hud: hud("DAY 7 / 7", "11:58 PM"),
      lines: [
        "The doors open. Theo's hands are still on the wheel, the engine running.",
        "\"I was driving straight to your office,\" he says. \"Soon as the last passenger got off.\"",
        "He kills the engine and checks his watch. \"We're not going to make it home.\"",
        "He points at the bench by the stop. \"*Sit*.\"",
        "He says sorry. You say it too.",
        "Neither of you can remember what the fight was even about.",
        "Up and down the street, cars pull over, hazard lights blinking.",
      ],
    },
    {
      id: "midnight",
      set: "street",
      setProps: { tod: "night" }, grade: "dream", hud: hud("DAY 7 / 7", "12:00 AM"),
      lines: [
        "Midnight. There's no crash. No chaos. The whole city just goes *still*.",
        "The buses are parked. Every engine is off. Eight billion people close their eyes together.",
        "And for the first time in a week, you *dream*.",
      ],
    },
    {
      id: "wake",
      set: "street",
      setProps: { tod: "day" }, grade: "warm", hud: hud("HOURS ASLEEP 14", "2:00 PM"),
      lines: [
        "You wake up fourteen hours later, under Theo's driver cap.",
        "And the whole world is waking up *with* you.",
        "Those eight hours were never free time.",
        "They were the hours your brain spent keeping you... *you*.",
        "Eight extra hours a day sounded like a superpower. It turns out the superpower was *sleep*.",
      ],
    },
    {
      id: "report",
      set: "void",
      enter: "ripple",
      chapter: "Ripple Report",
      lines: [
        "Ripple Report. Here's the part that's real.",
        "That student from nineteen sixty-four? After his eleven days awake, he slept for almost fifteen hours.",
        "And dolphins never fully fall asleep.",
        "They rest one half of their brain at a time, and keep one eye *open*.",
        "So if sleep vanished, what would break first? The power grid, our memories, or our *friendships*?",
        "Tell us in the comments.",
      ],
      hold: 1.2,
      overlays: [
        {
          type: "report",
          at: 0.2,
          until: "end",
          fact: "Randy Gardner stayed awake ~11 days (264 h) in 1964, then slept ~14 h 40 min. Dolphins sleep one brain half at a time.",
          source: "Gardner/Dement 1964 record; unihemispheric slow-wave sleep in dolphins",
          question: "If sleep vanished, what breaks first?",
          options: ["The power grid", "Our memories", "Our friendships"],
        },
      ],
    },
    {
      id: "end",
      set: "void",
      enter: "ripple",
      chrome: false,
      lines: ["Next time: what if you remembered *everything*, and could never forget?"],
      hold: 3,
      overlays: [{ type: "endCard", at: 0.1, until: "end", nextRule: "What if you remembered everything?" }],
    },
  ],
};
