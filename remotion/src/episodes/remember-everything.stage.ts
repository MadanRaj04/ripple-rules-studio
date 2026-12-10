import type { Actor3Spec, SceneSpec } from "../engine/types";

/**
 * EP04 STAGING (overhaul 2026-12-10): where and how every 3D scene is shot. The story (lines, overlays, sound)
 * lives in remember-everything.ts; each scene spreads its entry from here (`...STAGE.<id>`).
 *
 * Five new sets, none from EP03: boardroom (glass 25th floor + corridor), diner (café by day, diner by night),
 * train (subway car), apartment (Pip's flat; the moving-day flashback), lobby (glass lobby onto the Route 14 stop).
 */
/** a camera key at `from` looking at `to` (yaw/pitch worked out), plus any other key fields */
type V = [number, number, number];
// a face (a target at head height, y >= 230) is never shot from nearer than this: closer, a head fills the frame
const FACE_MIN = 450;
// a face's size on screen: a medium shot keeps a head ~290 px tall (of 1080), a close-up (cu) ~380 px
const HEAD = 120;
const aim = (at: Cam["at"], from0: V, to: V, rest0: Partial<Cam> & { cu?: boolean } = {}): Cam => {
  const { cu, ...restIn } = rest0;
  let rest: Partial<Cam> = restIn;
  let from = from0;
  const d0 = Math.hypot(to[0] - from0[0], to[1] - from0[1], to[2] - from0[2]);
  if (to[1] >= 230 && d0 < FACE_MIN) {
    const k = FACE_MIN / d0;
    from = [to[0] - (to[0] - from0[0]) * k, to[1] - (to[1] - from0[1]) * k, to[2] - (to[2] - from0[2]) * k];
  }
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dz = to[2] - from[2];
  const dist = Math.hypot(dx, dy, dz);
  // depth of field focuses on the target itself
  if (rest.focus !== undefined) rest = { ...rest, focus: Math.round(dist) };
  // a face never fills the frame: widen the lens until the head fits (f = 960 / tan(fov / 2))
  if (to[1] >= 230) {
    const fMax = ((cu ? 380 : 290) * dist) / HEAD;
    const fovMin = (2 * Math.atan(960 / fMax) * 180) / Math.PI;
    if ((rest.fov ?? 44) < fovMin) rest = { ...rest, fov: Math.round(Math.min(58, fovMin) * 10) / 10 };
  }
  const yaw = Math.round((Math.atan2(dx, dz) * 180) / Math.PI * 10) / 10;
  const pitch = Math.round((Math.atan2(-dy, Math.hypot(dx, dz)) * 180) / Math.PI * 10) / 10;
  return { at, x: from[0], y: from[1], z: from[2], yaw, pitch, fov: 44, ...rest };
};
type Cam = NonNullable<SceneSpec["stage3d"]>["cam"][number];

type Stage = Pick<SceneSpec, "setProps" | "setKeys" | "stage3d" | "grade" | "fx" | "ambience" | "light" | "dof">;

const seated = (id: string, look: Actor3Spec["look"], x: number, z: number, yaw: number, seed: number, expr: Actor3Spec["keys"][number]["expr"] = "neutral"): Actor3Spec => ({
  id,
  look,
  seed,
  seatY: 86,
  keys: [{ at: 0, x, z, yaw, pose: "sit", expr, motion: "idle", speak: false }],
});

/* ------------------------------------------------------------------ boardroom marks */
const PIP_AT = { x: 640, z: 840 };
const VANCE = (keys: Actor3Spec["keys"]): Actor3Spec => ({ id: "vance", look: "manager", seatY: 86, keys: [{ at: 0, x: -540, z: 840, yaw: 90, pose: "sit", expr: "deadpan", motion: "idle", speak: false }, ...keys] });
const BOARD = [seated("b1", "office", -220, 1080, 180, 41), seated("b2", "scientist", 160, 1080, 180, 42)];

/* ------------------------------------------------------------------ diner marks (window table) */
// you face the window (the street sees your face through the rain); Theo has the window at his back
const PIP_SEAT = { x: -390, z: 820, yaw: -90 };
const THEO_SEAT = { x: -710, z: 820, yaw: 90 };
const PIP_HEAD_SEATED: V = [-400, 250, 820];
const THEO_HEAD_SEATED: V = [-700, 262, 820];
// close-ups: on you from the window side; on Theo from the room side (each over the other one's shoulder)
const ON_PIP: V = [-770, 320, 610];
const ON_THEO: V = [-300, 315, 620];
const pipSeated = (keys: Actor3Spec["keys"] = []): Actor3Spec => ({ id: "pip", look: "pip", seatY: 86, keys: [{ at: 0, ...PIP_SEAT, pose: "sit", expr: "happy", motion: "idle" }, ...keys] });

/* ------------------------------------------------------------------ train passengers */
const TRAIN_LOOKS = ["office", "jogger", "dad", "crowd", "neighbor", "grandpa", "scientist", "kid"] as const;
const riders = (seed: number): Actor3Spec[] => {
  const out: Actor3Spec[] = [];
  const seats: [number, number][] = [[-1, 900], [-1, 1180], [-1, 1700], [-1, 2400], [-1, 2900], [1, 1000], [1, 1500], [1, 1820], [1, 2550], [1, 3100]];
  seats.forEach(([s, z], i) => out.push({ ...seated(`r${seed}_${i}`, TRAIN_LOOKS[(i + seed) % TRAIN_LOOKS.length], s * 200, z, s > 0 ? -90 : 90, seed + i, i % 3 ? "tired" : "neutral"), seatY: 92 }));
  // standing riders in the aisle further down the car
  ([[1, 2100], [-1, 2100], [1, 2800]] as [number, number][]).forEach(([x, z], i) =>
    out.push({ id: `st${seed}_${i}`, look: TRAIN_LOOKS[(i + seed + 3) % TRAIN_LOOKS.length], seed: seed + 20 + i, hold: { at: [x > 0 ? 130 : -130, 250, z] }, keys: [{ at: 0, x: x > 0 ? 75 : -75, z: z - 40, yaw: x > 0 ? -150 : 150, pose: "stand", expr: "tired", motion: "idle" }] }),
  );
  return out;
};

export const STAGE: Record<string, Stage> = {
  /* ================================================================ COLD OPEN: the pitch (boardroom, 8:00) */
  pitch: {
    setProps: { tod: "morning", screen: "slide", binder: 1, mugNote: 1 },
    setKeys: [
      { at: 0, laptopOff: 0 },
      { at: "L2:flat-0.02", laptopOff: 1 },
    ],
    grade: "warm",
    stage3d: {
      room: "boardroom",
      cam: [
        // through the corridor glass: the room at eight o'clock, creeping along the partition
        { at: 0, x: -1180, y: 340, z: 120, yaw: 52, pitch: 6, fov: 50 },
        { at: "L0.end", x: -1120, y: 336, z: 330, yaw: 58, pitch: 6, fov: 48, ease: "out" },
        // hands shaking: medium close on you at the screen
        aim("L1", [180, 330, 700], [640, 320, 840], { fov: 42, cut: true, focus: 480, blur: 4 }),
        aim("L1.end", [230, 330, 730], [640, 320, 840], { fov: 38, ease: "out", focus: 430, blur: 4 }),
        // the laptop: an insert, low
        aim("L2", [560, 250, 760], [370, 170, 840], { fov: 36, cut: true }),
        aim("L2.end", [530, 240, 780], [370, 170, 840], { fov: 30, ease: "out" }),
        // Vance, from your side of the table
        aim("L3", [-40, 300, 700], [-540, 260, 850], { fov: 40, cut: true, focus: 520, blur: 5 }),
        aim("L3.end", [-80, 296, 715], [-540, 260, 850], { fov: 36, ease: "out", focus: 480, blur: 5 }),
        // the freeze: a slow push on your face, the frame tipping
        aim("L4", [260, 335, 820], [640, 325, 840], { fov: 38, cut: true, focus: 380, blur: 6 }),
        aim("end", [360, 335, 830], [640, 325, 840], { fov: 30, roll: 4, ease: "in", focus: 280, blur: 7 }),
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          keys: [
            { at: 0, ...PIP_AT, yaw: -90, pose: "stand", expr: "worried", motion: "idle" },
            { at: "L2:flat", pose: "shock", expr: "panicked" },
            { at: "L4:freeze", pose: "stand", expr: "shocked" },
          ],
        },
        VANCE([{ at: "L3", speak: true }, { at: "L3.end", speak: false }]),
        ...BOARD,
      ],
    },
  },

  /* ================================================================ page 38 from memory */
  page38: {
    setProps: { tod: "morning", screen: "dead", binder: 1, mugNote: 1, laptopOff: 1 },
    grade: "warm",
    stage3d: {
      room: "boardroom",
      handheld: 0.6,
      cam: [
        // eyes: the closest we get; the page is behind them
        aim(0, [400, 330, 835], [640, 328, 840], { fov: 30, focus: 240, blur: 8 }),
        aim("L0.end", [430, 330, 836], [640, 328, 840], { fov: 26, ease: "out", focus: 210, blur: 8 }),
        // over Vance's shoulder onto you, reciting
        aim("L2", [150, 335, 560], [640, 325, 840], { fov: 44, cut: true, focus: 1, blur: 4 }),
        aim("L2.end", [190, 335, 590], [640, 325, 840], { fov: 40, ease: "inOut", focus: 1, blur: 4 }),
        // eight o'clock sharp: the room from high in the corner, drifting up
        aim("L3", [780, 470, 250], [-100, 150, 880], { fov: 50, cut: true }),
        aim("end", [740, 540, 300], [-100, 150, 880], { fov: 52, ease: "out" }),
      ],
      pops: [
        {
          at: "L2:Fourteen-0.3",
          until: "L3",
          layout: "list",
          header: "PAGE 38 · RECALLED",
          side: "left",
          items: [
            { at: "L2:Fourteen", text: "14.6% MARGIN", sub: "TABLE 2" },
            { at: "L2:October", text: "CAP · OCTOBER" },
            { at: "L2:typo", text: "FOOTNOTE 4 · TYPO", sub: "SHIPPING CODE 7Z1", tone: "amber" },
          ],
        },
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          keys: [
            { at: 0, ...PIP_AT, yaw: -90, pose: "stand", expr: "shocked", motion: "idle" },
            { at: "L1:eyelids", expr: "awe" },
            { at: "L2", pose: "point", expr: "determined" },
            { at: "L3", pose: "stand", expr: "smug" },
          ],
        },
        VANCE([{ at: "L2:typo", expr: "awe" }]),
        seated("b1", "office", -220, 1080, 180, 41),
        { ...seated("b2", "scientist", 160, 1080, 180, 42), keys: [{ at: 0, x: 160, z: 1080, yaw: 180, pose: "sit", expr: "neutral", motion: "idle", speak: false }, { at: "L2:typo", expr: "awe" }] },
      ],
    },
  },

  /* ================================================================ promoted (boardroom, noon) */
  promo: {
    setProps: { tod: "noon", screen: "slide", binder: 1, mugNote: 1 },
    stage3d: {
      room: "boardroom",
      cam: [
        // the handshake in profile, the skyline behind
        aim(0, [560, 330, 330], [560, 300, 830], { fov: 44 }),
        aim("L0.end", [560, 325, 400], [560, 300, 830], { fov: 40, ease: "out" }),
        // Vance, over your shoulder
        aim("L1", [790, 335, 520], [470, 320, 800], { fov: 40, cut: true, focus: 1, blur: 5 }),
        aim("L1.end", [780, 333, 540], [470, 320, 800], { fov: 36, ease: "out", focus: 1, blur: 5 }),
        // the sticky note on the mug: the photograph your brain takes
        aim("L2", [-180, 260, 780], [-370, 168, 800], { fov: 34, cut: true, focus: 200, blur: 6 }),
        aim("end", [-230, 230, 790], [-370, 168, 800], { fov: 24, ease: "in", focus: 150, blur: 7 }),
      ],
      tags: [{ at: "L2:photograph-0.2", x: -354, y: 165, z: 800, text: "STICKY NOTE · MUG", sub: "\"ROLLOUT RISK. KEEP IT SIMPLE.\"", tone: "amber" }],
      actors: [
        { id: "pip", look: "pip", keys: [{ at: 0, ...PIP_AT, yaw: -90, pose: "stand", expr: "happy", motion: "idle" }, { at: "L1.end", expr: "awe" }] },
        {
          id: "vance",
          look: "manager",
          keys: [
            { at: 0, x: 470, z: 800, yaw: 90, pose: "point", expr: "calm", motion: "idle", speak: false },
            { at: "L1", pose: "stand", speak: true },
            { at: "L1.end", speak: false },
          ],
        },
      ],
    },
  },

  /* ================================================================ the receipt (diner by day: the coffee counter) */
  lunch_walk: {
    setProps: { tod: "day", receipt: 1 },
    ambience: "city",
    stage3d: {
      room: "diner",
      cam: [
        // from behind the counter, past the barista, onto you
        aim(0, [-160, 360, 1270], [420, 300, 990], { fov: 46, focus: 1, blur: 4 }),
        aim("L0.end", [-120, 355, 1265], [420, 300, 990], { fov: 42, ease: "out", focus: 1, blur: 4 }),
        // the receipt on the counter: fourteen digits filed
        aim("L1", [600, 330, 960], [460, 212, 1090], { fov: 34, cut: true, focus: 1, blur: 7 }),
        aim("end", [590, 320, 975], [460, 212, 1090], { fov: 28, ease: "in", focus: 1, blur: 8 }),
      ],
      tags: [{ at: "L1:Fourteen", x: 450, y: 212, z: 1090, text: "RECEIPT #4902-8814-7731", sub: "FILED 12:41:06", tone: "mint" }],
      actors: [
        { id: "pip", look: "pip", keys: [{ at: 0, x: 400, z: 960, yaw: 0, pose: "stand", expr: "happy", motion: "idle" }, { at: "L1", expr: "awe" }] },
        { id: "barista", look: "neighbor", seed: 7, until: "L1", keys: [{ at: 0, x: 470, z: 1215, yaw: 180, pose: "reachForward", expr: "happy", motion: "idle" }] },
        seated("c1", "jogger", 190, 460, 90, 12, "happy"),
        seated("c2", "office", 510, 460, -90, 13),
      ],
    },
  },

  /* ================================================================ the catch (the corridor, 3 PM) */
  hallway_catch: {
    setProps: { tod: "noon", screen: "off", mugNote: 1 },
    stage3d: {
      room: "boardroom",
      cam: [
        // walking down the corridor toward us, pleased with yourself
        aim(0, [-1130, 330, 230], [-1110, 300, 1150], { fov: 44 }),
        aim("L0:until", [-1130, 330, 330], [-1110, 300, 850], { fov: 44, ease: "inOut" }),
        // Vance, over your shoulder
        aim("L1", [-962, 372, 447], [-1170, 330, 960], { fov: 36, cut: true, focus: 420, blur: 5 }),
        aim("L1.end", [-968, 370, 470], [-1170, 330, 960], { fov: 33, ease: "out", focus: 410, blur: 5 }),
        // you, over Vance's shoulder: the receipt arrives
        aim("L2", [-1328, 372, 1253], [-1120, 322, 740], { fov: 36, cut: true, focus: 340, blur: 5 }),
        aim("L2.end", [-1322, 370, 1235], [-1120, 322, 740], { fov: 32, ease: "out", focus: 330, blur: 5 }),
        // nobody laughs: from inside the boardroom, through the glass
        aim("L3", [-520, 330, 470], [-1150, 300, 850], { fov: 40, cut: true }),
        aim("L4.end", [-560, 330, 520], [-1150, 300, 880], { fov: 38, ease: "inOut" }),
        // the receipts line: alone in the corridor, pushing in
        aim("L5", [-1110, 330, 260], [-1120, 318, 740], { fov: 40, cut: true, focus: 340, blur: 6 }),
        aim("end", [-1110, 328, 300], [-1120, 318, 740], { fov: 34, ease: "in", focus: 240, blur: 7 }),
      ],
      pops: [{ at: "L2:April", until: "L3", layout: "list", side: "right", header: "RECALLED", tone: "amber", items: [{ text: "EMAIL · APR 12 · 2:14 PM", sub: "PARAGRAPH 3 · \"WE WON'T ABSORB IT\"" }] },
        { at: "L5:receipts-0.4", dur: 1.6, tone: "amber", items: [{ text: "MEMO · MAR 3" }, { text: "CALL · 9:12 AM" }, { text: "\"I NEVER SAID THAT\"" }, { text: "EMAIL · APR 12" }, { text: "LUNCH ORDER · TUE" }, { text: "SLACK · 4:51 PM" }, { text: "\"BY FRIDAY\"" }, { text: "RECEIPT · $4.20" }, { text: "MINUTES · FEB 9" }, { text: "\"WE AGREED ON 12%\"" }, { text: "TEXT · 11:58 PM" }, { text: "VOICEMAIL · 0:41" }] },
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          keys: [
            { at: 0, x: -1100, z: 1250, yaw: 180, pose: "stand", expr: "happy", motion: "walk" },
            { at: "L0:until", x: -1120, z: 740, yaw: 180, ease: "linear" },
            { at: "L0:until+0.05", motion: "idle", yaw: -13 },
            { at: "L2", pose: "point", expr: "smug" },
            { at: "L3", pose: "stand", expr: "worried" },
            { at: "L5-0.3", yaw: -13 },
            { at: "L5", yaw: 180, expr: "sad" },
          ],
        },
        {
          id: "vance",
          look: "manager",
          from: "L0:steps-0.3",
          until: "L5",
          keys: [
            { at: 0, x: -1320, z: 1060, yaw: 120, pose: "stand", expr: "calm", motion: "walk" },
            { at: "L0:steps+0.8", x: -1170, z: 960, ease: "out" },
            { at: "L0:steps+0.85", yaw: 167, motion: "idle" },
            { at: "L1", speak: true },
            { at: "L1.end", speak: false },
            { at: "L2:opposite", expr: "cross" },
            { at: "L4:walks-0.3", yaw: 167 },
            { at: "L4:walks", yaw: 0, motion: "walk" },
            { at: "L4.end+1.5", x: -1190, z: 1370, ease: "linear" },
          ],
        },
      ],
    },
  },

  /* ================================================================ dinner with Theo (diner by night, rain) */
  theo_porch: {
    setProps: { tod: "night", mugs: 1 },
    ambience: "rain",
    grade: "warm",
    stage3d: {
      room: "diner",
      cam: [
        // from the street, through the rain on the glass, pushing in
        aim(0, [320, 390, 180], [-560, 230, 830], { fov: 46 }),
        aim("L0.end", [160, 370, 300], [-560, 230, 830], { fov: 42, ease: "inOut", focus: 1, blur: 3 }),
        // Theo, from your side of the table
        aim("L1", ON_THEO, THEO_HEAD_SEATED, { fov: 38, cut: true, focus: 1, blur: 6 }),
        aim("end", ON_THEO, THEO_HEAD_SEATED, { fov: 34, ease: "out", focus: 1, blur: 6 }),
      ],
      pops: [{ at: "L1:eight-fifty-five", layout: "list", side: "right", header: "FILED", items: [{ text: "ROUTE 14 · 8:55 AM", sub: "PASSES YOUR LOBBY" }] }],
      actors: [
        pipSeated(),
        { id: "theo", look: "theo", seatY: 86, keys: [{ at: 0, ...THEO_SEAT, pose: "sit", expr: "happy", motion: "idle", speak: false }, { at: "L1", speak: true }, { at: "L1.end", speak: false }] },
        { id: "barista", look: "neighbor", seed: 7, keys: [{ at: 0, x: 300, z: 1215, yaw: 180, pose: "stand", expr: "neutral", motion: "idle" }] },
      ],
    },
  },

  forgetting_curve: {
    setProps: { tod: "night", mugs: 1 },
    ambience: "rain",
    grade: "warm",
    stage3d: {
      room: "diner",
      cam: [
        // the two of you in profile across the table
        aim(0, [-550, 310, 360], [-550, 230, 820], { fov: 42 }),
        aim("L0.end", [-550, 305, 400], [-550, 230, 820], { fov: 40, ease: "out" }),
        // the word lands: push in on your face from Theo's side
        aim("L1", ON_PIP, PIP_HEAD_SEATED, { fov: 36, cut: true, focus: 1, blur: 7 }),
        aim("L1.end", ON_PIP, PIP_HEAD_SEATED, { fov: 30, ease: "in", focus: 1, blur: 8, roll: -3 }),
        // the science: a slow drift outside the glass while the board explains
        aim("L2", [120, 380, 1040], [-560, 230, 820], { fov: 44, cut: true, focus: 1, blur: 3 }),
        aim("end", [20, 370, 1080], [-560, 230, 820], { fov: 40, ease: "inOut", focus: 1, blur: 3 }),
      ],
      pops: [{ at: "L1:Saturday", until: "L2", layout: "list", side: "left", header: "PULLED UP", tone: "amber", items: [{ text: "RAINY SATURDAY", sub: "2 YEARS AGO · MOVING DAY" }] }],
      actors: [
        pipSeated([{ at: "L1:Route", expr: "sideEye" }]),
        { id: "theo", look: "theo", seatY: 86, keys: [{ at: 0, ...THEO_SEAT, pose: "sit", expr: "happy", motion: "idle", speak: false }] },
        { id: "barista", look: "neighbor", seed: 7, keys: [{ at: 0, x: 300, z: 1215, yaw: 180, pose: "stand", expr: "neutral", motion: "idle" }] },
      ],
    },
  },

  door_slam: {
    setProps: { tod: "night", mugs: 1 },
    setKeys: [
      { at: 0, door: 0 },
      { at: "L5:replaying-0.6", door: 0 },
      { at: "L5:replaying-0.2", door: 1, ease: "out" },
      { at: "L5:volume-0.1", door: 1 },
      { at: "L5:volume", door: 0, ease: "in" },
    ],
    ambience: "rain",
    stage3d: {
      room: "diner",
      cam: [
        // you, from Theo's side: the accusation
        aim(0, ON_PIP, PIP_HEAD_SEATED, { fov: 38, focus: 1, blur: 6 }),
        aim("L1.end", ON_PIP, PIP_HEAD_SEATED, { fov: 32, ease: "inOut", focus: 1, blur: 7 }),
        // the mug goes down, very slowly
        aim("L2", [-560, 235, 600], [-590, 175, 830], { fov: 40, cut: true, focus: 1, blur: 6 }),
        // Theo, hurt
        aim("L3", ON_THEO, THEO_HEAD_SEATED, { fov: 36, cut: true, focus: 1, blur: 6 }),
        aim("L4:trial", ON_THEO, [-690, 320, 720], { fov: 40, ease: "inOut", focus: 1, blur: 5 }),
        // he walks out behind you; you stay in the frame
        aim("L5", [-150, 320, 1000], [-400, 250, 820], { fov: 50, cut: true, focus: 1, blur: 4 }),
        aim("L5.end", [-170, 315, 990], [-400, 250, 820], { fov: 46, ease: "inOut", focus: 1, blur: 4 }),
        // alone at the window, from the street, in the rain
        aim("L6", [-560, 340, 250], PIP_HEAD_SEATED, { fov: 40, cut: true, focus: 1, blur: 3 }),
        aim("end", [-560, 345, 340], PIP_HEAD_SEATED, { fov: 36, ease: "out", focus: 1, blur: 3 }),
      ],
      pops: [
        {
          at: "L0:six-thirty",
          until: "L2",
          layout: "list",
          side: "right",
          header: "EVIDENCE",
          items: [
            { at: "L0:six-thirty", text: "\"STUCK ON ROUTE 14\"", sub: "THEO · 6:30 PM · 2 YEARS AGO", tone: "amber" },
            { at: "L1:notice", text: "TRANSIT NOTICE", sub: "RT 14 SUSPENDED 6–7 PM", tone: "alarm" },
          ],
        },
      ],
      tags: [
        { at: "L5:scrape-0.2", until: "L6", x: -710, y: 110, z: 820, text: "CHAIR SCRAPE · 7:45:12 PM", sub: "REPLAYING  ×1 ×2 ×3 ×4", tone: "alarm" },
      ],
      actors: [
        pipSeated([{ at: 0, expr: "smug" }, { at: "L1", pose: "sitPoint", expr: "determined" }, { at: "L2", pose: "sit", expr: "worried" }, { at: "L4", expr: "sad" }, { at: "L6", expr: "hurt" }]),
        {
          id: "theo",
          look: "theo",
          seatY: 86,
          until: "L6",
          keys: [
            { at: 0, ...THEO_SEAT, pose: "sit", expr: "neutral", motion: "idle", speak: false },
            { at: "L0:six-thirty", expr: "worried" },
            { at: "L3", expr: "hurt", speak: true },
            { at: "L4-0.3", z: 820 },
            { at: "L4", z: 700, pose: "stand", expr: "hurt" },
            { at: "L4.end", speak: false, yaw: 90 },
            { at: "L4.end+0.2", yaw: 182, motion: "walk" },
            { at: "L5:replaying-0.3", yaw: 182 },
            { at: "L5:replaying-0.25", x: -700, z: 150, ease: "linear" },
            { at: "L5:replaying-0.2", yaw: -100 },
            { at: "L5:volume-0.3", x: -1000, z: 100, ease: "linear" },
          ],
        },
      ],
    },
  },

  /* ================================================================ day eleven: the train */
  clutter_street: {
    setProps: { speed: 1 },
    ambience: "city",
    grade: "cool",
    stage3d: {
      room: "train",
      handheld: 1.6,
      cam: [
        // down the car, onto you holding the pole
        aim(0, [20, 330, 300], [-60, 310, 1350], { fov: 46, focus: 1, blur: 3 }),
        aim("L0.end", [20, 330, 560], [-60, 310, 1350], { fov: 44, ease: "inOut", focus: 1, blur: 3 }),
        // everything gets filed: wider, high in the aisle, the tags pile up
        aim("L1", [0, 410, 420], [-30, 240, 1900], { fov: 56, cut: true }),
        aim("L1:urgent", [0, 400, 560], [-30, 250, 1800], { fov: 52, ease: "inOut", roll: -4 }),
        aim("end", [20, 340, 860], [-60, 318, 1350], { fov: 42, ease: "in", roll: -6, focus: 1, blur: 6 }),
      ],
      pops: [
        { at: "L1:jingle-0.2", until: "end", dur: 4.2, items: [{ text: "♪ \"FRESH DEALS DAILY\"" }, { text: "PLATE KX-4471" }, { text: "COUGH · 7:42:13" }, { text: "AD · \"SMILE MORE\"" }, { text: "STOP 6 OF 14" }, { text: "SEAT 14B · SCRATCH" }, { text: "LACE · UNTIED" }, { text: "PHONE · 31%" }, { text: "♪ HUMMING · 3 BARS" }, { text: "PLATE LM-0902" }, { text: "SNEEZE · 7:42:40" }, { text: "COAT · 4 BUTTONS" }, { text: "GUM · SEAT 9" }, { text: "AD · DENTIST 555-0147" }, { text: "WATCH · 7:42:51" }, { text: "BAG · RED ZIP" }, { text: "\"MIND THE GAP\"" }, { text: "EARBUD · LEFT ONLY" }, { text: "TICKET · #20391" }, { text: "SCUFF · DOOR 2" }, { text: "YAWN · 7:43:02" }, { text: "PEN · CHEWED CAP" }] },
      ],
      actors: [
        { id: "pip", look: "pip", hold: { at: [-130, 255, 1400], until: "L1:urgent" }, keys: [{ at: 0, x: -70, z: 1350, yaw: 175, pose: "stand", expr: "tired", motion: "idle", visualState: { exhaustion: 0.5 } }, { at: "L1:urgent", pose: "holdHead", expr: "panicked" }] },
        ...riders(50),
      ],
    },
  },

  /* ================================================================ the dry run (boardroom, grey, rain on the glass) */
  qa_freeze: {
    setProps: { tod: "overcast", screen: "slide", binder: 1, mugNote: 1 },
    grade: "cool",
    stage3d: {
      room: "boardroom",
      cam: [
        aim(0, [-1200, 340, 150], [100, 200, 900], { fov: 48 }),
        aim("L0.end", [-1150, 338, 330], [100, 200, 900], { fov: 46, ease: "out" }),
        aim("L1", [-60, 300, 720], [-540, 260, 850], { fov: 38, cut: true, focus: 500, blur: 5 }),
        aim("L1.end", [-100, 298, 735], [-540, 260, 850], { fov: 34, ease: "out", focus: 460, blur: 5 }),
        aim("L2", [280, 335, 815], [640, 325, 840], { fov: 38, cut: true, focus: 360, blur: 6 }),
        aim("end", [370, 333, 825], [640, 325, 840], { fov: 30, ease: "in", roll: -4, focus: 270, blur: 7 }),
      ],
      pops: [
        { at: "L2:more", until: "end", dur: 2.2, items: [{ text: "Q3 · 10.1% · EMAIL · RAJ" }, { text: "Q3 · 13.8% · MEMO" }, { text: "Q3 · 11.4% · BUDGET" }, { text: "Q3 · 9.0% · OLD DECK" }, { text: "Q3 · 12.7% · DRAFT 3" }, { text: "Q3 · 10.3% · EMAIL · KIM" }, { text: "Q3 · 14.0% · SLACK" }, { text: "Q3 · 11.6% · EMAIL · ANA" }] },
      ],
      actors: [
        { id: "pip", look: "pip", keys: [{ at: 0, ...PIP_AT, yaw: -90, pose: "stand", expr: "worried", motion: "idle", visualState: { exhaustion: 0.6 } }, { at: "L2:more", pose: "think", expr: "panicked" }] },
        VANCE([{ at: "L1", speak: true, pose: "sitPoint" }, { at: "L1.end", speak: false, pose: "sit" }]),
        ...BOARD,
      ],
    },
  },

  fan_board: {
    setProps: { tod: "overcast", screen: "slide", binder: 1, mugNote: 1 },
    grade: "cool",
    stage3d: {
      room: "boardroom",
      handheld: 1.4,
      cam: [
        aim(0, [330, 340, 760], [640, 330, 840], { fov: 40, roll: -3, focus: 330, blur: 6 }),
        aim("L2", [300, 345, 740], [640, 330, 840], { fov: 44, ease: "inOut", roll: -5, focus: 350, blur: 6 }),
        aim("end", [420, 338, 800], [640, 330, 840], { fov: 34, ease: "in", roll: -7, focus: 230, blur: 8 }),
      ],
      pops: [
        { at: "L1:four", until: "L3:forty-seven", layout: "list", header: "WORKING MEMORY · 4 SLOTS", side: "left", tone: "mint", items: [{ text: "CHUNK 1" }, { text: "CHUNK 2" }, { text: "CHUNK 3" }, { text: "CHUNK 4" }] },
        { at: "L3:forty-seven", until: "end", dur: 2.4, items: [{ text: "Q3 · 11.2% · EMAIL · KIM" }, { text: "Q3 · 14.9% · SLACK" }, { text: "Q3 · 12.5% · EMAIL · ANA" }, { text: "Q3 · 10.1% · PODCAST" }, { text: "Q3 · 13.8% · FORECAST" }, { text: "Q3 · 11.4% · DECK v2" }, { text: "Q3 · 9.0% · CALL NOTES" }, { text: "Q3 · 12.7% · EMAIL · RAJ" }, { text: "Q3 · 10.3% · MEMO" }, { text: "Q3 · 14.0% · BUDGET" }, { text: "Q3 · 11.6% · OLD DECK" }, { text: "Q3 · 9.2% · DRAFT 3" }, { text: "Q3 · 12.9% · EMAIL · KIM" }, { text: "Q3 · 10.5% · SLACK" }, { text: "Q3 · 14.2% · EMAIL · ANA" }, { text: "Q3 · 11.8% · PODCAST" }, { text: "Q3 · 9.4% · FORECAST" }, { text: "Q3 · 13.1% · DECK v2" }, { text: "Q3 · 10.7% · CALL NOTES" }, { text: "Q3 · 14.4% · EMAIL · RAJ" }, { text: "Q3 · 12.0% · MEMO" }, { text: "Q3 · 9.6% · BUDGET" }, { text: "Q3 · 13.3% · OLD DECK" }, { text: "Q3 · 10.9% · DRAFT 3" }, { text: "Q3 · 14.6% · EMAIL · KIM" }, { text: "Q3 · 12.2% · SLACK" }, { text: "Q3 · 9.8% · EMAIL · ANA" }, { text: "Q3 · 13.5% · PODCAST" }, { text: "Q3 · 11.1% · FORECAST" }, { text: "Q3 · 14.8% · DECK v2" }, { text: "Q3 · 12.4% · CALL NOTES" }, { text: "Q3 · 10.0% · EMAIL · RAJ" }, { text: "Q3 · 13.7% · MEMO" }, { text: "Q3 · 11.3% · BUDGET" }, { text: "Q3 · 15.0% · OLD DECK" }, { text: "Q3 · 12.6% · DRAFT 3" }, { text: "Q3 · 10.2% · EMAIL · KIM" }, { text: "Q3 · 13.9% · SLACK" }, { text: "Q3 · 11.5% · EMAIL · ANA" }, { text: "Q3 · 9.1% · PODCAST" }, { text: "Q3 · 12.8% · FORECAST" }, { text: "Q3 · 10.4% · DECK v2" }, { text: "Q3 · 14.1% · CALL NOTES" }, { text: "Q3 · 11.7% · EMAIL · RAJ" }, { text: "Q3 · 9.3% · MEMO" }, { text: "Q3 · 13.0% · BUDGET" }, { text: "Q3 · 10.6% · OLD DECK" }] },
      ],
      actors: [
        { id: "pip", look: "pip", keys: [{ at: 0, ...PIP_AT, yaw: -90, pose: "think", expr: "panicked", motion: "idle", visualState: { exhaustion: 0.65 } }, { at: "L3:forty-seven", pose: "holdHead", motion: "tremble" }] },
        VANCE([]),
      ],
    },
  },

  ultimatum: {
    setProps: { tod: "overcast", screen: "slide", binder: 1, mugNote: 1 },
    setKeys: [
      { at: 0, blinds: 0 },
      { at: "L3", blinds: 0 },
      { at: "L3.end", blinds: 0.85, ease: "inOut" },
    ],
    grade: "cool",
    stage3d: {
      room: "boardroom",
      cam: [
        aim(0, [380, 336, 810], [640, 330, 840], { fov: 34, roll: -6, focus: 260, blur: 7 }),
        // STOP: Vance on her feet
        aim("L1", [-40, 300, 700], [-540, 260, 850], { fov: 40, cut: true, focus: 1, blur: 5 }),
        aim("L2", [-40, 300, 700], [-540, 260, 850], { fov: 40, focus: 1, blur: 5 }),
        aim("L2.end", [-90, 296, 718], [-540, 260, 850], { fov: 36, ease: "inOut", focus: 1, blur: 5 }),
        // the weekend: you, small, as the blinds come down
        aim("L3", [-1250, 360, 180], [500, 220, 860], { fov: 46, cut: true }),
        aim("end", [-1200, 360, 320], [500, 220, 860], { fov: 42, ease: "inOut" }),
      ],
      pops: [
        { at: 0, until: "L1:Stop", dur: 1.2, items: [{ text: "Q3 · 12.3% · DECK v2" }, { text: "Q3 · 9.9% · CALL NOTES" }, { text: "Q3 · 13.6% · EMAIL · RAJ" }, { text: "Q3 · 11.2% · MEMO" }, { text: "Q3 · 14.9% · BUDGET" }, { text: "Q3 · 12.5% · OLD DECK" }, { text: "Q3 · 10.1% · DRAFT 3" }, { text: "Q3 · 13.8% · EMAIL · KIM" }, { text: "Q3 · 11.4% · SLACK" }, { text: "Q3 · 9.0% · EMAIL · ANA" }, { text: "Q3 · 12.7% · PODCAST" }, { text: "Q3 · 10.3% · FORECAST" }, { text: "Q3 · 14.0% · DECK v2" }, { text: "Q3 · 11.6% · CALL NOTES" }, { text: "Q3 · 9.2% · EMAIL · RAJ" }, { text: "Q3 · 12.9% · MEMO" }, { text: "Q3 · 10.5% · BUDGET" }, { text: "Q3 · 14.2% · OLD DECK" }, { text: "Q3 · 11.8% · DRAFT 3" }, { text: "Q3 · 9.4% · EMAIL · KIM" }, { text: "Q3 · 13.1% · SLACK" }, { text: "Q3 · 10.7% · EMAIL · ANA" }, { text: "Q3 · 14.4% · PODCAST" }, { text: "Q3 · 12.0% · FORECAST" }, { text: "Q3 · 9.6% · DECK v2" }, { text: "Q3 · 13.3% · CALL NOTES" }, { text: "Q3 · 10.9% · EMAIL · RAJ" }, { text: "Q3 · 14.6% · MEMO" }, { text: "Q3 · 12.2% · BUDGET" }, { text: "Q3 · 9.8% · OLD DECK" }] },
      ],
      actors: [
        { id: "pip", look: "pip", keys: [{ at: 0, ...PIP_AT, yaw: -90, pose: "holdHead", expr: "panicked", motion: "tremble", visualState: { exhaustion: 0.7 } }, { at: "L1:Stop", pose: "shock", motion: "idle", expr: "scared" }, { at: "L3", pose: "sad", expr: "sad" }] },
        {
          id: "vance",
          look: "manager",
          seatY: 86,
          until: "L3+1.2",
          keys: [
            { at: 0, x: -540, z: 840, yaw: 90, pose: "sit", expr: "cross", motion: "idle", speak: false },
            { at: "L1:Stop-0.15", pose: "sitPoint", expr: "angry", speak: true },
            { at: "L2", pose: "sit", expr: "cross" },
            { at: "L2.end", speak: false },
            { at: "L3-0.1", yaw: 90, x: -540, z: 840 },
            { at: "L3", yaw: -145, x: -520, z: 800, pose: "stand", motion: "walk" },
            { at: "L3+1.2", x: -880, z: 290, ease: "linear" },
          ],
        },
        { ...seated("b1", "office", -220, 1080, 180, 41, "worried"), until: "L3" },
        { ...seated("b2", "scientist", 160, 1080, 180, 42, "worried"), until: "L3" },
      ],
    },
  },

  /* ================================================================ the silence trap (your flat, Sunday 11 PM) */
  flat_curtains: {
    setProps: { tod: "night", rain: 1, binder: 1, hour: 23 },
    setKeys: [
      { at: 0, curtain: 1, lamp: 0.6 },
      { at: "L1:pull", curtain: 1, lamp: 0.6 },
      { at: "L1:curtains+0.8", curtain: 0, ease: "inOut" },
      { at: "L1:phone", lamp: 0.6 },
      { at: "L1:silence", lamp: 0.22, ease: "inOut" },
    ],
    ambience: "rain",
    grade: "night",
    stage3d: {
      room: "apartment",
      cam: [
        // low across the coffee table: page four of forty-two
        aim(0, [320, 170, 300], [320, 245, 950], { fov: 42, focus: 1, blur: 4 }),
        aim("L0.end", [320, 175, 380], [320, 245, 950], { fov: 38, ease: "inOut", focus: 1, blur: 4 }),
        // the curtains: from the side of the room
        aim("L1", [560, 340, 560], [0, 300, 1120], { fov: 44, cut: true, focus: 640, blur: 3 }),
        aim("end", [600, 360, 420], [0, 300, 1120], { fov: 46, ease: "inOut", focus: 760, blur: 3 }),
      ],
      tags: [{ at: "L0:page", until: "L1", x: 300, y: 98, z: 700, text: "PAGE 4 / 42", sub: "BOARD REVIEW · 10 HRS", tone: "alarm" }],
      actors: [
        {
          id: "pip",
          look: "pip",
          seatY: 92,
          keys: [
            { at: 0, x: 320, z: 950, yaw: 180, pose: "sit", expr: "tired", motion: "idle", visualState: { exhaustion: 0.85 } },
            { at: "L1-0.04", x: 320, z: 950, yaw: 180 },
            { at: "L1", x: 0, z: 1080, yaw: 10, pose: "reachUp", expr: "tired" },
            { at: "L1:silence-0.4", yaw: 10 },
            { at: "L1:silence", pose: "stand", yaw: 180, expr: "tired" },
          ],
        },
      ],
    },
  },

  raw_replay: {
    setProps: { tod: "night", rain: 1, binder: 1, hour: 23.2, lamp: 0.22 },
    setKeys: [
      { at: 0, past: 0, curtain: 0, door: 0 },
      { at: "L3:unedited-0.05", past: 0, curtain: 0 },
      { at: "L3:unedited", past: 1, curtain: 1 },
      { at: "L6-0.05", door: 0 },
      { at: "L6", door: 1 },
    ],
    ambience: "rain",
    grade: "night",
    stage3d: {
      room: "apartment",
      handheld: 0.8,
      cam: [
        // the dark: a slow orbit around you on the sofa
        aim(0, [-200, 300, 420], [320, 230, 950], { fov: 40, focus: 720, blur: 4 }),
        aim("L2.end", [40, 280, 380], [320, 230, 950], { fov: 38, ease: "inOut", focus: 640, blur: 4 }),
        aim("L3", [250, 250, 640], [320, 240, 950], { fov: 34, cut: true, focus: 320, blur: 7 }),
        // UNEDITED: moving day, two years ago, the playback rolling
        aim("L3:unedited", [-300, 360, 280], [-200, 250, 900], { fov: 48, cut: true }),
        aim("L4.end", [-260, 350, 360], [-200, 250, 900], { fov: 46, ease: "inOut" }),
        // the radio on the counter
        aim("L5", [-360, 300, 640], [-660, 220, 820], { fov: 40, cut: true, focus: 1, blur: 5 }),
        aim("L5.end", [-400, 290, 670], [-660, 220, 820], { fov: 34, ease: "in", focus: 1, blur: 6 }),
        // Sunday morning at the door: the wristband
        aim("L6", [555, 330, -420], [555, 280, 275], { fov: 40, cut: true, focus: 1, blur: 4 }),
        aim("end", [580, 280, -80], [600, 230, 275], { fov: 36, ease: "in", focus: 1, blur: 5 }),
      ],
      replay: [
        { at: "L3:unedited", until: "L6-0.05", label: "SAT · 2 YEARS AGO", clock: "18:31:07" },
        { at: "L6", until: "end", label: "SUN · 2 YEARS AGO", clock: "09:12:40" },
      ],
      tags: [
        { at: "L5:radio", until: "L6", x: -650, y: 228, z: 820, text: "RADIO · 18:31", sub: "RT 14 REROUTED → GENERAL HOSPITAL", tone: "alarm" },
        { at: "L6:wristband", x: 620, y: 225, z: 280, text: "CLINIC WRISTBAND", sub: "GENERAL HOSPITAL · SAT NIGHT", tone: "alarm" },
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          seatY: 92,
          keys: [
            { at: 0, x: 320, z: 950, yaw: 180, pose: "sit", expr: "tired", motion: "idle", visualState: { exhaustion: 0.9 } },
            { at: "L3:unedited-0.04", x: 320, z: 950, yaw: 180 },
            { at: "L3:unedited", x: -200, z: 900, yaw: 200, pose: "reachDown", expr: "calm", visualState: { exhaustion: 0 } },
            { at: "L6-0.04", x: -200, z: 900, yaw: 200 },
            { at: "L6", x: 420, z: 280, yaw: 90, pose: "reachForward", expr: "neutral" },
          ],
        },
        { id: "theo", look: "theo", from: "L6", keys: [{ at: 0, x: 690, z: 270, yaw: -90, pose: "reachForward", expr: "tired", motion: "idle" }] },
      ],
    },
  },

  realisation: {
    setProps: { tod: "night", rain: 1, binder: 1, hour: 23.3, curtain: 0, lamp: 0.4 },
    ambience: "rain",
    grade: "night",
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [320, 260, 640], [320, 240, 950], { fov: 34, focus: 310, blur: 6 }),
        aim("L0.end", [320, 258, 680], [320, 240, 950], { fov: 30, ease: "inOut", focus: 270, blur: 7 }),
        aim("L1", [-450, 380, 300], [300, 220, 950], { fov: 40, cut: true }),
        aim("end", [-500, 420, 220], [300, 220, 950], { fov: 46, ease: "out" }),
      ],
      tags: [{ at: "L2:friend", x: 756, y: 330, z: 660, text: "YOU + THEO", sub: "BEST FRIENDS · 11 YEARS", tone: "mint" }],
      actors: [
        { id: "pip", look: "pip", seatY: 92, keys: [{ at: 0, x: 320, z: 950, yaw: 180, pose: "sit", expr: "shocked", motion: "idle", visualState: { exhaustion: 0.9 } }, { at: "L0:never", expr: "sad" }, { at: "L2", pose: "holdHead", expr: "hurt" }] },
      ],
    },
  },

  /* ================================================================ five minutes to nine (the lobby, Route 14 in the rain) */
  bus_run: {
    setProps: { rain: 1, binder: 1 },
    setKeys: [
      { at: 0, busZ: -1500, busDoor: 0 },
      { at: "L2.end", busZ: 400, busDoor: 0, ease: "linear" },
      { at: "L3.end", busZ: 770, busDoor: 0, ease: "out" },
      { at: "L4-0.5", busDoor: 0 },
      { at: "L4-0.1", busDoor: 1, ease: "out" },
      { at: "L6.end", busDoor: 1, busZ: 770 },
      { at: "L6.end+0.5", busDoor: 0, ease: "in" },
      { at: "end", busZ: 1900, ease: "in" },
    ],
    ambience: "rain",
    grade: "cool",
    stage3d: {
      room: "lobby",
      cam: [
        // behind the diagram: the lobby, the bus pulling in beyond the glass
        aim(0, [-200, 330, 260], [1300, 300, 600], { fov: 46 }),
        // you, at the bus door, in the rain; Theo through the door
        aim("L3.end", [1130, 330, -300], [1320, 280, 540], { fov: 42, cut: true, focus: 1, blur: 3 }),
        aim("L4.end", [1140, 325, -200], [1320, 280, 560], { fov: 40, ease: "inOut", focus: 1, blur: 3 }),
        // Theo, through the open door
        aim("L5", [1150, 300, 420], [1600, 285, 610], { fov: 32, cut: true, focus: 470, blur: 5 }),
        aim("L6.end", [1150, 300, 440], [1600, 285, 610], { fov: 28, ease: "inOut", focus: 460, blur: 5 }),
        // back inside: you run in, the bus pulls away behind you
        aim("L6.end+0.3", [-300, 330, 300], [900, 280, 560], { fov: 44, cut: true }),
        aim("end", [-250, 330, 330], [700, 280, 560], { fov: 42, ease: "inOut" }),
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          keys: [
            { at: 0, x: 605, z: 790, yaw: -90, pose: "stand", expr: "worried", motion: "idle" },
            { at: "L3.end-0.04", x: 605, z: 790, yaw: -90 },
            { at: "L3.end", x: 1120, z: 500, yaw: 90, pose: "stand", expr: "sad", motion: "idle" },
            { at: "L4:sorry", pose: "sad" },
            { at: "L5", pose: "stand", expr: "worried" },
            { at: "L6:tonight", expr: "happy" },
            { at: "L6.end-0.2", x: 1120, z: 500, yaw: 90 },
            { at: "L6.end", yaw: -90, motion: "run" },
            { at: "L6.end+0.3", x: 760, z: 500, ease: "linear" },
            { at: "L6.end+1.6", x: 200, z: 520, ease: "linear" },
            { at: "L6.end+1.65", motion: "idle", expr: "determined" },
          ],
        },
        {
          id: "theo",
          look: "theo",
          seatY: 120,
          keys: [
            { at: 0, x: 1600, z: -160, ride: "busZ", yaw: 0, pose: "sitDrive", expr: "neutral", motion: "idle", speak: false },
            { at: "L4-0.4", yaw: 0 },
            { at: "L4", yaw: -70 },
            { at: "L4:sorry", expr: "awe" },
            { at: "L5", speak: true, expr: "awe" },
            { at: "L6:tonight", expr: "happy" },
            { at: "L6.end-0.3", yaw: -70 },
            { at: "L6.end", speak: false, yaw: 0 },
          ],
        },
      ],
    },
  },

  /* ================================================================ the boardroom, one index card */
  boardroom: {
    setProps: { tod: "morning", screen: "card", mugNote: 1 },
    setKeys: [
      { at: 0, card: 0 },
      { at: "L0:card-0.1", card: 0 },
      { at: "L0:card+0.2", card: 1 },
    ],
    grade: "warm",
    stage3d: {
      room: "boardroom",
      cam: [
        // soaked, through the door, across the room: one tracking pan
        aim(0, [860, 520, 100], [-760, 260, 330], { fov: 48 }),
        aim("L0:card", [860, 515, 100], [280, 230, 520], { fov: 48, ease: "inOut" }),
        aim("L0.end", [860, 510, 100], [640, 300, 840], { fov: 44, ease: "inOut" }),
        aim("L1", [-60, 300, 720], [-540, 260, 850], { fov: 38, cut: true, focus: 500, blur: 5 }),
        // one cue on paper: the noise drains away
        aim("L2", [260, 330, 800], [640, 325, 840], { fov: 38, cut: true, focus: 380, blur: 6 }),
        aim("L2.end", [300, 330, 810], [640, 325, 840], { fov: 34, ease: "inOut", focus: 340, blur: 6 }),
        // the sticky note from day one
        aim("L3", [-200, 250, 780], [-370, 168, 800], { fov: 32, cut: true, focus: 180, blur: 6 }),
        // the answer: a low, steady hero angle
        aim("L4", [300, 200, 700], [640, 330, 840], { fov: 40, cut: true, focus: 370, blur: 5 }),
        aim("L4.end", [330, 205, 720], [640, 330, 840], { fov: 36, ease: "inOut", focus: 340, blur: 5 }),
        aim("L5", [-60, 300, 720], [-540, 260, 850], { fov: 38, cut: true, focus: 500, blur: 5 }),
        aim("end", [-100, 300, 735], [-540, 260, 850], { fov: 34, ease: "out", focus: 460, blur: 5 }),
      ],
      pops: [
        { at: "L1", until: "L2:stop", dur: 1.2, items: [{ text: "PAGE 12" }, { text: "TABLE 7" }, { text: "APPENDIX B" }, { text: "PAGE 38" }, { text: "FOOTNOTE 4" }, { text: "Q3 · 14.2%" }, { text: "SLIDE 9" }, { text: "CHART 3" }, { text: "RISK MATRIX" }, { text: "PAGE 21" }, { text: "TABLE 2" }, { text: "EXHIBIT C" }, { text: "Q3 · 11.8%" }, { text: "PAGE 40" }] },
      ],
      tags: [
        { at: "L3:sticky", until: "L4", x: -354, y: 165, z: 800, text: "STICKY NOTE · DAY 1", sub: "\"ROLLOUT RISK. KEEP IT SIMPLE.\"", tone: "amber" },
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          keys: [
            { at: 0, x: -880, z: 290, yaw: 90, pose: "stand", expr: "determined", motion: "walk" },
            { at: "L0:card-0.6", x: 500, z: 470, ease: "linear" },
            { at: "L0:card-0.62", yaw: 90 },
            { at: "L0:card-0.55", yaw: 18 },
            { at: "L0.end-0.3", x: 640, z: 840, ease: "linear" },
            { at: "L0.end-0.25", yaw: -90, motion: "idle" },
            { at: "L2", expr: "calm" },
            { at: "L4", pose: "point", expr: "determined" },
            { at: "L5:yours", pose: "celebrate", expr: "happy" },
          ],
        },
        VANCE([{ at: "L1", speak: true, expr: "cross" }, { at: "L1.end", speak: false }, { at: "L4:locally", expr: "awe" }, { at: "L5", speak: true, expr: "happy" }]),
        ...BOARD,
      ],
    },
  },

  /* ================================================================ day fifteen: a quiet head */
  morning_after: {
    setProps: { tod: "night", curtain: 1, lamp: 0, hour: 0 },
    setKeys: [
      { at: 0, morning: 0 },
      { at: "L1-0.05", morning: 0 },
      { at: "L1", morning: 1 },
    ],
    ambience: "park",
    stage3d: {
      room: "apartment",
      cam: [
        // midnight: asleep on the sofa, the last tags hanging in the dark
        aim(0, [-150, 320, 420], [320, 220, 950], { fov: 42 }),
        aim("L0.end", [-100, 310, 480], [320, 220, 950], { fov: 40, ease: "inOut" }),
        // morning, at the window, the receipt
        aim("L1", [150, 300, 700], [-100, 300, 1060], { fov: 40, cut: true, focus: 420, blur: 4 }),
        aim("L2", [40, 270, 900], [-80, 220, 1030], { fov: 30, cut: true, focus: 160, blur: 7 }),
        // quiet: a slow push on your face in the sun
        aim("L3", [80, 320, 780], [-100, 315, 1060], { fov: 34, cut: true, focus: 330, blur: 5 }),
        aim("L3.end", [40, 318, 840], [-100, 315, 1060], { fov: 30, ease: "inOut", focus: 270, blur: 6 }),
        // the last lines: the room in the sun, you at the window
        aim("L4", [520, 380, 260], [-100, 300, 1060], { fov: 46, cut: true }),
        aim("end", [430, 370, 420], [-100, 310, 1060], { fov: 42, ease: "inOut" }),
      ],
      pops: [
        { at: 0, until: "L0:flips", dur: 1.2, tone: "mint", items: [{ text: "RECEIPT #4902" }, { text: "PAGE 38" }, { text: "Q3 · 14.2%" }, { text: "ROUTE 14" }, { text: "CHAIR · 7:45 PM" }, { text: "RADIO · 18:31" }, { text: "EMAIL · APR 12" }, { text: "PLATE KX-4471" }, { text: "COUGH · 7:42:13" }, { text: "STICKY NOTE" }, { text: "FOOTNOTE 4" }, { text: "STOP 6 OF 14" }, { text: "WRISTBAND" }, { text: "PAGE 4 / 42" }, { text: "\"STUCK ON ROUTE 14\"" }, { text: "TRANSIT NOTICE" }] },
      ],
      actors: [
        {
          id: "pip",
          look: "pip",
          seatY: 92,
          keys: [
            { at: 0, x: 320, z: 950, yaw: 180, pose: "sitSleep", expr: "sleep", motion: "idle" },
            { at: "L1-0.04", x: 320, z: 950, yaw: 180 },
            { at: "L1", x: -100, z: 1060, yaw: 160, pose: "reachForward", expr: "calm", visualState: { exhaustion: 0 } },
            { at: "L2:nothing", expr: "think" },
            { at: "L3", pose: "stand", expr: "relief" },
            { at: "L4", expr: "happy" },
          ],
        },
      ],
    },
  },
};
