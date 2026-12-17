import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import type { Basis, Drawable, Item, V3 } from "../stage";
import { box, fogBand, lit, project, quad } from "../stage";
import { headTopAt } from "./flat6";
import { glowAt } from "./furniture";
import { item, num, rnd, solid as block, str, type Room } from "./kit";
import { car, cylinder, holdall, plane } from "./props";

/**
 * THE SEASIDE (EP06): Mrs. Okafor's sister's white house above the sea, in three builders: `seahouse` (the spare room
 * with the bed, the marked door frame and the wall phone), `seastep` (the front of the house, its step and garden,
 * facing the sea) and `coast` (the road there at dusk). White, sand and sea green; 200 units = 1 m.
 */
type Tod = "morning" | "day" | "dusk" | "night";
const SKY: Record<Tod, [string, string, string]> = {
  morning: ["#6FA8D8", "#BFDDEB", "#FBE7C6"],
  day: ["#3F8FD6", "#8CC6EC", "#DCF0F4"],
  dusk: ["#35466E", "#D98263", "#FFC081"],
  night: ["#081326", "#152A48", "#33507A"],
};
const SEA: Record<Tod, [string, string]> = { morning: ["#4E9FA6", "#A9D6D2"], day: ["#2E8FA0", "#8CCBD0"], dusk: ["#2F6079", "#86A6A8"], night: ["#10283C", "#2E4C6A"] };

/** the sea: a plane at height y from z0 outward along `dir`, hazing into the horizon, with moving glints and a surf line */
const sea = (y: number, z0: number, dir: 1 | -1, tod: Tod, t: number, u: string, x0 = -60000, x1 = 60000): Drawable[] => {
  const [near, far] = SEA[tod];
  const out: Drawable[] = [];
  const steps = [0, 500, 1400, 3200, 7000, 16000, 60000];
  for (let i = 0; i + 1 < steps.length; i++) {
    const c = mix(near, far, Math.min(1, i / (steps.length - 2)));
    out.push(quad([x0, y, z0 + dir * steps[i]], [x1, y, z0 + dir * steps[i]], [x1, y, z0 + dir * steps[i + 1]], [x0, y, z0 + dir * steps[i + 1]], c));
  }
  for (let i = 0; i < 70; i++) {
    const d = 300 + rnd(i, 3) ** 2 * 12000;
    const x = (rnd(i, 4) - 0.5) * (2600 + d * 1.7);
    const len = 60 + rnd(i, 5) * 160 + d * 0.02;
    const a = 0.5 + 0.5 * Math.sin(t * (0.7 + rnd(i, 6)) + i * 2.1);
    out.push({ kind: "line", a: [x - len, y + 1, z0 + dir * d], b: [x + len, y + 1, z0 + dir * d], stroke: tod === "night" ? "#9FC0DC" : "#FFFFFF", width: 5 + d * 0.0016, opacity: 0.1 + 0.3 * a });
  }
  out.push(fogBand({ color: SKY[tod][2], start: 9000, end: 52000, ground: y }, `sf${u}`));
  return out;
};

/** gulls: small gliding strokes far out over the water */
const gulls = (t: number, n: number, at: V3, spread: number, seed = 3): Drawable => ({
  kind: "custom",
  render: (B: Basis) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => {
        const p = project(B, [at[0] + Math.sin(t * 0.11 + i * 1.9) * spread, at[1] + Math.sin(t * 0.37 + i) * 70 + rnd(i, seed) * 360, at[2] + Math.cos(t * 0.09 + i * 2.3) * spread * 0.4]);
        if (!p) return null;
        const k = (B.f / p.z) * 46;
        const f = Math.sin(t * 3.1 + i * 1.7) * 0.22;
        return <path key={i} d={`M ${p.s[0] - k} ${p.s[1] - k * (0.18 + f)} Q ${p.s[0] - k * 0.42} ${p.s[1] - k * (0.52 + f)} ${p.s[0]} ${p.s[1]} Q ${p.s[0] + k * 0.42} ${p.s[1] - k * (0.52 + f)} ${p.s[0] + k} ${p.s[1] - k * (0.18 + f)}`} stroke="#F8FAFA" strokeWidth={k * 0.14} />;
      })}
    </g>
  ),
});

/* ============================================================================ THE SPARE ROOM */
/**
 * Options: tod "morning" | "day" | "dusk" | "night";  sleeper 1 the quilt rises over someone small in the bed (stage them
 *   `headOnly`);  marks 0..9 the pencil lines on the white door frame, climbing from the Wednesday one (6, 7, 8 ...);
 *   receiver 1 the handset is on its hook (0: someone has it);  lamp 0..1 the bedside lamp;  bag 1 the big bag (bagX 40, bagZ 700: by the bed)
 *
 * Marks: bed x -420..-160, z 470..880, mattress top 96; lying propped: x -290, z 640, yaw 180, tilt 74, bedY 110; sitting
 * on its edge: x -150, z 640, yaw 90, seatY 104. Window in the back wall x 20..300, y 165..400 (the sea). The marked
 * frame: right wall, opening z 380..540, marks on the architrave z 340..380 at x 472: stand at x 432, z 360, yaw -90.
 * Wall phone: right wall z 190, y 262 (hook); stand at x 395, z 210, yaw 60.
 */
const W = 480;
const D = 900;
const H = 470;
export const SEA_MARKS: [string, number][] = [["WED", 6], ["THU", 7], ["FRI", 8], ["SAT", 9], ["SUN", 10], ["MON", 11], ["TUE", 12], ["WED", 13], ["THU", 14]];
export const PHONE_AT: V3 = [W - 14, 262, 190];

export const seahouse: Room = (o, t, u) => {
  const tod = str(o, "tod", "morning") as Tod;
  const lamp = Math.max(0, Math.min(1, num(o, "lamp", 0)));
  const dark = tod === "night" ? 0.58 - lamp * 0.34 : tod === "dusk" ? 0.2 - lamp * 0.1 : 0;
  const dk = (c: string) => mix(c, "#0D1626", dark);
  const sky = SKY[tod];
  const under: Drawable[] = [];
  const [wx0, wx1, wy0, wy1] = [20, 300, 165, 400];
  // outside: the garden's edge, then the sea
  under.push(...sea(-420, D + 700, 1, tod, t, u));
  under.push(quad([-6000, -60, D], [6000, -60, D], [6000, -60, D + 760], [-6000, -60, D + 760], dk("#7FA067"), { normal: [0, 1, 0] }));
  for (let x = -900; x < 1300; x += 70) under.push(...box([x, -60, D + 700], [x + 40, 40, D + 712], dk("#F2EFE6")));
  under.push(...box([-900, -10, D + 698], [1300, 4, D + 702], dk("#E6E2D6")));
  under.push(gulls(t, 4, [500, 120, D + 5200], 1500));
  // the passage behind the marked doorway
  const r = W + 240;
  under.push(quad([W, 0, 260], [r, 0, 260], [r, 0, 660], [W, 0, 660], dk("#B79A72"), { normal: [0, 1, 0] }));
  under.push(quad([r, 0, 260], [r, 0, 660], [r, 420, 660], [r, 420, 260], dk("#E4EAE4"), { normal: [-1, 0, 0] }));
  under.push(quad([W, 0, 660], [r, 0, 660], [r, 420, 660], [W, 420, 660], dk("#DDE4DE"), { normal: [0, 0, -1] }));
  under.push(quad([W, 0, 260], [r, 0, 260], [r, 420, 260], [W, 420, 260], dk("#DDE4DE"), { normal: [0, 0, 1] }));
  under.push(quad([W, 420, 260], [r, 420, 260], [r, 420, 660], [W, 420, 660], dk("#F4F3EC"), { normal: [0, -1, 0] }));
  // a small framed picture of the bay
  under.push(quad([r - 1, 184, 394], [r - 1, 184, 526], [r - 1, 296, 526], [r - 1, 296, 394], dk("#A9825A"), { normal: [-1, 0, 0] }));
  under.push(quad([r - 2, 192, 402], [r - 2, 192, 518], [r - 2, 288, 518], [r - 2, 288, 402], dk("#CFE3E6"), { normal: [-1, 0, 0] }));
  under.push(quad([r - 3, 192, 402], [r - 3, 192, 518], [r - 3, 238, 518], [r - 3, 238, 402], dk("#6FA9A4"), { normal: [-1, 0, 0] }));
  under.push({ kind: "poly", pts: [[r - 4, 236, 448], [r - 4, 236, 478], [r - 4, 272, 463]], fill: dk("#FFFDF6"), normal: [-1, 0, 0] });
  // shell: scrubbed boards, white tongue-and-groove to the waist, sea-green above
  under.push(quad([-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D], dk("#C2A67E"), { normal: [0, 1, 0] }));
  for (let x = -W + 80; x < W; x += 80) under.push({ kind: "line", a: [x, 0.4, 0], b: [x, 0.4, D], stroke: dk("#A68B64"), width: 1.6, opacity: 0.7 });
  under.push(quad([-W, H, 0], [W, H, 0], [W, H, D], [-W, H, D], dk("#FBFAF4"), { normal: [0, -1, 0] }));
  const wall = dk("#DCE9E2");
  under.push({ kind: "poly", pts: [[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], holes: [[[wx0, wy0, D], [wx1, wy0, D], [wx1, wy1, D], [wx0, wy1, D]]], fill: lit(wall, [0, 0, -1]), normal: [0, 0, -1] });
  under.push(quad([-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0], lit(wall, [1, 0, 0]), { normal: [1, 0, 0] }));
  under.push({ kind: "poly", pts: [[W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0]], holes: [[[W, 0, 380], [W, 0, 540], [W, 400, 540], [W, 400, 380]]], fill: lit(wall, [-1, 0, 0]), normal: [-1, 0, 0] });
  under.push(quad([-W, 0, 0], [W, 0, 0], [W, H, 0], [-W, H, 0], dk("#D3E0D9"), { normal: [0, 0, 1] }));
  // white boards to the waist
  const bd = dk("#F8F7F0");
  const bs = dk("#D9DAD0");
  under.push(quad([-W + 1, 0, 0], [-W + 1, 0, D], [-W + 1, 150, D], [-W + 1, 150, 0], bd, { normal: [1, 0, 0] }));
  under.push(quad([-W, 0, D - 1], [W, 0, D - 1], [W, 150, D - 1], [-W, 150, D - 1], bd, { normal: [0, 0, -1] }));
  for (const [z0, z1] of [[0, 340], [580, D]]) under.push(quad([W - 1, 0, z0], [W - 1, 0, z1], [W - 1, 150, z1], [W - 1, 150, z0], bd, { normal: [-1, 0, 0] }));
  for (let x = -W + 40; x < W; x += 40) under.push({ kind: "line", a: [x, 0, D - 2], b: [x, 148, D - 2], stroke: bs, width: 1.4 });
  for (let z = 20; z < D; z += 40) {
    under.push({ kind: "line", a: [-W + 2, 0, z], b: [-W + 2, 148, z], stroke: bs, width: 1.4 });
    if (z < 335 || z > 585) under.push({ kind: "line", a: [W - 2, 0, z], b: [W - 2, 148, z], stroke: bs, width: 1.4 });
  }
  // the window: white frame, deep sill, a shell and a jar on it, thin curtains
  under.push({ kind: "line", a: [160, wy0, D - 1], b: [160, wy1, D - 1], stroke: dk("#FFFFFF"), width: 8 });
  under.push({ kind: "line", a: [wx0, 290, D - 1], b: [wx1, 290, D - 1], stroke: dk("#FFFFFF"), width: 6 });
  under.push(...box([wx0 - 14, wy0 - 16, D - 34], [wx1 + 14, wy0, D], dk("#FFFFFF")));
  under.push(...box([wx0 - 14, wy1, D - 10], [wx1 + 14, wy1 + 14, D], dk("#FFFFFF")));
  for (const [a, b] of [[wx0 - 46, wx0 + 22], [wx1 - 22, wx1 + 46]]) {
    under.push(quad([a, 120, D - 16], [b, 120, D - 16], [b, wy1 + 24, D - 16], [a, wy1 + 24, D - 16], dk("#F6F1E4"), { normal: [0, 0, -1], opacity: 0.94 }));
    for (let x = a + 12; x < b; x += 16) under.push({ kind: "line", a: [x, 120, D - 17], b: [x, wy1 + 24, D - 17], stroke: dk("#D9D0BA"), width: 2.4, opacity: 0.8 });
  }
  if (tod === "morning" || tod === "day") under.push({ kind: "poly", pts: [[wx0, 1, D], [wx1, 1, D], [wx1 - 60, 1, D - 460], [wx0 - 60, 1, D - 460]], fill: "#FFF0CC", opacity: 0.4 });
  // a rag rug
  for (let i = 0; i < 6; i++) under.push({ kind: "poly", pts: Array.from({ length: 22 }, (_, j) => [90 + Math.cos((j / 22) * Math.PI * 2) * (150 - i * 24), 1 + i * 0.1, 420 + Math.sin((j / 22) * Math.PI * 2) * (100 - i * 16)] as V3), fill: dk(["#6FA9A4", "#F1E4C6", "#D98C6A", "#F1E4C6", "#5E9490", "#F1E4C6"][i]), normal: [0, 1, 0] });
  // the white door frame and the heights on it
  const FX = W - 8;
  for (const [z0, z1] of [[340, 380], [540, 580]] as const) under.push(...box([FX, 0, z0], [W, 400, z1], dk("#FFFFFF")));
  under.push(...box([FX, 400, 334], [W, 424, 586], dk("#FFFFFF")));
  const marks = num(o, "marks", 0);
  for (let i = 0; i < Math.min(Math.ceil(marks), SEA_MARKS.length); i++) {
    const [d, a] = SEA_MARKS[i];
    const k = Math.min(1, marks - i);
    under.push(plane(`sm${a}${u}`, [FX - 0.6, headTopAt(a) + 9, 380], [0, 0, -1], [0, -1, 0], 44, 13, (
      <g>
        <path d={`M 0.5 9.3 Q ${0.5 + 4 * k} 8.7 ${0.5 + 7.5 * k} 9.1`} stroke="#4A4A4E" strokeWidth={1.1} fill="none" strokeLinecap="round" />
        <text x={10} y={11.6} fontSize={8.6} fontFamily={fonts.display} fontWeight={700} fill="#4A4A4E" opacity={k >= 1 ? 1 : 0}>{`${d}  ${a}`}</text>
      </g>
    )));
  }
  const items: Item[] = [];
  // the old wall phone: a cream box with a dial, its handset across the top, a curly cord
  {
    const [px, py, pz] = PHONE_AT;
    const c = dk("#2F6E6A");
    items.push(item([px, py - 20, pz], [
      ...box([W - 18, py - 62, pz - 24], [W, py - 6, pz + 24], c, { top: dk("#3C837E") }),
      plane(`dl${u}`, [W - 18.6, py - 10, pz + 24], [0, 0, -1], [0, -1, 0], 48, 52, (
        <g>
          <circle cx={24} cy={28} r={17} fill={dk("#F4EFE2")} />
          {Array.from({ length: 10 }, (_, i) => { const a = (i / 12) * Math.PI * 2 - 1.1; return <circle key={i} cx={24 + Math.cos(a) * 12} cy={28 + Math.sin(a) * 12} r={2.5} fill={dk("#24504D")} />; })}
          <circle cx={24} cy={28} r={5.5} fill={dk("#D9D3C4")} />
        </g>
      )),
      ...(num(o, "receiver", 1) > 0
        ? [...cylinder([W - 24, py, pz - 27], [W - 24, py, pz + 27], 5, 5, dk("#24504D"), { n: 10 }), ...cylinder([W - 30, py, pz - 27], [W - 18, py, pz - 27], 10, 10, dk("#24504D"), { n: 12 }), ...cylinder([W - 30, py, pz + 27], [W - 18, py, pz + 27], 10, 10, dk("#24504D"), { n: 12 })]
        : []),
    ], { bounds: [[W - 34, py - 64, pz - 38], [W, py + 12, pz + 38]] }));
  }
  // the bed: iron frame, white mattress, patchwork quilt
  items.push(block([-430, 0, 470], [-150, 50, 890], dk("#F2EFE6")));
  items.push(block([-420, 50, 478], [-160, 96, 884], dk("#FBF8F0")));
  items.push(item([-290, 190, 892], [
    ...[-424, -356, -290, -224, -156].map((x): Drawable => ({ kind: "line", a: [x, 50, 892], b: [x, 250, 892], stroke: dk("#3E6E6A"), width: 8 })),
    { kind: "line", a: [-424, 250, 892], b: [-156, 250, 892], stroke: dk("#3E6E6A"), width: 10 },
  ], { bounds: [[-430, 50, 889], [-150, 256, 896]] }));
  items.push(block([-380, 96, 790], [-200, 122, 876], dk("#FFFFFF"), { top: dk("#FFFFFF") }));
  const patch = ["#D98C6A", "#F1E4C6", "#6FA9A4", "#E9C46A", "#8FB39A", "#F1E4C6"];
  const quilt: Drawable[] = [];
  const hump = num(o, "sleeper", 0) > 0;
  const qy = (x: number, z: number) => 108 + (hump ? Math.max(0, 1 - ((x + 290) / 78) ** 2) * (z > 560 ? 26 : 12) : 0);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++) {
      const x0 = -422 + i * 44;
      const z0 = 474 + j * 50;
      quilt.push(quad([x0, qy(x0, z0), z0], [x0 + 44, qy(x0 + 44, z0), z0], [x0 + 44, qy(x0 + 44, z0 + 50), z0 + 50], [x0, qy(x0, z0 + 50), z0 + 50], dk(patch[(i * 2 + j * 3) % 6]), { stroke: dk("#FFFDF6"), strokeWidth: 1 } as object));
    }
  for (let j = 0; j < 5; j++) quilt.push(quad([-158, 40, 474 + j * 50], [-158, 40, 524 + j * 50], [-158, 108, 524 + j * 50], [-158, 108, 474 + j * 50], dk(mix(patch[(10 + j * 3) % 6], "#6A5A48", 0.16)), { normal: [1, 0, 0], stroke: dk("#FFFDF6"), strokeWidth: 1 } as object));
  for (let i = 0; i < 6; i++) quilt.push(quad([-422 + i * 44, 40, 474], [-378 + i * 44, 40, 474], [-378 + i * 44, qy(-378 + i * 44, 474), 474], [-422 + i * 44, qy(-422 + i * 44, 474), 474], dk(mix(patch[(i * 2) % 6], "#6A5A48", 0.2)), { normal: [0, 0, -1], stroke: dk("#FFFDF6"), strokeWidth: 1 } as object));
  items.push(item([-290, 112, 600], quilt, { bounds: [[-424, 40, 472], [-156, 136, 726]], bias: hump ? 140 : 60 }));
  items.push(item([-290, 112, 742], box([-422, 96, 724], [-158, 114, 764], dk("#FFFDF6"), { top: dk("#FFFFFF") }), hump ? { bias: 150 } : {}));
  // bedside table and lamp
  items.push(block([-130, 0, 800], [-50, 110, 880], dk("#E9E2D0")));
  items.push(item([-90, 150, 840], [...cylinder([-90, 110, 840], [-90, 150, 840], 12, 5, dk("#6FA9A4"), { n: 12 }), ...cylinder([-90, 148, 840], [-90, 190, 840], 30, 19, lamp > 0.05 ? "#FFE9BC" : dk("#F6F1E4"), { n: 16 })], { bounds: [[-120, 110, 810], [-60, 190, 870]] }));
  // the big bag it took to come here
  if (num(o, "bag", 0) > 0) items.push(holdall(num(o, "bagX", 40), num(o, "bagZ", 700), dk));
  return {
    sky,
    under,
    items,
    lamp: tod === "night" || tod === "dusk" ? { at: [-90, 190, 840], color: "#FFD9A0", strength: 0.4 + 0.5 * lamp } : { at: [160, 420, D + 900], color: "#FFF2D6", strength: 0.75 },
    glow: (B) => (lamp > 0.05 ? glowAt(B, [-90, 175, 840], 190, "#FFD9A0", 0.42 * lamp, `sl${u}`) : null),
  };
};

/* ============================================================================ THE STEP, FACING THE SEA */
/**
 * The front of the white house, seen from its garden. Options: tod;  door 0..1 the blue door open;  gate 0..1 the gate open.
 * Marks: the house front is z 0 (facing -z, the sea); the step x -90..90, z -90..0, top 46: sit at x 0, z -56, yaw 180,
 * seatY 58. The path x -55..55 runs to the gate at z -760; beyond the fence the ground drops to the sea (y -420).
 */
export const seastep: Room = (o, t, u) => {
  const tod = str(o, "tod", "day") as Tod;
  const dark = tod === "night" ? 0.5 : tod === "dusk" ? 0.14 : 0;
  const dk = (c: string) => mix(c, tod === "dusk" ? "#C98A62" : "#14203A", dark);
  const under: Drawable[] = [];
  under.push(...sea(-420, -1500, -1, tod, t, u));
  under.push(gulls(t, 6, [-300, 260, -5200], 1800, 5));
  // the headland: grass to the cliff edge
  under.push(quad([-9000, -420, -1500], [9000, -420, -1500], [9000, 0, -1240], [-9000, 0, -1240], dk("#B49C74")));
  under.push(quad([-9000, 0, -1240], [9000, 0, -1240], [9000, 0, 3000], [-9000, 0, 3000], dk("#86A86C"), { normal: [0, 1, 0] }));
  under.push(quad([-1400, 0.5, -760], [1400, 0.5, -760], [1400, 0.5, 0], [-1400, 0.5, 0], dk("#93B577"), { normal: [0, 1, 0] }));
  under.push(quad([-55, 1, -1240], [55, 1, -1240], [55, 1, -90], [-55, 1, -90], dk("#E4D6B4"), { normal: [0, 1, 0] }));
  for (let i = 0; i < 46; i++) under.push({ kind: "line", a: [(rnd(i, 1) - 0.5) * 2600, 0, -40 - rnd(i, 2) * 1100], b: [(rnd(i, 1) - 0.5) * 2600 + 5, 14 + rnd(i, 3) * 16, -40 - rnd(i, 2) * 1100], stroke: dk(i % 4 ? "#6F9457" : "#F4E7A8"), width: 4 });
  // the house: whitewashed, slate roof, a blue door, green shutters
  const HW = 620;
  const roof = 620;
  under.push(quad([-HW, 0, 0], [HW, 0, 0], [HW, roof, 0], [-HW, roof, 0], dk("#FBF9F1"), { normal: [0, 0, -1] }));
  under.push(quad([-HW, 0, 0], [-HW, 0, 700], [-HW, roof, 700], [-HW, roof, 0], dk("#E6E4DA"), { normal: [-1, 0, 0] }));
  under.push(quad([HW, 0, 0], [HW, 0, 700], [HW, roof, 700], [HW, roof, 0], dk("#E6E4DA"), { normal: [1, 0, 0] }));
  under.push(quad([-HW - 40, roof - 10, -50], [HW + 40, roof - 10, -50], [HW + 40, roof + 260, 350], [-HW - 40, roof + 260, 350], dk("#5E6C78")));
  for (let k = 1; k < 7; k++) under.push({ kind: "line", a: [-HW - 40, roof - 10 + k * 38, -50 + k * 57], b: [HW + 40, roof - 10 + k * 38, -50 + k * 57], stroke: dk("#4C5964"), width: 3 });
  const open = Math.max(0, Math.min(1, num(o, "door", 0)));
  under.push(quad([-62, 46, -1], [62, 46, -1], [62, 470, -1], [-62, 470, -1], dk("#FFFFFF"), { normal: [0, 0, -1] }));
  under.push(quad([-50, 46, -2], [50, 46, -2], [50, 458, -2], [-50, 458, -2], open > 0 ? dk("#C9A878") : dk("#2F6FA0"), { normal: [0, 0, -1] }));
  if (open < 1) {
    for (const [y0, y1] of [[80, 230], [260, 420]]) under.push(quad([-36, y0, -3], [36, y0, -3], [36, y1, -3], [-36, y1, -3], dk("#3A7DB0"), { normal: [0, 0, -1], opacity: 1 - open }));
    under.push({ kind: "line", a: [38, 236, -5], b: [38, 250, -5], stroke: dk("#D9B26A"), width: 6, opacity: 1 - open });
  }
  for (const cx of [-360, 360]) {
    under.push(quad([cx - 92, 190, -1], [cx + 92, 190, -1], [cx + 92, 400, -1], [cx - 92, 400, -1], dk("#FFFFFF"), { normal: [0, 0, -1] }));
    under.push(quad([cx - 80, 200, -2], [cx + 80, 200, -2], [cx + 80, 390, -2], [cx - 80, 390, -2], tod === "night" || tod === "dusk" ? "#FFD98E" : "#9CC4D4", { normal: [0, 0, -1] }));
    under.push({ kind: "line", a: [cx, 200, -3], b: [cx, 390, -3], stroke: dk("#FFFFFF"), width: 7 }, { kind: "line", a: [cx - 80, 300, -3], b: [cx + 80, 300, -3], stroke: dk("#FFFFFF"), width: 5 });
    for (const sx of [-1, 1]) under.push(quad([cx + sx * 96, 186, -4], [cx + sx * 140, 186, -4], [cx + sx * 140, 404, -4], [cx + sx * 96, 404, -4], dk("#5E9490"), { normal: [0, 0, -1] }));
    under.push(...box([cx - 96, 160, -34], [cx + 96, 190, -2], dk("#B4553F")));
    for (let i = 0; i < 12; i++) under.push({ kind: "bill", at: [cx - 84 + i * 15, 196, -22], render: (sx, sy, k) => <circle cx={sx} cy={sy + Math.sin(i * 3) * 5 * k} r={10 * k} fill={dk(["#E0705C", "#F4E7A8", "#6F9457"][i % 3])} /> });
  }
  const items: Item[] = [];
  items.push(item([0, 23, -45], box([-90, 0, -90], [90, 46, 0], dk("#D9D2C0"), { top: dk("#E9E3D3") }), { seat: "base" }));
  // the fence and its gate
  const F = -760;
  const g = (Math.max(0, Math.min(1, num(o, "gate", 0))) * 70 * Math.PI) / 180;
  const pickets = (x0: number, x1: number): Item => item([(x0 + x1) / 2, 60, F], [
    ...box([x0, 40, F - 3], [x1, 52, F + 3], dk("#F4F1E6")),
    ...box([x0, 96, F - 3], [x1, 108, F + 3], dk("#F4F1E6")),
    ...Array.from({ length: Math.floor((x1 - x0) / 34) }, (_, i) => box([x0 + i * 34 + 4, 0, F - 6], [x0 + i * 34 + 24, 132, F - 2], dk("#FFFDF6"))).flat(),
  ]);
  items.push(pickets(-1400, -70), pickets(70, 1400));
  const gp = (s: number, y: number): V3 => [-64 + Math.cos(g) * s, y, F - Math.sin(g) * s];
  items.push(item([0, 60, F - 20], [
    { kind: "line", a: gp(0, 46), b: gp(124, 46), stroke: dk("#F4F1E6"), width: 11 },
    { kind: "line", a: gp(0, 102), b: gp(124, 102), stroke: dk("#F4F1E6"), width: 11 },
    ...[10, 44, 78, 112].map((s): Drawable => ({ kind: "line", a: gp(s, 6), b: gp(s, 126), stroke: dk("#FFFDF6"), width: 18 })),
  ], { bounds: [[-70, 0, F - 130], [70, 136, F + 8]] }));
  return {
    sky: SKY[tod],
    under,
    items,
    lamp: { at: tod === "dusk" ? [-3000, 500, -6000] : [1800, 2200, -3000], color: tod === "dusk" ? "#FFB27A" : "#FFF6DC", strength: 0.7 },
    glow: () => null,
  };
};

/* ============================================================================ THE COAST ROAD */
/**
 * A two-lane road over the cliffs at dusk, running +z, the sea on the left, the hill on the right. Options: carZ the small
 * green car's middle (it drives +z in the left lane, x -150; its lights are on), key it "linear". Far ahead at z 15000
 * the white house with one lit window.
 */
export const coast: Room = (o, t, u) => {
  const tod = str(o, "tod", "dusk") as Tod;
  const sky = SKY[tod];
  const cz = num(o, "carZ", 0);
  const dk = (c: string) => mix(c, "#2A2A44", 0.3);
  const under: Drawable[] = [];
  under.push({
    kind: "custom",
    render: (B: Basis) => {
      const p = project(B, [-26000, 900, 60000]);
      if (!p) return null;
      return (
        <g>
          <circle cx={p.s[0]} cy={p.s[1]} r={230} fill="#FFD9A0" opacity={0.18} />
          <circle cx={p.s[0]} cy={p.s[1]} r={120} fill="#FFE2B0" opacity={0.28} />
          <circle cx={p.s[0]} cy={p.s[1]} r={58} fill="#FFF0CC" />
        </g>
      );
    },
  });
  // the sea fills the left and the distance, under the cliff
  const [near, far] = SEA[tod];
  under.push(quad([-60000, -900, -6000], [-900, -900, -6000], [-900, -900, 60000], [-60000, -900, 60000], mix(near, far, 0.35)));
  for (let i = 0; i < 80; i++) {
    const z = -1000 + rnd(i, 1) * 26000;
    const x = -1600 - rnd(i, 2) * 14000;
    under.push({ kind: "line", a: [x - 120, -899, z], b: [x + 120, -899, z], stroke: "#FFD9A8", width: 8 + z * 0.0009, opacity: 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(t * (0.7 + rnd(i, 3)) + i)) });
  }
  under.push(fogBand({ color: sky[2], start: 12000, end: 56000, ground: -900 }, `cf${u}`));
  // cliff edge, verge, road
  under.push(quad([-1300, -900, -6000], [-760, 0, -6000], [-760, 0, 40000], [-1300, -900, 40000], dk("#B09066")));
  under.push(quad([-760, 0, -6000], [9000, 0, -6000], [9000, 0, 40000], [-760, 0, 40000], dk("#8AA05E"), { normal: [0, 1, 0] }));
  under.push(quad([-320, 0.5, -6000], [320, 0.5, -6000], [320, 0.5, 40000], [-320, 0.5, 40000], dk("#767880"), { normal: [0, 1, 0] }));
  for (const x of [-300, 300]) under.push(quad([x - 6, 1, -6000], [x + 6, 1, -6000], [x + 6, 1, 40000], [x - 6, 1, 40000], dk("#EDE6D0"), { normal: [0, 1, 0] }));
  for (let z = -4000; z < 22000; z += 480) under.push(quad([-7, 1, z], [7, 1, z], [7, 1, z + 220], [-7, 1, z + 220], dk("#EDE6D0"), { normal: [0, 1, 0] }));
  // the hill on the right, in long folds
  for (const [x0, h, c] of [[700, 700, "#7E9656"], [1700, 1500, "#6F8850"], [3400, 2500, "#607A4C"]] as const) {
    const pts: V3[] = [];
    for (let z = -6000; z <= 30000; z += 1500) pts.push([x0 + 500, h * (0.6 + 0.4 * Math.sin(z * 0.00021 + x0)), z]);
    for (let i = 1; i < pts.length; i++) under.push(quad([x0, 0, pts[i - 1][2]], [x0, 0, pts[i][2]], pts[i], pts[i - 1], mix(dk(c), sky[2], Math.min(0.75, Math.max(0, pts[i][2] / 34000)))));
  }
  // the white house far ahead, one window lit
  under.push(...box([420, 0, 15000], [1000, 520, 15600], "#E9E0DA", { top: "#6A7480" }));
  under.push(quad([400, 520, 14960], [1020, 520, 14960], [960, 760, 15300], [460, 760, 15300], "#5E6470"));
  under.push(quad([560, 180, 14995], [700, 180, 14995], [700, 340, 14995], [560, 340, 14995], "#FFD98E"));
  const items: Item[] = [];
  // a low stone wall on the sea side, in stretches, and white marker posts
  for (let i = 0; i < 26; i++) {
    const z = -3600 + i * 700;
    items.push(block([-560, 0, z], [-520, 74, z + 560], dk("#A89C88"), { top: dk("#BDB19C") }));
    items.push(block([430, 0, z + 200], [446, 96, z + 216], dk("#F4F1E6")));
  }
  items.push(...car(-150, cz, { color: "#3F8A5C", kind: "hatch", lights: true }));
  return {
    sky,
    under,
    items,
    lamp: { at: [-9000, 800, 20000], color: "#FFB27A", strength: 0.7 },
    glow: (B) => (
      <>
        {/* headlights from ahead, tail lights from behind: never through the car */}
        {[-270, -30].map((x, i) => (B.cam.z > cz + 412 ? glowAt(B, [x, 106, cz + 412], 150, "#FFF0C0", 0.6, `h${i}${u}`) : B.cam.z < cz - 412 ? glowAt(B, [x, 128, cz - 412], 90, "#FF6A4A", 0.5, `h${i}${u}`) : null))}
        {glowAt(B, [630, 260, 14990], 420, "#FFD98E", 0.6, `hw${u}`)}
      </>
    ),
  };
};

