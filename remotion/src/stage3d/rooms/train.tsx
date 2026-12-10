import { mix } from "../../brand/color";
import type { Drawable, Item } from "../stage";
import { box, quad } from "../stage";
import { ceilingLight, glowAt } from "./furniture";
import { item, num, rnd, type Room } from "./kit";

/**
 * TRAIN (EP04): a subway car on the morning commute, in the tunnel. Bench seats along both walls, grab poles and
 * rails, a band of ads over the windows, the tunnel's lights streaking past outside.
 *
 * Options: speed 0..1.5 (default 1) how fast the tunnel streaks by;  sway 0..1 (default 1) the car rocks (the
 *   whole car shifts a little side to side, so the actors and camera should ride steady: it is the world moving).
 *
 * Marks (200 = 1 m): car x -270..270, floor y 0, ceiling 440, z -200..3400 (look down it along +z). Benches along
 * both walls: seat top y 90, sitters at x ±200 facing in (yaw -90 on the right, +90 on the left), seatY 92, in the
 * bays z 840..1960 and 2240..3280. Standing in the aisle x -60..60. Poles at x ±130, z 700 / 1400 / 2100 / 2800.
 * Doors z 600..800 and 2000..2200.
 */
const W = 270;
const H = 440;
const Z0 = -200;
const Z1 = 3400;
const DOORS: [number, number][] = [[600, 800], [2000, 2200]];

export const train: Room = (o, t, u) => {
  const speed = num(o, "speed", 1);
  const sky: [string, string, string] = ["#05070C", "#0A0E16", "#121826"];
  const under: Drawable[] = [];
  // the tunnel outside both sides: dark walls with lamps streaking past (they run -z: the car goes +z)
  for (const s of [-1, 1]) {
    const x = s * (W + 260);
    under.push(quad([x, -200, -6000], [x, -200, 9000], [x, 700, 9000], [x, 700, -6000], "#141820", { normal: [-s, 0, 0] }));
    under.push({ kind: "line", a: [x - s, 120, -6000], b: [x - s, 120, 9000], stroke: "#232A36", width: 10 });
    for (let i = 0; i < 16; i++) {
      const span = 9000;
      const z = -4000 + ((((i * 640 + rnd(i, s + 3) * 300 - t * 4200 * speed) % span) + span) % span);
      under.push({ kind: "line", a: [x - s * 2, 280, z], b: [x - s * 2, 280, z + 420 * speed + 40], stroke: "#FFE2A8", width: 6, opacity: 0.75 });
      under.push({ kind: "line", a: [x - s * 2, 60, z + 200], b: [x - s * 2, 60, z + 200 + 160 * speed + 20], stroke: "#7FB8D8", width: 3, opacity: 0.45 });
    }
  }
  // floor, ceiling, light strips, end wall with the door to the next car
  under.push(quad([-W, 0, Z0], [W, 0, Z0], [W, 0, Z1], [-W, 0, Z1], "#5E646C", { normal: [0, 1, 0] }));
  under.push(quad([-W + 110, 0.5, Z0], [W - 110, 0.5, Z0], [W - 110, 0.5, Z1], [-W + 110, 0.5, Z1], "#6B727B", { normal: [0, 1, 0] }));
  under.push(quad([-W, H, Z0], [W, H, Z0], [W, H, Z1], [-W, H, Z1], "#D9DDE1", { normal: [0, -1, 0] }));
  under.push(ceilingLight(-70, -40, Z0, Z1, H, "#F4FBFF"));
  under.push(ceilingLight(40, 70, Z0, Z1, H, "#F4FBFF"));
  under.push({ kind: "poly", pts: [[-W, 0, Z1], [W, 0, Z1], [W, H, Z1], [-W, H, Z1]], holes: [[[-70, 60, Z1], [70, 60, Z1], [70, 380, Z1], [-70, 380, Z1]]], fill: "#C9CED4", normal: [0, 0, -1] });
  under.push(quad([-70, 60, Z1 + 260], [70, 60, Z1 + 260], [70, 380, Z1 + 260], [-70, 380, Z1 + 260], "#9AA2AA", { normal: [0, 0, -1] }));
  under.push(quad([-70, 60, Z1 + 1], [70, 60, Z1 + 1], [70, 380, Z1 + 1], [-70, 380, Z1 + 1], "#9FC3D6", { normal: [0, 0, -1], opacity: 0.18 }));
  under.push(quad([-W, 0, Z0], [W, 0, Z0], [W, H, Z0], [-W, H, Z0], "#C9CED4", { normal: [0, 0, 1] }));
  // side walls: below the windows, the window glass band, above it the ads band; doors are panels
  for (const s of [-1, 1]) {
    const x = s * W;
    const n: [number, number, number] = [-s, 0, 0];
    under.push(quad([x, 0, Z0], [x, 0, Z1], [x, 170, Z1], [x, 170, Z0], "#C9CED4", { normal: n }));
    under.push(quad([x, 340, Z0], [x, 340, Z1], [x, H, Z1], [x, H, Z0], "#D9DDE1", { normal: n }));
    under.push(quad([x, 170, Z0], [x, 170, Z1], [x, 340, Z1], [x, 340, Z0], "#9FC3D6", { normal: n, opacity: 0.08 }));
    for (let z = Z0; z <= Z1; z += 280) under.push(...box([x - 6, 170, z], [x + 6, 340, z + 16], "#B4BAC2"));
    // the ads: a row of posters along the band
    for (let i = 0, z = Z0 + 40; z < Z1 - 200; i++, z += 330) {
      if (DOORS.some(([a, b]) => z + 260 > a && z < b)) continue;
      const col = ["#3F6B5C", "#D9B26A", "#4E6E8E", "#B4553F", "#2F8F86", "#E9DCC4"][(i + (s > 0 ? 2 : 0)) % 6];
      under.push(quad([x - s * 1, 352, z], [x - s * 1, 352, z + 260], [x - s * 1, 425, z + 260], [x - s * 1, 425, z], col, { normal: n }));
      under.push({ kind: "line", a: [x - s * 2, 400, z + 20], b: [x - s * 2, 400, z + 150], stroke: "#FFFFFF", width: 4, opacity: 0.75 });
    }
    for (const [a, b] of DOORS) {
      under.push(quad([x - s, 0, a], [x - s, 0, b], [x - s, 400, b], [x - s, 400, a], "#8C949C", { normal: n }));
      under.push(quad([x - s * 2, 200, a + 20], [x - s * 2, 200, (a + b) / 2 - 6], [x - s * 2, 360, (a + b) / 2 - 6], [x - s * 2, 360, a + 20], "#1C222C", { normal: n }));
      under.push(quad([x - s * 2, 200, (a + b) / 2 + 6], [x - s * 2, 200, b - 20], [x - s * 2, 360, b - 20], [x - s * 2, 360, (a + b) / 2 + 6], "#1C222C", { normal: n }));
      under.push({ kind: "line", a: [x - s * 2, 0, (a + b) / 2], b: [x - s * 2, 400, (a + b) / 2], stroke: "#2B2F36", width: 3 });
    }
  }

  const items: Item[] = [];
  // benches along both walls between the doors
  const bays: [number, number][] = [[Z0, 580], [820, 1980], [2220, Z1]];
  for (const s of [-1, 1])
    for (const [a, b] of bays) {
      const xi = s * (W - 100);
      const xo = s * W;
      items.push(item([(xi + xo) / 2, 45, (a + b) / 2], box([Math.min(xi, xo), 0, a], [Math.max(xi, xo), 90, b], "#4E6E8E", { top: "#5F80A2" }), { seat: "base" }));
      items.push(item([xo - s * 12, 140, (a + b) / 2], box([Math.min(xo, xo - s * 24), 90, a], [Math.max(xo, xo - s * 24), 190, b], "#4E6E8E"), { seat: [s, 0, 0] }));
    }
  // poles and the overhead rails
  for (const s of [-1, 1]) {
    for (const z of [700, 1400, 2100, 2800]) items.push(item([s * 130, H / 2, z], box([s * 130 - 5, 0, z - 5], [s * 130 + 5, H, z + 5], "#C9CED4")));
    items.push(item([s * 160, 380, (Z0 + Z1) / 2], box([s * 160 - 4, 376, Z0], [s * 160 + 4, 384, Z1], "#C9CED4"), { bounds: [[s * 160 - 4, 376, Z0], [s * 160 + 4, 384, Z1]] }));
  }
  void mix;
  return {
    sky,
    under,
    items,
    lamp: { at: [0, H - 10, 1400], color: "#EAF6FF", strength: 0.55 },
    glow: (B) => <>{[200, 1200, 2200].map((z) => glowAt(B, [0, H - 20, z], 300, "#EAF6FF", 0.18, `tl${z}${u}`))}</>,
  };
};
