import type { Actor3Spec, At, SceneSpec } from "../engine/types";

/**
 * EP06 staging: rooms, cameras and actors for age-in-reverse.ts, keyed on the spoken words.
 * Marks for every room are in its builder's header (src/stage3d/rooms: flat6 for the flat, seaside, places, landing,
 * avenue). Ages come from the ledger in stories/ep06-age-in-reverse/README.md and are STEPPED (`ages`), never eased:
 * people don't grow on screen, the picture cuts to the next day.
 */
type V = [number, number, number];
type Cam = NonNullable<SceneSpec["stage3d"]>["cam"][number];
type Keys = Actor3Spec["keys"];
type Stage = Pick<SceneSpec, "setProps" | "setKeys" | "stage3d" | "grade" | "fx" | "ambience" | "light" | "dof">;

// a face (a target at head height, y >= 230) is never shot from nearer than this: closer, a head fills the frame
const FACE_MIN = 450;
const HEAD = 120;
/** a camera key at `from` looking at `to`. `sx` puts the target at that screen x (an inset board on the right
 *  keeps the actor on the left: sx ≈ 480). */
const aim = (at: Cam["at"], from0: V, to: V, rest0: Partial<Cam> & { cu?: boolean; sx?: number; /** a detail, not a face: none of the face limits */ raw?: boolean } = {}): Cam => {
  const { cu, sx, raw, ...restIn } = rest0;
  let rest: Partial<Cam> = restIn;
  let from = from0;
  const d0 = Math.hypot(to[0] - from0[0], to[1] - from0[1], to[2] - from0[2]);
  if (!raw && to[1] >= 230 && d0 < FACE_MIN) {
    const k = FACE_MIN / d0;
    from = [to[0] - (to[0] - from0[0]) * k, to[1] - (to[1] - from0[1]) * k, to[2] - (to[2] - from0[2]) * k];
  }
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dz = to[2] - from[2];
  const dist = Math.hypot(dx, dy, dz);
  if (rest.focus !== undefined) rest = { ...rest, focus: Math.round(dist) };
  if (!raw && to[1] >= 230) {
    const fMax = ((cu ? 380 : 290) * dist) / HEAD;
    const fovMin = (2 * Math.atan(960 / fMax) * 180) / Math.PI;
    if ((rest.fov ?? 44) < fovMin) rest = { ...rest, fov: Math.round(Math.min(58, fovMin) * 10) / 10 };
  }
  let yaw = (Math.atan2(dx, dz) * 180) / Math.PI;
  if (sx !== undefined) {
    const f = 960 / Math.tan((((rest.fov ?? 44) * Math.PI) / 180) / 2);
    yaw -= (Math.atan((sx - 960) / f) * 180) / Math.PI;
  }
  const pitch = Math.round(((Math.atan2(-dy, Math.hypot(dx, dz)) * 180) / Math.PI) * 10) / 10;
  return { at, x: Math.round(from[0]), y: Math.round(from[1]), z: Math.round(from[2]), yaw: Math.round(yaw * 10) / 10, pitch, fov: 44, ...rest };
};

/* ------------------------------------------------------------------ stepping a value on a word */
// (0.002 s, not 0.02: at 30 fps a longer ramp sometimes holds a whole frame, and the next shot's props flash up before the cut)
const before = (at: At): At => (typeof at === "number" ? Math.max(0, at - 0.002) : (`${at}-0.002` as At));
/** ages that jump from one to the next exactly on a cut */
const ages = (...s: [At, number][]): { at: At; v: number }[] => s.flatMap(([at, v], i) => (i ? [{ at: before(at), v: s[i - 1][1] }, { at, v }] : [{ at, v }]));
/** set options that jump (a prop appears, a line is drawn) */
const jump = (key: string, ...s: [At, number][]) => ages(...s).map(({ at, v }) => ({ at, [key]: v, ease: "linear" }));

const PIP = "pip";
const THEO = "npc_a"; // theo_old speaks through the same actor
const MRS_O = "npc_b";

/* ================================================================== the flat */
const DAY = { ep6: 1, tod: "day" };
const MORNING = { ep6: 1, morning: 1 };
const NIGHT = { ep6: 1, tod: "night", lamp: 0.65, pend: 1 };
// the two chairs, the faces above them
const PIP_AT = { x: -122, z: 615, yaw: -90 };
const THEO_AT = { x: -478, z: 615, yaw: 90 };
/** Pip on his chair; `age` sets the height of everything */
/** both hands on the table on Pip's own side of the red mug (flat6 `mugP`): reaching past it leaves the hands cut off from the arms */
const BY_MUG = { at: [-168, 158, 588] as V, other: [-170, 158, 646] as V, from: -1 };
const pipSits = (age: Actor3Spec["age"], keys: Keys = [], extra: Partial<Actor3Spec> = {}): Actor3Spec => ({
  id: PIP, look: "pip", seed: 3, age, seatY: 86, keys: [{ at: 0, ...PIP_AT, pose: "sitTable", expr: "neutral", motion: "idle" }, ...keys], ...extra,
});
const theoSits = (age: Actor3Spec["age"], look: Actor3Spec["look"], keys: Keys = [], extra: Partial<Actor3Spec> = {}): Actor3Spec => ({
  id: THEO, look, seed: 5, age, seatY: 86, keys: [{ at: 0, ...THEO_AT, pose: "sitTable", expr: "calm", motion: "idle" }, ...keys], ...extra,
});
// aimed a little under the middle of the head, so it sits above the captions
const PIP_HEAD: V = [-128, 234, 615]; // grown up, seated
const KID_HEAD: V = [-128, 190, 615]; // at eight, seated
const THEO_HEAD: V = [-470, 234, 615];
const onPip = (at: At, o: Parameters<typeof aim>[3] = {}, to: V = PIP_HEAD): Cam => aim(at, [-440, 280, 300], to, { fov: 40, ...o });
const onTheo = (at: At, o: Parameters<typeof aim>[3] = {}, to: V = THEO_HEAD): Cam => aim(at, [-150, 285, 310], to, { fov: 40, ...o });
const onKid = (at: At, o: Parameters<typeof aim>[3] = {}): Cam => aim(at, [-430, 285, 300], KID_HEAD, { fov: 38, ...o });
const twoShot = (at: At, o: Parameters<typeof aim>[3] = {}): Cam => aim(at, [-300, 300, 40], [-300, 190, 615], { fov: 52, ...o });
/** the first frame of the episode, and again the morning Pip finds out: a small boy on a grown-up chair */
// (framed clear of Theo's side of the table: he is asleep there, and the first frame must not show it)
const FIRST: [V, V] = [[-222, 176, 84], [-122, 120, 615]];
/** the marked door frame */
const FRAME_AT = { x: -712, z: 210, yaw: 90 };

/* ================================================================== the sea house */
const SEA_BED = { x: -290, z: 640, yaw: 180, tilt: 74 };
const SEA_FRAME = { x: 432, z: 360, yaw: -90 };
const SEA_PHONE = { x: 385, z: 235, yaw: -120 };

const AVENUE = { day: 1, cars: 1, bus: 1, tee: 1 };

/* ------------------------------------------------------------------ standing still between two places
 * x, z and yaw ease over the WHOLE gap between two keys, so "stands here; on this word he is there" came out as a
 * slow slide or a six-second turn. `poised` holds every actor where they are until the word: on a camera cut the new
 * place is simply there, otherwise the body turns in TURN seconds. Walking and running keep their keyed path, but a
 * walk starts where the motion starts, not back at the last key. scripts/stage-audit.mjs lists what is left.
 * A scene's first pose is there on its first frame: the engine blends every pose in over 0.5 s, the first one from
 * "stand", so a sitter was seen sitting down at the start of every scene. A key before the scene starts ends that.
 * The same for a hand: a hold from 0 takes 0.25 s to arrive. */
const TURN = 0.3;
const split = (at: At): [string, number] => {
  if (typeof at === "number") return ["", at];
  const m = /^(.*?)((?:[+-][\d.]+)*)$/.exec(at)!;
  return [m[1], (m[2].match(/[+-][\d.]+/g) ?? []).reduce((a, q) => a + Number(q), 0)];
};
const back = (at: At, s: number): At => (typeof at === "number" ? Math.max(0, at - s) : (`${at}-${s}` as At));
const poised = (st: Stage): Stage => {
  if (!st.stage3d?.actors) return st;
  const cuts = st.stage3d.cam.filter((k) => k.cut).map((k) => k.at);
  const cutAt = (at: At) => {
    const [b, o] = split(at);
    return cuts.find((c) => { const [cb, co] = split(c); return cb === b && Math.abs(co - o) <= 0.2; });
  };
  const actors = st.stage3d.actors.map((a) => {
    const now: { x?: number; z?: number; yaw?: number } = {};
    let motion: string | undefined;
    let walkFrom: At | null = null; // a walk that has begun since the last keyed place
    const keys: Keys = [];
    for (const k of a.keys) {
      const moves = k.x !== undefined || k.z !== undefined || k.yaw !== undefined;
      const first = now.x === undefined && now.yaw === undefined;
      const walking = motion === "walk" || motion === "run";
      if (moves && !first) {
        const held = { ...(k.x !== undefined && now.x !== undefined ? { x: now.x } : {}), ...(k.z !== undefined && now.z !== undefined ? { z: now.z } : {}), ...(k.yaw !== undefined && now.yaw !== undefined ? { yaw: now.yaw } : {}) };
        const cut = cutAt(k.at);
        if (!walking && cut !== undefined) {
          const { x, z, yaw, ...rest } = k;
          keys.push({ at: back(cut, 0.02), ...held }, { ...rest, at: cut, jump: true, ...(x !== undefined ? { x } : {}), ...(z !== undefined ? { z } : {}), ...(yaw !== undefined ? { yaw } : {}) });
        } else if (!walking) keys.push({ at: back(k.at, TURN), ...held }, k);
        else {
          if (walkFrom !== null) keys.splice(keys.findIndex((q) => q.at === walkFrom) + 1, 0, { at: walkFrom, ...held });
          keys.push(k);
        }
        walkFrom = null;
      } else keys.push(k);
      if (k.motion) {
        if ((k.motion === "walk" || k.motion === "run") && !walking && !moves && !first) walkFrom = k.at;
        motion = k.motion;
      }
      if (k.x !== undefined) now.x = k.x;
      if (k.z !== undefined) now.z = k.z;
      if (k.yaw !== undefined) now.yaw = k.yaw;
    }
    const p0 = a.keys[0]?.pose;
    const hold = a.hold?.from === 0 ? { ...a.hold, from: -1 } : a.hold;
    return { ...a, ...(hold ? { hold } : {}), keys: p0 && a.keys[0].at === 0 ? [{ at: -1, pose: p0 }, ...keys] : keys };
  });
  return { ...st, stage3d: { ...st.stage3d, actors } };
};

const STAGED: Record<string, Stage> = {
  /* ------------------------------------------------------------ COLD OPEN: Monday, eight years old */
  cold_open: {
    setProps: { ...MORNING, mugP: 1, mugT: 1, letter: 1 },
    setKeys: jump("relics", [0, 0], ["L2-0.05", 1], ["L3-0.05", 0]), // on the cut itself, not on the word
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, ...FIRST, { fov: 50 }),
        aim("L0:feet-0.15", [-186, 92, 285], [-152, 34, 615], { fov: 42, cut: true }),
        aim("L0.end+0.7", [-184, 88, 305], [-152, 32, 615], { fov: 40 }),
        // same chair, same lens: only the person on it changes
        aim("L1-0.05", [-430, 250, 170], [-146, 176, 615], { fov: 40, cut: true }),
        aim("L1.end+0.7", [-425, 247, 182], [-146, 172, 615], { fov: 39 }),
        aim("L2-0.05", [-168, 330, 560], [-318, 150, 566], { fov: 34, cut: true }),
        aim("L2:knee-0.2", [-190, 290, 618], [-322, 156, 615], { fov: 34, cut: true }),
        aim("L2:driving-0.2", [-190, 300, 662], [-322, 150, 660], { fov: 32, cut: true }),
        aim("L3-0.05", [-430, 285, 300], KID_HEAD, { fov: 38, cut: true }),
        aim("L3:eight#2-0.25", [-222, 180, 20], [-118, 122, 615], { fov: 50, cut: true }),
        aim("L4-0.05", [-452, 282, 320], KID_HEAD, { fov: 37, cut: true }),
        aim("L4.end+0.4", [-425, 276, 350], KID_HEAD, { fov: 33 }),
      ],
      actors: [
        pipSits(ages([0, 8], ["L1-0.05", 30], ["L1:midnight", 22], ["L1:body", 16], ["L1:back", 12], ["L1:whole", 10], ["L2-0.05", 8]), [
          { at: 0, motion: "swing", pose: "sit", expr: "neutral" },
          { at: "L0:feet", expr: "shocked" },
          { at: "L1-0.05", motion: "idle", expr: "calm" },
          { at: "L1:midnight", expr: "happy" },
          { at: "L1:body", expr: "shocked" },
          { at: "L1:back", motion: "swing", expr: "worried" },
          { at: "L2", pose: "sit" },
          { at: "L3", expr: "worried" },
          { at: "L3:mornings", expr: "scared" },
          { at: "L4", expr: "think" },
          { at: "L4:somewhere", expr: "worried" },
        ]),
      ],
    },
  },

  /* ------------------------------------------------------------ Friday night: thirty */
  birthday: {
    setProps: { ...NIGHT, cake: 1, flames: 1, duffel: 1, blanket: 1, hour: 23.8, capHook: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        twoShot(0),
        twoShot("L0.end+0.4", { fov: 48 }),
        aim("L1-0.05", [-215, 268, 400], [-300, 172, 615], { fov: 34, cut: true }),
        aim("L1.end+0.5", [-235, 258, 420], [-300, 174, 615], { fov: 30 }),
        aim("L2-0.05", [-150, 285, 310], THEO_HEAD, { fov: 40, cut: true }),
        aim("L2:flat-0.2", [-60, 300, 380], [290, 96, 930], { fov: 48, cut: true }),
        aim("L2:sofa+0.6", [-40, 294, 405], [300, 96, 930], { fov: 45 }),
        onTheo("L2:For-0.15", { cut: true, fov: 38 }),
        aim("L3-0.05", [180, 300, 200], [-300, 200, 615], { fov: 44, cut: true }),
        onPip("L3:every-0.35", { cut: true }),
      ],
      actors: [
        pipSits(30, [{ at: 0, expr: "sad" }, { at: "L0:badly-0.2", expr: "tired" }, { at: "L1", expr: "deadpan" }, { at: "L3", expr: "sideEye" }, { at: "L3:every", expr: "deadpan" }]),
        theoSits(30, "theoBare", [{ at: 0, expr: "happy" }, { at: "L2", expr: "smug" }, { at: "L2:For", expr: "smirk" }, { at: "L3", pose: "sitPoint", expr: "happy" }, { at: "L3:He", pose: "sitTable" }, { at: "L3:every", pose: "sitPoint" }]),
      ],
    },
  },
  railings: {
    setProps: {},
    stage3d: {
      room: "school",
      cam: [
        aim(0, [420, 250, -900], [50, 175, 60], { fov: 50 }),
        aim("L0:This-0.1", [375, 235, -760], [50, 170, 60], { fov: 48 }),
        aim("L0:This", [-110, 192, -360], [14, 142, 0], { fov: 42, cut: true }),
        aim("L0:head", [-100, 188, -335], [14, 144, 0], { fov: 38 }),
        aim("L0:I-0.15", [30, 196, -450], [42, 144, 20], { fov: 42, cut: true }),
        aim("L0.end+0.6", [30, 192, -420], [42, 146, 20], { fov: 40 }),
      ],
      actors: [
        { id: "small_pip", look: "pip", seed: 3, age: 6, stuck: { p: [0, 0, 0], n: [0, 0, -1] }, grip: { f: 22, y: 118, w: 68 }, keys: [{ at: 0, x: 0, z: 30, yaw: 180, pose: "stuckBars", expr: "shocked", motion: "idle" }, { at: "L0:stuck", expr: "scared", motion: "tremble" },
          // two tugs: the head comes back as far as the bars and no further
          { at: "L0:stuck+0.3", z: 38, ease: "in" }, { at: "L0:stuck+0.62", z: 30 }, { at: "L0:stuck+0.94", z: 39, ease: "in" }, { at: "L0:stuck+1.26", z: 30 },
          { at: "L0:I", motion: "idle", expr: "worried" }, { at: "L0:butter", expr: "awe" }] },
        {
          id: "small_theo", look: "theoBoy", seed: 8, age: 6, handed: -1, carry: [{ kind: "butter", from: "L0:I-0.2" }],
          hold: { at: [64, 118, 22], from: "L0:butter-0.1" },
          keys: [
            { at: 0, x: 215, z: 420, yaw: 215, pose: "stand", expr: "happy", motion: "idle" },
            // (a step along on the cut, so no bar crosses his face in either shot)
            { at: "L0:This", x: 270, z: 420, expr: "shocked" },
            { at: "L0:I-0.2", x: 350, z: 195, yaw: -120, pose: "reachForward", motion: "walk", expr: "determined" },
            { at: "L0:butter", x: 76, z: 68, yaw: -145, motion: "idle", ease: "out" },
            { at: "L0.end", expr: "happy" },
          ],
        },
      ],
    },
  },
  offer: {
    setProps: { ...NIGHT, cake: 1, duffel: 1, blanket: 1, capHook: 1 },
    setKeys: [
      { at: 0, flames: 1, smoke: 0, hour: 23.97, pend: 1 },
      { at: "L2:lean", hour: 23.985 },
      { at: "L2:all-0.12", flames: 1, smoke: 0, hour: 24, pend: 1 },
      { at: "L2:all", flames: 0, smoke: 1 },
      { at: "L2:all+0.5", pend: 0.55 },
    ],
    stage3d: {
      room: "apartment",
      cam: [
        onPip(0),
        aim("L0:ten-0.1", [-390, 262, 330], PIP_HEAD, { fov: 38 }),
        onTheo("L1-0.1", { cut: true }),
        onTheo("L1.end", { fov: 37 }),
        aim("L2-0.1", [-300, 256, 50], [-300, 208, 615], { fov: 50, cut: true }),
        aim("L2:And-0.1", [-300, 246, 90], [-300, 206, 615], { fov: 49 }),
        aim("L2:all-0.25", [-248, 232, 470], [-300, 178, 615], { fov: 44, cut: true }),
        twoShot("L2:by-0.1", { cut: true, fov: 46 }),
      ],
      actors: [
        pipSits(30, [
          { at: 0, expr: "tired" }, { at: "L0:ten", pose: "sit", expr: "sad" }, { at: "L0:anybody", expr: "sideEye" }, { at: "L1", pose: "sitTable", expr: "deadpan" },
          { at: "L2", tilt: 0, expr: "determined" }, { at: "L2:blow", tilt: -14 }, { at: "L2:all", tilt: -14, expr: "shocked" }, { at: "L2:all+0.7", tilt: 2 },
        ]),
        theoSits(30, "theoBare", [{ at: 0, expr: "smirk" }, { at: "L1", expr: "smug" }, { at: "L1:good", expr: "happy" }, { at: "L2", expr: "happy" }, { at: "L2:all+0.1", expr: "shocked" }]),
      ],
    },
  },
  rule: {
    setProps: { ...NIGHT, lamp: 0.3, pend: 0, hour: 0.1, cake: 1, flames: 0 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-320, 270, 560], [-40, 250, 1070], { fov: 50, sx: 330 }),
        aim("L0.end+0.5", [-310, 268, 575], [-40, 250, 1070], { fov: 49, sx: 330 }),
        aim("L1-0.05", [-330, 285, 640], [-40, 290, 1070], { fov: 42, cut: true }),
        aim("L1:memories-0.2", [-250, 290, 720], [-40, 300, 1070], { fov: 40, cut: true }),
        aim("L2-0.05", [360, 300, 480], [-40, 250, 1070], { fov: 46, cut: true }),
        aim("L2.end+0.5", [330, 300, 520], [-40, 262, 1070], { fov: 42 }),
      ],
      actors: [
        {
          id: PIP, look: "pip", seed: 3, age: 30,
          carry: [{ kind: "phone", until: "L1" }],
          keys: [
            { at: 0, x: -40, z: 1070, yaw: 205, pose: "phoneRead", expr: "shocked", motion: "idle" },
            { at: "L1", pose: "think", expr: "think" },
            { at: "L1:memories", pose: "holdHead", expr: "worried", yaw: 188 },
            { at: "L2", pose: "stand", expr: "worried", yaw: 150 },
            { at: "L2:zero", expr: "scared", pose: "shock" },
          ],
        },
      ],
    },
  },

  /* ------------------------------------------------------------ Monday 27, Thursday 24 */
  clinic: {
    setProps: {},
    setKeys: [...jump("tube", [0, 0], ["L1-0.05", 1], ["L2-0.05", 0]), ...jump("sheet", [0, 0], ["L2-0.05", 1])],
    stage3d: {
      room: "clinic",
      cam: [
        aim(0, [-310, 300, 30], [60, 190, 680], { fov: 54 }),
        aim("L0:You-0.1", [-285, 296, 80], [60, 195, 680], { fov: 50 }),
        aim("L0:You#2-0.1", [-200, 285, 560], [90, 268, 520], { fov: 42, cut: true }),
        aim("L1-0.05", [-270, 290, 543], [80, 240, 826], { fov: 42, cut: true }),
        aim("L1:It-0.15", [34, 250, 520], [20, 172, 690], { fov: 40, cut: true }),
        aim("L1.end+0.5", [30, 244, 535], [18, 172, 690], { fov: 34 }),
        aim("L2-0.05", [-270, 290, 543], [80, 240, 826], { fov: 42, cut: true }),
        aim("L2:It-0.15", [80, 350, 530], [82, 150, 652], { fov: 46, cut: true }),
        aim("L2.end+0.5", [80, 330, 545], [82, 150, 652], { fov: 42 }),
      ],
      actors: [
        { id: "doctor", look: "doctor", seed: 12, seatY: 86, keys: [{ at: 0, x: 80, z: 826, yaw: 180, pose: "sitTable", expr: "calm", motion: "idle" }, { at: "L1", expr: "think" }, { at: "L2", expr: "think" }, { at: "L2:twenty-seven", expr: "shocked" }] },
        { id: PIP, look: "pip", seed: 3, age: 27, seatY: 86, until: "L2-0.05", keys: [{ at: 0, x: 90, z: 520, yaw: 0, pose: "sitTable", expr: "worried", motion: "idle" }, { at: "L0:You#2", expr: "worried", yaw: -40 }, { at: "L1", expr: "think", yaw: 0 }] },
      ],
    },
  },
  result: {
    setProps: { ...DAY, hair: 1, mugP: 1, capHook: 1, duffel: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-70, 290, 640], [-520, 250, 1010], { fov: 46 }),
        aim("L0:twenty-four-0.2", [-130, 288, 680], [-510, 268, 985], { fov: 42 }),
        aim("L1-0.05", [-250, 285, 560], [-500, 285, 960], { fov: 42, cut: true }),
        aim("L1:She#3-0.15", [-110, 290, 900], [-500, 285, 960], { fov: 40, cut: true }),
        aim("L2-0.05", [-345, 284, 1030], [-606, 268, 1035], { fov: 52, cut: true }),
        aim("L2.end+0.5", [-375, 282, 1036], [-606, 269, 1040], { fov: 47 }),
      ],
      actors: [
        {
          id: PIP, look: "pip", seed: 3, age: 24, carry: [{ kind: "phone" }],
          keys: [{ at: 0, x: -500, z: 960, yaw: 125, pose: "phoneEar", expr: "happy", motion: "idle" }, { at: "L0:twenty-four", expr: "shocked" }, { at: "L1", expr: "worried" }, { at: "L1:She#3", expr: "think", yaw: 100 }],
        },
      ],
    },
  },

  /* ------------------------------------------------------------ the best week: 23, 22 */
  stairs: {
    setProps: { bowl: 0, door: 0 },
    stage3d: {
      room: "landing",
      cam: [
        // his legs, three steps at a stride, then he lands in front of the lens
        aim(0, [-60, 230, 330], [352, 322, 760], { fov: 42 }),
        aim(0.5, [-70, 225, 310], [350, 240, 630], { fov: 42, ease: "linear" }),
        aim(1.0, [-80, 220, 280], [346, 180, 490], { fov: 42, ease: "linear" }),
        aim(1.5, [-90, 216, 240], [336, 130, 380], { fov: 44, ease: "linear" }),
        aim(2.0, [-100, 214, 180], [310, 150, 270], { fov: 52, ease: "out" }),
        aim("L0:felt-0.2", [10, 250, -330], [240, 215, 250], { fov: 52, cut: true }),
        aim("L0.end+0.4", [30, 250, -300], [240, 220, 250], { fov: 50 }),
        aim("L1-0.05", [60, 130, -130], [250, 62, 250], { fov: 44, cut: true }),
        aim("L1:You-0.15", [-150, 260, -220], [230, 250, 250], { fov: 42, cut: true }),
      ],
      actors: [
        {
          id: PIP, look: "pip", seed: 3, age: 23,
          ground: [
            // two or three steps at a stride: down on a step, up over the next ones
            { at: 0, v: 270 }, { at: 0.24, v: 262 }, { at: 0.45, v: 180 }, { at: 0.72, v: 178 }, { at: 0.95, v: 120 }, { at: 1.2, v: 116 }, { at: 1.45, v: 60 }, { at: 1.72, v: 54 }, { at: 1.95, v: 0 },
          ],
          keys: [
            { at: 0, x: 352, z: 780, yaw: 180, pose: "stand", expr: "happy", motion: "run" },
            { at: 1.45, x: 340, z: 380, ease: "linear" },
            { at: 1.95, x: 310, z: 262, pose: "landCrouch", ease: "linear", blend: 0.2, motion: "idle" },
            { at: "L0:felt-0.2", x: 240, z: 250, pose: "stand", expr: "happy", yaw: 137 },
            { at: "L0:good", pose: "celebrate" },
            { at: "L1-0.05", pose: "kickBack", expr: "happy", blend: 0.25, yaw: 118 },
            { at: "L1:clicking-0.25", pose: "kick", blend: 0.2 },
            { at: "L1:clicking+0.2", pose: "kickBack", blend: 0.2 },
            { at: "L1:You-0.15", pose: "reachUp", expr: "relief", yaw: 150 },
            { at: "L1:cat", pose: "relaxed", expr: "smug" },
          ],
        },
      ],
    },
  },
  beat_bus: {
    setProps: { ...AVENUE },
    setKeys: [
      { at: 0, busZ: 2350 },
      { at: "L0:before", busZ: 3380, ease: "linear" },
      { at: "L1-0.06", busZ: 3640, ease: "out" },
      { at: "L1-0.05", busZ: 3990 },
    ],
    stage3d: {
      room: "avenue",
      cam: [
        aim(0, [540, 250, 4550], [790, 190, 3000], { fov: 24 }),
        aim("L0:stop-0.15", [540, 262, 4600], [830, 195, 3900], { fov: 44, ease: "linear" }),
        aim("L0:stop-0.1", [640, 278, 4450], [826, 226, 4000], { fov: 46, cut: true }),
        aim("L0.end+0.6", [650, 276, 4425], [826, 236, 4000], { fov: 44 }),
        aim("L1-0.05", [1010, 285, 3300], [760, 232, 3800], { fov: 50, cut: true }),
        aim("L1:knee-0.2", [930, 150, 3440], [700, 92, 3810], { fov: 46, cut: true }),
        aim("L1:You-0.1", [1010, 290, 3330], [785, 235, 3800], { fov: 48, cut: true }),
      ],
      actors: [
        {
          id: PIP, look: "pip", seed: 3, age: 23,
          hold: { at: [762, 214, 4004], from: "L0:stop-0.05", until: "L1-0.05" },
          keys: [
            { at: 0, x: 800, z: 2650, yaw: 0, pose: "stand", expr: "determined", motion: "run" },
            { at: "L0:stop-0.1", x: 850, z: 3998, ease: "linear", motion: "idle", expr: "happy", yaw: -20 },
            { at: "L0:before", expr: "smug" },
            { at: "L1-0.05", x: 872, z: 3836, yaw: -110, pose: "relaxed", expr: "happy" },
            { at: "L1:You", pose: "point", expr: "smug" },
            { at: "L1:old", pose: "shrug", expr: "happy" },
          ],
        },
        {
          id: THEO, look: "theoWork", seed: 5, age: 37, from: "L1-0.05",
          keys: [
            { at: "L1-0.05", x: 640, z: 3800, yaw: 90, pose: "stand", expr: "deadpan", motion: "walk" },
            { at: "L1:knee-0.1", x: 690, z: 3800, motion: "idle" },
            { at: "L1:click-0.15", pose: "kneeGrab", expr: "hurt", blend: 0.2 },
            { at: "L1:You", pose: "achyBack", expr: "sideEye" },
            { at: "L1:old", expr: "cross", pose: "stand" },
          ],
        },
      ],
    },
  },
  coast_day: {
    setProps: { ...NIGHT, lamp: 0.5, pend: 0, duffel: 1, mugT: 1 },
    setKeys: [
      ...jump("capHook", [0, 1], ["L0:drives", 0]),
      ...jump("coachSign", [0, 1], ["L0:party", 0]),
      { at: 0, hour: 5, door: 0 },
      { at: "L0:coach", door: 0 },
      { at: "L0:coast-0.1", door: 1 },
      { at: "L0:He's", door: 1 },
      { at: "L0:gone", door: 0 },
      { at: "L1-0.06", hour: 5, lamp: 0.5, pend: 0 },
      { at: "L1-0.05", hour: 21, lamp: 0.75, pend: 1 },
    ],
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [180, 290, 250], [690, 250, 420], { fov: 46 }),
        aim("L0:party", [200, 290, 260], [700, 250, 390], { fov: 44 }),
        aim("L0:coast-0.1", [60, 300, 330], [760, 220, 262], { fov: 48, cut: true }),
        aim("L0:He's-0.1", [380, 325, 300], [752, 322, 440], { fov: 34, cut: true }),
        aim("L0.end+0.7", [405, 325, 310], [752, 322, 435], { fov: 32 }),
        aim("L1-0.05", [-200, 235, -20], [0, 205, 480], { fov: 58, cut: true }),
        aim("L1:boast-0.2", [-230, 150, 60], [10, 124, 480], { fov: 56, cut: true }),
      ],
      actors: [
        {
          id: THEO, look: "theoWorkBare", seed: 5, age: 38, until: "L0:drives",
          hold: { at: [730, 324, 430], from: "L0:Theo", until: "L0:drives+0.4" },
          keys: [{ at: 0, x: 600, z: 330, yaw: 70, pose: "stand", expr: "tired", motion: "walk" }, { at: "L0:Theo", x: 674, z: 424, motion: "idle", ease: "out" }],
        },
        {
          id: THEO, look: "theoWork", seed: 5, age: 38, from: "L0:drives", until: "L0:gone+0.1",
          keys: [
            { at: 0, x: 674, z: 424, yaw: 70, pose: "stand", expr: "calm", motion: "idle" },
            { at: "L0:drives", pose: "stand" },
            { at: "L0:coach", yaw: 130, motion: "walk", x: 674, z: 424 },
            { at: "L0:coast", x: 700, z: 275, yaw: 100 },
            { at: "L0:He's+0.2", x: 900, z: 262, yaw: 90, ease: "linear" },
          ],
        },
        {
          id: PIP, look: "pip", seed: 3, age: 22, from: "L1-0.05", carry: [{ kind: "phone" }],
          keys: [{ at: 0, x: -10, z: 480, yaw: 205, pose: "phoneEar", expr: "happy", motion: "idle" }, { at: "L1:boast-0.35", pose: "pistol", expr: "smug", blend: 0.6, yaw: 136 }],
        },
      ],
    },
  },
  sunday: {
    setProps: { ...MORNING, mugP: 1, duffel: 1 },
    setKeys: jump("capHook", [0, 0], ["L1-0.05", 1]),
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-330, 280, 190], [-110, 210, 600], { fov: 48 }),
        aim("L0:knee-0.3", [-280, 170, 130], [-60, 106, 560], { fov: 48, cut: true }),
        aim("L0:You're-0.1", [-330, 285, 200], [-60, 262, 560], { fov: 42, cut: true }),
        aim("L0:up+0.5", [-290, 280, 240], [-60, 262, 560], { fov: 40 }),
        aim("L1-0.05", [420, 325, 300], [748, 330, 430], { fov: 36, cut: true }),
        aim("L1:and-0.15", [-260, 270, 140], [60, 205, 600], { fov: 50, cut: true }),
      ],
      actors: [
        pipSits(23, [], { until: "L0:knee-0.3", hold: BY_MUG }),
        // on their feet from the cut (no seatY: a standing body is sorted in front of the chair behind it)
        {
          id: PIP, look: "pip", seed: 3, age: 23, from: "L0:knee-0.3", until: "L1-0.05",
          keys: [
            { at: 0, x: -62, z: 560, yaw: 128, pose: "stand", expr: "neutral", motion: "idle" },
            { at: "L0:hurts-0.1", pose: "kneeGrab", expr: "hurt", blend: 0.2 },
            { at: "L0:You're-0.1", pose: "holdHead", expr: "worried", yaw: 196 },
            { at: "L0:up", pose: "shock", expr: "shocked" },
          ],
        },
        {
          id: PIP, look: "pip", seed: 3, age: 22, from: "L1-0.05",
          keys: [{ at: 0, x: -60, z: 520, yaw: 90, pose: "stand", expr: "happy", motion: "run" }, { at: "L1:and-0.15", x: -60, z: 520 }, { at: "L1.end", x: 300, z: 560, yaw: 80, ease: "linear" }, { at: "L1.end+0.1", motion: "idle", pose: "celebrate" }],
        },
      ],
    },
  },
  twenty_two: {
    setProps: { ...AVENUE, busZ: 7300 },
    // a car goes by along the cross street while the wide shot looks that way
    setKeys: [{ at: 0, crossX: 2500, crossDir: -1 }, { at: "L0:eight", crossX: -1700, ease: "linear" }],
    stage3d: {
      room: "avenue",
      cam: [
        // wide, from the road: Pip strolls on the left, and the street runs up to the houses where it turns left and right
        // (tilted so the far roofs and a strip of sky show, and the shop sign sits below the AGE label, not behind it)
        aim(0, [250, 300, 1060], [430, 300, 130], { fov: 64 }),
        aim("L0:eight-0.2", [250, 300, 1540], [430, 300, 610], { fov: 62, ease: "linear" }),
        // close, Pip left of the middle, so the end of the street stays in the picture
        aim("L0:eight-0.15", [802, 255, 1365], [722, 232, 635], { fov: 46, cut: true }),
        aim("L1-0.06", [802, 255, 1835], [722, 232, 1105], { fov: 45, ease: "linear" }),
        aim("L1-0.05", [520, 190, 220], [830, 205, 820], { fov: 46, cut: true }),
        aim("L1:here", [600, 215, 330], [830, 235, 820], { fov: 42 }),
      ],
      actors: [
        {
          id: PIP, look: "pip", seed: 3, age: 22,
          keys: [
            { at: 0, x: 802, z: 150, yaw: 0, pose: "relaxed", expr: "happy", motion: "walk" },
            { at: "L0:eight", expr: "smug" },
            { at: "L1-0.051", x: 802, z: 1110, yaw: 0, ease: "linear" },
            { at: "L1-0.05", jump: true, x: 830, z: 820, yaw: 205, motion: "idle", pose: "relaxed", expr: "calm" },
            { at: "L1:stop#2", pose: "armsOut", expr: "happy" },
          ],
        },
        { id: "w1", look: "office", seed: 31, keys: [{ at: 0, x: 960, z: 3400, yaw: 180, pose: "relaxed", expr: "neutral", motion: "walk" }, { at: "end", z: 2300, ease: "linear" }] },
        { id: "w2", look: "jogger", seed: 32, keys: [{ at: 0, x: -880, z: 400, yaw: 0, pose: "relaxed", expr: "happy", motion: "run" }, { at: "end", z: 2600, ease: "linear" }] },
      ],
    },
  },

  /* ------------------------------------------------------------ under eighteen: 17, 15 */
  shop: {
    setProps: {},
    setKeys: [
      { at: 0, card: 0, bottle: 0 },
      { at: "L0:driving", card: 0 },
      { at: "L0:licence", card: 1 },
      { at: "L1:face", bottle: 0 },
      { at: "L1:seventeen", bottle: 1 },
    ],
    stage3d: {
      room: "shop",
      cam: [
        aim(0, [-360, 300, 210], [40, 215, 700], { fov: 54 }),
        aim("L0:wine-0.1", [-330, 295, 240], [40, 215, 700], { fov: 50 }),
        aim("L0:own-0.1", [-150, 290, 470], [44, 238, 810], { fov: 46, cut: true }),
        aim("L1-0.05", [-24, 305, 560], [2, 190, 702], { fov: 40, cut: true }),
        aim("L1:Your-0.1", [-180, 285, 1010], [10, 262, 560], { fov: 44, cut: true }),
        aim("L1.end", [-165, 280, 985], [10, 262, 560], { fov: 41 }),
      ],
      actors: [
        { id: "keeper", look: "shopkeeper", seed: 14, keys: [{ at: 0, x: 40, z: 810, yaw: 180, pose: "stand", expr: "calm", motion: "idle" }, { at: "L0:can't", expr: "sideEye" }, { at: "L0:licence", expr: "think" }, { at: "L1:face", pose: "reachForward", expr: "deadpan" }] },
        { id: PIP, look: "pip", seed: 3, age: 17, keys: [{ at: 0, x: 10, z: 560, yaw: 0, pose: "stand", expr: "smug", motion: "idle" }, { at: "L0:driving", pose: "reachForward" }, { at: "L1-0.06", pose: "stand", expr: "happy" }, { at: "L1-0.055", pose: "stand" }, { at: "L1:face", expr: "worried" }, { at: "L1:seventeen", expr: "cross" }] },
      ],
    },
  },
  lease: {
    setProps: { ...DAY, lease: 1, duffel: 1 },
    setKeys: jump("relics", [0, 0], ["L1-0.05", 1]),
    stage3d: {
      room: "apartment",
      cam: [
        // low enough for the hand and the dotted line to clear the captions
        aim(0, [-450, 292, 300], [-158, 196, 612], { fov: 48 }),
        aim("L0:At-0.1", [-432, 288, 326], [-158, 198, 612], { fov: 45 }),
        aim("L0:At", [-96, 330, 590], [-222, 150, 612], { fov: 42, cut: true }),
        aim("L0.end+0.6", [-108, 310, 594], [-212, 150, 612], { fov: 36 }),
        aim("L1-0.05", [-168, 330, 560], [-318, 150, 566], { fov: 36, cut: true }),
        aim("L1:All-0.15", [-430, 280, 320], PIP_HEAD, { fov: 40, cut: true }),
      ],
      actors: [
        pipSits(17, [{ at: 0, expr: "neutral" }, { at: "L0:funny", expr: "worried" }], { until: "L0:At", carry: [{ kind: "pen" }], hold: { pen: true, at: [-201, 152, 612], other: [-206, 157, 580], from: -1, until: "L0:At+0.3" }, onTable: 150 }),
        pipSits(17, [{ at: 0, expr: "think" }, { at: "L1:All", expr: "determined" }], { from: "L1-0.05" }),
      ],
    },
  },
  voice_note: {
    setProps: { ...DAY, laptop: 1, duffel: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-425, 292, 300], [-150, 198, 612], { fov: 48 }),
        aim("L0:Your-0.1", [-96, 268, 500], [-266, 176, 612], { fov: 46, cut: true }),
        aim("L0.end+0.5", [-120, 256, 520], [-266, 176, 612], { fov: 40 }),
        aim("L1-0.05", [60, 285, 40], [40, 225, 560], { fov: 50, cut: true, sx: 470 }),
        aim("L2", [70, 280, 90], [40, 232, 560], { fov: 48, sx: 480 }),
        aim("L2.end+0.5", [90, 276, 120], [40, 236, 560], { fov: 46, sx: 480 }),
      ],
      actors: [
        // off his chair's back, his hands on the keys; on the close shot they are in his lap, so the email has the screen
        pipSits(15, [{ at: 0, x: -134, expr: "smug" }, { at: "L0:Your-0.12", pose: "sit", expr: "shocked" }, { at: "L0:Your-0.11", pose: "sit" }], { until: "L1-0.05", onTable: 150, grip: { f: 78, y: 163, w: 27, until: "L0:Your-0.12" }, typing: {} }),
        {
          id: PIP, look: "pip", seed: 3, age: 15, from: "L1-0.05", carry: [{ kind: "phone" }],
          keys: [
            { at: 0, x: -40, z: 560, yaw: 190, pose: "phoneEar", expr: "cross", motion: "idle" },
            { at: "L1:An", expr: "sideEye" },
            { at: "L1:send", x: -40, z: 560, yaw: 190, expr: "angry", motion: "walk" },
            { at: "L1:send+0.35", yaw: 110 },
            { at: "L1:send+1.5", x: 70, z: 570, yaw: 110, motion: "idle" },
            { at: "L1:send+1.9", yaw: 200 },
            { at: "L2:resign", pose: "phoneRead", expr: "angry" },
            { at: "L2:biscuit", pose: "armsOut", expr: "cross" },
            { at: "L2:cracks", pose: "phoneEar", expr: "shocked" },
            { at: "L2:twice", expr: "scared" },
          ],
        },
      ],
    },
  },
  construction: {
    setProps: { ...DAY, laptop: 1, mugP: 1, duffel: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [90, 276, 120], [40, 236, 560], { fov: 46, sx: 480 }),
        aim("L1.end+0.5", [80, 270, 170], [40, 240, 560], { fov: 44, sx: 480 }),
        aim("L2-0.05", [-240, 285, 160], [40, 250, 560], { fov: 44, cut: true }),
        aim("L2:and-0.1", [-200, 280, 200], [40, 255, 560], { fov: 42 }),
        aim("L3-0.05", [100, 290, 110], [40, 290, 560], { fov: 40, cut: true }),
        aim("L3.end+0.5", [95, 290, 130], [40, 290, 560], { fov: 37 }),
      ],
      actors: [
        {
          id: PIP, look: "pip", seed: 3, age: 15, carry: [{ kind: "phone", until: "L3" }],
          keys: [
            { at: 0, x: 40, z: 560, yaw: 200, pose: "phoneRead", expr: "scared", motion: "idle" },
            { at: "L1", expr: "shocked" },
            { at: "L2", pose: "relaxed", expr: "think", yaw: 215 },
            { at: "L3", pose: "holdHead", expr: "worried", yaw: 149 },
            { at: "L3:body", expr: "scared" },
          ],
        },
      ],
    },
  },
  theo_stays: {
    setProps: { ...NIGHT, duffel: 1, blanket: 1, hour: 19.5 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-10, 292, 290], [190, 214, 880], { fov: 58 }),
        aim("L0:And-0.1", [0, 288, 320], [185, 217, 880], { fov: 56 }),
        aim("L0:unpacks-0.2", [70, 245, 420], [22, 130, 820], { fov: 54, cut: true }),
        aim("L1-0.05", [10, 290, 400], [34, 236, 862], { fov: 44, cut: true }),
        aim("L1:His#2-0.1", [270, 285, 420], [40, 245, 830], { fov: 44, cut: true }),
        aim("L2-0.05", [-20, 285, 420], [34, 238, 862], { fov: 42, cut: true }),
        aim("L2:You-0.1", [150, 285, 560], [400, 210, 950], { fov: 46, cut: true }),
      ],
      actors: [
        {
          id: THEO, look: "theoCapLow", seed: 5, age: 45, carry: [{ kind: "phone", from: "L1-0.05", until: "L2-0.05" }],
          keys: [
            { at: 0, x: 20, z: 862, yaw: 180, pose: "stand", expr: "tired", motion: "idle" },
            { at: "L0:unpacks-0.2", pose: "workLow", expr: "calm" },
            { at: "L1-0.05", pose: "phoneFar", expr: "think", yaw: 205 },
            { at: "L1:His#2", pose: "phoneFar", expr: "deadpan", yaw: 160 },
            { at: "L2-0.05", pose: "achyBack", expr: "sideEye", yaw: 190 },
            { at: "L2:You", expr: "smirk", yaw: 130 },
          ],
        },
        { id: PIP, look: "pip", seed: 3, age: 15, seatY: 92, keys: [{ at: 0, x: 400, z: 950, yaw: 195, pose: "sit", expr: "sad", motion: "idle" }, { at: "L1:rent", expr: "relief" }, { at: "L2:You", expr: "sideEye", yaw: 230 }] },
      ],
    },
  },

  /* ------------------------------------------------------------ shorter: 13 to 9 */
  door_frame: {
    setProps: { ...MORNING, mugP: 1, mugT: 1 },
    setKeys: jump("marks", [0, 0], ["L1:marks", 1], ["L1:Every-0.05", 2], ["L1:lower-0.05", 3]),
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-385, 290, -130], [-676, 238, 280], { fov: 50 }),
        aim("L0:Then-0.1", [-400, 288, -110], [-676, 238, 280], { fov: 48 }),
        aim("L0:Then", [-400, 290, 40], [-694, 246, 232], { fov: 42, cut: true }),
        aim("L1-0.05", [-330, 392, 468], [-712, 276, 168], { fov: 38, cut: true, raw: true }),
        aim("L1:Every-0.05", [-334, 386, 464], [-714, 275, 169], { fov: 37, cut: true, raw: true }),
        aim("L1:lower-0.05", [-338, 380, 460], [-716, 274, 170], { fov: 36, cut: true, raw: true }),
        aim("L2-0.05", [-560, 296, 262], [-752, 286, 228], { fov: 40, cut: true, raw: true }),
        aim("L2.end+0.5", [-576, 294, 258], [-752, 285, 228], { fov: 38, raw: true }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, age: ages([0, 13], ["L1:Every-0.05", 12], ["L1:lower-0.05", 11]), until: "L2-0.05", keys: [{ at: 0, ...FRAME_AT, pose: "stand", expr: "smirk", motion: "idle" }, { at: "L0:Then", expr: "worried" }, { at: "L1", expr: "neutral" }, { at: "L1:Every", expr: "worried" }, { at: "L1:lower", expr: "scared" }] },
        // Theo beside him with the pencil: his head is out of frame whenever the lens is close
        {
          id: THEO, look: "theoCapLow", seed: 5, age: 47, carry: [{ kind: "pencil", hand: "B" }], until: "L1-0.05",
          keys: [{ at: 0, x: -592, z: 345, yaw: 196, pose: "stand", expr: "calm", motion: "idle" }],
        },
        {
          id: THEO, look: "theoCapLow", seed: 5, age: 47, from: "L1-0.05", until: "L2-0.05", carry: [{ kind: "pencil", hand: "B", tip: [-0.9, -0.36, 0.2] }],
          // the pencil just over the top of Pip's head, its point on the frame: each line at the head's own height
          hold: { pen: true, from: "L1-0.3", until: "L2", keys: [
            { at: "L1:marks-0.1", p: [-751, 308.5, 190.6] }, { at: "L1:marks+0.4", p: [-751, 308.5, 198] },
            { at: "L1:Every-0.06", p: [-751, 308.5, 198] }, { at: "L1:Every-0.05", p: [-751, 294.2, 192] }, { at: "L1:Every+0.35", p: [-751, 294.2, 198] },
            { at: "L1:lower-0.06", p: [-751, 294.2, 198] }, { at: "L1:lower-0.05", p: [-751, 282.8, 192] }, { at: "L1:lower+0.35", p: [-751, 282.8, 198] },
          ] },
          keys: [{ at: 0, x: -676, z: 123, yaw: 24, pose: "stand", expr: "calm", motion: "idle" }],
        },
      ],
    },
  },
  teeth: {
    setProps: { ...MORNING, mugP: 1, tooth: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-420, 262, 330], [-128, 228, 615], { fov: 36 }),
        aim("L0:loose+0.2", [-400, 255, 350], [-128, 228, 615], { fov: 34 }),
        aim("L0:Your#2-0.1", [-140, 245, 560], [-236, 153, 614], { fov: 40, cut: true }),
        aim("L0:back-0.2", [-420, 262, 330], [-128, 228, 615], { fov: 34, cut: true }),
      ],
      actors: [pipSits(11, [{ at: 0, pose: "think", expr: "think", motion: "swing" }, { at: 0.02, pose: "sitTable" }, { at: "L0:teeth", expr: "worried" }, { at: "L0:back", expr: "shocked" }])],
    },
  },
  toast_cap: {
    setProps: { ...NIGHT, lamp: 0.35, pend: 1, hour: 5.83, toast: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-120, 290, 110], [-550, 236, 470], { fov: 50 }),
        aim("L0:breakfast-0.15", [-232, 300, 450], [-234, 150, 612], { fov: 40, cut: true }),
        aim("L0:He-0.1", [-330, 280, 90], [-560, 240, 470], { fov: 38, cut: true }),
        aim("L0.end+0.6", [-340, 278, 120], [-560, 244, 470], { fov: 35 }),
      ],
      actors: [
        { id: THEO, look: "theoCapLow", seed: 5, age: 50, keys: [{ at: 0, x: -560, z: 470, yaw: 222, pose: "achyBack", expr: "calm", motion: "idle" }, { at: "L0:He-0.1", pose: "achyBack", expr: "tired", yaw: 188 }, { at: "L0:cap", expr: "sideEye" }] },
        pipSits(10, [{ at: 0, expr: "sleep", motion: "swing" }, { at: "L0:still", expr: "happy" }]),
      ],
    },
  },
  okafor_table: {
    setProps: { lamp: 1, soup: 1, door: 1 },
    stage3d: {
      room: "okafor",
      cam: [
        aim(0, [20, 300, 40], [0, 185, 600], { fov: 56 }),
        aim("L0:She-0.1", [10, 290, 90], [10, 190, 600], { fov: 50 }),
        aim("L0:She", [-190, 285, 250], [186, 258, 570], { fov: 42, cut: true }),
        // the stairs through her open door: a hand on the rail, a uniform, never his head
        aim("L1-0.05", [-60, 215, 560], [-236, 2, 1260], { fov: 34, cut: true }),
        aim("L1:A-0.15", [-190, 285, 250], [186, 258, 570], { fov: 40, cut: true }),
        aim("L2-0.05", [150, 270, 260], [-168, 222, 570], { fov: 40, cut: true }),
        aim("L3-0.1", [-180, 285, 270], [186, 262, 570], { fov: 38, cut: true }),
        aim("L4-0.05", [140, 262, 280], [-168, 222, 570], { fov: 40, cut: true }),
        aim("L4.end+0.6", [115, 258, 310], [-168, 222, 570], { fov: 36 }),
      ],
      actors: [
        { id: MRS_O, look: "neighbor", seed: 9, seatY: 86, keys: [{ at: 0, x: 190, z: 570, yaw: -90, pose: "sitTable", expr: "calm", motion: "idle" }, { at: "L0:She", expr: "happy" }, { at: "L1", expr: "worried" }, { at: "L3", expr: "sideEye" }, { at: "L4", expr: "calm" }] },
        { id: PIP, look: "pip", seed: 3, age: 9, seatY: 86, keys: [{ at: 0, x: -170, z: 570, yaw: 90, pose: "sitTable", expr: "happy", motion: "swing" }, { at: "L2", expr: "happy" }, { at: "L2:thirty", expr: "smug" }, { at: "L3:dear", expr: "neutral" }, { at: "L4", expr: "sideEye" }, { at: "L4:confused", expr: "smirk" }] },
        {
          id: THEO, look: "theoCapLow", seed: 5, age: 51, from: "L1-0.05", until: "L1:A",
          ground: [{ at: 0, v: 0 }, { at: "L1", v: -30 }, { at: "L1:A", v: -150 }],
          keys: [{ at: 0, x: -240, z: 1000, yaw: 0, pose: "relaxed", expr: "tired", motion: "walk" }, { at: "L1", x: -240, z: 1100, ease: "linear" }, { at: "L1:A", z: 1340, ease: "linear" }],
        },
      ],
    },
  },

  /* ------------------------------------------------------------ Monday: the first frame again, and across the table */
  across: {
    setProps: { ...MORNING, mugP: 1, mugT: 1, letter: 1, capS: 1 },
    setKeys: [
      ...jump("glasses", [0, 0], ["L1-0.1", 1]),
      { at: 0, capX: 99999, capY: 296, capZ: 615 },
      { at: "L3:lift-0.02", capX: 99999 },
      { at: "L3:lift", capX: -446, capY: 296 },
      { at: "L3:up+0.5", capX: -434, capY: 321 },
      { at: "L4-0.06", capX: -434, capY: 321 },
      { at: "L4-0.05", capX: -336, capY: 196 },
    ],
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, ...FIRST, { fov: 50 }),
        aim("L0:feet-0.15", [-186, 92, 285], [-152, 34, 615], { fov: 42, cut: true }),
        // past the mug, along the table, to the other chair
        aim("L1-0.05", [-200, 226, 400], [-190, 176, 600], { fov: 46, cut: true }),
        aim("L1.end+0.4", [-250, 236, 330], [-452, 214, 615], { fov: 42, ease: "inOut" }),
        aim("L2", [-250, 236, 330], [-452, 214, 615], { fov: 42 }),
        aim("L2.end+0.4", [-240, 232, 360], [-452, 222, 615], { fov: 38 }),
        aim("L3-0.05", [-360, 300, 120], [-390, 250, 615], { fov: 44, cut: true }),
        aim("L3:lift-0.2", [-372, 298, 130], [-398, 262, 615], { fov: 42 }),
        aim("L4-0.1", [-380, 296, 150], [-400, 268, 615], { fov: 40, ease: "linear" }),
        // from his other side: the back of his head, and nothing in front of it
        aim("L4-0.05", [-580, 290, 150], [-410, 238, 612], { fov: 50, cut: true, raw: true }),
        aim("L4.end+1.4", [-576, 288, 180], [-414, 240, 612], { fov: 46, ease: "linear", raw: true }),
      ],
      actors: [
        pipSits(8, [{ at: 0, motion: "swing", pose: "sit", expr: "neutral" }, { at: "L0:feet", expr: "shocked" }, { at: "L1", expr: "think" }, { at: "L2", expr: "neutral", motion: "idle" }], { until: "L3-0.05" }),
        // he is eight, so he climbs on the table
        {
          id: PIP, look: "pip", seed: 3, age: 8, ground: 150, from: "L3-0.05", until: "L4-0.05",
          // both hands on the peak, like a child lifting something that isn't his
          grip: { f: 82, w: 40, y: [{ at: "L3:lift", v: 142 }, { at: "L3:up+0.5", v: 166 }] },
          keys: [{ at: 0, x: -306, z: 606, yaw: -90, pose: "landCrouch", expr: "smirk", motion: "idle" }, { at: "L3:up", expr: "shocked" }],
        },
        // sat back on his heels with the cap in his hand
        {
          id: PIP, look: "pip", seed: 3, age: 8, ground: 150, from: "L4-0.05", hold: { at: [-344, 202, 598], from: -1 },
          keys: [{ at: 0, x: -346, z: 606, yaw: -90, pose: "sitKnees", expr: "shocked", motion: "idle" }, { at: "L4", expr: "scared" }],
        },
        theoSits(52, "theoCapLow", [{ at: 0, pose: "sitSleep", expr: "sleep" }], { until: "L3:lift" }),
        theoSits(52, "theoWorkBare", [{ at: 0, pose: "sitSleep", expr: "sleep" }], { from: "L3:lift" }),
      ],
    },
  },
  fifty_two: {
    setProps: { ...MORNING, mugP: 1, mugT: 1, letter: 1, glasses: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-560, 285, 250], [-310, 272, 606], { fov: 40 }),
        aim("L0.end", [-545, 283, 270], [-310, 272, 606], { fov: 38 }),
        onTheo("L1-0.35", { cut: true, fov: 38 }),
        onTheo("L1.end+0.5", { fov: 35 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, age: 8, ground: 150, until: "L1-0.35", carry: [{ kind: "cap" }], hold: { at: [-352, 196, 596], from: 0, until: "L1" }, keys: [{ at: 0, x: -300, z: 606, yaw: -90, pose: "sitKnees", expr: "scared", motion: "idle" }, { at: "L1", expr: "sad" }] },
        theoSits(52, "theoWorkBare", [{ at: 0, pose: "sitSleep", expr: "sleep" }, { at: "L0:old", pose: "sitTable", expr: "shocked", blend: 0.35 }, { at: "L1", expr: "sad" }, { at: "L1:counting", expr: "calm" }]),
      ],
    },
  },
  sixty: {
    setProps: { ...MORNING, stool: 1, marks: 6, mugP: 1, mugT: 1 },
    setKeys: [
      { at: 0, sums: 0, top30: 0 },
      { at: "L0:fifty-two-0.2", sums: 0, ease: "linear" },
      { at: "L0:Sixty", sums: 1, ease: "linear" },
      { at: "L1:fifty-one-0.2", sums: 1, ease: "linear" },
      { at: "L1:Sixty", sums: 2, ease: "linear" },
      { at: "L2:Thirty", top30: 0, ease: "linear" },
      { at: "L2:thirty#2+0.4", top30: 1, ease: "linear" },
      { at: "L2:Every-0.1", sums: 2, ease: "linear" },
      { at: "L2:sixty", sums: 6, ease: "linear" },
    ],
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-456, 300, 490], [-752, 258, 232], { fov: 34, raw: true }),
        aim("L0.end+0.4", [-464, 298, 484], [-752, 258, 234], { fov: 32, raw: true }),
        aim("L1-0.05", [-470, 312, 520], [-752, 264, 232], { fov: 29, cut: true, raw: true }),
        aim("L2-0.05", [-470, 352, 330], [-752, 338, 246], { fov: 31, cut: true, raw: true }),
        aim("L2:Every-0.15", [-420, 306, 340], [-752, 278, 262], { fov: 40, cut: true, raw: true }),
        aim("L2.end+0.6", [-440, 304, 336], [-752, 280, 262], { fov: 38, raw: true }),
      ],
      actors: [
        {
          id: PIP, look: "pip", seed: 3, age: 8, ground: 80, carry: [{ kind: "pencil", tip: [-0.72, 0.62, -0.3] }], until: "L2-0.05",
          // his hand just under the sum, the pencil's point on the figure being written
          hold: { pen: true, from: -1, until: "L2", keys: [
            { at: 0, p: [-750, 250, 237] }, { at: "L0:fifty-two-0.2", p: [-750, 250, 237] }, { at: "L0:fifty-two+0.3", p: [-750, 249, 258] }, { at: "L0:Sixty-0.1", p: [-750, 250, 267] }, { at: "L0:Sixty+0.3", p: [-750, 249, 288] },
            { at: "L1:nine", p: [-750, 261, 237] }, { at: "L1:fifty-one-0.2", p: [-750, 261, 237] }, { at: "L1:fifty-one+0.3", p: [-750, 260, 258] }, { at: "L1:Sixty-0.1", p: [-750, 261, 267] }, { at: "L1:Sixty+0.3", p: [-750, 260, 288] },
          ] },
          keys: [{ at: 0, x: -698, z: 228, yaw: -50, pose: "stand", expr: "think", motion: "idle" }, { at: "L0:Sixty", expr: "shocked" }, { at: "L1:Sixty", expr: "scared" }],
        },
      ],
    },
  },
  why: {
    setProps: { ...MORNING, mugP: 1, mugT: 1, letter: 1, glasses: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        onKid(0),
        onTheo("L1-0.1", { cut: true, fov: 38 }),
        twoShot("L1:And-0.2", { cut: true, fov: 46 }),
      ],
      actors: [
        pipSits(8, [{ at: 0, expr: "hurt", motion: "idle" }, { at: "L0:tell", expr: "sad" }, { at: "L1", expr: "sad" }, { at: "L1:cooker", expr: "sideEye" }]),
        theoSits(52, "theoWorkBare", [{ at: 0, expr: "sad" }, { at: "L1", expr: "calm" }, { at: "L1:cooker", expr: "smirk" }]),
      ],
    },
  },
  mice: {
    setProps: { ...MORNING, mugP: 1 },
    setKeys: [
      { at: 0, shakers: 1 },
      { at: "L3", shakers: 1, ease: "linear" },
      { at: "L3:recovers", shakers: 0.02, ease: "linear" },
    ],
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-276, 232, 480], [-277, 164, 650], { fov: 40 }),
        aim("L0:this-0.1", [-276, 226, 500], [-277, 164, 650], { fov: 36 }),
        aim("L0:Scientists-0.15", [-470, 262, 300], [-128, 205, 615], { fov: 46, cut: true, sx: 470 }),
        aim("L3.end+0.5", [-450, 256, 330], [-128, 205, 615], { fov: 43, sx: 480 }),
      ],
      actors: [
        pipSits(8, [{ at: 0, expr: "think", motion: "idle" }, { at: "L1:healing", expr: "happy" }, { at: "L2:older", expr: "worried" }, { at: "L3:recovers", expr: "awe" }], {
          hold: { at: [-240, 172, 640], from: "L3", until: "L3.end", keys: [{ at: "L3", p: [-196, 172, 636] }, { at: "L3:recovers", p: [-186, 186, 630] }] },
        }),
      ],
    },
  },
  cost: {
    setProps: { ...MORNING, mugP: 1, mugT: 1, glasses: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        twoShot(0, { fov: 48 }),
        aim("L0:costs-0.1", [-150, 285, 310], THEO_HEAD, { fov: 40, cut: true }),
        aim("L1-0.05", [-300, 392, -190], [-300, 302, 615], { fov: 56, cut: true, raw: true }),
        aim("L1.end+0.4", [-300, 390, -165], [-300, 300, 615], { fov: 55, raw: true }),
        onTheo("L2-0.1", { cut: true, fov: 39 }),
        onKid("L2:We'll-0.1", { cut: true }),
      ],
      actors: [
        pipSits(8, [{ at: 0, expr: "sad", motion: "idle" }, { at: "L0:costs", expr: "scared" }, { at: "L1:leave", expr: "think" }, { at: "L2", expr: "sad" }, { at: "L2:tomorrow", expr: "determined" }]),
        theoSits(52, "theoWorkBare", [{ at: 0, expr: "tired" }, { at: "L2", expr: "determined" }, { at: "L2:We'll", expr: "calm" }]),
      ],
    },
  },

  /* ------------------------------------------------------------ Tuesday: seven */
  stranger: {
    setProps: { ...MORNING, sofaBed: 1, duffel: 1, capHook: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        // Pip's own eyes: low, across the room, not quite in focus
        { ...aim(0, [-84, 198, 440], [215, 120, 950], { fov: 50 }), focus: 90, blur: 13 },
        { ...aim("L0:asleep-0.2", [-10, 202, 590], [200, 122, 950], { fov: 46, ease: "inOut" }), focus: 90, blur: 9 },
        { ...aim("L1-0.05", [350, 240, 452], [-100, 200, 440], { fov: 40, cut: true, sx: 700 }), blur: 0 },
        aim("L1:name-0.3", [340, 238, 452], [-100, 202, 440], { fov: 37, sx: 700 }),
        { ...aim("L1:name-0.1", [334, 272, 590], [216, 124, 950], { fov: 50, cut: true }), focus: 90, blur: 10 },
        { ...aim("L1:name+0.35", [334, 271, 594], [216, 124, 950], { fov: 49 }), focus: 300, blur: 0 },
        aim("L1.end+0.9", [332, 266, 612], [216, 126, 950], { fov: 45 }),
      ],
      actors: [
        { id: THEO, look: "theoBare", seed: 5, age: 53, headOnly: true, bedY: 112, keys: [{ at: 0, x: 352, z: 950, yaw: 90, tilt: 82, pose: "stand", expr: "sleep", motion: "none" }] },
        { id: PIP, look: "pip", seed: 3, age: 7, from: "L1-0.05", keys: [{ at: 0, x: -100, z: 440, yaw: 54, pose: "stand", expr: "scared", motion: "idle" }, { at: "L1:four", expr: "think" }, { at: "L1:remember", expr: "worried", pose: "think" }] },
      ],
    },
  },
  amnesia: {
    setProps: { ...MORNING, marks: 7, sums: 7, top30: 1, duffel: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [250, 246, 180], [-100, 178, 450], { fov: 48, sx: 480 }),
        aim("L3.end+0.4", [226, 242, 200], [-100, 184, 450], { fov: 45, sx: 480 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, age: 7, keys: [{ at: 0, x: -100, z: 450, yaw: 112, pose: "stand", expr: "worried", motion: "idle" }, { at: "L0:losing", pose: "think" }, { at: "L2", pose: "holdHead", expr: "scared" }, { at: "L3", pose: "stand", expr: "sad" }, { at: "L3:go", expr: "hurt" }] },
      ],
    },
  },
  choice: {
    setProps: { ...MORNING, sofaBed: 1, duffel: 1, capHook: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-330, 250, 130], [60, 185, 520], { fov: 46 }),
        aim("L0:You#2-0.1", [-290, 246, 170], [60, 195, 520], { fov: 42 }),
        aim("L1-0.05", [60, 300, 60], [110, 120, 800], { fov: 52, cut: true }),
        aim("L1:Or-0.1", [-430, 250, 420], [560, 200, 400], { fov: 48, cut: true }),
        aim("L1:while-0.1", [-270, 236, 180], [60, 206, 520], { fov: 38, cut: true }),
      ],
      actors: [
        { id: THEO, look: "theoBare", seed: 5, age: 53, headOnly: true, bedY: 112, keys: [{ at: 0, x: 352, z: 950, yaw: 90, tilt: 82, pose: "stand", expr: "sleep", motion: "none" }] },
        {
          id: PIP, look: "pip", seed: 3, age: 7,
          keys: [
            { at: 0, x: 60, z: 520, yaw: 215, pose: "stand", expr: "worried", motion: "idle" },
            { at: "L0:leave", expr: "scared" },
            { at: "L1", yaw: 20, expr: "sad" },
            { at: "L1:Or-0.1", yaw: 95, expr: "think" },
            { at: "L1:while", yaw: 215, expr: "determined" },
          ],
        },
      ],
    },
  },
  write_note: {
    setProps: { ...DAY, duffel: 1 },
    setKeys: [
      ...jump("toast", [0, 1], ["L1-0.05", 0]),
      ...jump("mugP", [0, 1], ["L1-0.05", 0]),
      ...jump("mugT", [0, 1], ["L1-0.05", 0]),
      ...jump("capHook", [0, 1], ["L0:wait", 0]),
      ...jump("pad", [0, 0], ["L1-0.05", 0.02]),
      { at: "L1:write", pad: 0.05, ease: "linear" },
      { at: "L1:pin-0.22", pad: 1, ease: "linear" },
      // the sheet leaves the table on the cut: it is the note on the scarf now
      { at: "L1:pin-0.2", pad: 0 },
      { at: 0, door: 0 },
      { at: "L0:wait", door: 1 },
      { at: "L0:gone", door: 1 },
      { at: "L0:work", door: 0 },
      ...jump("bag", [0, 0], ["L1:go-0.2", 1]),
      { at: 0, bagX: 380, bagZ: 330 },
      { at: "L1:go-0.2", bagX: 380, bagZ: 330 },
      { at: "L1.end+0.6", bagX: 560, bagZ: 296, ease: "linear" },
    ],
    stage3d: {
      room: "apartment",
      cam: [
        twoShot(0, { fov: 48 }),
        aim("L0:You#3-0.15", [200, 285, 420], [740, 225, 262], { fov: 48, cut: true }),
        aim("L0.end+0.4", [230, 280, 400], [740, 225, 262], { fov: 45 }),
        aim("L1-0.05", [-316, 300, 350], [-190, 164, 612], { fov: 46, cut: true, raw: true }),
        // off the chair, by his bag: seated, the table hides a seven-year-old's chest, and the note with it
        aim("L1:pin-0.2", [404, 204, 12], [462, 166, 318], { fov: 45, cut: true, raw: true }),
        aim("L1:go-0.2", [120, 270, -20], [470, 130, 320], { fov: 50, cut: true }),
      ],
      actors: [
        pipSits(7, [
          { at: 0, expr: "sad", motion: "idle" }, { at: "L0:makes", expr: "happy" }, { at: "L0:you#2", expr: "sad" },
          { at: "L1-0.05", x: -138, expr: "determined" }, { at: "L1:pin", expr: "determined" },
        ], {
          until: "L1:pin-0.2",
          carry: [{ kind: "pencil", from: "L1-0.35", until: "L1:pin-0.2" }],
          // the point follows the writing, line by line, left to right for him
          onTable: 150,
          hold: { pen: true, other: [-192, 157, 588], from: "L1-0.35", until: "L1:pin+0.2", keys: [
            { at: "L1-0.05", p: [-216, 151, 598] }, { at: "L1:write", p: [-216, 151, 599] }, { at: "L1:write+0.3", p: [-216, 151, 626] },
            { at: "L1:write+0.36", p: [-207, 151, 599] }, { at: "L1:write+0.66", p: [-207, 151, 626] }, { at: "L1:write+0.72", p: [-198, 151, 599] }, { at: "L1:pin-0.2", p: [-198, 151, 626] },
          ] },
        }),
        theoSits(53, "theoWorkBare", [{ at: 0, expr: "calm" }], { until: "L0:You#3-0.15" }),
        { id: THEO, look: "theoWork", seed: 5, age: 53, from: "L0:You#3-0.15", until: "L0:work", keys: [{ at: 0, x: 640, z: 300, yaw: 70, pose: "relaxed", expr: "tired", motion: "walk" }, { at: "L0:You#3-0.15", x: 640, z: 300 }, { at: "L0:work", x: 930, z: 262, yaw: 90, ease: "linear" }] },
        {
          id: PIP, look: "pip", seed: 3, age: 7, from: "L1:pin-0.2", until: "L1:go-0.2", note: 0,
          hold: { from: 0, until: "end", keys: [{ at: "L1:pin-0.2", p: [448, 147, 290] }, { at: "L1:pin+0.1", p: [452, 148, 297], ease: "out" }, { at: "L1:scarf", p: [452, 148, 297] }, { at: "L1:scarf+0.3", p: [450, 142, 297] }] },
          keys: [{ at: 0, x: 462, z: 318, yaw: 186, pose: "stand", expr: "think", motion: "idle" }, { at: "L1:scarf", expr: "determined" }],
        },
        {
          id: PIP, look: "pip", seed: 3, age: 7, from: "L1:go-0.2", note: 0,
          hold: { from: "L1:go-0.2", until: "end", keys: [{ at: "L1:go-0.2", p: [396, 100, 330] }, { at: "L1.end+0.6", p: [576, 100, 296], ease: "linear" }] },
          keys: [{ at: 0, x: 462, z: 318, yaw: 100, pose: "pull", expr: "determined", motion: "walk" }, { at: "L1:go-0.2", x: 462, z: 318 }, { at: "L1.end+0.6", x: 642, z: 284, ease: "linear" }],
        },
      ],
    },
  },
  knock: {
    setProps: { bowl: 0, bag: 1, bagX: -190, bagZ: 520 },
    setKeys: [{ at: 0, door: 0 }, { at: 0.35, door: 0 }, { at: 0.95, door: 1 }],
    stage3d: {
      room: "landing",
      cam: [
        aim(0, [110, 250, 250], [-320, 190, 600], { fov: 48 }),
        aim("L0-0.05", [-390, 235, 320], [-270, 190, 610], { fov: 40, cut: true }),
        aim("L0.end", [-385, 232, 340], [-270, 190, 610], { fov: 37 }),
        // from the door's side, so the plant at the end of the landing stands between them and not on Pip's head
        aim("L1-0.45", [-295, 250, 315], [-372, 280, 600], { fov: 50, cut: true }),
        aim("L1.end+0.5", [-300, 248, 325], [-372, 280, 600], { fov: 47 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, age: 7, note: 0, keys: [{ at: 0, x: -270, z: 610, yaw: -90, pose: "knock", expr: "worried", motion: "idle" }, { at: 0.5, pose: "stand" }, { at: "L0", expr: "determined", yaw: -105 }] },
        { id: MRS_O, look: "neighbor", seed: 9, from: 0.45, keys: [{ at: 0, x: -520, z: 600, yaw: 90, pose: "stand", expr: "calm", motion: "walk" }, { at: 0.95, x: -450, z: 600, motion: "idle", expr: "happy", ease: "out" }, { at: "L0:sister's", expr: "worried" }, { at: "L1-0.4", expr: "think" }, { at: "L1", expr: "calm" }] },
      ],
    },
  },
  coast_road: {
    setProps: {},
    setKeys: [{ at: 0, carZ: 300, ease: "linear" }, { at: "end", carZ: 5200, ease: "linear" }],
    ambience: "ocean",
    stage3d: { room: "coast", cam: [aim(0, [330, 460, -900], [-300, 160, 2600], { fov: 54 }), aim("end", [300, 420, 900], [-200, 150, 4800], { fov: 50, ease: "linear" })], actors: [] },
  },
  empty_flat: {
    setProps: { ...NIGHT, lamp: 0.25, pend: 0, number: 1, mugP: 1 },
    setKeys: [
      { at: 0, door: 0.9, hour: 20.4 },
      ...jump("keysHook", [0, 0], ["L2:back", 1]),
      ...jump("capHook", [0, 0], ["L1-0.05", 1]),
      { at: "L1-0.06", pend: 0, door: 0.9 },
      { at: "L1-0.05", pend: 0.8, door: 0 },
    ],
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-120, 290, 420], [640, 220, 300], { fov: 50 }),
        aim("L0:empty", [-170, 285, 440], [620, 220, 310], { fov: 48 }),
        aim("L0:and-0.1", [-520, 300, 500], [-370, 150, 602], { fov: 44, cut: true }),
        aim("L0.end+0.4", [-500, 280, 515], [-372, 150, 600], { fov: 38 }),
        onTheo("L1-0.05", { cut: true, fov: 42 }),
        aim("L1:He#2-0.1", [-190, 280, 340], THEO_HEAD, { fov: 38 }),
        aim("L2-0.05", [320, 318, 330], [738, 300, 470], { fov: 42, cut: true }),
        aim("L2:It's-0.1", [280, 290, 150], [690, 266, 470], { fov: 44, cut: true }),
        aim("L2.end+0.8", [265, 290, 120], [690, 260, 470], { fov: 46, ease: "linear" }),
      ],
      actors: [
        { id: THEO, look: "theoWorkBare", seed: 5, age: 53, until: "L0:and-0.1", keys: [{ at: 0, x: 720, z: 262, yaw: -90, pose: "stand", expr: "tired", motion: "walk" }, { at: "L0:empty", x: 560, z: 330, motion: "idle", expr: "worried", ease: "out" }] },
        theoSits(53, "theoWorkBare", [{ at: 0, expr: "worried" }, { at: "L1:He#2", expr: "determined" }], { from: "L1-0.05", until: "L2-0.05" }),
        {
          id: THEO, look: "theoWorkBare", seed: 5, age: 53, from: "L2-0.05",
          hold: { at: [728, 300, 430], from: "L2-0.05", until: "L2:It's-0.1" },
          keys: [{ at: 0, x: 674, z: 502, yaw: 110, pose: "stand", expr: "sad", motion: "idle" }, { at: "L2:It's-0.1", x: 648, z: 534, yaw: 150, pose: "sad", expr: "hurt" }, { at: "L2:not", expr: "sad" }],
        },
      ],
    },
  },

  /* ------------------------------------------------------------ Wednesday: six, by the sea */
  sea_morning: {
    setProps: { tod: "morning", sleeper: 1, bag: 1, marks: 0 },
    ambience: "ocean",
    stage3d: {
      room: "seahouse",
      cam: [
        aim(0, [330, 290, 60], [-160, 165, 720], { fov: 54 }),
        aim("L0:and-0.1", [290, 280, 110], [-40, 190, 760], { fov: 50 }),
        aim("L1-0.05", [-120, 262, 300], [-290, 172, 716], { fov: 40, cut: true }),
        aim("L1.end+0.5", [-140, 252, 330], [-290, 172, 716], { fov: 35 }),
        aim("L2-0.05", [130, 235, 330], [-140, 190, 640], { fov: 42, cut: true }),
        aim("L3-0.05", [120, 222, 380], [-140, 200, 640], { fov: 38, cut: true }),
        aim("L3.end+0.5", [100, 220, 400], [-140, 200, 640], { fov: 35 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, age: 6, headOnly: true, bedY: 110, until: "L2-0.05", keys: [{ at: 0, ...SEA_BED, pose: "stand", expr: "sleep", motion: "none" }, { at: "L0:strange", expr: "neutral" }, { at: "L0:hear", expr: "awe" }, { at: "L1", expr: "shocked" }, { at: "L1:It", expr: "scared" }] },
        { id: PIP, look: "pip", seed: 3, age: 6, seatY: 104, from: "L2-0.05", note: 0, keys: [{ at: 0, x: -150, z: 640, yaw: 110, pose: "sit", expr: "think", motion: "swing" }, { at: "L3", expr: "worried" }, { at: "L3:writing", expr: "think" }] },
      ],
    },
  },
  blank_boy: {
    setProps: { wash: 0.3 },
    stage3d: {
      room: "school",
      cam: [
        aim(0, [30, 196, -450], [42, 144, 20], { fov: 42 }),
        aim("L0.end", [30, 192, -420], [42, 146, 20], { fov: 40 }),
        aim("L1-0.05", [62, 192, -250], [76, 176, 68], { fov: 42, cut: true }),
        aim("L1.end+0.5", [64, 190, -200], [76, 178, 68], { fov: 38 }),
      ],
      actors: [
        { id: "small_pip", look: "pip", seed: 3, age: 6, until: "L1-0.05", keys: [{ at: 0, x: 0, z: 30, yaw: 180, pose: "stuckBars", expr: "worried", motion: "idle" }], stuck: { p: [0, 0, 0], n: [0, 0, -1] }, grip: { f: 22, y: 118, w: 68 } },
        { id: "blank", look: "paperBoy", seed: 8, age: 6, handed: -1, carry: [{ kind: "butter" }], hold: { at: [64, 118, 22], from: -1 }, keys: [{ at: 0, x: 76, z: 68, yaw: -145, pose: "reachForward", expr: "neutral", motion: "none" }] },
      ],
    },
  },
  step: {
    setProps: { tod: "day", door: 1 },
    ambience: "ocean",
    stage3d: {
      room: "seastep",
      cam: [
        aim(0, [380, 240, -640], [0, 190, -120], { fov: 44 }),
        aim("L0:So-0.15", [-230, 230, -520], [0, 165, -70], { fov: 44, cut: true }),
        aim("L0:stay-0.15", [-100, 318, 330], [-60, 84, -900], { fov: 48, cut: true }),
        aim("L0.end+1.2", [-96, 310, 305], [-60, 88, -900], { fov: 47 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, age: 6, note: 0, until: "L0:So-0.15", keys: [{ at: 0, x: 0, z: -190, yaw: 160, pose: "stand", expr: "think", motion: "idle" }] },
        { id: PIP, look: "pip", seed: 3, age: 6, note: 0, seatY: 58, from: "L0:So-0.15", keys: [{ at: 0, x: 0, z: -56, yaw: 180, pose: "sit", expr: "think", motion: "idle" }, { at: "L0:trust", expr: "determined" }, { at: "L0:stay", expr: "calm" }] },
      ],
    },
  },
  old_man: {
    setProps: { tod: "dusk", lamp: 1, marks: 1, bag: 1 },
    setKeys: jump("receiver", [0, 1], ["L0:rings+0.5", 0]),
    ambience: "ocean",
    stage3d: {
      room: "seahouse",
      cam: [
        aim(0, [180, 275, -100], [462, 250, 195], { fov: 40 }),
        aim("L0:rings+0.4", [190, 272, -90], [462, 250, 195], { fov: 38 }),
        aim("L0:It's-0.15", [20, 285, -20], [365, 225, 270], { fov: 50, cut: true }),
        aim("L0.end+0.4", [40, 280, 0], [365, 230, 270], { fov: 48 }),
      ],
      actors: [
        { id: MRS_O, look: "neighbor", seed: 9, carry: [{ kind: "receiver", from: "L0:rings+0.5" }], keys: [{ at: 0, x: 400, z: 300, yaw: 140, pose: "stand", expr: "neutral", motion: "walk" }, { at: "L0:rings+0.4", x: 408, z: 238, yaw: 130, motion: "idle", ease: "out" }, { at: "L0:It's-0.15", x: 420, z: 262, yaw: -74, pose: "sad", expr: "calm" }],
          // she bends to him with the handset, at the height of his own hands
          hold: { at: [350, 194, 272], from: "L0:It's-0.4", until: "end" } },
        { id: PIP, look: "pip", seed: 3, age: 6, note: 0, from: "L0:It's-0.15", keys: [{ at: 0, x: 310, z: 300, yaw: 110, pose: "stand", expr: "worried", motion: "idle" }, { at: "L0:don't", expr: "think" }] },
      ],
    },
  },
  butter: {
    setProps: { ...NIGHT, lamp: 0.4, number: 1, keysHook: 1, capHook: 1, hour: 18.2 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-160, 290, 290], THEO_HEAD, { fov: 42 }),
        aim("L0:I", [-190, 282, 330], THEO_HEAD, { fov: 38 }),
        aim("L0.end+0.6", [-200, 280, 345], THEO_HEAD, { fov: 36 }),
      ],
      actors: [theoSits(54, "theoGlasses", [{ at: 0, pose: "sitPhone", expr: "sad" }, { at: "L0:stuck", expr: "calm" }, { at: "L0:butter", expr: "hurt" }], { carry: [{ kind: "phone" }] })],
    },
  },
  laugh: {
    setProps: { tod: "dusk", lamp: 1, marks: 1, receiver: 0, bag: 1 },
    ambience: "ocean",
    stage3d: {
      room: "seahouse",
      cam: [aim(0, [60, 235, -40], [380, 200, 235], { fov: 42 }), aim("L0:forget-0.1", [130, 222, 10], [380, 206, 235], { fov: 36, cut: true }), aim("L0.end+0.8", [145, 220, 25], [380, 206, 235], { fov: 33 })],
      actors: [{ id: PIP, look: "pip", seed: 3, age: 6, note: 0, carry: [{ kind: "receiver" }], keys: [{ at: 0, ...SEA_PHONE, pose: "phoneEar", expr: "shocked", motion: "idle" }, { at: 0.25, expr: "happy", motion: "tremble" }, { at: "L0:forget", motion: "idle", expr: "happy" }, { at: "L0:scared", expr: "relief" }] }],
    },
  },
  higher: {
    setProps: { tod: "morning", bag: 1 },
    setKeys: [
      { at: 0, marks: 1 },
      { at: "L0:draws", marks: 1, ease: "linear" },
      { at: "L0.end", marks: 2, ease: "linear" },
    ],
    ambience: "ocean",
    stage3d: {
      room: "seahouse",
      cam: [
        aim(0, [20, 285, 40], [412, 246, 392], { fov: 50 }),
        aim("L0:and-0.1", [50, 282, 66], [414, 246, 390], { fov: 48 }),
        aim("L0:and", [210, 262, 250], [470, 238, 362], { fov: 38, cut: true }),
        aim("L1-0.05", [300, 252, 300], [474, 240, 352], { fov: 38, cut: true }),
        aim("L1.end+0.5", [315, 250, 306], [474, 240, 352], { fov: 34 }),
        aim("L2-0.05", [60, 262, 120], [425, 222, 400], { fov: 50, cut: true }),
        aim("L2.end+0.5", [85, 260, 140], [425, 224, 395], { fov: 48 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, age: 7, keys: [{ at: 0, ...SEA_FRAME, pose: "stand", expr: "worried", motion: "idle" }, { at: "L1-0.05", x: 395, z: 420, yaw: 150, expr: "awe" }, { at: "L2-0.05", x: 395, z: 420, yaw: 215, expr: "think" }, { at: "L2:didn't", expr: "happy" }] },
        {
          id: MRS_O, look: "neighbor", seed: 9, carry: [{ kind: "pencil", tip: [0.8, -0.62, -0.2] }], until: "L1-0.05",
          hold: { pen: true, from: "L0:and-0.3", until: "L1", keys: [{ at: "L0:draws", p: [470.6, 239, 379.6] }, { at: "L0.end", p: [470.6, 239, 372] }] },
          keys: [{ at: 0, x: 398, z: 456, yaw: 146, pose: "stand", expr: "calm", motion: "idle" }],
        },
      ],
    },
  },
  climbing: {
    setProps: { tod: "day" },
    setKeys: jump("marks", [0, 3], ["L0:year", 4], ["L0:night", 5], ["L0:the#1", 6], ["L1-0.05", 6], ["L1:You-0.05", 7], ["L1:get", 8], ["L1:puberty", 9]),
    ambience: "ocean",
    stage3d: {
      room: "seahouse",
      cam: [
        aim(0, [40, 275, 110], [430, 215, 372], { fov: 46 }),
        aim("L0.end+0.5", [60, 275, 130], [430, 222, 372], { fov: 44 }),
        aim("L1-0.05", [120, 250, 200], [420, 230, 360], { fov: 40, cut: true }),
        aim("L1:You-0.05", [40, 285, 110], [430, 245, 372], { fov: 46, cut: true }),
        aim("L1.end+0.6", [60, 285, 130], [430, 252, 372], { fov: 44 }),
      ],
      actors: [
        {
          id: PIP, look: "pip", seed: 3, age: ages([0, 8], ["L0:year", 9], ["L0:night", 10], ["L0:the", 11], ["L1-0.05", 12], ["L1:You-0.05", 13], ["L1:get", 14], ["L1:through", 15], ["L1:puberty", 16], ["L1:week", 18]),
          keys: [{ at: 0, x: 432, z: 428, yaw: -100, pose: "stand", expr: "happy", motion: "idle" }, { at: "L0:night", expr: "awe" }, { at: "L0:right", expr: "happy" }, { at: "L1", expr: "shocked" }, { at: "L1:You", expr: "cross" }, { at: "L1:through", expr: "sideEye" }, { at: "L1:puberty", expr: "hurt" }, { at: "L1:week", expr: "smug", pose: "relaxed" }],
        },
      ],
    },
  },
  he_tells: {
    setProps: { tod: "dusk", lamp: 1, marks: 9, receiver: 0 },
    ambience: "ocean",
    stage3d: {
      room: "seahouse",
      cam: [
        aim(0, [40, 250, -60], [380, 225, 235], { fov: 44 }),
        aim("L0:So-0.1", [70, 262, -40], [385, 235, 235], { fov: 42, cut: true }),
        aim("L1-0.05", [40, 275, 420], [385, 258, 235], { fov: 42, cut: true }),
        aim("L1:one-0.1", [60, 282, -50], [385, 280, 235], { fov: 42, cut: true }),
        aim("L1.end+0.6", [80, 280, -30], [385, 280, 235], { fov: 39 }),
      ],
      actors: [
        {
          id: PIP, look: "pip", seed: 3, age: ages([0, 9], ["L0:So-0.1", 11], ["L1-0.05", 14], ["L1:one-0.1", 20]), carry: [{ kind: "receiver" }],
          keys: [{ at: 0, ...SEA_PHONE, pose: "phoneEar", expr: "sad", motion: "idle" }, { at: "L0:So", expr: "happy" }, { at: "L1-0.05", expr: "awe", yaw: -60 }, { at: "L1:one-0.1", expr: "happy", yaw: -120 }, { at: "L1:time", expr: "calm" }],
        },
      ],
    },
  },
  younger: {
    setProps: { ...NIGHT, capHook: 1, keysHook: 1, hour: 18.4 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-160, 288, 300], THEO_HEAD, { fov: 40 }),
        aim("L0:he-0.05", [-160, 288, 300], THEO_HEAD, { fov: 40 }),
        aim("L0.end+0.8", [-180, 284, 330], THEO_HEAD, { fov: 37 }),
      ],
      actors: [
        theoSits(50, "theoGlasses", [{ at: 0, pose: "sitPhone", expr: "calm" }], { carry: [{ kind: "phone" }], until: "L0:he-0.05" }),
        theoSits(ages([0, 45], ["L0:a", 40], ["L0:younger-0.1", 34]), "theoBare", [{ at: 0, pose: "sitPhone", expr: "happy" }, { at: "L0:younger", expr: "happy" }], { carry: [{ kind: "phone" }], from: "L0:he-0.05" }),
      ],
    },
  },

  /* ------------------------------------------------------------ thirty and thirty */
  seven_weeks: {
    setProps: { bowl: 0, bag: 1 },
    setKeys: [
      { at: 0, door: 1, bagX: 96, bagZ: 160, ease: "linear" },
      { at: "L0.end+0.6", bagX: 96, bagZ: 160 },
    ],
    stage3d: {
      room: "landing",
      cam: [
        aim(0, [-60, 270, -330], [-120, 215, 430], { fov: 50 }),
        aim("L0:birthday", [-70, 272, -290], [-130, 220, 430], { fov: 47 }),
        aim("L0:you're-0.1", [-250, 285, -100], [40, 275, 330], { fov: 42, cut: true }),
        aim("L0.end+0.6", [-235, 285, -80], [40, 278, 330], { fov: 39 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, age: 30, keys: [{ at: 0, x: 40, z: 240, yaw: -70, pose: "stand", expr: "happy", motion: "idle" }, { at: "L0:birthday", pose: "wave" }, { at: "L0:you're-0.1", x: 40, z: 330, yaw: 200, pose: "reachUp", expr: "relief" }, { at: "L0:thirty", expr: "happy", pose: "relaxed" }] },
        { id: MRS_O, look: "neighbor", seed: 9, keys: [{ at: 0, x: -400, z: 600, yaw: 98, pose: "wave", expr: "happy", motion: "idle" }] },
      ],
    },
  },
  home: {
    setProps: { ...NIGHT, pend: 1, hour: 19, capHook: 1, keysHook: 1, duffel: 1 },
    setKeys: [{ at: 0, door: 0 }, { at: "L0:opens-0.3", door: 0 }, { at: "L0:door+0.1", door: 1 }],
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [230, 290, 330], [740, 246, 384], { fov: 52 }),
        aim("L0:with-0.1", [256, 288, 326], [740, 248, 380], { fov: 51 }),
        aim("L0:with", [950, 290, 300], [500, 270, 285], { fov: 50, cut: true, raw: true }),
        aim("L0:Not-0.1", [940, 290, 298], [500, 272, 285], { fov: 49, raw: true }),
        aim("L0.end+0.8", [915, 291, 294], [500, 276, 285], { fov: 47, raw: true }),
      ],
      actors: [
        { id: THEO, look: "theoBare", seed: 5, age: 30, until: "L0:with", keys: [{ at: 0, x: 560, z: 500, yaw: 100, pose: "stand", expr: "worried", motion: "walk" }, { at: "L0:opens-0.2", x: 640, z: 482, yaw: 130, motion: "idle", ease: "out" }] },
        // what Pip sees from the mat: he has stepped back to let them in
        { id: THEO, look: "theoBare", seed: 5, age: 30, from: "L0:with", keys: [{ at: 0, x: 500, z: 285, yaw: 92, pose: "stand", expr: "happy", motion: "idle" }, { at: "L0:grey", expr: "relief" }] },
        { id: PIP, look: "pip", seed: 3, age: 30, from: "L0:door+0.05", until: "L0:with", keys: [{ at: 0, x: 850, z: 262, yaw: -90, pose: "stand", expr: "happy", motion: "idle" }] },
      ],
    },
  },
  second_cake: {
    setProps: { ...NIGHT, cake: 1, flames: 1, capHook: 1, duffel: 1, blanket: 1 },
    setKeys: [
      { at: 0, hour: 23.95 },
      { at: "L0.end", hour: 23.985, ease: "linear" },
      { at: "L1-0.05", hour: 24, ease: "linear" },
    ],
    stage3d: {
      room: "apartment",
      cam: [
        twoShot(0),
        twoShot("L0:And-0.1", { fov: 49 }),
        aim("L0:neither-0.1", [-260, 350, 330], [-752, 440, 140], { fov: 40, cut: true }),
        aim("L0.end+0.4", [-330, 372, 300], [-752, 462, 140], { fov: 34 }),
        twoShot("L1-0.1", { fov: 46, cut: true }),
        aim("L1:The-0.1", [-268, 228, 440], [-300, 180, 615], { fov: 38, cut: true }),
        aim("L1.end+1.4", [-276, 222, 470], [-300, 180, 615], { fov: 33 }),
      ],
      actors: [
        pipSits(30, [{ at: 0, expr: "worried" }, { at: "L0:neither", yaw: -130, expr: "scared" }, { at: "L1", yaw: -90, expr: "scared" }, { at: "L1:lit", expr: "relief" }]),
        theoSits(30, "theoBare", [{ at: 0, expr: "worried" }, { at: "L0:neither", yaw: 150, expr: "worried" }, { at: "L1", yaw: 90, expr: "worried" }, { at: "L1:The-0.1", pose: "sit" }, { at: "L1:lit", expr: "relief" }]),
      ],
    },
  },
  knee: {
    setProps: { ...MORNING, mugP: 1, mugT: 1, duffel: 1, blanket: 1, capHook: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-330, 280, 190], [-100, 215, 590], { fov: 46 }),
        aim("L0:knee-0.2", [-280, 170, 130], [-60, 106, 560], { fov: 48, cut: true }),
        aim("L0:You're-0.1", [-330, 285, 190], [-62, 262, 560], { fov: 42, cut: true }),
        aim("L1-0.05", [200, 285, 80], [60, 236, 520], { fov: 46, cut: true }),
        aim("L1.end+0.6", [180, 282, 110], [60, 240, 520], { fov: 44 }),
      ],
      actors: [
        pipSits(30, [{ at: 0, expr: "calm" }], { until: "L0:knee-0.2", hold: BY_MUG }),
        // on their feet from the cut (no seatY: a standing body is sorted in front of the chair behind it)
        {
          id: PIP, look: "pip", seed: 3, age: 30, from: "L0:knee-0.2",
          keys: [
            { at: 0, x: -62, z: 560, yaw: 128, pose: "stand", expr: "calm", motion: "idle" },
            { at: "L0:hurts-0.1", pose: "kneeGrab", expr: "hurt", blend: 0.2 },
            { at: "L0:You're-0.1", pose: "stand", expr: "awe", yaw: 190 },
            { at: "L1-0.05", x: 60, z: 520, pose: "celebrate", expr: "happy", yaw: 225 },
          ],
        },
      ],
    },
  },
  vance: {
    setProps: { ...DAY, duffel: 1, blanket: 1, mugP: 1, capHook: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [70, 285, 40], [40, 225, 560], { fov: 48, sx: 480 }),
        aim("L0.end+0.4", [85, 280, 90], [40, 230, 560], { fov: 45, sx: 480 }),
        aim("L1-0.05", [-200, 290, 400], [300, 150, 930], { fov: 48, cut: true }),
        aim("L1:For-0.1", [90, 280, 480], [300, 255, 950], { fov: 40, cut: true }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, age: 30, until: "L1-0.05", carry: [{ kind: "phone" }], keys: [{ at: 0, x: 40, z: 560, yaw: 200, pose: "phoneFar", expr: "worried", motion: "idle" }, { at: "L0:teenager", expr: "shocked" }, { at: "L0:stolen", expr: "smug" }] },
        { id: THEO, look: "theoBare", seed: 5, age: 30, seatY: 92, from: "L1-0.05", keys: [{ at: 0, x: 300, z: 950, yaw: 180, pose: "sit", expr: "calm", motion: "idle" }, { at: "L1:For", expr: "smirk", yaw: 195 }] },
      ],
    },
  },
  again: {
    setProps: { ...MORNING, mugP: 1, mugT: 1, toast: 1, duffel: 1, capHook: 1 },
    stage3d: {
      room: "apartment",
      cam: [
        onPip(0, { fov: 40 }),
        onTheo("L1-0.1", { cut: true, fov: 40 }),
        aim("L2-0.05", [-420, 280, 320], PIP_HEAD, { cut: true, fov: 38 }),
        onTheo("L2:Not-0.15", { cut: true, fov: 38 }),
        aim("L2.end+0.7", [-190, 280, 350], THEO_HEAD, { fov: 35 }),
      ],
      actors: [
        pipSits(30, [{ at: 0, expr: "happy" }, { at: "L1", expr: "calm" }, { at: "L2", expr: "sad" }]),
        theoSits(30, "theoBare", [{ at: 0, expr: "calm" }, { at: "L1", expr: "smirk" }, { at: "L2", expr: "think" }, { at: "L2:Not", expr: "sad" }, { at: "L2:more", expr: "calm" }]),
      ],
    },
  },
  last_line: {
    setProps: { ...MORNING, marks: 8, sums: 8, top30: 1, mugP: 1, mugT: 1, duffel: 1, capHook: 1 },
    setKeys: jump("topNew", [0, 0], ["L1:spent", 1]),
    stage3d: {
      room: "apartment",
      cam: [
        aim(0, [-424, 306, 336], [-752, 279, 252], { fov: 51, raw: true }),
        aim("L0.end+0.5", [-432, 308, 336], [-752, 281, 252], { fov: 49, ease: "linear", raw: true }),
        aim("L1-0.05", [-160, 300, 40], [-660, 250, 290], { fov: 46, cut: true }),
        aim("L1:spent-0.15", [-470, 358, 320], [-752, 350, 246], { fov: 28, cut: true, raw: true }),
        aim("L1:And-0.1", [-140, 296, 30], [-640, 262, 300], { fov: 44, cut: true }),
        aim("L1.end+1.2", [-170, 294, 60], [-640, 264, 300], { fov: 41 }),
      ],
      actors: [
        { id: PIP, look: "pip", seed: 3, age: 30, from: "L1-0.05", until: "L1:spent-0.15", keys: [{ at: 0, ...FRAME_AT, pose: "stand", expr: "calm", motion: "idle" }] },
        { id: PIP, look: "pip", seed: 3, age: 30, from: "L1:And-0.1", keys: [{ at: 0, ...FRAME_AT, yaw: 60, pose: "stand", expr: "happy", motion: "idle" }] },
        { id: THEO, look: "theoBare", seed: 5, age: 30, from: "L1-0.05", until: "L1:spent-0.15", carry: [{ kind: "pencil", hand: "B" }], keys: [{ at: 0, x: -600, z: 350, yaw: 230, pose: "stand", expr: "happy", motion: "idle" }] },
        { id: THEO, look: "theoBare", seed: 5, age: 30, from: "L1:And-0.1", carry: [{ kind: "pencil", hand: "B" }], keys: [{ at: 0, x: -600, z: 350, yaw: 200, pose: "stand", expr: "smirk", motion: "idle" }, { at: "L1:next", expr: "happy" }] },
      ],
    },
  },

  /* ------------------------------------------------------------ the outro */
  report: {},
  vote: {},
  end: {
    setProps: { ...NIGHT, lamp: 0.35, pend: 0, star: 1, starX: 120, starY: 1705, hour: 23 },
    stage3d: {
      room: "apartment",
      cam: [aim(0, [20, 250, 560], [0, 330, 1200], { fov: 50 }), aim("L0:Flint", [20, 255, 640], [0, 345, 1200], { fov: 48 }), aim("end", [20, 258, 700], [0, 350, 1200], { fov: 46, ease: "linear" })],
      actors: [{ id: PIP, look: "pip", seed: 3, age: 30, keys: [{ at: 0, x: -118, z: 1060, yaw: 25, pose: "lookUp", expr: "awe", motion: "idle" }] }],
    },
  },
};

export const STAGE: Record<string, Stage> = Object.fromEntries(Object.entries(STAGED).map(([id, st]) => [id, poised(st)]));
