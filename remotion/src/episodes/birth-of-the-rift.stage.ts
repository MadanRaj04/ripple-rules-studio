import type { Actor3Spec, SceneSpec } from "../engine/types";

/**
 * EP05 STAGING: where and how every scene is shot. The story (lines, overlays, sound) lives in
 * birth-of-the-rift.ts; each scene spreads its entry from here (`...STAGE.<id>`).
 *
 * Two looks, switched on the story's break (the narrator's "Wait."):
 *  - Pip's world in 3D: the kitchen side of Pip's flat (Saturday morning), the stairwell landing at Mrs. Okafor's
 *    door, a new daytime street of brick terraces (avenue), a stranger's front room, the station platform.
 *  - The painted Rift (src/rift/stage): the tear, the Shadow Warden, Flint's birth, the fight and the choice.
 */
type V = [number, number, number];
type Cam = NonNullable<SceneSpec["stage3d"]>["cam"][number];
// a face (a target at head height, y >= 230) is never shot from nearer than this: closer, a head fills the frame
const FACE_MIN = 450;
const HEAD = 120;
/** a camera key at `from` looking at `to`. `sx` puts the target at that screen x (an inset board on the right
 *  keeps the actor on the left: sx ≈ 480). */
const aim = (at: Cam["at"], from0: V, to: V, rest0: Partial<Cam> & { cu?: boolean; sx?: number } = {}): Cam => {
  const { cu, sx, ...restIn } = rest0;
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
  if (rest.focus !== undefined) rest = { ...rest, focus: Math.round(dist) };
  if (to[1] >= 230) {
    const fMax = ((cu ? 380 : 290) * dist) / HEAD;
    const fovMin = (2 * Math.atan(960 / fMax) * 180) / Math.PI;
    if ((rest.fov ?? 44) < fovMin) rest = { ...rest, fov: Math.round(Math.min(58, fovMin) * 10) / 10 };
  }
  let yaw = (Math.atan2(dx, dz) * 180) / Math.PI;
  if (sx !== undefined) {
    const f = 960 / Math.tan((((rest.fov ?? 44) * Math.PI) / 180) / 2);
    yaw -= (Math.atan((sx - 960) / f) * 180) / Math.PI;
  }
  const pitch = Math.round((Math.atan2(-dy, Math.hypot(dx, dz)) * 180) / Math.PI * 10) / 10;
  return { at, x: Math.round(from[0]), y: Math.round(from[1]), z: Math.round(from[2]), yaw: Math.round(yaw * 10) / 10, pitch, fov: 44, ...rest };
};

type Stage = Pick<SceneSpec, "setProps" | "setKeys" | "stage3d" | "rift" | "grade" | "fx" | "ambience" | "light" | "dof">;
const PIP = "pip";

/* ================================================================== 3D: the kitchen (apartment, kitchen side) */
// Pip at the worktop (x -760..-620, top 180), facing it; the mug at (-670, 180, 600), the keys at (-660, 180, 540)
const PIP_K = { x: -530, z: 610, yaw: -120 };
const PIP_K_HEAD: V = [-530, 305, 600];
const MUG: V = [-670, 198, 600];
const pipKitchen = (keys: Actor3Spec["keys"] = [], extra: Partial<Actor3Spec> = {}): Actor3Spec => ({ id: PIP, look: "pip", seed: 3, keys: [{ at: 0, ...PIP_K, pose: "stand", expr: "neutral", motion: "idle" }, ...keys], ...extra });

/* ================================================================== 3D: the avenue */
const AV_DAY = { day: 1, cars: 1, bus: 1, busZ: 7400 };

/* ================================================================== the Rift: shared dressing */
const POSTS = [{ x: 170, y: 884, h: 440 }, { x: 1780, y: 884, h: 470 }];
const BUS = { x: 300, y: 900, scale: 0.62 };
const HUD_FROZEN = { label: "SATURDAY · 09:20 AM", status: "RULE OVERFLOW" };

export const STAGE: Record<string, Stage> = {
  /* ------------------------------------------------------------ COLD OPEN */
  cold_open: {
    setProps: { morning: 1, kitchen: 1, lamp: 0, curtain: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [180, 360, 120], [-560, 230, 720], { fov: 50 }),
        aim("L0:ten-0.1", [-360, 300, 860], [-619, 275, 1080], { fov: 34, cut: true }),
        aim("L1:keys-0.1", [-440, 320, 420], [-655, 186, 545], { fov: 36, cut: true }),
        aim("L2", [-400, 330, 170], PIP_K_HEAD, { cut: true }),
        aim("L2.end", [-410, 325, 190], PIP_K_HEAD),
        aim("L3", [-300, 340, 260], MUG, { fov: 26, cut: true }),
        aim("L4.end", [-310, 330, 280], MUG, { fov: 24 }),
      ],
      actors: [pipKitchen([{ at: "L3:grab-0.2", expr: "neutral" }, { at: "L3:through", expr: "shocked" }, { at: "L4", pose: "shock", expr: "shocked" }], { hold: { at: [MUG[0], MUG[1], MUG[2]], from: "L3:grab-0.15", until: "L4.end" } })],
    },
  },
  keys: {
    setProps: { morning: 1, kitchen: 1, lamp: 0 },
    setKeys: [
      { at: 0, mugSink: 0, keysX: -660, keysY: 180 },
      { at: "L0:third", mugSink: 0 },
      { at: "L0:in+0.15", mugSink: 1 },
      { at: "L1:clips", keysX: -660, keysY: 180 },
      { at: "L1:clips+0.35", keysX: -606, keysY: 150 },
      { at: "L1:once", keysX: -586, keysY: 0 },
      { at: "L1:once+0.22", keysX: -580, keysY: 34 },
      { at: "L1:twice", keysX: -575, keysY: 0 },
      { at: "L1:twice+0.16", keysX: -572, keysY: 14 },
      { at: "L1:floor-0.12", keysX: -570, keysY: 0 },
      { at: "L1:floor", keysX: -570, keysY: -10 },
    ],
    stage3d: {
      room: "apartment",
      cam: [aim(0, [-300, 340, 260], MUG, { fov: 26 }), aim("L1:clips-0.1", [-420, 150, 300], [-585, 20, 545], { fov: 42, cut: true }), aim("L1.end", [-430, 140, 315], [-580, 10, 545], { fov: 40 })],
      actors: [
        pipKitchen([{ at: 0, pose: "stand", expr: "determined" }, { at: "L0:in", expr: "shocked" }, { at: "L1:floor", pose: "shock", expr: "panicked" }], { hold: { at: [MUG[0], 214, MUG[2]], from: 0, until: "L0:in" } }),
      ],
    },
  },

  /* ------------------------------------------------------------ THE RULE (kitchen floor) */
  rule_explain: {
    setProps: { morning: 1, kitchen: 1, lamp: 0, keysY: -10, mugSink: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-200, 320, 320], [-560, 200, 560], { fov: 46 }),
        aim("L2-0.05", [-80, 360, 260], [-560, 190, 560], { fov: 52, sx: 640, cut: true }),
        aim("L8.end", [-110, 345, 290], [-560, 190, 560], { fov: 50, sx: 640 }),
      ],
      actors: [{ id: PIP, look: "pip", seed: 3, keys: [{ at: 0, x: -560, z: 560, yaw: -140, pose: "landCrouch", expr: "think", motion: "idle" }, { at: "L7:hundred", expr: "shocked" }] }],
    },
  },
  ear_floor: {
    setProps: { morning: 1, kitchen: 1, lamp: 0, keysY: -10, mugSink: 1 },
    stage3d: {
      room: "apartment",
      cam: [aim(0, [-60, 260, 200], [-560, 140, 560], { fov: 46 }), aim("end", [-90, 245, 225], [-560, 130, 560], { fov: 42 })],
      actors: [{ id: PIP, look: "pip", seed: 3, keys: [{ at: 0, x: -560, z: 560, yaw: -140, pose: "landCrouch", expr: "think", motion: "idle" }, { at: "L0+0.1", expr: "shocked" }, { at: "L1", expr: "awe" }] }],
    },
  },

  /* ------------------------------------------------------------ THE LANDING (Mrs. Okafor) */
  okafor_door: {
    setProps: { door: 1, bowl: 1 },
    stage3d: {
      room: "landing",
      cam: [
        aim(0, [260, 390, 120], [-300, 250, 640], { fov: 50 }),
        aim("L1-0.05", [-250, 320, 500], [-370, 205, 610], { fov: 32, cut: true }),
        aim("L2", [-300, 350, 290], [-440, 300, 600], { cut: true }),
        aim("L2.end", [-308, 345, 305], [-440, 300, 600]),
      ],
      actors: [
        { id: "npc_b", look: "neighbor", seed: 9, hold: { at: [-372, 200, 612] }, keys: [{ at: 0, x: -440, z: 600, yaw: 90, pose: "stand", expr: "calm", motion: "idle" }, { at: "L2", expr: "happy" }] },
        { id: PIP, look: "pip", seed: 3, keys: [{ at: 0, x: 150, z: 320, yaw: -60, pose: "stand", expr: "worried", motion: "walk" }, { at: "L0.end-0.2", x: -220, z: 620, yaw: -90, motion: "idle", ease: "out" }, { at: "L1", expr: "relief" }] },
      ],
    },
  },

  /* ------------------------------------------------------------ THE AVENUE: everyone tiptoes */
  tiptoe_street: {
    setProps: { ...AV_DAY, ballZ: 1300 },
    setKeys: [
      { at: 0, ballX: -830, ballY: 0, bikeZ: 99999, bikeRing: 0, ballRing: 0 },
      { at: "L1:kicks", ballX: -830, ballY: 0 },
      { at: "L1:Off-0.02", ballX: -1077, ballY: 30 },
      { at: "L1:Off+0.3", ballX: -900, ballY: 0 },
      { at: "L1:Off#2-0.02", ballX: -1077, ballY: 30 },
      { at: "L1:Off#2+0.3", ballX: -920, ballY: 0 },
      { at: "L1:gone-0.02", ballX: -1077, ballY: 20, ballRing: 0 },
      { at: "L1:gone+0.08", ballX: -1150, ballY: 20, ballRing: 0.3 },
      { at: "L1:gone+0.8", ballRing: 1 },
      { at: "L2", bikeZ: 4400 },
      { at: "L2:lamppost", bikeZ: 1600, bikeRing: 0 },
      { at: "L2:lamppost+0.7", bikeRing: 1 },
      { at: "L2.end", bikeZ: -500 },
    ],
    stage3d: {
      room: "avenue",
      cam: [
        aim(0, [250, 520, -1300], [-100, 260, 2600], { fov: 50 }),
        aim("L1-0.05", [-250, 360, 560], [-950, 90, 1340], { fov: 46, cut: true }),
        aim("L2-0.05", [80, 430, 500], [650, 180, 1800], { fov: 44, cut: true }),
        aim("L3-0.05", [300, 440, 1200], [930, 220, 2500], { fov: 46, cut: true }),
        aim("L3.end", [310, 430, 1320], [930, 220, 2500], { fov: 44 }),
      ],
      actors: [
        { id: "kid", look: "kid", seed: 21, keys: [{ at: 0, x: -760, z: 1340, yaw: -90, pose: "stand", expr: "happy", motion: "idle" }, { at: "L1:kicks-0.2", pose: "reachForward" }, { at: "L1:kicks+0.2", pose: "stand" }, { at: "L1:gone+0.1", pose: "shock", expr: "shocked" }] },
        // the tiptoers: slow, careful steps along the right pavement
        { id: "t1", look: "office", seed: 31, keys: [{ at: 0, x: 980, z: 2900, yaw: 180, pose: "relaxed", expr: "worried", motion: "walk" }, { at: "end", z: 2350, ease: "linear" }] },
        { id: "t2", look: "jogger", seed: 32, keys: [{ at: 0, x: 860, z: 3400, yaw: 180, pose: "relaxed", expr: "think", motion: "walk" }, { at: "end", z: 2850, ease: "linear" }] },
        { id: "t3", look: "grandpa", seed: 33, keys: [{ at: 0, x: 1000, z: 1800, yaw: 0, pose: "relaxed", expr: "deadpan", motion: "walk" }, { at: "end", z: 2250, ease: "linear" }] },
        { id: "t4", look: "crowd", seed: 34, keys: [{ at: 0, x: -900, z: 3100, yaw: 180, pose: "relaxed", expr: "worried", motion: "walk" }, { at: "end", z: 2600, ease: "linear" }] },
      ],
    },
  },
  lean_wall: {
    setProps: { ...AV_DAY },
    stage3d: {
      room: "avenue",
      cam: [aim(0, [-420, 330, 1050], [-1000, 270, 1500], { fov: 46 }), aim("L0:hard", [-470, 320, 1110], [-1060, 250, 1500], { fov: 44 })],
      actors: [
        {
          id: PIP,
          look: "pip",
          seed: 3,
          until: "L0:hard+0.22",
          hold: { at: [-1100, 290, 1490], from: "L0:lean-0.2" },
          keys: [
            { at: 0, x: -880, z: 900, yaw: 180, pose: "stand", expr: "tired", motion: "run" },
            { at: "L0:breath-0.2", x: -980, z: 1500, yaw: -90, motion: "idle", ease: "out" },
            { at: "L0:lean", expr: "tired", tilt: 0 },
            { at: "L0:hard-0.1", x: -1030, expr: "shocked" },
            { at: "L0:hard+0.2", x: -1120, tilt: 40, ease: "in" },
          ],
        },
      ],
    },
  },
  stranger_room: {
    setProps: { morning: 1, stranger: 1, lamp: 0 },
    setKeys: [{ at: 0, paper: 1 }, { at: "L1:lowers-0.2", paper: 1 }, { at: "L1:newspaper", paper: 0 }],
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [480, 330, 180], [-200, 110, 640], { fov: 50 }),
        aim("L1-0.05", [160, 300, 560], [320, 262, 950], { fov: 40, cut: true }),
        aim("L1:agree", [520, 360, 260], [-60, 200, 700], { fov: 50, cut: true }),
      ],
      actors: [
        { id: "man", look: "dad", seed: 14, seatY: 92, keys: [{ at: 0, x: 320, z: 950, yaw: 180, pose: "sit", expr: "deadpan", motion: "idle" }, { at: "L1:agree", expr: "calm" }] },
        {
          id: PIP,
          look: "pip",
          seed: 3,
          bedY: 26,
          keys: [
            { at: 0, x: -720, z: 640, yaw: 90, tilt: 50, pose: "shock", expr: "shocked" },
            { at: 0.35, x: -380, z: 640, yaw: 90, tilt: 90, pose: "lie", ease: "out" },
            { at: "L1:agree-0.3", tilt: 90 },
            { at: "L1:agree+0.2", x: -300, tilt: 0, pose: "wave", expr: "smug", yaw: 120 },
            { at: "end-0.4", pose: "stand", expr: "smug" },
          ],
        },
      ],
    },
  },
  theo_call: {
    setProps: { ...AV_DAY },
    stage3d: {
      room: "avenue",
      cam: [
        aim(0, [560, 420, 480], [900, 300, 1000], { fov: 44 }),
        aim("L2-0.05", [-900, 330, 3000], [-850, 280, 5600], { fov: 34, cut: true }),
        aim("L3-0.05", [580, 420, 520], [900, 300, 1000], { cut: true }),
        aim("L3:cracking", [700, 430, 900], [0, 270, 2600], { fov: 36, cut: true }),
        aim("end", [690, 420, 1000], [0, 270, 2600], { fov: 30 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, keys: [{ at: 0, x: 900, z: 1000, yaw: 200, pose: "stand", expr: "worried", motion: "idle" }, { at: "L0:rings", pose: "think", expr: "think" }, { at: "L3", pose: "stand", expr: "shocked" }] },
        { id: "npc_a", look: "theo", seed: 8, keys: [{ at: 0, x: -850, z: 6400, yaw: 180, pose: "stand", expr: "worried", motion: "idle" }, { at: "L2", motion: "run" }, { at: "end", z: 4400, ease: "linear" }] },
      ],
    },
  },

  /* ------------------------------------------------------------ THE CRACK (avenue, 3D) */
  the_crack: {
    setProps: { ...AV_DAY, crackX: 0, crackY: 270, crackZ: 2600 },
    setKeys: [
      { at: 0, dusk: 0.25, crack: 0.15, crackOpen: 0 },
      { at: "L0:nothing", dusk: 0.6, crack: 1 },
      { at: "L5:stops", dusk: 0.85 },
      { at: "L7:shatters", crackOpen: 0 },
      { at: "L7:shatters+0.4", crackOpen: 0.35 },
    ],
    stage3d: {
      room: "avenue",
      cam: [
        aim(0, [430, 460, 1150], [0, 270, 2600], { fov: 40 }),
        aim("L0:nothing", [380, 430, 1500], [0, 270, 2600], { fov: 34 }),
        aim("L1-0.05", [520, 380, 2150], [300, 300, 1500], { fov: 48, sx: 640, cut: true }),
        aim("L4.end", [510, 375, 2100], [300, 300, 1500], { fov: 46, sx: 640 }),
        aim("L5-0.05", [180, 320, 1980], [300, 300, 1500], { cut: true }),
        aim("L6-0.05", [-300, 520, 700], [120, 260, 2200], { fov: 48, cut: true }),
        aim("L7:shatters", [-260, 500, 800], [80, 270, 2400], { fov: 44 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, keys: [{ at: 0, x: 300, z: 1500, yaw: -15, pose: "stand", expr: "awe", motion: "idle" }, { at: "L5", expr: "deadpan" }, { at: "L7", pose: "brace", expr: "determined" }, { at: "L7:shatters", pose: "shock", expr: "shocked" }] },
        { id: "npc_a", look: "theo", seed: 8, keys: [{ at: 0, x: -400, z: 5200, yaw: 180, pose: "stand", expr: "shocked", motion: "idle" }] },
      ],
    },
  },

  /* ------------------------------------------------------------ THE TEAR (the Rift look takes over) */
  tear: {
    rift: {
      dim: [{ at: 0, v: 0.9 }, { at: "L2:rips", v: 0.72 }],
      hud: { ...HUD_FROZEN, fracture: [{ at: 0, v: 0 }, { at: "L1:supposed", v: 0 }, { at: "L1:happen", v: 1, ease: "expo" }] },
      cam: [
        { at: 0, x: 820, y: 600, zoom: 1.35 },
        { at: "L1.end", x: 860, y: 590, zoom: 1.42 },
        { at: "L2:rips", x: 960, y: 540, zoom: 1.0, ease: "expo" },
        { at: "L3", x: 1080, y: 500, zoom: 1.12 },
        { at: "L4:Skyscrapers", x: 1170, y: 470, zoom: 1.5, ease: "out" },
        { at: "L5-0.1", x: 960, y: 540, zoom: 1.0, cut: true },
        { at: "L6-0.05", x: 560, y: 680, zoom: 1.35, cut: true },
        { at: "L6.end", x: 650, y: 670, zoom: 1.4 },
        { at: "L7-0.05", x: 1180, y: 460, zoom: 1.15, cut: true },
        { at: "L7:open", x: 1180, y: 440, zoom: 1.7, ease: "out" },
      ],
      portal: [
        { at: 0, open: 0.03, x: 1180, y: 470 },
        { at: "L2:rips", open: 0.06 },
        { at: "L2:house", open: 1, ease: "expo", surge: 0.8 },
        { at: "L3", open: 1, surge: 0 },
        { at: "L7:open", open: 1, surge: 0.6 },
      ],
      glimpse: { city: "L4:Skyscrapers", citadel: "L4:city", until: "L5" },
      eyes: [{ at: "L7:enormous", big: true }],
      pull: [{ at: 0, v: 0 }, { at: "L5:turns", v: 0 }, { at: "L5:sliding", v: 0.8 }],
      bus: BUS,
      posts: POSTS,
      figures: [
        { id: "pip", look: "pip", scale: 0.88, keys: [{ at: 0, x: 640, pose: "shock", expr: "shocked", facing: 1 }, { at: "L1", pose: "stand", expr: "awe" }, { at: "L5:sliding", pose: "brace", expr: "scared" }] },
        {
          id: "theo",
          look: "theo",
          scale: 0.88,
          suitcase: true,
          capOff: "L6:kite",
          keys: [
            { at: 0, x: 120, pose: "stand", expr: "shocked", facing: 1 },
            { at: "L5:sliding", x: 120, pose: "pull", expr: "scared" },
            { at: "L6.end", x: 470, pose: "pull", expr: "panicked", ease: "in" },
          ],
        },
      ],
      shake: [{ at: "L2:rips", amp: 30, dur: 0.8 }, { at: "L7:open", amp: 14, dur: 0.6 }],
      impacts: [{ at: "L2:rips", x: 1180, y: 470 }],
      sparks: [{ at: "L2:rips", x: 1180, y: 470, tone: "violet", count: 40, radius: 520 }],
    },
  },

  /* ------------------------------------------------------------ THE SPLIT */
  the_split: {
    rift: {
      dim: [{ at: 0, v: 0.7 }],
      hud: { ...HUD_FROZEN, fracture: [{ at: 0, v: 1 }] },
      cam: [
        { at: 0, x: 1100, y: 520, zoom: 1.0 },
        { at: "L0.end", x: 1080, y: 530, zoom: 1.08 },
        { at: "L1-0.05", x: 820, y: 640, zoom: 1.3, cut: true },
        { at: "L2-0.05", x: 240, y: 660, zoom: 1.75, cut: true },
        { at: "L3-0.05", x: 420, y: 640, zoom: 1.15, cut: true },
        { at: "L3:tear", x: 870, y: 620, zoom: 1.3, ease: "inOut", roll: -3 },
        { at: "L4-0.05", x: 980, y: 560, zoom: 1.05, roll: 0, cut: true },
        { at: "L5:through", x: 1170, y: 500, zoom: 1.4, ease: "out" },
      ],
      portal: [{ at: 0, open: 1, x: 1180, y: 470 }, { at: "L3:tear", open: 1, surge: 1 }, { at: "L3:tear+0.6", surge: 0.2 }],
      warden: [
        { at: 0, pose: "hidden", x: 1320 },
        { at: "L0:drags-0.2", pose: "hidden", x: 1320 },
        { at: "L0:halfway", pose: "emerge", x: 1320, ease: "out" },
        { at: "L1:reaches", pose: "windup", x: 1330 },
        { at: "L1:Theo", pose: "slam", x: 1290, ease: "expo" },
        { at: "L2", pose: "idle", x: 1320 },
        { at: "L3:tear", pose: "reel", x: 1340, ease: "expo" },
        { at: "L4", pose: "idle", x: 1320 },
      ],
      pull: [{ at: 0, v: 0.6 }],
      bus: BUS,
      posts: POSTS,
      railing: { x: 600, y: 884, w: 260 },
      figures: [
        {
          id: "theo",
          look: "theo",
          scale: 0.88,
          capOff: -1,
          keys: [
            { at: 0, x: 720, pose: "holdOn", expr: "panicked", facing: -1 },
            { at: "L3:shove-0.05", x: 720, pose: "holdOn", expr: "panicked", facing: -1 },
            { at: "L3:shove+0.35", x: 440, pose: "shock", expr: "shocked", rot: -12, ease: "out" },
            { at: "L3:shove+0.9", x: 400, pose: "floorSit", expr: "shocked", rot: 0 },
          ],
        },
        {
          id: "pip",
          look: "pip",
          scale: 0.88,
          keys: [
            { at: 0, x: 200, pose: "brace", expr: "scared", facing: 1 },
            { at: "L2", pose: "stand", expr: "worried" },
            { at: "L2:why", expr: "determined" },
            { at: "L3:run-0.1", x: 200, pose: "stand", motion: "run", expr: "determined" },
            { at: "L3:shove", x: 650, motion: "run", pose: "reachForward" },
            { at: "L3:tear-0.02", x: 900, pose: "reachForward", motion: "none", expr: "determined" },
            { at: "L3:tear+0.4", x: 620, rot: -88, pose: "stand", expr: "hurt", ease: "out" },
          ],
        },
      ],
      ghost: { at: "L3:tear", dur: 1.1, look: "pip", from: [900, 880], to: [1180, 640], scale: 0.88 },
      impacts: [{ at: "L3:tear", x: 920, y: 600 }],
      sparks: [{ at: "L3:tear", x: 920, y: 620, tone: "gold", count: 50, radius: 560 }, { at: "L1:Theo", x: 760, y: 800, tone: "violet" }],
      shake: [{ at: "L1:Theo", amp: 22, dur: 0.6 }, { at: "L3:tear", amp: 36, dur: 0.9 }, { at: "L0:halfway", amp: 12, dur: 0.6 }],
      speed: [{ at: "L3:run", until: "L3:tear", x: 900, y: 620 }],
    },
  },
  flint_born: {
    rift: {
      dim: [{ at: 0, v: 0.7 }],
      hud: { ...HUD_FROZEN, fracture: [{ at: 0, v: 1 }] },
      cam: [
        { at: 0, x: 560, y: 790, zoom: 1.75, roll: -3 },
        { at: "L0.end", x: 580, y: 790, zoom: 1.8, roll: -3 },
        { at: "L1-0.05", x: 1180, y: 520, zoom: 1.4, cut: true },
        { at: "L3", x: 1180, y: 560, zoom: 1.6, roll: 2 },
        { at: "L5-0.1", x: 900, y: 600, zoom: 1.15, roll: 0, ease: "expo" },
        { at: "L5:half", x: 760, y: 620, zoom: 1.3 },
        { at: "L7.end", x: 780, y: 590, zoom: 1.85, ease: "out" },
      ],
      portal: [{ at: 0, open: 1, x: 1180, y: 470 }, { at: "L1", surge: 0.9 }, { at: "L2:round", surge: 0.3 }],
      form: { at: "L1", until: "L2:Gold" , x: 1180, y: 600 },
      flint: [
        { at: 0, pose: "idle", x: 1180, y: 760, visible: false, facing: -1 },
        { at: "L2:Gold", pose: "idle", x: 1180, y: 760, facing: -1, expr: "determined", visible: true },
        { at: "L4:splinter", pose: "guard", x: 1180, y: 760, facing: -1, glow: 0.4 },
        { at: "L4:blade", pose: "guard", x: 1180, y: 760, facing: -1, glow: 1 },
        { at: "L5-0.05", pose: "dive", x: 1060, y: 560, facing: -1 },
        { at: "L5", pose: "land", x: 760, y: 880, facing: -1, ease: "expo", glow: 1 },
        { at: "L5+0.4", pose: "brace", x: 760, facing: -1 },
        { at: "L6", pose: "brace", x: 760, facing: -1, expr: "smug" },
        { at: "L6.end", pose: "guard", x: 760, facing: -1, expr: "smug" },
        { at: "L7", pose: "idle", x: 760, facing: -1, expr: "smug" },
      ],
      warden: [
        { at: 0, pose: "idle", x: 1340 },
        { at: "L4.end-0.3", pose: "windup", x: 1340 },
        { at: "L5", pose: "blocked", x: 1300, ease: "expo" },
        { at: "L6.end", pose: "blocked", x: 1300 },
        { at: "L7", pose: "reel", x: 1360 },
      ],
      streaks: [
        { at: "L3:cape-0.2", from: [1420, 230], to: [1190, 580], tone: "violet", dur: 0.5 },
        { at: "L4:splinter", from: [960, 300], to: [1150, 640], tone: "gold", dur: 0.5 },
      ],
      pull: [{ at: 0, v: 0.5 }],
      bus: BUS,
      posts: POSTS,
      railing: { x: 600, y: 884, w: 260 },
      figures: [
        { id: "pip", look: "pip", scale: 0.88, keys: [{ at: 0, x: 620, rot: -88, pose: "stand", expr: "awe", facing: 1 }, { at: "L5", x: 620, rot: -60, pose: "stand", expr: "awe" }, { at: "L6", x: 560, rot: 0, pose: "floorSit", expr: "awe" }] },
        { id: "theo", look: "theo", scale: 0.88, capOff: -1, keys: [{ at: 0, x: 400, pose: "floorSit", expr: "shocked", facing: 1 }] },
      ],
      sparks: [{ at: "L5", x: 840, y: 560, tone: "gold", count: 46, radius: 480 }, { at: "L2:Gold", x: 1180, y: 600, tone: "gold", count: 40, radius: 420 }],
      impacts: [{ at: "L5", x: 820, y: 600 }],
      shake: [{ at: "L5", amp: 30, dur: 0.7 }],
      title: { at: "L6:Flint", until: "L7.end", name: "FLINT", sub: "THE HALF THAT WENT THROUGH" },
    },
  },

  /* ------------------------------------------------------------ THE FIGHT */
  the_fight: {
    rift: {
      dim: [{ at: 0, v: 0.7 }],
      hud: { ...HUD_FROZEN, fracture: [{ at: 0, v: 1 }] },
      cam: [
        { at: 0, x: 900, y: 600, zoom: 1.05 },
        { at: "L0:strikes", x: 1050, y: 560, zoom: 1.2, roll: 3 },
        { at: "L1:Twice", x: 1060, y: 520, zoom: 1.2, roll: -3, ease: "expo" },
        { at: "L2", x: 860, y: 620, zoom: 1.3, roll: 0 },
        { at: "L3-0.05", x: 330, y: 700, zoom: 1.6, cut: true },
        { at: "L4-0.05", x: 280, y: 660, zoom: 1.9, cut: true },
        { at: "L5-0.05", x: 340, y: 640, zoom: 1.5, cut: true },
        { at: "L6-0.05", x: 820, y: 600, zoom: 1.7, cut: true },
      ],
      portal: [{ at: 0, open: 1, x: 1180, y: 470 }],
      warden: [
        { at: 0, pose: "idle", x: 1320 },
        { at: "L0:slams-0.4", pose: "windup", x: 1330 },
        { at: "L0:slams", pose: "slam", x: 1290, ease: "expo" },
        { at: "L0:strikes", pose: "hit", x: 1340, ease: "expo" },
        { at: "L1:Once", pose: "hit", x: 1345 },
        { at: "L1:Twice", pose: "hit2", x: 1350, ease: "expo" },
        { at: "L2", pose: "swipe", x: 1300, ease: "expo" },
        { at: "L3", pose: "idle", x: 1320 },
      ],
      flint: [
        { at: 0, pose: "guard", x: 760, facing: 1, expr: "determined" },
        { at: "L0:slams-0.15", pose: "crouch", x: 700, facing: 1 },
        { at: "L0:flips-0.35", pose: "leap", x: 600, y: 880, facing: 1 },
        { at: "L0:flips", pose: "flip", x: 820, y: 880, facing: 1 },
        { at: "L0:strikes", pose: "slash", x: 1040, y: 880, facing: 1, trail: 1, expr: "battleFierce" },
        { at: "L1:Once-0.2", pose: "windup", x: 1030, y: 880, facing: 1 },
        { at: "L1:Once", pose: "slash", x: 1050, y: 880, facing: 1, trail: 1 },
        { at: "L1:Twice-0.2", pose: "spin", x: 1040, y: 880, facing: 1 },
        { at: "L1:Twice", pose: "uppercut", x: 1060, y: 880, facing: 1, trail: 1 },
        { at: "L2-0.1", pose: "recoil", x: 900, y: 880, facing: 1 },
        { at: "L2:Nothing", pose: "skid", x: 720, y: 880, facing: 1, expr: "battered" },
        { at: "L2.end", pose: "stop", x: 700, facing: 1, expr: "determined" },
        { at: "L6", pose: "smirk", x: 700, facing: 1, expr: "smug" },
      ],
      cars: [{ x: 560, y: 892, tilt: -6 }],
      pull: [{ at: 0, v: 0.5 }],
      bus: { ...BUS, x: 120 },
      posts: [{ x: 1780, y: 884, h: 470 }],
      railing: { x: 200, y: 884, w: 240 },
      pebble: { x: 470, y: 884, hits: ["L3:Off", "L3:Off#2", "L3:Off#3", "L3:Through"] },
      figures: [
        {
          id: "pip",
          look: "pip",
          scale: 0.88,
          keys: [
            { at: 0, x: 300, pose: "brace", expr: "scared", facing: 1 },
            { at: "L3", pose: "watch", expr: "think" },
            { at: "L3:Through", pose: "shock", expr: "awe" },
            { at: "L4", pose: "think", expr: "think" },
            { at: "L4:maths", expr: "shocked" },
            { at: "L5", pose: "shout", expr: "determined" },
          ],
        },
      ],
      sparks: [
        { at: "L0:slams", x: 700, y: 860, tone: "violet" },
        { at: "L0:strikes", x: 1230, y: 600, tone: "gold" },
        { at: "L1:Once", x: 1230, y: 610, tone: "gold" },
        { at: "L1:Twice", x: 1240, y: 580, tone: "gold" },
      ],
      shake: [{ at: "L0:slams", amp: 30, dur: 0.6 }, { at: "L1:Once", amp: 10, dur: 0.3 }, { at: "L1:Twice", amp: 12, dur: 0.3 }],
      speed: [{ at: "L0:flips-0.35", until: "L0:strikes+0.2", x: 1000, y: 600 }],
    },
  },
  swing73: {
    rift: {
      dim: [{ at: 0, v: 0.7 }, { at: "L3", v: 0.85 }],
      hud: { ...HUD_FROZEN, fracture: [{ at: 0, v: 1 }] },
      cam: [
        { at: 0, x: 1080, y: 520, zoom: 1.15, roll: 2 },
        { at: "L0.end", x: 1100, y: 520, zoom: 1.25, roll: -2 },
        { at: "L1:through", x: 1150, y: 560, zoom: 1.5, roll: 0, ease: "expo" },
        { at: "L2-0.05", x: 1200, y: 540, zoom: 1.2 },
        { at: "L3-0.05", x: 960, y: 560, zoom: 1.0, cut: true },
        { at: "L4:thud", x: 800, y: 600, zoom: 1.05 },
        { at: "L5-0.05", x: 1180, y: 470, zoom: 1.3, cut: true },
        { at: "L5.end", x: 1180, y: 470, zoom: 1.45 },
      ],
      portal: [{ at: 0, open: 1, x: 1180, y: 470 }, { at: "L1:through", surge: 1 }, { at: "L3", surge: 0.2 }, { at: "L5", open: 0.85, surge: 0.5 }],
      warden: [
        { at: 0, pose: "idle", x: 1320 },
        ...[0.3, 0.7, 1.1, 1.5, 1.9, 2.3, 2.7, 3.1].map((d, i) => ({ at: `L0+${d}`, pose: (i % 2 ? "hit2" : "hit") as "hit" | "hit2", x: 1330 + (i % 2) * 10 })),
        { at: "L1:seventy-three", pose: "idle", x: 1320 },
        { at: "L1:through", pose: "pierced", x: 1360, ease: "expo" },
        { at: "L2:heart", pose: "overload", x: 1380 },
        { at: "L3:cracks", pose: "shatter", x: 1410 },
        { at: "L3.end", pose: "hidden", x: 1410 },
      ],
      flint: [
        { at: 0, pose: "guard", x: 1000, facing: 1, expr: "battleFierce" },
        ...[0.15, 0.55, 0.95, 1.35, 1.75, 2.15, 2.55, 2.95].map((d, i) => ({ at: `L0+${d}`, pose: (i % 2 ? "uppercut" : "slash") as "slash" | "uppercut", x: 1040 + (i % 3) * 12, y: 880 - (i % 2) * 30, facing: 1 as const, trail: 1 })),
        { at: "L1:seventy-three-0.25", pose: "chamber", x: 1000, y: 880, facing: 1 },
        { at: "L1:through", pose: "thrust", x: 1060, facing: 1, phase: 1, glow: 1, trail: 1 },
        { at: "L2.end", pose: "hold", x: 1060, facing: 1, phase: 1 },
        { at: "L3:cracks+0.4", pose: "follow", x: 1020, facing: 1, phase: 0 },
        { at: "L4", pose: "shoulder", x: 980, facing: 1, expr: "smug" },
      ],
      counter: { at: "L0", until: "L2.end", label: "SWING", keys: [{ at: "L0", v: 1 }, { at: "L0:Ten", v: 10 }, { at: "L0:Thirty", v: 30 }, { at: "L0:Sixty", v: 60 }, { at: "L1:seventy-three-0.2", v: 72 }, { at: "L1:seventy-three", v: 73 }] },
      cars: [{ x: 560, y: 892, tilt: -6 }],
      pull: [{ at: 0, v: 0.6 }, { at: "L4:stops", v: 0.6 }, { at: "L4:stops+0.3", v: 0 }],
      bus: { ...BUS, x: 120, tilt: [{ at: 0, v: 12 }, { at: "L4:drops", v: 12 }, { at: "L4:thud", v: 0, ease: "in" }] },
      posts: [{ x: 1780, y: 884, h: 470 }],
      sparks: [
        ...[0.15, 0.55, 0.95, 1.35, 1.75, 2.15, 2.55, 2.95].map((d, i) => ({ at: `L0+${d}`, x: 1230, y: 560 + (i % 3) * 30, tone: "gold" as const, count: 24, radius: 300 })),
        { at: "L1:through", x: 1360, y: 600, tone: "mint", count: 60, radius: 700 },
        { at: "L3:cracks", x: 1400, y: 560, tone: "violet", count: 60, radius: 760 },
      ],
      impacts: [{ at: "L1:through", x: 1330, y: 590, tone: "mint" }, { at: "L3:cracks", x: 1400, y: 560 }],
      shake: [{ at: "L1:through", amp: 30, dur: 0.8 }, { at: "L3:cracks", amp: 40, dur: 1.0 }, { at: "L4:thud", amp: 26, dur: 0.5 }],
      speed: [{ at: "L0", until: "L1:through+0.3", x: 1200, y: 580 }],
      figures: [{ id: "pip", look: "pip", scale: 0.88, keys: [{ at: 0, x: 300, pose: "watch", expr: "awe", facing: 1 }, { at: "L1:through", pose: "celebrate", expr: "happy" }, { at: "L5", pose: "stand", expr: "worried" }] }],
    },
  },

  /* ------------------------------------------------------------ THE CHOICE */
  the_choice: {
    rift: {
      dim: [{ at: 0, v: 0.82 }],
      hud: { label: "SATURDAY · 09:44 AM", status: "RULE OVERFLOW", fracture: [{ at: 0, v: 0.6 }] },
      cam: [
        { at: 0, x: 900, y: 640, zoom: 1.25 },
        { at: "L0.end", x: 900, y: 640, zoom: 1.32 },
        { at: "L1-0.05", x: 1180, y: 560, zoom: 1.5, cut: true },
        { at: "L2-0.05", x: 1000, y: 600, zoom: 1.7, cut: true },
        { at: "L4-0.05", x: 780, y: 620, zoom: 1.75, cut: true },
        { at: "L5", x: 880, y: 620, zoom: 1.35 },
      ],
      portal: [{ at: 0, open: 0.55, x: 1240, y: 600, scale: 0.9 }],
      eyes: [{ at: "L1:more", n: 7 }],
      flint: [{ at: 0, pose: "idle", x: 1010, facing: -1, expr: "determined" }, { at: "L2", pose: "shoulder", x: 1010, facing: -1, expr: "determined" }, { at: "L4", pose: "idle", x: 1010, facing: -1, expr: "awe" }],
      posts: POSTS,
      bus: { ...BUS, x: 120 },
      figures: [
        { id: "pip", look: "pip", scale: 0.88, keys: [{ at: 0, x: 800, pose: "stand", expr: "awe", facing: 1 }, { at: "L1", expr: "worried" }, { at: "L4", pose: "sad", expr: "sad" }, { at: "L6", pose: "stand", expr: "worried" }] },
        { id: "theo", look: "theo", scale: 0.88, capOff: -1, keys: [{ at: 0, x: 420, pose: "think", expr: "worried", facing: 1 }] },
      ],
    },
  },
  goodbye: {
    rift: {
      dim: [{ at: 0, v: 0.82 }, { at: "L3:star", v: 1.0 }],
      hud: { label: "SATURDAY · 09:44 AM", status: "RULE OVERFLOW", fracture: [{ at: 0, v: 0.6 }, { at: "L3:seals", v: 0.6 }, { at: "L3:star", v: 0, ease: "out" }] },
      cam: [
        { at: 0, x: 880, y: 620, zoom: 1.6 },
        { at: "L1-0.05", x: 820, y: 620, zoom: 1.9, cut: true },
        { at: "L2-0.05", x: 1100, y: 580, zoom: 1.2, cut: true },
        { at: "L3:seals", x: 1100, y: 480, zoom: 1.0 },
        { at: "end", x: 1100, y: 470, zoom: 0.98 },
      ],
      portal: [{ at: 0, open: 0.55, x: 1240, y: 600, scale: 0.9 }, { at: "L2:light", open: 0.6, surge: 0.8 }, { at: "L3:seals", open: 0.6, surge: 1 }, { at: "L3:star", open: 0, ease: "in", surge: 1 }],
      star: { at: "L3:star-0.1", x: 1240, y: 420 },
      flint: [
        { at: 0, pose: "idle", x: 1010, facing: -1, expr: "awe" },
        { at: "L1:Keep", pose: "smirk", x: 1010, facing: -1, expr: "smug" },
        { at: "L2", pose: "idle", x: 1010, facing: -1, expr: "smug" },
        { at: "L2:steps", pose: "idle", x: 1230, facing: -1, expr: "smug", ease: "inOut" },
        { at: "L2:raises", pose: "parry", x: 1240, facing: -1, glow: 1 },
        { at: "L3:seals", pose: "parry", x: 1240, facing: -1, glow: 1, visible: true },
        { at: "L3:star-0.15", pose: "parry", x: 1240, facing: -1, visible: false },
      ],
      posts: POSTS,
      bus: { ...BUS, x: 120 },
      figures: [
        { id: "pip", look: "pip", scale: 0.88, keys: [{ at: 0, x: 800, pose: "stand", expr: "sad", facing: 1 }, { at: "L0:know", expr: "calm" }, { at: "L1", pose: "point", expr: "determined" }, { at: "L2", pose: "stand", expr: "sad" }, { at: "L3:star", pose: "lookUp", expr: "awe" }] },
        { id: "theo", look: "theo", scale: 0.88, capOff: -1, keys: [{ at: 0, x: 420, pose: "stand", expr: "worried", facing: 1 }, { at: "L3:star", pose: "lookUp", expr: "awe" }] },
      ],
      sparks: [{ at: "L3:star", x: 1240, y: 420, tone: "mint", count: 50, radius: 600 }],
      impacts: [{ at: "L3:seals+0.4", x: 1240, y: 520, tone: "mint" }],
    },
  },

  /* ------------------------------------------------------------ THE STATION (3D) */
  platform: {
    setProps: { door: 1, trainZ: 3600, hour: 9.983, star: 1 },
    stage3d: {
      room: "station",
      cam: [
        aim(0, [-520, 340, 900], [120, 240, 2400], { fov: 46 }),
        aim("L1-0.05", [-160, 330, 2180], [200, 290, 2600], { cut: true }),
        aim("L2-0.05", [-120, 320, 2760], [270, 300, 2600], { cut: true }),
      ],
      actors: [
        {
          id: PIP,
          look: "pip",
          seed: 3,
          hold: { at: [200, 200, 2600], from: "L0:hand-0.3", until: "L1:safe" },
          keys: [
            { at: 0, x: -150, z: 900, yaw: 10, pose: "stand", expr: "determined", motion: "run" },
            { at: "L0:spare", x: 120, z: 2600, yaw: 90, motion: "idle", ease: "out" },
            { at: "L1", expr: "relief" },
            { at: "L2", expr: "calm" },
          ],
        },
        {
          id: "npc_a",
          look: "theo",
          seed: 8,
          keys: [
            { at: 0, x: -100, z: 1100, yaw: 10, pose: "stand", expr: "worried", motion: "run" },
            { at: "L0:spare", x: 270, z: 2600, yaw: -90, motion: "idle", ease: "out" },
            { at: "L1", expr: "relief" },
            { at: "L2", pose: "stand", expr: "happy" },
          ],
        },
      ],
    },
  },
  alone: {
    setProps: { door: 0, hour: 10, star: 1 },
    setKeys: [{ at: 0, trainZ: 3600 }, { at: "L0+0.4", trainZ: 3600 }, { at: "L1.end", trainZ: 30000, ease: "in" }],
    stage3d: {
      room: "station",
      cam: [
        aim(0, [-420, 300, 1500], [150, 290, 2600], { fov: 46 }),
        aim("L1-0.05", [-600, 330, 1500], [150, 260, 2600], { fov: 46, cut: true }),
        // the star: low on the platform edge, looking up past the canopy (the train has gone)
        aim("L2-0.05", [460, 160, 2400], [900, 3200, 9000], { fov: 40, cut: true }),
        aim("L3-0.05", [-200, 320, 3050], [150, 300, 2600], { cut: true }),
        aim("end", [-180, 316, 2980], [150, 300, 2600]),
      ],
      actors: [{ id: PIP, look: "pip", seed: 3, keys: [{ at: 0, x: 150, z: 2600, yaw: 90, pose: "wave", expr: "calm", motion: "idle" }, { at: "L1", pose: "stand", expr: "think" }, { at: "L2", pose: "lookUp", expr: "awe" }, { at: "L3", pose: "stand", expr: "calm" }] }],
    },
  },
};
