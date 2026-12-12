import type { Actor3Spec, At, SceneSpec } from "../engine/types";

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
/** Pip stepped up to the worktop (within reach of the mug), from the cold open's grab through the keys scene */
const PIP_K_AT = { x: -565, z: 606 };
/** Theo's suitcase stands 85 in front of him (its telescopic handle, 0.6 out, toward him at 204 high), so his
 *  handle is where his hands rest; THEO_GRIP puts them on it (the case's own grab point) */
const SUIT_F = 85;
const suitAt = (x: number, z: number, yaw: number) => ({
  suitX: x + Math.sin((yaw * Math.PI) / 180) * SUIT_F,
  suitZ: z + Math.cos((yaw * Math.PI) / 180) * SUIT_F,
  suitYaw: yaw,
  suitTilt: 0,
});
/** both hands on the case's grip bar itself (the room's "suitHandle" anchor), not on a point in front of him: the
 *  hands go wherever the case is keyed. A grip on a point ahead of his body drifted off the handle whenever his keys
 *  and the case's keys eased differently (lesson 145) */
const THEO_GRIP = { anchor: "suitHandle", w: 40 };
/** Theo's case caught by the tear's pull, flying like a kite (k 0..1, user: "drags him across the road like a
 *  kite"). k 0: standing on its wheels 76 in front of him, handle 0.6 out. k 1: handle fully out, the case in the
 *  air ahead of him at chest height, lying back (tilt 110) so the handle points back down at his hands, which are
 *  out straight. Braced in the "pull" pose and leaning back 15, his shoulders are 64 BEHIND his heels at 194, so the
 *  bar sits only 34 ahead of his feet, at 214 (measured with the reach scan, lesson 145). Key the case with
 *  kite(his x, z, yaw, k) at the same times as his own keys, all "linear" (actors and set keys ease differently). */
const kite = (x: number, z: number, yaw: number, k: number) => {
  const tl = (110 * k * Math.PI) / 180;
  const handle = 0.6 + 0.4 * k;
  const ht = 150 + 90 * handle;
  const fb = 54 - 20 * k;
  const yb = 204 + 10 * k;
  const fo = fb + 22 * Math.cos(tl) + ht * Math.sin(tl);
  const yo = yb + 22 * Math.sin(tl) - ht * Math.cos(tl);
  const ry = (yaw * Math.PI) / 180;
  return { suitX: x + Math.sin(ry) * fo, suitZ: z + Math.cos(ry) * fo, suitY: yo, suitYaw: yaw, suitTilt: 110 * k, suitHandle: handle };
};
/** the drag in the tear scene: p = how far along the road from (-650, 1750) toward (-250, 2250). The case goes
 *  first (it tips and lifts from "sliding"); his feet only start skidding at the end of that line, then faster */
const DRAG_A = { x: -650, z: 1750 };
const DRAG_B = { x: -250, z: 2250 };
const DRAG: { at: At; p: number; yaw: number; k: number; tilt: number }[] = [
  { at: 0, p: 0, yaw: 30, k: 0, tilt: 0 },
  { at: "L5:turns", p: 0, yaw: 30, k: 0, tilt: 0 },
  { at: "L5:sliding", p: 0, yaw: 38, k: 0, tilt: 0 },
  { at: "L5:sliding+0.6", p: 0, yaw: 38, k: 0.2, tilt: 10 },
  { at: "L5.end", p: 6, yaw: 38, k: 0.3, tilt: 12 },
  { at: "L6:Theo", p: 50, yaw: 38, k: 0.45, tilt: 13 },
  { at: "L6:suitcase", p: 150, yaw: 38, k: 0.75, tilt: 14 },
  { at: "L6:drags", p: 240, yaw: 38, k: 0.92, tilt: 15 },
  { at: "L6:across", p: 340, yaw: 38, k: 1, tilt: 15 },
  { at: "L6:road", p: 440, yaw: 38, k: 1, tilt: 15 },
  { at: "L6:kite", p: 575, yaw: 38, k: 1, tilt: 15 },
  { at: "L6.end", p: 625, yaw: 38, k: 1, tilt: 15 },
  { at: "L6.end+0.5", p: 640, yaw: 38, k: 1, tilt: 15 },
];
const dragAt = (p: number) => ({ x: DRAG_A.x + ((DRAG_B.x - DRAG_A.x) * p) / 640, z: DRAG_A.z + ((DRAG_B.z - DRAG_A.z) * p) / 640 });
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
    setKeys: [{ at: 0, mugGhost: 0, mugPhase: 0 }, { at: "L3:straight", mugGhost: 0 }, { at: "L3:grab+0.1", mugPhase: 0 }, { at: "L3:through", mugGhost: 1 }, { at: "L3:through+1.4", mugPhase: 1 }, { at: "L4.end", mugGhost: 0.6 }],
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
      // the hand closes on the mug on "grab", sweeps straight through it on "through" (the mug turns glassy and
      // draws over the hand inside it), rests past it, and pulls back through on "Through solid ceramic"; Pip leans
      // in to reach across the worktop
      actors: [
        pipKitchen(
          [
            // his arm reaches 110: from x -530 the mug (x -670) is out of reach, so he steps up to the worktop first
            { at: "L2.end+0.1", x: PIP_K.x, z: PIP_K.z, motion: "walk", tilt: 0 },
            { at: "L3:grab-0.1", x: PIP_K_AT.x, z: PIP_K_AT.z, yaw: PIP_K.yaw, motion: "idle", expr: "neutral", ease: "out" },
            { at: "L3:through-0.1", tilt: 0 },
            { at: "L3:through+0.3", expr: "shocked", tilt: -16 },
            { at: "L4", expr: "shocked" },
            { at: "L4:Through-0.1", tilt: -16 },
            { at: "L4:Through+0.7", tilt: 0 },
          ],
          {
            hold: {
              at: [MUG[0] + 20, MUG[1], MUG[2]],
              from: "L3:grab",
              until: "L4.end",
              keys: [
                { at: "L3:grab", p: [MUG[0] + 22, MUG[1], MUG[2]] },
                { at: "L3:through-0.1", p: [MUG[0] + 20, MUG[1], MUG[2]] },
                { at: "L3:through+0.45", p: [MUG[0] - 24, MUG[1], MUG[2]] },
                { at: "L4:Through-0.1", p: [MUG[0] - 25, MUG[1], MUG[2]] },
                { at: "L4:Through+0.5", p: [MUG[0] + 22, MUG[1], MUG[2]] },
              ],
            },
          },
        ),
      ],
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
        pipKitchen([{ at: 0, ...PIP_K_AT, pose: "stand", expr: "determined" }, { at: "L0:in", expr: "shocked" }, { at: "L1:floor", pose: "shock", expr: "panicked" }], { hold: { at: [MUG[0], 214, MUG[2]], from: 0, until: "L0:in" } }),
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
        aim("L2-0.05", [300, 380, 120], [-560, 200, 560], { fov: 50, sx: 640, cut: true }),
        aim("L8.end", [260, 370, 160], [-560, 200, 560], { fov: 48, sx: 640 }),
      ],
      actors: [
        {
          id: PIP,
          look: "pip",
          seed: 3,
          keys: [
            { at: 0, x: -560, z: 560, yaw: -140, pose: "landCrouch", expr: "think", motion: "idle" },
            { at: "L0:rule", pose: "stand", expr: "determined" },
            { at: "L0:mostly", pose: "shrug", expr: "smirk" },
            { at: "L1:wall", pose: "point", yaw: -100, expr: "think" },
            { at: "L2:ball", pose: "shrug", yaw: -150, expr: "think" },
            { at: "L2:wave", pose: "wave", expr: "happy" },
            { at: "L3:thin", pose: "knock", yaw: -95, expr: "determined" },
            { at: "L3:through", pose: "reachForward", expr: "awe" },
            { at: "L4:pocket", pose: "think", yaw: -150, expr: "think" },
            { at: "L5:hand", pose: "reachForward", yaw: -170, expr: "think" },
            { at: "L6:zeroes", pose: "holdHead", expr: "shocked" },
            { at: "L7:hundred-0.35", pose: "shock", expr: "shocked", blend: 0.3 },
            { at: "L8:hard", pose: "brace", yaw: -110, expr: "worried" },
            { at: "L8:through", pose: "think", expr: "worried" },
          ],
        },
      ],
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
      { at: "L1:kicks+0.22", ballX: -1077, ballY: 16, ease: "linear" },
      { at: "L1:kicks+0.6", ballX: -835, ballY: 0, ease: "out" },
      { at: "L1:Off-0.22", ballX: -830, ballY: 0 },
      { at: "L1:Off", ballX: -1077, ballY: 26, ease: "linear" },
      { at: "L1:Off+0.38", ballX: -835, ballY: 0, ease: "out" },
      { at: "L1:Off#2-0.22", ballX: -830, ballY: 0 },
      { at: "L1:Off#2", ballX: -1077, ballY: 26, ease: "linear" },
      { at: "L1:Off#2+0.38", ballX: -835, ballY: 0, ease: "out" },
      { at: "L1:gone-0.22", ballX: -830, ballY: 0, ballRing: 0 },
      { at: "L1:gone", ballX: -1100, ballY: 20, ease: "linear" },
      // ... and the third time it sinks INTO the brick (cut by the wall), the wall rippling
      { at: "L1:gone+0.1", ballX: -1170, ballY: 20, ballRing: 0.08, ease: "linear" },
      { at: "L1:gone+1.1", ballRing: 1 },
      { at: "L2", bikeZ: 4400 },
      { at: "L2:lamppost", bikeZ: 1600, bikeRing: 0 },
      { at: "L2:lamppost+1.2", bikeRing: 1 },
      { at: "L2.end", bikeZ: -500 },
    ],
    stage3d: {
      room: "avenue",
      cam: [
        aim(0, [250, 520, -1300], [-100, 260, 2600], { fov: 50 }),
        // side-on to the kick, between the kid and the wall: his face, his leg, the ball and the wall in one frame,
        // no lamppost between the lens and the kick (posts at x -650, z 0 and 1600 are behind him)
        aim("L1-0.05", [-960, 240, 420], [-930, 130, 1340], { fov: 54, cut: true }),
        aim("L2-0.05", [80, 430, 500], [650, 180, 1800], { fov: 44, cut: true }),
        aim("L3-0.05", [300, 440, 1200], [930, 220, 2500], { fov: 46, cut: true }),
        aim("L3.end", [310, 430, 1320], [930, 220, 2500], { fov: 44 }),
      ],
      actors: [
        {
          id: "kid",
          look: "kid",
          seed: 21,
          keys: [
            { at: 0, x: -760, z: 1340, yaw: -90, pose: "stand", expr: "happy", motion: "idle" },
            { at: "L1:kicks-0.2", pose: "kickBack", blend: 0.15 },
            { at: "L1:kicks-0.02", pose: "kick", blend: 0.12 },
            { at: "L1:kicks+0.25", pose: "stand", blend: 0.3 },
            { at: "L1:Off-0.22-0.2", pose: "kickBack", blend: 0.15 },
            { at: "L1:Off-0.22-0.02", pose: "kick", blend: 0.12 },
            { at: "L1:Off-0.22+0.25", pose: "stand", blend: 0.3 },
            { at: "L1:Off#2-0.22-0.2", pose: "kickBack", blend: 0.15 },
            { at: "L1:Off#2-0.22-0.02", pose: "kick", blend: 0.12 },
            { at: "L1:Off#2-0.22+0.25", pose: "stand", blend: 0.3 },
            { at: "L1:gone-0.22-0.2", pose: "kickBack", blend: 0.15 },
            { at: "L1:gone-0.22-0.02", pose: "kick", blend: 0.12 },
            { at: "L1:gone-0.22+0.25", pose: "stand", blend: 0.3 },
            { at: "L1:gone+0.1", pose: "shock", expr: "shocked", blend: 0.2 },
          ],
        },
        // the tiptoers: slow, careful steps along the right pavement
        { id: "t1", look: "office", seed: 31, keys: [{ at: 0, x: 980, z: 2900, yaw: 180, pose: "relaxed", expr: "worried", motion: "walk" }, { at: "end", z: 2350, ease: "linear" }] },
        { id: "t2", look: "jogger", seed: 32, keys: [{ at: 0, x: 860, z: 3400, yaw: 180, pose: "relaxed", expr: "think", motion: "walk" }, { at: "end", z: 2850, ease: "linear" }] },
        { id: "t3", look: "grandpa", seed: 33, keys: [{ at: 0, x: 800, z: 1800, yaw: 0, pose: "relaxed", expr: "deadpan", motion: "walk" }, { at: "end", z: 2250, ease: "linear" }] },
        { id: "t4", look: "crowd", seed: 34, keys: [{ at: 0, x: -900, z: 3100, yaw: 180, pose: "relaxed", expr: "worried", motion: "walk" }, { at: "end", z: 2600, ease: "linear" }] },
      ],
    },
  },
  lean_wall: {
    setProps: { ...AV_DAY, wallPhaseY: 270, wallPhaseZ: 1500 },
    setKeys: [{ at: 0, wallPhase: 0 }, { at: "L0:hard-0.15", wallPhase: 0 }, { at: "L0:hard+0.85", wallPhase: 0.85 }],
    stage3d: {
      room: "avenue",
      cam: [aim(0, [-760, 280, 2150], [-1020, 250, 1450], { fov: 46 }), aim("L0:hard", [-760, 260, 2080], [-1060, 230, 1480], { fov: 46 })],
      actors: [
        {
          id: PIP,
          look: "pip",
          seed: 3,
          until: "L0:hard+0.75",
          // the palm on the wall at chest height (y 300 was out of reach: the hand hung in the air); on "hard" it sinks in
          hold: {
            at: [-1097, 250, 1500],
            from: "L0:lean-0.15",
            until: "L0:hard+0.1",
            keys: [
              { at: "L0:lean-0.15", p: [-1097, 250, 1500] },
              { at: "L0:hard-0.1", p: [-1098, 250, 1500] },
              { at: "L0:hard+0.1", p: [-1128, 246, 1500], ease: "in" },
            ],
          },
          // everything past the wall's face is hidden: head first, then shoulders, chest, legs (lesson 126)
          phase: { p: [-1100, 0, 0], n: [1, 0, 0], from: "L0:hard-0.2" },
          keys: [
            { at: 0, x: -900, z: 700, yaw: 0, pose: "stand", expr: "tired", motion: "run", tilt: 0 },
            { at: "L0:breath-0.2", x: -985, z: 1500, yaw: -90, motion: "idle", ease: "out" },
            { at: "L0:lean", expr: "tired", tilt: 0 },
            { at: "L0:lean+0.4", tilt: -14 },
            { at: "L0:hard-0.1", x: -990, tilt: -14, expr: "shocked", pose: "stand" },
            { at: "L0:hard+0.3", x: -1060, tilt: -48, pose: "reachForward", blend: 0.25, ease: "in" },
            { at: "L0:hard+0.72", x: -1260, tilt: -62, ease: "linear" },
          ],
        },
      ],
    },
  },
  stranger_room: {
    setProps: { morning: 1, stranger: 1, lamp: 0, wallPhaseY: 230, wallPhaseZ: 520 },
    setKeys: [
      { at: 0, paper: 1, wallPhase: 0.02, door: 0 },
      { at: 0.9, wallPhase: 0.85 },
      { at: "L1:lowers-0.2", paper: 1 },
      { at: "L1:newspaper", paper: 0 },
      { at: "L1:agree+0.9", door: 0 },
      { at: "L1:agree+1.4", door: 1 },
    ],
    stage3d: {
      room: "apartment",
      cam: [
        // side-on to him (he lies along x): a body seen end-on reads as legs in the air
        // the wall he comes out of (x 760) and the floor he lands on, side-on to him
        aim(0, [360, 400, -200], [620, 30, 660], { fov: 56 }),
        aim("L1-0.05", [200, 290, 520], [320, 240, 950], { fov: 40, cut: true }),
        aim("L1:agree", [-260, 360, 160], [480, 150, 480], { fov: 54, cut: true }),
      ],
      actors: [
        {
          id: "man",
          look: "dad",
          seed: 14,
          seatY: 92,
          // both hands hold the paper's side edges; they lower with it
          grip: { f: 62, w: 164, y: [{ at: 0, v: 262 }, { at: "L1:lowers-0.2", v: 262 }, { at: "L1:newspaper", v: 152 }] },
          keys: [{ at: 0, x: 320, z: 950, yaw: 180, pose: "sit", expr: "deadpan", motion: "idle" }, { at: "L1:agree", expr: "calm" }],
        },
        {
          id: PIP,
          look: "pip",
          seed: 3,
          bedY: 24,
          // back first OUT of the wall (yaw 90: facing it), cut by its plane so he appears from it; he lands flat,
          // they agree not to mention it, he gets up and heads for the front door (right wall, z 160..360)
          phase: { p: [760, 0, 0], n: [-1, 0, 0], until: 0.5 },
          keys: [
            { at: 0, x: 900, z: 520, yaw: 90, tilt: 20, pose: "shock", expr: "shocked", motion: "idle" },
            { at: 0.32, x: 560, z: 520, yaw: 90, tilt: 90, pose: "relaxed", ease: "in" },
            { at: "L1:agree", tilt: 90, pose: "relaxed", expr: "smirk" },
            { at: "L1:agree+0.55", x: 560, z: 520, tilt: 0, pose: "stand", expr: "smirk", blend: 0.5 },
            { at: "L1:agree+0.7", yaw: 150, motion: "walk" },
            { at: "end", x: 660, z: 300, yaw: 150, motion: "walk", ease: "linear" },
          ],
        },
      ],
    },
  },
  theo_call: {
    setProps: { ...AV_DAY },
    setKeys: [{ at: 0, suitX: -800, suitZ: 6480, suitYaw: 0, suitTilt: 0 }, { at: "L2-0.2", suitZ: 6480 }, { at: "end", suitZ: 4480, ease: "linear" }],
    stage3d: {
      room: "avenue",
      cam: [
        aim(0, [560, 420, 480], [900, 300, 1000], { fov: 44 }),
        aim("L2-0.05", [-775, 300, 3000], [-775, 260, 5600], { fov: 34, cut: true }),
        aim("L3-0.05", [580, 420, 520], [900, 300, 1000], { cut: true }),
        aim("L3:cracking", [700, 430, 900], [0, 270, 2600], { fov: 36, cut: true }),
        aim("end", [690, 420, 1000], [0, 270, 2600], { fov: 30 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, keys: [{ at: 0, x: 900, z: 1000, yaw: 200, pose: "stand", expr: "worried", motion: "idle" }, { at: "L0:rings", pose: "think", expr: "think" }, { at: "L3", pose: "stand", expr: "shocked" }] },
        {
          // "dragging his whole life in one suitcase": the case rolls behind him, his hand on its handle all the way
          id: "npc_a",
          look: "theo",
          seed: 8,
          hold: { anchor: "suitHandle", from: "L2-0.2", until: "end" },
          keys: [{ at: 0, x: -775, z: 6400, yaw: 180, pose: "stand", expr: "worried", motion: "idle" }, { at: "L2-0.2", z: 6400, motion: "run" }, { at: "end", z: 4400, ease: "linear" }],
        },
      ],
    },
  },

  /* ------------------------------------------------------------ THE CRACK (avenue, 3D) */
  the_crack: {
    setProps: { ...AV_DAY, crackX: 0, crackY: 270, crackZ: 2600, ...suitAt(-650, 1750, 30) },
    setKeys: [
      { at: 0, dusk: 0.25, crack: 0.15, crackOpen: 0 },
      { at: "L0:nothing", dusk: 0.6, crack: 1 },
      { at: "L5:stops", dusk: 0.5 },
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
        { id: "npc_a", look: "theo", seed: 8, grip: THEO_GRIP, keys: [{ at: 0, x: -650, z: 1750, yaw: 30, pose: "stand", expr: "shocked", motion: "idle" }] },
      ],
    },
  },

  /* ------------------------------------------------------------ THE TEAR: it opens IN the street (3D) */
  // (EP05 review: the cut to the painted Rift look "doesn't make sense, keep it in the original street"; the tear's
  //  view is clipped to its own jagged shape; the Warden comes OUT of it; never darker than a storm dusk)
  tear: {
    setProps: { ...AV_DAY, crackX: 0, crackY: 270, crackZ: 2600, crack: 1, reachX: -250 },
    setKeys: [
      { at: 0, dusk: 0.5, crackOpen: 0.35, riftSurge: 0, riftCity: 0, riftCitadel: 0, riftEyes: 0, pull: 0 },
      // the case: it goes first, tipping and lifting from "sliding", then flies ahead of him like a kite
      ...DRAG.map((d) => ({ at: d.at, ...kite(dragAt(d.p).x, dragAt(d.p).z, d.yaw, d.k), ease: "linear" as const })),
      { at: "L2:rips", crackOpen: 0.38, riftSurge: 0 },
      { at: "L2:house", crackOpen: 1, riftSurge: 0.8, ease: "out" },
      { at: "L3", riftSurge: 0 },
      { at: "L4:Skyscrapers-0.2", riftCity: 0 },
      { at: "L4:Skyscrapers+0.3", riftCity: 1 },
      { at: "L4:city-0.2", riftCitadel: 0 },
      { at: "L4:city+0.3", riftCitadel: 1 },
      { at: "L5-0.2", riftCity: 1, riftCitadel: 1 },
      { at: "L5+0.3", riftCity: 0, riftCitadel: 0 },
      { at: "L5:turns", pull: 0 },
      { at: "L5:sliding", pull: 0.8 },
      { at: "L7:enormous-0.1", riftEyes: 0, riftSurge: 0 },
      { at: "L7:open", riftEyes: 1, riftSurge: 0.6 },
    ],
    stage3d: {
      room: "avenue",
      cam: [
        aim(0, [720, 320, 700], [0, 420, 2600], { fov: 42 }),
        aim("L2:rips-0.1", [200, 380, -300], [0, 620, 2600], { fov: 52, cut: true }),
        aim("L3-0.05", [150, 500, -200], [0, 650, 2600], { fov: 46, cut: true }),
        aim("L4.end", [120, 520, 150], [0, 680, 2600], { fov: 44 }),
        aim("L5-0.05", [1050, 420, 1150], [-220, 300, 2250], { fov: 52, cut: true }),
        // from his right side: his face, the case and the tear in one frame (never from behind him)
        // (from x 450, z 1650 Pip, bracing at 300, 1500, was a red blob at the left edge: start farther back)
        aim("L6-0.05", [560, 330, 1850], [-440, 230, 1950], { fov: 50, cut: true }),
        aim("L6.end", [520, 320, 1800], [-260, 230, 2250], { fov: 50 }),
        aim("L7-0.05", [100, 470, 200], [0, 700, 2600], { fov: 44, cut: true }),
        aim("L7:open", [80, 520, 600], [0, 760, 2600], { fov: 36, ease: "out" }),
      ],
      actors: [
        {
          id: PIP,
          look: "pip",
          seed: 3,
          keys: [
            { at: 0, x: 300, z: 1500, yaw: -15, pose: "shock", expr: "shocked", motion: "idle" },
            { at: "L1", pose: "stand", expr: "awe" },
            { at: "L5:sliding", pose: "brace", expr: "scared" },
            { at: "L7", z: 1650, ease: "out" },
          ],
        },
        {
          // dragged toward the tear by his suitcase: the case goes first and flies up ahead of him like a kite; he
          // leans back against it, arms out straight, both hands on its handle, heels skidding along the road
          id: "npc_a",
          look: "theo",
          seed: 8,
          grip: THEO_GRIP,
          keys: [
            { at: 0, pose: "stand", expr: "shocked", motion: "idle" },
            ...DRAG.map((d) => ({ at: d.at, ...dragAt(d.p), yaw: d.yaw, tilt: d.tilt, ease: "linear" as const })),
            { at: "L5:sliding", pose: "pull", expr: "scared" },
            { at: "L6", expr: "panicked" },
          ],
        },
      ],
    },
  },

  /* ------------------------------------------------------------ THE SPLIT (still the street) */
  the_split: {
    setProps: { ...AV_DAY, crackX: 0, crackY: 270, crackZ: 2600, crack: 1, crackOpen: 1, reachX: -250, ghostFrom: -0.7 },
    setKeys: [
      { at: 0, dusk: 0.5, riftEyes: 1, riftSurge: 0, pull: 0.6, wardenIn: 0, wardenOut: 0, wardenReach: 0, wardenReel: 0, ghost: -1, ...kite(-250, 2250, 38, 1) },
      // the case flutters on the pull like a kite (his hands stay on its handle: the grip is on the case itself)
      { at: "L0:halfway", ...kite(-250, 2250, 41, 0.94) },
      { at: "L1:Theo", ...kite(-250, 2250, 36, 1) },
      { at: "L2", ...kite(-250, 2250, 40, 0.95) },
      { at: "L0:drags-0.3", riftEyes: 1, wardenIn: 0, wardenOut: 0 },
      { at: "L0:halfway", riftEyes: 0, wardenIn: 1, ease: "out" },
      { at: "L0:halfway+0.5", wardenOut: 0.45, ease: "out" },
      { at: "L1:reaches-0.1", wardenReach: 0 },
      { at: "L1:Theo", wardenReach: 1, ease: "in" },
      { at: "L2", wardenReach: 0.55 },
      { at: "L3:shove", wardenReach: 0.7, ...kite(-250, 2250, 38, 1) },
      // he lets go: the tear swallows the case, tumbling, and it is gone
      { at: "L3:shove+0.5", suitX: -20, suitY: 320, suitZ: 2590, suitTilt: 200, ease: "in" },
      { at: "L3:shove+0.52", suitX: 99999 },
      { at: "L3:tear", wardenReel: 0, riftSurge: 0, ghost: -1 },
      { at: "L3:tear+0.02", riftSurge: 1, ghost: 0 },
      { at: "L3:tear+0.3", wardenReel: 1, wardenReach: 0 },
      { at: "L3:tear+0.6", riftSurge: 0.2 },
      { at: "L3:tear+1.3", ghost: 1 },
      { at: "L4", wardenReel: 0.3 },
      { at: "L5:through-0.3", riftSurge: 0.2 },
      { at: "L5:through", riftSurge: 0.9 },
    ],
    stage3d: {
      room: "avenue",
      cam: [
        aim(0, [300, 380, 300], [0, 620, 2600], { fov: 52 }),
        aim("L0.end", [280, 380, 500], [0, 620, 2600], { fov: 50 }),
        // from Theo's front-right, in front of the tear: his face, the case, the claw. His plain right side is where Pip
        // stands, and Pip's head filled the old shot
        aim("L1-0.05", [520, 330, 1800], [-240, 330, 2280], { fov: 56, cut: true }),
        aim("L2-0.05", [380, 290, 2000], [300, 230, 1500], { fov: 40, cut: true }),
        aim("L3-0.05", [900, 390, 850], [-100, 280, 2200], { fov: 54, cut: true }),
        aim("L3:tear", [880, 380, 950], [-220, 170, 2250], { fov: 52 }),
        aim("L4-0.05", [500, 450, 900], [-50, 500, 2500], { fov: 48, cut: true }),
        aim("L5:through", [300, 480, 700], [-60, 560, 2600], { fov: 42, ease: "out" }),
      ],
      actors: [
        {
          id: "npc_a",
          look: "theo",
          seed: 8,
          grip: { ...THEO_GRIP, until: "L3:shove" },
          keys: [
            { at: 0, x: -250, z: 2250, yaw: 38, pose: "pull", expr: "panicked", tilt: 15, motion: "idle" },
            { at: "L1:Theo", pose: "shock", expr: "panicked" },
            { at: "L3:shove-0.05", x: -250, z: 2250, tilt: 15 },
            { at: "L3:shove+0.35", x: -600, z: 2050, pose: "shock", expr: "shocked", tilt: 25, ease: "out" },
            { at: "L3:shove+0.9", x: -680, z: 2000, yaw: 60, pose: "floorSit", tilt: 0 },
          ],
        },
        {
          id: PIP,
          look: "pip",
          seed: 3,
          bedY: 24,
          keys: [
            { at: 0, x: 300, z: 1650, yaw: -15, pose: "brace", expr: "scared", motion: "idle" },
            { at: "L2", pose: "stand", expr: "worried" },
            { at: "L2:why", expr: "determined" },
            { at: "L3:run-0.1", x: 300, z: 1650, yaw: -33, motion: "run" },
            { at: "L3:shove", x: -150, z: 2180, pose: "reachForward", motion: "run" },
            // straight on into the tear's edge, a hand out
            { at: "L3:tear-0.02", x: -310, z: 2480, yaw: -10, pose: "reachForward", motion: "idle", tilt: 0 },
            // bounced back: flat on his back on the road (relaxed + tilt 90, never the 2D "lie" pose)
            { at: "L3:tear+0.45", x: -200, z: 2120, tilt: 90, pose: "relaxed", expr: "hurt", ease: "out" },
          ],
        },
      ],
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
        aim(0, [-120, 330, 200], [60, 240, 2400], { fov: 46 }),
        aim("L1-0.05", [-260, 330, 2200], [110, 270, 2600], { cut: true }),
        aim("L2-0.05", [-200, 320, 2900], [190, 300, 2600], { cut: true }),
      ],
      actors: [
        {
          id: PIP,
          look: "pip",
          seed: 3,
          hold: { at: [110, 205, 2600], from: "L0:hand-0.3", until: "L1:safe" },
          keys: [
            { at: 0, x: -60, z: 800, yaw: 4, pose: "stand", expr: "determined", motion: "run" },
            { at: "L0:spare", x: 30, z: 2600, yaw: 90, motion: "idle", ease: "out" },
            { at: "L1", expr: "relief" },
            { at: "L2", expr: "calm" },
          ],
        },
        {
          id: "npc_a",
          look: "theo",
          seed: 8,
          hold: { at: [110, 205, 2600], from: "L0:hand", until: "L2" },
          keys: [
            { at: 0, x: 110, z: 1000, yaw: 4, pose: "stand", expr: "worried", motion: "run" },
            { at: "L0:spare", x: 190, z: 2600, yaw: -90, motion: "idle", ease: "out" },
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
