import { sampleFlint, sampleWarden, type FlintState, type WardenState } from "../engine/keyframes";

/**
 * Named poses for the Rift stage (episode scenes key Flint and the Shadow Warden by name).
 * Each pose is sampled once from the hand-animated BirthOfFlint timeline (rift/engine/keyframes.ts), so the
 * episode reuses that choreography's joints, blade angles and cape tension without copying them.
 * Flint's `dy` is the pose's height above the ground in that timeline (airborne poses are negative).
 */
const FLINT_AT = {
  dive: 9.15,
  land: 9.3,
  settle: 9.52,
  brace: 10.6,
  parryPrep: 11.4,
  parry: 11.72,
  guard: 12.25,
  idle: 13.8,
  crouch: 14.95,
  leap: 15.25,
  windup: 15.72,
  slash: 16.02,
  flip: 16.45,
  spin: 16.85,
  uppercut: 17.12,
  recoil: 17.48,
  skid: 17.95,
  stop: 18.65,
  smirk: 20.1,
  sprintStart: 20.95,
  stride1: 21.3,
  stride2: 21.62,
  stride3: 21.95,
  chamber: 22.35,
  thrust: 22.88,
  hold: 24.18,
  follow: 24.65,
  shoulder: 25.7,
} as const;
export type FlintPose = keyof typeof FLINT_AT;
const GROUND = 880;
export const FLINT_POSES = Object.fromEntries(
  Object.entries(FLINT_AT).map(([k, t]) => {
    const s = sampleFlint(t);
    // the timeline's body angle accumulates whole turns (-360 after the flip): wrap it to ±180 so mixing two
    // poses never spins Flint through a lying-down angle
    const bodyRot = ((((s.bodyRot + 180) % 360) + 360) % 360) - 180;
    return [k, { ...s, bodyRot, visible: true, dy: s.y - GROUND }];
  }),
) as Record<FlintPose, FlintState & { dy: number }>;

const WARDEN_AT = {
  hidden: 0,
  emerge: 6.2,
  windup: 7.65,
  slam: 8.42,
  blocked: 9.3,
  reel: 11.75,
  idle: 13.4,
  hit: 16.05,
  hit2: 17.15,
  swipe: 17.52,
  pierced: 23.2,
  overload: 24.18,
  shatter: 25.8,
} as const;
export type WardenPose = keyof typeof WARDEN_AT;
export const WARDEN_POSES = Object.fromEntries(Object.entries(WARDEN_AT).map(([k, t]) => [k, sampleWarden(t)])) as Record<WardenPose, WardenState>;
