import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import type { Drawable, Item, V3 } from "../stage";
import { box, quad } from "../stage";
import { ceilingLight, glowAt, plant, rainVolume } from "./furniture";
import { cityBand, item, num, type Room } from "./kit";

/**
 * LOBBY (EP04): the ground floor of your office tower. Polished stone, the KESTREL wall and the lifts at the back,
 * the reception desk, a bench along the glass front, and through the glass front (the right wall, x = 700) the
 * pavement, the Route 14 stop, the road and the buildings opposite. In the rain.
 *
 * Options: busZ the bus's front along the road (default 770: stopped at the doors);  busDoor 0..1 its front door;
 *   rain 0..1 (default 1);  binder 0..1 on the bench;  light "red" (default) | "green" the traffic light.
 *
 * Marks (200 = 1 m): lobby x -700..700, z 0..1100. The glass front at x 700, its doors z 380..620 (walk out at
 * z 500). Bench inside along the glass: seat x 560..650, z 640..940, top 90 (sit at x 610, yaw -90). Pavement
 * x 700..1150, the kerb at 1150, road 1150..1950 (the bus runs +z at x 1210..1720). With busZ 770 the bus's door
 * is at z 390..610, by the lobby doors: stand at its door at x 1130, z 500 (yaw 90). Theo drives on the right:
 * seated x 1600, z = busZ - 160 (ride "busZ", z -160), seatY 120. Reception desk x -360..80, z 820..900.
 */
const W = 700;
const D = 1100;
const H = 700;
const BX0 = 1210;
const BX1 = 1720;
const BL = 2400;
const BH = 620;

export const lobby: Room = (o, t, u) => {
  const rain = num(o, "rain", 1);
  const sky: [string, string, string] = ["#5E6B7C", "#8D99A6", "#B4BEC6"];
  const wet = (c: string) => mix(c, "#2A3240", 0.25 * rain);
  const under: Drawable[] = [];
  // outside: pavements, road with lane marks, the buildings opposite
  under.push(quad([W, 0, -8000], [1150, 0, -8000], [1150, 0, 9000], [W, 0, 9000], wet("#9C9A94"), { normal: [0, 1, 0] }));
  under.push(quad([1150, -16, -8000], [1950, -16, -8000], [1950, -16, 9000], [1150, -16, 9000], wet("#3E434B"), { normal: [0, 1, 0] }));
  under.push(...box([1140, -16, -8000], [1160, 0, 9000], wet("#B4B2AC")));
  for (let z = -8000; z < 9000; z += 700) under.push({ kind: "line", a: [1550, -15, z], b: [1550, -15, z + 360], stroke: "#E9E4DA", width: 6, opacity: 0.8 });
  under.push(quad([1950, 0, -8000], [2400, 0, -8000], [2400, 0, 9000], [1950, 0, 9000], wet("#9C9A94"), { normal: [0, 1, 0] }));
  under.push(...cityBand({ x0: 2400, x1: 2400 + 2600 * 5, z0: -6000, z1: 8000, groundY: 0, base: "#8A8478", hazeColor: sky[2], lit: 0.25, seed: 83, facing: "-x", hazeStart: 2000, hazeEnd: 16000 }));
  // reflections of the lights on the wet road
  if (rain > 0) for (let i = 0; i < 6; i++) under.push({ kind: "poly", pts: [[1250 + i * 110, -15, 1500], [1290 + i * 110, -15, 1500], [1300 + i * 110, -15, 2400], [1240 + i * 110, -15, 2400]], fill: i % 2 ? "#FFE2A8" : "#C9D8E8", opacity: 0.08 * rain });
  if (rain > 0) under.push(...rainVolume([W + 20, -16, -1200], [2300, 1100, 3200], t, Math.round(160 * rain), 13));

  // the lobby: stone floor, ceiling, back wall (lifts + KESTREL), left wall
  under.push(quad([-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D], "#D6D2CA", { normal: [0, 1, 0] }));
  for (let x = -W + 200; x < W; x += 200) under.push({ kind: "line", a: [x, 0.4, 0], b: [x, 0.4, D], stroke: "#BDB8AE", width: 1.6 });
  for (let z = 200; z < D; z += 200) under.push({ kind: "line", a: [-W, 0.4, z], b: [W, 0.4, z], stroke: "#BDB8AE", width: 1.6 });
  under.push(quad([-W, H, 0], [W, H, 0], [W, H, D], [-W, H, D], "#EEEBE4", { normal: [0, -1, 0] }));
  for (const z of [250, 550, 850]) under.push(ceilingLight(-500, 500, z - 15, z + 15, H, "#FFFBF0"));
  under.push(quad([-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D], "#E6E1D6", { normal: [0, 0, -1] }));
  under.push(quad([-600, 0, D - 1], [-100, 0, D - 1], [-100, H, D - 1], [-600, H, D - 1], "#4A3A2E", { normal: [0, 0, -1] }));
  for (const x0 of [60, 360]) {
    under.push(quad([x0, 0, D - 1], [x0 + 220, 0, D - 1], [x0 + 220, 460, D - 1], [x0, 460, D - 1], "#B8BEC4", { normal: [0, 0, -1] }));
    under.push({ kind: "line", a: [x0 + 110, 0, D - 2], b: [x0 + 110, 460, D - 2], stroke: "#8C9299", width: 2 });
  }
  under.push(quad([-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0], "#E2DDD2", { normal: [1, 0, 0] }));
  under.push(quad([-W, 0, 0], [W, 0, 0], [W, H, 0], [-W, H, 0], "#E6E1D6", { normal: [0, 0, 1] }));
  // the glass front's frame (the glass itself is an item, so people sort either side of it)
  under.push(...box([W - 8, H - 30, 0], [W + 8, H, D], "#2B2F36"));
  under.push(...box([W - 8, 0, 0], [W + 8, 14, 380], "#2B2F36"));
  under.push(...box([W - 8, 0, 620], [W + 8, 14, D], "#2B2F36"));

  const items: Item[] = [];
  {
    const g: Drawable[] = [quad([W, 0, 0], [W, 0, D], [W, H - 30, D], [W, H - 30, 0], "#BFD8E6", { opacity: 0.12 })];
    for (const z of [0, 380, 500, 620, D]) g.push({ kind: "line", a: [W, 0, z], b: [W, H - 30, z], stroke: "#2B2F36", width: z === 500 ? 3 : 6 });
    g.push({ kind: "line", a: [W, 460, 380], b: [W, 460, 620], stroke: "#2B2F36", width: 5 });
    items.push(item([W, H / 2, D / 2], g, { bounds: [[W - 2, 0, 0], [W + 2, H, D]] }));
  }
  // KESTREL on the wood wall
  items.push(item([-350, 470, D - 3], [{
    kind: "bill",
    at: [-350, 470, D - 3],
    render: (sx, sy, k) => <text x={sx} y={sy} textAnchor="middle" dominantBaseline="middle" fontFamily={fonts.display} fontWeight={700} fontSize={50 * k} letterSpacing={6 * k} fill="#E9DCC4">KESTREL</text>,
  }], { bounds: [[-560, 440, D - 5], [-140, 500, D - 1]] }));
  // reception desk, bench, plants
  items.push(item([-140, 110, 860], box([-360, 0, 820], [80, 220, 900], "#4A3A2E", { top: "#E9E4DA" })));
  items.push(item([605, 45, 790], [...box([560, 0, 640], [650, 90, 940], "#3A3A3E", { top: "#5A4636" })], { seat: "base" }));
  if (num(o, "binder", 0) > 0) items.push(item([600, 98, 720], box([570, 90, 690], [630, 104, 760], "#243B5E", { top: "#2F4E7A" })));
  items.push(...plant(-600, 120, "#3A3A3E", 300));
  items.push(...plant(600, D - 80, "#3A3A3E", 300));
  // the stop on the pavement: pole and the 14 plate; the traffic light at the corner
  items.push(item([1100, 220, 260], box([1094, 0, 254], [1106, 440, 266], "#2B2F36")));
  items.push(item([1100, 400, 260], [{
    kind: "bill",
    at: [1100, 400, 260],
    render: (sx, sy, k) => (
      <g>
        <circle cx={sx} cy={sy} r={34 * k} fill="#F4F1EA" stroke="#2F8F86" strokeWidth={8 * k} />
        <text x={sx} y={sy + 2 * k} textAnchor="middle" dominantBaseline="middle" fontFamily={fonts.display} fontWeight={800} fontSize={32 * k} fill="#1E2A40">14</text>
      </g>
    ),
  }], { bounds: [[1090, 360, 250], [1110, 440, 270]] }));
  const red = String(o.light ?? "red") !== "green";
  items.push(item([1130, 260, 1900], [
    ...box([1124, 0, 1894], [1136, 520, 1906], "#2B2F36"),
    ...box([1110, 400, 1880], [1150, 520, 1920], "#1E2024"),
  ]));
  // the bus (front at z = busZ, running +z): sides, front, back and roof as separate items, so the driver sits
  // between them and shows through the glass
  const bz = num(o, "busZ", 770);
  const b0 = bz - BL;
  const door = Math.max(0, Math.min(1, num(o, "busDoor", 0)));
  const DZ0 = bz - 380;
  const DZ1 = bz - 160;
  const body = "#2F8F86";
  const cream = "#EDE6D6";
  const side = (x: number, hasDoor: boolean): Item => {
    const P = (y: number, z: number): V3 => [x, y, z];
    const d: Drawable[] = [];
    const strip = (y0: number, y1: number, z0: number, z1: number, c: string, op?: number) => d.push({ kind: "poly", pts: [P(y0, z0), P(y0, z1), P(y1, z1), P(y1, z0)], fill: c, opacity: op });
    if (hasDoor) {
      strip(40, 300, b0, DZ0, body);
      strip(40, 300, DZ1, bz, body);
      strip(300, 520, b0, DZ0, "#9FC3D6", 0.3);
      strip(300, 520, DZ1, bz, "#9FC3D6", 0.3);
      // the door's two glass leaves slide apart along the body
      const half = (DZ1 - DZ0) / 2;
      const off = half * 0.92 * door;
      strip(40, 540, DZ0 - off, DZ0 + half - off, "#9FC3D6", 0.35);
      strip(40, 540, DZ0 + half + off, DZ1 + off, "#9FC3D6", 0.35);
      d.push({ kind: "line", a: P(40, DZ0 + half - off), b: P(540, DZ0 + half - off), stroke: "#2B2F36", width: 4 });
      d.push({ kind: "line", a: P(40, DZ0 + half + off), b: P(540, DZ0 + half + off), stroke: "#2B2F36", width: 4 });
      strip(540, BH, b0, bz, cream);
      strip(520, 540, b0, DZ0, cream);
      strip(520, 540, DZ1, bz, cream);
    } else {
      strip(40, 300, b0, bz, body);
      strip(300, 520, b0, bz, "#9FC3D6", 0.3);
      strip(520, BH, b0, bz, cream);
    }
    for (let z = b0 + 300; z < bz - 100; z += 340) if (!hasDoor || z < DZ0 - 10 || z > DZ1 + 10) d.push({ kind: "line", a: P(300, z), b: P(520, z), stroke: "#2B2F36", width: 5 });
    if (hasDoor) {
      d.push({ kind: "line", a: P(300, b0), b: P(300, DZ0), stroke: "#2B2F36", width: 4 });
      d.push({ kind: "line", a: P(300, DZ1), b: P(300, bz), stroke: "#2B2F36", width: 4 });
    } else d.push({ kind: "line", a: P(300, b0), b: P(300, bz), stroke: "#2B2F36", width: 4 });
    return item([x, BH / 2, bz - BL / 2], d, { bounds: [[x - 2, 40, b0], [x + 2, BH, bz]] });
  };
  items.push(side(BX0, true));
  items.push(side(BX1, false));
  items.push(item([(BX0 + BX1) / 2, BH, bz - BL / 2], [quad([BX0, BH, b0], [BX1, BH, b0], [BX1, BH, bz], [BX0, BH, bz], "#D9D3C4")], { bounds: [[BX0, BH - 2, b0], [BX1, BH + 2, bz]] }));
  items.push(item([(BX0 + BX1) / 2, 50, bz - BL / 2], [quad([BX0, 60, b0], [BX1, 60, b0], [BX1, 60, bz], [BX0, 60, bz], "#5E646C")], { bounds: [[BX0, 58, b0], [BX1, 62, bz]] }));
  items.push(item([(BX0 + BX1) / 2, BH / 2, bz], [
    quad([BX0, 40, bz], [BX1, 40, bz], [BX1, 220, bz], [BX0, 220, bz], body),
    quad([BX0, 220, bz], [BX1, 220, bz], [BX1, 520, bz], [BX0, 520, bz], "#9FC3D6", { opacity: 0.28 }),
    quad([BX0, 520, bz], [BX1, 520, bz], [BX1, BH, bz], [BX0, BH, bz], "#1E2024"),
    { kind: "line", a: [BX0, 220, bz], b: [BX1, 220, bz], stroke: "#2B2F36", width: 5 },
    { kind: "line", a: [(BX0 + BX1) / 2, 220, bz], b: [(BX0 + BX1) / 2, 520, bz], stroke: "#2B2F36", width: 4 },
    ...box([BX0 + 30, 90, bz], [BX0 + 90, 120, bz + 4], "#FFF1C9"),
    ...box([BX1 - 90, 90, bz], [BX1 - 30, 120, bz + 4], "#FFF1C9"),
  ], { bounds: [[BX0, 40, bz - 2], [BX1, BH, bz + 4]] }));
  items.push(item([(BX0 + BX1) / 2, 570, bz + 3], [{
    kind: "bill",
    at: [(BX0 + BX1) / 2, 570, bz + 3],
    render: (sx, sy, k) => <text x={sx} y={sy} textAnchor="middle" dominantBaseline="middle" fontFamily={fonts.display} fontWeight={800} fontSize={44 * k} letterSpacing={3 * k} fill="#FFC94A">14 CITY</text>,
  }], { bounds: [[BX0, 530, bz + 2], [BX1, 610, bz + 4]] }));
  items.push(item([(BX0 + BX1) / 2, BH / 2, b0], [quad([BX0, 40, b0], [BX1, 40, b0], [BX1, BH, b0], [BX0, BH, b0], body)], { bounds: [[BX0, 40, b0 - 2], [BX1, BH, b0 + 2]] }));
  for (const z of [bz - 420, b0 + 460]) for (const x of [BX0 + 20, BX1 - 60]) items.push(item([x + 20, 50, z], box([x, -16, z - 60], [x + 40, 100, z + 60], "#1E2024")));
  // the driver's seat (Theo sits on it)
  items.push(item([1600, 80, bz - 150], box([1560, 60, bz - 190], [1640, 120, bz - 110], "#3A3A3E"), { seat: "base" }));

  return {
    sky,
    under,
    items,
    lamp: { at: [0, H - 20, 550], color: "#FFF4DE", strength: 0.6 },
    glow: (B) => (
      <>
        {glowAt(B, [1130, red ? 495 : 425, 1880], 90, red ? "#FF4A3A" : "#3DDBB0", 0.85, `tl${u}`)}
        {glowAt(B, [BX0 + 60, 105, bz + 6], 140, "#FFF1C9", 0.5, `bh1${u}`)}
        {glowAt(B, [BX1 - 60, 105, bz + 6], 140, "#FFF1C9", 0.5, `bh2${u}`)}
      </>
    ),
  };
};
