import type { EpisodeSpec } from "../engine/types";

/**
 * EP 01 — What If Gravity Switched Off?
 * Pilot episode. Structure (from the Ripple Rules template):
 *   cold open (rule changes in the first seconds) -> sting -> the rule ->
 *   funny ripples -> the science -> the stakes -> human twist -> Ripple Report -> end card
 *
 * Physics notes (for the Ripple Report, keep it honest):
 *  - Equator surface speed ~465 m/s = ~1,670 km/h.
 *  - With gravity off you continue on the tangent; height above the curving ground
 *    is ~ (v t)^2 / 2R: ~1 m after 8 s, ~60 m after 1 min, ~6 km after 10 min, ~220 km after 1 h.
 */
export const gravityOff: EpisodeSpec = {
  id: "gravity-off",
  title: "What If Gravity Switched Off?",
  voice: { provider: "sapi", voice: "Microsoft David Desktop", rate: 0 },
  music: { src: "music/pad.wav", volume: 0.12 },
  captions: true,
  scenes: [
    /* ---------------------------------------------------------------- 1. COLD OPEN */
    {
      id: "wake",
      set: "bedroom",
      setProps: { tod: "dawn", zeroG: true },
      setKeys: [
        { at: "L1+0.8", blanketLift: 0 },
        { at: "L2.end", blanketLift: 1 },
      ],
      hud: { primary: "MINUTE 0 / 1,440", tag: "7:00 AM" },
      lines: [
        "Seven a.m. Your alarm goes off.",
        "You reach over to turn it off, and your whole body lifts off the bed.",
        "Your blanket drifts up to the ceiling. So do you.",
        "Overnight, one rule of the world changed.",
      ],
      hold: 1.4,
      camera: [
        { at: 0, x: 1450, y: 640, zoom: 1.55 },
        { at: "L1", x: 1400, y: 610, zoom: 1.35 },
        { at: "L2", x: 1260, y: 520, zoom: 1.1 },
        { at: "L3", x: 980, y: 540, zoom: 1 },
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          grounded: false,
          shadowY: null,
          ripples: ["L3+0.2"],
          keys: [
            { at: 0, x: 1530, y: 706, rot: -90, pose: "lie", expr: "sleep", motion: "idle" },
            { at: "L0+1.6", expr: "calm" },
            { at: "L1", pose: "reachForward" },
            { at: "L1+0.8", x: 1530, y: 706, rot: -90 },
            { at: "L1+1.6", expr: "shocked", pose: "starfish", motion: "flail" },
            { at: "L2", x: 1450, y: 560, rot: -70, ease: "in" },
            { at: "L2+0.6", expr: "scared" },
            { at: "L3", x: 1330, y: 400, rot: -30, pose: "float", motion: "float", expr: "awe" },
            { at: "end", x: 1290, y: 370, rot: -12 },
          ],
        },
      ],
      props: [
        { kind: "alarm", drift: "L1+0.8", keys: [{ at: 0, x: 1050, y: 728, scale: 0.7 }, { at: "L1+0.8", x: 1050, y: 728 }, { at: "end", x: 880, y: 380 }] },
        { kind: "phone", drift: "L1+1.2", keys: [{ at: 0, x: 935, y: 752, rot: 90, scale: 0.8 }, { at: "L1+1.2", x: 935, y: 752 }, { at: "end", x: 760, y: 470 }] },
      ],
      overlays: [{ type: "title", at: "L3+0.2", until: "end", kicker: "What if", line: "Gravity switched off?", highlight: "GRAVITY" }],
      sfx: [
        { at: "L0", src: "sfx/alarm.wav", volume: 0.35 },
        { at: "L3+0.2", src: "sfx/ripple.wav", volume: 0.7 },
      ],
    },

    /* ---------------------------------------------------------------- 2. STING */
    {
      id: "sting",
      set: "void",
      setProps: { rings: false },
      enter: "ripple",
      lines: [],
      minSeconds: 2.5,
      overlays: [{ type: "logoSting", at: 0 }],
      sfx: [{ at: 0.3, src: "sfx/ripple.wav", volume: 0.5 }],
    },

    /* ---------------------------------------------------------------- 3. THE RULE */
    {
      id: "rule",
      set: "void",
      enter: "ripple",
      hud: { primary: "MINUTE 0 / 1,440", tag: "7:00 AM" },
      lines: [
        "Gravity is off. Everywhere on Earth. For twenty-four hours.",
        "You still have mass. You just weigh nothing.",
        "So the smallest push sends you floating, and nothing slows you down.",
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          grounded: false,
          shadowY: null,
          keys: [
            { at: 0, x: 960, y: 800, scale: 1.15, opacity: 0, pose: "float", motion: "float", expr: "neutral" },
            { at: "L1", opacity: 0 },
            { at: "L1+0.4", opacity: 1 },
            { at: "L1+1.4", expr: "think" },
            { at: "L2", pose: "reachForward", expr: "happy" },
            { at: "L2+1.2", x: 960, rot: 0 },
            { at: "end", x: 720, rot: -25, pose: "float", ease: "out" },
          ],
        },
      ],
      props: [{ kind: "ball", drift: "L2+1.2", keys: [{ at: 0, x: 1150, y: 740, opacity: 0 }, { at: "L1", opacity: 0 }, { at: "L1+0.4", opacity: 1 }, { at: "L2+1.2", x: 1150, y: 740 }, { at: "end", x: 2100, y: 640, ease: "out" }] }],
      ripples: [{ at: "L2+1.2", x: 1140, y: 740, scale: 0.5, flat: false }],
      overlays: [
        { type: "ruleCard", at: 0.15, until: "L0.end+0.5", rule: "Gravity:", oldValue: "ON", newValue: "OFF", number: 1 },
        { type: "stat", at: "L1+0.2", until: "L2.end", label: "Your weight", from: 62, to: 0, unit: "KG", verdict: "Weightless", sub: "Your mass: still 62 kg" },
      ],
      sfx: [
        { at: 1.5, src: "sfx/pop.wav", volume: 0.6 },
        { at: "L2+1.2", src: "sfx/pop.wav", volume: 0.5 },
      ],
    },

    /* ---------------------------------------------------------------- 4. FUNNY RIPPLES */
    {
      id: "street",
      set: "street",
      setProps: { tod: "day" },
      enter: "whip",
      hud: { primary: "MINUTE 1 / 1,440", tag: "7:01 AM", secondary: "ALTITUDE {n} M", count: { from: 0, to: 40, ease: "in" } },
      lines: [
        "Outside, the whole street is holding on to something.",
        "Your neighbor clings to a lamp post like a flag in the wind.",
        "A parked car lifts gently off the road.",
        "Every cup of coffee breaks into little floating bubbles.",
        "One push off the lamp post, and you glide down the street like an astronaut.",
      ],
      camera: [
        { at: 0, x: 1050, y: 540, zoom: 1 },
        { at: "L1", x: 1520, y: 500, zoom: 1.15 },
        { at: "L2", x: 2250, y: 560, zoom: 1 },
        { at: "L3", x: 2650, y: 480, zoom: 1.12 },
        { at: "L4", x: 1050, y: 520, zoom: 1, ease: "snap" },
      ],
      follow: [{ actor: "pip", at: "L4+0.9", dx: 220, dy: -60 }],
      props: [
        { kind: "lampPost", layer: "back", keys: [{ at: 0, x: 700, y: 850 }] },
        { kind: "lampPost", layer: "back", keys: [{ at: 0, x: 1500, y: 850 }] },
        { kind: "lampPost", layer: "back", keys: [{ at: 0, x: 3100, y: 850 }] },
        { kind: "bench", layer: "back", keys: [{ at: 0, x: 1900, y: 860 }] },
        { kind: "car", drift: "L2", spin: 1.2, keys: [{ at: 0, x: 2200, y: 968 }, { at: "L2", x: 2200, y: 968, rot: 0 }, { at: "end", x: 2240, y: 880, rot: -6 }] },
        { kind: "coffeeBlob", drift: true, seed: 1, keys: [{ at: 0, x: 2760, y: 520 }, { at: "end", x: 2860, y: 420 }] },
        { kind: "coffeeBlob", drift: true, seed: 2, keys: [{ at: 0, x: 2820, y: 470, scale: 0.7 }, { at: "end", x: 2920, y: 360 }] },
        { kind: "coffeeBlob", drift: true, seed: 3, keys: [{ at: 0, x: 2700, y: 450, scale: 1.2 }, { at: "end", x: 2760, y: 330 }] },
        { kind: "coffeeBlob", drift: true, seed: 4, keys: [{ at: 0, x: 2880, y: 560, scale: 0.6 }, { at: "end", x: 2990, y: 470 }] },
        { kind: "mug", drift: true, seed: 5, keys: [{ at: 0, x: 2650, y: 590 }, { at: "end", x: 2610, y: 520 }] },
        { kind: "bird", keys: [{ at: 0, x: 1700, y: 260 }, { at: "end", x: 2700, y: 200 }] },
        { kind: "bird", seed: 7, keys: [{ at: 0, x: 1780, y: 300, scale: 0.8 }, { at: "end", x: 2800, y: 250 }] },
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          grounded: false,
          shadowY: 860,
          ripples: ["L4+0.3"],
          keys: [
            { at: 0, x: 857, y: 560, rot: -90, pose: "holdOn", motion: "float", expr: "worried" },
            { at: "L4", expr: "determined" },
            { at: "L4+0.3", x: 857, y: 560, rot: -90, pose: "holdOn" },
            { at: "L4+0.8", pose: "starfish", expr: "happy" },
            { at: "L4+1.4", rot: -15 },
            { at: "end", x: 3000, y: 470, rot: 8, ease: "out" },
          ],
        },
        {
          id: "neighbor",
          look: "neighbor",
          grounded: false,
          shadowY: 860,
          keys: [{ at: 0, x: 1657, y: 600, rot: -90, pose: "holdOn", motion: "float", expr: "scared" }],
        },
        {
          id: "coffeeGuy",
          look: "crowd",
          grounded: false,
          shadowY: 860,
          keys: [
            { at: 0, x: 2560, y: 600, rot: 10, pose: "reachForward", motion: "float", expr: "worried", facing: 1 },
            { at: "end", x: 2580, y: 560, rot: 18 },
          ],
        },
        {
          id: "kid",
          look: "kid",
          grounded: false,
          shadowY: 860,
          keys: [
            { at: 0, x: 2000, y: 640, rot: -20, pose: "celebrate", motion: "float", expr: "happy" },
            { at: "end", x: 2060, y: 560, rot: 20 },
          ],
        },
      ],
      overlays: [{ type: "nameTag", at: "L1+0.3", until: "L1.end+0.3", actor: "neighbor", name: "Mrs. Okafor", role: "Neighbor", dx: -120, dy: 40 }],
      sfx: [{ at: "L4+0.3", src: "sfx/whoosh.wav", volume: 0.6 }],
    },

    /* ---------------------------------------------------------------- 5. THE SCIENCE */
    {
      id: "spin",
      set: "void",
      enter: "ripple",
      hud: { primary: "MINUTE 1 / 1,440", tag: "7:01 AM" },
      lines: [
        "But here is the strange part. Earth is still spinning.",
        "At the equator, the ground carries you at about one thousand six hundred and seventy kilometers an hour.",
        "Gravity was the only thing bending your path into a circle around the planet.",
        "Without it, you keep going in a straight line, while the ground curves away beneath you.",
      ],
      overlays: [
        { type: "diagram", name: "earthSpin", at: 0.2, until: "end", tangentAt: "L2+0.5", departAt: "L3" },
        { type: "bigWord", at: "L1+1.2", until: "L1.end+0.3", text: "1,670 KM/H", sub: "speed of the ground at the equator", y: 170 },
      ],
    },

    /* ---------------------------------------------------------------- 6. THE STAKES */
    {
      id: "rise",
      set: "sky",
      setProps: { tod: "day" },
      setKeys: [
        { at: 0, altitude: 0 },
        { at: "end", altitude: 0.8, ease: "in" },
      ],
      enter: "fade",
      hud: { primary: "IF NOBODY HOLDS ON", secondary: "ALTITUDE {n} M", count: {
          from: 1,
          to: 220000,
          keys: [
            { at: 0, v: 1 },
            { at: "L1", v: 12, ease: "linear" },
            { at: "L1.end", v: 60, ease: "in" },
            { at: "L2.end", v: 6100, ease: "in" },
            { at: "L3.end", v: 220000, ease: "in" },
          ],
        },
      },
      lines: [
        "At first, you rise barely a meter every few seconds.",
        "After a minute, you are above the rooftops.",
        "After ten minutes, you are six kilometers up, and the air is getting thin.",
        "Within an hour, you would be in space.",
      ],
      camera: [
        { at: 0, x: 960, y: 560, zoom: 1.2 },
        { at: "end", x: 960, y: 520, zoom: 0.95 },
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          grounded: false,
          shadowY: null,
          keys: [
            { at: 0, x: 960, y: 600, rot: -8, pose: "float", motion: "float", expr: "awe" },
            { at: "L2", expr: "worried", pose: "curl" },
            { at: "L3", expr: "scared", pose: "starfish", motion: "flail" },
            { at: "end", x: 960, y: 560, rot: 12 },
          ],
        },
      ],
      overlays: [{ type: "bigWord", at: "L3+0.6", until: "end", text: "SPACE", sub: "about 220 km up after one hour", y: 230 }],
    },

    /* ---------------------------------------------------------------- 7. THE TWIST */
    {
      id: "anchor",
      set: "rooftop",
      setProps: { tod: "dawn" },
      enter: "ripple",
      hud: { primary: "MINUTE 1 / 1,440", tag: "7:01 AM" },
      lines: [
        "Except that is not what happens to you.",
        "Because one minute in, as you drift past the roof, a hand grabs yours.",
        "Theo. Your best friend. One hand on the railing, one hand on you.",
        "Anything tied to the ground stays with the ground. And now, so do you.",
        "You spend the next twenty-four hours holding on to each other.",
      ],
      hold: 1.2,
      camera: [
        { at: 0, x: 960, y: 560, zoom: 1.0 },
        { at: "L1", x: 920, y: 620, zoom: 1.25 },
        { at: "L3", x: 900, y: 640, zoom: 1.4 },
        { at: "L4", x: 960, y: 580, zoom: 1.05 },
      ],
      actors: [
        {
          id: "theo",
          look: "theo",
          layer: "back",
          keys: [
            { at: 0, x: 820, y: 880, pose: "stand", expr: "worried", motion: "idle" },
            { at: "L1", pose: "anchor", expr: "determined" },
            { at: "L1.end", expr: "happy" },
            { at: "L4", expr: "happy" },
          ],
        },
        {
          id: "pip",
          look: "pip",
          grounded: false,
          shadowY: null,
          ripples: ["L1.end"],
          keys: [
            { at: 0, x: 1250, y: 1150, rot: 25, pose: "float", motion: "float", expr: "scared", facing: -1 },
            { at: "L1", x: 1150, y: 920, rot: 15 },
            { at: "L1+1.2", pose: "reachDown" },
            { at: "L1.end", x: 936, y: 624, rot: 0, motion: "idle", expr: "shocked", ease: "out" },
            { at: "L2+0.5", expr: "happy" },
            { at: "L3", expr: "calm" },
            { at: "L4", expr: "happy" },
          ],
        },
      ],
      overlays: [{ type: "nameTag", at: "L2", until: "L2.end+0.4", actor: "theo", name: "Theo", role: "Best friend", dx: -230, dy: 60 }],
      sfx: [{ at: "L1.end", src: "sfx/ripple.wav", volume: 0.6 }],
    },

    /* ---------------------------------------------------------------- 8. RIPPLE REPORT */
    {
      id: "report",
      set: "void",
      setProps: { rings: true },
      enter: "ripple",
      lines: [
        "Ripple Report. This part is real.",
        "Earth's surface spins at up to one thousand six hundred and seventy kilometers an hour.",
        "Gravity is what bends that straight line into a circle.",
        "So if gravity switched off, what would break first? The oceans, the air, or the buildings?",
        "Tell us in the comments.",
      ],
      hold: 1,
      actors: [
        {
          id: "pip",
          look: "pip",
          grounded: false,
          shadowY: null,
          ripples: ["L3"],
          keys: [
            { at: 0, x: 1640, y: 640, scale: 1.25, rot: -6, pose: "float", motion: "float", expr: "smug", facing: -1 },
            { at: "L1", pose: "point", expr: "neutral" },
            { at: "L2", pose: "float", expr: "think" },
            { at: "L3", pose: "shrug", expr: "think" },
            { at: "L4", pose: "wave", motion: "wave", expr: "happy" },
          ],
        },
      ],
      overlays: [
        {
          type: "report",
          at: 0.2,
          until: "end",
          fact: "Earth's surface spins at up to 1,670 km/h. Gravity is the only thing bending your straight-line path into a circle around the planet.",
          source: "Equatorial rotation speed ≈ 465 m/s",
          question: "Without gravity, what breaks first?",
          options: ["The oceans", "The air", "The buildings"],
        },
      ],
    },

    /* ---------------------------------------------------------------- 9. END CARD */
    {
      id: "end",
      set: "void",
      setProps: { rings: false },
      enter: "fade",
      lines: ["Next time on Ripple Rules: what if nobody ever needed sleep?"],
      hold: 2.5,
      overlays: [{ type: "endCard", at: 0.1, until: "end", nextRule: "What if nobody ever needed sleep?" }],
    },
  ],
};
