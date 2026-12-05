import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import { DISTANT_CITY, NATURAL_SKY } from "../../world/palettes";
import type { Drawable, Item } from "../stage";
import { box, quad } from "../stage";
import { cityBand, item, num, shell, solid, str, type Room } from "./kit";

/**
 * OFFICE (EP03 "No Sleep"): the manager's office where you interview, sign, and later work the night shift.
 * A desk across the middle, the manager's chair behind it (facing the camera), the visitor's chair in front
 * (back to the camera), a wall clock on the back wall, windows on the left wall, shelves on the right.
 *
 * Options (setProps / setKeys):
 *   hour       the wall clock, 0..24 (default 9). Day light warms toward evening as it runs (a time-lapse).
 *   tod        "day" (default) | "night" (the night shift: lamps on, city lit)
 *   contract   0..1 the contract lies on the desk
 *   phone      0..1 a phone lies on the desk on your side
 *
 * Marks: desk x -280..280, z 820..980, top y 80. Manager seated: x 0, z 1080, yaw 180, seatY 86.
 * You seated: x 0, z 690, yaw 0. Standing either side for the handshake: z 760 and z 1040.
 */
const W = 820;
const D = 1500;
const H = 620;

const chair = (x: number, z: number, facesCamera: boolean, col: string, backTop: number): Item[] => {
  const bz = facesCamera ? z + 46 : z - 56;
  return [
    solid([x - 48, 70, z - 46], [x + 48, 82, z + 46], col),
    solid([x - 8, 0, z - 8], [x + 8, 70, z + 8], "#3A3A3E"),
    solid([x - 46, backTop - 150, bz], [x + 46, backTop, bz + 10], col),
    solid([x - 4, 82, bz + 2], [x + 4, backTop - 150, bz + 8], "#3A3A3E"),
  ];
};

export const office: Room = (o, _t, u) => {
  const night = str(o, "tod", "day") === "night";
  const hour = num(o, "hour", 9);
  const late = night ? 1 : Math.max(0, Math.min(1, (hour - 9) / 7)); // the afternoon light of a six-hour interview
  const daySky = NATURAL_SKY.day;
  const sky: [string, string, string] = night ? ["#0A1130", "#1C2A52", "#7A5B4C"] : [mix(daySky[0], "#3A4E8C", late * 0.6), mix(daySky[1], "#E59A5C", late * 0.55), mix(daySky[2], "#FFC07A", late * 0.7)];
  const dark = night ? 0.25 : 0;
  const dk = (c: string) => mix(c, "#141A2A", dark);

  const under: Drawable[] = [];
  // the city outside the left-wall windows (to -x), on floor 6
  const g = -2200;
  under.push(...cityBand({ z0: -2000, z1: 9000, x0: -9000, x1: -2600, groundY: g, base: night ? DISTANT_CITY.night : DISTANT_CITY.day, hazeColor: sky[2], lit: night ? 1 : 0.1, seed: 21, n: 50 }).map((d) => d));
  under.push(quad([-14000, g, -6000], [-W, g, -6000], [-W, g, 14000], [-14000, g, 14000], night ? "#2A2C33" : "#7C7E80", { normal: [0, 1, 0] }));
  const wins: [number, number, number, number][] = [
    [200, 600, 150, 520],
    [760, 1160, 150, 520],
  ];
  under.push(...shell({ W, D, H, floor: "#5E6B78", wall: "#CFC6B6", ceiling: "#E6E1D6", skirting: "#3F3B36", leftWindows: wins, dark }));
  // carpet tiles
  for (let z = 150; z < D; z += 150) under.push({ kind: "line", a: [-W, 0.4, z], b: [W, 0.4, z], stroke: dk("#56616D"), width: 2, opacity: 0.6 });
  // window frames
  for (const [z0, z1, y0, y1] of wins) {
    under.push(...box([-W, y0 - 20, z0 - 20], [-W + 24, y0, z1 + 20], dk("#E8E4DA")));
    under.push(quad([-W + 2, y0, (z0 + z1) / 2 - 6], [-W + 2, y0, (z0 + z1) / 2 + 6], [-W + 2, y1, (z0 + z1) / 2 + 6], [-W + 2, y1, (z0 + z1) / 2 - 6], dk("#E8E4DA"), { normal: [1, 0, 0] }));
    // sunlight through it, across the floor (warmer and longer as the day goes on)
    if (!night) under.push({ kind: "poly", pts: [[-W, 1, z0], [-W, 1, z1], [-W + 380 + 300 * late, 1, z1 + 180 * late], [-W + 380 + 300 * late, 1, z0 + 180 * late]], fill: mix("#FFF1C9", "#FFB46B", late), opacity: 0.22 });
  }
  // the company sign on the back wall, a framed print
  under.push(quad([380, 330, D - 2], [700, 330, D - 2], [700, 470, D - 2], [380, 470, D - 2], dk("#2F5D62"), { normal: [0, 0, -1] }));
  under.push(quad([-700, 300, D - 2], [-450, 300, D - 2], [-450, 480, D - 2], [-700, 480, D - 2], dk("#E9DCC4"), { normal: [0, 0, -1] }));
  under.push(quad([-680, 320, D - 3], [-470, 320, D - 3], [-470, 460, D - 3], [-680, 460, D - 3], dk("#7C9A6E"), { normal: [0, 0, -1] }));

  const items: Item[] = [];
  // the wall clock (hands follow `hour`)
  items.push(
    item([0, 470, D - 4], [
      {
        kind: "bill",
        at: [0, 470, D - 4],
        render: (sx, sy, k) => {
          const r = 54 * k;
          const hA = (((hour % 12) / 12) * 360 - 90) * (Math.PI / 180);
          const mA = (((hour % 1) * 360) - 90) * (Math.PI / 180);
          return (
            <g>
              <circle cx={sx} cy={sy} r={r} fill={dk("#FBF8F0")} stroke={dk("#2B2B2B")} strokeWidth={6 * k} />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return <line key={i} x1={sx + Math.cos(a) * r * 0.78} y1={sy + Math.sin(a) * r * 0.78} x2={sx + Math.cos(a) * r * 0.9} y2={sy + Math.sin(a) * r * 0.9} stroke="#2B2B2B" strokeWidth={3 * k} />;
              })}
              <line x1={sx} y1={sy} x2={sx + Math.cos(hA) * r * 0.5} y2={sy + Math.sin(hA) * r * 0.5} stroke="#2B2B2B" strokeWidth={6 * k} strokeLinecap="round" />
              <line x1={sx} y1={sy} x2={sx + Math.cos(mA) * r * 0.75} y2={sy + Math.sin(mA) * r * 0.75} stroke="#C0392B" strokeWidth={3.5 * k} strokeLinecap="round" />
            </g>
          );
        },
      },
    ], { bounds: [[-60, 410, D - 8], [60, 530, D]] }),
  );
  items.push(
    item([540, 400, D - 4], [
      {
        kind: "bill",
        at: [540, 400, D - 4],
        render: (sx, sy, k) => (
          <text x={sx} y={sy} textAnchor="middle" dominantBaseline="middle" fontFamily={fonts.display} fontWeight={700} fontSize={44 * k} letterSpacing={4 * k} fill={dk("#F4EBDD")}>
            LUMEN
          </text>
        ),
      },
    ], { bounds: [[390, 340, D - 6], [690, 460, D - 2]] }),
  );
  // shelves on the right wall with books
  items.push(solid([W - 70, 0, 300], [W, 420, 760], dk("#8A6142")));
  for (let s = 0; s < 3; s++)
    for (let b = 0; b < 9; b++) {
      const z0 = 320 + b * 48;
      const hgt = 70 + ((b * 37 + s * 11) % 40);
      const col = ["#2F5D62", "#B4553F", "#D9B26A", "#4E6E8E", "#7C9A6E"][(b + s * 2) % 5];
      items.push(solid([W - 72, 40 + s * 130, z0], [W - 30, 40 + s * 130 + hgt, z0 + 40], dk(col)));
    }
  // a plant in the corner
  items.push(solid([-W + 40, 0, D - 140], [-W + 140, 90, D - 40], dk("#B4553F")));
  items.push(
    item([-W + 90, 200, D - 90], [{ kind: "bill", at: [-W + 90, 90, D - 90], render: (sx, sy, k) => <g>{[-50, -25, 0, 25, 50].map((a, i) => <ellipse key={i} cx={sx + Math.sin((a * Math.PI) / 180) * 50 * k} cy={sy - 70 * k - Math.cos((a * Math.PI) / 180) * 40 * k} rx={16 * k} ry={52 * k} transform={`rotate(${a} ${sx + Math.sin((a * Math.PI) / 180) * 50 * k} ${sy - 70 * k - Math.cos((a * Math.PI) / 180) * 40 * k})`} fill={dk(i % 2 ? "#3F7A45" : "#4F8F52")} />)}<line x1={sx} y1={sy} x2={sx} y2={sy - 60 * k} stroke={dk("#3F6A35")} strokeWidth={5 * k} /></g> }], { bounds: [[-W + 30, 90, D - 150], [-W + 150, 260, D - 30]] }),
  );
  // desk: top and legs (separate solids), laptop on the manager's side
  items.push(solid([-280, 72, 820], [280, 80, 980], dk("#B98A5E"), { top: dk("#C99A6C") }));
  for (const [x, z] of [[-266, 834], [266, 834], [-266, 966], [266, 966]] as [number, number][]) items.push(solid([x - 8, 0, z - 8], [x + 8, 72, z + 8], dk("#8A6142")));
  items.push(solid([-250, 0, 960], [250, 70, 968], dk("#A57A50"))); // modesty panel on the manager's side
  items.push(solid([60, 80, 900], [200, 84, 960], dk("#3A3D44")));
  items.push(item([130, 120, 962], [quad([60, 84, 962], [200, 84, 962], [200, 170, 972], [60, 170, 972], dk("#2B2E35"))], { bounds: [[60, 84, 958], [200, 170, 974]] }));
  // contract and phone on your side
  const contract = num(o, "contract", 0);
  if (contract > 0) items.push(item([-40, 81, 870], [quad([-110, 80.6, 840], [30, 80.6, 840], [30, 80.6, 920], [-110, 80.6, 920], "#FFFFFF", { opacity: contract })], { bounds: [[-110, 80, 838], [30, 81, 922]] }));
  if (num(o, "phone", 0) > 0) items.push(solid([120, 80, 845], [170, 83, 890], "#1C1C20", { top: night ? "#7FD1C4" : "#2B2E35" }));
  // chairs
  items.push(...chair(0, 1080, true, dk("#3F4A57"), 300));
  items.push(...chair(0, 690, false, dk("#4E6E8E"), 230));

  return {
    sky,
    under,
    items,
    lamp: { at: night ? [0, 560, 900] : [-1400, 600, 700], color: night ? "#FFE2A8" : mix("#FFF4DE", "#FFB46B", late), strength: 0.6 },
    defs: <radialGradient id={`officeGlow${u}`} />,
  };
};
