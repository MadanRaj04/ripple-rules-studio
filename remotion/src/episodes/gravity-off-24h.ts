import type { ActorKey, ActorSpec, EpisodeSpec, GripTarget, PropKind, PropSpec, SceneSpec } from "../engine/types";
import type { LookName } from "../character/looks";

/**
 * EP 02 (long form, ~11 min) — What If Earth's Gravity Switched Off for 24 Hours?
 *
 * Structure: cold open -> teaser montage -> sting -> rule -> 6 chapters with an escalation
 * curve (funny -> strange -> big -> deadly -> resolution) -> Ripple Report -> end card.
 * Retention devices used: montage cold open, chapter cards + progress bar, a teaser card
 * before each escalation, freeze frames, stamps, compare panels, a live countdown,
 * viewer questions, and a callback (Theo's hand) promised in the first 30 seconds.
 *
 * Physics notes (keep the Ripple Report honest). Only EARTH's gravity is off; the Sun and
 * Moon still pull, so Earth keeps orbiting the Sun.
 *  - Equator ground speed ~465 m/s (~1,670 km/h). Oslo (60°N) ~835 km/h.
 *  - Height above the curving ground on a tangent: sqrt(R^2 + (vt)^2) - R
 *      8 s -> ~1 m, 1 min -> ~60 m, 10 min -> ~6 km, 1 h -> ~215 km, 12 h -> ~14,700 km.
 *  - Staying on the spinning equator needs only w^2 R = 0.034 m/s^2, ~0.35% of g.
 *  - ISS: 7.66 km/s at 400 km. After 1 h ~22,000 km up; 24 h ~660,000 km (> Moon, 384,400 km).
 *    Escape speed at that distance ~1.1 km/s, so it is not recaptured when gravity returns.
 *  - Moon: ~1.02 km/s, tangent for 24 h = ~88,000 km travelled, only ~10,000 km farther away.
 *  - Atmosphere: hedged ("scientists can only estimate"). Free expansion; rough model gives
 *    surface pressure of a few % within ~10 min and Mars-like (<1%) within ~1 h.
 *  - Deep-rock rebound: hedged ("nobody knows exactly how violent").
 *  - Boiling: at Mars-like pressure (~0.6 kPa) water boils near 0 °C; room-temperature water has a
 *    vapour pressure of ~2.3 kPa, so a glass on a windowsill would boil with no heat added.
 *  - Cats right themselves using their sense of "down"; in weightlessness (parabolic flights) they
 *    twist and flail without finding it.
 */

/* ------------------------------------------------------------------ helpers */

const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898 + 4.1414) * 43758.5453;
  return x - Math.floor(x);
};
const A = (id: string, look: LookName, keys: ActorKey[], o: Partial<ActorSpec> = {}): ActorSpec => ({ id, look, keys, ...o });
/** floating actor: (x,y) is the hip */
const F = (id: string, look: LookName, keys: ActorKey[], o: Partial<ActorSpec> = {}): ActorSpec => ({ id, look, keys, grounded: false, shadowY: null, ...o });
const P = (kind: PropKind, keys: PropSpec["keys"], o: Partial<PropSpec> = {}): PropSpec => ({ kind, keys, ...o });
/** n drifting props scattered in a box, drifting by (dx,dy) over the scene */
const swarm = (kind: PropKind, n: number, seed: number, box: number[], d: number[], o: Partial<PropSpec> = {}): PropSpec[] =>
  Array.from({ length: n }, (_, i) => {
    const x = box[0] + rnd(seed + i * 3.1) * box[2];
    const y = box[1] + rnd(seed + i * 7.7) * box[3];
    const s = (o.keys?.[0]?.scale ?? 1) * (0.6 + rnd(seed + i * 1.3) * 0.7);
    return {
      kind,
      drift: true,
      seed: seed + i,
      ...o,
      keys: [
        { at: 0, x, y, scale: s },
        { at: "end", x: x + d[0] * (0.6 + rnd(seed + i) * 0.8), y: y + d[1] * (0.6 + rnd(seed + i * 2) * 0.8) },
      ],
    };
  });
/**
 * Ricochet in zero-g: straight lines at constant speed between contact points, spinning steadily.
 * Each contact gets a small burst at `hit` (where it touches). Returns the actor keys and the hooks.
 */
const ricochet = (start: string, pts: { x: number; y: number; hit?: { x: number; y: number; kind?: "dust" | "sparks" } }[], speed: number, rot0: number, spin: number, keyExtra: (i: number) => Partial<ActorKey> = () => ({})) => {
  const keys: ActorKey[] = [];
  const hooks: NonNullable<SceneSpec["hooks"]> = [];
  let tt = 0;
  pts.forEach((p, i) => {
    if (i > 0) tt += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) / speed;
    const at = `${start}+${tt.toFixed(2)}`;
    keys.push({ at, x: p.x, y: p.y, rot: rot0 + spin * tt, ease: "linear", ...keyExtra(i) });
    if (p.hit) hooks.push({ type: "burst", at, x: p.hit.x, y: p.hit.y, kind: p.hit.kind ?? "dust", count: 8, scale: 0.7 });
  });
  return { keys, hooks };
};
const KID1 = ricochet("L3:bouncing", [
  { x: 2700, y: 640 },
  { x: 3050, y: 740, hit: { x: 3090, y: 700 } },
  { x: 2880, y: 800, hit: { x: 2880, y: 870 } },
  { x: 2710, y: 560, hit: { x: 2670, y: 540 } },
  { x: 3050, y: 420, hit: { x: 3090, y: 400 } },
  { x: 2710, y: 290, hit: { x: 2670, y: 270 } },
  { x: 2960, y: 190 },
], 400, -20, 140, (i) => (i === 3 ? { pose: "starfish" } : i === 5 ? { pose: "celebrate" } : {}));
const KID2 = ricochet("L3:walls-0.3", [
  { x: 2900, y: 520 },
  { x: 2710, y: 640, hit: { x: 2670, y: 620 } },
  { x: 2840, y: 800, hit: { x: 2840, y: 870 } },
  { x: 3050, y: 560, hit: { x: 3090, y: 540 } },
  { x: 2710, y: 400, hit: { x: 2670, y: 380 } },
  { x: 2880, y: 300 },
], 380, 30, -120, (i) => (i === 2 ? { pose: "celebrate" } : i === 4 ? { pose: "starfish" } : {}));
/**
 * One person in a human chain: drifts slowly up into place (no flailing while others hold on),
 * reaches out, and grabs `grip` at `at`, arriving exactly where their hand meets the target.
 */
const chainLink = (id: string, look: LookName, i: number, grip: GripTarget, at: string, x: number, y: number, o: Partial<ActorSpec>): ActorSpec =>
  F(id, look, [
    { at: 0, x: x - 60 + rnd(i * 3.3) * 40, y: y + 170 + rnd(i * 5.1) * 90, rot: -10 + rnd(i * 2.2) * 30, facing: -1, pose: "starfish", motion: "float", expr: "scared" },
    { at: `${at}-0.8`, pose: "chainLink", expr: "determined" },
    { at, x, y, rot: -45, grip: { F: grip } },
    { at: `${at}+1.2`, expr: i % 3 === 0 ? "calm" : i % 3 === 1 ? "happy" : "determined" },
  ], { shadowY: 860, ...o });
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

/* ------------------------------------------------------------------ the episode */

export const gravityOff24h: EpisodeSpec = {
  id: "gravity-off-24h",
  title: "What If Earth's Gravity Switched Off for 24 Hours?",
  // Narrator: the "explainer" voice, designed with VoxCPM2 voice design (voices/explainer/voice.json)
  // and cloned per line through the accelerated engine. Natural pace, no time-stretch: the user found
  // stretched or style-prompted takes artificial (2026-12-05).
  // Pacing without stretching the voice: a real pause between the sentences of a line, and more air
  // between lines (default 0.28 s).
  voice: { provider: "voxcpm", ref: "voices/explainer", seed: 7, sentencePause: 0.5 },
  lineGap: 0.9,
  // the mix: narration 2 dB down; music (beds from scripts/music.mjs, all -16 LUFS) ~10 dB under the
  // voice in the gaps and ~16 dB under it while he speaks. Tuned 2026-12-05 by ear (the user's) and meter.
  voiceVolume: 0.8,
  music: {
    volume: 0.32,
    duck: 0.5,
    beds: [
      { from: "wake", src: "music/curious.wav" },
      { from: "ch2", src: "music/wander.wav" },
      { from: "ch5", src: "music/danger.wav" },
      { from: "ch6", src: "music/countdown.wav", fade: 0.8 },
      // gravity comes back: the music stops dead under the slam
      { from: "drop", src: null, fade: 0.05 },
      { from: "fallback", src: "music/resolve.wav", fade: 4 },
    ],
  },
  captions: true,
  progress: true,
  scenes: [
    /* =============================================================== COLD OPEN */
    {
      id: "wake",
      set: "bedroom",
      weather: { kind: "zeroG", intensity: 0.35 },
      setProps: { tod: "dawn", zeroG: true },
      setKeys: [
        { at: "L1+0.6", blanketLift: 0 },
        { at: "L2.end", blanketLift: 1 },
      ],
      fx: { rays: true, dust: true },
      hud: hud("HOUR 0 / 24", "7:00 AM"),
      lines: [
        "Seven a.m. Your alarm goes off, and something feels wrong.",
        "You reach for it, and your whole body peels off the mattress.",
        "Your pillow drifts past your face. Your phone is floating near the ceiling.",
        "Overnight, the planet *let* *go* of you.",
      ],
      hold: 1.6,
      camera: [
        { at: 0, x: 1450, y: 640, zoom: 1.6 },
        { at: "L1", x: 1400, y: 610, zoom: 1.35 },
        { at: "L2", x: 1260, y: 520, zoom: 1.1 },
        { at: "L3", x: 980, y: 540, zoom: 1 },
      ],
      actors: [
        F("pip", "pip", [
          { at: 0, x: 1530, y: 706, rot: -90, pose: "lie", expr: "sleep", motion: "idle" },
          { at: "L0:something", expr: "calm" },
          { at: "L0:wrong", expr: "worried" },
          // reaches for the alarm (only the arm moves) ... then the whole body slowly lifts off the mattress
          { at: "L1-0.3", x: 1530, y: 706, rot: -90 },
          { at: "L1:reach", x: 1400, y: 700, rot: -62, expr: "determined", grip: { F: { prop: "alarm" } }, hang: false },
          { at: "L1:peels", x: 1400, y: 700, rot: -62, expr: "shocked", grip: null },
          { at: "L1:off", motion: "float" },
          { at: "L1.end+0.3", x: 1470, y: 540, rot: -72 },
          { at: "L2:pillow", pose: "starfish", expr: "scared" },
          { at: "L2:phone", x: 1400, y: 500, rot: -45, pose: "reachUp", expr: "awe" },
          { at: "L3", x: 1330, y: 400, rot: -30, pose: "float", expr: "awe" },
          { at: "end", x: 1290, y: 370, rot: -12 },
        ], { ripples: ["L3+0.2"] }),
      ],
      props: [
        P("alarm", [{ at: 0, x: 1205, y: 728, scale: 0.7 }, { at: "L1:peels", x: 1205, y: 728 }, { at: "end", x: 880, y: 380 }], { drift: "L1:peels", id: "alarm" }),
        P("pillow", [{ at: 0, x: 1640, y: 720, opacity: 0 }, { at: "L2:pillow-0.3", x: 1640, y: 720, opacity: 0 }, { at: "L2:pillow", x: 1600, y: 660, opacity: 1 }, { at: "L2:face+0.4", x: 1300, y: 470, rot: 35 }, { at: "end", x: 1000, y: 330, rot: 80 }], { drift: "L2:face" }),
        P("phone", [{ at: 0, x: 760, y: 300, rot: 40, scale: 0.8 }, { at: "end", x: 700, y: 260 }], { drift: true }),
        ...swarm("water", 3, 11, [600, 300, 300, 200], [-60, -60], { keys: [{ at: 0, scale: 0.6 }] }),
      ],
      hooks: [
        { type: "insert", at: "L0+1.2", dur: 1.8, shot: "clock", title: "7:00", tone: "warm" },
        { type: "punch", at: "L1+1.6", zoom: 1.25, dur: 0.8 }],
      overlays: [{ type: "title", at: "L3+0.2", until: "end", kicker: "What if, for 24 hours,", line: "Gravity switched off?", highlight: "GRAVITY" }],
      sfx: [
        { at: "L0", src: "sfx/alarm.wav", volume: 0.35 },
        { at: "L1+1.6", src: "sfx/impact.wav", volume: 0.5 },
        { at: "L3+0.2", src: "sfx/ripple.wav", volume: 0.7 },
      ],
    },

    /* --------------------------------------------------------------- TEASER MONTAGE */
    {
      id: "teaser",
      set: "void",
      enter: "cut",
      lines: [
        "In the next twenty-four hours, the *oceans* will lift off the seafloor.",
        "The space station will fly farther away than the *Moon*.",
        "The sky itself will start to *leave*.",
        "And one hand will decide whether you are still here when gravity comes back.",
      ],
      montage: [
        { scene: "ocean-lift", at: "L3", seconds: 4.2, label: "Hour 12" },
        { scene: "iss", at: "L2+1", seconds: 3.6, label: "Hour 1" },
        { scene: "air-leaves", at: "L3", seconds: 3.4, label: "Minute 10" },
        { scene: "anchor", at: "L0+1", seconds: 4.6, label: "Minute 2" },
      ],
      sfx: [
        { at: 0, src: "sfx/glitch.wav", volume: 0.4 },
        { at: 4.2, src: "sfx/glitch.wav", volume: 0.4 },
        { at: 7.8, src: "sfx/glitch.wav", volume: 0.4 },
        { at: 11.2, src: "sfx/riser.wav", volume: 0.5 },
      ],
    },

    /* --------------------------------------------------------------- STING */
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

    /* --------------------------------------------------------------- THE RULE */
    {
      id: "rule",
      set: "void",
      enter: "ripple",
      hud: hud("HOUR 0 / 24", "7:00 AM"),
      lines: [
        "Here is the rule. For twenty-four hours, *Earth's* gravity is switched off.",
        "Only Earth's. The Sun still pulls on us, and so does the Moon.",
        "You still have mass. You just *weigh* nothing at all.",
        "So the tiniest push sends you floating, and nothing pulls you back down.",
      ],
      actors: [
        F("pip", "pip", [
          { at: 0, x: 960, y: 800, scale: 1.15, opacity: 0, pose: "float", motion: "float", expr: "neutral" },
          { at: "L2", opacity: 0 },
          { at: "L2+0.4", opacity: 1 },
          { at: "L2+1.4", expr: "think" },
          // a fingertip push on the ball: the ball flies one way, Pip drifts the other
          { at: "L3:tiniest", pose: "reachForward", expr: "happy", grip: { F: { prop: "ball" } }, hang: false },
          { at: "L3:push", x: 960, rot: 0, grip: null, expr: "shocked" },
          { at: "L3:floating", expr: "happy" },
          { at: "end", x: 720, rot: -25, pose: "float", ease: "out" },
        ]),
      ],
      props: [P("ball", [{ at: 0, x: 1110, y: 690, opacity: 0 }, { at: "L2", opacity: 0 }, { at: "L2+0.4", opacity: 1 }, { at: "L3:push", x: 1110, y: 690 }, { at: "end", x: 2100, y: 600, ease: "push" }], { drift: "L3:push", id: "ball" })],
      ripples: [{ at: "L3:push", x: 1110, y: 690, scale: 0.5, flat: false }],
      overlays: [
        { type: "ruleCard", at: 0.15, until: "L1.end+0.3", rule: "Earth's gravity:", oldValue: "ON", newValue: "OFF", number: 1 },
        { type: "stat", at: "L2+0.2", until: "L3.end", label: "Your weight", from: 62, to: 0, unit: "KG", verdict: "Weightless", sub: "Your mass: still 62 kg" },
      ],
      sfx: [
        { at: 1.5, src: "sfx/impact.wav", volume: 0.5 },
        { at: "L3+1.2", src: "sfx/pop.wav", volume: 0.5 },
      ],
    },

    /* =============================================================== PART 1 · THE FIRST MINUTE */
    chapter("ch1", 1, "The First Minute", "Your home stops making sense"),
    {
      id: "kitchen",
      set: "kitchen",
      weather: { kind: "zeroG", intensity: 0.5 },
      setProps: { tod: "day", zeroG: true },
      fx: { rays: true, dust: true },
      hud: hud("HOUR 0 / 24", "7:00 AM"),
      lines: [
        "You drift into the kitchen, pushing off the door frame like a swimmer.",
        "You try to pour coffee. It leaves the pot as one big, wobbling *bubble*.",
        "The toast pops up, and keeps going.",
        "Your cereal spreads out into a slowly spinning galaxy.",
        "Every crumb you drop is still here. It just never lands.",
      ],
      camera: [
        { at: 0, x: 760, y: 560, zoom: 1.05 },
        { at: "L1", x: 800, y: 560, zoom: 1.3 },
        { at: "L2", x: 860, y: 480, zoom: 1.2 },
        { at: "L3", x: 820, y: 470, zoom: 1.1 },
        { at: "L4:crumb", x: 800, y: 520, zoom: 1.35 },
      ],
      actors: [
        F("pip", "pip", [
          // crouched in the doorway, one hand on the frame ... push off and glide in like a swimmer
          { at: 0, x: 290, y: 640, rot: 0, pose: "crouchFloat", motion: "none", expr: "determined", facing: 1, grip: { B: { x: 205, y: 560 } }, hang: false },
          { at: "L0:pushing", x: 290, y: 640, rot: 0, grip: null },
          { at: "L0:pushing+0.1", pose: "glide" },
          { at: "L0:pushing+1.0", rot: 70 },
          { at: "L0.end", x: 600, y: 650, rot: 10, pose: "float", motion: "float", expr: "happy", ease: "push" },
          // reaches the coffee pot, takes it and tips it
          { at: "L1:pour-0.6", x: 600, y: 720, pose: "reachForward", expr: "neutral", grip: { F: { prop: "pot", dx: 0, dy: -60 } }, hang: false },
          { at: "L1:pour+0.6", x: 640, y: 700 },
          { at: "L1:leaves", expr: "shocked" },
          { at: "L1.end", x: 640, y: 700, grip: null, pose: "float" },
          // watches the toast pop and keep going, then the cereal galaxy
          { at: "L2:pops", expr: "awe", pose: "shock" },
          { at: "L2:keeps", pose: "float" },
          { at: "L3:galaxy", expr: "happy", pose: "reachUp", rot: 10 },
          { at: "L4:never", expr: "smug", pose: "float" },
          { at: "end", x: 560, y: 440 },
        ]),
      ],
      props: [
        P("door", [{ at: 0, x: 70, y: 990, scale: 1.8, v: 1 }], { layer: "back" }),
        P("coffeePot", [{ at: 0, x: 720, y: 676 }, { at: "L1:pour-0.2", x: 720, y: 676, rot: 0 }, { at: "L1:pour+0.6", x: 730, y: 640, rot: 100 }, { at: "L1.end", x: 732, y: 638, rot: 102 }, { at: "end", x: 760, y: 610, rot: 115 }], { id: "pot", drift: "L1.end" }),
        P("coffeeBlob", [{ at: 0, x: 830, y: 610, opacity: 0, scale: 0.6 }, { at: "L1:leaves-0.3", x: 830, y: 610, opacity: 0, scale: 0.6 }, { at: "L1:leaves+0.3", x: 860, y: 590, opacity: 1, scale: 2.4, ease: "out" }, { at: "end", x: 960, y: 480 }], { drift: "L1:leaves", id: "blob" }),
        P("toast", [{ at: 0, x: 1000, y: 650, scale: 0.8 }, { at: "L2:pops", x: 1000, y: 650, rot: 0 }, { at: "L2:pops+2.6", x: 1040, y: -160, rot: 160, ease: "push" }], { drift: "L2:keeps", spin: 30, id: "toast" }),
        P("toaster", [{ at: 0, x: 1000, y: 722 }]),
        P("cereal", [{ at: 0, x: 760, y: 600, opacity: 0, scale: 0.4 }, { at: "L3", opacity: 0, scale: 0.4 }, { at: "L3+0.4", opacity: 1 }, { at: "end", x: 800, y: 520, scale: 2.2 }]),
      ],
      ripples: [{ at: "L1:leaves", x: 860, y: 590, scale: 0.5, flat: false }],
      hooks: [
        { type: "insert", at: "L1:bubble", dur: 2, shot: "object", prop: "coffeeBlob", tone: "warm", zeroG: true },
        { type: "punch", at: "L1:leaves", zoom: 1.2, dur: 1.2 },
        { type: "burst", at: "L4:crumb", x: 800, y: 520, kind: "debris", count: 14, scale: 0.6 },
        { type: "punch", at: "L4:never", zoom: 1.1, dur: 1.4 }],
      overlays: [{ type: "callout", at: "L2:keeps", until: "L2.end+0.6", text: "Nothing stops it", prop: "toast", dy: 30, side: "right" }],
      sfx: [
        { at: "L1+0.7", src: "sfx/pop.wav", volume: 0.6 },
        { at: "L2+0.2", src: "sfx/pop.wav", volume: 0.5 },
      ],
    },
    {
      id: "flame",
      set: "kitchen",
      weather: { kind: "dust", intensity: 0.4 },
      setProps: { tod: "night", zeroG: true },
      grade: "night",
      hud: hud("HOUR 0 / 24", "7:01 AM"),
      hooks: [
        { type: "insert", at: "L0+1.2", dur: 2, shot: "object", prop: "flame", tone: "night", zeroG: true },
        { type: "focus", at: "L2+0.4", until: "L2.end" },
        { type: "punch", at: "L2+2.2", zoom: 1.12, dur: 2 },
      ],
      lines: [
        "Even fire changes. Your birthday candle burns as a little, glowing *ball*.",
        "Normally, hot air rises and stretches a flame into a teardrop.",
        "With no weight, hot air doesn't rise. So the flame just sits there, round and dim.",
      ],
      camera: [
        { at: 0, x: 900, y: 560, zoom: 1.8 },
        { at: "L1", x: 900, y: 560, zoom: 2.2 },
        { at: "end", x: 900, y: 560, zoom: 1.9 },
      ],
      actors: [F("pip", "pip", [{ at: 0, x: 1130, y: 600, rot: -12, pose: "think", motion: "float", expr: "awe", facing: -1 }, { at: "L2", expr: "think" }])],
      props: [P("flame", [{ at: 0, x: 860, y: 560, scale: 1 }, { at: "end", x: 860, y: 552, scale: 1.05 }])],
      overlays: [
        { type: "compare", at: "L1+0.3", until: "L2.end", title: "Same candle", left: { label: "With gravity", value: "Teardrop" }, right: { label: "Without", value: "Sphere" }, winner: "right" },
      ],
    },
    {
      id: "cat",
      set: "bedroom",
      weather: { kind: "zeroG", intensity: 0.35 },
      setProps: { tod: "day", zeroG: true },
      fx: { dust: true },
      hud: hud("HOUR 0 / 24", "7:01 AM"),
      lines: [
        "Your cat is *not* impressed.",
        "Every jump sends it sailing across the room in a perfectly straight line.",
        "Nothing curves anymore. Whatever direction you push, you go, until you hit something.",
        "It twists in the air, trying to land on its feet. But there's no down to land on.",
      ],
      // the bedroom set is one frame wide (the camera never shows past x 0..1920): on screen its side
      // walls fill the outer ~70 px, so Pip pushes off at x ~1965 and bonks at x ~40
      camera: [
        { at: 0, x: 960, y: 560, zoom: 1.15 },
        { at: "L1+2.4", x: 960, y: 560, zoom: 1.15 },
        { at: "L1.end", x: 1240, y: 560, zoom: 1.15 },
        { at: "L2:push", x: 1240, y: 560, zoom: 1.15 },
        { at: "L2:hit", x: 835, y: 560, zoom: 1.15 },
        { at: "L3", x: 940, y: 530, zoom: 1.08 },
        { at: "end", x: 1100, y: 520, zoom: 1.05 },
      ],
      actors: [
        F("pip", "pip", [
          { at: 0, x: 1350, y: 520, rot: 10, pose: "shrug", motion: "float", expr: "smug", facing: -1 },
          { at: "L1", expr: "happy" },
          // drifts back to the right-hand wall, then shows it: push off, glide dead straight across, bonk into the far wall
          { at: "L1.end", x: 1965, y: 590, rot: 0, pose: "crouchFloat", expr: "determined", grip: { B: { x: 2030, y: 500 } }, hang: false },
          { at: "L2:push-0.15", rot: 0 },
          { at: "L2:push", x: 1965, y: 590, pose: "glide", grip: null, motion: "none" },
          { at: "L2:push+0.7", rot: -70 },
          { at: "L2:hit", x: 105, y: 560, ease: "push" },
          { at: "L2:hit+0.05", pose: "holdHead", expr: "hurt" },
          { at: "L2:hit+0.7", x: 230, y: 535, rot: -50, ease: "out", motion: "float" },
          { at: "L3:twists", expr: "sad", pose: "float" },
          { at: "L3:down", expr: "awe" },
        ]),
      ],
      props: [
        P("cat", [{ at: 0, x: 420, y: 880, rot: 0 }, { at: "L1", x: 420, y: 880, rot: 0 }, { at: "L1+0.4", x: 520, y: 760, rot: -20 }, { at: "L2+1", x: 1600, y: 240, rot: -30, ease: "linear" }, { at: "L3:twists", x: 1630, y: 226, rot: 40 }, { at: "L3:feet", rot: 230 }, { at: "L3:down", rot: 320 }, { at: "end", x: 1680, y: 205, rot: 500 }], { spin: 0 }),
        P("book", [{ at: 0, x: 1480, y: 330 }, { at: "end", x: 1520, y: 300 }], { drift: true }),
      ],
      hooks: [
        { type: "freeze", at: "L1+1.6", dur: 1.6, label: "Zero regrets", sub: "a cat, currently in orbit around your lamp" },
        { type: "shake", at: "L2:hit", dur: 0.4, amp: 12 },
        { type: "burst", at: "L2:hit", x: 30, y: 480, kind: "sparks", count: 10, scale: 0.8 },
      ],
      overlays: [{ type: "stamp", at: "L3:down", until: "end", text: "Down: not found", x: 1380, y: 430, rot: -6, color: "mint" }],
      hold: 1,
      sfx: [{ at: "L1+0.4", src: "sfx/whoosh.wav", volume: 0.5 }, { at: "L2:hit", src: "sfx/impact.wav", volume: 0.45 }],
    },
    {
      id: "mass",
      set: "kitchen",
      weather: { kind: "zeroG", intensity: 0.3 },
      setProps: { tod: "day", zeroG: true, fridge: false }, // the fridge below is the kitchen's own
      hud: hud("HOUR 0 / 24", "7:02 AM"),
      lines: [
        "And when you do hit something, it still *hurts*.",
        "You have no weight, but you still have mass. Stopping takes just as much force as before.",
        "A fridge drifting toward you is still a fridge.",
      ],
      camera: [
        { at: 0, x: 1100, y: 540, zoom: 1 },
        { at: "L2", x: 1250, y: 560, zoom: 1.25 },
      ],
      actors: [
        F("pip", "pip", [
          // drifting up ... head hits the cabinet: weightless, but it still hurts
          { at: 0, x: 780, y: 810, rot: 8, pose: "float", motion: "float", expr: "neutral", facing: 1 },
          { at: "L0:hit", x: 780, y: 690, ease: "in" },
          { at: "L0:hit+0.03", pose: "holdHead", expr: "hurt" },
          { at: "L0:hurts+0.4", x: 790, y: 770, ease: "out" },
          { at: "L1", pose: "float", expr: "neutral" },
          // the fridge drifts in: arms out, brace
          { at: "L2:fridge", expr: "worried", pose: "brace" },
          { at: "L2+1.2", expr: "scared", motion: "tremble" },
        ]),
      ],
      props: [P("fridge", [{ at: 0, x: 1440, y: 980, rot: 0 }, { at: "L2", x: 1440, y: 980, rot: 0 }, { at: "end", x: 1100, y: 900, rot: -8, ease: "in" }])],
      overlays: [
        { type: "compare", at: "L1", until: "L1.end+0.3", title: "You, right now", left: { label: "Weight", value: "0 kg" }, right: { label: "Mass", value: "62 kg" }, winner: "right", place: "top" },
        { type: "stamp", at: "L2+0.8", until: "end", text: "Still heavy", x: 1260, y: 300, color: "alert" },
      ],
      hooks: [{ type: "punch", at: "L1+3", zoom: 1.1, dur: 2 },
        { type: "shake", at: "L0:hit", dur: 0.4, amp: 12 },
        { type: "burst", at: "L0:hit", x: 790, y: 425, kind: "sparks", count: 12, scale: 0.9 },
        { type: "shake", at: "L2+0.8", dur: 0.5, amp: 14 }],
      sfx: [{ at: "L2+0.8", src: "sfx/impact.wav", volume: 0.6 }],
    },

    /* =============================================================== PART 2 · THE STREET */
    chapter("ch2", 2, "The Street", "Everyone is holding on to something"),
    {
      id: "street",
      set: "street",
      weather: { kind: "zeroG", intensity: 0.6, wind: 0.3 },
      setProps: { tod: "day", crowd: "hold", crowdCount: 9 },
      fx: { rays: true },
      hud: hud("HOUR 0 / 24", "7:04 AM"),
      lines: [
        "Outside, your whole street is holding on to something.",
        "Mrs. Okafor from next door is wrapped around a lamp post like a flag in the wind.",
        "Mr. Lee is clinging to his car door, still in his work clothes.",
        "And the kids are bouncing off the walls, having the best morning of their lives.",
        "A neighbor's dog drifts past, paddling at the air as if it's swimming.",
      ],
      camera: [
        { at: 0, x: 1100, y: 540, zoom: 0.95 },
        { at: "L1", x: 1520, y: 500, zoom: 1.2 },
        { at: "L2", x: 2250, y: 560, zoom: 1.15 },
        { at: "L3", x: 2700, y: 480, zoom: 1.05 },
        { at: "L3.end", x: 2700, y: 480, zoom: 1.05 },
        { at: "L4:dog+0.4", x: 1950, y: 640, zoom: 1.35 },
      ],
      props: [
        P("lampPost", [{ at: 0, x: 1500, y: 850 }], { layer: "back", id: "okaforLamp" }),
        P("lampPost", [{ at: 0, x: 3100, y: 850 }], { layer: "back" }),
        P("lampPost", [{ at: 0, x: 2650, y: 850 }], { layer: "back" }),
        P("car", [{ at: 0, x: 2200, y: 968 }, { at: "end", x: 2220, y: 930, rot: -3 }], { drift: "L2", spin: 0.8, color: "#3E6FA8", id: "leeCar" }),
        // paddles at the air when the camera finds it
        P("dog", [
          { at: 0, x: 1880, y: 760, rot: -10 }, { at: "L4:paddling", x: 1925, y: 690, rot: -10 },
          { at: "L4:paddling+0.4", rot: 10 }, { at: "L4:paddling+0.8", rot: -10 }, { at: "L4:paddling+1.2", rot: 10 },
          { at: "L4:paddling+1.6", rot: -10 }, { at: "L4:paddling+2.0", rot: 10 }, { at: "end", x: 1960, y: 640, rot: 0 },
        ], { drift: true, spin: 0 }),
        ...swarm("leaf", 8, 21, [1200, 200, 1800, 500], [120, -140]),
      ],
      actors: [
        F("pip", "pip", [{ at: 0, x: 880, y: 600, rot: -12, pose: "float", motion: "float", expr: "awe" }, { at: "L3", expr: "happy" }, { at: "end", x: 1000, y: 560 }], { shadowY: 860 }),
        F("okafor", "neighbor", [{ at: 0, x: 1657, y: 600, rot: -56, facing: -1, pose: "grab", motion: "float", expr: "scared", grip: { F: { prop: "okaforLamp", dy: -300 }, B: { prop: "okaforLamp", dy: -250 } } }, { at: "L1.end", expr: "worried" }], { shadowY: 860 }),
        F("lee", "office", [{ at: 0, x: 2040, y: 720, rot: 112, pose: "grab", motion: "float", expr: "worried", facing: 1, grip: { F: { prop: "leeCar", dx: -40, dy: -62 }, B: { prop: "leeCar", dx: 10, dy: -58 } } }, { at: "L2+1", expr: "smug" }], { shadowY: 860 }),
        F("kid1", "kid", [
          { at: 0, x: 2700, y: 640, rot: -20, pose: "celebrate", motion: "float", expr: "happy" },
          ...KID1.keys,
        ], { shadowY: 860 }),
        F("kid2", "kid", [
          { at: 0, x: 2900, y: 520, rot: 30, pose: "starfish", motion: "float", expr: "happy" },
          ...KID2.keys,
        ], { shadowY: 860, outfit: { top: "hoodie", topColor: "#2F8F86", bottom: "shorts", bottomColor: "#1A1930", shoes: "#E8DFCF", longSleeves: true } }),
      ],
      hooks: [
        ...KID1.hooks,
        ...KID2.hooks,
      ],
      overlays: [
        { type: "meter", at: "L1+3.4", until: "L2+0.4", actor: "okafor", label: "Grip", from: 100, to: 64, tone: "alert" },
        { type: "meter", at: "L3:morning", until: "L4", actor: "kid1", label: "Fun", from: 10, to: 100, tone: "joy" },
        { type: "nameTag", at: "L1+0.3", until: "L1.end+0.3", actor: "okafor", name: "Mrs. Okafor", role: "Neighbor", dx: -120, dy: 40 },
        { type: "nameTag", at: "L2+0.2", until: "L2.end+0.2", actor: "lee", name: "Mr. Lee", role: "Running late", dx: 60, dy: 30 },
      ],
    },
    {
      id: "cars",
      set: "street",
      weather: { kind: "zeroG", intensity: 0.5 },
      setProps: { tod: "day", trees: false, crowd: "float", crowdCount: 8 },
            hud: hud("HOUR 0 / 24", "7:05 AM"),
      lines: [
        "The cars are a different story.",
        "Tires only grip the road because the car's weight presses them down. No weight, *no* *grip*.",
        "So a car that was moving keeps moving. It can't brake. It can't turn.",
        "A city bus glides through the intersection in total silence, its driver stamping on a brake that does nothing.",
      ],
      camera: [
        { at: 0, x: 1200, y: 600, zoom: 1.1 },
        { at: "L2", x: 1700, y: 600, zoom: 1 },
        { at: "L3", x: 2100, y: 640, zoom: 0.9 },
        { at: "end", x: 2500, y: 640, zoom: 0.95 },
      ],
      props: [
        P("car", [{ at: 0, x: 700, y: 968 }, { at: "L1", x: 1000, y: 968 }, { at: "L2.end", x: 2100, y: 940, rot: -2, ease: "linear" }, { at: "end", x: 3000, y: 910, rot: -4, ease: "linear" }], { color: "#B8BEC6" }),
        P("bus", [{ at: 0, x: -200, y: 990, scale: 0.9 }, { at: "L3", x: -200, y: 990, scale: 0.9 }, { at: "end", x: 3100, y: 970, rot: -1, ease: "push" }], { id: "bus" }),
        P("lampPost", [{ at: 0, x: 1400, y: 850 }], { layer: "back", id: "pipLamp" }),
      ],
      actors: [
        F("pip", "pip", [{ at: 0, x: 1560, y: 560, rot: -56, pose: "grab", motion: "float", expr: "worried", facing: -1, grip: { F: { prop: "pipLamp", dy: -310 }, B: { prop: "pipLamp", dy: -260 } } }, { at: "L3", expr: "shocked" }], { shadowY: 860 }),
      ],
      overlays: [
        { type: "meter", at: "L3+3.4", until: "end", actor: "pip", label: "Panic", from: 30, to: 88, tone: "alert" },
        { type: "stamp", at: "L1+2.6", until: "L1.end+0.5", text: "No grip", x: 1300, y: 330, rot: -6, color: "alert" },
        { type: "callout", at: "L3+1.2", until: "end", text: "Brakes: useless", prop: "bus", dy: -120, side: "left" },
      ],
      hooks: [
        { type: "speedlines", at: "L3+0.4", until: "L3+2.4" },
        { type: "punch", at: "L1+2.6", zoom: 1.15, dur: 0.8 },
      ],
      sfx: [
        { at: "L1+2.6", src: "sfx/impact.wav", volume: 0.5 },
        { at: "L3+0.4", src: "sfx/whoosh.wav", volume: 0.6 },
      ],
    },
    {
      id: "chain",
      set: "street",
      weather: { kind: "zeroG", intensity: 0.6, wind: 0.4 },
      setProps: { tod: "day", crowd: "hold", crowdCount: 10 },
      fx: { rays: true },
      hud: hud("HOUR 0 / 24", "7:06 AM"),
      hooks: [
        { type: "insert", at: "L2:every", until: "L2.end", shot: "topdown", title: "Every street" },
      ],
      lines: [
        "So people do the only thing that works. They *hold* *hands*.",
        "One neighbor grabs a railing. The next one grabs her. Then the next.",
        "Within minutes, every street has human chains, tied to anything bolted to the ground.",
        "Nobody knows the person on either side of them. Nobody lets go.",
      ],
      camera: [
        { at: 0, x: 900, y: 620, zoom: 1.2 },
        { at: "L1", x: 1300, y: 520, zoom: 1 },
        { at: "L2", x: 1450, y: 500, zoom: 1 },
        { at: "L2.end", x: 1450, y: 500, zoom: 1 },
        { at: "L3:lets", x: 1800, y: 620, zoom: 1.35 },
      ],
      props: [
        P("lampPost", [{ at: 0, x: 600, y: 850 }], { layer: "back", id: "chainLamp" }),
        P("bench", [{ at: 0, x: 2400, y: 860 }], { layer: "back" }),
      ],
      actors: [
        // drifting up helplessly ... one grabs the lamp, each next one drifts into place and grabs a hand
        chainLink("n1", "grandpa", 0, { prop: "chainLamp", dy: -300 }, "L1:grabs", 770, 598, {}),
        chainLink("n2", "neighbor", 1, { actor: "n1" }, "L1:grabs#2", 983, 608, { outfit: 3 }),
        chainLink("n3", "neighbor", 2, { actor: "n2" }, "L1:next#2", 1197, 620, { outfit: 7 }),
        chainLink("n4", "jogger", 3, { actor: "n3" }, "L1:next#2+0.5", 1410, 623, {}),
        chainLink("n5", "neighbor", 4, { actor: "n4" }, "L1:next#2+1.0", 1607, 598, { outfit: 12 }),
        chainLink("pip", "pip", 5, { actor: "n5" }, "L1:next#2+1.5", 1821, 671, {}),
        chainLink("n6", "dad", 6, { actor: "pip" }, "L1:next#2+2.0", 2029, 669, {}),
        chainLink("n7", "neighbor", 7, { actor: "n6" }, "L1:next#2+2.5", 2242, 679, { outfit: 21 }),
      ],
      overlays: [{ type: "question", at: "L3.end+0.2", until: "end", text: "What would YOU grab first?" }],
      hold: 2.6,
      sfx: [{ at: "L3.end+0.2", src: "sfx/pop.wav", volume: 0.5 }],
    },
    {
      id: "gps",
      physics: { gravity: 0 },
      set: "orbit",
      setProps: { earthY: 1260, earthR: 2.2, moon: false },
      hud: hud("HOUR 0 / 24", "7:10 AM"),
      lines: [
        "You pull out your phone to check the news. The map spins, and gives up.",
        "GPS satellites only stay in orbit because Earth's gravity keeps bending their path.",
        "Now they are flying off in straight lines, and every map on Earth is slowly going *wrong*.",
      ],
      camera: [
        { at: 0, x: 960, y: 560, zoom: 1.1 },
        { at: "end", x: 960, y: 520, zoom: 0.9 },
      ],
      props: [
        P("satellite", [{ at: 0, x: 420, y: 520, rot: -20, scale: 0.6 }, { at: "L1+1", x: 470, y: 470, rot: -20 }, { at: "end", x: -80, y: 160, rot: -30, ease: "in" }]),
        P("satellite", [{ at: 0, x: 960, y: 300, rot: 0, scale: 0.6 }, { at: "L1+1", x: 960, y: 290 }, { at: "end", x: 1060, y: -100, rot: 10, ease: "in" }], { id: "gps" }),
        P("satellite", [{ at: 0, x: 1500, y: 520, rot: 20, scale: 0.6 }, { at: "L1+1", x: 1450, y: 470, rot: 20 }, { at: "end", x: 2050, y: 200, rot: 30, ease: "in" }]),
        P("phone", [{ at: 0, x: 960, y: 640, scale: 3, opacity: 1 }, { at: "L0.end-0.3", x: 960, y: 640, scale: 3, opacity: 1 }, { at: "L1+0.4", x: 960, y: 720, scale: 2.6, opacity: 0 }]),
      ],
      overlays: [{ type: "callout", at: "L1+0.6", until: "L1.end+0.4", text: "GPS satellite", prop: "gps", side: "right" }],
      hooks: [
        { type: "insert", at: "L0+0.6", until: "L1", shot: "phone", screen: "map", title: "GPS signal lost", tone: "day" },
        { type: "glitch", at: "L2+2", dur: 0.4 },
        { type: "punch", at: "L2+4", zoom: 1.12, dur: 1.6 },
{ type: "glitch", at: "L0+2.4", dur: 0.6 }],
      sfx: [{ at: "L0+2.4", src: "sfx/glitch.wav", volume: 0.5 }],
    },
    {
      id: "planes",
      physics: { gravity: 0 },
      set: "sky",
      setProps: { tod: "day" },
      setKeys: [
        { at: 0, altitude: 0.18 },
        { at: "end", altitude: 0.28 },
      ],
      hud: hud("HOUR 0 / 24", "7:12 AM"),
      lines: [
        "Up above, every plane in the sky suddenly *lurches* upward.",
        "Their wings were built to fight weight, and now there is no weight to fight.",
        "Pilots have to point the nose down, just to stay level.",
        "And then you notice something strange. You are rising too. And you didn't push off anything.",
      ],
      camera: [
        { at: 0, x: 960, y: 540, zoom: 1 },
        { at: "L3", x: 960, y: 540, zoom: 1.1 },
      ],
      props: [
        P("plane", [{ at: 0, x: 300, y: 620, rot: 0, scale: 0.9 }, { at: "L0+0.8", x: 520, y: 600, rot: 0 }, { at: "L1", x: 900, y: 380, rot: -14, ease: "out" }, { at: "L2+0.8", x: 1200, y: 360, rot: 8 }, { at: "end", x: 2300, y: 420, rot: 4 }]),
      ],
      actors: [F("pip", "pip", [{ at: 0, x: 960, y: 1400, opacity: 0, pose: "float", motion: "float", expr: "awe" }, { at: "L3", x: 960, y: 1300, opacity: 1 }, { at: "L3+1.4", expr: "shocked" }, { at: "end", x: 960, y: 820, pose: "starfish", motion: "flail", ease: "in" }])],
      hooks: [
        { type: "focus", at: "L1+1", until: "L1.end" },
        { type: "punch", at: "L1+3", zoom: 1.12, dur: 1.8 },
        { type: "shake", at: "L0+0.8", dur: 0.6, amp: 12 },
        { type: "punch", at: "L3+1.4", zoom: 1.2, dur: 1 },
      ],
      overlays: [{ type: "teaser", at: "end-2.3", until: "end", text: "But why are you rising?", sub: "It's not the wind" }],
      sfx: [
        { at: "L0+0.8", src: "sfx/whoosh.wav", volume: 0.6 },
        { at: "end-2.6", src: "sfx/riser.wav", volume: 0.5 },
        { at: "end-2.3", src: "sfx/impact.wav", volume: 0.6 },
      ],
      hold: 2.4,
    },

    /* =============================================================== PART 3 · WHY YOU RISE */
    chapter("ch3", 3, "Why You Rise", "The planet is spinning out from under you"),
    {
      id: "spin",
      physics: { gravity: 0 },
      set: "void",
      hud: hud("HOUR 0 / 24", "7:13 AM"),
      hooks: [
        { type: "punch", at: "L2+3", zoom: 1.1, dur: 2 },
        { type: "punch", at: "L3+0.6", zoom: 1.08, dur: 1.4 },
      ],
      lines: [
        "Here's why. Earth is spinning.",
        "At the equator, the ground under you moves at about one thousand six hundred and seventy kilometers an hour.",
        "Gravity was the thing bending your path into a circle around the planet.",
        "Without it, you keep going in a *straight* line, and the round Earth curves away beneath you.",
      ],
      overlays: [
        { type: "diagram", name: "earthSpin", at: 0.2, until: "end", tangentAt: "L2+0.5", departAt: "L3" },
        { type: "bigWord", at: "L1+1.2", until: "L1.end+0.3", text: "1,670 KM/H", sub: "speed of the ground at the equator", y: 170 },
      ],
      hold: 1.2,
      sfx: [{ at: "L3", src: "sfx/whoosh.wav", volume: 0.4 }],
    },
    {
      id: "rise",
      physics: { gravity: 0 },
      set: "sky",
      setProps: { tod: "day" },
      setKeys: [
        { at: 0, altitude: 0 },
        { at: "end", altitude: 0.85, ease: "in" },
      ],
      hud: {
        primary: "IF NOBODY HOLDS ON",
        secondary: "ALTITUDE {n} M",
        count: {
          from: 0,
          to: 215000,
          keys: [
            { at: 0, v: 0 },
            { at: "L0.end", v: 1, ease: "linear" },
            { at: "L1.end", v: 60, ease: "in" },
            { at: "L2.end", v: 6100, ease: "in" },
            { at: "L3.end", v: 215000, ease: "in" },
          ],
        },
      },
      lines: [
        "At first, you barely notice. After eight seconds, you're one meter up.",
        "After a minute, sixty meters. Higher than most buildings.",
        "After ten minutes, six kilometers. Higher than most *mountains*.",
        "After an hour, more than two hundred kilometers. That is *space*.",
      ],
      camera: [
        { at: 0, x: 960, y: 560, zoom: 1.2 },
        { at: "end", x: 960, y: 520, zoom: 0.95 },
      ],
      actors: [
        F("pip", "pip", [
          { at: 0, x: 960, y: 600, rot: -8, pose: "float", motion: "float", expr: "awe" },
          { at: "L2", expr: "worried", pose: "curl" },
          { at: "L3", expr: "scared", pose: "starfish", motion: "flail" },
          { at: "end", x: 960, y: 560, rot: 12 },
        ]),
      ],
      overlays: [
        { type: "meter", at: 3, until: "L1+2", actor: "pip", label: "Panic", from: 15, to: 78, tone: "alert" },
{ type: "bigWord", at: "L3+1", until: "end", text: "SPACE", sub: "about 215 km up after one hour", y: 230 }],
      hooks: [{ type: "punch", at: "L3+1", zoom: 1.15, dur: 1.2 }],
      sfx: [{ at: "L3+1", src: "sfx/impact.wav", volume: 0.5 }],
      hold: 0.8,
    },
    {
      id: "latitude",
      physics: { gravity: 0 },
      set: "orbit",
      setProps: { earthY: 560, earthR: 1.6, moon: false },
      hud: hud("HOUR 0 / 24", "7:15 AM"),
      hooks: [
        { type: "punch", at: 3.2, zoom: 1.1, dur: 2 },
      ],
      lines: [
        "Where you live matters. Near the poles, the ground barely moves, so people there drift away slowly.",
        "Near the equator, you'd go fastest. Singapore would empty out long before Oslo.",
        "So, how fast is *your* ground moving right now?",
      ],
      camera: [{ at: 0, x: 960, y: 540, zoom: 1 }],
      overlays: [
        { type: "compare", at: "L1", until: "L1.end+0.4", title: "Ground speed", left: { label: "Singapore", value: "1,670 km/h" }, right: { label: "Oslo", value: "835 km/h" }, winner: "left" },
        { type: "question", at: "L2", until: "end", text: "Where are YOU watching from?" },
      ],
      hold: 1.6,
    },

    /* =============================================================== PART 4 · THE PLANET LETS GO */
    chapter("ch4", 4, "The Planet Lets Go", "It isn't just people"),
    {
      id: "park",
      set: "park",
      weather: { kind: "zeroG", intensity: 0.8 },
      setProps: { tod: "day", crowd: "float", crowdCount: 10 },
      fx: { leaves: true, rays: true },
      hud: hud("HOUR 0 / 24", "7:30 AM"),
      lines: [
        "And it isn't just people. Everything that isn't fixed down starts to drift.",
        "Trees hold on with their roots, but every falling leaf goes *up* instead of down.",
        "Rivers stop flowing. A river only runs downhill, and there is no downhill anymore.",
        "That jogger pushed off one step too hard, and now nothing will bring them back down.",
      ],
      camera: [
        { at: 0, x: 1200, y: 540, zoom: 1 },
        { at: "L2.end", x: 1950, y: 500, zoom: 1.08 },
        { at: "L3:jogger+0.3", x: 2430, y: 600, zoom: 1.3 },
        { at: "end", x: 2470, y: 560, zoom: 1.32 },
      ],
      props: [
        P("tree", [{ at: 0, x: 900, y: 880 }], { layer: "back" }),
        P("tree", [{ at: 0, x: 1700, y: 880, scale: 1.2 }], { layer: "back" }),
        P("bench", [{ at: 0, x: 1300, y: 890 }], { layer: "back", id: "parkBench" }),
        P("balloon", [{ at: 0, x: 1500, y: 620 }, { at: "end", x: 1600, y: 200 }], { color: "#3DDBB0" }),
        P("ball", [{ at: 0, x: 2200, y: 840 }, { at: "end", x: 2260, y: 620 }], { drift: true }),
      ],
      actors: [
        F("pip", "pip", [{ at: 0, x: 1100, y: 640, rot: 8, pose: "float", motion: "float", expr: "awe" }, { at: "end", x: 1500, y: 560, rot: -6 }], { shadowY: 890 }),
        F("granny", "grandpa", [{ at: 0, x: 1321, y: 611, rot: 146, pose: "grab", motion: "float", expr: "worried", grip: { F: { prop: "parkBench", dx: 60, dy: -96 }, B: { prop: "parkBench", dx: 100, dy: -96 } } }], { shadowY: 890, outfit: { top: "coat", topColor: "#A79BD0", bottom: "none", bottomColor: "#A79BD0", shoes: "#1A1930", accent: "#E8DFCF", longSleeves: true }, hair: "bun" }),
        F("jog", "jogger", [{ at: 0, x: 2400, y: 700, rot: 20, pose: "starfish", motion: "flail", expr: "shocked" }, { at: "L3:nothing", expr: "scared" }, { at: "end", x: 2500, y: 520, rot: 50 }], { shadowY: 890 }),
      ],
      overlays: [
        { type: "meter", at: 3.5, until: "L1", actor: "pip", label: "Awe", from: 20, to: 92, tone: "joy" },
        { type: "meter", at: "L1+0.8", until: "L2", actor: "granny", label: "Grip", from: 100, to: 35, tone: "alert", dx: 260, dy: 140 },
{ type: "stamp", at: "L2+1", until: "L2.end+0.6", text: "No downhill", x: 1300, y: 300, rot: 6, color: "mint" }],
      sfx: [{ at: "L2+1", src: "sfx/impact.wav", volume: 0.4 }],
    },
    {
      id: "ocean-lift",
      set: "ocean",
      weather: { kind: "zeroG", intensity: 0.7 },
      setProps: { tod: "day" },
      setKeys: [
        { at: 0, lift: 0 },
        { at: "L2", lift: 0.1 },
        { at: "end", lift: 1, ease: "in" },
      ],
      hud: hud("HOUR 0 → 12 / 24"),
      lines: [
        "The oceans go next.",
        "Ocean water was never attached to anything. Like you, it starts drifting off the spinning planet.",
        "Deep down, water squeezed by kilometers of ocean above it starts to relax, and push upward.",
        "By the end of the day, near the equator, the oceans would be lifting right off the *seafloor*.",
      ],
      camera: [
        { at: 0, x: 1200, y: 620, zoom: 1 },
        { at: "L3", x: 1200, y: 520, zoom: 0.9 },
      ],
      props: [
        P("boat", [{ at: 0, x: 1400, y: 880 }, { at: "L2", x: 1420, y: 860, rot: 4 }, { at: "end", x: 1500, y: 460, rot: -14, ease: "in" }]),
        ...swarm("fish", 5, 31, [600, 760, 1200, 200], [80, -360], { keys: [{ at: 0, scale: 1 }] }),
      ],
      hooks: [
        { type: "punch", at: 4, zoom: 1.1, dur: 2.4 },
        { type: "focus", at: "L2+0.3", until: "L2.end" },
        { type: "burst", at: "L2+2.5", x: 1200, y: 650, kind: "splash", count: 34, scale: 1.4 },
        { type: "punch", at: "L3+1.6", zoom: 1.2, dur: 1.4 },
        { type: "letterbox", at: "L3" },
      ],
      sfx: [{ at: "L3", src: "sfx/riser.wav", volume: 0.4 }],
    },
    {
      id: "iss",
      physics: { gravity: 0 },
      set: "orbit",
      setProps: { earthY: 1500, earthR: 2.6, moonX: 1700, moonY: 180 },
      hud: hud("HOUR 1 / 24", "8:00 AM"),
      lines: [
        "Four hundred kilometers up, the astronauts on the space station feel nothing different.",
        "They were already weightless. But the station only stayed in orbit because Earth's gravity kept bending its path.",
        "Now it flies off in a straight line, at almost eight kilometers *every* *second*.",
        "In twenty-four hours, it travels farther than the Moon.",
      ],
      camera: [
        { at: 0, x: 960, y: 620, zoom: 1.2 },
        { at: "L2", x: 960, y: 540, zoom: 1 },
        { at: "end", x: 1100, y: 480, zoom: 0.9 },
      ],
      props: [P("satellite", [{ at: 0, x: 400, y: 860, rot: -6, scale: 0.9 }, { at: "L2", x: 640, y: 760, rot: -8 }, { at: "end", x: 1900, y: 260, rot: -14, scale: 0.4, ease: "in" }])],
      actors: [F("astro", "astronaut", [{ at: 0, x: 520, y: 700, rot: 30, pose: "wave", motion: "float", expr: "happy", scale: 0.55 }, { at: "L1", expr: "think" }, { at: "L2", expr: "shocked", x: 760, y: 610 }, { at: "end", x: 1880, y: 160, scale: 0.25, ease: "in" }])],
      overlays: [
        { type: "meter", at: "L1+1", until: "L2+0.5", actor: "astro", label: "Calm", from: 90, to: 15, tone: "cool" },
        { type: "callout", at: "L0+1.2", until: "L0.end+0.6", text: "ISS", actor: "astro", side: "right" },
        { type: "stat", at: "L2+0.6", until: "L2.end+0.6", label: "Station speed", from: 0, to: 7.66, unit: "KM/S", verdict: "Straight line", max: 8 },
        { type: "fact", at: "L3+0.4", until: "end", text: "After 24 hours: ~660,000 km away. The Moon is 384,400 km away.", label: "Real math" },
      ],
      hooks: [{ type: "speedlines", at: "L2+0.6", until: "L2.end" }],
      sfx: [{ at: "L2+0.6", src: "sfx/whoosh.wav", volume: 0.5 }],
    },
    {
      id: "moon",
      physics: { gravity: 0 },
      set: "orbit",
      setProps: { earthX: 520, earthY: 600, earthR: 1.2, moon: false },
      hud: hud("HOUR 1 / 24", "8:01 AM"),
      hooks: [
        { type: "punch", at: "L1+3", zoom: 1.1, dur: 2.2 },
      ],
      lines: [
        "The Moon starts leaving too, but much more slowly.",
        "It was orbiting at about one kilometer per second. In a whole day, it only gets about ten thousand kilometers farther away.",
        "And Earth itself keeps circling the Sun. The Sun's gravity was never switched off.",
      ],
      camera: [{ at: 0, x: 960, y: 540, zoom: 1 }],
      props: [P("moon", [{ at: 0, x: 1400, y: 420, scale: 0.9 }, { at: "end", x: 1560, y: 400, scale: 0.85 }])],
      overlays: [
        { type: "compare", at: "L1+0.6", until: "L1.end+0.3", title: "Moving away in 24 hours", left: { label: "Space station", value: "660,000 km" }, right: { label: "The Moon", value: "+10,000 km" }, winner: "left" },
        { type: "stamp", at: "L2+1.4", until: "end", text: "Orbit: unchanged", x: 1120, y: 220, rot: -4, color: "mint" },
      ],
      hold: 0.8,
    },
    {
      id: "rock",
      physics: { gravity: 0 },
      set: "void",
      setProps: { tone: "alert", rings: false },
      grade: "alarm",
      hud: hud("HOUR 2 / 24", "9:00 AM"),
      lines: [
        "Even the ground under your feet is changing.",
        "Deep rock has been squeezed by the weight above it for billions of years.",
        "With that weight gone, it starts to spring back. Nobody knows exactly how violent that would be.",
      ],
      camera: [{ at: 0, x: 960, y: 540, zoom: 1 }, { at: "end", x: 960, y: 560, zoom: 1.15 }],
      props: [P("earth", [{ at: 0, x: 960, y: 560, scale: 1.6 }, { at: "end", x: 960, y: 560, scale: 1.7 }])],
      overlays: [{ type: "stamp", at: "L2+2.2", until: "end", text: "Unknown", x: 1460, y: 300, rot: -5, color: "alert" }],
      hooks: [
        { type: "punch", at: 3.6, zoom: 1.1, dur: 2 },
        { type: "shake", at: "L2", dur: 1.4, amp: 10 },
        { type: "shake", at: "L2+2.2", dur: 0.6, amp: 18 },
      ],
      sfx: [{ at: "L2+2.2", src: "sfx/impact.wav", volume: 0.6 }],
      hold: 0.6,
    },

    /* =============================================================== PART 5 · THE REAL DANGER */
    chapter("ch5", 5, "The Real Danger", "It's not the falling. It's the air."),
    {
      id: "air-leaves",
      physics: { gravity: 0, updraft: [{ at: 0, v: 0 }, { at: "L3:wind", v: 0 }, { at: "L3:Upward", v: 0.9, ease: "in" }] },
      set: "street",
      weather: { kind: "wind", intensity: 0.9, wind: 0.9 },
      setProps: { tod: "dusk", trees: true, crowd: "hold", crowdCount: 8 },
      fx: { leaves: true, dust: true },
      grade: "cool",
      hud: hud("HOUR 0 / 24", "MINUTE 10"),
      overlays: [
        { type: "meter", at: "L1+0.5", until: "L2+1", actor: "pip", label: "Air", from: 100, to: 70, tone: "cool" },
      ],
      lines: [
        "But the most dangerous ripple is the one you can't see.",
        "Air is held to Earth by gravity too. That's why it gets thinner as you climb a mountain.",
        "Now the top of the atmosphere starts drifting into space, and the rest follows behind it.",
        "A steady wind begins to blow. *Upward*.",
      ],
      camera: [
        { at: 0, x: 1500, y: 560, zoom: 1 },
        { at: "L3", x: 1500, y: 460, zoom: 1.1 },
      ],
      props: [
        P("lampPost", [{ at: 0, x: 1200, y: 850 }], { layer: "back", id: "windLamp" }),
        P("umbrella", [{ at: 0, x: 1700, y: 760, rot: 180 }, { at: "L3", x: 1720, y: 700, rot: 170 }, { at: "end", x: 1800, y: 120, rot: 140, ease: "in" }]),
        ...swarm("leaf", 10, 41, [900, 500, 1200, 400], [40, -700]),
      ],
      actors: [
        F("pip", "pip", [{ at: 0, x: 1382, y: 571, rot: -56, facing: -1, pose: "grab", motion: "float", expr: "worried", grip: { F: { prop: "windLamp", dy: -300 }, B: { prop: "windLamp", dy: -250 } } }, { at: "L3:wind", x: 1382, y: 571, expr: "worried", rot: -56 }, { at: "L3:Upward", expr: "scared" }, { at: "L3:Upward+0.9", x: 1170, y: 417, rot: -150 }], { shadowY: 860 }),
      ],
      hooks: [
        { type: "focus", at: "L2", until: "L2.end" },
        { type: "punch", at: "L2+1.5", zoom: 1.12, dur: 2 },
        { type: "shake", at: "L3", dur: 1.2, amp: 8 },
        { type: "speedlines", at: "L3+0.2", until: "end" },
      ],
      sfx: [{ at: "L3", src: "sfx/whoosh.wav", volume: 0.7 }],
      hold: 1.2,
    },
    {
      id: "pressure",
      physics: { gravity: 0 },
      set: "void",
      setProps: { tone: "alert" },
      grade: "alarm",
      hud: hud("HOUR 0 → 1 / 24"),
      hooks: [
        { type: "punch", at: 6, zoom: 1.08, dur: 2 },
      ],
      lines: [
        "Minute by minute, the air around you gets thinner.",
        "Scientists can only estimate it, but within an hour, the air outside could be as thin as on *Mars*.",
        "At that pressure, a glass of water on a windowsill would start to boil, with no heat at all.",
        "You can't breathe that. Nobody can.",
      ],
      overlays: [
        { type: "countdown", at: 0.2, until: "L1.end+0.4", label: "Outdoor air", from: 100, to: 1, unit: "% of normal" },
        { type: "fact", at: "L2:boil-0.3", until: "L2.end+0.2", text: "At Mars-like pressure, water boils at about 0 °C", label: "Low pressure" },
        { type: "teaser", at: "L3+0.2", until: "end", text: "The sky is leaving", sub: "find a sealed room" },
      ],
      sfx: [
        { at: 0.4, src: "sfx/tick.wav", volume: 0.5 },
        { at: 1.4, src: "sfx/tick.wav", volume: 0.5 },
        { at: 2.4, src: "sfx/tick.wav", volume: 0.5 },
        { at: "L3+0.2", src: "sfx/impact.wav", volume: 0.6 },
      ],
      hold: 1.4,
    },
    {
      id: "drift",
      physics: { gravity: 0 },
      set: "street",
      weather: { kind: "wind", intensity: 0.7, wind: 0.7 },
      setProps: { tod: "dusk", crowd: "float", crowdCount: 9 },
      grade: "cool",
      hud: { primary: "HOUR 0 / 24", tag: "MINUTE 2", secondary: "ALTITUDE {n} M", count: { from: 1, to: 23, ease: "linear" } },
      overlays: [
        { type: "meter", at: "L1+3", until: "L2+1", actor: "pip", label: "Panic", from: 40, to: 97, tone: "alert" },
      ],
      lines: [
        "Which means the safest place on Earth is suddenly a sealed room.",
        "And you are not in one. You let go of the lamp post to grab your phone, and now you are drifting up the side of your building.",
        "Fourth floor. Fifth. Sixth. The roof is coming up fast.",
      ],
      // the climb happens BESIDE his building: the camera rises with him (headroom lets it leave the street),
      // framed so the wall and its floor numbers sit right of him and floors 4 / 5 / 6 pass on the words.
      camera: [
        { at: 0, x: 1800, y: 600, zoom: 1 },
        { at: "end", x: 1800, y: 600, zoom: 1.1 },
      ],
      headroom: 1800,
      follow: [{ actor: "pip", at: "L1:drifting", dx: 260, dy: -20 }],
      actors: [
        F("pip", "pip", [
          // both hands on the lamp post, streaming in the wind ...
          { at: 0, x: 1860, y: 600, rot: -56, facing: -1, pose: "grab", motion: "float", expr: "worried", grip: { F: { prop: "driftLamp", dy: -300 }, B: { prop: "driftLamp", dy: -250 } } },
          // ... one hand lets go, reaching for the phone floating past ...
          { at: "L1:go", x: 1860, y: 600, pose: "reachForward", expr: "determined", grip: { F: { prop: "driftLamp", dy: -300 }, B: null } },
          { at: "L1:go+0.8", x: 1803, y: 482 },
          // ... he lets go of the post to reach it: a push toward the phone, and he's got it ...
          { at: "L1:grab-0.2", x: 1803, y: 482, rot: -56, grip: { F: null } },
          { at: "L1:phone", pose: "reachUp", expr: "happy", grip: { F: { prop: "phone" } }, hang: false },
          { at: "L1:phone+0.5", x: 2150, y: 520, rot: -30, ease: "push" },
          // ... and nothing holds him any more: up the side of the building (facade floor n is centred on
          // y = 840 - (n - 0.5) * 280; his key y sits ~130 below that so his BODY, not his feet, is on the floor): floor 4 under the freeze, then 5 / 6 / 7 on "Fifth" / "Sixth" / "roof",
          // and he is level with the parapet, a hand's width off the wall, as the scene cuts to the roof.
          { at: "L1:drifting", x: 2160, y: 470, expr: "scared", pose: "starfish", motion: "flail" },
          { at: "L1:building", x: 2170, y: -10, rot: -14, ease: "linear" },
          { at: "L1:building+1.6", x: 2170, y: -10 },
          { at: "L2:Fifth", x: 2175, y: -290, rot: -8, ease: "linear" },
          { at: "L2:Sixth", x: 2180, y: -570, ease: "linear" },
          { at: "L2:roof", x: 2185, y: -850, rot: -12, ease: "linear" },
          { at: "end", x: 2200, y: -1200, rot: -10, ease: "in" },
        ]),
      ],
      props: [
        P("lampPost", [{ at: 0, x: 1700, y: 850 }], { layer: "back", id: "driftLamp" }),
        // his building, close up: 7 floors with number plates, left edge just right of his path
        P("facade", [{ at: 0, x: 2290, y: 840 }], { layer: "back", id: "facade" }),
        // the phone stays in his hand: same keys as Pip, offset (-95, -60)
        P("phone", [
          { at: 0, x: 2080, y: 560, rot: 20 },
          { at: "L1:phone", x: 2060, y: 420, rot: 30, ease: "linear" },
          { at: "L1:drifting", x: 2065, y: 410 },
          { at: "L1:building", x: 2075, y: -70, ease: "linear" },
          { at: "L1:building+1.6", x: 2075, y: -70 },
          { at: "L2:Fifth", x: 2080, y: -350, ease: "linear" },
          { at: "L2:Sixth", x: 2085, y: -630, ease: "linear" },
          { at: "L2:roof", x: 2090, y: -910, ease: "linear" },
          { at: "end", x: 2105, y: -1260, rot: 40, ease: "in" },
        ], { drift: true, id: "phone" }),
      ],
      hooks: [
        { type: "insert", at: "L1:phone+0.3", dur: 1.5, shot: "phone", screen: "message", title: "Theo", text: "where are you??|HOLD ON TO SOMETHING", tone: "dusk" },
        { type: "punch", at: "L2+0.4", zoom: 1.12, dur: 1.8 },
        { type: "punch", at: "L1+6.2", zoom: 1.1, dur: 1.6 },
        { type: "shake", at: "L1+6.2", dur: 0.4, amp: 8 },
{ type: "freeze", at: "L1:building", dur: 1.6, label: "That's you", sub: "about to miss the roof" }],
      sfx: [{ at: "L2", src: "sfx/riser.wav", volume: 0.45 }],
    },
    {
      id: "anchor",
      physics: { gravity: 0 },
      set: "rooftop",
      weather: { kind: "wind", intensity: 0.8, wind: 0.8 },
      setProps: { tod: "dusk" },
      fx: { rays: true },
      hud: hud("HOUR 0 / 24", "MINUTE 2"),
      lines: [
        "And then, a hand grabs yours.",
        "Theo. Your best friend. One hand on the railing, one hand on you.",
        "He pulls. You pull. Together you tumble through the rooftop door, and slam it shut.",
      ],
      hold: 1,
      camera: [
        { at: 0, x: 960, y: 600, zoom: 1.05 },
        { at: "L0+0.8", x: 920, y: 620, zoom: 1.35 },
        { at: "L1", x: 900, y: 640, zoom: 1.4 },
        { at: "L2", x: 960, y: 580, zoom: 1.05 },
      ],
      props: [
        P("chair", [{ at: 0, x: 1250, y: 880 }], { layer: "back", flip: true }),
        P("roofDoor", [{ at: 0, x: 250, y: 890, scale: 1.4, v: 0 }, { at: "L2:tumble-0.5", v: 0 }, { at: "L2:tumble", v: 1, ease: "out" }, { at: "L2:slam-0.12", v: 1 }, { at: "L2:slam", v: 0, ease: "in" }], { layer: "back" }),
      ],
      actors: [
        // Theo floats by the stair hut, one hand on its corner, the other catching Pip
        F("theo", "theo", [
          { at: 0, x: 532, y: 760, rot: 45, facing: 1, pose: "chainLink", motion: "float", expr: "determined", grip: { B: { x: 488, y: 700 } } },
          { at: "L1", expr: "happy" },
          // he pulls: arm in ...
          { at: "L2:pulls", x: 532, y: 760, pose: "pull", expr: "determined" },
          { at: "L2:pulls+0.6", x: 451, y: 682 },
          // ... then hand over hand along the hut to its door
          { at: "L2:Together", x: 451, y: 682, grip: { B: { x: 345, y: 690 } } },
          // ... and they tumble in through the doorway
          { at: "L2:tumble+0.2", x: 250, y: 695, rot: 45, grip: { B: null } },
          { at: "L2:door", x: 250, y: 740, rot: 10, pose: "float" },
          { at: "L2:door-0.25", opacity: 1 },
          { at: "L2:door+0.15", opacity: 0 },
        ], { layer: "back" }),
        F("pip", "pip", [
          { at: 0, x: 1150, y: 980, rot: -20, pose: "starfish", motion: "flail", expr: "scared", facing: -1 },
          { at: "L0:grabs-0.6", pose: "chainLink" },
          { at: "L0:grabs", x: 875, y: 745, rot: -45, motion: "float", expr: "shocked", grip: { F: { actor: "theo", hand: "F" } } },
          { at: "L1+0.5", expr: "happy" },
          // you pull
          { at: "L2:pulls", x: 875, y: 745 },
          { at: "L2:pulls+0.5", x: 735, y: 745 },
          { at: "L2:pull", expr: "determined", pose: "pull" },
          { at: "L2:pull+0.45", x: 545, y: 677, rot: -45 },
          { at: "L2:tumble+0.2", x: 370, y: 651, pose: "float" },
          { at: "L2:door", x: 330, y: 640, rot: -120 },
          { at: "L2:door-0.1", opacity: 1 },
          { at: "L2:door+0.3", opacity: 0 },
        ], { ripples: ["L0:grabs"] }),
      ],
      overlays: [
        { type: "nameTag", at: "L1", until: "L1.end+0.4", actor: "theo", name: "Theo", role: "Best friend", dx: -230, dy: 60 },
        { type: "stamp", at: "L2:slam", until: "end", text: "Slam", x: 640, y: 380, rot: -8, color: "cream" },
      ],
      hooks: [
        { type: "insert", at: "L0+0.75", dur: 1.7, shot: "grab", tone: "dusk" },
        { type: "punch", at: "L0+0.8", zoom: 1.25, dur: 1.4 },
        { type: "flash", at: "L0+0.8", dur: 0.35 },
        { type: "shake", at: "L2:slam", dur: 0.5, amp: 16 },
      ],
      sfx: [
        { at: "L0+0.8", src: "sfx/ripple.wav", volume: 0.6 },
        { at: "L2:slam", src: "sfx/impact.wav", volume: 0.7 },
      ],
    },
    {
      id: "seal",
      set: "kitchen",
      weather: { kind: "dust", intensity: 0.5 },
      setProps: { tod: "dusk", zeroG: true },
      grade: "warm",
      hud: hud("HOUR 1 / 24", "8:00 AM"),
      lines: [
        "Inside, the whole building is working together.",
        "Mrs. Okafor is taping up the windows. Mr. Lee is stuffing towels under every door.",
        "The kids pass floating water bottles down a chain of hands.",
        "Your apartment has become a *spaceship*.",
      ],
      camera: [
        { at: 0, x: 960, y: 540, zoom: 0.95 },
        { at: "L1", x: 1440, y: 420, zoom: 1.2 },
        { at: "L1:windows", x: 1470, y: 420, zoom: 1.22 },
        { at: "L1:Mr", x: 470, y: 830, zoom: 1.2 },
        { at: "L2", x: 700, y: 520, zoom: 1.1 },
        { at: "L3", x: 960, y: 540, zoom: 0.95 },
      ],
      actors: [
        // Mrs. Okafor runs a strip of tape along the top of the window, then down the side
        F("okafor", "neighbor", [
          { at: 0, x: 1217, y: 405, pose: "workHigh", motion: "float", expr: "determined", facing: 1, grip: { F: { prop: "roll" } } },
          { at: "L1:taping-0.2", x: 1217, y: 405 },
          { at: "L1:windows+0.4", x: 1681, y: 405 },
          { at: "L1:windows+0.5", x: 1681, y: 405 },
          { at: "L1:stuffing+0.6", x: 1681, y: 749 },
        ]),
        // Mr. Lee shoves a towel into the gap under the door, push after push (his body follows the towel)
        F("lee", "office", [
          { at: 0, x: 494, y: 943, pose: "workLow", motion: "float", expr: "determined", facing: -1, grip: { F: { prop: "towel", dx: -25, dy: -20 }, B: { prop: "towel", dx: 20, dy: -20 } } },
          { at: "L1:stuffing", x: 494, y: 943 },
          { at: "L1:stuffing+0.5", x: 404, y: 947 },
          { at: "L1:stuffing+0.8", x: 439, y: 945 },
          { at: "L1:stuffing+1.25", x: 374, y: 949 },
          { at: "L1:stuffing+1.6", x: 409, y: 947 },
          { at: "L1:stuffing+2.05", x: 359, y: 951 },
        ]),
        // the kids (and Theo) pass a water bottle down the line: catch, hold, a gentle push on to the next
        F("kid1", "kid", [
          { at: 0, x: 380, y: 540, rot: -10, pose: "reachForward", motion: "float", expr: "happy", facing: 1, grip: { F: { prop: "bottle" } }, hang: false },
          { at: "L2:pass", grip: null },
          { at: "L2:pass+0.6", pose: "float" },
        ]),
        F("kid2", "kid", [
          { at: 0, x: 620, y: 520, rot: 6, pose: "float", motion: "float", expr: "happy", facing: -1 },
          { at: "L2:bottles-0.8", pose: "reachForward" },
          { at: "L2:bottles", grip: { F: { prop: "bottle" } }, hang: false },
          { at: "L2:chain-0.2", grip: null },
          { at: "L2:chain+0.4", pose: "float" },
        ], { outfit: { top: "hoodie", topColor: "#2F8F86", bottom: "shorts", bottomColor: "#1A1930", shoes: "#E8DFCF", longSleeves: true } }),
        F("theo", "theo", [
          { at: 0, x: 860, y: 460, rot: 6, pose: "float", motion: "float", expr: "calm", facing: -1 },
          { at: "L2:of-0.8", pose: "reachForward" },
          { at: "L2:of", grip: { F: { prop: "bottle" } }, hang: false },
          { at: "L2:hands+0.3", grip: null },
          { at: "L2:hands+0.9", pose: "float" },
          { at: "L3", expr: "happy" },
          { at: "L3:spaceship", pose: "celebrate" },
        ]),
        F("pip", "pip", [
          { at: 0, x: 1110, y: 540, rot: -8, pose: "float", motion: "float", expr: "calm", facing: -1 },
          { at: "L2.end-0.6", pose: "reachForward", expr: "happy" },
          { at: "L2.end+0.2", grip: { F: { prop: "bottle" } }, hang: false },
          { at: "L3:spaceship", pose: "celebrate", grip: null },
        ]),
      ],
      props: [
        P("door", [{ at: 0, x: 190, y: 990, scale: 1.8, v: 0 }], { layer: "back" }),
        P("towel", [
          { at: 0, x: 340, y: 984, v: 0 },
          { at: "L1:stuffing", x: 340, y: 984, v: 0 },
          { at: "L1:stuffing+0.5", x: 250, y: 988, v: 0.3 },
          { at: "L1:stuffing+0.8", x: 285, y: 986, v: 0.3 },
          { at: "L1:stuffing+1.25", x: 220, y: 990, v: 0.6 },
          { at: "L1:stuffing+1.6", x: 255, y: 988, v: 0.6 },
          { at: "L1:stuffing+2.05", x: 205, y: 992, v: 0.9 },
        ], { id: "towel" }),
        P("tapeStrip", [{ at: 0, x: 1300, y: 172, scale: 1.55, v: 0 }, { at: "L1:taping-0.2", v: 0 }, { at: "L1:windows+0.4", v: 1 }]),
        P("tapeStrip", [{ at: 0, x: 1764, y: 172, rot: 90, scale: 1.15, v: 0 }, { at: "L1:windows+0.5", v: 0 }, { at: "L1:stuffing+0.6", v: 1 }]),
        P("tapeRoll", [{ at: 0, x: 1300, y: 176, scale: 1.5 }, { at: "L1:taping-0.2", x: 1300, y: 176 }, { at: "L1:windows+0.4", x: 1764, y: 176 }, { at: "L1:windows+0.5", x: 1764, y: 176 }, { at: "L1:stuffing+0.6", x: 1764, y: 520 }], { id: "roll" }),
        // caught, held, pushed gently on: it glides in a straight line between hands
        P("water", [
          { at: 0, x: 450, y: 470, scale: 1.5, rot: 0 },
          { at: "L2:pass", x: 450, y: 470, rot: 0 },
          { at: "L2:bottles", x: 552, y: 457, rot: 40, ease: "linear" },
          { at: "L2:chain-0.2", x: 556, y: 455, rot: 40 },
          { at: "L2:of", x: 745, y: 382, rot: 90, ease: "linear" },
          { at: "L2:hands+0.3", x: 748, y: 380, rot: 90 },
          { at: "L2.end+0.2", x: 989, y: 489, rot: 140, ease: "linear" },
          { at: "L3:spaceship", x: 992, y: 487 },
          { at: "end", x: 1030, y: 470, rot: 170 },
        ], { id: "bottle" }),
        P("water", [{ at: 0, x: 540, y: 330, scale: 0.7 }, { at: "end", x: 600, y: 300 }], { drift: true }),
      ],
      overlays: [
        { type: "nameTag", at: "L1+0.2", until: "L1:Mr-0.4", actor: "okafor", name: "Mrs. Okafor", dx: -120, dy: 40 },
        { type: "nameTag", at: "L1:Mr", until: "L1.end+0.3", actor: "lee", name: "Mr. Lee", dx: 80, dy: 20 },
        { type: "stamp", at: "L3+0.8", until: "end", text: "Sealed", x: 1500, y: 760, rot: -6, color: "mint" },
      ],
      hold: 1,
      sfx: [{ at: "L3+0.8", src: "sfx/impact.wav", volume: 0.5 }],
    },
    {
      id: "hours",
      set: "bedroom",
      weather: { kind: "dust", intensity: 0.4 },
      setProps: { tod: "night", zeroG: true },
      grade: "night",
      hud: hud("HOURS 1 → 23 / 24"),
      hooks: [
        { type: "insert", at: "L2+0.3", dur: 3, shot: "headline", title: "Oceans lift off the seafloor", text: "Hour 12 of the day without gravity" },
        // Pip slaps the far wall first
        { type: "burst", at: "L3.end+0.5", x: 1895, y: 430, kind: "confetti", count: 8, scale: 0.6 },
      ],
      lines: [
        "The hours crawl past.",
        "Hour six. Outside, the sky has turned a darker blue. There is less air left to scatter the sunlight.",
        "Hour twelve. Near the equator, ocean water is now thousands of kilometers above the planet.",
        "Hour sixteen. Theo invents a game: push off one wall, and race to the other.",
        "Hour twenty. Everyone sits down on the floor, holds on to something, and waits.",
      ],
      // the whole room at the race, both side walls in frame
      camera: [
        { at: 0, x: 600, y: 480, zoom: 1.2 },
        { at: "L3", x: 960, y: 540, zoom: 1 },
      ],
      actors: [
        F("pip", "pip", [
          { at: 0, x: 560, y: 520, rot: 0, pose: "float", motion: "float", expr: "worried", facing: -1 },
          // hour sixteen: drifts to the wall, a hand on it, pushes off and glides across the room
          { at: "L3", x: 560, y: 520 },
          { at: "L3:push-0.4", x: 130, y: 500, rot: 0, facing: 1, pose: "crouchFloat", motion: "none", expr: "determined", grip: { B: { x: 40, y: 420 } }, hang: false },
          { at: "L3:push", x: 130, y: 500, pose: "glide", grip: null, expr: "happy" },
          { at: "L3:push+0.6", rot: 70 },
          { at: "L3.end+0.5", x: 1830, y: 440, ease: "push" },
          { at: "L4", x: 1830, y: 440, rot: 0, pose: "float", motion: "float", expr: "worried" },
          { at: "L4+0.6", x: 1830, y: 445 },
          { at: "L4:sits+0.8", x: 935, y: 948, rot: 0, pose: "floorSit", motion: "none", facing: 1, ease: "smooth" },
          { at: "L4:holds", expr: "calm", grip: { F: { actor: "theo", hand: "B" } }, hang: false },
          { at: "L4:waits", expr: "worried" },
        ]),
        F("theo", "theo", [
          { at: 0, x: 380, y: 560, rot: 8, pose: "float", motion: "float", expr: "sad", facing: 1 },
          { at: "L3:invents", expr: "happy" },
          { at: "L3:push-0.5", x: 110, y: 610, rot: 0, pose: "crouchFloat", motion: "none", expr: "determined", grip: { B: { x: 62, y: 590 } }, hang: false },
          { at: "L3:push+0.1", x: 110, y: 610, pose: "glide", grip: null },
          { at: "L3:push+0.7", rot: 70 },
          { at: "L3.end+0.9", x: 1845, y: 620, ease: "push" },
          { at: "L4", x: 1845, y: 620, rot: 0, pose: "float", motion: "float", expr: "sad" },
          { at: "L4+0.7", x: 1845, y: 622 },
          { at: "L4:sits+0.9", x: 1090, y: 948, rot: 0, pose: "floorSit", motion: "none", facing: 1, ease: "smooth" },
          { at: "L4:holds-0.1", expr: "determined", grip: { F: { x: 1192, y: 880 } }, hang: false },
          { at: "L4:waits", expr: "calm" },
        ]),
      ],
      overlays: [
        { type: "meter", at: "L1+2.5", until: "L2", actor: "theo", label: "Boredom", from: 20, to: 85, tone: "cool", dx: 230, dy: 80 },
        { type: "stamp", at: "L3.end+0.5", until: "L4", text: "Photo finish", x: 1450, y: 260, rot: -5, color: "mint" },
        { type: "meter", at: "L4+0.8", until: "end", actor: "pip", label: "Nerves", from: 30, to: 90, tone: "alert" },
        { type: "fact", at: "L1+0.6", until: "L1.end+0.4", text: "Fewer air molecules = less blue light scattered", label: "Hour 6" },
        { type: "fact", at: "L2+0.6", until: "L2.end+0.4", text: "Equator, hour 12: roughly 14,000 km up", label: "Hour 12" },
      ],
      hold: 1,
    },

    /* =============================================================== PART 6 · HOUR 24 */
    chapter("ch6", 6, "Hour 24", "What goes up..."),
    {
      id: "countdown",
      set: "kitchen",
      weather: { kind: "zeroG", intensity: 0.5 },
      setProps: { tod: "night", zeroG: true },
      grade: "night",
      hud: hud("HOUR 23 / 24", "6:59 AM"),
      lines: ["Ten seconds to go.", "Five.", "Three. Two. One."],
      camera: [
        { at: 0, x: 960, y: 640, zoom: 1.1 },
        { at: "end", x: 960, y: 700, zoom: 1.35, ease: "in" },
      ],
      actors: [
        // hovering, tucked, about a meter above the floor: bracing for the drop
        F("pip", "pip", [{ at: 0, x: 820, y: 650, rot: -4, pose: "crouchFloat", motion: "float", expr: "worried", facing: 1 }, { at: "L2", expr: "scared" }, { at: "end", x: 822, y: 640, rot: -6 }]),
        F("theo", "theo", [{ at: 0, x: 1080, y: 655, rot: 4, pose: "crouchFloat", motion: "float", expr: "determined", facing: 1 }, { at: "end", x: 1078, y: 645, rot: 5 }]),
      ],
      overlays: [{ type: "countdown", at: 0.1, until: "end", label: "Gravity returns in", from: 10, to: 0, unit: "seconds", x: 1560, y: 330, size: 0.62 }],
      sfx: [
        { at: "L0", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L1", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L2", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L2+0.8", src: "sfx/tick.wav", volume: 0.5 },
        { at: "L2+1.6", src: "sfx/riser.wav", volume: 0.5 },
      ],
      hooks: [{ type: "letterbox", at: 0 }],
    },
    {
      id: "drop",
      physics: { gravity: [{ at: 0, g: 0 }, { at: "L0:back", g: 0 }, { at: "L0:back+0.1", g: 1, ease: "snap" }] },
      set: "kitchen",
      setProps: { tod: "dawn" },
      fx: { rays: true },
      grade: "warm",
      hud: hud("HOUR 24 / 24", "7:00 AM"),
      lines: [
        "*Gravity* *is* *back*.",
        "Everyone drops about a meter onto the floor, all at once.",
        "Your floating coffee lands right on your head.",
        "And for a second, it feels amazing to weigh sixty-two kilograms again.",
      ],
      camera: [
        { at: 0, x: 960, y: 700, zoom: 1.3 },
        { at: "L1", x: 960, y: 640, zoom: 1.05 },
        { at: "L2", x: 900, y: 700, zoom: 1.4 },
        { at: "L3", x: 960, y: 620, zoom: 1.05 },
      ],
      actors: [
        // hovering where the countdown left them ... gravity grabs them: limbs flare, they fall a meter,
        // land in a crouch, and Pip sits down hard on the floor
        A("pip", "pip", [
          { at: 0, x: 822, y: 705, rot: -6, pose: "crouchFloat", expr: "shocked", motion: "float" },
          { at: "L0:back", x: 822, y: 705, rot: -6, pose: "starfish", motion: "none" },
          { at: "L0:back+0.34", pose: "landCrouch" },
          { at: "L0:back+0.42", x: 822, y: 990, rot: 0, ease: "drop" },
          { at: "L1:drops", pose: "sitKnees" },
          { at: "L1", expr: "worried" },
          { at: "L2:head", expr: "hurt" },
          { at: "L2:head+0.6", expr: "sad" },
          { at: "L3:amazing", pose: "celebrate", expr: "relief", motion: "idle" },
          { at: "L3:amazing+0.6", expr: "happy" },
        ], { ripples: ["L0:back+0.42"] }),
        A("theo", "theo", [
          { at: 0, x: 1078, y: 724, rot: 5, pose: "crouchFloat", expr: "shocked", motion: "float" },
          { at: "L0:back", x: 1078, y: 724, rot: 5, pose: "starfish", motion: "none" },
          { at: "L0:back+0.36", pose: "landCrouch" },
          { at: "L0:back+0.45", x: 1080, y: 990, rot: 0, ease: "drop" },
          { at: "L1:floor", pose: "stand", motion: "idle" },
          { at: "L2:head+0.3", expr: "smug" },
          { at: "L3:amazing+0.2", expr: "happy", pose: "celebrate" },
        ]),
        A("kid1", "kid", [
          { at: 0, x: 400, y: 760, pose: "starfish", expr: "shocked", motion: "none" },
          { at: "L0:back", x: 400, y: 760 },
          { at: "L0:back+0.4", x: 400, y: 990, ease: "drop", pose: "landCrouch" },
          { at: "L1", pose: "celebrate", expr: "happy", motion: "idle" },
        ]),
      ],
      props: [
        // it was floating up near the ceiling, out of shot: it lands on the word "head"
        P("coffeeBlob", [{ at: 0, x: 840, y: -260, scale: 2 }, { at: "L2:head-0.55", x: 840, y: -260, scale: 2 }, { at: "L2:head", x: 840, y: 770, scale: 2.4, opacity: 1, ease: "in" }, { at: "L2:head+0.2", opacity: 0 }]),
        P("toast", [{ at: 0, x: 640, y: 400, rot: 40, scale: 0.8 }, { at: "L0:back", x: 640, y: 400, rot: 40 }, { at: "L0:back+0.5", x: 640, y: 712, rot: 90, ease: "drop" }]),
      ],
      overlays: [
        { type: "stamp", at: "L0:back+0.42", until: "L1", text: "Thud", x: 960, y: 360, rot: -6, color: "cream" },
        { type: "stamp", at: "L2:head", until: "L2.end+0.3", text: "Splash", x: 1250, y: 340, rot: 6, color: "alert" },
      ],
      hooks: [
        { type: "flash", at: "L0:back+0.42", dur: 0.3 },
        { type: "shake", at: "L0:back+0.42", dur: 0.7, amp: 22 },
        { type: "punch", at: "L2:head", zoom: 1.15, dur: 0.8 },
        { type: "burst", at: "L0:back+0.42", x: 820, y: 985, kind: "dust", count: 14 },
        { type: "burst", at: "L0:back+0.45", x: 1080, y: 985, kind: "dust", count: 14 },
        { type: "burst", at: "L0:back+0.4", x: 400, y: 985, kind: "dust", count: 12 },
        { type: "burst", at: "L2:head", x: 840, y: 770, kind: "splash", count: 30 },
        { type: "burst", at: "L3+0.2", x: 960, y: 560, kind: "confetti", count: 40, scale: 1.3 },
      ],
      sfx: [
        { at: "L0:back+0.42", src: "sfx/impact.wav", volume: 0.8 },
        { at: "L2:head", src: "sfx/pop.wav", volume: 0.6 },
      ],
      hold: 0.6,
    },
    {
      id: "fallback",
      set: "ocean",
      weather: { kind: "storm", intensity: 1 },
      setProps: { tod: "dusk" },
      setKeys: [
        // the lifted water hangs there until "water", then drops in well under a second (falling water is
        // never a slow drift), and the ocean rain keeps coming down through the rest of the scene.
        { at: 0, lift: 1, fall: 0 },
        { at: "L2:water", lift: 1, fall: 0 },
        { at: "L2:water+0.4", fall: 1 },
        { at: "L2:water+0.7", lift: 0, ease: "in" },
      ],
      grade: "alarm",
      hud: hud("HOUR 24 / 24", "7:01 AM"),
      lines: [
        "Outside, it's a very different story.",
        "Everything that drifted away all day now has to fall back.",
        "The air rushes home first. Then the water. Rain made of ocean, falling from thousands of kilometers up.",
        "And every car, bus, and boat that floated away comes down with it.",
        "It would hit harder than any storm in human history.",
      ],
      props: [
        P("car", [{ at: 0, x: 620, y: -320, rot: 30 }, { at: "L3:car-0.5", x: 620, y: -320, rot: 30 }, { at: "L3:car+0.6", x: 650, y: 760, rot: 70, opacity: 1, ease: "in" }, { at: "L3:car+0.9", y: 840, opacity: 0 }], { color: "#C8553D" }),
        P("bus", [{ at: 0, x: 1560, y: -360, rot: -20 }, { at: "L3:bus-0.5", x: 1560, y: -360, rot: -20 }, { at: "L3:bus+0.6", x: 1520, y: 750, rot: -60, opacity: 1, ease: "in" }, { at: "L3:bus+0.9", y: 830, opacity: 0 }]),
        P("boat", [{ at: 0, x: 1080, y: -300, rot: 150 }, { at: "L3:boat-0.5", x: 1080, y: -300, rot: 150 }, { at: "L3:boat+0.6", x: 1100, y: 770, rot: 15, ease: "in" }, { at: "L3:boat+1", y: 800, rot: 0 }]),
      ],
      camera: [
        { at: 0, x: 1200, y: 500, zoom: 0.9 },
        { at: "end", x: 1200, y: 640, zoom: 1.1 },
      ],
      hooks: [
        { type: "punch", at: 2.6, zoom: 1.1, dur: 2 },
        { type: "lightning", at: 3.2 },
        { type: "burst", at: "L2+3", x: 900, y: 660, kind: "splash", count: 30, scale: 1.3 },
        { type: "letterbox", at: 0 },
        { type: "lightning", at: "L2+0.3" },
        { type: "burst", at: "L3:car+0.6", x: 650, y: 760, kind: "splash", count: 22, scale: 1.1 },
        { type: "burst", at: "L3:bus+0.6", x: 1520, y: 750, kind: "splash", count: 26, scale: 1.2 },
        { type: "burst", at: "L3:boat+0.6", x: 1100, y: 770, kind: "splash", count: 22, scale: 1.1 },
        { type: "lightning", at: "L4" },
        { type: "shake", at: "L4", dur: 2, amp: 12 },
        { type: "burst", at: "L4+0.2", x: 1100, y: 640, kind: "splash", count: 40, scale: 1.6 },
      ],
      overlays: [{ type: "teaser", at: "L4.end", until: "end", text: "And the space station?", sub: "it's not coming back" }],
      sfx: [
        { at: "L3:car+0.6", src: "sfx/impact.wav", volume: 0.35 },
        { at: "L3:bus+0.6", src: "sfx/impact.wav", volume: 0.4 },
        { at: "L4", src: "sfx/impact.wav", volume: 0.6 },
      ],
      hold: 2,
    },
    {
      id: "iss-gone",
      set: "orbit",
      setProps: { earthX: 360, earthY: 820, earthR: 0.5, moonX: 980, moonY: 600 },
      hud: hud("HOUR 24 / 24", "7:02 AM"),
      hooks: [
        { type: "punch", at: 5, zoom: 1.1, dur: 2.2 },
        { type: "punch", at: "L2+1", zoom: 1.08, dur: 2 },
      ],
      lines: [
        "By hour twenty-four, the space station is more than six hundred thousand kilometers out, moving far too fast for Earth to pull it back.",
        "The Moon settles into a new, slightly stretched orbit.",
        "And the tides on every beach will be a little different, forever.",
      ],
      camera: [{ at: 0, x: 960, y: 540, zoom: 1 }, { at: "end", x: 1100, y: 500, zoom: 1.1 }],
      props: [P("satellite", [{ at: 0, x: 1500, y: 300, rot: -14, scale: 0.35 }, { at: "end", x: 1900, y: 180, rot: -20, scale: 0.25 }], { id: "station" })],
      overlays: [{ type: "callout", at: "L0+1", until: "L0.end", text: "Space station", prop: "station", dx: -40, side: "left" }],
      hold: 0.8,
    },
    {
      id: "reflect",
      set: "rooftop",
      weather: { kind: "dust", intensity: 0.5 },
      setProps: { tod: "dawn" },
      fx: { rays: true, dust: true },
      grade: "warm",
      hud: hud("DAY 2", "7:30 AM"),
      overlays: [
        { type: "meter", at: "L2+1", until: "end", actor: "pip", label: "Joy", from: 40, to: 96, tone: "joy", dx: -60 },
        { type: "meter", at: "L2+1.6", until: "end", actor: "theo", label: "Joy", from: 35, to: 93, tone: "joy", dx: 70 },
      ],
      lines: [
        "So if Earth's gravity switched off for a day, the planet itself would probably survive. The world you know would not.",
        "Gravity isn't just what keeps you on the ground. It holds on to the air you breathe, the oceans, and everyone you love.",
        "Today, it's holding on to you and Theo, sitting on the roof, watching a very strange sunrise.",
      ],
      camera: [
        { at: 0, x: 960, y: 520, zoom: 0.95 },
        { at: "end", x: 960, y: 640, zoom: 1.2 },
      ],
      actors: [
        // sitting ON something, facing the way the bench faces: the bench is seen from the front, so they sit
        // turned to the camera (turn: 1), never side-on to it
        A("pip", "pip", [{ at: 0, x: 885, y: 914, pose: "sit", motion: "idle", expr: "calm", facing: 1, turn: 1 }, { at: "L2:you", expr: "happy" }]),
        A("theo", "theo", [{ at: 0, x: 1065, y: 914, pose: "sit", motion: "idle", expr: "calm", facing: 1, turn: 1 }, { at: "L2:Theo", expr: "happy" }]),
      ],
      props: [P("bench", [{ at: 0, x: 975, y: 900, scale: 1.25 }], { layer: "back" })],
      hooks: [
        { type: "focus", at: "L1", until: "L1.end", amount: 0.7 },
        { type: "punch", at: 4.4, zoom: 1.06, dur: 2.4 },
        { type: "punch", at: "L1+4.6", zoom: 1.06, dur: 2.4 },
{ type: "letterbox", at: "L1" }],
      hold: 2,
    },

    /* =============================================================== RIPPLE REPORT */
    {
      id: "report",
      set: "void",
      enter: "ripple",
      chapter: "Ripple Report",
      hooks: [
        { type: "punch", at: "L2", zoom: 1.06, dur: 2 },
      ],
      lines: [
        "Ripple Report. Here's the part that's real.",
        "To stay on the spinning ground at the equator, you only need about a third of one percent of Earth's gravity.",
        "The rest is what gives you weight, and what holds down the air and the oceans.",
        "So which ripple scares you most? The air leaving, the oceans rising, or flying away with the space station?",
        "Tell us in the comments.",
      ],
      hold: 1.2,
      actors: [
        F("pip", "pip", [
          { at: 0, x: 1640, y: 640, scale: 1.1, pose: "float", motion: "float", expr: "think", facing: -1 },
          { at: "L1", pose: "point", expr: "smug" },
          { at: "L3", pose: "shrug", expr: "happy" },
          { at: "L4", pose: "wave", motion: "wave", expr: "happy" },
        ]),
      ],
      overlays: [
        {
          type: "report",
          at: 0.2,
          until: "end",
          fact: "Staying on the spinning equator takes only ~0.35% of Earth's gravity. The other 99.65% is your weight.",
          source: "Centripetal acceleration at the equator: ω²R ≈ 0.034 m/s² vs g ≈ 9.8 m/s²",
          question: "Which ripple scares you most?",
          options: ["The air", "The oceans", "The station"],
        },
      ],
    },
    {
      id: "end",
      set: "void",
      enter: "ripple",
      chrome: false,
      lines: ["Next time on Ripple Rules: what if nobody ever needed to sleep?"],
      hold: 3,
      overlays: [{ type: "endCard", at: 0.1, until: "end", nextRule: "What if nobody ever needed to sleep?" }],
    },
  ],
};
