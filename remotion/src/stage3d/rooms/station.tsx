import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import type { Drawable, Item } from "../stage";
import { box, quad } from "../stage";
import { glowAt } from "./furniture";
import { cityBand, item, num, type Room } from "./kit";

/**
 * STATION (EP05): an open-air platform on a bright Saturday morning, the ten o'clock train standing at it. The
 * platform runs along z with a canopy on iron columns, the tracks and the train on its right (+x), the city
 * beyond. The departure board hangs from the canopy; the station clock is on it.
 *
 * Options: trainZ z of the train's front (default 3600; key it up with ease "in" and it pulls away, +z);
 *   door 0..1 the doors open;  hour the clock (default 9.98);  star 0..1 the sealed tear, a star over the city.
 *
 * Marks (200 = 1 m): platform x -700..300, top y 0 (the edge at x 300, the yellow line at x 240); the train's
 * side x 340, two cars of 20 m behind its front, a door every 600 from trainZ - 400 (doors 160 wide). Columns
 * at x -260, every 1200 from z 0. Standing at a door: x 250, z (door z), yaw 90 (facing the train). The board
 * hangs at x -260, z 1800, y 420..520. Benches against x -640 at z 600 and 3000.
 */
const PX0 = -700;
const PX1 = 300;
const ROOF = 600;

export const station: Room = (o, t, u) => {
  const sky: [string, string, string] = ["#5B8ED6", "#A9C8EA", "#F4E7CE"];
  const trainZ = num(o, "trainZ", 3600);
  const doorK = Math.max(0, Math.min(1, num(o, "door", 1)));
  const star = Math.max(0, Math.min(1, num(o, "star", 0)));
  const under: Drawable[] = [];
  // the city beyond the tracks and behind the far end
  under.push(quad([-20000, -140, -4000], [20000, -140, -4000], [20000, -140, 40000], [-20000, -140, 40000], "#8D949A", { normal: [0, 1, 0] }));
  under.push(...cityBand({ x0: 1400, x1: 9000, z0: -2000, z1: 22000, groundY: -140, base: "#A9B6C6", hazeColor: sky[2], lit: 0.02, seed: 51, facing: "-x", hazeStart: 1500, hazeEnd: 16000 }));
  under.push(...cityBand({ x0: -9000, x1: 9000, z0: 9000, z1: 30000, groundY: -140, base: "#B2BDCB", hazeColor: sky[2], lit: 0.02, seed: 53, hazeStart: 2000, hazeEnd: 20000 }));
  if (star > 0) {
    under.push({ kind: "bill", at: [900, 3200, 9000], render: (sx, sy, k) => {
      const r = Math.max(8, 160 * k) * star;
      const pts = Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const rr = i % 2 ? r * 0.28 : r;
        return `${(sx + Math.cos(a) * rr).toFixed(1)},${(sy + Math.sin(a) * rr).toFixed(1)}`;
      }).join(" ");
      return (
        <g>
          <circle cx={sx} cy={sy} r={r * 2.2} fill="#FFE7A0" opacity={0.25} />
          <circle cx={sx} cy={sy} r={r * 1.1} fill="#7FF0C8" opacity={0.25} />
          <polygon points={pts} fill="#FFFDF2" />
        </g>
      );
    } });
  }
  // trackbed, sleepers and rails
  under.push(quad([PX1, -140, -3000], [1100, -140, -3000], [1100, -140, 12000], [PX1, -140, 12000], "#6E6660", { normal: [0, 1, 0] }));
  for (let z = -3000; z < 12000; z += 120) under.push(quad([420, -139, z], [820, -139, z], [820, -139, z + 40], [420, -139, z + 40], "#4A403A", { normal: [0, 1, 0] }));
  for (const x of [480, 760]) under.push({ kind: "line", a: [x, -132, -3000], b: [x, -132, 12000], stroke: "#B9BEC4", width: 4 });
  // the platform: deck, its edge face, tactile strip and the yellow line
  under.push(quad([PX0, 0, -3000], [PX1, 0, -3000], [PX1, 0, 12000], [PX0, 0, 12000], "#B8B2A6", { normal: [0, 1, 0] }));
  for (let z = -3000; z < 12000; z += 200) under.push({ kind: "line", a: [PX0, 0.3, z], b: [PX1, 0.3, z], stroke: "#A49E92", width: 1.5, opacity: 0.6 });
  under.push(quad([PX1, -140, -3000], [PX1, -140, 12000], [PX1, 0, 12000], [PX1, 0, -3000], "#7C766C", { normal: [1, 0, 0] }));
  under.push(quad([PX1 - 50, 0.6, -3000], [PX1, 0.6, -3000], [PX1, 0.6, 12000], [PX1 - 50, 0.6, 12000], "#E9E2D2", { normal: [0, 1, 0] }));
  under.push(quad([230, 0.8, -3000], [250, 0.8, -3000], [250, 0.8, 12000], [230, 0.8, 12000], "#F2C230", { normal: [0, 1, 0] }));
  // the back wall of the platform (left) with posters
  under.push(quad([PX0, 0, -3000], [PX0, 0, 12000], [PX0, 330, 12000], [PX0, 330, -3000], "#C9B79A", { normal: [1, 0, 0] }));
  for (let z = -2400; z < 11000; z += 1500) {
    under.push(quad([PX0 + 1, 120, z], [PX0 + 1, 120, z + 420], [PX0 + 1, 300, z + 420], [PX0 + 1, 300, z], "#2B2B2B", { normal: [1, 0, 0] }));
    under.push(quad([PX0 + 2, 128, z + 8], [PX0 + 2, 128, z + 412], [PX0 + 2, 292, z + 412], [PX0 + 2, 292, z + 8], ["#3F6B5C", "#D9B26A", "#4E6E8E", "#B4553F"][Math.abs(Math.round(z / 1500)) % 4], { normal: [1, 0, 0] }));
  }

  const items: Item[] = [];
  // the canopy: a deck on iron columns
  items.push(item([-200, ROOF + 10, 4500], [
    quad([PX0 - 40, ROOF + 20, -3000], [PX1 + 60, ROOF, -3000], [PX1 + 60, ROOF, 12000], [PX0 - 40, ROOF + 20, 12000], "#E9E4DA", { normal: [0, -1, 0] }),
    quad([PX1 + 60, ROOF - 30, -3000], [PX1 + 60, ROOF - 30, 12000], [PX1 + 60, ROOF, 12000], [PX1 + 60, ROOF, -3000], "#2F5D50", { normal: [1, 0, 0] }),
  ], { bounds: [[PX0 - 40, ROOF - 30, -3000], [PX1 + 60, ROOF + 20, 12000]] }));
  for (let z = 0; z < 11000; z += 1200) items.push(item([-260, ROOF / 2, z], box([-270, 0, z - 10], [-250, ROOF, z + 10], "#2F5D50")));
  // the departure board (and the station clock)
  {
    const hour = num(o, "hour", 9.98);
    items.push(item([-260, 470, 1800], [
      { kind: "line", a: [-260, 520, 1700], b: [-260, ROOF, 1700], stroke: "#2B2B2B", width: 3 },
      { kind: "line", a: [-260, 520, 1900], b: [-260, ROOF, 1900], stroke: "#2B2B2B", width: 3 },
      ...box([-270, 420, 1560], [-250, 520, 2040], "#1C1F26"),
      { kind: "bill", at: [-248, 470, 1800], render: (sx, sy, k) => {
        const hA = (((hour % 12) / 12) * 360 - 90) * (Math.PI / 180);
        const mA = (((hour % 1) * 360) - 90) * (Math.PI / 180);
        const cx = sx - 150 * k;
        return (
          <g>
            <text x={sx + 40 * k} y={sy - 8 * k} fontSize={26 * k} fontFamily={fonts.display} fontWeight={700} fill="#FFB347" textAnchor="middle">10:00 NORTH</text>
            <text x={sx + 40 * k} y={sy + 24 * k} fontSize={18 * k} fontFamily={fonts.display} fontWeight={700} fill="#7FF0C8" textAnchor="middle">PLATFORM 2 · ON TIME</text>
            <circle cx={cx} cy={sy} r={34 * k} fill="#FBF8F0" stroke="#2B2B2B" strokeWidth={4 * k} />
            <line x1={cx} y1={sy} x2={cx + Math.cos(hA) * 17 * k} y2={sy + Math.sin(hA) * 17 * k} stroke="#2B2B2B" strokeWidth={4 * k} strokeLinecap="round" />
            <line x1={cx} y1={sy} x2={cx + Math.cos(mA) * 27 * k} y2={sy + Math.sin(mA) * 27 * k} stroke="#C0392B" strokeWidth={2.5 * k} strokeLinecap="round" />
          </g>
        );
      } },
    ], { bounds: [[-272, 420, 1560], [-248, ROOF, 2040]] }));
  }
  // benches against the back wall
  for (const z of [600, 3000]) {
    items.push(item([-600, 45, z], box([-660, 0, z - 240], [-560, 90, z + 240], "#6B4A33", { top: "#7C5A3E" }), { seat: "base" }));
    items.push(item([-670, 140, z], box([-690, 90, z - 240], [-660, 200, z + 240], "#6B4A33"), { seat: [1, 0, 0] }));
  }
  // the train: two cars of 20 m, doors on the platform side
  const CAR = 4000;
  for (let c = 0; c < 2; c++) {
    const z1 = trainZ - c * (CAR + 60);
    const z0 = z1 - CAR;
    const xs = 340;
    const xe = 860;
    const body: Drawable[] = [
      ...box([xs, -100, z0], [xe, 360, z1], "#E9E4DA", { top: "#C9CED4" }),
      quad([xs - 1, 150, z0 + 40], [xs - 1, 150, z1 - 40], [xs - 1, 280, z1 - 40], [xs - 1, 280, z0 + 40], "#3A4A5E", { normal: [-1, 0, 0] }),
      quad([xs - 1.5, -60, z0], [xs - 1.5, -60, z1], [xs - 1.5, -20, z1], [xs - 1.5, -20, z0], "#2E7D6B", { normal: [-1, 0, 0] }),
      quad([xs - 1.5, 300, z0], [xs - 1.5, 300, z1], [xs - 1.5, 320, z1], [xs - 1.5, 320, z0], "#2E7D6B", { normal: [-1, 0, 0] }),
    ];
    for (let dz = z1 - 400; dz > z0 + 200; dz -= 600) {
      const open = doorK * 70;
      body.push(quad([xs - 2, -80, dz - 80], [xs - 2, -80, dz + 80], [xs - 2, 300, dz + 80], [xs - 2, 300, dz - 80], "#1C222C", { normal: [-1, 0, 0] }));
      body.push(quad([xs - 3, -80, dz - 80 - open], [xs - 3, -80, dz - open], [xs - 3, 300, dz - open], [xs - 3, 300, dz - 80 - open], "#B4BAC2", { normal: [-1, 0, 0] }));
      body.push(quad([xs - 3, -80, dz + open], [xs - 3, -80, dz + 80 + open], [xs - 3, 300, dz + 80 + open], [xs - 3, 300, dz + open], "#B4BAC2", { normal: [-1, 0, 0] }));
      if (doorK > 0.5) body.push(quad([xs - 1, -78, dz - 70], [xs - 1, -78, dz + 70], [xs - 1, 290, dz + 70], [xs - 1, 290, dz - 70], "#F4E7C0", { normal: [-1, 0, 0], opacity: 0.55 }));
    }
    if (c === 0) {
      // the cab's nose
      body.push(quad([xs, -100, z1], [xe, -100, z1], [xe, 360, z1], [xs, 360, z1], "#2E7D6B", { normal: [0, 0, 1] }));
      body.push(quad([xs + 60, 160, z1 + 1], [xe - 60, 160, z1 + 1], [xe - 60, 300, z1 + 1], [xs + 60, 300, z1 + 1], "#1C222C", { normal: [0, 0, 1] }));
    }
    items.push(item([(xs + xe) / 2, 130, (z0 + z1) / 2], body, { bounds: [[xs - 4, -100, z0], [xe, 360, z1]] }));
  }
  return {
    sky,
    under,
    items,
    lamp: { at: [2000, 3000, 6000], color: "#FFF1D6", strength: 0.75 },
    glow: (B) => <>{star > 0 ? glowAt(B, [900, 3200, 9000], 900, "#FFE7A0", 0.35 * star, `ss${u}`) : null}{void mix}</>,
  };
};
