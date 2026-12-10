import type { Actor3Spec, EpisodeSpec, SceneSpec } from "../engine/types";

/**
 * EP 04 (long form, ~8.5 min) — What If You Remembered Everything?
 *
 * Pays off EP03's end-card tease ("Next time: what if you remembered everything, and could never forget?").
 * Story & locked continuity ledger: stories/ep04-remember-everything/ (script.md v1 + README.md).
 *
 * Staging craft follows every EP03 lesson (references/lessons-learned.md & 3d-qa-checklist.md):
 *  - 24 crisp scenes (10–38s each) alternating all 4 stage3d rooms (office, street, terrace, bedroom)
 *    plus 5 bespoke word-keyed visual boards (src/overlays/Memory.tsx), cold-open montage, logo sting,
 *    rule card, and 5 chapter cards.
 *  - Safe face-shot FOVs (44–52 at ~450–620 units; never 28–34 at ~400) so character heads keep clean headroom.
 *  - Hold keys before every yaw turn; actor swaps on seat-height/teleport cuts; decimal offsets on every anchor.
 *  - Bus driver framed outside the windscreen (~950 units, fov 34) and through the open doorway (fov 52).
 *  - Upgraded engine features active: multi-speaker lines (narrator/pip/npc_a/npc_b) with live 3D mouth
 *    animation (`speak`), progressive 3D `visualState.exhaustion`, -14 dB `strictDucking`, `stakesHud`
 *    day/countdown tracker, `DocumentOverlay`, `FactCard`, and 3D `weather` rain + `RippleRing`.
 *
 * Audio status: `voice.provider: "none"` for fast staging review in Remotion Studio; multi-speaker
 * VoxCPM2 profiles (explainer / warm-guy / british / explainer-alt) are pre-wired in `speakers` below.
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

const LOOKS3 = ["neighbor", "office", "jogger", "dad", "crowd", "scientist", "grandpa", "kid", "manager"] as const;
const r01 = (i: number, k: number) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;

/** Street crowd walking both ways along pavements (file-separated so nobody ever walks through anybody). */
const streetCrowd = (n: number, seed: number, secs: number, lanes: { x: number; spread: number }[]): Actor3Spec[] => {
  const GAP = 78;
  const lines = lanes.flatMap((l, li) => [
    { x: l.x - GAP / 2, dir: 1, li },
    { x: l.x + GAP / 2, dir: -1, li },
  ]);
  const who = Array.from({ length: n }, (_, i) => lines[(i % lanes.length) * 2 + (r01(i + seed, 1) > 0.5 ? 0 : 1)]);
  return who.map((line, i) => {
    const mates = who.map((w, k) => [w, k] as const).filter(([w]) => w === line).map(([, k]) => k);
    const j = mates.indexOf(i);
    const v = 250 + (lines.indexOf(line) % 5) * 10;
    const dir = line.dir;
    const z0 = -2800 + ((j + 0.25 + 0.5 * r01(i + seed, 3)) / mates.length) * 7000 - dir * v * secs * 0.35;
    return {
      id: `cw${seed}_${i}`,
      look: LOOKS3[(i + seed) % LOOKS3.length],
      seed: i + seed,
      keys: [
        { at: 0, x: Math.round(line.x + (r01(i + seed, 4) - 0.5) * 12), z: z0, yaw: dir > 0 ? 0 : 180, pose: "stand", motion: "walk" },
        { at: secs, z: z0 + dir * v * secs, ease: "linear" },
      ],
    };
  });
};

export const rememberEverything: EpisodeSpec = {
  id: "remember-everything",
  title: "What If You Remembered Everything?",
  // Ready for VoxCPM2 multi-speaker voicing once staging is approved (switch provider -> "voxcpm")
  voice: {
    provider: "none",
    ref: "voices/explainer",
    seed: 11,
    sentencePause: 0.48,
    speakers: {
      narrator: { ref: "voices/explainer", seed: 11, speed: 1.0 },
      pip: { ref: "voices/warm-guy", seed: 19, speed: 1.02 },
      npc_a: { ref: "voices/explainer-alt", seed: 23, speed: 0.98 },
      npc_b: { ref: "voices/british", seed: 31, speed: 0.96 },
    },
  },
  lineGap: 0.8,
  voiceVolume: 0.85,
  strictDucking: true,
  music: {
    volume: 0.28,
    duck: 0.2,
    duckDb: -14,
  },
  captions: true,
  progress: true,
  scenes: [
    /* ============================================================ COLD OPEN: PITCH (3D Office · 8:00 AM) */
    {
      id: "pitch",
      set: "void",
      setProps: { tod: "day", hour: 8, laptopOff: 0, binder: 1 },
      setKeys: [
        { at: 0, laptopOff: 0 },
        { at: "L2:dies-0.05", laptopOff: 0 },
        { at: "L2:flat", laptopOff: 1 },
      ],
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "8:00 AM · RECALL 100%", tone: "calm" },
      stage3d: {
        room: "office",
        cam: [
          // Wide establishing from behind Pip's side of the office, creeping in
          { at: 0, x: 340, y: 420, z: 120, yaw: -16, pitch: 12, fov: 50 },
          { at: "L1.end", x: 260, y: 390, z: 260, yaw: -15, pitch: 11, fov: 48, ease: "out" },
          // Laptop dies flat: angled toward bookcase wall (+x) so no open -z sky shows behind Pip
          { at: "L2", x: -350, y: 315, z: 980, yaw: 122, pitch: 4, fov: 48, cut: true },
          { at: "L2.end", x: -330, y: 315, z: 960, yaw: 122, pitch: 4, fov: 44, ease: "out" },
          // Over Pip's shoulder onto Vance across the desk
          { at: "L3", x: -230, y: 330, z: 320, yaw: 12, pitch: 6, fov: 46, cut: true },
          { at: "L3.end", x: -220, y: 326, z: 380, yaw: 12, pitch: 6, fov: 42, ease: "out" },
          // Freeze beat: side two-shot as the invisible rule triggers
          { at: "L4", x: -690, y: 330, z: 880, yaw: 90, pitch: 5, fov: 46, cut: true },
          { at: "end", x: -630, y: 325, z: 880, yaw: 90, pitch: 5, fov: 42, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 0, z: 755, yaw: 0, pose: "stand", expr: "worried", motion: "idle" },
              { at: "L2:dies", pose: "shock", expr: "panicked" },
              { at: "L4:freeze", pose: "think", expr: "shocked" },
            ],
          },
          {
            id: "vance",
            look: "manager",
            keys: [
              { at: 0, x: 0, z: 1080, yaw: 180, pose: "sit", expr: "deadpan", motion: "idle", speak: false },
              { at: "L3", expr: "deadpan", speak: true },
              { at: "L3.end", speak: false },
            ],
          },
        ],
      },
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
        { speaker: "narrator", text: "You press the spacebar to open the final financial slide—and your laptop dies *flat*." },
        { speaker: "npc_b", text: "That's fine, Pip. Just walk us through page thirty-eight from memory." },
        { speaker: "narrator", text: "You open your mouth to stall—and freeze." },
      ],
    },

    /* ============================================================ COLD OPEN PART 2: PAGE 38 (3D Office) */
    {
      id: "page38",
      set: "void",
      setProps: { tod: "day", hour: 8, laptopOff: 1, binder: 1 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "8:01 AM · RECALL 100%", tone: "calm" },
      stage3d: {
        room: "office",
        cam: [
          // Desk POV lookdown onto blank laptop & binder as page 38 snaps into Pip's head
          { at: 0, x: -120, y: 340, z: 540, yaw: 6, pitch: 24, fov: 44 },
          { at: "L1.end", x: -100, y: 330, z: 590, yaw: 6, pitch: 22, fov: 40, ease: "out" },
          // Pip delivering page 38 verbatim: angled cleanly onto office bookcase wall
          { at: "L2", x: -350, y: 320, z: 990, yaw: 123, pitch: 4, fov: 48, cut: true },
          { at: "L2.end", x: -325, y: 320, z: 965, yaw: 123, pitch: 4, fov: 44, ease: "out" },
          // Vance's reaction across the desk (distance ~610, fov 44 -> plenty of headroom)
          { at: "L3", x: 220, y: 300, z: 500, yaw: -14, pitch: 5, fov: 46, cut: true },
          { at: "end", x: 205, y: 298, z: 560, yaw: -14, pitch: 5, fov: 42, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 0, z: 755, yaw: 0, pose: "think", expr: "shocked", motion: "idle", speak: false },
              { at: "L1:taped", pose: "stand", expr: "smirk" },
              { at: "L2", pose: "point", expr: "smirk", speak: true },
              { at: "L2.end", pose: "stand", speak: false },
            ],
          },
          {
            id: "vance",
            look: "manager",
            keys: [
              { at: 0, x: 0, z: 1080, yaw: 180, pose: "sit", expr: "deadpan", motion: "idle" },
              { at: "L2:footnote", expr: "shocked" },
              { at: "L3:stopped", expr: "smirk" },
            ],
          },
        ],
      },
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
        { speaker: "narrator", text: "You see page thirty-eight like it's taped to the back of your eyelids—down to the missing comma in footnote four." },
        { speaker: "pip", text: "Fourteen point six percent margin, capped in October—and footnote four has a typo in the shipping code." },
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
      set: "void",
      setProps: { tod: "day", hour: 12, mugNote: 1, contract: 1 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "12:00 PM · PROMOTED", tone: "calm" },
      stage3d: {
        room: "office",
        cam: [
          // Side-on handshake across the desk
          { at: 0, x: -700, y: 325, z: 880, yaw: 90, pitch: 6, fov: 46 },
          { at: "L0.end", x: -640, y: 320, z: 880, yaw: 90, pitch: 6, fov: 42, ease: "out" },
          // Over Pip's shoulder onto Vance & his coffee mug with the yellow sticky note
          { at: "L1", x: -240, y: 325, z: 330, yaw: 12, pitch: 7, fov: 46, cut: true },
          { at: "L1.end", x: -220, y: 320, z: 390, yaw: 12, pitch: 7, fov: 42, ease: "out" },
          // Tight on the desk mug + yellow sticky note (PLANT #1)
          { at: "L2", x: -165, y: 260, z: 640, yaw: 0, pitch: 18, fov: 40, cut: true },
          { at: "end", x: -165, y: 245, z: 710, yaw: 0, pitch: 18, fov: 36, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 0, z: 775, yaw: 0, pose: "reachForward", expr: "happy", motion: "idle" },
              { at: "L0:contract", pose: "stand", expr: "smirk" },
              { at: "L2:sticky", pose: "think", expr: "calm" },
            ],
          },
          {
            id: "vance",
            look: "manager",
            keys: [
              { at: 0, x: 0, z: 1020, yaw: 180, pose: "reachForward", expr: "happy", motion: "idle", speak: false },
              { at: "L1-0.05", pose: "stand", z: 1020 },
              { at: "L1", pose: "stand", expr: "smirk", speak: true },
              { at: "L1.end", speak: false },
            ],
          },
        ],
      },
      hooks: [
        { type: "insert", at: "L2:photograph-0.3", until: "end", shot: "paper", title: "YELLOW STICKY NOTE · MUG", text: "Rollout risk — keep it simple" },
      ],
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
        { speaker: "narrator", text: "By noon, Vance hands you the Northbridge account—the biggest contract on the floor." },
        { speaker: "npc_b", text: "Keep Northbridge happy through the board review, and your raise clears next month." },
        { speaker: "narrator", text: "You glance at the yellow sticky note on Vance's mug, and your brain files it like a photograph." },
      ],
    },

    {
      id: "lunch_walk",
      set: "void",
      ambience: "city",
      setProps: { day: 1, power: 0, homes: 0, benches: 1 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "12:40 PM · LUNCH WALK", tone: "calm" },
      stage3d: {
        room: "street",
        cam: [
          // Tracking beside Pip along the sunlit right pavement outside COFFEE shop (z 300..1500)
          { at: 0, x: 420, y: 310, z: 1550, yaw: 152, pitch: 2, fov: 48 },
          { at: "L0.end", x: 420, y: 310, z: 2350, yaw: 152, pitch: 2, fov: 46, ease: "linear" },
          // Closer three-quarter front shot as Pip stares at the receipt (PLANT #2)
          { at: "L1", x: 760, y: 320, z: 2950, yaw: 162, pitch: 2, fov: 44, cut: true },
          { at: "end", x: 760, y: 320, z: 3650, yaw: 162, pitch: 2, fov: 42, ease: "linear" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 960, z: 680, yaw: 0, pose: "stand", expr: "happy", motion: "walk" },
              { at: "L0:receipt", pose: "think", expr: "smirk" },
              { at: "end", z: 3200, ease: "linear" },
            ],
          },
          ...streetCrowd(12, 41, 16, [{ x: -960, spread: 80 }, { x: 1120, spread: 40 }]),
        ],
      },
      hooks: [
        { type: "insert", at: "L1:nine-0.15", until: "L1:tattoo+0.3", shot: "paper", title: "COFFEE RECEIPT", text: "#4902-8814-7731" },
      ],
      sfx: [{ at: "L1:nine", src: "sfx/tick.wav", volume: 0.4 }],
      lines: [
        { speaker: "narrator", text: "On your lunch walk, you buy a black coffee and glance at the paper receipt once." },
        { speaker: "narrator", text: "Fourteen digits—four, nine, zero, two, eight—locked in your skull like a tattoo." },
      ],
    },

    {
      id: "hallway_catch",
      set: "void",
      setProps: { tod: "day", hour: 15, mugNote: 1 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 1, max: 14, secondaryLabel: "3:00 PM · THE CATCH", tone: "calm" },
      stage3d: {
        room: "office",
        cam: [
          // Afternoon golden sun through left windows: wide two-shot
          { at: 0, x: 350, y: 400, z: 160, yaw: -16, pitch: 10, fov: 50 },
          { at: "L0.end", x: 280, y: 380, z: 280, yaw: -16, pitch: 10, fov: 46, ease: "out" },
          // Vance speaking across the desk
          { at: "L1", x: -210, y: 330, z: 360, yaw: 10, pitch: 5, fov: 46, cut: true },
          { at: "L1.end", x: -200, y: 325, z: 420, yaw: 10, pitch: 5, fov: 42, ease: "out" },
          // Pip answering before thinking (angled cleanly onto bookcase wall, safe FOV 48)
          { at: "L2", x: -350, y: 320, z: 990, yaw: 123, pitch: 4, fov: 48, cut: true },
          { at: "L2.end", x: -325, y: 320, z: 965, yaw: 123, pitch: 4, fov: 44, ease: "out" },
          // Vance's cold reaction + walking away (distance ~600, fov 46)
          { at: "L3", x: 220, y: 315, z: 480, yaw: -12, pitch: 4, fov: 46, cut: true },
          { at: "L4.end", x: 230, y: 325, z: 420, yaw: -10, pitch: 4, fov: 48, ease: "out" },
          // High wide: Pip alone in the quiet afternoon room
          { at: "L5", x: 0, y: 940, z: -20, yaw: 0, pitch: 35, fov: 52, cut: true },
          { at: "end", x: 0, y: 1020, z: -80, yaw: 0, pitch: 37, fov: 54, ease: "inOut" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 0, z: 755, yaw: 0, pose: "stand", expr: "happy", motion: "idle", speak: false },
              { at: "L2", pose: "point", expr: "deadpan", speak: true },
              { at: "L2.end", pose: "stand", expr: "neutral", speak: false },
              { at: "L3:laughs", expr: "worried" },
              { at: "L5:receipts", expr: "sad" },
            ],
          },
          {
            id: "vance",
            look: "manager",
            keys: [
              { at: 0, x: 0, z: 1040, yaw: 180, pose: "stand", expr: "neutral", motion: "idle", speak: false },
              { at: "L1", pose: "stand", expr: "deadpan", speak: true },
              { at: "L1.end", speak: false },
              { at: "L3:laughs", expr: "cross" },
              // Hold yaw before turning away to walk out
              { at: "L4:walks-0.15", yaw: 180, z: 1040 },
              { at: "L4:walks+0.25", yaw: 0, motion: "walk", expr: "cross" },
              { at: "L4.end+0.2", z: 1380, ease: "linear" },
              { at: "L4.end+0.25", motion: "idle" },
            ],
          },
        ],
      },
      musicDips: [{ at: "L3:Nobody", until: "L3:laughs+0.6" }],
      sfx: [
        { at: "L3:Nobody", src: "sfx/thud.wav", volume: 0.65 },
        { at: "L5:receipts-0.3", src: "sfx/sting.wav", volume: 0.4 },
      ],
      lines: [
        { speaker: "narrator", text: "By three o'clock, you think you've finally outrun paycheck-to-paycheck life—until Vance steps into the hallway." },
        { speaker: "npc_b", text: "Remember, I told the client we'd absorb the shipping delay ourselves." },
        { speaker: "pip", text: "Actually, on April twelfth at two-fourteen, you emailed them the exact opposite. Paragraph three." },
        { speaker: "narrator", text: "Nobody laughs." },
        { speaker: "narrator", text: "Vance doesn't thank you for saving the account—he just closes his folder and walks away." },
        { speaker: "narrator", text: "Because people don't actually want someone in the room who keeps *receipts* on every sentence they've ever spoken." },
      ],
    },

    /* ============================================================ CHAPTER 2: THE FILTER */
    chapter("ch2", 2, "The Filter", "Why your brain drops seventy percent."),

    {
      id: "theo_porch",
      set: "void",
      setProps: { power: 0.6, stars: 1, moon: 1, hall: 1, theoDoor: 1 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 2, max: 14, secondaryLabel: "DUSK · THEO'S PORCH", tone: "calm" },
      stage3d: {
        room: "terrace",
        cam: [
          // Wide dusk terrace: Pip walking up to Theo's warm doorway
          { at: 0, x: -180, y: 330, z: 1950, yaw: 152, pitch: 2, fov: 50 },
          { at: "L0.end", x: -140, y: 330, z: 1750, yaw: 152, pitch: 2, fov: 46, ease: "out" },
          // Over Pip's shoulder onto Theo smiling in his doorway (PLANT #3: 8:55 Route 14 bus)
          { at: "L1", x: 380, y: 415, z: 45, yaw: 64, pitch: 3, fov: 48, cut: true },
          { at: "end", x: 420, y: 415, z: 65, yaw: 63, pitch: 3, fov: 44, ease: "out" },
        ],
        actors: [
          {
            id: "theo",
            look: "theo",
            ground: 60,
            keys: [
              { at: 0, x: 855, z: 350, yaw: -129, pose: "wave", expr: "happy", motion: "idle", speak: false },
              { at: "L1", pose: "stand", expr: "happy", speak: true },
              { at: "L1.end", speak: false },
            ],
          },
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 700, z: -180, yaw: 0, pose: "stand", expr: "happy", motion: "walk", visualState: { exhaustion: 0.16 } },
              { at: "L0:Theo", x: 700, z: 140, ease: "linear" },
              { at: "L0:Theo+0.05", yaw: 0, motion: "idle" },
              { at: "L0:celebrate", yaw: 51, expr: "happy" },
              { at: "L1:fourteen", expr: "sideEye" },
            ],
          },
        ],
      },
      lines: [
        { speaker: "narrator", text: "The next evening, you meet your best friend Theo to celebrate the promotion." },
        { speaker: "npc_a", text: "Proud of you, Pip. My eight-fifty-five Route fourteen bus passes right past your lobby now—wave if you're ever early." },
      ],
    },

    {
      id: "forgetting_curve",
      set: "void",
      setProps: { power: 0.6, stars: 1, moon: 1, hall: 1, theoDoor: 1 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 2, max: 14, secondaryLabel: "FORGETTING CURVE", tone: "warn" },
      stage3d: {
        room: "terrace",
        cam: [
          // Pip's face freezing as "Route fourteen" echoes back 2 years
          { at: 0, x: 820, y: 360, z: 700, yaw: -168, pitch: 2, fov: 46 },
          { at: "L1.end", x: 805, y: 360, z: 620, yaw: -168, pitch: 2, fov: 40, ease: "out" },
        ],
        actors: [
          {
            id: "theo",
            look: "theo",
            ground: 60,
            keys: [{ at: 0, x: 855, z: 350, yaw: -129, pose: "stand", expr: "happy", motion: "idle" }],
          },
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 700, z: 140, yaw: 51, pose: "think", expr: "sideEye", motion: "idle", visualState: { exhaustion: 0.2 } },
              { at: "L1:Saturday", pose: "stand", expr: "determined" },
            ],
          },
        ],
      },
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
        { speaker: "narrator", text: "The words Route fourteen don't just bring up tomorrow's bus—they snap open a rainy Saturday two years ago." },
        { speaker: "narrator", text: "Normally, your brain drops about seventy percent of raw daily detail within twenty-four hours." },
        { speaker: "narrator", text: "That's not a design flaw—it's the filter that lets old arguments soften until you can still sit across from the people you love." },
        { speaker: "narrator", text: "Tonight, your filter is *off*." },
      ],
    },

    {
      id: "door_slam",
      set: "void",
      setProps: { power: 0.4, stars: 1, moon: 1, hall: 1 },
      setKeys: [
        { at: 0, theoDoor: 1 },
        { at: "L4:box", theoDoor: 1 },
        { at: "L4:box+0.45", theoDoor: 0, ease: "in" },
      ],
      stakesHud: { mode: "dayCount", label: "DAY", value: 2, max: 14, secondaryLabel: "FILTER: OFF", tone: "warn" },
      stage3d: {
        room: "terrace",
        cam: [
          // Both from the road as Pip points at Theo
          { at: 0, x: 20, y: 345, z: 620, yaw: 114, pitch: 2, fov: 44 },
          { at: "L1.end", x: 60, y: 345, z: 590, yaw: 114, pitch: 2, fov: 40, ease: "out" },
          // Closer on Theo standing on his lit stone doorstep: hurt -> deadpan
          { at: "L2", x: 420, y: 360, z: 110, yaw: 61, pitch: 2, fov: 48, cut: true },
          { at: "L3.end", x: 450, y: 360, z: 125, yaw: 61, pitch: 2, fov: 44, ease: "out" },
          // Door slam from up the street
          { at: "L4", x: 300, y: 345, z: 900, yaw: 142, pitch: 2, fov: 50, cut: true },
          { at: "L4.end", x: 350, y: 345, z: 780, yaw: 145, pitch: 2, fov: 44, ease: "out" },
          // Crane up and away: Pip alone on the dark terrace
          { at: "L5", x: -620, y: 480, z: 320, yaw: 90, pitch: 6, fov: 50, cut: true },
          { at: "end", x: -720, y: 1280, z: 300, yaw: 90, pitch: 30, fov: 50, ease: "inOut" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 700, z: 140, yaw: 51, pose: "point", expr: "angry", motion: "idle", speak: true, visualState: { exhaustion: 0.25 } },
              { at: "L1.end", pose: "stand", expr: "cross", speak: false },
              { at: "L4:box+0.4", pose: "stand", expr: "shocked" },
              { at: "L5-0.1", yaw: 51 },
              { at: "L5", yaw: -18, pose: "sad", expr: "tired", visualState: { exhaustion: 0.34 } },
            ],
          },
          {
            id: "theo",
            look: "theo",
            ground: 60,
            until: "L5",
            keys: [
              { at: 0, x: 855, z: 350, yaw: -129, pose: "stand", expr: "shocked", motion: "idle", speak: false },
              { at: "L2:slowly", expr: "hurt" },
              { at: "L3", pose: "armsOut", expr: "hurt", speak: true },
              { at: "L4", pose: "stand", expr: "deadpan", speak: true },
              { at: "L4:box-0.25", yaw: -129, x: 855, speak: false },
              { at: "L4:box-0.05", yaw: 90, motion: "walk", expr: "cross" },
              { at: "L4:box+0.4", x: 1210, ease: "linear" },
              { at: "L4:box+0.45", motion: "idle" },
            ],
          },
        ],
      },
      hooks: [{ type: "shake", at: "L4:box+0.42", dur: 0.45, amp: 9 }],
      musicDips: [{ at: "L2:Theo", until: "L3:years" }],
      sfx: [
        { at: "L2:slowly", src: "sfx/thud.wav", volume: 0.45 },
        { at: "L4:box+0.42", src: "sfx/impact.wav", volume: 0.65 },
      ],
      lines: [
        { speaker: "pip", text: "Funny you mention Route fourteen. Two years ago, when you bailed on helping me move, you said you got stuck on Route fourteen at six-thirty." },
        { speaker: "pip", text: "Except I just remembered the transit notice on the wall that week—Route fourteen wasn't even running at six-thirty." },
        { speaker: "narrator", text: "Theo puts his mug down very slowly." },
        { speaker: "npc_a", text: "You've been sitting on that for two years?" },
        { speaker: "npc_a", text: "If you're going to put our friendship on trial, Pip, I'm not sitting in the witness box." },
        { speaker: "narrator", text: "You don't chase him—because your brain is already replaying the exact scrape of his chair, at full volume, on a loop." },
        { speaker: "narrator", text: "And by day eleven, it isn't just Theo's voice that refuses to fade." },
      ],
    },

    /* ============================================================ CHAPTER 3: THE FAN EFFECT */
    chapter("ch3", 3, "The Fan Effect", "When forty-seven answers hit one doorway."),

    {
      id: "clutter_street",
      set: "void",
      ambience: "city",
      setProps: { day: 1, power: 0, homes: 0, benches: 1 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 11, max: 14, secondaryLabel: "LOAD: CRITICAL", tone: "warn" },
      stage3d: {
        room: "street",
        cam: [
          // Dense daytime street: backing ahead of exhausted Pip as crowd streams past
          { at: 0, x: 780, y: 310, z: 2250, yaw: 168, pitch: 2, fov: 50 },
          { at: "L0.end", x: 780, y: 310, z: 2950, yaw: 168, pitch: 2, fov: 46, ease: "linear" },
          // Tighter front-quarter shot: sensory overload tightening FOV around Pip's tired face
          { at: "L1", x: 640, y: 315, z: 3650, yaw: 158, pitch: 1, fov: 48, cut: true },
          { at: "end", x: 660, y: 315, z: 4550, yaw: 158, pitch: 1, fov: 38, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 960, z: 1200, yaw: 0, pose: "stand", expr: "tired", motion: "walk", visualState: { exhaustion: 0.54 } },
              { at: "L1:urgent", expr: "worried", visualState: { exhaustion: 0.62 } },
              { at: "end", z: 3900, ease: "linear" },
            ],
          },
          ...streetCrowd(18, 63, 18, [
            { x: -1020, spread: 70 },
            { x: -820, spread: 50 },
            { x: 1120, spread: 40 },
          ]),
        ],
      },
      sfx: [{ at: "L1:loud", src: "sfx/tick.wav", volume: 0.45 }],
      lines: [
        { speaker: "narrator", text: "Eleven days without deleting a single byte." },
        { speaker: "narrator", text: "Every grocery jingle, every license plate, every stranger's cough on the morning train sits in the front row of your skull—equally loud, equally urgent." },
      ],
    },

    {
      id: "qa_freeze",
      set: "void",
      setProps: { tod: "day", hour: 14, binder: 1, mugNote: 1 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 11, max: 14, secondaryLabel: "2:00 PM · DRY-RUN Q&A", tone: "critical" },
      stage3d: {
        room: "office",
        cam: [
          // Wide establishing: thick 42-page binder on desk between Pip and Vance
          { at: 0, x: 350, y: 410, z: 140, yaw: -16, pitch: 12, fov: 50 },
          { at: "L0.end", x: 270, y: 385, z: 270, yaw: -16, pitch: 12, fov: 46, ease: "out" },
          // Vance across desk demanding the single number
          { at: "L1", x: 220, y: 300, z: 500, yaw: -14, pitch: 5, fov: 46, cut: true },
          { at: "L1.end", x: 205, y: 298, z: 560, yaw: -14, pitch: 5, fov: 42, ease: "out" },
          // Pip freezing (angled cleanly onto bookcase wall, safe FOV 48 -> 44)
          { at: "L2", x: -350, y: 320, z: 990, yaw: 123, pitch: 4, fov: 48, cut: true },
          { at: "end", x: -325, y: 320, z: 965, yaw: 123, pitch: 4, fov: 44, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 0, z: 755, yaw: 0, pose: "stand", expr: "tired", motion: "idle", visualState: { exhaustion: 0.65 } },
              { at: "L1:margin", pose: "think", expr: "worried" },
              { at: "L2:slower", pose: "brace", expr: "panicked", visualState: { exhaustion: 0.72 } },
            ],
          },
          {
            id: "vance",
            look: "manager",
            keys: [
              { at: 0, x: 0, z: 1080, yaw: 180, pose: "sit", expr: "deadpan", motion: "idle", speak: false },
              { at: "L1", pose: "sit", expr: "deadpan", speak: true },
              { at: "L1.end", speak: false },
            ],
          },
        ],
      },
      sfx: [
        { at: "L2:slower-0.2", src: "sfx/alarm.wav", volume: 0.35 },
        { at: "L2:slower", src: "sfx/whoosh.wav", volume: 0.4 },
      ],
      lines: [
        { speaker: "narrator", text: "Friday afternoon, two o'clock: Vance calls a dry-run Q&A for the Northbridge contract." },
        { speaker: "npc_b", text: "Give me the Q-three rollout margin, Pip. Just the one number." },
        { speaker: "narrator", text: "You have eleven days of flawless memory—so why is remembering *more* suddenly making you slower?" },
      ],
    },

    {
      id: "fan_board",
      set: "void",
      setProps: { tod: "day", hour: 14, binder: 1, mugNote: 1 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 11, max: 14, secondaryLabel: "THE FAN EFFECT", tone: "critical" },
      stage3d: {
        room: "office",
        cam: [{ at: 0, x: -310, y: 325, z: 1090, yaw: 140, pitch: 4, fov: 46 }],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [{ at: 0, x: 0, z: 755, yaw: 0, pose: "brace", expr: "panicked", motion: "idle", visualState: { exhaustion: 0.72 } }],
          },
          {
            id: "vance",
            look: "manager",
            keys: [{ at: 0, x: 0, z: 1080, yaw: 180, pose: "sit", expr: "deadpan", motion: "idle" }],
          },
        ],
      },
      overlays: [
        {
          type: "diagram",
          name: "fanEffect",
          at: 0,
          until: "end",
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
        { speaker: "narrator", text: "Your conscious focus only holds about four chunks at a time—and the more facts you attach to a single word, the slower your brain gets at pulling the right one out." },
        { speaker: "narrator", text: "When Vance says Q-three, your brain doesn't pull *one* margin." },
        { speaker: "narrator", text: "It fires forty-seven Q-three figures from three emails, two old decks, and a podcast you overheard on Tuesday—all colliding at the exact same doorway." },
      ],
    },

    {
      id: "ultimatum",
      set: "void",
      setProps: { tod: "day", hour: 15, binder: 1, contract: 1 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 11, max: 14, secondaryLabel: "FINAL WARNING", tone: "critical" },
      stage3d: {
        room: "office",
        cam: [
          // Pip stuttering under pressure (angled onto bookcase wall, safe FOV 48)
          { at: 0, x: -350, y: 320, z: 990, yaw: 123, pitch: 4, fov: 48 },
          { at: "L0.end", x: -325, y: 320, z: 965, yaw: 123, pitch: 4, fov: 44, ease: "out" },
          // Vance cutting Pip off: "Stop." + ultimatum
          { at: "L1", x: 220, y: 300, z: 500, yaw: -14, pitch: 5, fov: 46, cut: true },
          { at: "L2.end", x: 205, y: 298, z: 560, yaw: -14, pitch: 5, fov: 42, ease: "out" },
          // High wide overhead pull-out: Pip isolated
          { at: "L3", x: 0, y: 940, z: -20, yaw: 0, pitch: 35, fov: 52, cut: true },
          { at: "end", x: 0, y: 1040, z: -90, yaw: 0, pitch: 37, fov: 54, ease: "inOut" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 0, z: 755, yaw: 0, pose: "brace", expr: "panicked", motion: "idle", speak: true, visualState: { exhaustion: 0.74 } },
              { at: "L0.end", pose: "stand", expr: "shocked", speak: false },
              { at: "L3:lock", pose: "sad", expr: "tired" },
            ],
          },
          {
            id: "vance",
            look: "manager",
            keys: [
              { at: 0, x: 0, z: 1080, yaw: 180, pose: "sit", expr: "cross", motion: "idle", speak: false },
              { at: "L1", pose: "sit", expr: "angry", speak: true },
              { at: "L2", pose: "sit", expr: "cross", speak: true },
              { at: "L2.end", speak: false },
            ],
          },
        ],
      },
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
        { speaker: "pip", text: "It's... fourteen—no, eleven point eight—wait, that was the—" },
        { speaker: "npc_b", text: "Stop." },
        { speaker: "npc_b", text: "You have the weekend. Monday morning, nine sharp, you brief the board live—or I hand Northbridge to someone who can finish a sentence." },
        { speaker: "narrator", text: "So you lock yourself in your apartment for forty-eight hours, convinced that total silence will finally clear your head." },
      ],
    },

    /* ============================================================ CHAPTER 4: THE SILENCE TRAP */
    chapter("ch4", 4, "The Silence Trap", "Shutting out the room makes inside louder."),

    {
      id: "flat_curtains",
      set: "void",
      ambience: "rain",
      weather: { kind: "rain", intensity: 0.45 },
      setProps: { tod: "night", clock: "11:00", cityLit: 0.35, lamp: 0.35 },
      setKeys: [
        { at: 0, curtain: 1 },
        { at: "L1:pull", curtain: 1 },
        { at: "L1:curtains+0.8", curtain: 0, ease: "inOut" },
      ],
      stakesHud: { mode: "dayCount", label: "DAY", value: 13, max: 14, secondaryLabel: "11:00 PM · SUNDAY", tone: "critical" },
      stage3d: {
        room: "bedroom",
        cam: [
          // Wide dark bedroom: Pip standing at the rainy window
          { at: 0, x: 260, y: 350, z: 320, yaw: -26, pitch: 4, fov: 50 },
          { at: "L0.end", x: 180, y: 340, z: 460, yaw: -24, pitch: 4, fov: 46, ease: "out" },
          // Over Pip's shoulder as curtains pull shut against the rain
          { at: "L1", x: -130, y: 340, z: 540, yaw: -18, pitch: 4, fov: 48, cut: true },
          { at: "end", x: -160, y: 335, z: 660, yaw: -18, pitch: 4, fov: 44, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: -420, z: 1140, yaw: 0, pose: "stand", expr: "tired", motion: "idle", visualState: { exhaustion: 0.85 } },
              { at: "L1:pull", pose: "reachForward", expr: "tired" },
              { at: "L1:silence", pose: "sad", expr: "worried" },
            ],
          },
        ],
      },
      hooks: [{ type: "insert", at: "L0:eleven-0.1", until: "L0:Ten", shot: "clock", title: "11:00", tone: "night" }],
      sfx: [{ at: "L0:eleven", src: "sfx/tick.wav", volume: 0.45 }],
      lines: [
        { speaker: "narrator", text: "Sunday night, eleven o'clock. Ten hours until the boardroom, and you haven't made it past page four." },
        { speaker: "narrator", text: "You pull the curtains, turn off your phone, and sit in dead silence so nothing new can get in." },
      ],
    },

    {
      id: "raw_replay",
      set: "void",
      ambience: "rain",
      setProps: { tod: "night", curtain: 0, clock: "11:12", lamp: 0.25 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 13, max: 14, secondaryLabel: "UNEDITED PLAYBACK", tone: "critical" },
      stage3d: {
        room: "bedroom",
        cam: [
          // Dark bedroom close-up on Pip seated on the bed edge before the HSAM / raw-replay board opens
          { at: 0, x: -240, y: 300, z: 420, yaw: 34, pitch: 6, fov: 48 },
          { at: "L0.end", x: -210, y: 295, z: 480, yaw: 34, pitch: 6, fov: 44, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            seatY: 96,
            keys: [{ at: 0, x: 120, z: 830, yaw: 180, pose: "sit", expr: "tired", motion: "idle", visualState: { exhaustion: 0.88 } }],
          },
        ],
      },
      // Word-keyed bespoke HSAM + Kitchen Radio + Clinic Wristband board
      overlays: [
        {
          type: "diagram",
          name: "rawReplay",
          at: "L1-0.25",
          until: "end",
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
        { speaker: "narrator", text: "In the real world, fewer than a hundred people have a condition called hyperthymesia—near-total autobiographical recall." },
        { speaker: "narrator", text: "They don't describe it as a superpower. They describe being trapped in involuntary playback, where a bad night from years ago hits with the exact sting of five minutes ago." },
        { speaker: "narrator", text: "And right there in the dark, your brain pulls that rainy Saturday two years ago back to the front—unedited." },
        { speaker: "narrator", text: "Not the version your pride kept—the *raw* recording." },
        { speaker: "narrator", text: "In the background, your own kitchen radio is murmuring a traffic alert you completely tuned out while packing boxes: a three-car pileup on Fifth, Route fourteen buses rerouted straight to General Hospital." },
        { speaker: "narrator", text: "And the next frame—Sunday morning, Theo handing you a spare roll of tape—a pale blue clinic wristband peeking half an inch under his cuff." },
      ],
    },

    {
      id: "realisation",
      set: "void",
      ambience: "rain",
      weather: { kind: "rain", intensity: 0.35 },
      setProps: { tod: "night", curtain: 0, clock: "11:18", lamp: 0.45 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 13, max: 14, secondaryLabel: "11:18 PM", tone: "warn" },
      stage3d: {
        room: "bedroom",
        cam: [
          // Intimate close-up on Pip seated on the bed edge, speaking softly
          { at: 0, x: -200, y: 290, z: 470, yaw: 34, pitch: 6, fov: 46 },
          { at: "L0.end", x: -185, y: 290, z: 500, yaw: 34, pitch: 6, fov: 42, ease: "out" },
          // Slow wide pull-back across the quiet bedroom
          { at: "L1", x: -340, y: 420, z: 240, yaw: 30, pitch: 14, fov: 50, cut: true },
          { at: "end", x: -390, y: 460, z: 140, yaw: 30, pitch: 16, fov: 52, ease: "inOut" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            seatY: 96,
            keys: [
              { at: 0, x: 120, z: 830, yaw: 180, pose: "sit", expr: "shocked", motion: "idle", speak: true, visualState: { exhaustion: 0.88 } },
              { at: "L0:ER", expr: "sad" },
              { at: "L0.end", speak: false, pose: "sit", expr: "hurt" },
              { at: "L2:friend", expr: "determined" },
            ],
          },
        ],
      },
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
      set: "void",
      ambience: "rain",
      weather: { kind: "rain", intensity: 0.45 },
      setProps: { day: 0.78, power: 0, homes: 0, bus: 1, busTheo: 0, busTheoSelf: 0, busPax: 0, tramStop: 1, stopSign: "14", benches: 1 },
      setKeys: [
        // Bus pulls smoothly to the kerb stop at z 2400 just as the dilemma board wipes up!
        { at: 0, busZ: -1200, busDoor: 0 },
        { at: "L2.end", busZ: 1412, busDoor: 0, ease: "linear" },
        { at: "L3.end+0.2", busZ: 2400, busDoor: 0, ease: "out" },
        { at: "L4-0.4", busDoor: 0 },
        { at: "L4+0.25", busDoor: 1, ease: "out" },
      ],
      stakesHud: {
        mode: "survivalTimer",
        label: "BOARDROOM IN",
        count: { from: 300, to: 110, ease: "linear" },
        secondaryLabel: "DAY 14 · 8:55 AM",
        tone: "critical",
      },
      stage3d: {
        room: "street",
        cam: [
          // High wide over the rainy street as Route 14 pulls up (revealed as dilemma board wipes up on L3!)
          { at: 0, x: -150, y: 620, z: 4250, yaw: 176, pitch: 10, fov: 46 },
          { at: "L3.end", x: -150, y: 580, z: 4100, yaw: 176, pitch: 10, fov: 44, ease: "out" },
          // From the kerb in front of the open bus door: Pip speaking to Theo
          { at: "L4", x: 610, y: 325, z: 2920, yaw: 172, pitch: 3, fov: 42, cut: true },
          { at: "L4.end", x: 615, y: 320, z: 2820, yaw: 172, pitch: 3, fov: 39, ease: "out" },
          // Lesson #52 safe driver shot: outside the windscreen (distance ~950, fov 34)
          { at: "L5", x: 250, y: 400, z: 3150, yaw: 182, pitch: 0, fov: 34, cut: true },
          { at: "L5.end", x: 248, y: 400, z: 3060, yaw: 182, pitch: 0, fov: 32, ease: "out" },
          // Through the open doorway from the kerb: Theo turning toward Pip smiling (fov 52, clean headroom)
          { at: "L6", x: 760, y: 380, z: 1930, yaw: -64, pitch: 0, fov: 52, cut: true },
          { at: "end", x: 745, y: 380, z: 1935, yaw: -64, pitch: 0, fov: 48, ease: "out" },
        ],
        actors: [
          {
            id: "pipRun",
            look: "pip",
            until: "L4",
            keys: [
              { at: 0, x: 960, z: 900, yaw: 0, pose: "stand", expr: "determined", motion: "idle", visualState: { exhaustion: 0.9 } },
              { at: "L3:leave", x: 960, z: 1200, yaw: -16, motion: "run" },
              { at: "L3.end+0.2", x: 680, z: 2140, ease: "linear" },
              { at: "L3.end+0.25", motion: "idle" },
            ],
          },
          {
            id: "pipDoor",
            look: "pip",
            from: "L4",
            keys: [
              { at: 0, x: 660, z: 2160, yaw: -90, pose: "stand", expr: "worried", motion: "idle", speak: false, visualState: { exhaustion: 0.9 } },
              { at: "L4", pose: "armsOut", expr: "sad", speak: true },
              { at: "L4.end", pose: "stand", expr: "worried", speak: false },
              { at: "L6:Coffee's", expr: "happy" },
            ],
          },
          {
            id: "theoBus",
            look: "theo",
            seatY: 156,
            ground: 70,
            keys: [
              { at: 0, x: 210, z: -200, yaw: 0, pose: "sitDrive", expr: "neutral", motion: "idle", ride: "busZ", speak: false },
              { at: "L4:Hospital", expr: "shocked" },
              { at: "L5-0.25", yaw: 0 },
              { at: "L5", yaw: 42, pose: "sit", expr: "shocked", speak: true },
              { at: "L6", yaw: 72, pose: "sitPoint", expr: "happy", speak: true },
              { at: "L6.end", speak: false },
            ],
          },
        ],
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
        { speaker: "narrator", text: "Through the glass lobby doors, Route fourteen pulls up to the red light—Theo behind the wheel." },
        { speaker: "narrator", text: "Five minutes to cram forty-two pages and save your apartment—or step outside and fix the friend you wronged?" },
        { speaker: "narrator", text: "You leave the binder on the bench." },
        { speaker: "pip", text: "Route fourteen was rerouted to General Hospital that night. I saw the wristband. I misread the whole thing, Theo—I'm sorry." },
        { speaker: "npc_a", text: "You remembered the wristband?" },
        { speaker: "npc_a", text: "Get back inside before Vance fires you. Coffee's on you tonight." },
      ],
    },

    {
      id: "boardroom",
      set: "void",
      setProps: { tod: "day", hour: 9, mugNote: 1, laptopOff: 0 },
      setKeys: [
        { at: 0, card: 0 },
        { at: "L0:card-0.1", card: 0 },
        { at: "L0:card+0.2", card: 1 },
      ],
      stakesHud: { mode: "survivalTimer", label: "BOARDROOM", count: { from: 60, to: 0, ease: "linear" }, secondaryLabel: "DAY 14 / 14 · 8:59 AM", tone: "warn" },
      stage3d: {
        room: "office",
        cam: [
          // Desk POV: single white index card set down beside Vance's mug with the yellow sticky note
          { at: 0, x: -130, y: 315, z: 520, yaw: 6, pitch: 22, fov: 44 },
          { at: "L0.end", x: -120, y: 300, z: 580, yaw: 6, pitch: 22, fov: 40, ease: "out" },
          // Vance asking "Where is your deck?"
          { at: "L1", x: 220, y: 300, z: 500, yaw: -14, pitch: 5, fov: 46, cut: true },
          { at: "L1.end", x: 210, y: 300, z: 540, yaw: -14, pitch: 5, fov: 42, ease: "out" },
          // Side two-shot during Cognitive Offloading explanation (keeps right/top safe zone clean for FactCard)
          { at: "L2", x: -690, y: 325, z: 880, yaw: 90, pitch: 5, fov: 48, cut: true },
          { at: "L3.end", x: -640, y: 325, z: 880, yaw: 90, pitch: 5, fov: 44, ease: "out" },
          // Pip delivering the crisp 3-risk briefing (angled onto bookcase wall, safe FOV 48)
          { at: "L4", x: -350, y: 320, z: 990, yaw: 123, pitch: 4, fov: 48, cut: true },
          { at: "L4.end", x: -325, y: 320, z: 965, yaw: 123, pitch: 4, fov: 44, ease: "out" },
          // Vance approving, smiling across the desk (distance ~600, fov 44)
          { at: "L5", x: 220, y: 300, z: 500, yaw: -14, pitch: 5, fov: 46, cut: true },
          { at: "end", x: 205, y: 298, z: 560, yaw: -14, pitch: 5, fov: 42, ease: "out" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: 0, z: 755, yaw: 0, pose: "reachForward", expr: "determined", motion: "idle", speak: false, visualState: { exhaustion: 0.72 } },
              { at: "L0:card+0.3", pose: "stand", expr: "calm" },
              { at: "L4", pose: "point", expr: "determined", speak: true, visualState: { exhaustion: 0.45 } },
              { at: "L4.end", pose: "stand", expr: "calm", speak: false },
              { at: "L5:yours", expr: "happy" },
            ],
          },
          {
            id: "vance",
            look: "manager",
            keys: [
              { at: 0, x: 0, z: 1080, yaw: 180, pose: "sit", expr: "deadpan", motion: "idle", speak: false },
              { at: "L1", pose: "sit", expr: "sideEye", speak: true },
              { at: "L1.end", speak: false },
              { at: "L4:locally", expr: "calm" },
              { at: "L5", pose: "sit", expr: "smirk", speak: true },
              { at: "L5.end", speak: false },
            ],
          },
        ],
      },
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
        { speaker: "narrator", text: "You walk into the boardroom soaked, sixty seconds to spare—with zero slides and a single handwritten index card." },
        { speaker: "npc_b", text: "Where is your deck?" },
        { speaker: "narrator", text: "Putting the one thing that matters on paper lets your overcrowded head finally stop fighting itself." },
        { speaker: "narrator", text: "You don't recite forty-two pages. You answer the single line from the sticky note on Vance's mug." },
        { speaker: "pip", text: "Three risks can delay Northbridge—customs, warehouse capacity, and Friday handoffs. We cut all three by staging stock locally." },
        { speaker: "npc_b", text: "That's the cleanest briefing I've heard all year. The account is yours." },
      ],
    },

    /* ============================================================ RESOLUTION: DAY 15 MORNING AFTER */
    {
      id: "morning_after",
      set: "void",
      ambience: "park",
      setProps: { tod: "day", curtain: 1, clock: "7:30", lamp: 0 },
      stakesHud: { mode: "dayCount", label: "DAY", value: 15, secondaryLabel: "RESET · QUIET HEAD", tone: "calm" },
      stage3d: {
        room: "bedroom",
        cam: [
          // Sunlit morning bedroom: wide establishing as the mint ripple fades out
          { at: 0, x: -340, y: 380, z: 260, yaw: 28, pitch: 8, fov: 50 },
          { at: "L0.end", x: -240, y: 360, z: 420, yaw: 26, pitch: 8, fov: 46, ease: "out" },
          // Medium shot: Pip by the sunlit window holding the blue coffee receipt (PAYOFF #2!)
          { at: "L1", x: 180, y: 335, z: 620, yaw: -40, pitch: 3, fov: 46, cut: true },
          { at: "L2.end", x: 130, y: 335, z: 700, yaw: -40, pitch: 3, fov: 42, ease: "out" },
          // Warm close-up on Pip's peaceful smiling face
          { at: "L3", x: -160, y: 330, z: 820, yaw: -28, pitch: 2, fov: 44, cut: true },
          { at: "L4.end", x: -185, y: 330, z: 870, yaw: -28, pitch: 2, fov: 40, ease: "out" },
          // Serene pull-out across the bright room
          { at: "L5", x: 260, y: 400, z: 340, yaw: -26, pitch: 10, fov: 50, cut: true },
          { at: "end", x: 320, y: 460, z: 220, yaw: -26, pitch: 12, fov: 54, ease: "inOut" },
        ],
        actors: [
          {
            id: "pip",
            look: "pip",
            keys: [
              { at: 0, x: -360, z: 1120, yaw: 155, pose: "stand", expr: "calm", motion: "idle", visualState: { exhaustion: 0 } },
              { at: "L1:receipt", pose: "think", expr: "neutral" },
              { at: "L2:nothing", expr: "relief" },
              { at: "L3:quiet", pose: "relaxed", expr: "happy" },
              { at: "L5:keeping", pose: "wave", expr: "happy" },
            ],
          },
        ],
      },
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
        { speaker: "narrator", text: "You try to recite the fourteen-digit code—and nothing comes." },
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
        { speaker: "narrator", text: "Real science: psychologists found that healthy brains drop roughly seventy percent of raw details within twenty-four hours—and fewer than a hundred people on Earth have verified hyperthymesia, most of whom call involuntary playback exhausting." },
        { speaker: "narrator", text: "The fourteen-day switch is our what-if—so here's the question for the comments." },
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
      overlays: [{ type: "endCard", at: 0.1, until: "end", nextRule: "What if everyone could hear your thoughts for one hour?" }],
      lines: [{ speaker: "narrator", text: "Vote below—and next time, what if everyone could hear your thoughts for one *hour*?" }],
    },
  ],
};
