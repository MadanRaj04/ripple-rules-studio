import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import type { Drawable, Item, Poly, V3 } from "../stage";
import { box, quad } from "../stage";
import { glowAt } from "./furniture";
import { cityBand, item, num, type Room } from "./kit";
import { cylinder, face, plane, solid } from "./props";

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

const prismX = (sec: [number, number][], z0: number, z1: number, color: string, edge: (k: number) => string): Poly[] => {
  const out: Poly[] = [];
  out.push(face(sec.map(([x, y]) => [x, y, z1] as V3), color, [0, 0, 1]));
  out.push(face(sec.map(([x, y]) => [x, y, z0] as V3).reverse(), color, [0, 0, -1]));
  for (let k = 0; k < sec.length; k++) {
    const [ax, ay] = sec[k];
    const [bx, by] = sec[(k + 1) % sec.length];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    out.push(face([[ax, ay, z0], [bx, by, z0], [bx, by, z1], [ax, ay, z1]], edge(k), [(by - ay) / l, -(bx - ax) / l, 0]));
  }
  return out;
};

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
  // the platform's edge face (seen from the track side)
  under.push(quad([PX1, -140, -3000], [PX1, -140, 12000], [PX1, 0, 12000], [PX1, 0, -3000], "#7C766C", { normal: [1, 0, 0] }));
  // the back wall of the platform (left) with posters
  under.push(quad([PX0, 0, -3000], [PX0, 0, 12000], [PX0, 330, 12000], [PX0, 330, -3000], "#C9B79A", { normal: [1, 0, 0] }));
  for (let z = -2400; z < 11000; z += 1500) {
    under.push(quad([PX0 + 1, 120, z], [PX0 + 1, 120, z + 420], [PX0 + 1, 300, z + 420], [PX0 + 1, 300, z], "#2B2B2B", { normal: [1, 0, 0] }));
    under.push(quad([PX0 + 2, 128, z + 8], [PX0 + 2, 128, z + 412], [PX0 + 2, 292, z + 412], [PX0 + 2, 292, z + 8], ["#3F6B5C", "#D9B26A", "#4E6E8E", "#B4553F"][Math.abs(Math.round(z / 1500)) % 4], { normal: [1, 0, 0] }));
  }

  const items: Item[] = [];
  // the platform deck is an ITEM, not underlay: from the platform it must hide everything below its level (the
  // train's underframe, bogies and wheels, the track under the train), as a real platform does. As underlay
  // the train painted over it and seemed to stand on the platform with its wheels showing (lesson 127)
  items.push(item([-200, 0, 4500], [
    quad([PX0, 0, -3000], [PX1, 0, -3000], [PX1, 0, 12000], [PX0, 0, 12000], "#B8B2A6", { normal: [0, 1, 0] }),
    ...Array.from({ length: 75 }, (_, i): Drawable => ({ kind: "line", a: [PX0, 0.3, -3000 + i * 200], b: [PX1, 0.3, -3000 + i * 200], stroke: "#A49E92", width: 1.5, opacity: 0.6 })),
    quad([PX1 - 50, 0.6, -3000], [PX1, 0.6, -3000], [PX1, 0.6, 12000], [PX1 - 50, 0.6, 12000], "#E9E2D2", { normal: [0, 1, 0] }),
    quad([230, 0.8, -3000], [250, 0.8, -3000], [250, 0.8, 12000], [230, 0.8, 12000], "#F2C230", { normal: [0, 1, 0] }),
  ], { bounds: [[PX0, -1, -3000], [PX1, 0, 12000]] }));
  // the canopy: a deck on iron columns
  items.push(item([-200, ROOF + 10, 4500], [
    quad([PX0 - 40, ROOF + 20, -3000], [PX1 + 20, ROOF, -3000], [PX1 + 20, ROOF, 12000], [PX0 - 40, ROOF + 20, 12000], "#E9E4DA", { normal: [0, -1, 0] }),
    quad([PX1 + 20, ROOF - 30, -3000], [PX1 + 20, ROOF - 30, 12000], [PX1 + 20, ROOF, 12000], [PX1 + 20, ROOF, -3000], "#2F5D50", { normal: [1, 0, 0] }),
  ], { bounds: [[PX0 - 40, ROOF - 30, -3000], [PX1 + 20, ROOF + 20, 12000]] }));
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
  // the train: two cars of 20 m, 2.8 m wide, 3.9 m tall from the rails (y -132) to the curved roof (y 640): a
  // cross-section pushed along z, with a window band, sliding doors with their own windows, a livery stripe, a
  // skirt, bogies, and the cab's nose (windscreen, lights, a destination display) on the leading car
  const CAR = 4000;
  const XS = 340;
  const XE = 900;
  const section: [number, number][] = [[XS, -60], [XE, -60], [XE, 520], [XE - 30, 600], [XE - 110, 640], [XS + 110, 640], [XS + 30, 600], [XS, 520]];
  for (let c = 0; c < 2; c++) {
    const z1 = trainZ - c * (CAR + 60);
    const z0 = z1 - CAR;
    const zc = (z0 + z1) / 2;
    const parts: Drawable[] = [];
    parts.push(...prismX(section, z0, z1, "#E9E4DA", (k) => (k === 0 ? "#2A2C31" : k >= 3 && k <= 5 ? "#C9CED4" : "#E9E4DA")));
    const S = (y: number, z: number): V3 => [XS - 1, y, z];
    const nS: V3 = [-1, 0, 0];
    // skirt and livery
    parts.push({ ...face([S(-60, z0), S(-60, z1), S(30, z1), S(30, z0)], "#2E7D6B", nS), lift: 5001 } as Poly);
    parts.push({ ...face([S(480, z0), S(480, z1), S(506, z1), S(506, z0)], "#2E7D6B", nS), lift: 5001 } as Poly);
    const doors: number[] = [];
    for (let dz = z1 - 400; dz > z0 + 200; dz -= 600) doors.push(dz);
    // windows between the doors
    for (let k = 0; k < doors.length; k++) {
      const a = (k + 1 < doors.length ? doors[k + 1] : z0 + 60) + 100;
      const b = doors[k] - 100;
      for (let wz = a + 20; wz + 160 < b; wz += 200) parts.push({ ...face([S(230, wz), S(230, wz + 170), S(456, wz + 170), S(456, wz)], "#2E3D50", nS), lift: 5002 } as Poly);
    }
    for (const dz of doors) {
      const open = doorK * 76;
      parts.push({ ...face([S(0, dz - 80), S(0, dz + 80), S(430, dz + 80), S(430, dz - 80)], doorK > 0.3 ? "#F2E6C8" : "#1C222C", nS), lift: 5002 } as Poly);
      for (const [d0, d1] of [[dz - 80 - open, dz - open], [dz + open, dz + 80 + open]]) {
        parts.push({ ...face([[XS - 3, 0, d0], [XS - 3, 0, d1], [XS - 3, 430, d1], [XS - 3, 430, d0]], "#C8CDD4", nS), lift: 5003 } as Poly);
        parts.push({ ...face([[XS - 3.5, 240, d0 + 14], [XS - 3.5, 240, d1 - 14], [XS - 3.5, 400, d1 - 14], [XS - 3.5, 400, d0 + 14]], "#2E3D50", nS), lift: 5004 } as Poly);
      }
      // the door button
      parts.push({ ...face([S(180, dz + 96), S(180, dz + 112), S(196, dz + 112), S(196, dz + 96)], "#3BB273", nS), lift: 5003 } as Poly);
    }
    // bogies under each end
    for (const bz of [z0 + 500, z1 - 500])
      // wheels ON the rails (x 480 and 760), under the body (the platform hides them from the platform side)
      for (const wz of [bz - 120, bz + 120]) for (const rx of [480, 760]) parts.push(...cylinder([rx - 12, -92, wz], [rx + 12, -92, wz], 40, 40, "#2B2B2B", { n: 12 }));
    if (c === 0) {
      // the leading cab
      const nF: V3 = [0, 0, 1];
      const F = (x: number, y: number): V3 => [x, y, z1 + 1];
      parts.push({ ...face([F(XS + 50, 300), F(XE - 50, 300), F(XE - 50, 520), F(XS + 50, 520)], "#1C222C", nF), lift: 5002 } as Poly);
      parts.push({ ...face([F(XS, -60), F(XE, -60), F(XE, 120), F(XS, 120)], "#F2C230", nF), lift: 5002 } as Poly);
      for (const x of [XS + 70, XE - 130]) parts.push({ ...face([F(x, 150), F(x + 60, 150), F(x + 60, 190), F(x, 190)], "#FFF4D0", nF), lift: 5003 } as Poly);
      parts.push(plane(`tdest${u}`, [XS + 120, 590, z1 + 1.5], [1, 0, 0], [0, -1, 0], XE - XS - 240, 50, (
        <g>
          <rect x={0} y={0} width={XE - XS - 240} height={50} rx={4} fill="#14161B" />
          <text x={10} y={36} fontFamily={fonts.display} fontWeight={700} fontSize={30} fill="#FFB347" textLength={XE - XS - 260} lengthAdjust="spacingAndGlyphs">10:00 NORTH</text>
        </g>
      ), { n: nF }));
    }
    items.push(item([(XS + XE) / 2, 290, zc], [solid(parts)], { bounds: [[XS - 6, -132, z0], [XE, 640, z1 + 2]] }));
  }
  return {
    sky,
    under,
    items,
    lamp: { at: [2000, 3000, 6000], color: "#FFF1D6", strength: 0.75 },
    glow: (B) => <>{star > 0 ? glowAt(B, [900, 3200, 9000], 900, "#FFE7A0", 0.35 * star, `ss${u}`) : null}{void mix}</>,
  };
};
