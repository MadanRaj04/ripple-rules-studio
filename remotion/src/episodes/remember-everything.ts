import type { EpisodeSpec, SceneSpec } from "../engine/types";
// .ts extension: the node scripts (voice, music, preflight) load episode files directly
import { STAGE } from "./remember-everything.stage.ts";

/**
 * EP 04 (long form, ~8.5 min) — What If You Remembered Everything?
 *
 * Pays off EP03's end-card tease ("Next time: what if you remembered everything, and could never forget?").
 * Story & locked continuity ledger: stories/ep04-remember-everything/ (script.md v1 + README.md).
 *
 * Staging craft follows every EP03 lesson (references/lessons-learned.md & 3d-qa-checklist.md):
 *  - 24 crisp scenes; staging lives in remember-everything.stage.ts (overhaul 2026-12-10): five new sets
 *    (boardroom, diner, train, apartment, lobby), aimed cameras with depth of field, recall-tag effects
 *    plus 5 bespoke word-keyed visual boards (src/overlays/Memory.tsx), cold-open montage, logo sting,
 *    rule card, and 5 chapter cards.
 *  - Safe face-shot FOVs (44–52 at ~450–620 units; never 28–34 at ~400) so character heads keep clean headroom.
 *  - Hold keys before every yaw turn; actor swaps on seat-height/teleport cuts; decimal offsets on every anchor.
 *  - Bus driver framed outside the windscreen (~950 units, fov 34) and through the open doorway (fov 52).
 *  - Upgraded engine features active: multi-speaker lines (narrator/pip/npc_a/npc_b) with live 3D mouth
 *    animation (`speak`), progressive 3D `visualState.exhaustion`, -14 dB `strictDucking`, `stakesHud`
 *    day/countdown tracker, `DocumentOverlay`, `FactCard`, and 3D `weather` rain + `RippleRing`.
 *
 * Audio: VoxCPM2 multi-speaker voices (see `voice.speakers`), scored cues by ACE-Step 1.5 (`music.beds`).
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

export const rememberEverything: EpisodeSpec = {
  id: "remember-everything",
  title: "What If You Remembered Everything?",
  // VoxCPM2 multi-speaker (accelerated, designed voices): narrator explainer, Pip warm-guy, Theo british-alt, Vance warm-woman
  voice: {
    provider: "voxcpm",
    ref: "voices/explainer",
    seed: 11,
    sentencePause: 0.48,
    // re-rolled takes (the first ones mumbled a word)
    seeds: { "forgetting_curve:4": 41, "bus_run:3": 43 },
    speakers: {
      narrator: { ref: "voices/explainer", seed: 11, speed: 1.0 },
      pip: { ref: "voices/warm-guy", seed: 19, speed: 1.02 },
      // npc_a = Theo, npc_b = Vance (a woman: a woman's voice)
      npc_a: { ref: "voices/british-alt", seed: 23, speed: 0.98 },
      npc_b: { ref: "voices/warm-woman", seed: 31, speed: 0.96 },
    },
  },
  lineGap: 0.8,
  voiceVolume: 0.85,
  strictDucking: true,
  music: {
    volume: 0.28,
    duck: 0.2,
    duckDb: -14,
    // Scored cues (scripts/music-score.mjs: ACE-Step 1.5 on the local GPU), one per stretch, each made to its length:
    // nerves and wonder, swagger, the catch, the diner, the fight, overload, the warning, silence, the run, the win, calm.
    beds: [
      { from: "pitch", src: "episodes/remember-everything/music/pitch.wav", prompt: "Nervous morning before a big pitch: soft ticking pulse, felt piano, airy pad, 92 BPM, building to a shimmering moment of wonder as something switches on in the mind, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 92 },
      { from: "rule", src: "episodes/remember-everything/music/rule.wav", prompt: "Confident superpower swagger: plucked marimba, glassy mallets, snappy light kit, warm bass, 108 BPM, playful and pleased with itself, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 108 },
      { from: "hallway_catch", src: "episodes/remember-everything/music/hallway_catch.wav", volume: 0.9, prompt: "Awkward office tension: muted pizzicato strings, sparse upright bass, uneasy pauses, 90 BPM, the mood souring, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 90 },
      { from: "theo_porch", src: "episodes/remember-everything/music/theo_porch.wav", prompt: "Rainy night in a cosy diner with an old friend: lo-fi electric piano, soft brushed drums, warm bass, 78 BPM, comfortable, slowly turning bittersweet, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 78 },
      { from: "door_slam", src: "episodes/remember-everything/music/door_slam.wav", volume: 0.85, prompt: "A painful falling-out between best friends: solo piano and cello, slow 66 BPM, sad and quiet, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 66, key: "A minor", fade: 1.5 },
      { from: "clutter_street", src: "episodes/remember-everything/music/clutter_street.wav", volume: 1.15, prompt: "Sensory overload on a packed morning train: layered ticking arpeggios and clicks stacking up, 118 BPM, busy, cluttered, anxious and building, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 118 },
      { from: "ultimatum", src: "episodes/remember-everything/music/ultimatum.wav", volume: 1.1, prompt: "A cold final warning: low drone, sparse heartbeat kick, distant strings, 70 BPM, ominous and still, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 70, key: "D minor" },
      { from: "flat_curtains", src: "episodes/remember-everything/music/flat_curtains.wav", prompt: "Alone in a silent apartment at night: sparse piano, soft rain texture, gentle tape warble like an old memory, 72 BPM, introspective, ending on a quiet revelation, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 72, fade: 1.2 },
      { from: "bus_run", src: "episodes/remember-everything/music/bus_run.wav", volume: 1.2, prompt: "Running for the bus in the rain to say sorry: urgent staccato strings, driving toms, pulsing bass, 132 BPM, desperate and hopeful, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 132, key: "E minor", fade: 0.6 },
      { from: "boardroom", src: "episodes/remember-everything/music/boardroom.wav", volume: 1.1, prompt: "Countdown to the big meeting: ticking clock, rising strings, 110 BPM, tense, then resolving into a confident uplifting win, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 110 },
      { from: "morning_after", src: "episodes/remember-everything/music/morning_after.wav", prompt: "Calm sunlit morning, a quiet head at last: gentle acoustic guitar and soft piano, then a light playful outro with plucks and claps, 96 BPM, warm and resolved, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 96, fade: 4 },
    ],
  },
  captions: true,
  progress: true,
  scenes: [
    /* ============================================================ COLD OPEN: PITCH (3D Office · 8:00 AM) */
    {
      id: "pitch",
      ...STAGE.pitch,
      set: "void",
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "8:00 AM · RECALL 100%", tone: "calm" },
      ripples: [{ at: "L4:freeze", x: 1120, y: 540, scale: 0.72, flat: false }],
      hooks: [
        { type: "glitch", at: "L2:flat-0.08", dur: 0.42 },
        { type: "shake", at: "L2:flat", dur: 0.35, amp: 8 },
      ],
      sfx: [
        { at: 0.1, src: "sfx/whoosh.wav", volume: 0.35 },
        { at: "L2:flat", src: "sfx/thud.wav", volume: 0.65 },
        { at: "L4:freeze", src: "sfx/ripple.wav", volume: 0.55 },
      ],
      lines: [
        { speaker: "narrator", text: "Eight o'clock on a Tuesday morning, and your rent depends on the next five minutes." },
        { speaker: "narrator", text: "You've been rehearsing this client pitch for three weeks, and your hands are still shaking." },
        { speaker: "narrator", text: "You press the spacebar to open the final financial slide, and your laptop dies *flat*." },
        { speaker: "npc_b", text: "That's fine, Pip. Just walk us through page thirty-eight from memory." },
        { speaker: "narrator", text: "You open your mouth to stall, and freeze." },
      ],
    },

    /* ============================================================ COLD OPEN PART 2: PAGE 38 (3D Office) */
    {
      id: "page38",
      ...STAGE.page38,
      set: "void",
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "8:01 AM · RECALL 100%", tone: "calm" },
      hooks: [
        { type: "insert", at: "L1:taped-0.1", until: "L1.end+0.2", shot: "paper", title: "PAGE 38 · FOOTNOTE 4", text: "14.6% margin · typo in code" },
        { type: "punch", at: "L3:deleting", zoom: 1.08, dur: 1.0 },
      ],
      musicDips: [{ at: "L3:quietly", until: "L3:deleting+0.4" }],
      sfx: [
        { at: "L1:taped", src: "sfx/reveal.wav", volume: 0.45 },
        { at: "L3:deleting-0.4", src: "sfx/sting.wav", volume: 0.5 },
      ],
      lines: [
        { speaker: "narrator", text: "You don't just remember the headline." },
        { speaker: "narrator", text: "You see page thirty-eight like it's taped to the back of your eyelids, down to the missing comma in footnote four." },
        { speaker: "pip", text: "Fourteen point six percent margin, capped in October, and footnote four has a typo in the shipping code." },
        { speaker: "narrator", text: "At eight o'clock sharp, your brain quietly stopped *deleting* anything." },
      ],
    },

    /* ============================================================ TEASER MONTAGE + SPLIT TITLE CARD (EP03 Style) */
    {
      id: "teaser",
      set: "void",
      enter: "cut",
      hold: 2.2,
      // Pure atmospheric 3D slices only (no diagrams/finale graphics -> Cold-Open Visual Rule clean)
      montage: [
        { scene: "lunch_walk", at: "L0", seconds: 3.6 },
        { scene: "clutter_street", at: "L0", seconds: 3.5 },
        { scene: "flat_curtains", at: "L0", seconds: 6.2 },
      ],
      overlays: [
        { type: "teaser", at: "L0:cheat", until: "L0.end+0.3", text: "100% recall", sub: "every receipt · every word" },
        { type: "teaser", at: "L1:Fourteen", until: "L1.end-0.1", text: "14 days", sub: "without deleting a single byte" },
        { type: "title", at: "L1.end", until: "end", kicker: "What if you remembered", line: "Everything?", highlight: "EVERYTHING" },
      ],
      sfx: [
        { at: "L0:cheat", src: "sfx/impact.wav", volume: 0.35 },
        { at: "L1:Fourteen", src: "sfx/tick.wav", volume: 0.45 },
        { at: "L1:erase-0.35", src: "sfx/riser.wav", volume: 0.45 },
      ],
      lines: [
        { speaker: "narrator", text: "At first, total recall feels like the ultimate cheat code." },
        { speaker: "narrator", text: "Fourteen days from now, you'll realize why the human brain fights so hard to *erase*." },
      ],
    },

    /* ============================================================ LOGO STING & RULE CARD */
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
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "RULE #4 ACTIVE", tone: "calm" },
      lines: [],
      minSeconds: 3.8,
      actors: [
        {
          id: "pip",
          look: "pip",
          keys: [
            { at: 0, x: 1610, y: 880, scale: 1.15, pose: "stand", expr: "neutral", facing: -1 },
            { at: 1.2, pose: "shrug", expr: "smirk" },
            { at: 2.4, pose: "celebrate", motion: "wave", expr: "happy" },
          ],
        },
      ],
      overlays: [{ type: "ruleCard", at: 0.15, until: "end", rule: "Memory Decay:", oldValue: "70% / 24H", newValue: "OFF", number: 4 }],
      ripples: [{ at: 1.3, x: 1610, y: 700, scale: 0.65, flat: false }],
      sfx: [
        { at: 1.2, src: "sfx/impact.wav", volume: 0.5 },
        { at: 1.35, src: "sfx/ripple.wav", volume: 0.45 },
      ],
    },

    /* ============================================================ CHAPTER 1: THE CHEAT CODE */
    chapter("ch1", 1, "The Cheat Code", "Every number. Every word. Every receipt."),

    {
      id: "promo",
      ...STAGE.promo,
      set: "void",
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "12:00 PM · PROMOTED", tone: "calm" },
      overlays: [
        {
          type: "document",
          at: "L1+0.2",
          until: "L2-0.1",
          kind: "memo",
          header: "ACCOUNT LEAD: NORTHBRIDGE",
          body: "Largest contract on the floor. Raise clears after board review.",
          stamp: "PROMOTED",
          side: "left",
          sfx: "pop",
        },
      ],
      sfx: [{ at: "L2:photograph", src: "sfx/pop.wav", volume: 0.45 }],
      lines: [
        { speaker: "narrator", text: "By noon, Vance hands you the Northbridge account, the biggest contract on the floor." },
        { speaker: "npc_b", text: "Keep Northbridge happy through the board review, and your raise clears next month." },
        { speaker: "narrator", text: "You glance at the yellow sticky note on Vance's mug, and your brain files it like a photograph." },
      ],
    },

    {
      id: "lunch_walk",
      ...STAGE.lunch_walk,
      set: "void",
      ambience: "city",
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "12:40 PM · LUNCH WALK", tone: "calm" },
      sfx: [{ at: "L1:nine", src: "sfx/tick.wav", volume: 0.4 }],
      lines: [
        { speaker: "narrator", text: "On your lunch walk, you buy a black coffee and glance at the paper receipt once." },
        { speaker: "narrator", text: "Fourteen digits, four, nine, zero, two, eight, locked in your skull like a tattoo." },
      ],
    },

    {
      id: "hallway_catch",
      ...STAGE.hallway_catch,
      set: "void",
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "3:00 PM · THE CATCH", tone: "calm" },
      musicDips: [{ at: "L3:Nobody", until: "L3:laughs+0.6" }],
      sfx: [
        { at: "L3:Nobody", src: "sfx/thud.wav", volume: 0.65 },
        { at: "L5:receipts-0.3", src: "sfx/sting.wav", volume: 0.4 },
      ],
      lines: [
        { speaker: "narrator", text: "By three o'clock, you think you've finally outrun paycheck-to-paycheck life, until Vance steps into the hallway." },
        { speaker: "npc_b", text: "Remember, I told the client we'd absorb the shipping delay ourselves." },
        { speaker: "pip", text: "Actually, on April twelfth at two-fourteen, you emailed them the exact opposite. Paragraph three." },
        { speaker: "narrator", text: "Nobody laughs." },
        { speaker: "narrator", text: "Vance doesn't thank you for saving the account, he just closes his folder and walks away." },
        { speaker: "narrator", text: "Because people don't actually want someone in the room who keeps *receipts* on every sentence they've ever spoken." },
      ],
    },

    /* ============================================================ CHAPTER 2: THE FILTER */
    chapter("ch2", 2, "The Filter", "Why your brain drops seventy percent."),

    {
      id: "theo_porch",
      ...STAGE.theo_porch,
      set: "void",
      stakesHud: { mode: "dayCount", label: "DAY", value: 2, max: 14, secondaryLabel: "DUSK · THEO'S PORCH", tone: "calm" },
      lines: [
        { speaker: "narrator", text: "The next evening, you meet your best friend Theo to celebrate the promotion." },
        { speaker: "npc_a", text: "Proud of you, Pip. My eight-fifty-five Route fourteen bus passes right past your lobby now, wave if you're ever early." },
      ],
    },

    {
      id: "forgetting_curve",
      ...STAGE.forgetting_curve,
      set: "void",
      stakesHud: { mode: "dayCount", label: "DAY", value: 2, max: 14, secondaryLabel: "FORGETTING CURVE", tone: "warn" },
      // Word-keyed bespoke Ebbinghaus visual board emerges smoothly over Pip's reaction
      overlays: [
        {
          type: "diagram",
          name: "memoryFilter",
          at: "L2-0.25",
          until: "end",
          beats: { curve: "L2:seventy", filter: "L3:filter", off: "L4:off" },
        },
      ],
      musicDips: [{ at: "L4:filter", until: "L4:off+0.4" }],
      sfx: [
        { at: "L1:fourteen", src: "sfx/whoosh.wav", volume: 0.4 },
        { at: "L2:seventy", src: "sfx/tick.wav", volume: 0.35 },
        { at: "L4:off", src: "sfx/impact.wav", volume: 0.6 },
      ],
      lines: [
        { speaker: "narrator", text: "That's when the rule shows you its first real tooth." },
        { speaker: "narrator", text: "The words Route fourteen don't just bring up tomorrow's bus, they snap open a rainy Saturday two years ago." },
        { speaker: "narrator", text: "Normally, your brain drops about seventy percent of raw daily detail within twenty-four hours." },
        { speaker: "narrator", text: "That's not a design flaw, it's the filter that lets old arguments soften until you can still sit across from the people you love." },
        { speaker: "narrator", text: "Tonight, your filter is *off*." },
      ],
    },

    {
      id: "door_slam",
      ...STAGE.door_slam,
      set: "void",
      stakesHud: { mode: "dayCount", label: "DAY", value: 2, max: 14, secondaryLabel: "FILTER: OFF", tone: "warn" },
      hooks: [{ type: "shake", at: "L5:volume", dur: 0.45, amp: 9 }],
      musicDips: [{ at: "L2:Theo", until: "L3:years" }],
      sfx: [
        { at: "L2:slowly", src: "sfx/thud.wav", volume: 0.45 },
        { at: "L5:volume", src: "sfx/impact.wav", volume: 0.65 },
      ],
      lines: [
        { speaker: "pip", text: "Funny you mention Route fourteen. Two years ago, when you bailed on helping me move, you said you got stuck on Route fourteen at six-thirty." },
        { speaker: "pip", text: "Except I just remembered the transit notice on the wall that week, Route fourteen wasn't even running at six-thirty." },
        { speaker: "narrator", text: "Theo puts his mug down very slowly." },
        { speaker: "npc_a", text: "You've been sitting on that for two years?" },
        { speaker: "npc_a", text: "If you're going to put our friendship on trial, Pip, I'm not sitting in the witness box." },
        { speaker: "narrator", text: "You don't chase him, because your brain is already replaying the exact scrape of his chair, at full volume, on a loop." },
        { speaker: "narrator", text: "And by day eleven, it isn't just Theo's voice that refuses to fade." },
      ],
    },

    /* ============================================================ CHAPTER 3: THE FAN EFFECT */
    chapter("ch3", 3, "The Fan Effect", "When forty-seven answers hit one doorway."),

    {
      id: "clutter_street",
      ...STAGE.clutter_street,
      set: "void",
      ambience: "city",
      stakesHud: { mode: "dayCount", label: "DAY", value: 11, max: 14, secondaryLabel: "LOAD: CRITICAL", tone: "warn" },
      sfx: [{ at: "L1:loud", src: "sfx/tick.wav", volume: 0.45 }],
      lines: [
        { speaker: "narrator", text: "Eleven days without deleting a single byte." },
        { speaker: "narrator", text: "Every grocery jingle, every license plate, every stranger's cough on the morning train sits in the front row of your skull, equally loud, equally urgent." },
      ],
    },

    {
      id: "qa_freeze",
      ...STAGE.qa_freeze,
      set: "void",
      stakesHud: { mode: "dayCount", label: "DAY", value: 11, max: 14, secondaryLabel: "2:00 PM · DRY-RUN Q&A", tone: "critical" },
      sfx: [
        { at: "L2:slower-0.2", src: "sfx/alarm.wav", volume: 0.35 },
        { at: "L2:slower", src: "sfx/whoosh.wav", volume: 0.4 },
      ],
      lines: [
        { speaker: "narrator", text: "Friday afternoon, two o'clock: Vance calls a dry-run Q&A for the Northbridge contract." },
        { speaker: "npc_b", text: "Give me the Q-three rollout margin, Pip. Just the one number." },
        { speaker: "narrator", text: "You have eleven days of flawless memory, so why is remembering *more* suddenly making you slower?" },
      ],
    },

    {
      id: "fan_board",
      ...STAGE.fan_board,
      set: "void",
      stakesHud: { mode: "dayCount", label: "DAY", value: 11, max: 14, secondaryLabel: "THE FAN EFFECT", tone: "critical" },
      overlays: [
        {
          type: "diagram",
          name: "fanEffect",
          at: "L1-0.2",
          // the board explains the four chunks; from forty-seven the jam plays in 3D (47 recall tags)
          until: "L3:forty-seven-0.05",
          beats: { chunks: "L1:four", q3: "L2:Q-three", jam: "L3:forty-seven" },
        },
      ],
      sfx: [
        { at: "L1:four", src: "sfx/pop.wav", volume: 0.4 },
        { at: "L2:Q-three", src: "sfx/whoosh.wav", volume: 0.45 },
        { at: "L3:forty-seven", src: "sfx/impact.wav", volume: 0.6 },
      ],
      lines: [
        { speaker: "narrator", text: "Cognitive psychologists call it the *fan effect*." },
        { speaker: "narrator", text: "Your conscious focus only holds about four chunks at a time, and the more facts you attach to a single word, the slower your brain gets at pulling the right one out." },
        { speaker: "narrator", text: "When Vance says Q-three, your brain doesn't pull *one* margin." },
        { speaker: "narrator", text: "It fires forty-seven Q-three figures from three emails, two old decks, and a podcast you overheard on Tuesday, all colliding at the exact same doorway." },
      ],
    },

    {
      id: "ultimatum",
      ...STAGE.ultimatum,
      set: "void",
      stakesHud: { mode: "dayCount", label: "DAY", value: 11, max: 14, secondaryLabel: "FINAL WARNING", tone: "critical" },
      overlays: [
        {
          type: "document",
          at: "L2:Monday",
          until: "L3-0.1",
          kind: "notice",
          header: "FINAL BOARD REVIEW",
          body: "Monday 9:00 AM sharp. One shot to keep the Northbridge account.",
          stamp: "FINAL",
          sfx: "pop",
        },
      ],
      hooks: [{ type: "shake", at: "L1:Stop", dur: 0.35, amp: 8 }],
      musicDips: [{ at: "L1:Stop-0.1", until: "L1:Stop+0.5" }],
      sfx: [{ at: "L1:Stop", src: "sfx/thud.wav", volume: 0.7 }],
      lines: [
        { speaker: "pip", text: "It's... fourteen, no, eleven point eight, wait, that was the..." },
        { speaker: "npc_b", text: "Stop." },
        { speaker: "npc_b", text: "You have the weekend. Monday morning, nine sharp, you brief the board live, or I hand Northbridge to someone who can finish a sentence." },
        { speaker: "narrator", text: "So you lock yourself in your apartment for forty-eight hours, convinced that total silence will finally clear your head." },
      ],
    },

    /* ============================================================ CHAPTER 4: THE SILENCE TRAP */
    chapter("ch4", 4, "The Silence Trap", "Shutting out the room makes inside louder."),

    {
      id: "flat_curtains",
      ...STAGE.flat_curtains,
      set: "void",
      ambience: "rain",
      stakesHud: { mode: "dayCount", label: "DAY", value: 13, max: 14, secondaryLabel: "11:00 PM · SUNDAY", tone: "critical" },
      hooks: [{ type: "insert", at: "L0:eleven-0.1", until: "L0:Ten", shot: "clock", title: "11:00", tone: "night" }],
      sfx: [{ at: "L0:eleven", src: "sfx/tick.wav", volume: 0.45 }],
      lines: [
        { speaker: "narrator", text: "Sunday night, eleven o'clock. Ten hours until the boardroom, and you haven't made it past page four." },
        { speaker: "narrator", text: "You pull the curtains, turn off your phone, and sit in dead silence so nothing new can get in." },
      ],
    },

    {
      id: "raw_replay",
      ...STAGE.raw_replay,
      set: "void",
      ambience: "rain",
      stakesHud: { mode: "dayCount", label: "DAY", value: 13, max: 14, secondaryLabel: "UNEDITED PLAYBACK", tone: "critical" },
      // Word-keyed bespoke HSAM + Kitchen Radio + Clinic Wristband board
      overlays: [
        {
          type: "diagram",
          name: "rawReplay",
          at: "L1-0.25",
          // the science only: from the word unedited the 3D playback (recall.tsx) shows the radio and the wristband
          until: "L3-0.1",
          beats: { hsam: "L1:condition", radio: "L5:radio", wristband: "L6:wristband" },
        },
      ],
      musicDips: [{ at: "L4:raw-0.2", until: "L4:recording+0.4" }],
      sfx: [
        { at: "L4:raw", src: "sfx/reveal.wav", volume: 0.45 },
        { at: "L5:radio", src: "sfx/pop.wav", volume: 0.4 },
        { at: "L6:wristband", src: "sfx/sting.wav", volume: 0.5 },
      ],
      lines: [
        { speaker: "narrator", text: "Except shutting out the room doesn't quiet a brain that cannot forget." },
        { speaker: "narrator", text: "In the real world, fewer than a hundred people have a condition called hyperthymesia, near-total autobiographical recall." },
        { speaker: "narrator", text: "They don't describe it as a superpower. They describe being trapped in involuntary playback, where a bad night from years ago hits with the exact sting of five minutes ago." },
        { speaker: "narrator", text: "And right there in the dark, your brain pulls that rainy Saturday two years ago back to the front, unedited." },
        { speaker: "narrator", text: "Not the version your pride kept, the *raw* recording." },
        { speaker: "narrator", text: "In the background, your own kitchen radio is murmuring a traffic alert you completely tuned out while packing boxes: a three-car pileup on Fifth, Route fourteen buses rerouted straight to General Hospital." },
        { speaker: "narrator", text: "And the next frame, Sunday morning, Theo handing you a spare roll of tape, a pale blue clinic wristband peeking half an inch under his cuff." },
      ],
    },

    {
      id: "realisation",
      ...STAGE.realisation,
      set: "void",
      ambience: "rain",
      stakesHud: { mode: "dayCount", label: "DAY", value: 13, max: 14, secondaryLabel: "11:18 PM", tone: "warn" },
      lines: [
        { speaker: "pip", text: "He didn't bail on me. He drove a passenger to the ER... and never even threw it in my face." },
        { speaker: "narrator", text: "Your perfect memory didn't prove Theo betrayed you." },
        { speaker: "narrator", text: "It proved you spent two years punishing your best friend because your anger edited out the part that didn't fit." },
      ],
    },

    /* ============================================================ CHAPTER 5: FIVE MINUTES TO NINE */
    chapter("ch5", 5, "Five Minutes to Nine", "Forty-two pages, or one friend."),

    {
      id: "bus_run",
      ...STAGE.bus_run,
      set: "void",
      // after Theo's last line: you run back inside and the bus pulls away
      hold: 2.4,
      ambience: "rain",
      stakesHud: {
        mode: "survivalTimer",
        label: "BOARDROOM IN",
        count: { from: 300, to: 110, ease: "linear" },
        secondaryLabel: "DAY 14 · 8:55 AM",
        tone: "critical",
      },
      // Signature EP03-style wipe-up: dilemma map fills screen for L0..L2, then wipes straight up into 3D street on L3!
      overlays: [
        {
          type: "diagram",
          name: "memoryDilemma",
          at: 0,
          until: "L3.end+0.2",
          beats: { bus: "L1:fourteen", choice: "L2:Five", wipe: "L3:leave" },
        },
      ],
      sfx: [
        { at: "L1:fourteen", src: "sfx/tick.wav", volume: 0.4 },
        { at: "L3:leave", src: "sfx/whoosh.wav", volume: 0.55 },
        { at: "L4-0.3", src: "sfx/knock.wav", volume: 0.5 },
      ],
      lines: [
        { speaker: "narrator", text: "Monday morning, eight fifty-five. Five minutes until Vance walks into the boardroom." },
        { speaker: "narrator", text: "Through the glass lobby doors, Route fourteen pulls up to the red light, Theo behind the wheel." },
        { speaker: "narrator", text: "Five minutes to cram forty-two pages and save your apartment, or step outside and fix the friend you wronged?" },
        { speaker: "narrator", text: "You leave the binder on the bench." },
        { speaker: "pip", text: "Route fourteen was rerouted to General Hospital that night. I saw the wristband. I misread the whole thing, Theo, I'm sorry." },
        { speaker: "npc_a", text: "You remembered the wristband?" },
        { speaker: "npc_a", text: "Get back inside before Vance fires you. Coffee's on you tonight." },
      ],
    },

    {
      id: "boardroom",
      ...STAGE.boardroom,
      set: "void",
      stakesHud: { mode: "survivalTimer", label: "BOARDROOM", count: { from: 60, to: 0, ease: "linear" }, secondaryLabel: "DAY 14 / 14 · 8:59 AM", tone: "warn" },
      overlays: [
        // Ends cleanly on the L4 camera cut (Lessons #23 & #44)
        {
          type: "factCard",
          at: "L2+0.15",
          until: "L4-0.05",
          title: "COGNITIVE OFFLOADING",
          stat: "1 CUE",
          body: "Writing one core cue on paper frees working memory from competing interference.",
          source: "Risko & Gilbert (2016)",
          side: "right",
          sfx: "pop",
        },
      ],
      musicDips: [{ at: "L5:cleanest-0.2", until: "L5:yours" }],
      sfx: [
        { at: "L0:card", src: "sfx/pop.wav", volume: 0.45 },
        { at: "L5:yours-0.3", src: "sfx/reveal.wav", volume: 0.55 },
      ],
      lines: [
        { speaker: "narrator", text: "You walk into the boardroom soaked, sixty seconds to spare, with zero slides and a single handwritten index card." },
        { speaker: "npc_b", text: "Where is your deck?" },
        { speaker: "narrator", text: "Putting the one thing that matters on paper lets your overcrowded head finally stop fighting itself." },
        { speaker: "narrator", text: "You don't recite forty-two pages. You answer the single line from the sticky note on Vance's mug." },
        { speaker: "pip", text: "Three risks can delay Northbridge, customs, warehouse capacity, and Friday handoffs. We cut all three by staging stock locally." },
        { speaker: "npc_b", text: "That's the cleanest briefing I've heard all year. The account is yours." },
      ],
    },

    /* ============================================================ RESOLUTION: DAY 15 MORNING AFTER */
    {
      id: "morning_after",
      ...STAGE.morning_after,
      set: "void",
      ambience: "park",
      stakesHud: { mode: "dayCount", label: "DAY", value: 15, secondaryLabel: "RESET · QUIET HEAD", tone: "calm" },
      ripples: [{ at: "L0:flips", x: 960, y: 520, scale: 0.85, flat: false }],
      hooks: [
        { type: "insert", at: "L2:fourteen-digit-0.1", until: "L2:nothing+0.35", shot: "paper", title: "COFFEE RECEIPT", text: "#????-????-????" },
      ],
      musicDips: [{ at: "L5:worth", until: "L5:keeping+0.5", level: 0.25 }],
      sfx: [
        { at: "L0:flips", src: "sfx/ripple.wav", volume: 0.45 },
        { at: "L5:keeping-0.4", src: "sfx/reveal.wav", volume: 0.5 },
      ],
      lines: [
        { speaker: "narrator", text: "At midnight, fourteen days to the second, the rule quietly flips back off." },
        { speaker: "narrator", text: "Tuesday morning, you reach into your pocket and pull out yesterday's blue coffee receipt." },
        { speaker: "narrator", text: "You try to recite the fourteen-digit code, and nothing comes." },
        { speaker: "narrator", text: "You don't panic. For the first time in two weeks, your head is *quiet*." },
        { speaker: "narrator", text: "Because forgetting isn't a bug in the human brain." },
        { speaker: "narrator", text: "Forgetting is the only reason you get to choose what's worth *keeping*." },
      ],
    },

    /* ============================================================ RIPPLE REPORT + RIGHT VISUAL COLUMN */
    {
      id: "report",
      set: "void",
      enter: "ripple",
      chapter: "Ripple Report",
      hold: 1.2,
      overlays: [
        {
          type: "report",
          at: 0.2,
          until: "end",
          fact: "Healthy brains drop ~70% of raw details within 24h (Ebbinghaus 1885), focus holds ~4 chunks (Cowan 2001), and <100 verified HSAM cases exist (UC Irvine 2006).",
          source: "Ebbinghaus 1885; Anderson 1974; Cowan 2001; Parker et al. 2006; Risko & Gilbert 2016",
          question: "If you remembered everything for 2 weeks, what breaks first?",
          options: ["Your job", "Your friendships", "Your peace of mind"],
        },
        {
          type: "diagram",
          name: "reportMemory",
          at: "L1-0.35",
          until: "end",
          beats: { science: "L1:seventy", hsam: "L1:hyperthymesia", vote: "L3:breaks" },
        },
      ],
      sfx: [
        { at: "L1:seventy", src: "sfx/tick.wav", volume: 0.35 },
        { at: "L1:hyperthymesia", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L3:job", src: "sfx/pop.wav", volume: 0.25 },
        { at: "L3:friendships", src: "sfx/pop.wav", volume: 0.25 },
        { at: "L3:mind", src: "sfx/pop.wav", volume: 0.25 },
      ],
      lines: [
        { speaker: "narrator", text: "Time for the Ripple Report." },
        { speaker: "narrator", text: "Real science: psychologists found that healthy brains drop roughly seventy percent of raw details within twenty-four hours, and fewer than a hundred people on Earth have verified hyperthymesia, most of whom call involuntary playback exhausting." },
        { speaker: "narrator", text: "The fourteen-day switch is our what-if, so here's the question for the comments." },
        { speaker: "narrator", text: "If you gained total recall for two weeks, what breaks first: your job, your friendships, or your peace of mind?" },
      ],
    },

    /* ============================================================ END CARD (EP05 TEASE) */
    {
      id: "end",
      set: "void",
      enter: "ripple",
      chrome: false,
      hold: 2.5,
      overlays: [{ type: "endCard", at: 0.1, until: "end", nextRule: "What if everything could pass through walls?" }],
      lines: [{ speaker: "narrator", text: "Vote below. And next time, what if everything could pass through *walls*?" }],
    },
  ],
};
