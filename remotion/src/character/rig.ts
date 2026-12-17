/**
 * Stick-figure rig. A pose is a handful of joint angles (degrees); forward
 * kinematics turns it into points. Angles:
 *   0   = limb points straight down
 *   +90 = limb points forward (the way the figure faces)
 *   180 = straight up
 * Elbow bends are added to the upper-arm angle (+ = forearm swings forward/up).
 * Knee bends are added to the thigh angle (- = shin swings back, the natural way).
 * "B" = back limb (drawn behind the body, slightly darker). "F" = front limb.
 */

export type Pose = {
  lean: number; // torso lean, + = forward
  head: number; // head tilt relative to torso, + = nod forward
  sB: number;
  eB: number;
  sF: number;
  eF: number;
  hB: number;
  kB: number;
  hF: number;
  kF: number;
  /** 1 = keep the hands clear of the head (default); 0 = the pose puts them on the head on purpose */
  hc: number;
};

/**
 * Body builds. Adults are about 4 heads tall (long legs and torso), kids about 3.2 heads (the old
 * chibi build), so a grown-up never reads as a child. The head is the same size in both builds
 * (all head art is drawn for headR 46); what changes is the body under it.
 */
export type Build = "adult" | "kid";
export const BUILDS = {
  adult: { thigh: 70, shin: 68, torso: 116, neck: 10, headR: 46, upperArm: 56, foreArm: 54, shoulderDrop: 22, limbWidth: 13, torsoWidth: 15 },
  kid: { thigh: 52, shin: 52, torso: 92, neck: 8, headR: 46, upperArm: 46, foreArm: 44, shoulderDrop: 20, limbWidth: 13, torsoWidth: 15 },
};
export type Proportions = (typeof BUILDS)["adult"];
export const PROPORTIONS: Proportions = BUILDS.adult;
/** standing height (feet to top of head) of a build at scale 1 */
export const figureHeight = (build: Build = "adult") => {
  const L = BUILDS[build];
  return L.thigh + L.shin + L.torso + L.neck + L.headR * 2;
};

/**
 * Standing height by age as a share of the adult's: the median of the CDC stature-for-age table (2000, boys: 115.7 cm
 * at six, 122.0 at seven, 128.1 at eight ... 176.8 at twenty). Height hardly changes above sixteen, and drops by up to
 * 8 cm a year between fifteen and eleven.
 */
const STATURE: [number, number][] = [[6, 0.654], [7, 0.69], [8, 0.725], [9, 0.756], [10, 0.785], [11, 0.813], [12, 0.845], [13, 0.885], [14, 0.928], [15, 0.962], [16, 0.982], [17, 0.992], [18, 0.996], [20, 1]];
export const statureAt = (age: number) => {
  if (age <= STATURE[0][0]) return STATURE[0][1];
  for (let i = 1; i < STATURE.length; i++) {
    const [a1, h1] = STATURE[i];
    const [a0, h0] = STATURE[i - 1];
    if (age <= a1) return h0 + ((h1 - h0) * (age - a0)) / (a1 - a0);
  }
  return 1;
};
/**
 * The body at an age: real height, a head that is nearly grown while the body isn't (a six-year-old's head is about
 * nine tenths of an adult's), shorter legs for the height, thinner limbs. `girth` narrows shoulders and hips of
 * dressed figures. Twenty and over is exactly the adult build.
 */
export const ageBuild = (age: number): Proportions & { girth: number } => {
  const A = BUILDS.adult;
  const h = statureAt(age);
  if (h >= 1) return { ...A, girth: 1 };
  const k = (h - STATURE[0][1]) / (1 - STATURE[0][1]);
  const headR = A.headR * (0.87 + 0.13 * k);
  const body = figureHeight("adult") * h - 2 * headR;
  const full = A.thigh + A.shin + A.torso + A.neck;
  const legs = body * (0.505 + ((A.thigh + A.shin) / full - 0.505) * k);
  const neck = body * (A.neck / full);
  const torso = body - legs - neck;
  const tr = torso / A.torso;
  const w = 0.82 + 0.18 * k;
  return {
    thigh: legs * (A.thigh / (A.thigh + A.shin)),
    shin: legs * (A.shin / (A.thigh + A.shin)),
    torso,
    neck,
    headR,
    upperArm: A.upperArm * tr * (1.04 - 0.04 * k),
    foreArm: A.foreArm * tr * (1.04 - 0.04 * k),
    shoulderDrop: A.shoulderDrop * tr,
    limbWidth: A.limbWidth * w,
    torsoWidth: A.torsoWidth * w,
    girth: 0.72 + 0.28 * k,
  };
};

const P = (p: Partial<Pose>): Pose => ({
  lean: 0,
  head: 0,
  sB: 8,
  eB: 10,
  sF: -6,
  eF: 12,
  hB: 7,
  kB: -5,
  hF: -7,
  kF: 0,
  hc: 1,
  ...p,
});

/** The pose library. Add new poses here; they become available to every episode. */
export const POSES = {
  stand: P({}),
  relaxed: P({ sB: 4, eB: 6, sF: -2, eF: 8, head: 4 }),
  /** hand up beside the face (kept forward of it, so the wave never hides behind the head) */
  wave: P({ sF: 84, eF: 70, sB: 6, eB: 10, head: -4 }),
  shock: P({ lean: -8, head: -8, sB: -104, eB: -42, sF: 104, eF: 42, hB: 12, kB: -6, hF: -12, kF: -4 }),
  think: P({ head: 8, lean: 2, sF: 40, eF: 130, sB: 25, eB: 85 }),
  point: P({ sF: 92, eF: 0, sB: 6, eB: 12, head: -2 }),
  reachUp: P({ lean: 6, sF: 138, eF: 18, sB: -146, eB: -14, head: -14 }),
  reachDown: P({ lean: 18, head: 22, sF: 18, eF: 2, sB: 30, eB: 40, hB: -20, kB: -30, hF: 10, kF: -20 }),
  reachForward: P({ lean: 10, sF: 80, eF: 4, sB: 70, eB: 10 }),
  celebrate: P({ sB: -118, eB: -26, sF: 118, eF: 26, head: -10, hB: 8, hF: -8 }),
  sad: P({ lean: 12, head: 18, sB: 0, eB: 4, sF: -2, eF: 4 }),
  shrug: P({ head: -6, sB: 35, eB: 105, sF: 30, eF: 110 }),
  sit: P({ lean: -4, hB: 88, kB: -92, hF: 84, kF: -86, sF: 35, eF: 45, sB: 30, eB: 40 }),
  lie: P({ sB: 6, eB: 4, sF: 2, eF: 4, hB: 2, kB: 0, hF: -2, kF: 0, head: -4 }),
  float: P({ lean: 8, head: -6, sB: -64, eB: 24, sF: 104, eF: 24, hB: 26, kB: -42, hF: -18, kF: -30 }),
  starfish: P({ lean: 0, head: -4, sB: -112, eB: 6, sF: 116, eF: 4, hB: 26, kB: -6, hF: -26, kF: -6 }),
  holdOn: P({ lean: 4, head: -10, sB: -150, eB: -8, sF: 146, eF: 10, hB: 22, kB: -18, hF: 40, kF: -24 }),
  /** tucked into a ball, arms hugging the shins (hands stay clear of the face) */
  curl: P({ lean: 30, head: 25, sB: -40, eB: 85, sF: -32, eF: 80, hB: 95, kB: -120, hF: 90, kF: -115 }),
  anchor: P({ lean: -6, head: -16, sF: 150, eF: 8, sB: -40, eB: 10, hB: 12, kB: -4, hF: -14, kF: 0 }),
  hug: P({ lean: 4, sB: 80, eB: 60, sF: 85, eF: 55, head: 6 }),
  /** human chain: front arm reaches ahead (to the person in front), back arm trails for the next one */
  chainLink: P({ lean: 0, head: -6, sF: 124, eF: 6, sB: -30, eB: -6, hB: 16, kB: -18, hF: -10, kF: -12 }),
  /** both hands closed around something in front of the face (pole, railing, car door). Hands stay clear of the head. */
  grab: P({ lean: 4, head: -10, sF: 118, eF: 10, sB: 138, eB: 6, hB: 18, kB: -22, hF: -12, kF: -16 }),
  /** sitting ON THE FLOOR: legs out in front, hands planted behind (never reads as a chair) */
  floorSit: P({ lean: -12, head: 4, hF: 86, kF: -4, hB: 82, kB: -2, sB: -30, eB: 0, sF: -24, eF: 4 }),
  /** sitting on the floor hugging the knees (waiting, watching a sunrise) */
  sitKnees: P({ lean: 10, head: -8, hF: 128, kF: -150, hB: 122, kB: -146, sF: 96, eF: 46, sB: 90, eB: 50 }),
  /** a hard landing: knees bent deep, hands toward the floor */
  landCrouch: P({ lean: 34, head: -22, hF: 72, kF: -122, hB: 52, kB: -112, sF: 40, eF: -10, sB: 22, eB: -6 }),
  /** a kick: the wind-up (kicking leg drawn back, knee bent, arms out for balance) and the strike (leg swung
   *  through and up, body leaning back). Key them about 0.2 s apart with blend 0.15 */
  kickBack: P({ lean: 4, head: 6, sF: -34, eF: 24, sB: 44, eB: 22, hF: -42, kF: -84, hB: 4, kB: -6 }),
  kick: P({ lean: -14, head: 10, sF: -46, eF: 12, sB: 56, eB: 14, hF: 78, kF: -6, hB: 8, kB: -8 }),
  /** leaning back hauling something in front (rope, a friend) */
  pull: P({ lean: -22, head: 6, sF: 82, eF: 10, sB: 74, eB: 14, hF: 24, kF: -10, hB: -18, kB: -4 }),
  /** stretched out straight, arms ahead: gliding after a push-off */
  glide: P({ lean: 0, head: -8, sF: 150, eF: 2, sB: 126, eB: 4, hF: -4, kF: 0, hB: 6, kB: -4 }),
  /** both hands up in front, working at something above (taping a window) */
  workHigh: P({ lean: 4, head: -14, sF: 142, eF: 24, sB: 118, eB: 34, hF: -8, kF: -6, hB: 8, kB: -10 }),
  /** crouched, both hands pushing something low in front (stuffing a towel under a door) */
  workLow: P({ lean: 40, head: -18, sF: -6, eF: 14, sB: -16, eB: 22, hF: 96, kF: -128, hB: 80, kB: -120 }),
  /** arms straight out in front, bracing for impact */
  brace: P({ lean: -10, head: -8, sF: 92, eF: 0, sB: 84, eB: 2, hF: -10, kF: -6, hB: 12, kB: -8 }),
  /** ouch: front hand rubbing the back of the head (heads are too big to reach the top), other arm out */
  holdHead: P({ lean: 14, head: 12, sF: 193, eF: -48, sB: -40, eB: 20, hF: -6, kF: -8, hB: 8, kB: -10, hc: 0 }),
  /** kicking off a surface with the feet: legs bent, ready to spring */
  crouchFloat: P({ lean: 20, head: -10, sF: 120, eF: 20, sB: 100, eB: 30, hF: 110, kF: -120, hB: 96, kB: -110 }),
  /** chin up, looking at the sky (the stars coming back) */
  lookUp: P({ lean: -8, head: -30, sB: 6, eB: 8, sF: -2, eF: 10 }),
  /** front wrist raised across the body, head down: checking a watch */
  watch: P({ lean: 4, head: 20, sF: 46, eF: 104, sB: 34, eB: 70 }),
  /** leaning in, fists low and forward: shouting at someone */
  shout: P({ lean: 10, head: -6, sF: 28, eF: 34, sB: 22, eB: 30, hF: -9, kF: 0, hB: 9, kB: -4 }),
  /** arms flung out wide, palms up: "for YEARS" */
  armsOut: P({ lean: 2, head: -8, sF: 70, eF: 10, sB: -64, eB: -10, hF: -9, kF: 0, hB: 9, kB: -4 }),
  /** fist raised to a door, mid-knock (alternate with reachForward to hammer) */
  knock: P({ lean: 6, head: -4, sF: 104, eF: 64, sB: 12, eB: 16 }),
  /* seated variants: in 3D every pose named sit* takes the seated legs and hip height (actor3d SEATED) */
  /** seated, both hands forward on a steering wheel */
  /** pedalling a bike: alternate pedalA / pedalB (one knee up, the other leg pushed down) about every 0.3 s */
  pedalA: P({ lean: 14, head: -6, sF: 62, eF: 20, sB: 58, eB: 24, hF: 104, kF: -118, hB: 58, kB: -40 }),
  pedalB: P({ lean: 14, head: -6, sF: 62, eF: 20, sB: 58, eB: 24, hF: 58, kF: -40, hB: 104, kB: -118 }),
  sitDrive: P({ lean: 6, head: -2, sF: 62, eF: 34, sB: 52, eB: 40, hB: 88, kB: -92, hF: 84, kF: -86 }),
  /** seated, checking a watch */
  sitWatch: P({ lean: 12, head: 36, sF: 10, eF: 70, sB: 34, eB: 70, hB: 88, kB: -92, hF: 84, kF: -86 }),
  /** seated, pointing ahead */
  sitPoint: P({ lean: 2, head: -4, sF: 92, eF: 0, sB: 14, eB: 24, hB: 88, kB: -92, hF: 84, kF: -86 }),
  /** seated at a table, forearms up on its edge (eating, writing, watching someone) */
  sitTable: P({ lean: 10, head: 2, sF: 34, eF: 62, sB: 28, eB: 66, hB: 88, kB: -92, hF: 84, kF: -86 }),
  /** seated, phone held to the ear */
  sitPhone: P({ lean: 4, head: 6, sF: 62, eF: 112, sB: 28, eB: 60, hB: 88, kB: -92, hF: 84, kF: -86, hc: 0 }),
  /** standing, phone to the ear */
  phoneEar: P({ lean: 2, head: 6, sF: 62, eF: 112, sB: 6, eB: 10, hc: 0 }),
  /** standing, reading a phone: the hand at chest height, about 35 cm ahead, the head bent to it */
  phoneRead: P({ lean: 3, head: 12, sF: 26, eF: 98, sB: 8, eB: 14, hc: 0 }),
  /** standing, phone held out at arm's length to read it (eyes that need glasses) */
  phoneFar: P({ lean: -5, head: 6, sF: 80, eF: 4, sB: 20, eB: 40 }),
  /** one hand on the small of the back, the other busy in front (an older back, making breakfast) */
  achyBack: P({ lean: 12, head: 8, sF: 52, eF: 36, sB: -34, eB: 62 }),
  /** grabbing the front knee: bent forward, both hands down on it */
  kneeGrab: P({ lean: 38, head: -12, sF: 16, eF: 12, sB: 26, eB: 6, hF: 68, kF: -86, hB: -2, kB: -8, hc: 0 }),
  /** bent forward with the head through a fence, feet braced behind (hold the bars with `grip`, see `stuck`) */
  stuckBars: P({ lean: 36, head: 26, sF: 40, eF: 40, sB: 34, eB: 44, hF: 16, kF: -22, hB: -14, kB: -8, hc: 0 }),
  /** a one-legged squat with a phone at the ear, the other leg held straight out (showing off a knee) */
  pistol: P({ lean: 22, head: -8, sF: 66, eF: 112, sB: 74, eB: 6, hF: 84, kF: -6, hB: 92, kB: -118, hc: 0 }),
  /** seated and asleep: chin on the chest, hands in the lap */
  sitSleep: P({ lean: 16, head: 36, sF: 8, eF: 24, sB: 8, eB: 24, hB: 88, kB: -92, hF: 84, kF: -86 }),
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof POSES;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const out = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => {
    out[k] = lerp(a[k], b[k], t);
  });
  return out;
};

export const addPose = (a: Pose, d: Partial<Pose>): Pose => {
  const out = { ...a };
  (Object.keys(d) as (keyof Pose)[]).forEach((k) => {
    out[k] = a[k] + (d[k] ?? 0);
  });
  return out;
};

/** Procedural motion cycles layered on top of a pose. */
export type Motion = "none" | "idle" | "walk" | "run" | "float" | "flail" | "wave" | "swim" | "tremble" | "swing";

/** Returns a pose delta + body offset for a motion at time t (seconds). */
export const motionLayer = (
  motion: Motion,
  t: number,
  seed: number,
): { d: Partial<Pose>; bob: number; spin: number } => {
  const ph = t * Math.PI * 2;
  const s = seed * 1.7;
  switch (motion) {
    case "idle": {
      const b = Math.sin(ph / 3.2 + s);
      return { d: { lean: b * 1.2, sB: b * 2, sF: -b * 2, head: b * 1.5 }, bob: 0, spin: 0 };
    }
    case "walk": {
      const w = Math.sin(ph / 0.95 + s);
      const c = Math.cos(ph / 0.95 + s);
      return {
        d: {
          lean: 4 + Math.abs(c) * 1.5,
          head: -Math.abs(c) * 2.5,
          hF: w * 26,
          hB: -w * 26,
          kF: -Math.max(0, -c) * 38 - 4,
          kB: -Math.max(0, c) * 38 - 4,
          sF: -w * 22,
          sB: w * 22,
          // the forearm swings a beat behind the upper arm
          eF: 14 + Math.max(0, -w) * 18,
          eB: 14 + Math.max(0, w) * 18,
        },
        bob: Math.abs(c) * -4,
        spin: 0,
      };
    }
    case "run": {
      const w = Math.sin(ph / 0.56 + s);
      const c = Math.cos(ph / 0.56 + s);
      return {
        d: {
          lean: 16,
          head: -10,
          hF: w * 48,
          hB: -w * 48,
          kF: -Math.max(0, -c) * 85 - 10,
          kB: -Math.max(0, c) * 85 - 10,
          sF: -w * 55,
          sB: w * 55,
          eF: 85,
          eB: 85,
        },
        bob: Math.abs(c) * -10,
        spin: 0,
      };
    }
    case "float": {
      const a = Math.sin(ph / 3.4 + s);
      const b = Math.sin(ph / 2.6 + s * 2);
      return {
        d: { sB: a * 10, sF: -b * 12, eB: b * 8, eF: a * 8, hB: b * 8, hF: -a * 8, kB: a * 10, kF: b * 10, head: a * 4 },
        bob: Math.sin(ph / 4 + s) * 10,
        spin: Math.sin(ph / 7 + s) * 6,
      };
    }
    case "flail": {
      // panicked paddling in the air: big but readable (≈0.8 s per stroke), two slightly detuned
      // arms so it never looks mechanical
      const a = Math.sin(ph / 0.85 + s);
      const b = Math.sin(ph / 0.74 + s + 1.3);
      const c = Math.sin(ph / 1.9 + s * 0.7);
      return {
        d: { sB: a * 40 + c * 8, sF: -b * 40 - c * 6, eB: b * 26, eF: a * 26, hB: b * 18, hF: -a * 18, kB: -Math.abs(a) * 22, kF: -Math.abs(b) * 22, head: a * 4 },
        bob: Math.sin(ph / 0.9) * 4,
        spin: Math.sin(ph / 3 + s) * 8,
      };
    }
    case "swim": {
      const a = Math.sin(ph / 1.1 + s);
      return {
        d: { sF: a * 70 + 60, sB: -a * 70 + 60, eF: 20, eB: 20, hF: a * 18, hB: -a * 18 },
        bob: a * 6,
        spin: 0,
      };
    }
    case "wave": {
      const a = Math.sin(ph / 0.5);
      return { d: { eF: a * 28, sF: a * 6 }, bob: 0, spin: 0 };
    }
    case "swing": {
      // sitting on something too high: the shins swing from the knee, one after the other
      const a = Math.sin(ph / 1.15 + s);
      const b = Math.sin(ph / 3.2 + s);
      return { d: { kF: a * 17 + 4, kB: -a * 17 + 4, lean: b * 1.2, head: b * 1.5 }, bob: 0, spin: 0 };
    }
    case "tremble": {
      const a = Math.sin(ph / 0.09 + s);
      return { d: { lean: a * 1.2, head: a * 2, sB: a * 2, sF: -a * 2 }, bob: a * 1, spin: 0 };
    }
    default:
      return { d: {}, bob: 0, spin: 0 };
  }
};

type Pt = { x: number; y: number };
const dir = (deg: number): Pt => {
  const r = (deg * Math.PI) / 180;
  return { x: Math.sin(r), y: Math.cos(r) };
};
const add = (a: Pt, d: Pt, len: number): Pt => ({ x: a.x + d.x * len, y: a.y + d.y * len });

/**
 * Two-bone IK for an arm, in figure space. Returns the elbow and hand that reach `target` from
 * `shoulder` (the hand stops at full reach). `bend` = +1/-1 picks which side the elbow goes.
 */
export const reachArm = (shoulder: Pt, target: Pt, bend: 1 | -1 = 1, L: Proportions = PROPORTIONS) => {
  const a = L.upperArm;
  const b = L.foreArm;
  const dx = target.x - shoulder.x;
  const dy = target.y - shoulder.y;
  const raw = Math.hypot(dx, dy) || 0.001;
  const d = Math.min(a + b - 0.5, Math.max(Math.abs(a - b) + 4, raw));
  const ux = dx / raw;
  const uy = dy / raw;
  const cosA = (a * a + d * d - b * b) / (2 * a * d);
  const A = Math.acos(Math.max(-1, Math.min(1, cosA))) * bend;
  const ex = ux * Math.cos(A) - uy * Math.sin(A);
  const ey = ux * Math.sin(A) + uy * Math.cos(A);
  const elbow = { x: shoulder.x + ex * a, y: shoulder.y + ey * a };
  const hand = { x: shoulder.x + ux * d, y: shoulder.y + uy * d };
  return { elbow, hand, short: raw - d };
};

export type Skeleton = {
  hip: Pt;
  neck: Pt;
  shoulder: Pt;
  headC: Pt;
  headAngle: number;
  elbowB: Pt;
  handB: Pt;
  elbowF: Pt;
  handF: Pt;
  kneeB: Pt;
  footB: Pt;
  kneeF: Pt;
  footF: Pt;
};

const wrapDeg = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
/** band (deg) beyond the occluded zone that is compressed, so the remap blends back into the pose */
const HEAD_FAN = 24;
/** half-width (deg) of the quick pass across the head when an arm sweeps over it */
const HEAD_PASS = 15;
/**
 * Shoulder angle (absolute, dir() convention) adjusted so the hand and forearm are not hidden
 * behind the head: an arm raised over the head fans out to whichever side it is already leaning
 * toward. The remap is continuous (piecewise linear), so an arm sweeping over the head passes
 * behind it quickly instead of popping from one side to the other.
 */
export const clearOfHead = (A: number, e: number, shoulder: Pt, headC: Pt, L: Proportions): number => {
  const c = (Math.atan2(headC.x - shoulder.x, headC.y - shoulder.y) * 180) / Math.PI;
  const rel = wrapDeg(A - c);
  // a sharply folded arm (hands on the head) is placed there on purpose: leave it, fading the
  // correction out between 90° and 115° of elbow bend so nothing pops
  const keep = Math.min(1, Math.max(0, (115 - Math.abs(e)) / 25));
  if (Math.abs(rel) >= 90 || keep === 0) return A;
  // measured on the straight arm, so the clear angle is a smooth function of the body alone
  const visible = (ang: number) => {
    const hd = add(shoulder, dir(ang), L.upperArm + L.foreArm);
    const mid = add(shoulder, dir(ang), L.upperArm + L.foreArm * 0.5);
    return Math.hypot(hd.x - headC.x, hd.y - headC.y) >= L.headR + 18 && Math.hypot(mid.x - headC.x, mid.y - headC.y) >= L.headR + 4;
  };
  const sg = rel >= 0 ? 1 : -1;
  let w = 0;
  while (w < 70 && !visible(c + w * sg)) w += 0.5;
  if (w === 0) return A;
  const W = w + HEAD_FAN;
  const u = Math.abs(rel);
  if (u >= W) return A;
  const u2 = u <= HEAD_PASS ? (u / HEAD_PASS) * w : w + ((u - HEAD_PASS) * (W - w)) / (W - HEAD_PASS);
  return A + (u2 - u) * sg * keep;
};

/** a point in front of the face (where a front arm is tucked behind the head so the face shows) */
export const overFace = (sk: { headC: Pt; headAngle: number }, q: Pt, R: number) => {
  const a = (-sk.headAngle * Math.PI) / 180;
  const dx = q.x - sk.headC.x;
  const dy = q.y - sk.headC.y;
  const lx = dx * Math.cos(a) - dy * Math.sin(a);
  const ly = dx * Math.sin(a) + dy * Math.cos(a);
  return Math.hypot(lx, ly) < R * 1.15 && ly > -R * 0.4 && lx > -R * 0.25;
};

/**
 * Forward kinematics. Returns joint points in figure space.
 * grounded=true  -> origin (0,0) is the ground point under the lowest foot.
 * grounded=false -> origin (0,0) is the hip (good pivot for floating / spinning).
 */
export const solve = (p: Pose, grounded: boolean, L: Proportions = PROPORTIONS, clearHead = true): Skeleton => {
  const hip: Pt = { x: 0, y: 0 };
  const up = { x: Math.sin((p.lean * Math.PI) / 180), y: -Math.cos((p.lean * Math.PI) / 180) };
  const neck = add(hip, up, L.torso);
  const shoulder = add(neck, up, -L.shoulderDrop);
  const headAngle = p.lean + p.head;
  const hu = { x: Math.sin((headAngle * Math.PI) / 180), y: -Math.cos((headAngle * Math.PI) / 180) };
  const headC = add(neck, hu, L.neck + L.headR);

  // an arm raised over the head would vanish behind it (the figure reads as armless): fan it out
  // to the arm's own side just far enough that the hand and forearm stay in view
  const hc = clearHead ? Math.max(0, Math.min(1, p.hc ?? 1)) : 0;
  const aB = p.lean + p.sB + (clearOfHead(p.lean + p.sB, p.eB, shoulder, headC, L) - p.lean - p.sB) * hc;
  const aF = p.lean + p.sF + (clearOfHead(p.lean + p.sF, p.eF, shoulder, headC, L) - p.lean - p.sF) * hc;
  const elbowB = add(shoulder, dir(aB), L.upperArm);
  const handB = add(elbowB, dir(aB + p.eB), L.foreArm);
  const elbowF = add(shoulder, dir(aF), L.upperArm);
  const handF = add(elbowF, dir(aF + p.eF), L.foreArm);

  const kneeB = add(hip, dir(p.hB), L.thigh);
  const footB = add(kneeB, dir(p.hB + p.kB), L.shin);
  const kneeF = add(hip, dir(p.hF), L.thigh);
  const footF = add(kneeF, dir(p.hF + p.kF), L.shin);

  const sk: Skeleton = { hip, neck, shoulder, headC, headAngle, elbowB, handB, elbowF, handF, kneeB, footB, kneeF, footF };
  if (!grounded) return sk;

  const lowest = Math.max(footB.y, footF.y);
  const out = {} as Skeleton;
  (Object.keys(sk) as (keyof Skeleton)[]).forEach((k) => {
    const v = sk[k];
    (out as Record<string, unknown>)[k] = typeof v === "number" ? v : { x: v.x, y: v.y - lowest };
  });
  return out;
};
