import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import { palette } from "../../brand/tokens";
import type { Drawable, Item, V3 } from "../stage";
import { box, quad } from "../stage";
import { chair, glowAt, table } from "./furniture";
import { cityBand, item, num, rnd, shell, solid as block, type Room } from "./kit";
import { cylinder, plane } from "./props";

/**
 * EP06's small places, one builder each: `school` (the railings on the first day of school), `clinic` (the doctor's
 * room), `shop` (the corner shop's counter) and `okafor` (Mrs. Okafor's kitchen, one floor below the flat).
 * 200 units = 1 m.
 */

/* ============================================================================ THE SCHOOL RAILINGS */
/**
 * The pavement outside a primary school, the playground behind iron railings. The camera stands on the street (z < 0).
 * Options: wash 0..1 the colours thin out (a memory fading).
 * Marks: the railings run along z 0, bars every 70 (at x -35, 35, 105 ...), top rail y 250. A gap is 61 wide and a six-year-old's
 * head 80 across, so it went through face first and can't come back: stand at x 0, z 30, yaw 180, pose "stuckBars", with
 * `stuck: { p: [0, 0, 0], n: [0, 0, -1] }` (the face on the street side, the bars behind his ears, the body in the yard).
 * The boy with the butter stands in the next gap, x 76, z 68.
 */
export const school: Room = (o, t) => {
  const wash = Math.max(0, Math.min(1, num(o, "wash", 0)));
  const c = (x: string) => mix(x, "#EFE7D4", wash * 0.72);
  const under: Drawable[] = [];
  under.push(quad([-9000, 0, -3000], [9000, 0, -3000], [9000, 0, 9000], [-9000, 0, 9000], c("#8D8F92"), { normal: [0, 1, 0] }));
  // the pavement this side, the kerb, then the yard's tarmac with painted games
  under.push(quad([-9000, 0.4, -700], [9000, 0.4, -700], [9000, 0.4, -10], [-9000, 0.4, -10], c("#C4BDAE"), { normal: [0, 1, 0] }));
  for (let x = -3000; x < 3000; x += 150) under.push({ kind: "line", a: [x, 0.8, -700], b: [x, 0.8, -10], stroke: c("#AFA797"), width: 2 });
  for (let i = 0; i < 6; i++) {
    const x = -520 + (i % 2) * 70;
    const z = 420 + i * 78;
    under.push(quad([x, 0.6, z], [x + 70, 0.6, z], [x + 70, 0.6, z + 70], [x, 0.6, z + 70], c(["#E9C46A", "#FBF6E8", "#6FA9A4"][i % 3]), { normal: [0, 1, 0], opacity: 0.85 }));
  }
  // the school: two storeys of red brick, tall windows, a green double door, its name
  const Z = 1500;
  under.push(quad([-1900, 0, Z], [1900, 0, Z], [1900, 860, Z], [-1900, 860, Z], c("#A8553F"), { normal: [0, 0, -1] }));
  for (let y = 60; y < 860; y += 62) under.push({ kind: "line", a: [-1900, y, Z - 1], b: [1900, y, Z - 1], stroke: c("#964936"), width: 3, opacity: 0.7 });
  under.push(quad([-2000, 850, Z - 60], [2000, 850, Z - 60], [1700, 1180, Z + 300], [-1700, 1180, Z + 300], c("#55606B")));
  for (const y of [170, 540]) for (let i = 0; i < 8; i++) {
    const x = -1660 + i * 440;
    if (y === 170 && (i === 3 || i === 4)) continue;
    under.push(quad([x, y, Z - 2], [x + 230, y, Z - 2], [x + 230, y + 220, Z - 2], [x, y + 220, Z - 2], c("#F4EFE2"), { normal: [0, 0, -1] }));
    under.push(quad([x + 12, y + 12, Z - 3], [x + 218, y + 12, Z - 3], [x + 218, y + 208, Z - 3], [x + 12, y + 208, Z - 3], c("#9CC4D4"), { normal: [0, 0, -1] }));
    under.push({ kind: "line", a: [x + 115, y + 12, Z - 4], b: [x + 115, y + 208, Z - 4], stroke: c("#F4EFE2"), width: 9 }, { kind: "line", a: [x + 12, y + 110, Z - 4], b: [x + 218, y + 110, Z - 4], stroke: c("#F4EFE2"), width: 9 });
  }
  under.push(quad([-190, 0, Z - 2], [190, 0, Z - 2], [190, 420, Z - 2], [-190, 420, Z - 2], c("#F4EFE2"), { normal: [0, 0, -1] }));
  under.push(quad([-165, 0, Z - 3], [-6, 0, Z - 3], [-6, 390, Z - 3], [-165, 390, Z - 3], c("#2F6E5A"), { normal: [0, 0, -1] }), quad([6, 0, Z - 3], [165, 0, Z - 3], [165, 390, Z - 3], [6, 390, Z - 3], c("#2F6E5A"), { normal: [0, 0, -1] }));
  // bunting over the yard for the first day
  for (let i = 0; i < 22; i++) {
    const x = -1500 + i * 140;
    const sag = (q: number) => 560 - 90 * Math.sin(((q + 1500) / 3080) * Math.PI) + Math.sin(t * 1.4 + q) * 3;
    under.push({ kind: "line", a: [x, sag(x), 1100], b: [x + 140, sag(x + 140), 1100], stroke: c("#F4EFE2"), width: 4 });
    under.push({ kind: "poly", pts: [[x + 26, sag(x + 26), 1099], [x + 104, sag(x + 104), 1099], [x + 65, sag(x + 65) - 92, 1099]], fill: c(["#E0705C", "#E9C46A", "#3F9C8C", "#FBF6E8"][i % 4]) });
  }
  // a plane tree at the side of the yard
  under.push(...cylinder([-1180, 0, 900], [-1160, 420, 900], 46, 30, c("#7A6A54"), { n: 10 }));
  under.push({ kind: "bill", at: [-1150, 620, 900], render: (sx, sy, k) => <g>{[[-150, 30, 170], [110, 0, 190], [-20, -130, 180], [40, 110, 150]].map(([dx, dy, r], i) => <circle key={i} cx={sx + dx * k} cy={sy + dy * k} r={r * k} fill={c(i % 2 ? "#6F9457" : "#5F8449")} />)}</g> });
  const items: Item[] = [];
  const iron = c("#24463E");
  const bars: Drawable[] = [];
  for (let i = -14; i <= 13; i++) {
    const x = i * 70 + 35;
    bars.push(...cylinder([x, 12, 0], [x, 268, 0], 4.5, 4.5, iron, { n: 8, capA: null }), ...cylinder([x, 268, 0], [x, 290, 0], 7.5, 0.6, iron, { n: 8 }));
  }
  items.push(item([0, 140, 0], [...box([-980, 18, -5], [980, 30, 5], iron), ...bars, ...box([-980, 244, -5], [980, 256, 5], iron)], { bounds: [[-980, 0, -8], [980, 292, 8]] }));
  return { sky: [c("#4E9BDA"), c("#9CCBEA"), c("#E9F1EC")], under, items, lamp: { at: [1500, 2400, -2500], color: "#FFF0CC", strength: 0.6 } };
};

/* ============================================================================ THE CLINIC */
/**
 * A doctor's room on a weekday morning. Options: tube 1 the blood tube in its rack on the desk;  sheet 1 the lab's result
 * beside it;  strap 1 the arm rest for drawing blood (always there).
 * Marks: desk x -60..220, z 620..760, top 148. The doctor's chair x 80, z 826 (faces -z: sit yaw 180, seatY 86). The
 * patient's chair x 90, z 520 (faces +z): sit x 90, z 520, yaw 0; the couch x -430..-230, z 500..900, top 120: sit on its
 * edge at x -250, z 660, yaw 90, seatY 124.
 */
export const clinic: Room = (o, _t, u) => {
  const CW = 460;
  const CD = 960;
  const under: Drawable[] = shell({ W: CW, D: CD, H: 500, floor: "#B9C4BE", wall: "#E4ECE4", ceiling: "#F6F7F2", skirting: "#FFFFFF", backWindows: [[-120, 200, 210, 420]] });
  under.unshift(
    quad([-9000, -600, CD], [9000, -600, CD], [9000, -600, 40000], [-9000, -600, 40000], "#8A9088", { normal: [0, 1, 0] }),
    ...cityBand({ x0: -5000, x1: 5000, z0: CD + 1500, z1: CD + 1500 + 2600 * 5, groundY: -600, base: "#A9B2B8", hazeColor: "#DDE9EE", lit: 0.03, seed: 41, hazeStart: 1500, hazeEnd: 15000 }),
  );
  under.push({ kind: "line", a: [40, 210, CD - 1], b: [40, 420, CD - 1], stroke: "#FFFFFF", width: 7 });
  under.push(...box([-130, 196, CD - 18], [210, 210, CD], "#FFFFFF"));
  // slatted blind, half down
  for (let y = 420; y > 330; y -= 11) under.push({ kind: "line", a: [-118, y, CD - 4], b: [198, y, CD - 4], stroke: "#8FA1A6", width: 6 });
  // an eye chart and a height rule on the left wall
  under.push(quad([-CW + 1, 220, 300], [-CW + 1, 220, 400], [-CW + 1, 390, 400], [-CW + 1, 390, 300], "#FFFFFF", { normal: [1, 0, 0] }));
  under.push(plane(`ey${u}`, [-CW + 2, 390, 300], [0, 0, 1], [0, -1, 0], 100, 170, (
    <g fontFamily={fonts.display} fontWeight={700} fill="#2B2B2B" textAnchor="middle">
      <text x={50} y={44} fontSize={40}>E</text>
      <text x={50} y={78} fontSize={26}>F P</text>
      <text x={50} y={104} fontSize={18}>T O Z</text>
      <text x={50} y={126} fontSize={13}>L P E D</text>
      <text x={50} y={144} fontSize={9}>P E C F D</text>
    </g>
  )));
  // cupboards on the right wall
  under.push(...box([CW - 60, 290, 420], [CW, 440, 880], "#F4F6F0"));
  for (const z of [535, 650, 765]) under.push({ kind: "line", a: [CW - 61, 292, z], b: [CW - 61, 438, z], stroke: "#C9D2CC", width: 2 });
  const items: Item[] = [];
  items.push(block([CW - 70, 0, 420], [CW, 170, 880], "#E9EEE8", { top: "#9FB3AC" }));
  items.push(item([CW - 40, 190, 560], [...box([CW - 62, 170, 530], [CW - 22, 214, 590], "#F4D06A", { top: "#FBE39A" })]));
  // the couch with its paper sheet
  items.push(item([-330, 60, 700], [...box([-424, 0, 520], [-236, 96, 880], "#D9E0DA"), ...box([-430, 96, 500], [-230, 120, 900], "#3F8A80", { top: "#4E9C90" }), quad([-400, 120.6, 500], [-260, 120.6, 500], [-260, 120.6, 900], [-400, 120.6, 900], "#FBFBF6")], { seat: "base" }));
  items.push(table(-60, 220, 620, 760, 148, "#D9C29A", "#8C9299", "#E6D2AE", 12));
  items.push(...chair(80, 826, "-z", "#3F8A80", 262));
  items.push(...chair(90, 516, "+z", "#6A7C88", 240));
  // a screen turned to the doctor, its back to us
  items.push(item([170, 190, 700], [...box([150, 148, 690], [190, 152, 720], "#2B2F36"), ...box([166, 152, 702], [174, 176, 708], "#2B2F36"), ...box([118, 176, 700], [218, 240, 706], "#2B2F36")], { bounds: [[116, 148, 688], [220, 242, 722]] }));
  if (num(o, "tube", 0) > 0) {
    items.push(block([-30, 148, 670], [34, 160, 696], "#FBFBF6", { top: "#E6ECE8" }));
    const tx = 2;
    items.push(item([tx, 186, 683], [
      ...cylinder([tx, 152, 683], [tx, 188, 683], 7.5, 7.5, "#8E1F1F", { n: 14 }),
      ...cylinder([tx, 188, 683], [tx, 208, 683], 7.5, 7.5, "#DDE8EA", { n: 14, capA: null }),
      ...cylinder([tx, 208, 683], [tx, 220, 683], 9, 9, "#C0392B", { n: 14 }),
      plane(`tl${u}`, [tx - 11, 204, 674.6], [1, 0, 0], [0, -1, 0], 22, 26, (
        <g>
          <rect width={22} height={26} rx={1} fill="#FFFFFF" />
          <text x={11} y={9} fontSize={8} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill="#2B2B2B">MON</text>
          <text x={11} y={15.6} fontSize={3.8} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fill="#4A4A4E">PIP · 09:10</text>
          {[3, 5, 6, 8.4, 10, 11.6, 14, 15.2, 17.6, 19].map((x, i) => <rect key={x} x={x} y={18.6} width={i % 3 ? 0.8 : 1.4} height={5} fill="#2B2B2B" />)}
        </g>
      ), { n: [0, 0, -1], twoSided: true, cell: 9 }),
    ], { bounds: [[tx - 12, 150, 672], [tx + 12, 221, 694]] }));
  }
  if (num(o, "sheet", 0) > 0) items.push(item([60, 149, 662], [
    plane(`rs${u}`, [40, 148.8, 704], [1, 0, 0], [0, 0, -1], 62, 78, (
      <g>
        <rect width={62} height={78} fill="#FFFFFF" stroke="#C9D2CC" strokeWidth={0.6} />
        <rect width={62} height={11} fill="#3F8A80" />
        <text x={5} y={8} fontSize={6.2} fontFamily={fonts.display} fontWeight={700} fill="#FFFFFF">LAB RESULT · THU</text>
        <text x={5} y={21} fontSize={4.1} fontFamily={fonts.body} fontWeight={700} fill="#4A4A4E">SAMPLE TAKEN: MONDAY</text>
        <text x={5} y={28.5} fontSize={4.1} fontFamily={fonts.body} fontWeight={700} fill="#4A4A4E">DNA METHYLATION AGE</text>
        <text x={31} y={59} fontSize={30} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill="#B4442E">27</text>
        {[66, 71].map((y) => <line key={y} x1={5} x2={y === 71 ? 38 : 56} y1={y} y2={y} stroke="#B9BDB6" strokeWidth={1.1} />)}
      </g>
    ), { n: [0, 1, 0], cell: 7 }),
  ], { bounds: [[38, 148, 624], [104, 150, 706]] }));
  return { sky: ["#7FB2DA", "#BFDCEA", "#E6F0EE"], under, items, lamp: { at: [40, 420, CD + 900], color: "#FFFFFF", strength: 0.5 } };
};

/* ============================================================================ THE CORNER SHOP */
/**
 * A corner shop on a Saturday, the counter across the room. Options: bottle 0..1 the wine on the counter: 0 in front of
 * the customer, 1 slid back out of reach behind the till;  card 0..1 the driving licence: 0 on the counter, 1 pushed
 * forward under the shopkeeper's nose.
 * Marks: counter x -300..300, z 640..740, top 190. The shopkeeper stands at x 40, z 810, yaw 180; the customer at x 10,
 * z 560, yaw 0. The window and the street are on the left wall.
 */
export const shop: Room = (o, _t, u) => {
  const SW = 560;
  const SD = 1040;
  const under: Drawable[] = [];
  under.push(quad([-9000, -8, -4000], [-SW, -8, -4000], [-SW, -8, 6000], [-9000, -8, 6000], "#9A9B98", { normal: [0, 1, 0] }));
  under.push(...cityBand({ x0: -SW - 6400, x1: -SW - 1500, z0: -3500, z1: 5500, groundY: -8, base: "#B5917A", hazeColor: "#DDE9EE", lit: 0.03, seed: 23, facing: "+x", hazeStart: 2600, hazeEnd: 12000 }));
  under.push(...shell({ W: SW, D: SD, H: 500, floor: "#C9BFA8", wall: "#EFE3C6", ceiling: "#F6F2E6", skirting: "#7A5A3E", leftWindows: [[140, 620, 130, 400]] }));
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) under.push(quad([-SW + i * 140, 0.5, j * 140], [-SW + (i + 1) * 140, 0.5, j * 140], [-SW + (i + 1) * 140, 0.5, (j + 1) * 140], [-SW + i * 140, 0.5, (j + 1) * 140], "#B5AA90", { normal: [0, 1, 0] }));
  under.push({ kind: "line", a: [-SW + 1, 130, 380], b: [-SW + 1, 400, 380], stroke: "#2E6B5C", width: 9 });
  under.push(...box([-SW, 400, 130], [-SW + 10, 416, 630], "#2E6B5C"), ...box([-SW, 116, 130], [-SW + 22, 130, 630], "#2E6B5C"));
  // the front of the shop, seen from behind the counter: the road, the terrace across it, then the wall with its
  // window and the glass door (all facing +z, so nothing of it is drawn when the camera looks at the counter)
  under.push(quad([-5200, -8, -900], [5200, -8, -900], [5200, -8, 0], [-5200, -8, 0], "#8B8D8F", { normal: [0, 1, 0] }));
  under.push(quad([-5200, -7, -160], [5200, -7, -160], [5200, -7, 0], [-5200, -7, 0], "#B9B6AC", { normal: [0, 1, 0] }));
  for (let i = -5; i < 5; i++) {
    const x0 = i * 620;
    under.push(quad([x0, -8, -900], [x0 + 620, -8, -900], [x0 + 620, 900, -900], [x0, 900, -900], ["#A8624C", "#B9795C", "#9C5A48"][(i + 6) % 3], { normal: [0, 0, 1] }));
    for (const [wx, wy, wh] of [[80, 120, 190], [380, 120, 190], [80, 430, 170], [380, 430, 170]]) {
      under.push(quad([x0 + wx - 8, wy - 8, -898], [x0 + wx + 148, wy - 8, -898], [x0 + wx + 148, wy + wh + 8, -898], [x0 + wx - 8, wy + wh + 8, -898], "#F3ECDC", { normal: [0, 0, 1] }));
      under.push(quad([x0 + wx, wy, -897], [x0 + wx + 140, wy, -897], [x0 + wx + 140, wy + wh, -897], [x0 + wx, wy + wh, -897], "#7F9FB3", { normal: [0, 0, 1] }));
    }
  }
  const hole = (x0: number, x1: number, y0: number, y1: number): V3[] => [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]];
  under.push({ kind: "poly", pts: [[-SW, 0, 0], [SW, 0, 0], [SW, 500, 0], [-SW, 500, 0]], holes: [hole(-470, 90, 110, 410), hole(220, 390, 0, 400)], fill: "#E3D5B4", normal: [0, 0, 1] });
  for (const [x0, x1, y0, y1] of [[-470, 90, 110, 410], [220, 390, 0, 400]] as const) {
    for (const [a, b] of [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]] as const) under.push({ kind: "line", a: [a[0], a[1], 2], b: [b[0], b[1], 2], stroke: "#2E6B5C", width: 12 });
  }
  under.push({ kind: "line", a: [-190, 110, 2], b: [-190, 410, 2], stroke: "#2E6B5C", width: 8 }, { kind: "line", a: [220, 150, 2], b: [390, 150, 2], stroke: "#2E6B5C", width: 10 });
  // shelves on the back wall: bottles, jars, tins and boxes in rows
  const cols = ["#8E2F2F", "#3F6B45", "#C98A2E", "#2F5D7A", "#E9D9A8", "#B4553F", "#5E9490", "#7A5A3E"];
  for (let s = 0; s < 4; s++) {
    const y = 120 + s * 92;
    under.push(...box([-SW + 20, y - 8, SD - 60], [SW - 20, y, SD - 2], "#8A5E38", { top: "#A8784C" }));
    for (let i = 0; i < 26; i++) {
      const x = -SW + 44 + i * 40 + rnd(i, s) * 8;
      const h = 40 + rnd(i, s + 7) * 34;
      const col = cols[Math.floor(rnd(i, s + 3) * cols.length)];
      if (rnd(i, s + 11) > 0.45) {
        under.push(...box([x, y, SD - 46], [x + 24, y + h, SD - 24], col, { top: mix(col, "#FFFFFF", 0.3) }));
        under.push(quad([x + 2, y + h * 0.3, SD - 47], [x + 22, y + h * 0.3, SD - 47], [x + 22, y + h * 0.65, SD - 47], [x + 2, y + h * 0.65, SD - 47], "#FBF6E8", { normal: [0, 0, -1] }));
      } else under.push(...cylinder([x + 12, y, SD - 36], [x + 12, y + h * 0.8, SD - 36], 10, 10, col, { n: 8, capA: null }), ...cylinder([x + 12, y + h * 0.8, SD - 36], [x + 12, y + h * 1.15, SD - 36], 5, 4, col, { n: 8, capA: null }));
    }
  }
  // a hand-lettered sign on the shelf edge
  under.push(quad([150, 404, SD - 62], [430, 404, SD - 62], [430, 470, SD - 62], [150, 470, SD - 62], "#FBF6E8", { normal: [0, 0, -1] }));
  under.push(plane(`ag${u}`, [150, 470, SD - 63], [1, 0, 0], [0, -1, 0], 280, 66, (
    <g>
      <text x={140} y={30} fontSize={24} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill="#B4442E">WINE: 18 AND OVER</text>
      <text x={140} y={54} fontSize={17} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fill="#4A4A4E">Please show us your ID</text>
    </g>
  ), { n: [0, 0, -1] }));
  const items: Item[] = [];
  items.push(item([0, 95, 690], box([-300, 0, 640], [300, 190, 740], "#8A5E38", { top: "#C79460" })));
  // sweets along the front of the counter, a till, a jar
  items.push(item([-190, 206, 690], [...box([-250, 190, 662], [-130, 222, 724], "#3A4048", { top: "#4E565F" }), ...box([-236, 222, 696], [-144, 256, 712], "#2B2F36"), quad([-230, 228, 695.5], [-150, 228, 695.5], [-150, 250, 695.5], [-230, 250, 695.5], "#A9E6C6", { normal: [0, 0, -1] })], { bounds: [[-252, 190, 660], [-128, 257, 726]] }));
  items.push(item([232, 220, 690], [...cylinder([232, 190, 690], [232, 238, 690], 22, 22, "#DDEAEA", { n: 14, capA: null }), ...cylinder([232, 192, 690], [232, 226, 690], 19, 19, "#E0705C", { n: 14 }), ...cylinder([232, 238, 690], [232, 248, 690], 18, 18, "#C9B26B", { n: 14 })], { bounds: [[208, 190, 666], [256, 250, 714]] }));
  const b = Math.max(0, Math.min(1, num(o, "bottle", 0)));
  const bx = 70 + b * 60;
  const bz = 666 + b * 50;
  items.push(item([bx, 230, bz], [
    ...cylinder([bx, 190, bz], [bx, 238, bz], 11, 11, "#24402E", { n: 14, capA: null }),
    ...cylinder([bx, 238, bz], [bx, 248, bz], 11, 4.4, "#24402E", { n: 14, capA: null }),
    ...cylinder([bx, 248, bz], [bx, 270, bz], 4.4, 4.4, "#24402E", { n: 12, capA: null }),
    ...cylinder([bx, 264, bz], [bx, 273, bz], 5, 5, "#8E2F2F", { n: 12 }),
    plane(`wl${u}`, [bx - 9, 230, bz - 11.6], [1, 0, 0], [0, -1, 0], 18, 24, (
      <g>
        <rect width={18} height={24} fill="#FBF6E8" />
        <rect y={3} width={18} height={5} fill="#8E2F2F" />
        <text x={9} y={17} fontSize={5.4} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill="#2B2B2B">RED</text>
      </g>
    ), { n: [0, 0, -1] }),
  ], { bounds: [[bx - 12, 190, bz - 13], [bx + 12, 274, bz + 12]] }));
  const cd = Math.max(0, Math.min(1, num(o, "card", 0)));
  const cz = 668 + cd * 38;
  items.push(item([0, 191, cz], [plane(`lc${u}`, [-24, 191, cz + 16], [1, 0, 0], [0, 0, -1], 48, 31, (
    <g>
      <rect width={48} height={31} rx={2.5} fill="#F2D9C8" stroke="#C79A86" strokeWidth={0.5} />
      <rect width={48} height={7} rx={2.5} fill="#B8566A" />
      <text x={3} y={5.4} fontSize={4.4} fontFamily={fonts.display} fontWeight={700} fill="#FFF6E0">DRIVING LICENCE</text>
      <circle cx={10} cy={17} r={5.4} fill={palette.coral} />
      <path d="M 4.5 28 L 4.5 25 Q 10 21.6 15.5 25 L 15.5 28 Z" fill={palette.mint} />
      <text x={20} y={15} fontSize={5} fontFamily={fonts.display} fontWeight={700} fill="#2B2B2B">PIP</text>
      <text x={20} y={24} fontSize={7} fontFamily={fonts.display} fontWeight={700} fill="#2B2B2B">AGE 30</text>
    </g>
  ), { n: [0, 1, 0], cell: 10 })], { bounds: [[-25, 190, cz - 16], [25, 192, cz + 17]] }));
  return { sky: ["#6FA8D8", "#BFDDEB", "#F0F2E8"], under, items, lamp: { at: [-1400, 500, 380], color: "#FFF6DC", strength: 0.6 }, glow: (B) => glowAt(B, [-SW, 270, 380], 300, "#FFF6DC", 0.16, `sg${u}`) };
};

/* ============================================================================ MRS. OKAFOR'S KITCHEN */
/**
 * Sunday evening in 3B. Options: photo 1 the framed white house by the sea (always up);  soup 1 two bowls, steaming;  door
 * 0..1 her front door open onto the stairwell (default 1: the stairs going down are seen through it);  lamp 0..1.
 * Marks: table x -110..130, z 500..640, top 150. Her chair x 190, z 570 (faces -x: sit yaw -90); Pip's chair x -170, z 570
 * (faces +x: sit yaw 90). The doorway is in the back wall x -330..-130; behind it the landing, and the stairs go DOWN
 * away from us from z 1060: a step every 60 in z, 30 lower each (stage someone going down with \`ground\`). The photo hangs
 * on the back wall at x 60..200, y 260..360. The stove is on the right wall.
 */
export const okafor: Room = (o, t, u) => {
  const KW = 460;
  const KD = 900;
  const lamp = num(o, "lamp", 1);
  const dk = (c: string) => mix(c, "#2A1C14", 0.16 - lamp * 0.1);
  const under: Drawable[] = [];
  // the stairwell behind her door: landing, a window, the stairs down with a handrail
  under.push(quad([-620, 0, KD], [60, 0, KD], [60, 0, 1060], [-620, 0, 1060], dk("#7A5A3E"), { normal: [0, 1, 0] }));
  under.push(quad([60, -700, KD], [60, -700, 2300], [60, 560, 2300], [60, 560, KD], dk("#CDB894"), { normal: [-1, 0, 0] }));
  under.push(quad([-620, -700, KD], [-620, -700, 2300], [-620, 560, 2300], [-620, 560, KD], dk("#D9C7A4"), { normal: [1, 0, 0] }));
  under.push(quad([-620, -700, 2300], [60, -700, 2300], [60, 560, 2300], [-620, 560, 2300], dk("#D2BF9A"), { normal: [0, 0, -1] }));
  under.push(quad([-420, 120, 2298], [-140, 120, 2298], [-140, 380, 2298], [-420, 380, 2298], "#E79A6A", { normal: [0, 0, -1] }));
  under.push({ kind: "line", a: [-280, 120, 2297], b: [-280, 380, 2297], stroke: dk("#F2EEE6"), width: 10 });
  for (let n = 15; n >= 0; n--) {
    const z = 1060 + n * 60;
    const y = -30 * (n + 1);
    under.push(quad([-620, y, z], [60, y, z], [60, y, z + 60], [-620, y, z + 60], dk(n % 2 ? "#8A6040" : "#7E5638"), { normal: [0, 1, 0] }));
  }
  under.push({ kind: "line", a: [20, 190, 1040], b: [20, 190 - 480, 2000], stroke: dk("#4A3424"), width: 11 });
  for (let n = 0; n < 7; n++) under.push({ kind: "line", a: [20, -30 * (n * 2 + 1), 1090 + n * 120], b: [20, 186 - (n * 120 + 50) * 0.5, 1090 + n * 120], stroke: dk("#4A3424"), width: 5 });
  // the kitchen: warm yellow walls, green tiles, a patterned floor
  under.push(quad([-KW, 0, 0], [KW, 0, 0], [KW, 0, KD], [-KW, 0, KD], dk("#B98658"), { normal: [0, 1, 0] }));
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) under.push(quad([-KW + i * 115, 0.5, j * 113], [-KW + (i + 1) * 115, 0.5, j * 113], [-KW + (i + 1) * 115, 0.5, (j + 1) * 113], [-KW + i * 115, 0.5, (j + 1) * 113], dk("#A87548"), { normal: [0, 1, 0] }));
  under.push(quad([-KW, 480, 0], [KW, 480, 0], [KW, 480, KD], [-KW, 480, KD], dk("#FBF3DC"), { normal: [0, -1, 0] }));
  under.push({ kind: "poly", pts: [[-KW, 0, KD], [KW, 0, KD], [KW, 480, KD], [-KW, 480, KD]], holes: [[[-330, 0, KD], [-130, 0, KD], [-130, 420, KD], [-330, 420, KD]]], fill: dk("#EBC874"), normal: [0, 0, -1] });
  under.push(quad([-KW, 0, 0], [-KW, 0, KD], [-KW, 480, KD], [-KW, 480, 0], dk("#E3BD68"), { normal: [1, 0, 0] }));
  under.push(quad([KW, 0, 0], [KW, 0, KD], [KW, 480, KD], [KW, 480, 0], dk("#DDB560"), { normal: [-1, 0, 0] }));
  under.push(quad([-KW, 0, 0], [KW, 0, 0], [KW, 480, 0], [-KW, 480, 0], dk("#E3BD68"), { normal: [0, 0, 1] }));
  for (const [x0, x1] of [[-344, -330], [-130, -116]] as const) under.push(...box([x0, 0, KD - 10], [x1, 434, KD], dk("#F6F1E4")));
  under.push(...box([-344, 420, KD - 10], [-116, 434, KD], dk("#F6F1E4")));
  // her front door standing open into the kitchen, against the wall
  {
    const a = (Math.max(0, Math.min(1, num(o, "door", 1))) * 100 * Math.PI) / 180;
    const p = (s: number, y: number): V3 => [-330 + Math.cos(a) * s, y, KD - 12 - Math.sin(a) * s];
    under.push({ kind: "poly", pts: [p(0, 0), p(200, 0), p(200, 418), p(0, 418)], fill: dk("#2F5D50") });
    under.push({ kind: "line", a: p(176, 200), b: p(176, 222), stroke: "#C9B26B", width: 6 });
  }
  // the photo: a white house by the sea
  under.push(...box([48, 246, KD - 12], [212, 366, KD - 2], dk("#6B4A33")));
  under.push(plane(`ph${u}`, [58, 356, KD - 13], [1, 0, 0], [0, -1, 0], 144, 100, (
    <g>
      <rect width={144} height={100} fill="#A9D6E6" />
      <rect y={52} width={144} height={22} fill="#3F97A0" />
      <path d="M 0 74 Q 60 62 144 70 L 144 100 L 0 100 Z" fill="#8FB072" />
      <path d="M 54 42 L 84 22 L 114 42 Z" fill="#5E6C78" />
      <rect x={58} y={42} width={52} height={32} fill="#FFFFFF" />
      <rect x={79} y={54} width={10} height={20} fill="#2F6FA0" />
      <rect x={64} y={50} width={9} height={9} fill="#9CC4D4" />
      <rect x={95} y={50} width={9} height={9} fill="#9CC4D4" />
      <circle cx={22} cy={18} r={8} fill="#FFF3C4" />
    </g>
  ), { n: [0, 0, -1], cell: 18 }));
  const items: Item[] = [];
  items.push(table(-110, 130, 500, 640, 150, dk("#9C6A42"), dk("#6B4A33"), dk("#B98658"), 14));
  items.push(item([10, 150.6, 570], [quad([-60, 150.6, 500], [80, 150.6, 500], [80, 150.6, 640], [-60, 150.6, 640], dk("#F4EFE2"), { normal: [0, 1, 0] }), ...[-46, 66].map((x): Drawable => ({ kind: "line", a: [x, 151, 500], b: [x, 151, 640], stroke: dk("#C0442E"), width: 3 }))], { bounds: [[-60, 150, 500], [80, 151.4, 640]] }));
  items.push(...chair(190, 570, "-x", dk("#7A4A30"), 262, dk("#5A3D2A")));
  items.push(...chair(-170, 570, "+x", dk("#7A4A30"), 262, dk("#5A3D2A")));
  // the stove with a big pot, a counter beside it
  items.push(block([KW - 120, 0, 520], [KW, 178, 700], dk("#F2EEE6"), { top: dk("#3A3A3E") }));
  items.push(block([KW - 120, 0, 700], [KW, 178, KD - 10], dk("#5E9480"), { top: dk("#C9A878") }));
  items.push(block([KW - 120, 0, 240], [KW, 178, 520], dk("#5E9480"), { top: dk("#C9A878") }));
  items.push(item([KW - 62, 206, 606], [...cylinder([KW - 62, 178, 606], [KW - 62, 232, 606], 38, 38, dk("#C0442E"), { n: 18, capA: null, capB: dk("#E08A3C") }), { kind: "line", a: [KW - 62, 218, 566], b: [KW - 62, 218, 556], stroke: dk("#8E3426"), width: 9 }], { bounds: [[KW - 102, 178, 552], [KW - 22, 234, 648]] }));
  if (num(o, "soup", 1) > 0) for (const [x, i] of [[-62, 0], [82, 1]] as const) items.push(item([x, 160, 570], [
    ...cylinder([x, 151, 570], [x, 168, 570], 14, 25, dk("#F4EFE2"), { n: 18, capA: null, capB: dk("#E08A3C") }),
    { kind: "bill", at: [x, 172, 570], render: (sx, sy, k) => <g fill="none" stroke="#FFFFFF" strokeLinecap="round" opacity={0.36}>{[-8, 4].map((dx, j) => <path key={j} d={`M ${sx + dx * k} ${sy} q ${6 * k} ${-12 * k} ${Math.sin(t * 1.8 + j + i) * 4 * k} ${-22 * k} t ${Math.sin(t * 1.3 + j) * 5 * k} ${-22 * k}`} strokeWidth={2.4 * k} />)}</g> },
  ], { bounds: [[x - 26, 151, 544], [x + 26, 170, 596]] }));
  items.push({ ...item([10, 372, 570], [{ kind: "line", a: [10, 480, 570], b: [10, 400, 570], stroke: "#2B2B2B", width: 2 }, ...cylinder([10, 366, 570], [10, 402, 570], 44, 14, dk("#C98A2E"), { n: 18 })]), bounds: [[-36, 366, 526], [56, 480, 614]] });
  return {
    sky: ["#4A5A8A", "#D98A62", "#FFC081"],
    under,
    items,
    lamp: { at: [10, 366, 570], color: "#FFDFA6", strength: 0.6 },
    glow: (B) => (
      <>
        {glowAt(B, [10, 350, 570], 420, "#FFDFA6", 0.13 * lamp, `ok${u}`)}
        {glowAt(B, [-280, 250, 2290], 420, "#FFB27A", 0.12, `oks${u}`)}
      </>
    ),
  };
};
