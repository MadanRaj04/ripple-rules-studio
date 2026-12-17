import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import type { Drawable, Item } from "../stage";
import { box, quad } from "../stage";
import { glowAt, plant } from "./furniture";
import { item, num, type Room } from "./kit";
import { holdall } from "./props";

/**
 * LANDING (EP05): the stairwell landing one floor below your flat, at Mrs. Okafor's door. A warm, worn
 * building: patterned runner, skirting boards, a radiator, wall lamps; the stairs climb along the right wall to
 * your floor; her door (3B) in the left wall opens onto her lit hallway (a coat rack, a runner, a cooking glow).
 *
 * Options: door 0..1 her door open (default 1);  bowl 1 the soup bowl in her hand (keys glinting at the bottom);
 *   bag 1 a big bag on the floor at bagX, bagZ (EP06; default -240, 520).
 *
 * Marks (200 = 1 m): landing x -500..500, z 0..1400, ceiling 480. Her door: left wall x -500, z 500..700 (she
 * stands in it at x -440, z 600, yaw 90; the bowl in her hand at [-370, 205, 610]). The stairs: x 220..500,
 * from z 300 (floor) up to z 1260 (y 480): step n at z 300 + 60 n, top y 30 (n + 1). Standing in front of her
 * door: x -220, z 620, yaw -90. The window at the end: back wall z 1400, x -200..120.
 */
const W = 500;
const D = 1400;
const H = 480;
export const BOWL: [number, number, number] = [-370, 205, 610];

export const landing: Room = (o, t, u) => {
  const sky: [string, string, string] = ["#6E8FB8", "#C9D9E4", "#F2E4C8"];
  const doorOpen = Math.max(0, Math.min(1, num(o, "door", 1)));
  const under: Drawable[] = [];
  const wall = "#D9C7A4";
  const wall2 = "#CDB894";
  // her hallway beyond the door (warm, lit)
  under.push(quad([-980, 0, 420], [-500, 0, 420], [-500, 0, 980], [-980, 0, 980], "#8A5E3C", { normal: [0, 1, 0] }));
  under.push(quad([-980, 0, 980], [-500, 0, 980], [-500, 440, 980], [-980, 440, 980], "#E9C98E", { normal: [0, 0, -1] }));
  under.push(quad([-980, 0, 420], [-980, 0, 980], [-980, 440, 980], [-980, 440, 420], "#F0D39A", { normal: [1, 0, 0] }));
  under.push(quad([-980, 0, 420], [-500, 0, 420], [-500, 440, 420], [-980, 440, 420], "#E2C08A", { normal: [0, 0, 1] }));
  under.push(quad([-900, 0.5, 540], [-560, 0.5, 540], [-560, 0.5, 660], [-900, 0.5, 660], "#9C3B2B", { normal: [0, 1, 0] }));
  // a coat rack and a framed photo in her hall
  under.push({ kind: "line", a: [-940, 0, 900], b: [-940, 330, 900], stroke: "#4A3424", width: 6 });
  under.push(...box([-975, 250, 840], [-955, 320, 880], "#2F6E8C"));
  under.push(quad([-979, 260, 560], [-979, 260, 680], [-979, 360, 680], [-979, 360, 560], "#6B4A33", { normal: [1, 0, 0] }));
  under.push(quad([-978, 270, 570], [-978, 270, 670], [-978, 350, 670], [-978, 350, 570], "#E9B872", { normal: [1, 0, 0] }));

  // the landing shell
  under.push(quad([-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D], "#7A5A3E", { normal: [0, 1, 0] }));
  for (let x = -W + 70; x < W; x += 70) under.push({ kind: "line", a: [x, 0.4, 0], b: [x, 0.4, D], stroke: "#664A32", width: 1.4, opacity: 0.6 });
  // the runner along the landing
  under.push(quad([-200, 0.8, 80], [60, 0.8, 80], [60, 0.8, D - 60], [-200, 0.8, D - 60], "#7E2F2A", { normal: [0, 1, 0] }));
  under.push(quad([-180, 1, 100], [40, 1, 100], [40, 1, D - 80], [-180, 1, D - 80], "#9A3F33", { normal: [0, 1, 0] }));
  for (let z = 160; z < D - 80; z += 120) under.push({ kind: "line", a: [-170, 1.2, z], b: [30, 1.2, z], stroke: "#D9B26A", width: 2, opacity: 0.5 });
  under.push(quad([-W, H, 0], [W, H, 0], [W, H, D], [-W, H, D], "#EFE6D2", { normal: [0, -1, 0] }));
  // back wall with the stair window
  under.push({ kind: "poly", pts: [[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], holes: [[[-200, 170, D], [120, 170, D], [120, 420, D], [-200, 420, D]]], fill: wall, normal: [0, 0, -1] });
  under.push(quad([-200, 170, D + 40], [120, 170, D + 40], [120, 420, D + 40], [-200, 420, D + 40], "#BFD6E6", { normal: [0, 0, -1] }));
  under.push(quad([-200, 170, D + 39], [120, 170, D + 39], [120, 250, D + 39], [-200, 250, D + 39], "#8FA6B8", { normal: [0, 0, -1] }));
  under.push(...box([-214, 156, D - 18], [134, 170, D + 2], "#F2EEE6"));
  under.push({ kind: "line", a: [-40, 170, D - 1], b: [-40, 420, D - 1], stroke: "#F2EEE6", width: 6 });
  // left wall with her doorway (a hole), right wall, the fourth wall
  under.push({ kind: "poly", pts: [[-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0]], holes: [[[-W, 0, 500], [-W, 0, 700], [-W, 420, 700], [-W, 420, 500]]], fill: wall, normal: [1, 0, 0] });
  under.push(quad([W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0], wall2, { normal: [-1, 0, 0] }));
  under.push(quad([-W, 0, 0], [W, 0, 0], [W, H, 0], [-W, H, 0], wall2, { normal: [0, 0, 1] }));
  // skirting and a dado rail
  for (const [x, n] of [[-W + 1, 1], [W - 1, -1]] as [number, number][]) {
    under.push(quad([x, 0, 0], [x, 0, D], [x, 24, D], [x, 24, 0], "#F2EEE6", { normal: [n, 0, 0] }));
    under.push({ kind: "line", a: [x + n, 200, 0], b: [x + n, 200, D], stroke: "#B89F78", width: 4 });
  }
  // the door frame and her number
  under.push(...box([-W, 420, 488], [-W + 12, 434, 712], "#F2EEE6"));
  under.push(...box([-W, 0, 488], [-W + 12, 420, 500], "#F2EEE6"));
  under.push(...box([-W, 0, 700], [-W + 12, 420, 712], "#F2EEE6"));
  under.push(quad([-W + 13, 320, 730], [-W + 13, 320, 790], [-W + 13, 360, 790], [-W + 13, 360, 730], "#2B2B2B", { normal: [1, 0, 0] }));
  under.push({ kind: "bill", at: [-W + 14, 340, 760], render: (sx, sy, k) => (
    <text x={sx} y={sy + 7 * k} fontSize={22 * k} fontFamily={fonts.display} fontWeight={700} fill="#D9B26A" textAnchor="middle">3B</text>
  ) });
  // the door itself, swung into her hall
  {
    const a = (doorOpen * 95 * Math.PI) / 180;
    const p = (s: number, y: number): [number, number, number] => [-W - Math.sin(a) * s, y, 700 - Math.cos(a) * s];
    under.push({ kind: "poly", pts: [p(0, 0), p(200, 0), p(200, 420), p(0, 420)], fill: "#2F5D50" });
    under.push({ kind: "line", a: p(176, 200), b: p(176, 222), stroke: "#C9B26B", width: 5 });
  }
  // doormat
  under.push(quad([-W + 14, 1, 520], [-W + 110, 1, 520], [-W + 110, 1, 680], [-W + 14, 1, 680], "#8A6A3E", { normal: [0, 1, 0] }));

  const items: Item[] = [];
  // the stairs up to your floor along the right wall, with a banister
  for (let n = 0; n < 16; n++) {
    const z0 = 300 + n * 60;
    items.push(item([360, 15 + n * 30, z0 + 30], box([220, 0, z0], [W, 30 * (n + 1), z0 + 60], mix("#6B4A33", "#8A6040", (n % 2) * 0.3), { top: "#9A7A56" })));
  }
  items.push(item([214, 250, 780], [
    { kind: "line", a: [214, 120, 300], b: [214, 600, 1260], stroke: "#4A3424", width: 7 },
    ...Array.from({ length: 9 }, (_, i): Drawable => {
      const z = 330 + i * 110;
      const y = 30 * ((z - 300) / 60);
      return { kind: "line", a: [214, y, z], b: [214, y + 120, z], stroke: "#4A3424", width: 3 };
    }),
  ], { bounds: [[208, 0, 300], [220, 600, 1260]] }));
  // radiator under the window, wall lamps
  items.push(item([-40, 90, D - 30], box([-180, 30, D - 46], [100, 150, D - 20], "#E6E2DA")));
  for (const z of [300, 1100]) {
    items.push(item([-W + 8, 330, z], [...box([-W, 312, z - 18], [-W + 16, 348, z + 18], "#FFE3A8", { top: "#E9C98E" })]));
  }
  items.push(...plant(-W + 60, 1000, "#B4553F", 200, "#4F8F52"));
  if (num(o, "bag", 0) > 0) items.push(holdall(num(o, "bagX", -240), num(o, "bagZ", 520)));
  // the soup bowl in her hand: carrots on top, the keys glinting at the bottom
  if (num(o, "bowl", 1) > 0) {
    const [bx, by, bz] = BOWL;
    const R = 26;
    const ring: Drawable[] = [];
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2;
      const a1 = ((i + 1) / 12) * Math.PI * 2;
      const nx = Math.cos((a0 + a1) / 2);
      const nz = Math.sin((a0 + a1) / 2);
      ring.push(quad([bx + Math.cos(a0) * R * 0.7, by - 16, bz + Math.sin(a0) * R * 0.7], [bx + Math.cos(a1) * R * 0.7, by - 16, bz + Math.sin(a1) * R * 0.7], [bx + Math.cos(a1) * R, by, bz + Math.sin(a1) * R], [bx + Math.cos(a0) * R, by, bz + Math.sin(a0) * R], mix("#E9E4DA", "#FFFFFF", Math.max(0, nx) * 0.5), { normal: [nx, -0.4, nz] }));
    }
    ring.push({ kind: "poly", pts: Array.from({ length: 12 }, (_, i): [number, number, number] => [bx + Math.cos((i / 12) * Math.PI * 2) * R * 0.94, by - 2, bz + Math.sin((i / 12) * Math.PI * 2) * R * 0.94]), fill: "#E08A3C", normal: [0, 1, 0] });
    for (const [dx, dz] of [[-8, -6], [6, 4], [-2, 10], [10, -8]]) ring.push(...box([bx + dx - 3, by - 2, bz + dz - 3], [bx + dx + 3, by, bz + dz + 3], "#F25C1E"));
    // the keys under the soup: a glint
    ring.push({ kind: "bill", at: [bx + 4, by - 1, bz - 2], render: (sx, sy, k) => <circle cx={sx} cy={sy} r={(2.5 + Math.sin(t * 6) * 1) * k} fill="#FFE9A8" /> });
    items.push(item([bx, by - 6, bz], ring, { bounds: [[bx - R, by - 17, bz - R], [bx + R, by + 1, bz + R]] }));
  }
  return {
    sky,
    under,
    items,
    lamp: { at: [-700, 380, 700], color: "#FFD9A0", strength: 0.55 },
    glow: (B) => (
      <>
        {glowAt(B, [-740, 250, 700], 520, "#FFC27A", 0.35, `lh${u}`)}
        {glowAt(B, [-W + 10, 330, 300], 180, "#FFE3A8", 0.3, `l1${u}`)}
        {glowAt(B, [-W + 10, 330, 1100], 180, "#FFE3A8", 0.3, `l2${u}`)}
      </>
    ),
  };
};
