import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import { NATURAL_SKY } from "../../world/palettes";
import { actorItem } from "../actor3d";
import type { Drawable, Item, V3 } from "../stage";
import { box, quad } from "../stage";
import { decal } from "./decal";
import { glowAt } from "./furniture";
import { item, num, rnd, type Room } from "./kit";
import { bus as busProp, car, cylinder, footballSvg, lamppost, plane, solid, suitcase, suitcaseHandle } from "./props";
import { WorldRift } from "../../rift/stage/WorldRift";
import { project } from "../stage";
import { PhaseRipple, phaseClip, phaseId } from "../phase";

/**
 * AVENUE (EP05): your own neighbourhood on a bright Saturday morning: a two-lane road between brick terraces
 * (three storeys, sash windows, front doors up a step) and a run of small shops, plane trees in the pavement,
 * lampposts along both kerbs, parked cars, the yellow number 14 at its stop. Nothing like EP03's night street.
 *
 * Real scale (200 = 1 m): a 6 m road (x -600..600), 2.5 m pavements to the house fronts at x ±1100, 2.8 m storeys,
 * 5 m lampposts every 8 m at x ±650 (z -3200 + 1600 n), a 12 m bus.
 *
 * Options (setProps / setKeys):
 *   dusk      0..1 the sky dims toward an unnatural, storm-dark twilight (the crack is open)
 *   crack     0..1 the crack: a hairline sliver of violet and gold hanging over the road at crackX/Y/Z
 *             (default 0, 260, 2600) that grows to 1.5 m;  crackOpen 0..1 it widens into a tear
 *   bus       1: the number 14 at its stop (right lane x 120..520, front at busZ, default 5200)
 *   cars      1: cars parked along both kerbs
 *   ballX / ballY  the kid's football (ballZ, default 1300) against the gable wall (x -1100);  ballRing 0..1
 *             a ripple on the wall where it went through
 *   THE TEAR (crackOpen > 0): the crack rips into the Rift portal standing on the road (6.5 m tall, its foot on
 *             the tarmac, centre y 650 at crackX/crackZ), drawn by rift/stage/WorldRift in the street itself.
 *             riftCity / riftCitadel 0..1 what is seen through it;  riftEyes 0..1 the two eyes;  riftSurge 0..1 glow;
 *             wardenIn / wardenOut 0..1 the Shadow Warden appears in it, then pushes out of it;  wardenReach 0..1 its
 *             claw reaches toward world x reachX (default -300);  wardenReel 0..1 it recoils;  ghost 0..1 the half of
 *             Pip that went through travels into it (ghostFrom: start, in tear half-widths);  pull 0..1 litter and
 *             leaves stream into it
 *             suitX / suitZ / suitYaw / suitTilt: Theo's suitcase on the road (suitX 99999: none); suitY lifts it
 *             (flying on the tear's pull), suitHandle = how far its telescopic handle is out (0.6). Its grip bar
 *             is the anchor "suitHandle": hands on it stay on the case however it is keyed.
 *   bikeZ     the cyclist's z riding toward the camera along x 650 (through the lamppost at z 1600); bikeRing
 *             0..1 a ripple on the post
 *
 * Marks: the gable wall (plain brick, no windows: lean on it) on the left side, x -1100, z 900..2100: stand at
 * x -1000, facing it is yaw -90. Shops on the right: CORNER SHOP z -400..600, FLORIST z 600..1500, BAKERY
 * z 2700..3600. Pavements x ±700..±1080 (people walk at x ±850..±1000). The bus stop at x 760, z 4200.
 */
const KERB = 600;
const FRONT = 1100;
const LAMP_X = 650;
const Z0 = -6000;
const Z1 = 20000;

type Bld = { z0: number; z1: number; h: number; col: string; shop?: string; awning?: string; gable?: boolean; render?: boolean };
const BRICK = ["#9A4E3A", "#8C5440", "#A8634A", "#7E4A3A", "#B06E52"];
const RENDER = ["#E9DCC4", "#D9CDB2", "#C9D3B8"];

const row = (s: -1 | 1): Bld[] => {
  const fixed: Bld[] =
    s === 1
      ? [
          { z0: -2400, z1: -1400, h: 1700, col: BRICK[1] },
          { z0: -1400, z1: -400, h: 1900, col: RENDER[0], render: true },
          { z0: -400, z1: 600, h: 1750, col: BRICK[0], shop: "CORNER SHOP", awning: "#2E7D6B" },
          { z0: 600, z1: 1500, h: 1700, col: RENDER[2], render: true, shop: "FLORIST", awning: "#C79A3A" },
          { z0: 1500, z1: 2700, h: 2000, col: BRICK[2] },
          { z0: 2700, z1: 3600, h: 1800, col: BRICK[3], shop: "BAKERY", awning: "#B4553F" },
          { z0: 3600, z1: 4700, h: 1900, col: RENDER[1], render: true },
        ]
      : [
          { z0: -2400, z1: -1300, h: 1800, col: BRICK[3] },
          { z0: -1300, z1: -200, h: 1700, col: BRICK[4] },
          { z0: -200, z1: 900, h: 1900, col: RENDER[0], render: true, shop: "NEWS", awning: "#4E6E8E" },
          { z0: 900, z1: 2100, h: 1750, col: BRICK[0], gable: true },
          { z0: 2100, z1: 3200, h: 1850, col: BRICK[1] },
          { z0: 3200, z1: 4300, h: 2000, col: RENDER[2], render: true, shop: "CAFÉ", awning: "#2E7D6B" },
          { z0: 4300, z1: 5300, h: 1700, col: BRICK[2] },
        ];
  const out = [...fixed];
  let z = fixed[fixed.length - 1].z1;
  let i = 0;
  while (z < Z1) {
    const w = 900 + rnd(i + s * 7, 1) * 500;
    const r = rnd(i + s * 9, 2) < 0.3;
    out.push({ z0: z, z1: z + w, h: 1600 + rnd(i + s * 5, 3) * 600, col: r ? RENDER[i % 3] : BRICK[(i + (s > 0 ? 1 : 3)) % BRICK.length], render: r });
    z += w;
    i++;
  }
  z = fixed[0].z0;
  i = 0;
  while (z > Z0) {
    const w = 900 + rnd(i + s * 11, 4) * 500;
    out.push({ z0: z - w, z1: z, h: 1600 + rnd(i + s * 13, 5) * 600, col: BRICK[(i + 2) % BRICK.length] });
    z -= w;
    i++;
  }
  return out;
};
const LEFT = row(-1);
const RIGHT = row(1);

export const avenue: Room = (o, t, u) => {
  const dusk = Math.max(0, Math.min(1, num(o, "dusk", 0)));
  const DUSK: [string, string, string] = ["#151A22", "#3A3B3E", "#8A6A48"];
  const sky = NATURAL_SKY.day.map((c, i) => mix(c, DUSK[i], dusk)) as [string, string, string];
  const sh = (c: string) => mix(c, "#1A1C22", dusk * 0.45);
  const under: Drawable[] = [];
  // ground, road, kerbs, pavements, the centre line
  under.push(quad([-90000, 0, -90000], [90000, 0, -90000], [90000, 0, 90000], [-90000, 0, 90000], sh("#9A9890"), { normal: [0, 1, 0] }));
  under.push(quad([-KERB, 0.5, Z0 - 40000], [KERB, 0.5, Z0 - 40000], [KERB, 0.5, Z1 + 40000], [-KERB, 0.5, Z1 + 40000], sh("#55585E"), { normal: [0, 1, 0] }));
  for (const s of [-1, 1]) {
    under.push(quad([s * KERB, 0.8, Z0 - 40000], [s * (KERB + 26), 0.8, Z0 - 40000], [s * (KERB + 26), 0.8, Z1 + 40000], [s * KERB, 0.8, Z1 + 40000], sh("#C9C6BC"), { normal: [0, 1, 0] }));
    for (let z = Z0; z < Z1; z += 240) under.push({ kind: "line", a: [s * (KERB + 26), 0.9, z], b: [s * FRONT, 0.9, z], stroke: sh("#8C8A82"), width: 2, opacity: 0.5 });
    // the yellow lines along the kerb
    under.push(quad([s * (KERB - 40), 0.9, Z0], [s * (KERB - 30), 0.9, Z0], [s * (KERB - 30), 0.9, Z1], [s * (KERB - 40), 0.9, Z1], sh("#E2B23A"), { normal: [0, 1, 0] }));
  }
  for (let z = Z0; z < Z1; z += 500) under.push(quad([-8, 0.9, z], [8, 0.9, z], [8, 0.9, z + 260], [-8, 0.9, z + 260], sh("#F2EEE6"), { normal: [0, 1, 0] }));

  const items: Item[] = [];
  /* ---------------- the terraces */
  for (const [s, list] of [[-1, LEFT], [1, RIGHT]] as [-1 | 1, Bld[]][]) {
    list.forEach((b, bi) => {
      const xf = s * FRONT;
      const xb = s * (FRONT + 1200);
      const n: V3 = [-s, 0, 0];
      const xw = xf - s * 2;
      const at = (z: number, y: number): V3 => [xw, y, z];
      const far = b.z0 > 9000 || b.z1 < -3000;
      const draw: Drawable[] = [...box([Math.min(xf, xb), 0, b.z0], [Math.max(xf, xb), b.h, b.z1], sh(b.col))];
      // roofline: a parapet and chimneys
      draw.push(...box([Math.min(xf, xf + s * 40) - 0, b.h, b.z0], [Math.max(xf, xf + s * 40), b.h + 40, b.z1], sh(mix(b.col, "#2B2B2B", 0.3))));
      draw.push(...box([s * (FRONT + 300) - 40, b.h, (b.z0 + b.z1) / 2 - 60], [s * (FRONT + 300) + 40, b.h + 220, (b.z0 + b.z1) / 2 + 60], sh(mix(b.col, "#000000", 0.15))));
      // brick courses (near buildings only)
      if (!b.render && !far) for (let y = 36; y < b.h; y += 36) draw.push({ kind: "line", a: at(b.z0, y), b: at(b.z1, y), stroke: sh(mix(b.col, "#2B1A14", 0.35)), width: 1.2, opacity: 0.45 });
      // upper floors: sash windows, white frames, sky in the glass
      const w = b.z1 - b.z0;
      const cols = Math.max(2, Math.round(w / 420));
      const pitch = w / cols;
      for (let r = 0; 620 + r * 560 + 320 < b.h - 60; r++) {
        if (b.gable) break;
        for (let c = 0; c < cols; c++) {
          const z0 = b.z0 + c * pitch + pitch * 0.28;
          const z1 = b.z0 + c * pitch + pitch * 0.72;
          const y0 = 640 + r * 560;
          draw.push(quad(at(z0 - 12, y0 - 14), at(z1 + 12, y0 - 14), at(z1 + 12, y0 + 334), at(z0 - 12, y0 + 334), sh("#F2EEE6"), { normal: n }));
          draw.push(quad([xw - s, y0, z0], [xw - s, y0, z1], [xw - s, y0 + 320, z1], [xw - s, y0 + 320, z0], sh(mix("#7E9CB8", "#C9DCEA", rnd(bi * 7 + r * 3 + c, 4) * 0.6)), { normal: n }));
          draw.push({ kind: "line", a: [xw - s * 2, y0 + 160, z0], b: [xw - s * 2, y0 + 160, z1], stroke: sh("#F2EEE6"), width: 4 });
        }
      }
      // ground floor: a shopfront (window, fascia, awning) or a front door and a bay window
      if (b.shop) {
        const z0 = b.z0 + 60;
        const z1 = b.z1 - 60;
        draw.push(quad(at(z0, 40), at(z1, 40), at(z1, 400), at(z0, 400), sh("#2B2B2B"), { normal: n }));
        draw.push(quad([xw - s, 50, z0 + 10], [xw - s, 50, z1 - 10], [xw - s, 390, z1 - 10], [xw - s, 390, z0 + 10], sh("#C8D6DE"), { normal: n }));
        draw.push(quad([xw - s * 1.5, 60, z0 + 20], [xw - s * 1.5, 60, z1 - 20], [xw - s * 1.5, 170, z1 - 20], [xw - s * 1.5, 170, z0 + 20], sh("#E6C78C"), { normal: n, opacity: 0.6 }));
        draw.push(quad(at(z0, 420), at(z1, 420), at(z1, 520), at(z0, 520), sh(b.awning ?? "#2E7D6B"), { normal: n }));
        const d = { o: s < 0 ? at(z0, 420) : at(z1, 420), u: [0, 0, s < 0 ? 1 : -1] as V3, w: z1 - z0 };
        draw.push(decal(`${u}sh${s}${bi}`, [d.o[0] - s, d.o[1], d.o[2]], d.u, d.w, 100, n,
          <text x={d.w / 2} y={72} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={58} fill="#FFF6DE" letterSpacing={6}>{b.shop}</text>,
        ));
      } else if (!b.gable) {
        const dz = b.z0 + w * 0.22;
        draw.push(quad(at(dz - 90, 0), at(dz + 90, 0), at(dz + 90, 420), at(dz - 90, 420), sh("#F2EEE6"), { normal: n }));
        draw.push(quad([xw - s, 10, dz - 74], [xw - s, 10, dz + 74], [xw - s, 400, dz + 74], [xw - s, 400, dz - 74], sh(["#2F5D50", "#1E3A5F", "#7E2F2A", "#2B2B2B"][bi % 4]), { normal: n }));
        draw.push(...box([xf - s * 2 - (s > 0 ? 60 : 0), 0, dz - 110], [xf - s * 2 + (s < 0 ? 60 : 0), 22, dz + 110], sh("#B8B2A6")));
        const wz0 = b.z0 + w * 0.45;
        const wz1 = b.z1 - w * 0.12;
        draw.push(quad(at(wz0 - 14, 110), at(wz1 + 14, 110), at(wz1 + 14, 430), at(wz0 - 14, 430), sh("#F2EEE6"), { normal: n }));
        draw.push(quad([xw - s, 124, wz0], [xw - s, 124, wz1], [xw - s, 416, wz1], [xw - s, 416, wz0], sh("#8FA8BE"), { normal: n }));
      }
      items.push(item([s * (FRONT + 600), b.h / 2, (b.z0 + b.z1) / 2], draw, { bounds: [[Math.min(xf, xb), 0, b.z0], [Math.max(xf, xb), b.h + 220, b.z1]] }));
    });
  }

  /* ---------------- lampposts, trees, parked cars */
  for (const s of [-1, 1])
    for (let z = -3200; z < 14000; z += 1600) {
      const x = s * LAMP_X;
      items.push(lamppost(x, z, s as 1 | -1));
      // a plane tree between each pair of lamps
      const tz = z + 800;
      // no tree on the pavement in front of the gable wall (z 900..2100): the kid plays football there, and a
      // trunk stood in the lens of every shot of it
      if (tz < 9000 && !(s === -1 && tz === 800)) {
        const tx = s * 900;
        items.push(item([tx, 500, tz], [
          solid(cylinder([tx, 0, tz], [tx, 600, tz], 20, 12, sh("#6B5A48"), { n: 10 })),
          ...[0, 1, 2, 3].map((k): Drawable => ({
            kind: "bill",
            at: [tx + (rnd(k + tz, 1) - 0.5) * 140, 700 + k * 70 + Math.sin(t * 1.3 + k) * 3, tz + (rnd(k + tz, 2) - 0.5) * 140],
            render: (sx, sy, kk) => <circle cx={sx} cy={sy} r={(170 - k * 20) * kk} fill={sh(["#4F8F52", "#5E9E5A", "#457E48", "#6AA862"][k])} />,
          })),
        ], { bounds: [[tx - 200, 0, tz - 200], [tx + 200, 1000, tz + 200]] }));
      }
    }
  if (num(o, "cars", 1) > 0) {
    // parked in the lane by the kerb (centre ±430: clear of the lampposts at ±650 and of the pavement), nose the
    // way that lane drives. None on the left between z 0 and 3000: the kid's wall and the crack must read clear.
    const spots: [number, number, string, "hatch" | "saloon"][] = [[-1, -1800, "#C0392B", "hatch"], [-1, 11500, "#2F6E8C", "saloon"], [-1, 6200, "#E9E4DA", "hatch"], [1, -2600, "#3F6B5C", "saloon"], [1, -1000, "#D9B26A", "hatch"], [1, 8000, "#4E6E8E", "hatch"], [-1, 9800, "#7E2F2A", "saloon"]];
    for (const [side, z, col, kind] of spots) items.push(...car(side * 430, z, { color: sh(col), dir: side > 0 ? -1 : 1, kind }));
  }
  // the bus stop and the number 14
  items.push(item([780, 250, 4200], [
    { kind: "line", a: [760, 0, 4000], b: [760, 480, 4000], stroke: sh("#2B2E35"), width: 6 },
    ...box([740, 380, 3960], [780, 470, 4040], sh("#E0533D")),
    quad([910, 0, 4060], [910, 0, 4560], [910, 420, 4560], [910, 420, 4060], sh("#9FC3D6"), { opacity: 0.35 }),
    ...box([880, 420, 4040], [1060, 440, 4580], sh("#2B2E35")),
  ], { bounds: [[740, 0, 3960], [1060, 480, 4580]] }));
  if (num(o, "bus", 0) > 0) items.push(...busProp(`bus${u}`, 320, num(o, "busZ", 5200), sh("#E8B530"), "14", 1, num(o, "busTilt", 0)));

  /* ---------------- the football against the gable wall */
  const bx = num(o, "ballX", 99999);
  // the ball spins with its travel (not with the clock): it rolls when it rolls
  const spin = num(o, "ballX", 0) * 1.6;
  if (bx > -FRONT - 50 && bx < 2000) {
    const by = num(o, "ballY", 20);
    const bz = num(o, "ballZ", 1300);
    items.push(item([bx, by + 22, bz], [{ kind: "custom", render: (B) => {
      const P = project(B, [bx, by + 22, bz]);
      if (!P) return null;
      const k = B.f / P.z;
      const ball = footballSvg(P.s[0], P.s[1], 22 * k, spin, `fb${u}`);
      if (bx > -FRONT + 24) return ball;
      // passing INTO the wall: cut by its plane, so it sinks in rather than vanishing
      const cut = phaseClip(B, { p: [-FRONT, 0, 0], n: [1, 0, 0] }, [bx, by + 22, bz], [-1, 0, 0]);
      if (!cut) return null;
      const id = phaseId();
      return (
        <g>
          <defs>
            <clipPath id={id}>
              <polygon points={cut.poly} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id})`}>{ball}</g>
        </g>
      );
    } }], { bounds: [[Math.max(bx - 22, -FRONT + 1), by, bz - 22], [Math.max(bx + 22, -FRONT + 2), by + 44, bz + 22]] }));
  }
  // the wall ripples where something phases through it (the ball: ballRing; Pip: wallPhase at wallPhaseY/Z)
  const wallRipple = (p: number, y: number, z: number, size: number, seed: number, key: string) => {
    if (p <= 0 || p >= 1) return;
    items.push(item([-FRONT + 2, y, z], [plane(`${key}${u}`, [-FRONT + 1.5, y + size / 2, z - size / 2], [0, 0, 1], [0, -1, 0], size, size, <PhaseRipple w={size} h={size} p={p} t={t} seed={seed} id={`${key}r${u}`} />)], { bounds: [[-FRONT + 1, y - size / 2, z - size / 2], [-FRONT + 2, y + size / 2, z + size / 2]] }));
  };
  wallRipple(num(o, "ballRing", 0), 50, num(o, "ballZ", 1300), 260, 3, "bwr");
  wallRipple(num(o, "wallPhase", 0), num(o, "wallPhaseY", 260), num(o, "wallPhaseZ", 1500), 760, 7, "pwr");
  /* ---------------- the cyclist (rides toward the camera along the lamp line, through the post at z 1600) */
  const bikeZ = num(o, "bikeZ", 99999);
  if (bikeZ < 30000) {
    // a real bicycle (side view in the plane x = LAMP_X, riding toward -z): round spoked wheels, a diamond frame,
    // saddle, handlebars, cranks that turn; the rider sits on the saddle, hands on the bars, and PEDALS
    const x = LAMP_X;
    const roll = (-bikeZ / 66) % (Math.PI * 2);
    const P = (y: number, dz: number): V3 => [x, y, bikeZ + dz];
    const L = (a: V3, b: V3, stroke: string, width: number): Drawable => ({ kind: "line", a, b, stroke, width });
    const wheel = (dz: number): Drawable[] => {
      const out: Drawable[] = [];
      const N = 28;
      for (let i = 0; i < N; i++) {
        const a0 = (i / N) * Math.PI * 2;
        const a1 = ((i + 1) / N) * Math.PI * 2;
        out.push(L(P(70 + Math.sin(a0) * 66, dz + Math.cos(a0) * 66), P(70 + Math.sin(a1) * 66, dz + Math.cos(a1) * 66), "#1C1C20", 7));
        out.push(L(P(70 + Math.sin(a0) * 58, dz + Math.cos(a0) * 58), P(70 + Math.sin(a1) * 58, dz + Math.cos(a1) * 58), "#9AA0A6", 2));
      }
      for (let i = 0; i < 8; i++) {
        const th = roll + (i / 8) * Math.PI * 2;
        out.push(L(P(70, dz), P(70 + Math.sin(th) * 58, dz + Math.cos(th) * 58), "#B8BDC2", 1.2));
      }
      out.push(...cylinder([x - 7, 70, bikeZ + dz], [x + 7, 70, bikeZ + dz], 7, 7, "#8A8F96", { n: 8 }));
      return out;
    };
    const BB = P(74, 20);
    const ST = P(158, 44);
    const HT = P(160, -66);
    const HB = P(128, -76);
    const fr = "#C0392B";
    const crank = (t * 9) % (Math.PI * 2);
    const ped = (sgn: number): V3 => P(74 + Math.sin(crank) * 20 * sgn, 20 + Math.cos(crank) * 20 * sgn);
    items.push(item([x, 120, bikeZ], [
      ...wheel(-110),
      ...wheel(110),
      L(BB, ST, fr, 7),
      L(ST, HT, fr, 6),
      L(BB, HB, fr, 7),
      L(HB, HT, fr, 8),
      L(BB, P(70, 110), fr, 5),
      L(ST, P(70, 110), fr, 5),
      L(HB, P(70, -110), "#8A8F96", 5),
      L(ST, P(176, 52), "#8A8F96", 4),
      L(P(178, 36), P(176, 72), "#1C1C20", 8),
      L(HT, P(184, -74), "#8A8F96", 5),
      L([x - 26, 184, bikeZ - 76], [x + 26, 184, bikeZ - 76], "#1C1C20", 6),
      L(ped(1), ped(-1), "#3A3D42", 4),
      L([x - 10, ped(1)[1], ped(1)[2]], [x + 10, ped(1)[1], ped(1)[2]], "#1C1C20", 6),
      L([x - 10, ped(-1)[1], ped(-1)[2]], [x + 10, ped(-1)[1], ped(-1)[2]], "#1C1C20", 6),
    ], { bounds: [[x - 30, 0, bikeZ - 180], [x + 30, 200, bikeZ + 180]] }));
    const pedal: { t: number; pose: "pedalA" | "pedalB"; blend: number; x: number; z: number; yaw: number; expr: "happy"; motion: "none" }[] = [];
    for (let i = 0; i < 200; i++) pedal.push({ t: i * 0.35, pose: i % 2 ? "pedalB" : "pedalA", blend: 0.35, x, z: bikeZ + 52, yaw: 180, expr: "happy", motion: "none" });
    items.push(actorItem({ id: "cyclist", look: "jogger", seed: 61, keys: pedal, seatY: 176, ground: 0, grip: { f: 128, y: 184, w: 52 } }, t));
  }
  const bRing = num(o, "bikeRing", 0);
  if (bRing > 0 && bRing < 1) {
    // A 5 cm post is too thin for a surface ripple (a flat disc read as facing the wrong way). Instead, the POST
    // shivers where the bike goes through it: real 3D rings round the column travel up and down from the hit
    // height, the struck section glows, and sparks spray out along the bike's line (z) on both sides.
    const hitY = 130;
    const PZ = 1600;
    items.push(item([LAMP_X, 200, PZ], [{ kind: "custom", render: (B) => {
      const P = (q: V3) => project(B, q);
      const c = P([LAMP_X, hitY, PZ]);
      if (!c) return null;
      const k = B.f / c.z;
      const p = bRing;
      const fade = 1 - p;
      const ring = (y: number, r: number) => {
        const pts = Array.from({ length: 16 }, (_, i) => {
          const th = (i / 16) * Math.PI * 2;
          const q = P([LAMP_X + Math.cos(th) * r, y, PZ + Math.sin(th) * r]);
          return q ? `${q.s[0].toFixed(1)},${q.s[1].toFixed(1)}` : null;
        });
        return pts.every(Boolean) ? pts.join(" ") : null;
      };
      const g0 = P([LAMP_X, hitY - 90, PZ]);
      const g1 = P([LAMP_X, hitY + 90, PZ]);
      const glow = Math.sin(Math.PI * Math.min(1, p * 2.2));
      const rings: { y: number; o: number }[] = [];
      for (let i = 0; i < 3; i++) {
        const q = Math.max(0, Math.min(1, (p - i * 0.12) / 0.6));
        if (q <= 0 || q >= 1) continue;
        rings.push({ y: hitY + q * 220, o: 1 - q }, { y: Math.max(8, hitY - q * 130), o: 1 - q });
      }
      return (
        <g>
          {g0 && g1 ? (
            <g opacity={glow}>
              <line x1={g0.s[0]} y1={g0.s[1]} x2={g1.s[0]} y2={g1.s[1]} stroke="#7FF0C8" strokeWidth={70 * k} strokeLinecap="round" opacity={0.22} />
              <line x1={g0.s[0]} y1={g0.s[1]} x2={g1.s[0]} y2={g1.s[1]} stroke="#7FF0C8" strokeWidth={34 * k} strokeLinecap="round" opacity={0.5} />
              <line x1={g0.s[0]} y1={g0.s[1]} x2={g1.s[0]} y2={g1.s[1]} stroke="#FFFFFF" strokeWidth={8 * k} strokeLinecap="round" opacity={0.8} />
            </g>
          ) : null}
          {rings.map((r, i) => {
            const pts = ring(r.y, 30 + (1 - r.o) * 16);
            return pts ? (
              <g key={i} opacity={r.o}>
                <polygon points={pts} fill="none" stroke="#7FF0C8" strokeWidth={7 * k} />
                <polygon points={pts} fill="none" stroke="#FFFFFF" strokeWidth={2 * k} />
              </g>
            ) : null;
          })}
          {Array.from({ length: 14 }, (_, i) => {
            const side = i % 2 ? 1 : -1;
            const sp = 0.4 + rnd(i, 41) * 0.6;
            const q = P([LAMP_X + (rnd(i, 43) - 0.5) * 60, hitY + (rnd(i, 47) - 0.5) * 120 + p * 40, PZ + side * p * 260 * sp]);
            if (!q) return null;
            const sz = (8 + rnd(i, 53) * 8) * k * fade;
            const x = q.s[0];
            const y = q.s[1];
            return <path key={i} d={`M ${x} ${y - sz * 2} L ${x + sz * 0.6} ${y} L ${x} ${y + sz * 2} L ${x - sz * 0.6} ${y} Z M ${x - sz * 2} ${y} L ${x} ${y + sz * 0.6} L ${x + sz * 2} ${y} L ${x} ${y - sz * 0.6} Z`} fill="#FFFFFF" opacity={0.9 * fade} />;
          })}
        </g>
      );
    } }], { bounds: [[LAMP_X - 40, 0, PZ - 40], [LAMP_X + 40, 360, PZ + 40]], bias: 400 }));
  }

  /* ---------------- the crack */
  const crack = Math.max(0, Math.min(1, num(o, "crack", 0)));
  const cx = num(o, "crackX", 0);
  const cy = num(o, "crackY", 260);
  const cz = num(o, "crackZ", 2600);
  const open = Math.max(0, Math.min(1, num(o, "crackOpen", 0)));
  const portalY = cy + (650 - cy) * Math.min(1, open * 3);
  if (open > 0.02) {
    const reachX = num(o, "reachX", -300);
    items.push(item([cx, portalY, cz], [{ kind: "custom", render: (B) => {
      const P = project(B, [cx, portalY, cz]);
      if (!P) return null;
      const T = project(B, [reachX, 200, cz - 300]);
      const dirS = T ? Math.sign(T.s[0] - P.s[0]) || -1 : -1;
      return (
        <WorldRift
          sx={P.s[0]}
          sy={P.s[1]}
          k={B.f / P.z}
          t={t}
          open={open}
          surge={num(o, "riftSurge", 0)}
          city={num(o, "riftCity", 0)}
          citadel={num(o, "riftCitadel", 0)}
          eyes={num(o, "riftEyes", 0)}
          wardenIn={num(o, "wardenIn", 0)}
          wardenOut={num(o, "wardenOut", 0)}
          wardenReach={num(o, "wardenReach", 0)}
          reachDir={dirS}
          wardenReel={num(o, "wardenReel", 0)}
          ghost={num(o, "ghost", -1)}
          ghostFrom={num(o, "ghostFrom", -0.8)}
        />
      );
    } }], { bounds: [[cx - 480, 0, cz - 10], [cx + 480, 1320, cz + 10]] }));
  }
  const sX = num(o, "suitX", 99999);
  const anchors: Record<string, { p: V3; r?: V3 }> = {};
  if (sX < 5000) {
    const sZ = num(o, "suitZ", 2000);
    const sY = num(o, "suitY", 0);
    const sYaw = num(o, "suitYaw", 0);
    const sTilt = num(o, "suitTilt", 0);
    const sH = num(o, "suitHandle", 0.6);
    const hd = suitcaseHandle(sX, sY, sZ, sYaw, sH, sTilt);
    anchors.suitHandle = { p: hd.p, r: hd.r };
    items.push(item(hd.center, [suitcase(sX, sY, sZ, sYaw, "#2F6E8C", sH, sTilt)], { bounds: [[hd.box[0][0] - 4, hd.box[0][1], hd.box[0][2] - 4], [hd.box[1][0] + 4, hd.box[1][1] + 4, hd.box[1][2] + 4]] }));
  }
  if (crack > 0 && open <= 0.02) {
    items.push(item([cx, cy, cz], [{ kind: "bill", at: [cx, cy, cz], render: (sx, sy, k) => {
      const h = (40 + crack * 260 + open * 500) * k;
      const wv = (1.5 + open * 90) * k;
      const fi = Math.floor(t * 20);
      const pts: string[] = [];
      for (let i = 0; i <= 10; i++) {
        const f = i / 10;
        const jit = (rnd(i + fi * 3, 7) - 0.5) * 10 * k * (i % 10 ? 1 : 0);
        pts.push(`${(sx + jit + Math.sin(f * Math.PI) * wv).toFixed(1)},${(sy - h / 2 + f * h).toFixed(1)}`);
      }
      for (let i = 10; i >= 0; i--) {
        const f = i / 10;
        pts.push(`${(sx - Math.sin(f * Math.PI) * wv).toFixed(1)},${(sy - h / 2 + f * h).toFixed(1)}`);
      }
      return (
        <g>
          <ellipse cx={sx} cy={sy} rx={(30 + open * 220) * k} ry={h * 0.7} fill="#8B5CF6" opacity={0.18 + 0.08 * Math.sin(t * 9)} />
          <polygon points={pts.join(" ")} fill="#1A0F2E" stroke="#C4A2FF" strokeWidth={Math.max(2, 4 * k)} />
          <polyline points={pts.slice(0, 11).join(" ")} fill="none" stroke="#FFD27A" strokeWidth={Math.max(1, 2 * k)} />
        </g>
      );
    } }], { bounds: [[cx - 60, cy - 200, cz - 20], [cx + 60, cy + 200, cz + 20]] }));
  }
  if (crack > 0) {
    // leaves drifting toward it; when it pulls, leaves and paper stream in fast
    const pull = Math.max(0, Math.min(1, num(o, "pull", 0)));
    const nLeaves = 10 + Math.round(pull * 30);
    for (let i = 0; i < nLeaves; i++) {
      const ph = ((t * (0.22 + pull * 0.6) + rnd(i, 3)) % 1 + 1) % 1;
      const a0 = rnd(i, 5) * Math.PI * 2;
      const r = (1 - ph) * 900;
      const p: V3 = [cx + Math.cos(a0) * r * (1 + pull), portalY + Math.sin(a0) * r * 0.4 + (1 - ph) * 60 - pull * (1 - ph) * 300, cz - Math.abs(Math.sin(a0 * 1.7)) * r * (0.6 + pull)];
      items.push(item(p, [{ kind: "bill", at: p, render: (sx, sy, k) => <ellipse cx={sx} cy={sy} rx={10 * k} ry={5 * k} transform={`rotate(${t * 200 + i * 40} ${sx} ${sy})`} fill={i % 5 === 4 ? "#F2EEE6" : ["#C98A3A", "#8FA84A", "#B4553F"][i % 3]} opacity={Math.min(1, ph * 4) * crack} /> }]));
    }
  }

  return {
    sky,
    under,
    items,
    anchors,
    lamp: { at: [-3000, 6000, -2000], color: dusk > 0.5 ? "#D9B98A" : "#FFF1D6", strength: 0.8 - dusk * 0.3 },
    glow: (B) => <>{crack > 0 ? glowAt(B, [cx, cy, cz], 300 + open * 900, "#C4A2FF", 0.3 * crack + open * 0.3, `cg${u}`) : null}</>,
  };
};
