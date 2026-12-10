import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import { DISTANT_CITY, NATURAL_SKY } from "../../world/palettes";
import type { Drawable, Item, V3 } from "../stage";
import { box, drawOne, fogBand, lit, quad } from "../stage";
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
 * Marks: desk x -280..280, z 820..980, top y 148 (74 cm: the seated knees go under it). Manager seated: x 0, z 1080, yaw 180, seatY 86.
 * You seated: x 0, z 690, yaw 0. Standing either side for the handshake: z 760 and z 1040.
 */
const W = 820;
const D = 1500;
const H = 620;

const chair = (x: number, z: number, facesCamera: boolean, col: string, backTop: number): Item[] => {
  const bz = facesCamera ? z + 46 : z - 56;
  return [
    // the stem goes with the cushion and the post with the backrest: as items of their own they closed sort
    // cycles with the sitter (stem under the cushion, the sitter's legs in front of the stem, the cushion under them)
    item([x, 41, z], [...box([x - 8, 0, z - 8], [x + 8, 70, z + 8], "#3A3A3E"), ...box([x - 48, 70, z - 46], [x + 48, 82, z + 46], col)], { seat: "base" }),
    item([x, backTop - 75, bz + 5], [...box([x - 4, 82, bz + 2], [x + 4, backTop - 150, bz + 8], "#3A3A3E"), ...box([x - 46, backTop - 150, bz], [x + 46, backTop, bz + 10], col)], { seat: [0, 0, facesCamera ? 1 : -1] }),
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
  // the ground runs to the horizon; the blocks stand in rows along streets with their fronts to the office (+x),
  // row after row: the far rows under the fog band, the nearer ones over it
  under.push(quad([-90000, g, -40000], [-W, g, -40000], [-W, g, 50000], [-90000, g, 50000], night ? "#2A2C33" : "#7C7E80", { normal: [0, 1, 0] }));
  const city = (x0: number, x1: number) => cityBand({ z0: -14000, z1: 18000, x0, x1, groundY: g, base: night ? DISTANT_CITY.night : DISTANT_CITY.day, hazeColor: sky[2], lit: night ? 1 : 0.1, seed: 21 - x1, facing: "+x", ref: 2600 });
  under.push(...city(-2600 - 2600 * 12, -2600 - 2600 * 4));
  under.push(fogBand({ color: sky[2], start: 7000, end: 40000, ground: g }, `of${u}`));
  under.push(...city(-2600 - 2600 * 4, -2600));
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
  // the bookcase on the right wall: an open case, the books standing on its shelves. One item, its parts put in
  // order for the camera (back, far side, each shelf then its books far to near, the near side), so nothing in it
  // can swap layers with anything else in it (as separate solids the books, inside the case's block, flickered).
  {
    const x0 = W - 70;
    const wood = dk("#8A6142");
    const panel = (z0: number, z1: number) => box([x0, 0, z0], [W - 4, 430, z1], wood);
    const board = (y: number) => box([x0, y, 312], [W - 4, y + 10, 748], wood, { top: dk("#9A7150") });
    const books = (row: number) =>
      Array.from({ length: 9 }, (_, b) => {
        const z0 = 322 + b * 47;
        const hgt = 70 + ((b * 37 + row * 11) % 40);
        const th = 30 + ((b * 13 + row * 7) % 12);
        const col = ["#2F5D62", "#B4553F", "#D9B26A", "#4E6E8E", "#7C9A6E"][(b + row * 2) % 5];
        const y0 = 40 + row * 130;
        return { zc: z0 + th / 2, draw: box([x0 + 6, y0, z0], [W - 14, y0 + hgt, z0 + th], dk(col), { top: dk(mix(col, "#F4EBDD", 0.3)) }) };
      });
    items.push(
      item([W - 36, 215, 530], [
        {
          kind: "custom",
          render: (B) => {
            const nearLow = B.cam.z < 530; // the camera is toward the case's z = 300 end
            const parts: Drawable[] = [quad([W - 4, 0, 300], [W - 4, 0, 760], [W - 4, 430, 760], [W - 4, 430, 300], mix(wood, "#000000", 0.25), { normal: [-1, 0, 0] })];
            parts.push(...(nearLow ? panel(748, 760) : panel(300, 312)));
            for (let row = 0; row < 3; row++) {
              parts.push(...board(30 + row * 130));
              const bs = books(row).sort((a, b) => Math.abs(B.cam.z - b.zc) - Math.abs(B.cam.z - a.zc));
              for (const bk of bs) parts.push(...bk.draw);
            }
            parts.push(...board(420));
            parts.push(...(nearLow ? panel(300, 312) : panel(748, 760)));
            return <g>{parts.map((d, i) => drawOne(B, d, `bk${i}`))}</g>;
          },
        },
      ], { bounds: [[x0, 0, 300], [W, 430, 760]] }),
    );
  }
  // a plant in the corner
  items.push(solid([-W + 40, 0, D - 140], [-W + 140, 90, D - 40], dk("#B4553F")));
  items.push(
    item([-W + 90, 200, D - 90], [{ kind: "bill", at: [-W + 90, 90, D - 90], render: (sx, sy, k) => <g>{[-50, -25, 0, 25, 50].map((a, i) => <ellipse key={i} cx={sx + Math.sin((a * Math.PI) / 180) * 50 * k} cy={sy - 70 * k - Math.cos((a * Math.PI) / 180) * 40 * k} rx={16 * k} ry={52 * k} transform={`rotate(${a} ${sx + Math.sin((a * Math.PI) / 180) * 50 * k} ${sy - 70 * k - Math.cos((a * Math.PI) / 180) * 40 * k})`} fill={dk(i % 2 ? "#3F7A45" : "#4F8F52")} />)}<line x1={sx} y1={sy} x2={sx} y2={sy - 60 * k} stroke={dk("#3F6A35")} strokeWidth={5 * k} /></g> }], { bounds: [[-W + 30, 90, D - 150], [-W + 150, 260, D - 30]] }),
  );
  // desk: top and legs (separate solids), laptop on the manager's side
  const TOP = 148;
  // the top and its legs as one table item (legs far to near, then the top): the manager's knees go under it
  const legs = ([[-266, 834], [266, 834], [-266, 966], [266, 966]] as [number, number][]).map(([x, z]) => ({ at: [x, 70, z] as V3, polys: box([x - 8, 0, z - 8], [x + 8, TOP - 8, z + 8], dk("#8A6142")) }));
  const deskTop = box([-280, TOP - 8, 820], [280, TOP, 980], dk("#B98A5E"), { top: dk("#C99A6C") });
  items.push(item([0, TOP - 4, 900], [{
    kind: "custom",
    render: (B) => {
      const d = (p: V3) => Math.hypot(p[0] - B.cam.x, p[1] - B.cam.y, p[2] - B.cam.z);
      const order = [...legs].sort((a, b) => d(b.at) - d(a.at));
      return <g>{[...order.flatMap((l) => l.polys), ...deskTop].map((p, i) => drawOne(B, p, `dk${i}`))}</g>;
    },
  }], { bounds: [[-280, 0, 820], [280, TOP, 980]], table: true }));
  items.push(solid([-250, 40, 820], [250, TOP - 8, 828], dk("#A57A50"))); // modesty panel on your side (the manager's knees go under)
  items.push(laptop(130, TOP, 928, night, dk, num(o, "laptopOff", 0) > 0.5));
  // contract and phone on your side
  const contract = num(o, "contract", 0);
  if (contract > 0) items.push(item([-40, TOP + 1, 870], [quad([-110, TOP + 0.6, 840], [30, TOP + 0.6, 840], [30, TOP + 0.6, 920], [-110, TOP + 0.6, 920], "#FFFFFF", { opacity: contract })], { bounds: [[-110, TOP, 838], [30, TOP + 1, 922]] }));
  if (num(o, "phone", 0) > 0) items.push(solid([120, TOP, 845], [170, TOP + 3, 890], "#1C1C20", { top: night ? "#7FD1C4" : "#2B2E35" }));
  // optional EP04 props (default 0 -> EP03 unchanged): mug with yellow sticky note, 42-page binder, single index card
  if (num(o, "mugNote", 0) > 0) {
    items.push(
      item([-165, TOP + 15, 932], [
        ...box([-182, TOP, 915], [-148, TOP + 30, 949], dk("#E9E4DA"), { top: dk("#3A281E") }),
        // bright yellow sticky note stuck to the side facing Pip (-z)
        quad([-178, TOP + 6, 914.2], [-152, TOP + 6, 914.2], [-152, TOP + 24, 914.2], [-178, TOP + 24, 914.2], "#FFE066", { normal: [0, 0, -1] }),
      ], { bounds: [[-184, TOP, 913], [-146, TOP + 31, 951]] }),
    );
  }
  if (num(o, "binder", 0) > 0) {
    items.push(solid([-100, TOP, 836], [24, TOP + 14, 906], dk("#243B5E"), { top: dk("#2F4E7A") }));
  }
  if (num(o, "card", 0) > 0) {
    items.push(
      item([-30, TOP + 1, 868], [
        quad([-74, TOP + 0.8, 848], [14, TOP + 0.8, 848], [14, TOP + 0.8, 888], [-74, TOP + 0.8, 888], "#FFFDF7"),
        { kind: "line", a: [-62, TOP + 1.2, 874], b: [2, TOP + 1.2, 874], stroke: "#2B3A55", width: 2.5 },
        { kind: "line", a: [-62, TOP + 1.2, 862], b: [-10, TOP + 1.2, 862], stroke: "#2B3A55", width: 2 },
      ], { bounds: [[-76, TOP, 846], [16, TOP + 2, 890]] }),
    );
  }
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

/**
 * The manager's laptop, open toward them: centre x, desk top y, middle z. A thin base with the keyboard and
 * trackpad toward the manager (+z), the lid on the hinge at the far edge (toward you), leaning back 14 degrees,
 * its screen glowing on the manager's side and a logo on the back. One item, drawn base then lid: from your side
 * the lid's back hides the base, from theirs the screen faces back-face cull away the lid's back.
 */
const laptop = (cx: number, y: number, cz: number, night: boolean, dk: (c: string) => string, off = false): Item => {
  const w = 33; // half width (66 = 33 cm)
  const z0 = cz - 23; // hinge
  const z1 = cz + 23; // front edge
  const tk = 3;
  const lean = (14 * Math.PI) / 180;
  const LH = 44;
  const top: V3 = [0, y + tk + LH * Math.cos(lean), z0 - LH * Math.sin(lean)];
  const shell = dk("#9EA4AC");
  const n: V3 = [0, Math.sin(lean), Math.cos(lean)];
  const P = (pts: V3[], col: string, nn: V3): Drawable => ({ kind: "poly", pts, fill: lit(col, nn), normal: nn });
  const L = (x: number, yy: number, z: number): V3 => [cx + x, yy, z];
  const lid = (u: number, v: number, off: number): V3 => [cx + u, y + tk + v * Math.cos(lean) + n[1] * off, z0 - v * Math.sin(lean) + n[2] * off];
  const screen = off ? "#0B0D14" : night ? "#BFE8F0" : "#A9D2E6";
  return item([cx, y + 20, cz], [
    ...box([cx - w, y, z0], [cx + w, y + tk, z1], shell, { top: dk("#B4BAC2") }),
    P([L(-w + 4, y + tk + 0.3, z0 + 4), L(w - 4, y + tk + 0.3, z0 + 4), L(w - 4, y + tk + 0.3, z0 + 26), L(-w + 4, y + tk + 0.3, z0 + 26)], dk("#2B2E35"), [0, 1, 0]),
    P([L(-11, y + tk + 0.3, z0 + 31), L(11, y + tk + 0.3, z0 + 31), L(11, y + tk + 0.3, z1 - 3), L(-11, y + tk + 0.3, z1 - 3)], dk("#8C9299"), [0, 1, 0]),
    // the lid: the back (toward you) and the bezel and screen (toward the manager)
    P([lid(w, 0, -1.5), lid(-w, 0, -1.5), lid(-w, LH, -1.5), lid(w, LH, -1.5)], shell, [0, -n[1], -n[2]]),
    P([lid(4, 18, -1.6), lid(-4, 18, -1.6), lid(-4, 26, -1.6), lid(4, 26, -1.6)], dk("#E8ECEF"), [0, -n[1], -n[2]]),
    P([lid(-w, 0, 0.5), lid(w, 0, 0.5), lid(w, LH, 0.5), lid(-w, LH, 0.5)], dk("#1C1E22"), n),
    P([lid(-w + 3, 3, 0.7), lid(w - 3, 3, 0.7), lid(w - 3, LH - 3, 0.7), lid(-w + 3, LH - 3, 0.7)], screen, n),
    // the lid's edges, so it has a thickness from the side
    { kind: "line", a: lid(-w, 0, -0.5), b: lid(-w, LH, -0.5), stroke: dk("#7F858D"), width: 2 },
    { kind: "line", a: lid(w, 0, -0.5), b: lid(w, LH, -0.5), stroke: dk("#7F858D"), width: 2 },
    { kind: "line", a: lid(-w, LH, -0.5), b: lid(w, LH, -0.5), stroke: dk("#7F858D"), width: 2 },
  ], { bounds: [[cx - w, y, top[2] - 2], [cx + w, top[1], z1]] });
};
