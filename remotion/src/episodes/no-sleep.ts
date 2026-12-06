import type { EpisodeSpec, SceneSpec, Actor3Spec, Actor3SpecKey, At } from "../engine/types";

/**
 * EP 03 (long form, ~10 min) — What If Nobody Ever Needed Sleep?
 *
 * Story: stories/ep03-no-sleep/ (script.md v3.1, approved 2026-12-05; README.md has the loop map,
 * the plants and payoffs, the continuity ledger with every in-scene clock, and the honesty notes).
 * Written with references/story-loop.md v2.1: six domino-chained scene loops, two spoken questions.
 *
 * STATUS: fully staged (2026-12-05), checked in stills; next is a full render. Every scene is a stage3d
 * room (bedroom, office, street, terrace) or a word-keyed board (src/overlays/Science.tsx, World.tsx).
 * Keep every line in step with script.md: edit both, and re-voice (voice.mjs caches by text, so only
 * changed lines re-voice); then re-run check-anchors, since actions hang on words.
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

/** people running the other way (toward -z) down a pavement, visible from `from` (runners are ~800 units/s).
 *  One speed per lane and spaced out along it, so nobody runs through anybody (they did, at their own speeds). */
const runners = (n: number, seed: number, from: At, t0: number, secs: number, lanes: number[], z0: number, z1: number): Actor3Spec[] =>
  Array.from({ length: n }, (_, i) => {
    const li = i % lanes.length;
    const m = Math.ceil((n - li) / lanes.length);
    const j = Math.floor(i / lanes.length);
    const v = 760 + li * 40;
    const zAtT0 = z0 + ((j + 0.2 + 0.6 * r01(i + seed, 3)) / m) * (z1 - z0);
    return {
      id: `r${seed}_${i}`,
      look: LOOKS3[(i + seed) % LOOKS3.length],
      seed: i + seed,
      from,
      keys: [
        { at: 0, x: lanes[li] + (r01(i + seed, 4) - 0.5) * 30, z: zAtT0 + v * t0, yaw: 180, pose: "stand", expr: "worried", motion: "run" },
        { at: secs, z: zAtT0 - v * (secs - t0), ease: "linear" },
      ],
    };
  });
/** a fist hammering a door: knock / reachForward every 0.2 s from `at` for `n` blows */
const hammer = (at: string, n: number): Actor3SpecKey[] =>
  Array.from({ length: n }, (_, i) => ({ at: `${at}+${(i * 0.2 + 0.01).toFixed(2)}`, pose: (i % 2 ? "reachForward" : "knock") as Actor3SpecKey["pose"] }));


/* street crowd (stage3d "street" room). People walk at ~270 a second, the rig's own stride, so feet don't slide. */
const LOOKS3 = ["neighbor", "office", "jogger", "dad", "crowd", "scientist", "grandpa", "kid", "manager"] as const;
const r01 = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
/**
 * People walking both ways along the pavements. No two ever walk through each other: each lane splits into two
 * file lines 75 apart, one per direction (all the file lines of a crowd pushed at least 75 apart), everyone in a line
 * walks at that line's one speed, and they are spaced out along it. (With a random speed and x each, people
 * overtook and met head-on straight through one another.)
 */
const crowd = (n: number, seed: number, secs: number, lanes: { x: number; spread: number }[]): Actor3Spec[] => {
  const GAP = 75;
  const lines = lanes.flatMap((l, li) => [
    { x: l.x - GAP / 2, dir: 1, li },
    { x: l.x + GAP / 2, dir: -1, li },
  ]);
  const byX = [...lines].sort((a, b) => a.x - b.x);
  const mid = byX.reduce((a, l) => a + l.x, 0) / byX.length;
  for (let k = 0; k < 50; k++)
    for (let q = 1; q < byX.length; q++)
      if (byX[q].x - byX[q - 1].x < GAP) {
        const push = (GAP - (byX[q].x - byX[q - 1].x)) / 2;
        byX[q].x += push;
        byX[q - 1].x -= push;
      }
  const shift = mid - byX.reduce((a, l) => a + l.x, 0) / byX.length;
  for (const l of byX) l.x += shift;
  const who = Array.from({ length: n }, (_, i) => lines[(i % lanes.length) * 2 + (r01(i + seed, 1) > 0.5 ? 0 : 1)]);
  return who.map((line, i) => {
    const mates = who.map((w, k) => [w, k] as const).filter(([w]) => w === line).map(([, k]) => k);
    const j = mates.indexOf(i);
    const v = 250 + (lines.indexOf(line) % 6) * 8;
    const dir = line.dir;
    const z0 = -3400 + ((j + 0.25 + 0.5 * r01(i + seed, 3)) / mates.length) * 8000 - dir * v * secs * 0.4;
    return {
      id: `w${seed}_${i}`,
      look: LOOKS3[(i + seed) % LOOKS3.length],
      seed: i + seed,
      keys: [
        { at: 0, x: Math.round(line.x + (r01(i + seed, 4) - 0.5) * 12), z: z0, yaw: dir > 0 ? 0 : 180, pose: "stand", motion: "walk" },
        { at: secs, z: z0 + dir * v * secs, ease: "linear" },
      ],
    };
  });
};
/**
 * people on the street benches (street option benches: z BENCH_Z on both pavements, x ±1180, seatY 112), facing
 * the road. sleep: the word they nod off on; wake: the word they come round on (each a little after it).
 */
const BENCH_Z = [-1400, 400, 3300, 5300, 7300]; // as in stage3d/rooms/street.tsx
const benchers = (seed: number, sleep: string | null, wake: string | null, skipRight: number[] = []): Actor3Spec[] => {
  const list: Actor3Spec[] = [];
  let i = 0;
  for (const sd of [-1, 1])
    for (const bz of BENCH_Z) {
      if (sd > 0 && skipRight.includes(bz)) continue;
      const two = r01(bz + sd * 7, seed) > 0.3;
      for (const dz of two ? [-85, 85] : [Math.round((r01(bz, seed + 1) - 0.5) * 120)]) {
        const k = i++;
        const lag = (0.05 + r01(k + seed, 5) * 0.6).toFixed(2);
        const keys: Actor3SpecKey[] = [{ at: 0, x: sd * 1180, z: bz + dz, yaw: sd > 0 ? -90 : 90, pose: sleep ? "sit" : "sitSleep", expr: sleep ? "calm" : "sleep", motion: "idle" }];
        if (sleep) keys.push({ at: `${sleep}+${lag}`, pose: "sitSleep", expr: "sleep" });
        if (wake) keys.push({ at: `${wake}+${lag}`, pose: "sit", expr: r01(k, seed + 9) > 0.5 ? "relief" : "happy" });
        list.push({ id: `b${seed}_${k}`, look: LOOKS3[(k + seed) % LOOKS3.length], seed: k + seed, seatY: 112, keys });
      }
    }
  return list;
};

/** the queue outside the coffee shop: right pavement, x 1100, from the door (z 820) back toward the camera */
const queue = (n: number, skip: number[] = []): Actor3Spec[] =>
  Array.from({ length: n }, (_, i) => i)
    .filter((i) => !skip.includes(i))
    .map((i) => ({
      id: `q${i}`,
      look: LOOKS3[(i * 4 + 1) % LOOKS3.length],
      seed: 40 + i,
      keys: [{ at: 0, x: 1100 + (r01(i, 7) - 0.5) * 60, z: 820 - i * 160, yaw: (r01(i, 8) - 0.5) * 30, pose: r01(i, 9) > 0.7 ? "think" : "stand", motion: "idle" }],
    }));

/**
 * Tram riders climbing out after the blackout (street room, tram stopped with its front at `zf`): each steps out of a
 * right-hand door (x 600, doors at zf-1000 and zf-3000), then walks to its spot: round the front of the tram into
 * the road, or along the pavement. They walk at ~290/s and stop where they are; all look up on "L6:look".
 */
const riders = (zf: number, n: number): Actor3Spec[] =>
  Array.from({ length: n }, (_, i) => {
    const door = zf + (i % 2 ? -3000 : -1000);
    const t0 = 0.2 + Math.floor(i / 2) * 0.35;
    const front = i % 2 === 0; // the front door's riders go round the front, into the middle of the street
    const tx = front ? -420 + r01(i, 52) * 620 : 840 + r01(i, 53) * 300;
    const tz = front ? zf + 500 + r01(i, 54) * 600 : door - 200 + r01(i, 55) * 1000;
    const pts: [number, number][] = [[520, door], [760, door + 40]];
    if (front) pts.push([760, zf + 140]);
    pts.push([tx, tz]);
    let t = t0;
    const keys: Actor3Spec["keys"] = [{ at: `L4:climbs+${t.toFixed(2)}`, x: pts[0][0], z: pts[0][1], yaw: 90, pose: "stand", expr: "neutral", motion: "walk" }];
    for (let k = 1; k < pts.length; k++) {
      const [ax, az] = pts[k - 1];
      const [bx, bz] = pts[k];
      t += Math.hypot(bx - ax, bz - az) / 290;
      keys.push({ at: `L4:climbs+${t.toFixed(2)}`, x: bx, z: bz, yaw: (Math.atan2(bx - ax, bz - az) * 180) / Math.PI, ease: "linear" });
    }
    keys.push({ at: `L4:climbs+${(t + 0.05).toFixed(2)}`, motion: "idle", yaw: front ? (r01(i, 56) - 0.5) * 100 : -90 + (r01(i, 57) - 0.5) * 90 });
    keys.push({ at: `L6:look+${(r01(i, 58) * 0.5).toFixed(2)}`, pose: "lookUp", expr: "awe" });
    return { id: `rider${i}`, look: LOOKS3[(i * 5 + 2) % LOOKS3.length], seed: 200 + i, from: `L4:climbs+${t0.toFixed(2)}`, keys };
  });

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
    // Scored cues (scripts/music-score.mjs: ACE-Step 1.5 on the local GPU), one per stretch, each made to its stretch's
    // length so it plays through once. The energy follows the stakes: curious and light early, the city
    // restless, tension building from the blackouts, dark from Day Six, a chase to midnight, silence, relief.
    // The tense cues sit a little louder (volume), the doorstep a little softer.
    beds: [
      { from: "awake", src: "episodes/no-sleep/music/awake.wav", prompt: "Mysterious, curious 3 a.m. stillness: soft felt piano ostinato, gentle pizzicato strings, airy pad, 80 BPM, sparse, a quiet sense that something is off, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 80 },
      { from: "ch1", src: "episodes/no-sleep/music/ch1.wav", prompt: "Light optimistic quirky office mood: plucked marimba, muted guitar, soft brushed kit, 100 BPM, warm and bouncy, turning slightly uneasy and minor in the last third, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 100 },
      { from: "ch2", src: "episodes/no-sleep/music/ch2.wav", prompt: "Nocturnal city that never sleeps: neon synth arpeggios, soft four-on-the-floor pulse, busy restless energy, 112 BPM, slowly getting more strained and anxious, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 112 },
      { from: "blackouts", src: "episodes/no-sleep/music/blackouts.wav", volume: 1.2, prompt: "Power grid failing: low droning synth bass, stuttering flickering arpeggio, ticking hi-hats, tense and building, a sudden cut to near silence at the end, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 100, fade: 0.8 },
      { from: "ch3", src: "episodes/no-sleep/music/ch3.wav", prompt: "Racing against the clock, hopeful but urgent: ticking clock percussion, staccato strings, light piano, 120 BPM; halfway it drops into a dark, quiet, suspended drone as the lights go out, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 120 },
      { from: "doorstep", src: "episodes/no-sleep/music/doorstep.wav", volume: 0.85, prompt: "Emotional and regretful: solo piano with soft cello, slow 68 BPM, tender, sad, an argument between old friends, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 68, key: "A minor", fade: 2 },
      { from: "ch4", src: "episodes/no-sleep/music/ch4.wav", prompt: "Curious documentary science underscore: gentle pulsing synths, glassy mallets, soft bass, a sense of wonder and discovery, 92 BPM, steady, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 92 },
      { from: "ch5", src: "episodes/no-sleep/music/ch5.wav", volume: 1.1, prompt: "Uneasy, sleep-deprived and unravelling: detuned warbling piano, low drone, off-kilter rhythm, dark and queasy, 76 BPM, getting heavier, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 76 },
      { from: "news", src: "episodes/no-sleep/music/news.wav", volume: 1.25, prompt: "Breaking-news thriller countdown: ticking clock, rising string ostinato, heartbeat kick, ominous synth swell, tension climbing to a peak, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 120, fade: 0.8 },
      { from: "ch6", src: "episodes/no-sleep/music/ch6.wav", volume: 1.2, prompt: "Dark suspense at the edge of midnight: deep sub-bass hits, slow heartbeat, tense held strings, a dramatic decision hanging in the air, 70 BPM, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 70, key: "D minor" },
      { from: "run", src: "episodes/no-sleep/music/run.wav", volume: 1.3, prompt: "Desperate chase against midnight: driving taiko and toms, urgent staccato strings, pulsing bass, 140 BPM, relentless, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 140, key: "E minor", fade: 0.4 },
      { from: "busdoors", src: "episodes/no-sleep/music/busdoors.wav", prompt: "Fragile hope under pressure: soft pulsing piano, warm pad, a quiet clock tick, tender and tense, 84 BPM, easing down toward stillness, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 84, fade: 1.2 },
      // the world falls asleep: the music stops under "still", then the resolve cue wakes with you
      { from: "midnight", src: null, fade: 1.5 },
      { from: "wake", src: "episodes/no-sleep/music/wake.wav", prompt: "Warm sunrise relief, waking after a long sleep: gentle acoustic guitar and soft piano, then a light upbeat playful outro with plucks and claps, 100 BPM, happy and resolved, instrumental underscore for a narrated animated explainer, no vocals, leaves room for the voice", bpm: 100, fade: 4 },
    ],
  },
  captions: true,
  progress: true,
  scenes: [
    {
      id: "awake",
      set: "void",
      hud: hud("HOURS AWAKE 20", "3:00 AM"),
      setProps: { tod: "night", curtain: 0, clock: "3:00", sleeper: 1 },
      stage3d: {
        room: "bedroom",
        cam: [
          // high wide from the foot of the bed, creeping in
          { at: 0, x: -380, y: 540, z: 240, yaw: 26, pitch: 25, fov: 50 },
          { at: "L0.end", x: -200, y: 470, z: 470, yaw: 24, pitch: 27, fov: 48, ease: "out" },
          // "lying here in the dark": straight down the bed onto your face
          { at: "L1", x: 150, y: 600, z: 700, yaw: 0, pitch: 42, fov: 44, cut: true },
          { at: "L1.end", x: 150, y: 560, z: 760, yaw: 0, pitch: 42, fov: 42, ease: "out" },
          // "not nervous… not even tired": low from the side of the bed
          { at: "L2", x: 160, y: 440, z: 520, yaw: 0, pitch: 26, fov: 40, cut: true },
          { at: "end", x: 155, y: 430, z: 620, yaw: 0, pitch: 27, fov: 36, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            bedY: 112,
            headOnly: true,
            keys: [
              { at: 0, x: 150, z: 1000, yaw: 180, tilt: 74, pose: "relaxed", expr: "neutral", motion: "idle" },
              { at: "L1:awake", expr: "shocked" },
              { at: "L2:nervous", expr: "think" },
              { at: "L2:perfect", expr: "happy" },
            ],
          },
        ],
      },
      hooks: [{ type: "insert", at: "L0:three-0.15", until: "L0:In", shot: "clock", title: "3:00", tone: "night" }],
      sfx: [{ at: "L0:three-0.15", src: "sfx/tick.wav", volume: 0.4 }],
      lines: [
        "It's three a.m. In six hours, you have the job interview you've waited two years for.",
        "You've been lying here in the dark for four hours, wide awake.",
        "And you're not nervous. You're not even tired. You feel... *perfect*.",
      ],
    },
    {
      id: "window",
      set: "void",
      hud: hud("HOURS AWAKE 20", "3:05 AM"),
      setProps: { tod: "night", neighbour: true },
      setKeys: [
        { at: "L0:open", curtain: 0 },
        { at: "L0:curtains+0.9", curtain: 1 },
      ],
      stage3d: {
        room: "bedroom",
        cam: [
          // over your shoulder at the window
          { at: 0, x: -130, y: 340, z: 520, yaw: -20, pitch: 4, fov: 48 },
          { at: "L1:Every", x: -170, y: 340, z: 680, yaw: -18, pitch: 4, fov: 46, ease: "out" },
          // "every light in the city is on": your view through the glass
          { at: "L1:light", x: -420, y: 330, z: 1330, yaw: 0, pitch: 2, fov: 54, cut: true },
          { at: "L2", x: -420, y: 340, z: 1360, yaw: 0, pitch: 2, fov: 50, ease: "out" },
          // down onto the neighbour's lawn
          { at: "L2:neighbour", x: -420, y: 330, z: 1330, yaw: -9, pitch: 27, fov: 40, cut: true },
          { at: "L2.end", x: -420, y: 320, z: 1340, yaw: -9, pitch: 27, fov: 36, ease: "out" },
          // "at midnight, every person on Earth…": out over the city, rising
          { at: "L3", x: -420, y: 800, z: 1500, yaw: 0, pitch: 1, fov: 56, cut: true },
          { at: "end", x: -420, y: 1150, z: 1800, yaw: 0, pitch: 3, fov: 58, ease: "inOut" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            until: "L1:light",
            keys: [
              { at: 0, x: -400, z: 1080, yaw: 0, pose: "stand", expr: "neutral", motion: "idle" },
              { at: "L0:open-0.3", pose: "reachForward" },
              { at: "L0:curtains+0.9", pose: "stand" },
              { at: "L1:Every", pose: "shock", expr: "shocked" },
            ],
          },
        ],
      },
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L1", until: "L1:on+0.5" }, { at: "L3:same", until: "L3:second+0.4" }],
      sfx: [
        { at: "L1:on-0.6", src: "sfx/sting.wav", volume: 0.5 },
        { at: "L3:second-0.6", src: "sfx/sting.wav", volume: 0.45 },
        { at: "L2:mowing-0.4", src: "sfx/whoosh.wav", volume: 0.2 },
      ],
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
      // muted slices cut on the narration (no spoilers: the mystery only). Cuts land at 4.0 ("Seven") and 7.9 ("And"):
      // the city awake → you running against the crowd → the single clock (the dilemma map's midnight clock, its "!"
      // landing on "clock"). The title card is opaque, so it waits for "choice" and the clock gets its line.
      montage: [
        { scene: "window", at: "L3", seconds: 4.0 },
        { scene: "run", at: "L0:run-0.3", seconds: 3.9 },
        { scene: "dilemma", at: "L2:midnight-0.6", seconds: 4.1 },
      ],
      overlays: [
        { type: "teaser", at: "L0:Eight", until: "L0.end+0.5", text: "8 extra hours a day", sub: "for everyone · forever" },
        { type: "teaser", at: "L1:Seven", until: "L1.end+0.5", text: "7 days", sub: "to find out what they were for" },
        { type: "title", at: "L2:choice-0.1", until: "end", kicker: "What if nobody ever", line: "Needed sleep?", highlight: "SLEEP" },
      ],
      sfx: [
        { at: "L0:Eight", src: "sfx/impact.wav", volume: 0.35 },
        { at: "L2:clock", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L2:choice", src: "sfx/riser.wav", volume: 0.45 },
      ],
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
      actors: [
        {
          id: "pip",
          look: "pip",
          keys: [
            { at: 0, x: 1610, y: 880, scale: 1.15, pose: "stand", expr: "neutral", facing: -1 },
            { at: "L0:tired", pose: "shrug", expr: "smug" },
            { at: "L1:third", pose: "think", expr: "think" },
            { at: "L2:back", pose: "celebrate", motion: "wave", expr: "happy" },
            { at: "L3:list", pose: "point", motion: "none", expr: "happy" },
          ],
        },
      ],
      overlays: [
        { type: "ruleCard", at: 0.15, until: "L0.end+0.3", rule: "Sleep:", oldValue: "8 HOURS", newValue: "CANCELLED", number: 3 },
        { type: "stat", at: "L1+0.2", until: "L1.end+0.4", label: "Your life, asleep", from: 0, to: 26, unit: "YEARS", verdict: "About a third", sub: "7–9 hours a night" },
        { type: "bigWord", at: "L2:Eight", until: "L2.end+0.4", text: "+8 HOURS", sub: "every single day" },
        { type: "list", at: "L3:list", until: "end", title: "With my 8 free hours", items: ["Learn guitar", "Write a book", "Finally get fit"], step: 1.05 },
      ],
      ripples: [{ at: "L0:tired", x: 1610, y: 700, scale: 0.6, flat: false }],
      sfx: [
        { at: 1.5, src: "sfx/impact.wav", volume: 0.5 },
        { at: "L0:tired", src: "sfx/ripple.wav", volume: 0.4 },
        { at: "L2:Eight", src: "sfx/pop.wav", volume: 0.5 },
      ],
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
      setProps: { tod: "day" },
      // the six-hour interview as a time-lapse on the wall clock
      setKeys: [
        { at: "L2:lasts", hour: 9 },
        { at: "L2.end+0.4", hour: 15 },
      ],
      stage3d: {
        room: "office",
        cam: [
          // wide from behind your chair, easing in
          { at: 0, x: 320, y: 430, z: 120, yaw: -16, pitch: 14, fov: 50 },
          { at: "L0.end", x: 260, y: 400, z: 260, yaw: -16, pitch: 13, fov: 48, ease: "out" },
          // over your shoulder onto the manager
          { at: "L1", x: -240, y: 320, z: 280, yaw: 11, pitch: 6, fov: 46, cut: true },
          { at: "L1.end", x: -230, y: 318, z: 340, yaw: 11, pitch: 6, fov: 42, ease: "out" },
          // "it lasts six hours": the wall clock races
          { at: "L2:lasts", x: 0, y: 470, z: 1120, yaw: 0, pitch: 0, fov: 30, cut: true },
          // "she shakes your hand": side-on, both on their feet
          { at: "L3", x: -700, y: 320, z: 880, yaw: 90, pitch: 6, fov: 44, cut: true },
          { at: "end", x: -640, y: 315, z: 880, yaw: 90, pitch: 6, fov: 40, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 0, z: 690, yaw: 0, pose: "sit", expr: "neutral", motion: "idle" },
              { at: "L0:rent", expr: "think" },
              { at: "L1:longer", expr: "neutral" },
              { at: "L3:Then-0.6", pose: "stand", z: 790 },
              { at: "L3:shakes", pose: "reachForward" },
              { at: "L3:got", pose: "celebrate", expr: "happy" },
            ],
          },
          {
            id: "manager",
            look: "manager",
            keys: [
              { at: 0, x: 0, z: 1080, yaw: 180, pose: "sit", expr: "neutral", motion: "idle" },
              { at: "L1:smiles", expr: "happy" },
              { at: "L3:Then-0.6", pose: "stand", z: 1010 },
              { at: "L3:shakes", pose: "reachForward" },
              { at: "L3:got", pose: "stand", expr: "happy" },
            ],
          },
        ],
      },
      sfx: [{ at: "L2:lasts", src: "sfx/tick.wav", volume: 0.5 }],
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
      setProps: { tod: "day", hour: 15 },
      setKeys: [
        { at: "L0:slides-0.1", contract: 0 },
        { at: "L0:slides+0.4", contract: 1 },
      ],
      stage3d: {
        room: "office",
        cam: [
          // over your shoulder: the contract comes across the desk
          { at: 0, x: -150, y: 330, z: 440, yaw: 8, pitch: 12, fov: 40 },
          { at: "L0:Your", x: -130, y: 320, z: 520, yaw: 8, pitch: 14, fov: 36, ease: "out" },
          // "sixteen hours": your face
          { at: "L1", x: -300, y: 280, z: 960, yaw: 132, pitch: 4, fov: 50, cut: true },
          { at: "L1.end", x: -290, y: 278, z: 950, yaw: 132, pitch: 4, fov: 45, ease: "out" },
          // the manager, pleased with the maths
          { at: "L2", x: 230, y: 300, z: 500, yaw: -12, pitch: 5, fov: 30, cut: true },
          { at: "L2.end", x: 220, y: 300, z: 560, yaw: -12, pitch: 5, fov: 28, ease: "out" },
          // "it gave them to your boss": high and wide, you small in the room
          { at: "L3", x: 0, y: 980, z: -40, yaw: 0, pitch: 36, fov: 52, cut: true },
          { at: "end", x: 0, y: 1060, z: -100, yaw: 0, pitch: 38, fov: 54, ease: "inOut" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [{ at: 0, x: 0, z: 690, yaw: 0, pose: "sit", expr: "neutral", motion: "idle" }, { at: "L1:Sixteen", expr: "shocked" }, { at: "L3:boss", expr: "sad" }],
          },
          {
            id: "manager",
            look: "manager",
            keys: [{ at: 0, x: 0, z: 1080, yaw: 180, pose: "sit", expr: "neutral", motion: "idle" }, { at: "L2", expr: "happy" }, { at: "L2:home", expr: "smug" }],
          },
        ],
      },
      hooks: [
        { type: "insert", at: "L0:Your-0.1", until: "L0.end+0.5", shot: "paper", title: "Employment contract", text: "Shift: 4 PM – 8 AM" },
        { type: "punch", at: "L1:Sixteen", zoom: 1.08, dur: 1.4 },
      ],
      overlays: [
        { type: "stamp", at: "L1:Sixteen", until: "L1.end+0.5", text: "16 HOURS", x: 1500, y: 230, rot: -8 },
        { type: "bigWord", at: "L3:gave", until: "end", text: "+8 HOURS", sub: "for your boss", y: 250 },
      ],
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L1:Every", until: "L1:day+0.4" }, { at: "L3:gave", until: "L3:boss+0.5" }],
      sfx: [
        { at: "L1:day-0.6", src: "sfx/sting.wav", volume: 0.5 },
        { at: "L3:boss-0.6", src: "sfx/sting.wav", volume: 0.6 },
        { at: "L0:slides", src: "sfx/whoosh.wav", volume: 0.35 },
        { at: "L1:Sixteen", src: "sfx/impact.wav", volume: 0.5 },
      ],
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
      setProps: { tod: "day", hour: 15.2, contract: 1, phone: 1 },
      stage3d: {
        room: "office",
        cam: [
          // you, alone at the desk now, from the front
          { at: 0, x: -340, y: 310, z: 1010, yaw: 136, pitch: 8, fov: 58 },
          { at: "L1.end", x: -310, y: 300, z: 980, yaw: 134, pitch: 7, fov: 52, ease: "inOut" },
          // "it doesn't sound fine": slow push on your face
          { at: "L3", x: -300, y: 280, z: 960, yaw: 132, pitch: 4, fov: 48, cut: true },
          { at: "end", x: -285, y: 278, z: 945, yaw: 132, pitch: 4, fov: 40, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [{ at: 0, x: 0, z: 690, yaw: 0, pose: "sit", expr: "neutral", motion: "idle" }, { at: "L0:Theo's", expr: "shocked" }, { at: "L1:best", expr: "sad" }, { at: "L2:fine", expr: "think" }, { at: "L3", expr: "sad" }],
          },
        ],
      },
      hooks: [
        { type: "insert", at: "L0:The-0.1", until: "L0.end+0.6", shot: "phone", screen: "message", title: "Calendar", text: "Theo's birthday dinner · 8 PM", tone: "day" },
        { type: "insert", at: "L2:type-0.1", until: "L2:He", shot: "phone", screen: "message", title: "To: Theo", text: "Sorry. New job.", tone: "day" },
        { type: "insert", at: "L2:He", until: "L2.end+0.5", shot: "phone", screen: "message", title: "Theo", text: "It's fine. Next week.", tone: "day" },
      ],
      overlays: [{ type: "fact", at: "L1:Theo", until: "L1.end+0.3", label: "Theo", text: "Your best friend since you were eleven" }],
      sfx: [
        { at: "L0:The", src: "sfx/pop.wav", volume: 0.4 },
        { at: "L2:He", src: "sfx/pop.wav", volume: 0.4 },
      ],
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
      set: "void",
      hud: hud("DAY 2 / 7", "3:00 AM"),
      // the dog and its walker come toward the camera on the left pavement from 12.4 s (on "Dogs")
      setProps: { dogT0: 12.4, dogZ0: 2300, dogV: -240, dogX: -1000 },
      stage3d: {
        room: "street",
        cam: [
          // craning down into the street: every window lit, every pavement full, at 3 a.m.
          { at: 0, x: 0, y: 1900, z: -4600, yaw: 0, pitch: 15, fov: 50 },
          { at: "L0.end", x: 0, y: 900, z: -3600, yaw: 2, pitch: 7, fov: 50, ease: "inOut" },
          // "rush hour": down among them
          { at: "L1", x: -420, y: 320, z: -1500, yaw: 10, pitch: 2, fov: 46, cut: true },
          { at: "L1.end", x: -420, y: 320, z: -1300, yaw: 10, pitch: 2, fov: 46, ease: "out" },
          // the gym, the bakery, the dog
          { at: "L2:gym", x: 640, y: 380, z: 1350, yaw: -90, pitch: 7, fov: 56, cut: true },
          { at: "L2:bakery-0.05", x: 560, y: 380, z: 1350, yaw: -90, pitch: 7, fov: 54, ease: "out" },
          { at: "L2:bakery", x: -640, y: 380, z: 2175, yaw: 90, pitch: 7, fov: 58, cut: true },
          { at: "L2:Dogs-0.05", x: -560, y: 380, z: 2175, yaw: 90, pitch: 7, fov: 56, ease: "out" },
          { at: "L2:Dogs", x: -760, y: 170, z: 200, yaw: -6, pitch: 5, fov: 42, cut: true },
          { at: "L2.end", x: -760, y: 170, z: 300, yaw: -6, pitch: 5, fov: 42, ease: "out" },
          // the queue, from the back of it, then from above: round the block
          { at: "L3", x: 560, y: 340, z: -2700, yaw: 7, pitch: 3, fov: 40, cut: true },
          { at: "L3:block-0.05", x: 580, y: 340, z: -2300, yaw: 7, pitch: 3, fov: 38, ease: "out" },
          { at: "L3:block", x: 300, y: 3000, z: -4400, yaw: 6, pitch: 36, fov: 50, cut: true },
          { at: "L3.end", x: 300, y: 3150, z: -4550, yaw: 6, pitch: 37, fov: 50, ease: "out" },
          // you, in the queue
          { at: "L4", x: 460, y: 300, z: 380, yaw: 107, pitch: 1, fov: 42, cut: true },
          { at: "end", x: 500, y: 298, z: 370, yaw: 107, pitch: 1, fov: 37, ease: "out" },
        ],
        actors: [
          ...crowd(30, 1, 26, [{ x: -1150, spread: 120 }, { x: -900, spread: 80 }, { x: -1020, spread: 60 }]),
          ...queue(16, [4]),
          { id: "walker", look: "neighbor", seed: 9, from: 12.3, keys: [{ at: 12.3, x: -880, z: 2324, yaw: 180, pose: "stand", motion: "walk" }, { at: 26, z: 2324 - 240 * 13.7, ease: "linear" }] },
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 1100, z: 180, yaw: 6, pose: "stand", expr: "neutral", motion: "idle" },
              { at: "L4-0.4", yaw: -72 },
              { at: "L4", expr: "think" },
              { at: "L4:started", expr: "happy" },
            ],
          },
        ],
      },
      overlays: [{ type: "stamp", at: "L1:rush", until: "L1.end+0.5", text: "RUSH HOUR", x: 1420, y: 250, rot: -6 }],
      sfx: [{ at: "L1:rush", src: "sfx/impact.wav", volume: 0.35 }],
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
      set: "void",
      hud: hud("DAY 2 / 7", "3:20 AM"),
      setProps: { bus: 1, theoExpr: "happy" },
      // the bus drives +z in the near lane: past you; then a tracking shot on Theo; then off up the street
      setKeys: [
        { at: 0, busZ: -1500 },
        { at: "L0:For-0.02", busZ: 3700, ease: "linear" },
        { at: "L0:For", busZ: 0, ease: "linear" },
        { at: "L1-0.02", busZ: 2600, ease: "linear" },
        { at: "L1", busZ: 3000, ease: "linear" },
        { at: "end", busZ: 9000, ease: "linear" },
      ],
      stage3d: {
        room: "street",
        cam: [
          // side-on from the left pavement as it passes
          { at: 0, x: -950, y: 300, z: 200, yaw: 36, pitch: 3, fov: 62 },
          // Theo at the wheel, through the windscreen, travelling with the bus (camera z = bus front + 700)
          { at: "L0:For", x: -200, y: 330, z: 550, yaw: 151, pitch: 0, fov: 36, cut: true },
          { at: "L1-0.02", x: -200, y: 330, z: 3150, yaw: 151, pitch: 0, fov: 34, ease: "linear" },
          // the last bus of the night, off up the street
          { at: "L1", x: -100, y: 950, z: -1200, yaw: 3, pitch: 7, fov: 44, cut: true },
          { at: "end", x: -100, y: 900, z: -1000, yaw: 3, pitch: 6, fov: 42, ease: "out" },
        ],
        actors: crowd(18, 3, 10, [{ x: -1150, spread: 120 }, { x: 1000, spread: 160 }, { x: -880, spread: 60 }]),
      },
      sfx: [{ at: 0.2, src: "sfx/whoosh.wav", volume: 0.3 }],
      lines: [
        "Theo's night bus goes past. For years, he was the only one awake at this hour.",
        "He always drives the last bus of the night, so nobody gets left behind.",
      ],
    },
    {
      id: "cat",
      set: "void",
      hud: hud("DAY 2 / 7", "8:00 AM"),
      setProps: { tod: "day", cat: 1, curtain: 1, clock: "8:00" },
      setKeys: [
        { at: "L2:paws-0.1", twitch: 0 },
        { at: "L2:twitch", twitch: 1 },
        { at: "L2:dreaming-0.3", dream: 0 },
        { at: "L2:dreaming+0.4", dream: 1 },
        { at: "L3", twitch: 0.3, dream: 1 },
        { at: "L3:You#2", dream: 0 },
      ],
      stage3d: {
        room: "bedroom",
        cam: [
          // home at eight: you walk in, the cat is asleep on the bed you never use
          { at: 0, x: -330, y: 430, z: 120, yaw: 24, pitch: 13, fov: 54 },
          { at: "L0.end", x: -300, y: 420, z: 200, yaw: 26, pitch: 14, fov: 50, ease: "inOut" },
          // the cat: sixteen hours a day
          { at: "L1", x: 150, y: 380, z: 600, yaw: 3, pitch: 33, fov: 50, cut: true },
          { at: "L1.end", x: 155, y: 365, z: 630, yaw: 3, pitch: 33, fov: 46, ease: "out" },
          // its paws twitch: it's dreaming
          { at: "L2", x: 165, y: 340, z: 690, yaw: 9, pitch: 28, fov: 62, cut: true },
          { at: "L2.end", x: 166, y: 335, z: 705, yaw: 9, pitch: 28, fov: 58, ease: "out" },
          // you, over the sleeping cat: you can't remember your last dream
          { at: "L3", x: 300, y: 290, z: 500, yaw: -75, pitch: 2, fov: 42, cut: true },
          { at: "end", x: 260, y: 288, z: 510, yaw: -75, pitch: 2, fov: 37, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: -330, z: 540, yaw: 34, pose: "stand", expr: "neutral", motion: "walk" },
              { at: 1.4, x: -250, z: 650, ease: "out" },
              { at: 1.4, motion: "idle", yaw: 48 },
              { at: "L0:sleeps", expr: "happy" },
              { at: "L3-0.05", yaw: 48 },
              { at: "L3", yaw: 105, expr: "think" },
              { at: "L3:can't", expr: "sad" },
            ],
          },
        ],
      },
      overlays: [{ type: "bigWord", at: "L1:sixteen", until: "L1.end+0.4", text: "16 HOURS", sub: "a day, still", y: 250 }],
      sfx: [{ at: "L2:dreaming", src: "sfx/pop.wav", volume: 0.3 }],
      lines: [
        "When you get home at eight, only one of you still sleeps.",
        "The rule only changed humans. The cat still sleeps sixteen hours a day.",
        "Its paws twitch. It's *dreaming*.",
        "You try to remember your last dream. You can't.",
      ],
    },
    {
      id: "grid",
      set: "void",
      hud: hud("DAY 2 / 7", "3:00 AM"),
      // a city lit all night lights its own sky: the orange dome, no stars
      setProps: { sky: "glow", robin: 1 },
      setKeys: [
        { at: "L2:Something", flicker: 0 },
        { at: "L2:give", flicker: 1 },
        { at: "L2.end+0.6", flicker: 0.15 },
        { at: "L3", flicker: 0, stars: 0.8 },
        { at: "L3:gone", stars: 0.8 },
        { at: "L3:gone+0.9", stars: 0 },
        { at: "L4:singing-0.2", sing: 0 },
        { at: "L4:singing+0.2", sing: 1 },
      ],
      stage3d: {
        room: "street",
        cam: [
          // never switches off: high over the street
          { at: 0, x: 0, y: 2300, z: -4400, yaw: 0, pitch: 12, fov: 54 },
          { at: "L0:offices-0.05", x: 0, y: 2200, z: -3900, yaw: 0, pitch: 11, fov: 52, ease: "out" },
          // not the offices
          { at: "L0:offices", x: 0, y: 300, z: 2400, yaw: -38, pitch: -36, fov: 62, cut: true },
          { at: "L0:signs-0.05", x: 0, y: 300, z: 2480, yaw: -38, pitch: -38, fov: 60, ease: "out" },
          // not the signs
          { at: "L0:signs", x: -300, y: 620, z: 600, yaw: 76, pitch: 2, fov: 36, cut: true },
          { at: "L0:streetlight-0.05", x: -300, y: 620, z: 650, yaw: 76, pitch: 2, fov: 34, ease: "out" },
          // not one streetlight
          { at: "L0:streetlight", x: 200, y: 1150, z: 1100, yaw: 31, pitch: -11, fov: 34, cut: true },
          { at: "L0.end", x: 220, y: 1160, z: 1150, yaw: 31, pitch: -11, fov: 31, ease: "out" },
          // power stations built for quiet nights: the whole street from up high
          { at: "L1", x: 0, y: 3400, z: -6400, yaw: 0, pitch: 15, fov: 56, cut: true },
          { at: "L1.end", x: 0, y: 3200, z: -5800, yaw: 0, pitch: 14, fov: 54, ease: "inOut" },
          // flat out: down in the street, the lamps begin to stutter
          { at: "L2", x: -300, y: 320, z: -1800, yaw: 4, pitch: 6, fov: 50, cut: true },
          { at: "L2.end", x: -300, y: 320, z: -1500, yaw: 4, pitch: 7, fov: 48, ease: "out" },
          // the sky: tilt up past the lamps into the orange glow
          { at: "L3", x: 0, y: 360, z: -400, yaw: 0, pitch: 2, fov: 56, cut: true },
          { at: "L3.end", x: 0, y: 380, z: -360, yaw: 0, pitch: -50, fov: 62, ease: "inOut" },
          // a robin on a streetlight, singing at 3 a.m.
          { at: "L4", x: 130, y: 1200, z: 1350, yaw: 57, pitch: -11, fov: 26, cut: true },
          { at: "end", x: 150, y: 1205, z: 1365, yaw: 57, pitch: -11, fov: 23, ease: "out" },
        ],
        actors: crowd(20, 5, 28, [{ x: -1150, spread: 120 }, { x: 1000, spread: 160 }, { x: -900, spread: 60 }]),
      },
      hooks: [{ type: "shake", at: "L2:give", dur: 0.5, amp: 6 }],
      overlays: [{ type: "bigWord", at: "L2:flat", until: "L2:Something", text: "FLAT OUT", sub: "all night · every night", y: 250 }],
      sfx: [{ at: "L2:give", src: "sfx/impact.wav", volume: 0.35 }],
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
      // "Fine." lands on the last word: hold the reply on screen before the chapter iris takes it
      hold: 1.2,
      hud: hud("DAY 3 / 7", "6:00 PM"),
      setProps: { sky: "glow", screen: "ROLLING BLACKOUTS", screenSub: "Each district dark 1 hour a night" },
      setKeys: [
        { at: "L1:dark-0.1", power: 1 },
        { at: "L1:dark+0.15", power: 0 },
        { at: "L1:turns-0.1", power: 0 },
        { at: "L1:turns+0.3", power: 1 },
      ],
      stage3d: {
        room: "street",
        cam: [
          // every screen in the city says it
          { at: 0, x: -300, y: 900, z: 3300, yaw: 51, pitch: -12, fov: 46 },
          { at: "L0.end", x: -200, y: 920, z: 3500, yaw: 51, pitch: -12, fov: 42, ease: "out" },
          // a district goes dark, then comes back: taking turns
          { at: "L1", x: 0, y: 2600, z: -5200, yaw: 0, pitch: 13, fov: 54, cut: true },
          { at: "L1.end", x: 0, y: 2500, z: -4900, yaw: 0, pitch: 12, fov: 52, ease: "inOut" },
          // yours is tonight at nine: you, reading the screen
          { at: "L2", x: -1150, y: 330, z: 1400, yaw: 30, pitch: -5, fov: 66, cut: true },
          { at: "L2.end", x: -1140, y: 330, z: 1480, yaw: 30, pitch: -5, fov: 64, ease: "out" },
          // one free hour
          { at: "L3", x: -480, y: 380, z: 2440, yaw: -69, pitch: 6, fov: 46, cut: true },
          { at: "end", x: -510, y: 375, z: 2450, yaw: -69, pitch: 6, fov: 41, ease: "out" },
        ],
        actors: [
          ...crowd(18, 7, 26, [{ x: -1150, spread: 100 }, { x: 1000, spread: 160 }, { x: 860, spread: 60 }]),
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: -900, z: 2600, yaw: 58, pose: "stand", expr: "neutral", motion: "idle" },
              { at: "L2:Yours", expr: "think" },
              { at: "L3-0.5", yaw: 110 },
              { at: "L3:free", expr: "happy", pose: "celebrate" },
              { at: "L4", pose: "stand", expr: "happy" },
              { at: "L5:Fine", expr: "sad" },
            ],
          },
        ],
      },
      hooks: [
        { type: "insert", at: "L4:text-0.1", until: "L5:Fine", shot: "phone", screen: "message", title: "To: Theo", text: "I'm free tonight. I'll be there at 9:20.", tone: "night" },
        { type: "insert", at: "L5:Fine", until: "end", shot: "phone", screen: "message", title: "Theo", text: "Fine.", tone: "night" },
      ],
      overlays: [
        { type: "compare", at: "L2:office", until: "L2.end+0.5", left: { label: "Office shuts", value: "8:45 PM" }, right: { label: "Your blackout", value: "9:00 PM" }, place: "top" },
        { type: "bigWord", at: "L3:one", until: "L3.end+0.4", text: "1 FREE HOUR", y: 210 },
      ],
      sfx: [
        { at: "L1:dark", src: "sfx/impact.wav", volume: 0.4 },
        { at: "L4:text", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L5:Fine", src: "sfx/pop.wav", volume: 0.35 },
      ],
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
      set: "void",
      hud: { primary: "DAY 3 / 7", tag: "8:50 PM", tags: [{ at: "L2", tag: "8:59 PM" }, { at: "L2:nine", tag: "9:00 PM" }] },
      setProps: { sky: "night", tram: 1, tramStop: 1, tramMin: 59 },
      // The tram pulls in to the stop (front at z 2900, its door at 1900 by Pip), waits, and sets off: ease "in"
      // up to 1000 a second, steady, then the power dies and it brakes to a dead stop (front at 8324). A cubic
      // ramp of T s covers v·T/3, so the speed never jumps. The blackout rolls down the street as a wave (darkZ).
      setKeys: [
        { at: 0, tramZ: -50, tramPax: 1, darkZ: 1e9, power: 1, stars: 0, milky: 0, tramMin: 59 },
        { at: "L1:hop-4.0", tramZ: 1500, ease: "linear" },
        { at: "L1:hop-0.5", tramZ: 2900, ease: "out" },
        { at: "L1:twenty+0.4", tramZ: 2900 },
        { at: "L2-0.6", tramZ: 3557, ease: "in" },
        // the dark comes down the street from the fog at one speed (22000 a second): the far blocks first
        { at: "L3:out-1.0", darkZ: 38000 },
        { at: "L3:out", tramZ: 7957, ease: "linear", darkZ: 16000, stars: 0 },
        { at: "L3:out+1", darkZ: -6000, ease: "linear" },
        { at: "L3:dead", tramZ: 8324, ease: "out" },
        { at: "L2", tramMin: 59 },
        { at: "L2:nine", tramMin: 60 },
        { at: "L4-0.01", tramPax: 1 },
        { at: "L4", tramPax: 0, stars: 0.3 },
        { at: "L5:quiet", stars: 0.6 },
        { at: "L6", stars: 0.75, milky: 0 },
        { at: "L7:stars", stars: 1, milky: 1 },
      ],
      ambienceOut: "L3:out",
      stage3d: {
        room: "street",
        cam: [
          // the stop, looking back down the street: Pip under the shelter, the tram pulling in toward us
          { at: 0, x: 1150, y: 320, z: 3600, yaw: 190, pitch: 3, fov: 52 },
          { at: "L1:minutes", x: 1150, y: 320, z: 3450, yaw: 192, pitch: 3, fov: 50 },
          // inside, riding with the tram, from the empty door bay: Pip by the window, the street sliding past
          { at: "L1:minutes", x: 330, y: 330, z: -930, yaw: 161, pitch: 8, fov: 64, ride: "tramZ", cut: true },
          { at: "L2-0.1", x: 333, y: 328, z: -950, yaw: 161, pitch: 8, fov: 61, ride: "tramZ", ease: "linear" },
          // the board over the cab: 8:59 ... 9:00
          { at: "L2", x: 350, y: 440, z: -1500, yaw: 0, pitch: -5, fov: 44, ride: "tramZ", cut: true },
          { at: "L2:nine+0.2", x: 350, y: 444, z: -1380, yaw: 0, pitch: -6, fov: 40, ride: "tramZ" },
          // behind and above the tram as the dark rolls down the street toward us; it stops dead
          { at: "L3-0.4", x: 350, y: 1000, z: -5900, yaw: 0, pitch: 9, fov: 58, ride: "tramZ", cut: true },
          { at: "L3:dead+0.6", x: 350, y: 1040, z: -6000, yaw: 0, pitch: 9, fov: 56, ride: "tramZ", ease: "linear" },
          // everyone climbs out (pavement side)
          { at: "L4", x: 1150, y: 360, z: 2600, yaw: -12, pitch: 2, fov: 54, cut: true },
          { at: "L4:panic-0.3", x: 1150, y: 360, z: 2720, yaw: -12, pitch: 2, fov: 52 },
          // Pip, braced for chaos
          { at: "L4:panic-0.3", x: 1150, y: 330, z: 7700, yaw: 216, pitch: 2, fov: 52, cut: true },
          { at: "L5", x: 1140, y: 330, z: 7680, yaw: 216, pitch: 2, fov: 49 },
          // quiet: high over the pavement, the dead tram, people drifting round its front into the street
          { at: "L5", x: 1150, y: 900, z: 6300, yaw: -12, pitch: 14, fov: 58, cut: true },
          { at: "L6", x: 1150, y: 980, z: 6200, yaw: -12, pitch: 15, fov: 58 },
          // in the middle of the street, in front of the dark tram; they look up ... and so do we
          { at: "L6", x: 150, y: 170, z: 10500, yaw: 180, pitch: -9, fov: 46, cut: true },
          { at: "L7:stars", x: 150, y: 170, z: 10420, yaw: 180, pitch: -9, fov: 46 },
          { at: "L7:back+0.6", x: 150, y: 170, z: 10420, yaw: 180, pitch: -58, fov: 70 },
          // low behind Pip among them, the sky full of stars; then Pip walks the last two stops
          { at: "L8", x: 720, y: 200, z: 8420, yaw: -14, pitch: -9, fov: 60, cut: true },
          { at: "end", x: 720, y: 200, z: 8480, yaw: -13, pitch: -10, fov: 58 },
        ],
        actors: [
          ...crowd(14, 11, 16, [{ x: -1150, spread: 100 }, { x: -880, spread: 60 }]).map((a) => ({ ...a, until: "L4" })),
          ...riders(8324, 12),
          {
            id: "pip",
            look: "pip",
            // seated on the tram (floor 12): hip on the seat
            seatY: 98,
            keys: [
              { at: 0, x: 860, z: 2000, yaw: -90, pose: "stand", expr: "neutral", motion: "idle" },
              { at: "L0:one#2", pose: "think", expr: "determined" },
              { at: "L1:hop-0.4", x: 860, z: 2000, yaw: -100, pose: "stand", expr: "happy", motion: "walk" },
              { at: "L1:hop+0.8", x: 640, z: 1900, ease: "linear" },
              { at: "L1:hop+1.4", x: 430, z: 1895, yaw: -96, ease: "linear" },
              // down the aisle to the seat by the window; seated as the shot cuts inside. (The sit key was at
              // "It's+0.3", BEFORE the last walk key, so Pip sat, stood up again and walked back on the step.)
              { at: "L1:minutes-0.35", x: 430, z: 1560, yaw: -176, ease: "linear" },
              { at: "L1:minutes-0.05", x: 490, z: -1400, yaw: 0, pose: "sit", motion: "idle", ride: "tramZ" },
              { at: "L2", x: 490, z: -1400, ride: "tramZ", expr: "happy" },
              { at: "L3:out", x: 490, z: -1400, ride: "tramZ", expr: "shocked" },
              // out of the front door, onto the pavement
              { at: "L4", x: 490, z: -1400, yaw: 0, ride: "tramZ", pose: "stand", expr: "worried" },
              { at: "L4+0.5", x: 380, z: -1300, ride: "tramZ", yaw: 30, motion: "walk" },
              { at: "L4+1.5", x: 520, z: -1000, ride: "tramZ", yaw: 70 },
              { at: "L4:panic-0.4", x: 820, z: 7250, yaw: 60 },
              { at: "L4:panic-0.3", motion: "idle", expr: "scared" },
              { at: "L4:car", yaw: 15 },
              { at: "L4:horns", yaw: 100, expr: "worried" },
              // ... and nothing happens. Round the front of the tram into the street
              { at: "L4:horns+0.6", x: 820, z: 7250, yaw: 10, expr: "think", motion: "walk" },
              { at: "L4:horns+4.4", x: 760, z: 8400, ease: "linear" },
              { at: "L4:horns+7.2", x: 520, z: 9200, yaw: -16, ease: "linear" },
              { at: "L4:horns+7.3", motion: "idle", yaw: 10, expr: "calm" },
              { at: "L6:look", pose: "lookUp", expr: "awe" },
              { at: "L8:walk-0.3", pose: "stand", expr: "calm", yaw: 6 },
              { at: "L8:walk", x: 520, z: 9200, motion: "walk" },
              { at: "end", x: 570, z: 9720, ease: "linear" },
            ],
          },
        ],
      },
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L7", until: "L7:back+0.5", level: 0.3 }],
      sfx: [
        { at: "L3:out-0.6", src: "sfx/sting.wav", volume: 0.55 },
        { at: "L7:back-0.6", src: "sfx/reveal.wav", volume: 0.45 },
        { at: "L2:nine", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L3:dead", src: "sfx/impact.wav", volume: 0.25 },
      ],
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
      set: "void",
      hud: hud("DAY 3 / 7", "9:24 PM"),
      // Theo's street in the blackout: stars, the moon, a candle in his hall. The door opens as you arrive, the
      // warm light spills out onto the step; on "slams" it swings shut and the light goes with it.
      setProps: { stars: 1, moon: 1, hall: 1 },
      setKeys: [
        { at: 0, theoDoor: 0 },
        { at: "L0:late-0.4", theoDoor: 0 },
        { at: "L0:late+0.3", theoDoor: 1, ease: "out" },
        { at: "L6:slams", theoDoor: 1 },
        { at: "L6:door", theoDoor: 0, ease: "in" },
      ],
      stage3d: {
        room: "terrace",
        cam: [
          // from up the street: Pip hurrying along the pavement toward us, Theo's door opening beside them
          { at: 0, x: -200, y: 320, z: 2200, yaw: 152, pitch: 2, fov: 50 },
          { at: "L1", x: -160, y: 320, z: 2050, yaw: 152, pitch: 2, fov: 46 },
          // over Pip's shoulder: Theo in his candlelit doorway, checking his watch
          { at: "L1", x: 380, y: 420, z: 40, yaw: 64, pitch: 4, fov: 46, cut: true },
          { at: "L2", x: 400, y: 420, z: 55, yaw: 64, pitch: 4, fov: 43 },
          // closer on Theo as it all comes out
          { at: "L2", x: 540, y: 410, z: 110, yaw: 60, pitch: 2, fov: 52, cut: true },
          { at: "L3", x: 560, y: 410, z: 122, yaw: 60, pitch: 2, fov: 48 },
          // Pip, from the pavement up the street: the dark road behind
          { at: "L3", x: 820, y: 360, z: 700, yaw: -168, pitch: 2, fov: 44, cut: true },
          { at: "L4", x: 810, y: 360, z: 660, yaw: -168, pitch: 2, fov: 40 },
          // both of them, from the road, turned a little toward Theo's front: him in his doorway, Pip on the pavement
          { at: "L4", x: 10, y: 340, z: 620, yaw: 114, pitch: 2, fov: 40, cut: true },
          { at: "L5", x: 40, y: 340, z: 600, yaw: 114, pitch: 2, fov: 38 },
          // crane up and away: one warm doorway in a dark street, two small people who can't stop
          { at: "L5", x: -700, y: 500, z: 320, yaw: 90, pitch: 6, fov: 50, cut: true },
          { at: "L5.end", x: -760, y: 1400, z: 300, yaw: 90, pitch: 32, fov: 50 },
          // the slam, from up the street; then Pip, alone in the dark
          { at: "L6", x: 300, y: 340, z: 900, yaw: 142, pitch: 2, fov: 50, cut: true },
          { at: "L6:Your", x: 330, y: 340, z: 840, yaw: 145, pitch: 2, fov: 44 },
          { at: "end", x: 420, y: 340, z: 600, yaw: 149, pitch: 2, fov: 36 },
        ],
        actors: [
          {
            id: "theo",
            look: "theo",
            ground: 60,
            until: "L6:door+0.5",
            keys: [
              { at: 0, x: 1250, z: 350, yaw: -110, pose: "stand", expr: "cross", motion: "idle" },
              { at: "L0:late-0.6", x: 1250, z: 350, motion: "walk" },
              { at: "L0:late+0.3", x: 960, z: 350, ease: "linear" },
              { at: "L0:late+0.35", motion: "idle", yaw: -129 },
              { at: "L1:looks", pose: "watch" },
              { at: "L1:Four", pose: "stand", expr: "cross" },
              { at: "L1:explodes", pose: "shout", expr: "angry" },
              { at: "L2:cancelled", pose: "point" },
              { at: "L2:years", pose: "armsOut" },
              { at: "L2:last", pose: "shout" },
              { at: "L3", pose: "stand", expr: "cross" },
              { at: "L3:shout+0.2", expr: "shocked" },
              { at: "L3:back+0.3", expr: "angry", pose: "shout" },
              { at: "L4:So", pose: "point", expr: "angry" },
              { at: "L5:Neither", pose: "armsOut" },
              { at: "L5:started", pose: "shout" },
              { at: "L5:Neither#2", pose: "point" },
              { at: "L5:stop", pose: "shout" },
              // he steps back and slams it (hold his facing until then: numeric keys ease across the whole gap)
              { at: "L6-0.05", yaw: -129 },
              { at: "L6", x: 960, z: 350, yaw: 90, pose: "stand", expr: "angry", motion: "walk" },
              { at: "L6:door-0.15", x: 1200, z: 350, ease: "linear" },
              { at: "L6:door-0.1", motion: "idle" },
            ],
          },
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 700, z: -350, yaw: 0, pose: "stand", expr: "worried", motion: "walk" },
              { at: "L0:late+0.2", x: 700, z: 140, ease: "linear" },
              { at: "L0:late+0.25", motion: "idle", yaw: 51, expr: "happy" },
              { at: "L1:Four", expr: "worried" },
              { at: "L1:explodes", expr: "shocked" },
              { at: "L2:years", expr: "hurt" },
              { at: "L3:should", pose: "sad", expr: "sad" },
              { at: "L3:Instead", pose: "stand", expr: "cross" },
              { at: "L3:shout", pose: "shout", expr: "angry" },
              { at: "L4:say", pose: "point" },
              { at: "L4:mean", pose: "shout" },
              { at: "L4:So", pose: "stand", expr: "cross" },
              { at: "L5:Neither", pose: "shout", expr: "angry" },
              { at: "L5:remember", pose: "armsOut" },
              { at: "L5:stop", pose: "shout" },
              { at: "L6:slams", pose: "stand", expr: "shocked" },
              { at: "L6:door+0.3", expr: "hurt" },
              { at: "L6:best-0.4", yaw: 51 },
              { at: "L6:best", pose: "sad", expr: "sad", yaw: -20 },
            ],
          },
        ],
      },
      hooks: [
        { type: "shake", at: "L1:explodes", dur: 0.4, amp: 5 },
        { type: "shake", at: "L6:door", dur: 0.45, amp: 9 },
      ],
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L1:Then", until: "L1:explodes+0.3" }],
      sfx: [
        { at: "L1:explodes-0.6", src: "sfx/sting.wav", volume: 0.5 },
        { at: "L6:door", src: "sfx/impact.wav", volume: 0.6 },
      ],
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
      set: "void",
      hud: hud("DAY 3 / 7", "9:40 PM"),
      // The same dark street, further along: the corner of the cross street, where Pip lives. The name plate's
      // letters scramble as the dolly zoom stretches the street away behind Pip ("It's gone").
      setProps: { stars: 1, moon: 1, hall: 0, sign: "MAPLE ROAD" },
      setKeys: [
        { at: 0, signFade: 0 },
        { at: "L2:years", signFade: 0 },
        { at: "L2:gone+0.3", signFade: 1 },
      ],
      stage3d: {
        room: "terrace",
        cam: [
          // walking beside Pip, from the road (the camera travels at Pip's pace)
          { at: 0, x: 150, y: 360, z: 2750, yaw: 58, pitch: 2, fov: 54 },
          { at: "L1", x: 150, y: 360, z: 3990, yaw: 58, pitch: 2, fov: 54, ease: "linear" },
          // the corner, from across the cross street: Pip stops, looks one way, then the other
          { at: "L1", x: -300, y: 300, z: 5900, yaw: 146, pitch: 3, fov: 44, cut: true },
          { at: "L2", x: -280, y: 300, z: 5800, yaw: 146, pitch: 3, fov: 40 },
          // the name plate: your own street
          { at: "L2", x: 690, y: 330, z: 4300, yaw: 3, pitch: 12, fov: 40, cut: true },
          { at: "L2:The", x: 692, y: 326, z: 4330, yaw: 3, pitch: 12, fov: 37 },
          // the dolly zoom: the camera pulls away as the lens closes in, Pip stays the same size and the street
          // behind stretches away; the plate's letters scramble
          { at: "L2:The", x: 600, y: 320, z: 4260, yaw: 0, pitch: 2, fov: 70, cut: true },
          { at: "L2:gone+0.5", x: 600, y: 320, z: 3450, yaw: 0, pitch: 1, fov: 22 },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 720, z: 2950, yaw: 0, pose: "stand", expr: "hurt", motion: "walk" },
              { at: "L0:know", expr: "think" },
              { at: "L0:angry", expr: "sad" },
              { at: "L1:stop", x: 480, z: 4560, yaw: -4, ease: "linear" },
              { at: "L1:stop+0.05", motion: "idle" },
              { at: "L1:can't", yaw: -80, expr: "worried" },
              { at: "L1:way", yaw: 80 },
              { at: "L1:home", yaw: 175, expr: "scared" },
              { at: "L2:gone", expr: "shocked" },
            ],
          },
        ],
      },
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L2:three", until: "L2:gone+0.6" }],
      sfx: [{ at: "L2:gone-0.6", src: "sfx/sting.wav", volume: 0.55 }],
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
      setProps: { rings: false },
      hud: hud("DAY 5 / 7"),
      /* one full-frame explainer; each step lands on its word (src/overlays/Science.tsx) */
      overlays: [
        {
          type: "diagram",
          name: "sleepBrain",
          at: 0,
          until: "end",
          beats: {
            forget: "L0:forgetting", angry: "L0:angry",
            shops: "L1:shops", buses: "L1:buses", speaking: "L1:speaking",
            q: "L2", breaking: "L2:breaking",
            l3: "L3", tired: "L3:tiredness", job: "L3:job",
            l4: "L4", cells: "L4:cells", waste: "L4:waste",
            gaps: "L5:gaps", open: "L5:open", fluid: "L5:fluid", washes: "L5:washes", away: "L5:away",
            l6: "L6", mice: "L6:mice", sixty: "L6:sixty", wider: "L6:wider",
            l7: "L7", files: "L7:files", memories: "L7:memories", storage: "L7:storage",
            l8: "L8", calms: "L8:calms", alarm: "L8:alarm",
            sleepless: "L9:sleepless", alarm2: "L9:alarm", sixty2: "L9:sixty", strongly: "L9:strongly",
            l10: "L10", theo: "L10:Theo", exploded: "L10:exploded", you: "L10:you",
            l11: "L11", librarian: "L11:librarian", books: "L11:books", floor: "L11:floor",
          },
        },
      ],
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L3:Not", until: "L3:doing+0.3" }],
      sfx: [
        { at: "L3:job-0.6", src: "sfx/sting.wav", volume: 0.45 },
        { at: "L1:shops", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L1:buses", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L1:speaking", src: "sfx/pop.wav", volume: 0.35 },
        { at: "L2:breaking", src: "sfx/glitch.wav", volume: 0.35 },
        { at: "L4-0.4", src: "sfx/whoosh.wav", volume: 0.3 },
        { at: "L5:fluid", src: "sfx/ripple.wav", volume: 0.3 },
        { at: "L7-0.4", src: "sfx/whoosh.wav", volume: 0.3 },
        { at: "L7:memories", src: "sfx/pop.wav", volume: 0.3 },
        { at: "L8-0.4", src: "sfx/whoosh.wav", volume: 0.3 },
        { at: "L9:alarm", src: "sfx/alarm.wav", volume: 0.22 },
        { at: "L10:exploded", src: "sfx/impact.wav", volume: 0.4 },
        { at: "L10:you", src: "sfx/impact.wav", volume: 0.35 },
        { at: "L11:floor", src: "sfx/impact.wav", volume: 0.45 },
      ],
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
      setProps: { rings: false },
      hud: hud("DAY 5 / 7"),
      overlays: [
        {
          type: "diagram",
          name: "adenosine",
          at: 0,
          until: "end",
          beats: {
            piling: "L0:piling", adenosine: "L0:adenosine",
            hour: "L1:hour", sleepy: "L1:sleepy",
            l2: "L2", caffeine: "L2:caffeine", blocking: "L2:blocking",
            l3: "L3", feeling: "L3:feeling", chemical: "L3:chemical",
            l4: "L4", climbing: "L4:climbing",
          },
        },
      ],
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L3:stop", until: "L3:chemical+0.4" }],
      sfx: [
        { at: "L3:chemical-0.6", src: "sfx/sting.wav", volume: 0.45 },
        { at: "L0:adenosine", src: "sfx/pop.wav", volume: 0.3 },
        { at: "L1:sleepy", src: "sfx/tick.wav", volume: 0.3 },
        { at: "L2:caffeine", src: "sfx/pop.wav", volume: 0.3 },
        { at: "L2:blocking", src: "sfx/impact.wav", volume: 0.25 },
        { at: "L3:feeling", src: "sfx/tick.wav", volume: 0.35 },
        { at: "L4-0.3", src: "sfx/riser.wav", volume: 0.3 },
      ],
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
      set: "void",
      setProps: { rings: false },
      hud: hud("DAY 6 / 7"),
      /* the world montage, one board per line (src/overlays/World.tsx) */
      overlays: [
        {
          type: "diagram",
          name: "daySix",
          at: 0,
          until: "end",
          beats: {
            grounded: "L0:grounded", surgeons: "L0:Surgeons", stop: "L0:stop",
            l1: "L1", green: "L1:green", remember: "L1:remember",
            l2: "L2", stayed: "L2:stayed", awake: "L2:awake", days: "L2:days",
            forgetting: "L3:forgetting", words: "L3:words", seeing: "L3:seeing", there: "L3:there",
            l4: "L4", planet: "L4:planet", six: "L4:six", switch: "L4:switch", off: "L4:off",
          },
        },
      ],
      sfx: [
        { at: "L0:grounded", src: "sfx/tick.wav", volume: 0.35 },
        { at: "L0:Surgeons-0.25", src: "sfx/pop.wav", volume: 0.3 },
        { at: "L1-0.4", src: "sfx/whoosh.wav", volume: 0.3 },
        { at: "L2-0.4", src: "sfx/whoosh.wav", volume: 0.3 },
        { at: "L3:seeing", src: "sfx/glitch.wav", volume: 0.25 },
        { at: "L4-0.4", src: "sfx/whoosh.wav", volume: 0.3 },
        { at: "L4:switch", src: "sfx/tick.wav", volume: 0.4 },
        { at: "L4:off", src: "sfx/impact.wav", volume: 0.3 },
      ],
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
      set: "void",
      /* home after the night shift (4 p.m.–8 a.m.), curtains drawn against the morning */
      hud: hud("DAY 6 / 7", "8:30 AM"),
      setProps: { tod: "day", curtain: 0, clock: "8:30", sleeper: 1 },
      stage3d: {
        room: "bedroom",
        cam: [
          // high wide from the foot of the bed; the thought bubble fills the empty wall
          { at: 0, x: -380, y: 540, z: 240, yaw: 26, pitch: 25, fov: 50 },
          { at: "L0.end", x: -240, y: 490, z: 420, yaw: 25, pitch: 27, fov: 48, ease: "inOut" },
          // "their eyes close": straight down the bed onto your face
          { at: "L1", x: 150, y: 600, z: 700, yaw: 0, pitch: 42, fov: 44, cut: true },
          { at: "end", x: 150, y: 570, z: 750, yaw: 0, pitch: 42, fov: 41, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            bedY: 112,
            headOnly: true,
            keys: [
              { at: 0, x: 150, z: 1000, yaw: 180, tilt: 74, pose: "relaxed", expr: "think", motion: "idle" },
              { at: "L0:Lullabies", expr: "calm" },
              { at: "L0:boring", expr: "sad" },
              { at: "L1:close", expr: "sleep" },
              { at: "L1:don't+0.25", expr: "shocked" },
            ],
          },
        ],
      },
      overlays: [
        {
          type: "diagram",
          name: "trySleep",
          at: 0,
          until: "end",
          beats: {
            counting: "L0:Counting", lullabies: "L0:Lullabies", lecture: "L0:lecture", boring: "L0:boring",
            l1: "L1", close: "L1:close", brains: "L1:brains", dont: "L1:don't",
          },
        },
      ],
      sfx: [
        { at: "L0:Counting", src: "sfx/pop.wav", volume: 0.3 },
        { at: "L0:Lullabies", src: "sfx/pop.wav", volume: 0.25 },
        { at: "L0:lecture", src: "sfx/pop.wav", volume: 0.25 },
        { at: "L1:brains", src: "sfx/glitch.wav", volume: 0.3 },
      ],
      lines: [
        "People try everything. Counting sheep. Lullabies. The most boring lecture ever recorded.",
        "Their eyes close. Their brains don't.",
      ],
    },
    {
      id: "news",
      set: "void",
      setProps: { rings: false },
      hud: hud("DAY 7 / 7", "12:00 PM"),
      overlays: [
        {
          type: "diagram",
          name: "newsDam",
          at: 0,
          until: "end",
          beats: {
            every: "L0:every",
            l1: "L1", measuring: "L1:measuring", week: "L1:week",
            l2: "L2", gone: "L2:gone", building: "L2:building", rule: "L2:rule", dam: "L2:dam",
            brk: "L3:break",
            l4: "L4", brain: "L4:brain", same: "L4:same",
            limit: "L5:limit", second2: "L5:second",
            l6: "L6", tonight: "L6:tonight", midnight: "L6:Midnight", seven: "L6:seven",
            l7: "L7", everyone: "L7:everyone", once: "L7:once",
          },
        },
      ],
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L7:All", until: "L7:once+0.5" }],
      sfx: [
        { at: "L7:once-0.6", src: "sfx/sting.wav", volume: 0.55 },
        { at: "L0:every", src: "sfx/pop.wav", volume: 0.3 },
        { at: "L2-0.4", src: "sfx/whoosh.wav", volume: 0.3 },
        { at: "L3:break", src: "sfx/thunder.wav", volume: 0.35 },
        { at: "L5:second", src: "sfx/impact.wav", volume: 0.4 },
        { at: "L6:tonight", src: "sfx/tick.wav", volume: 0.4 },
        { at: "L6:Midnight", src: "sfx/riser.wav", volume: 0.3 },
      ],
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
      set: "void",
      hud: hud("DAY 7 / 7", "8:00 PM"),
      /* L0–L2: the scientists' prediction on a board; it wipes away on L3 to the convoy of buses (Theo drives the last) */
      setProps: { bus: 1, busCount: 4, busGap: 3200, busTheo: 3, theoExpr: "happy" },
      setKeys: [
        { at: 0, busZ: 1410 },
        { at: "end", busZ: 13770, ease: "linear" },
      ],
      stage3d: {
        room: "street",
        cam: [
          // high behind the convoy as it pulls away up the street
          { at: 0, x: -150, y: 1300, z: -3800, yaw: 4, pitch: 13, fov: 50 },
          { at: "L4", x: -150, y: 1250, z: -3300, yaw: 4, pitch: 13, fov: 48, ease: "out" },
          // the last bus: Theo at the wheel, the camera travelling with it (front = busZ - 3·3200)
          { at: "L4", x: -200, y: 330, z: -9050, yaw: 151, pitch: 0, fov: 38, cut: true, ride: "busZ" },
          { at: "end", x: -200, y: 330, z: -9050, yaw: 151, pitch: 0, fov: 34, ease: "linear", ride: "busZ" },
        ],
        actors: crowd(18, 11, 21, [{ x: -1150, spread: 120 }, { x: 1050, spread: 160 }, { x: -880, spread: 60 }]),
      },
      overlays: [
        {
          type: "diagram",
          name: "drop",
          at: 0,
          until: "end",
          beats: {
            news: "L0:news", isnt: "L0:isn't",
            l1: "L1", gently: "L1:gently", drop: "L1:drop",
            l2: "L2", wheel: "L2:wheel", stairs: "L2:stairs", street: "L2:street",
            l3: "L3",
          },
        },
      ],
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L0:good", until: "L0:isn't+0.6", level: 0.05 }],
      sfx: [
        { at: "L0:isn't-0.6", src: "sfx/sting.wav", volume: 0.6 },
        { at: "L1:drop+0.3", src: "sfx/impact.wav", volume: 0.3 },
        { at: "L2:wheel", src: "sfx/pop.wav", volume: 0.25 },
        { at: "L2:stairs", src: "sfx/pop.wav", volume: 0.25 },
        { at: "L2:street", src: "sfx/pop.wav", volume: 0.25 },
        { at: "L3-0.5", src: "sfx/whoosh.wav", volume: 0.35 },
      ],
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
      setProps: { rings: false },
      hud: hud("DAY 7 / 7", "11:30 PM"),
      overlays: [
        {
          type: "diagram",
          name: "dilemma",
          at: 0,
          until: "end",
          beats: {
            work: "L0:work", bed: "L0:bed", three: "L0:three", way: "L0:way",
            theos: "L1:Theo's", three2: "L1:three", other: "L1:other",
            wheel: "L2:wheel", midnight: "L2:midnight",
            l3: "L3", bed2: "L3:bed", friend: "L3:friend", one: "L3:one",
          },
        },
      ],
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L3", until: "L3:one+0.4" }],
      sfx: [
        { at: "L3:one-0.6", src: "sfx/sting.wav", volume: 0.55 },
        { at: "L0:way", src: "sfx/pop.wav", volume: 0.25 },
        { at: "L1:other", src: "sfx/pop.wav", volume: 0.25 },
        { at: "L2:midnight", src: "sfx/tick.wav", volume: 0.4 },
      ],
      lines: [
        "Eleven thirty p.m. You're at work. Your bed is three kilometres that way.",
        "And Theo's last bus ends its run three kilometres the *other* way.",
        "If he's still at the wheel at midnight...",
        "Your bed, or your best friend? You only have time for one.",
      ],
    },
    {
      id: "run",
      set: "void",
      hud: { ...hud("DAY 7 / 7", "11:31 PM"), tags: [{ at: "L0:run", tag: "11:33 PM" }, { at: "L1", tag: "11:41 PM" }, { at: "L1:way", tag: "11:50 PM" }, { at: "L2:Eleven", tag: "11:58 PM" }] },
      /* the last stop is the shelter on the right pavement (stop sign N7); the empty bus pulls in, Theo at the wheel */
      setProps: { bus: 1, busTheo: 0, busTheoSelf: 0, busPax: 0, tramStop: 1, stopSign: "N7" },
      setKeys: [
        { at: 0, busZ: -20000 },
        { at: "L2-0.02", busZ: -20000 },
        { at: "L2", busZ: -1187 },
        // ~1460/s in, then braking to the stop with the speed kept continuous (a cubic ramp of T covers v·T/3)
        { at: "L2:bus", busZ: 1412, ease: "linear" },
        { at: "L2:Empty", busZ: 2400, ease: "out" },
      ],
      stage3d: {
        room: "street",
        cam: [
          // you, facing home (toward the lens): you turn your back on it and run
          { at: 0, x: -930, y: 270, z: -1300, yaw: 2, pitch: 4, fov: 50 },
          { at: "L1", x: -930, y: 280, z: -1150, yaw: 2, pitch: 4, fov: 46, ease: "out" },
          // ahead of you, looking back: everyone else racing the other way
          { at: "L1", x: -420, y: 300, z: 2680, yaw: -168, pitch: 1, fov: 46, cut: true },
          { at: "L2", x: -420, y: 300, z: 5230, yaw: -168, pitch: 1, fov: 46, ease: "linear" },
          // high over the road past the stop: the bus comes in head-on and pulls up at the shelter
          { at: "L2", x: -150, y: 650, z: 4300, yaw: 176, pitch: 10, fov: 46, cut: true },
          { at: "L2:Empty", x: -150, y: 630, z: 4200, yaw: 176, pitch: 10, fov: 44, ease: "out" },
          // from the road: every seat empty, Theo alone at the front
          { at: "L2:Empty", x: -1100, y: 780, z: 1150, yaw: 80, pitch: 16, fov: 60, cut: true },
          { at: "L3", x: -1080, y: 770, z: 1200, yaw: 80, pitch: 16, fov: 56, ease: "out" },
          // from the kerb in front of the bus: you at the door, three-quarter
          { at: "L3", x: 600, y: 330, z: 3000, yaw: 172, pitch: 3, fov: 40, cut: true },
          { at: "end", x: 610, y: 320, z: 2850, yaw: 172, pitch: 3, fov: 38, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: -950, z: 0, yaw: 180, pose: "stand", expr: "determined", motion: "idle" },
              { at: "L0:back-0.05", yaw: 180 },
              { at: "L0:back+0.35", yaw: 0 },
              { at: "L0:run", z: 0, motion: "run" },
              { at: "L2-0.02", z: 3440, ease: "linear" },
              { at: "L2", z: 30000 },
              { at: "L3-0.02", x: -950, z: 30000, yaw: 0 },
              { at: "L3", x: 660, z: 2160, yaw: -90, motion: "idle", pose: "stand", expr: "worried" },
              // 11 knocks: a 12th landed 0.07 s after "face" and overrode the stand pose there (check-anchors key order)
              ...hammer("L3:hammer", 11),
              { at: "L3:face", pose: "stand", expr: "sad" },
            ],
          },
          {
            id: "theo",
            look: "theo",
            seatY: 156,
            ground: 70,
            from: "L2",
            keys: [{ at: 0, x: 210, z: -200, yaw: 0, pose: "sitDrive", expr: "neutral", motion: "idle", ride: "busZ" }],
          },
          ...runners(16, 21, "L1-0.02", 3.18, 14.7, [-1150, -800], 1400, 9000),
        ],
      },
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      sfx: [
        { at: "L2:Empty-0.6", src: "sfx/sting.wav", volume: 0.4 },
        { at: "L0:run", src: "sfx/whoosh.wav", volume: 0.3 },
        { at: "L2:Eleven", src: "sfx/tick.wav", volume: 0.4 },
        { at: "L3:hammer", src: "sfx/impact.wav", volume: 0.25 },
        { at: "L3:hammer+0.4", src: "sfx/impact.wav", volume: 0.25 },
        { at: "L3:hammer+0.8", src: "sfx/impact.wav", volume: 0.25 },
      ],
      lines: [
        "You turn your back on your bed, and you *run*.",
        "Through streets jammed with people racing the other way.",
        "Eleven fifty-eight. Theo's bus pulls into the last stop. Empty.",
        "You hammer on the door, ready for him to shut it in your face.",
      ],
    },
    {
      id: "busdoors",
      set: "void",
      hud: { ...hud("DAY 7 / 7", "11:58 PM"), tags: [{ at: "L2:kills", tag: "11:59 PM" }] },
      setProps: { bus: 1, busZ: 2400, busTheo: 0, busTheoSelf: 0, busPax: 0, tramStop: 1, stopSign: "N7", cars: 8, carZ0: -26600, carZ0L: 6080 },
      setKeys: [
        { at: "L0:open-0.35", busDoor: 0 },
        { at: "L0:open+0.35", busDoor: 1 },
        { at: "L2:kills", busLights: 1 },
        { at: "L2:engine+0.15", busLights: 0 },
        // traffic creeps along at ~600/s, then everyone pulls over and stops (braking keeps the speed: v·T/3)
        { at: 0, carDrive: 0, carPull: 0, hazard: 0 },
        { at: "L6:pull", carDrive: 15366, carPull: 0, ease: "linear" },
        { at: "L6:over+0.8", carDrive: 15576, carPull: 1, ease: "out" },
        { at: "L6:hazard-0.05", hazard: 0 },
        { at: "L6:hazard", hazard: 1 },
      ],
      stage3d: {
        room: "street",
        cam: [
          // the run's last shot carries on: the doors fold open in front of you
          { at: 0, x: 610, y: 320, z: 2850, yaw: 172, pitch: 3, fov: 38 },
          // Theo, hands on the wheel, engine running (through the windscreen)
          { at: "L0:Theo's", x: 250, y: 400, z: 3150, yaw: 182, pitch: 0, fov: 34, cut: true },
          { at: "L1", x: 248, y: 400, z: 3050, yaw: 182, pitch: 0, fov: 32, ease: "out" },
          // your view through the doorway: he turns to you
          { at: "L1", x: 760, y: 380, z: 1930, yaw: -64, pitch: 0, fov: 52, cut: true },
          { at: "L2:We're", x: 745, y: 380, z: 1935, yaw: -64, pitch: 0, fov: 48, ease: "out" },
          // "we're not going to make it home": you in the doorway, from inside
          { at: "L2:We're", x: 300, y: 360, z: 2000, yaw: 66, pitch: 3, fov: 50, cut: true },
          { at: "L3", x: 320, y: 360, z: 2010, yaw: 66, pitch: 3, fov: 46, ease: "out" },
          // up the pavement: the bus, the stop, the bench he points at
          { at: "L3", x: 1150, y: 430, z: 3500, yaw: 195, pitch: 4, fov: 50, cut: true },
          { at: "L4", x: 1130, y: 420, z: 3400, yaw: 195, pitch: 4, fov: 48, ease: "out" },
          // the two of you on the bench, framed by the open door (from inside the bus)
          { at: "L4", x: 280, y: 360, z: 2040, yaw: 90, pitch: 6, fov: 44, cut: true },
          { at: "L6", x: 330, y: 355, z: 2040, yaw: 90, pitch: 6, fov: 38, ease: "inOut" },
          // up and down the street, everyone pulls over
          { at: "L6", x: 950, y: 1500, z: 4300, yaw: 188, pitch: 16, fov: 58, cut: true },
          { at: "end", x: 950, y: 1600, z: 4500, yaw: 188, pitch: 17, fov: 58, ease: "out" },
        ],
        actors: [
          {
            id: "pipDoor",
            look: "pip",
            until: "L4",
            keys: [
              { at: 0, x: 660, z: 2160, yaw: -90, pose: "stand", expr: "worried", motion: "idle" },
              { at: "L0:open", expr: "shocked" },
              { at: "L1:passenger", expr: "sad" },
              { at: "L2:We're", expr: "worried" },
              { at: "L3:points-0.05", yaw: -90 },
              { at: "L3:bench", yaw: 115 },
            ],
          },
          {
            id: "theoBus",
            look: "theo",
            seatY: 156,
            ground: 70,
            until: "L4",
            keys: [
              { at: 0, x: 210, z: 2200, yaw: 0, pose: "sitDrive", expr: "neutral", motion: "idle" },
              { at: "L0:open+0.3", expr: "sad" },
              { at: "L1-0.6", yaw: 0 },
              { at: "L1", yaw: 70 },
              { at: "L1:office", expr: "calm" },
              { at: "L2:kills", pose: "sitDrive" },
              { at: "L2:watch-0.25", pose: "sitWatch" },
              { at: "L2:We're", pose: "sit", expr: "sad" },
              { at: "L3:points-0.15", pose: "sitPoint", yaw: 70 },
              { at: "L3:points+0.35", yaw: 105 },
              { at: "L3:Sit", expr: "happy" },
            ],
          },
          {
            id: "pipBench",
            look: "pip",
            seatY: 112,
            from: "L4",
            keys: [
              { at: 0, x: 960, z: 1960, yaw: -90, pose: "sit", expr: "sad", motion: "idle" },
              { at: "L4:You-0.3", yaw: -90 },
              { at: "L4:You", yaw: -40 },
              { at: "L5:remember", expr: "think" },
              { at: "L5:about", expr: "happy" },
            ],
          },
          {
            id: "theoBench",
            look: "theo",
            seatY: 112,
            from: "L4",
            keys: [
              { at: 0, x: 960, z: 2120, yaw: -90, pose: "sit", expr: "sad", motion: "idle" },
              { at: "L4:sorry-0.45", yaw: -90 },
              { at: "L4:sorry", yaw: -140 },
              { at: "L5:remember", expr: "think" },
              { at: "L5:about", expr: "happy" },
            ],
          },
        ],
      },
      sfx: [
        { at: "L0:open-0.3", src: "sfx/whoosh.wav", volume: 0.3 },
        { at: "L2:engine", src: "sfx/impact.wav", volume: 0.2 },
        { at: "L2:watch", src: "sfx/tick.wav", volume: 0.3 },
        { at: "L6:hazard", src: "sfx/tick.wav", volume: 0.25 },
        { at: "L6:hazard+0.38", src: "sfx/tick.wav", volume: 0.25 },
        { at: "L6:hazard+0.76", src: "sfx/tick.wav", volume: 0.25 },
      ],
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
      set: "void",
      hud: { ...hud("DAY 7 / 7", "11:59 PM"), tags: [{ at: "L0:Midnight", tag: "12:00 AM" }] },
      ambience: "city",
      ambienceOut: "L0:still",
      hold: 3,
      setProps: { bus: 1, busZ: 2400, busTheo: 0, busTheoSelf: 0, busPax: 0, busLights: 0, busDoor: 1, tramStop: 1, stopSign: "N7", cars: 8, carZ0: -26600, carZ0L: 6080, carDrive: 15576, carPull: 1, benches: 1 },
      setKeys: [
        // the hazards blink until every engine is off
        { at: 0, hazard: 1 },
        { at: "L1:off-0.05", hazard: 1 },
        { at: "L1:off", hazard: 0 },
        // the city goes to bed: the flats go dark, window by window, as everyone closes their eyes
        { at: "L1:people", homes: 1 },
        { at: "L1:together+0.8", homes: 0.05, ease: "inOut" },
      ],
      stage3d: {
        room: "street",
        cam: [
          // the high wide the last scene ended on: the whole city stops
          { at: 0, x: 950, y: 1600, z: 4500, yaw: 188, pitch: 17, fov: 58 },
          { at: "L1", x: 950, y: 1850, z: 4950, yaw: 188, pitch: 19, fov: 56, ease: "inOut" },
          // the bus parked dark, its door open; the two of you on the bench by the stop
          { at: "L1", x: 100, y: 300, z: 3900, yaw: 164, pitch: 2, fov: 50, cut: true },
          { at: "L1:Eight", x: 120, y: 300, z: 3700, yaw: 164, pitch: 2, fov: 48, ease: "out" },
          // the flats over the street: window by window, everyone closes their eyes
          { at: "L1:Eight", x: -100, y: 220, z: 3800, yaw: 0, pitch: -16, fov: 64, cut: true },
          { at: "L2", x: -100, y: 240, z: 4100, yaw: 0, pitch: -17, fov: 62, ease: "out" },
          // through the open door: the two of you asleep, and dreaming
          { at: "L2", x: 280, y: 360, z: 2040, yaw: 92, pitch: 7, fov: 46, cut: true },
          { at: "end", x: 310, y: 358, z: 2040, yaw: 92, pitch: 7, fov: 42, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            seatY: 112,
            until: "L2",
            keys: [
              { at: 0, x: 960, z: 1960, yaw: -40, pose: "sit", expr: "happy", motion: "idle" },
              { at: "L1:close+0.1", pose: "sitSleep", expr: "sleep" },
            ],
          },
          {
            id: "theo",
            look: "theo",
            seatY: 112,
            until: "L2",
            keys: [
              { at: 0, x: 960, z: 2120, yaw: -140, pose: "sit", expr: "happy", motion: "idle" },
              { at: "L1:close", pose: "sitSleep", expr: "sleep" },
            ],
          },
          // some time in the night Theo's cap ended up on you
          { id: "pipCap", look: "pipCap", seatY: 112, from: "L2", keys: [{ at: 0, x: 960, z: 1960, yaw: -60, pose: "sitSleep", expr: "sleep", motion: "idle" }] },
          { id: "theoBare", look: "theoBare", seatY: 112, from: "L2", keys: [{ at: 0, x: 960, z: 2120, yaw: -120, pose: "sitSleep", expr: "sleep", motion: "idle" }] },
          ...benchers(5, "L1:close", null),
        ],
      },
      overlays: [{ type: "diagram", name: "dream", at: "L2:dream-0.5", beats: { dream: "L2:dream" } }],
      sfx: [
        { at: "L1:off", src: "sfx/tick.wav", volume: 0.2 },
        { at: "L2:dream", src: "sfx/ripple.wav", volume: 0.3 },
      ],
      lines: [
        "Midnight. There's no crash. No chaos. The whole city just goes *still*.",
        "The buses are parked. Every engine is off. Eight billion people close their eyes together.",
        "And for the first time in a week, you *dream*.",
      ],
    },
    {
      id: "wake",
      set: "void",
      hud: hud("HOURS ASLEEP 14", "2:00 PM"),
      ambience: "park",
      setProps: { day: 1, power: 0, homes: 0, bus: 1, busZ: 2400, busTheo: 0, busTheoSelf: 0, busPax: 0, busLights: 0, busDoor: 1, tramStop: 1, stopSign: "N7", cars: 8, carZ0: -26600, carZ0L: 6080, benches: 1, hazard: 0 },
      setKeys: [
        // the cars pull out and drive on (~600/s; the ease-in ramp of 1.5 s covers v·T/3)
        { at: 0, carDrive: 15576, carPull: 1 },
        { at: "L1:world", carDrive: 15576, carPull: 1 },
        { at: "L1:world+1.5", carDrive: 15876, carPull: 0, ease: "in" },
        { at: "end", carDrive: 23070, carPull: 0, ease: "linear" },
      ],
      stage3d: {
        room: "street",
        cam: [
          // through the open bus door: you, under Theo's cap
          { at: 0, x: 300, y: 330, z: 1990, yaw: 92, pitch: 5, fov: 32 },
          { at: "L1", x: 330, y: 330, z: 1990, yaw: 92, pitch: 5, fov: 30, ease: "out" },
          // the same high wide as midnight, in daylight: the street wakes up
          { at: "L1", x: 950, y: 1600, z: 4500, yaw: 188, pitch: 17, fov: 58, cut: true },
          { at: "L2", x: 950, y: 1680, z: 4650, yaw: 188, pitch: 18, fov: 56, ease: "out" },
          // the two of you walk off up the pavement (280/s), the camera backing away ahead of you
          { at: "L2", x: 900, y: 330, z: 3250, yaw: 180, pitch: 2, fov: 46, cut: true },
          { at: "L3", x: 900, y: 330, z: 4070, yaw: 180, pitch: 2, fov: 46, ease: "linear" },
          // closer, three-quarter: you look at Theo
          { at: "L3", x: 700, y: 320, z: 3870, yaw: 160, pitch: 2, fov: 40, cut: true },
          { at: "L4", x: 700, y: 320, z: 4906, yaw: 160, pitch: 2, fov: 40, ease: "linear" },
          // up and away behind you: a whole city, rested
          { at: "L4", x: 950, y: 700, z: 2600, yaw: 2, pitch: 6, fov: 50, cut: true },
          { at: "end", x: 950, y: 2400, z: 1600, yaw: 2, pitch: 24, fov: 56, ease: "inOut" },
        ],
        actors: [
          {
            id: "pipCap",
            look: "pipCap",
            seatY: 112,
            until: "L2",
            keys: [
              { at: 0, x: 960, z: 1960, yaw: -60, pose: "sitSleep", expr: "sleep", motion: "idle" },
              { at: "L0:wake", pose: "sit", expr: "calm" },
              { at: "L0:cap", expr: "happy" },
            ],
          },
          {
            id: "theoBare",
            look: "theoBare",
            seatY: 112,
            until: "L2",
            keys: [
              { at: 0, x: 960, z: 2120, yaw: -120, pose: "sitSleep", expr: "sleep", motion: "idle" },
              { at: "L1:waking", pose: "sit", expr: "relief" },
            ],
          },
          // walking off together (the cap back on Theo)
          {
            id: "pipWalk",
            look: "pip",
            from: "L2",
            keys: [
              { at: 0, x: 1020, z: 2400, yaw: 0, pose: "stand", expr: "happy", motion: "walk" },
              { at: "L2", z: 2400 },
              { at: "L3:keeping-0.3", yaw: 0 },
              { at: "L3:keeping", yaw: -30 },
              { at: "L3:you#2", expr: "relief" },
              { at: "L4-0.3", yaw: -30 },
              { at: "L4", yaw: 0 },
              { at: "end", z: 5808, ease: "linear" },
            ],
          },
          {
            id: "theoWalk",
            look: "theo",
            from: "L2",
            keys: [
              { at: 0, x: 860, z: 2400, yaw: 0, pose: "stand", expr: "happy", motion: "walk" },
              { at: "L2", z: 2400 },
              { at: "end", z: 5808, ease: "linear" },
            ],
          },
          ...benchers(5, null, "L1:waking", [3300]),
          ...crowd(12, 31, 19, [{ x: -930, spread: 80 }, { x: -820, spread: 40 }]),
        ],
      },
      // twists: the music drops out and a sting lands on the word (EP02 feedback: twists needed punch)
      musicDips: [{ at: "L4:turns", until: "L4:sleep+0.6", level: 0.2 }],
      sfx: [{ at: "L4:sleep-0.6", src: "sfx/reveal.wav", volume: 0.5 }],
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
        // the right half: the student's long sleep, the dolphin's half-brain, the three answers, you asking
        {
          type: "diagram",
          name: "reportSleep",
          at: "L1-0.4",
          until: "end",
          beats: {
            student: "L1:student", eleven: "L1:eleven", slept: "L1:slept", hours: "L1:hours",
            dolphins: "L2:dolphins", half: "L3:half", eye: "L3:eye", open: "L3:open",
            so: "L4:So", grid: "L4:grid", memories: "L4:memories", friendships: "L4:friendships", tell: "L5:Tell",
          },
        },
      ],
      sfx: [
        { at: "L1:hours", src: "sfx/tick.wav", volume: 0.3 },
        { at: "L3:open", src: "sfx/pop.wav", volume: 0.3 },
        { at: "L4:grid", src: "sfx/pop.wav", volume: 0.2 },
        { at: "L4:memories", src: "sfx/pop.wav", volume: 0.2 },
        { at: "L4:friendships", src: "sfx/pop.wav", volume: 0.2 },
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
