import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import type { Drawable, Item } from "../stage";
import { box, quad } from "../stage";
import { chair, glowAt, mug, pendant, plant, rainOnGlass, rainVolume, table } from "./furniture";
import { cityBand, item, num, str, type Room } from "./kit";

/**
 * DINER (EP04): a corner diner with a window wall onto the street. By day it is the coffee counter where you buy
 * the black coffee (lunch walk); by night, in the rain, it is where Theo and you sit at the window table.
 *
 * Options: tod "night" (default) | "day";  rain 0..1 (night default 1);  mugs 0..1 two mugs on the window table;
 *   receipt 0..1 a paper receipt on the counter;  neon 0..1 the sign (night default 1);  theoMug 0..1 (Theo's
 *   mug on the table; key it to "put down");  door 0..1 the glass door at the front of the left wall swings out.
 *
 * Marks (200 = 1 m): window table x -640..-460, z 740..900, top 150. Theo seated x -710, z 820, yaw 90 (window at
 * his back); you seated x -390, z 820, yaw -90 (facing the window: the street sees your face). Second table x 260..440,
 * z 380..540 (seats x 190 / 510, z 460). Their chairs are in the room. Counter x -300..700, z 1050..1150,
 * top 210: the customer stands at z 960 (yaw 0), the barista behind it at z 1210 (yaw 180). The door: left wall
 * z 40..200 (walk out to x -760, z 120).
 */
const W = 800;
const D = 1300;
const H = 560;

export const diner: Room = (o, t, u) => {
  const night = str(o, "tod", "night") !== "day";
  const rain = num(o, "rain", night ? 1 : 0);
  const neon = num(o, "neon", night ? 1 : 0);
  const sky: [string, string, string] = night ? ["#060B1C", "#101C38", "#22304E"] : ["#2D6FC9", "#6FAEEA", "#CFE6F7"];
  const ink = (c: string, k = 0.35) => (night ? mix(c, "#141A2A", k) : c);

  const under: Drawable[] = [];
  // outside: the street, the far kerb, the buildings opposite (fronts toward us)
  const g = -12;
  under.push(quad([-9000, g, -6000], [-W, g, -6000], [-W, g, 9000], [-9000, g, 9000], night ? "#1E2430" : "#8A8C90", { normal: [0, 1, 0] }));
  under.push(quad([-W - 420, g + 1, -6000], [-W, g + 1, -6000], [-W, g + 1, 9000], [-W - 420, g + 1, 9000], night ? "#2A303C" : "#B4B2AC", { normal: [0, 1, 0] }));
  if (night) for (let i = 0; i < 9; i++) {
    const z = -1200 + i * 520;
    under.push({ kind: "poly", pts: [[-W - 1300, g + 2, z], [-W - 900, g + 2, z + 30], [-W - 900, g + 2, z + 70], [-W - 1300, g + 2, z + 40]], fill: i % 3 ? "#FFD58A" : "#3DDBB0", opacity: 0.18 });
  }
  under.push(...cityBand({ x0: -W - 4200 - 2600 * 3, x1: -W - 1900, z0: -5000, z1: 8000, groundY: g, base: night ? "#2A3346" : "#9C8E7E", hazeColor: sky[2], lit: night ? 0.55 : 0.05, seed: 61, facing: "+x", hazeStart: 3000, hazeEnd: 14000 }));
  // the street lamps outside
  for (const z of [-400, 1400]) {
    under.push(...box([-W - 330, g, z - 8], [-W - 314, 640, z + 8], "#2B2F36"));
    under.push(...box([-W - 360, 630, z - 16], [-W - 280, 650, z + 16], "#2B2F36", { top: "#2B2F36", bottom: true }));
  }
  if (rain > 0) under.push(...rainVolume([-W - 1800, g, -1200], [-W - 40, 900, 2600], t, Math.round(110 * rain), 9));

  // the room: floor tiles, ceiling, back and right walls with a wainscot, the window wall's solid parts
  under.push(quad([-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D], ink("#E8E1D2"), { normal: [0, 1, 0] }));
  for (let x = -W; x < W; x += 100)
    for (let z = 0; z < D; z += 100)
      if (((x + z) / 100) % 2 === 0) under.push(quad([x, 0.4, z], [x + 100, 0.4, z], [x + 100, 0.4, z + 100], [x, 0.4, z + 100], ink("#2F4A46"), { normal: [0, 1, 0] }));
  under.push(quad([-W, H, 0], [W, H, 0], [W, H, D], [-W, H, D], ink("#3A2E28", 0.2), { normal: [0, -1, 0] }));
  under.push(quad([-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D], ink("#E9DFC9"), { normal: [0, 0, -1] }));
  under.push(quad([-W, 0, D - 1], [W, 0, D - 1], [W, 200, D - 1], [-W, 200, D - 1], ink("#2F6E62"), { normal: [0, 0, -1] }));
  under.push(quad([W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0], ink("#E2D7BF"), { normal: [-1, 0, 0] }));
  // the fourth wall (seen only looking back at it from inside)
  under.push(quad([-W, 0, 0], [W, 0, 0], [W, H, 0], [-W, H, 0], ink("#E2D7BF"), { normal: [0, 0, 1] }));
  under.push(quad([-W, 0, 1], [W, 0, 1], [W, 200, 1], [-W, 200, 1], ink("#2F6E62"), { normal: [0, 0, 1] }));
  under.push(quad([W - 1, 0, 0], [W - 1, 0, D], [W - 1, 200, D], [W - 1, 200, 0], ink("#2F6E62"), { normal: [-1, 0, 0] }));
  // the window wall (x = -W): sill below, header above, posts between the panes, the door's frame at the front
  const wall = ink("#2F6E62");
  under.push({ kind: "poly", pts: [[-W, 0, 0], [-W, 0, D], [-W, 70, D], [-W, 70, 0]], fill: wall, normal: [1, 0, 0] });
  under.push({ kind: "poly", pts: [[-W, 470, 0], [-W, 470, D], [-W, H, D], [-W, H, 0]], fill: ink("#E2D7BF"), normal: [1, 0, 0] });
  for (const z of [0, 220, 700, 760, D - 10]) under.push(...box([-W - 6, 0, z], [-W + 6, H, z + 12], ink("#2B2F36")));
  under.push(...box([-W - 6, 70, 0], [-W + 6, 470, 30], ink("#2B2F36")));
  under.push(quad([-W + 1, 70, 230], [-W + 1, 70, D - 10], [-W + 1, 470, D - 10], [-W + 1, 470, 230], "#9FC3D6", { normal: [1, 0, 0], opacity: night ? 0.1 : 0.14 }));
  if (rain > 0) under.push(...rainOnGlass([-W + 2, 70, 232], [0, 0, D - 250], 400, [1, 0, 0], t, 21, Math.round(60 * rain)));
  // the menu boards and back bar shelves over the counter
  for (let i = 0; i < 3; i++) {
    const x0 = -240 + i * 300;
    under.push(quad([x0, 300, D - 2], [x0 + 260, 300, D - 2], [x0 + 260, 470, D - 2], [x0, 470, D - 2], ink("#1E2420", 0.2), { normal: [0, 0, -1] }));
    for (let r = 0; r < 5; r++) under.push({ kind: "line", a: [x0 + 24, 440 - r * 30, D - 3], b: [x0 + 150 + ((i + r) % 3) * 30, 440 - r * 30, D - 3], stroke: "#EDE6D6", width: 2.5, opacity: 0.75 });
  }
  under.push(...box([-280, 240, D - 40], [680, 250, D], ink("#7A5536")));

  const items: Item[] = [];
  // the counter with its stools, the register, the coffee machine, the pastry case
  items.push(item([200, 105, 1100], box([-300, 0, 1050], [700, 210, 1150], ink("#2F6E62"), { top: ink("#C9B48E") })));
  items.push(item([560, 245, 1100], box([520, 210, 1070], [600, 280, 1130], ink("#3A3A3E"), { top: ink("#4A4A50") })));
  items.push(item([-180, 260, 1120], box([-250, 210, 1080], [-110, 310, 1150], ink("#B8BEC4"), { top: ink("#8C9299") })));
  // the pastry case: glass, with a few pastries inside
  items.push(item([150, 250, 1100], [
    ...box([70, 210, 1075], [230, 214, 1125], ink("#8A6142")),
    ...[90, 130, 170, 205].map((x, i) => box([x - 12, 214, 1090], [x + 12, 228, 1110], ink(i % 2 ? "#D9A65E" : "#C98A4E"), { top: ink(i % 2 ? "#E8BA72" : "#DDA062") })).flat(),
    ...box([60, 210, 1070], [240, 270, 1130], "#CFE4EE", { top: "#E8F4F8" }).map((p) => ({ ...p, opacity: 0.28 })),
  ]));
  for (const x of [-200, 40, 280, 520]) items.push(item([x, 70, 1000], [...box([x - 6, 0, 994], [x + 6, 120, 1006], "#3A3A3E"), ...box([x - 32, 120, 968], [x + 32, 136, 1032], ink("#2F6E62"), { top: ink("#3E8A7C") })]));
  if (num(o, "receipt", 0) > 0) {
    // a till receipt, printed lines and a total
    const lines: Drawable[] = [0, 1, 2, 3, 4].map((r) => ({ kind: "line", a: [426, 211.2, 1080 + r * 4], b: [r === 4 ? 462 : 446 + (r % 2) * 10, 211.2, 1080 + r * 4], stroke: "#4A4F58", width: r === 4 ? 2.2 : 1.4, opacity: 0.85 }));
    items.push(item([450, 211, 1090], [quad([420, 210.8, 1074], [480, 210.8, 1074], [480, 210.8, 1104], [420, 210.8, 1104], "#FFFDF7", { normal: [0, 1, 0] }), ...lines], { bounds: [[418, 210, 1072], [482, 212, 1106]] }));
    // your black coffee, to go
    items.push(item([520, 235, 1090], [...box([508, 210, 1078], [532, 254, 1102], "#F4EFE6", { top: "#2B2F36" }), ...box([506, 226, 1076], [534, 240, 1104], "#8A6142")], { bounds: [[506, 210, 1076], [534, 256, 1104]] }));
  }
  // the window tables
  const TOP = 150;
  items.push(table(-640, -460, 740, 900, TOP, ink("#C9B48E"), "#2B2F36", ink("#E6D6B4"), 70));
  items.push(...chair(-710, 820, "+x", ink("#2F6E62"), 250));
  items.push(...chair(-390, 820, "-x", ink("#2F6E62"), 250));
  // a second table on the far side of the room (clear of the path from the window table to the door)
  items.push(table(260, 440, 380, 540, TOP, ink("#C9B48E"), "#2B2F36", ink("#E6D6B4"), 70));
  items.push(...chair(190, 460, "+x", ink("#2F6E62"), 250));
  items.push(...chair(510, 460, "-x", ink("#2F6E62"), 250));
  if (num(o, "mugs", 0) > 0) items.push(...mug(-600, TOP, 800, "#F4EFE6"));
  if (num(o, "theoMug", num(o, "mugs", 0)) > 0) items.push(...mug(-500, TOP, 840, "#F4EFE6"));
  items.push(pendant(-550, 820, H, 140, ink("#2F6E62", 0.1)));
  items.push(pendant(350, 460, H, 140, ink("#2F6E62", 0.1)));
  items.push(...plant(W - 90, 160, ink("#8A6142"), 280));
  // the glass door at the front of the window wall: hinged at z 40, swings out (-x)
  {
    const a = (Math.max(0, Math.min(1, num(o, "door", 0))) * 70 * Math.PI) / 180;
    const L = 170;
    const p = (s: number, y: number): [number, number, number] => [-W - Math.sin(a) * s, y, 40 + Math.cos(a) * s];
    items.push(item([-W - 40, 230, 120], [
      { kind: "poly", pts: [p(0, 0), p(L, 0), p(L, 460), p(0, 460)], fill: "#9FC3D6", opacity: 0.22 },
      { kind: "line", a: p(0, 0), b: p(0, 460), stroke: "#2B2F36", width: 5 },
      { kind: "line", a: p(L, 0), b: p(L, 460), stroke: "#2B2F36", width: 5 },
      { kind: "line", a: p(0, 460), b: p(L, 460), stroke: "#2B2F36", width: 5 },
      { kind: "line", a: p(L - 20, 200), b: p(L - 20, 260), stroke: "#C9B26B", width: 4 },
    ], { bounds: [[-W - 130, 0, 30], [-W + 2, 460, 215]] }));
  }
  // the sign over the back bar: neon by night (mint), painted by day
  items.push(item([200, 520, D - 4], [{
    kind: "bill",
    at: [200, 515, D - 4],
    render: (sx, sy, k) => (
      <g>
        {neon > 0 ? <text x={sx} y={sy} textAnchor="middle" dominantBaseline="middle" fontFamily={fonts.display} fontWeight={800} fontSize={58 * k} letterSpacing={8 * k} fill="none" stroke="#3DDBB0" strokeWidth={10 * k} opacity={0.35 * neon} /> : null}
        <text x={sx} y={sy} textAnchor="middle" dominantBaseline="middle" fontFamily={fonts.display} fontWeight={800} fontSize={58 * k} letterSpacing={8 * k} fill={neon > 0 ? "#D8FFF3" : "#2F6E62"}>
          LUNA'S
        </text>
      </g>
    ),
  }], { bounds: [[0, 490, D - 6], [400, 550, D - 2]] }));

  return {
    sky,
    under,
    items,
    lamp: night ? { at: [-550, 420, 820], color: "#FFD9A0", strength: 0.85 } : { at: [-2600, 900, 600], color: "#FFF4DE", strength: 0.7 },
    glow: (B) => (
      <>
        {night ? ([[-550, 820], [350, 460]] as [number, number][]).map(([x, z]) => glowAt(B, [x, H - 150, z], 260, "#FFD9A0", 0.45, `dp${z}${u}`)) : null}
        {neon > 0 ? glowAt(B, [200, 515, D - 10], 420, "#3DDBB0", 0.22 * neon, `dn${u}`) : null}
      </>
    ),
  };
};
