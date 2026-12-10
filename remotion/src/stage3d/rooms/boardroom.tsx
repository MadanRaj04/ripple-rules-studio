import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import { DISTANT_CITY } from "../../world/palettes";
import type { Drawable, Item } from "../stage";
import { box, fogBand, quad } from "../stage";
import { chair, ceilingLight, glowAt, laptop, mug, plant, rainOnGlass, table } from "./furniture";
import { cityBand, item, num, str, type Room } from "./kit";

/**
 * BOARDROOM (EP04 "Remember Everything"): a glass-walled boardroom on the 25th floor. The whole back wall is
 * glass onto the skyline; the left wall is a glass partition onto the corridor (where Vance catches you); the
 * presentation screen hangs on the right wall.
 *
 * Options (setProps / setKeys):
 *   tod        "morning" (default) | "noon" | "overcast" (grey, rain on the glass) | "dusk"
 *   screen     "slide" (default) | "off" | "dead" (black, low battery) | "card" (one line on white)
 *   laptopOff  0..1 the presenter's laptop dies;  binder 0..1;  card 0..1 the index card;  mugNote 0..1
 *   blinds     0..1 the back-wall blinds come down (an evening, a closed meeting)
 *
 * Marks (y up, 200 = 1 m): table x -420..420, z 720..960, top 148. Presenter (you) standing at x 640, z 840,
 * yaw -90 (facing the table). Vance seated at the head: x -540, z 840, yaw 90, seatY 86. Board seats on the far
 * side (facing the camera, yaw 180): x -220 / 160, z 1080. Near-side chairs (empty, backs to camera) x -240 / 200, z 610.
 * Corridor beyond the glass: x -1360..-900 (walk along z), its floor y 0. Screen: right wall x 900, z 640..1040.
 */
const W = 900;
const D = 1400;
const H = 620;
const CW = 460; // corridor width

export const boardroom: Room = (o, t, u) => {
  const tod = str(o, "tod", "morning");
  const grey = tod === "overcast";
  const dusk = tod === "dusk";
  const sky: [string, string, string] =
    tod === "morning" ? ["#4F7FC4", "#E9B48C", "#FFD9A6"] : grey ? ["#5E6B7C", "#8D99A6", "#B9C1C8"] : dusk ? ["#26346E", "#C8685A", "#F3A35E"] : ["#2D6FC9", "#6FAEEA", "#BFE0F8"];
  const blinds = Math.max(0, Math.min(1, num(o, "blinds", 0)));
  const dim = grey ? 0.12 : dusk ? 0.18 : 0;
  const dk = (c: string) => mix(c, "#1A2233", dim);

  const under: Drawable[] = [];
  // the city 25 floors down, beyond the back glass
  const g = -5000;
  under.push(quad([-60000, g, D], [60000, g, D], [60000, g, 90000], [-60000, g, 90000], grey ? "#6E747A" : "#7C8088", { normal: [0, 1, 0] }));
  const base = dusk ? DISTANT_CITY.dusk : DISTANT_CITY.day;
  under.push(...cityBand({ x0: -9000, x1: 9000, z0: D + 2600 * 6, z1: D + 2600 * 16, groundY: g, base, hazeColor: sky[2], lit: dusk ? 0.6 : 0.08, seed: 41, ref: D + 2600 }));
  under.push(fogBand({ color: sky[2], start: 9000, end: 42000, ground: g }, `bfog${u}`));
  under.push(...cityBand({ x0: -9000, x1: 9000, z0: D + 2600, z1: D + 2600 * 6, groundY: g, base, hazeColor: sky[2], lit: dusk ? 0.6 : 0.08, seed: 42, ref: D + 2600 }));

  // floor, ceiling, right wall (wood panel behind the screen)
  under.push(quad([-W - CW, 0, 0], [W, 0, 0], [W, 0, D], [-W - CW, 0, D], dk("#3E4650"), { normal: [0, 1, 0] }));
  under.push(quad([-W - CW, H, 0], [W, H, 0], [W, H, D], [-W - CW, H, D], dk("#E7E3DA"), { normal: [0, -1, 0] }));
  under.push(quad([W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0], dk("#D6D0C4"), { normal: [-1, 0, 0] }));
  // the fourth wall (seen only looking back at it from inside)
  under.push(quad([-W - CW, 0, 0], [W, 0, 0], [W, H, 0], [-W - CW, H, 0], dk("#D6D0C4"), { normal: [0, 0, 1] }));
  under.push(quad([W - 2, 0, 560], [W - 2, 0, 1120], [W - 2, H, 1120], [W - 2, H, 560], dk("#5A4636"), { normal: [-1, 0, 0] }));
  for (let z = 580; z < 1120; z += 40) under.push({ kind: "line", a: [W - 3, 0, z], b: [W - 3, H, z], stroke: dk("#4A392C"), width: 1.5, opacity: 0.6 });
  // carpet seams and the table's rug
  under.push(quad([-560, 0.5, 560], [560, 0.5, 560], [560, 0.5, 1120], [-560, 0.5, 1120], dk("#2F3640"), { normal: [0, 1, 0] }));
  // the back glass: frame, mullions, sill
  under.push(quad([-W - CW, 0, D], [W, 0, D], [W, 30, D], [-W - CW, 30, D], dk("#2B2F36"), { normal: [0, 0, -1] }));
  under.push(quad([-W - CW, 0, D - 1], [W, 0, D - 1], [W, H, D - 1], [-W - CW, H, D - 1], "#BFD8E6", { normal: [0, 0, -1], opacity: 0.12 }));
  for (let x = -W - CW; x <= W; x += 300) under.push({ kind: "line", a: [x, 0, D - 2], b: [x, H, D - 2], stroke: dk("#2B2F36"), width: 5 });
  under.push({ kind: "line", a: [-W - CW, H - 18, D - 2], b: [W, H - 18, D - 2], stroke: dk("#2B2F36"), width: 6 });
  if (blinds > 0) {
    const yb = H - 18 - (H - 48) * blinds;
    under.push(quad([-W - CW, yb, D - 3], [W, yb, D - 3], [W, H - 18, D - 3], [-W - CW, H - 18, D - 3], dk("#C9C2B4"), { normal: [0, 0, -1], opacity: 0.94 }));
  }
  if (grey) under.push(...rainOnGlass([-W - CW, 30, D - 3], [W * 2 + CW, 0, 0], H - 50, [0, 0, -1], t, 11, 90));
  // morning sun through the glass, across the carpet toward the camera
  if (tod === "morning" || tod === "dusk") {
    for (let x = -W; x < W; x += 300)
      under.push({ kind: "poly", pts: [[x + 20, 1, D], [x + 270, 1, D], [x + 330, 1, D - 700], [x + 80, 1, D - 700]], fill: tod === "dusk" ? "#FFB46B" : "#FFE6B8", opacity: 0.16 * (1 - blinds) });
  }
  // ceiling light strips
  for (const z of [520, 840, 1160]) under.push(ceilingLight(-380, 380, z - 18, z + 18, H, "#FFFBF0"));
  // the corridor beyond the partition: far wall with two doors and a print, ceiling strip
  const cx = -W - CW;
  under.push(quad([cx, 0, 0], [cx, 0, D], [cx, H, D], [cx, H, 0], dk("#CFC8BA"), { normal: [1, 0, 0] }));
  for (const z0 of [180, 960]) {
    under.push(quad([cx + 1, 0, z0], [cx + 1, 0, z0 + 200], [cx + 1, 430, z0 + 200], [cx + 1, 430, z0], dk("#6B4E36"), { normal: [1, 0, 0] }));
    under.push({ kind: "line", a: [cx + 2, 200, z0 + 170], b: [cx + 2, 230, z0 + 170], stroke: "#C9B26B", width: 5 });
  }
  under.push(quad([cx + 1, 220, 520], [cx + 1, 220, 820], [cx + 1, 430, 820], [cx + 1, 430, 520], dk("#E9DCC4"), { normal: [1, 0, 0] }));
  under.push(quad([cx + 2, 240, 540], [cx + 2, 240, 800], [cx + 2, 410, 800], [cx + 2, 410, 540], dk("#4E6E8E"), { normal: [1, 0, 0] }));
  under.push(quad([cx + 3, 290, 600], [cx + 3, 290, 740], [cx + 3, 360, 740], [cx + 3, 360, 600], dk("#D9B26A"), { normal: [1, 0, 0] }));
  under.push(ceilingLight(cx + 160, -W - 160, 60, D - 60, H, "#FFF6E2"));
  under.push(quad([cx + 60, 0.6, 0], [-W - 60, 0.6, 0], [-W - 60, 0.6, D], [cx + 60, 0.6, D], dk("#5B4A3E"), { normal: [0, 1, 0] }));

  const items: Item[] = [];
  // the glass partition: an item so the sort puts people on the right side of it
  {
    // the glass, with the door into the room at z 200..380 (an opening)
    const draw: Drawable[] = [quad([-W, 0, 0], [-W, 0, 200], [-W, H, 200], [-W, H, 0], "#CFE4EE", { opacity: 0.13 }), quad([-W, 0, 380], [-W, 0, D], [-W, H, D], [-W, H, 380], "#CFE4EE", { opacity: 0.13 }), quad([-W, 460, 200], [-W, 460, 380], [-W, H, 380], [-W, H, 200], "#CFE4EE", { opacity: 0.13 })];
    draw.push({ kind: "line", a: [-W, 460, 200], b: [-W, 460, 380], stroke: dk("#2B2F36"), width: 5 });
    for (const z of [0, 200, 380, 700, 1050, D]) draw.push({ kind: "line", a: [-W, 0, z], b: [-W, H, z], stroke: dk("#2B2F36"), width: z === 200 || z === 380 ? 6 : 4 });
    draw.push(quad([-W, 160, 380], [-W, 160, D], [-W, 186, D], [-W, 186, 380], "#E9F2F5", { opacity: 0.55 }));
    draw.push({ kind: "line", a: [-W, H - 2, 0], b: [-W, H - 2, D], stroke: dk("#2B2F36"), width: 6 });
    items.push(item([-W, H / 2, D / 2], draw, { bounds: [[-W - 2, 0, 0], [-W + 2, H, D]] }));
  }
  // the screen on the right wall
  {
    const mode = str(o, "screen", "slide");
    const x = W - 6;
    const draw: Drawable[] = [...box([W - 14, 190, 630], [W - 2, 510, 1050], "#15171C")];
    const face = (z0: number, z1: number, y0: number, y1: number, c: string, extra = 0) =>
      quad([x - extra, y0, z1], [x - extra, y0, z0], [x - extra, y1, z0], [x - extra, y1, z1], c, { normal: [-1, 0, 0] });
    draw.push(face(640, 1040, 200, 500, mode === "slide" ? "#F4F1EA" : mode === "card" ? "#FFFDF7" : "#0B0D14", 9));
    if (mode === "slide") {
      // a bar chart slide: title bar, five bars rising, a mint trend line
      draw.push(face(670, 1010, 455, 480, "#243B5E", 10));
      [0.42, 0.55, 0.5, 0.7, 0.86].forEach((h, i) => draw.push(face(990 - i * 62 - 40, 990 - i * 62, 230, 230 + 190 * h, i === 4 ? "#3DDBB0" : "#4E6E8E", 10)));
    } else if (mode === "card") {
      draw.push(face(700, 980, 352, 360, "#2B3A55", 10));
    } else if (mode === "dead") {
      draw.push(face(815, 865, 340, 362, "#C0392B", 10));
    }
    items.push(item([W - 8, 350, 840], draw, { bounds: [[W - 16, 190, 630], [W, 510, 1050]] }));
  }
  // the table, chairs and what's on the table
  const TOP = 148;
  items.push(table(-420, 420, 720, 960, TOP, dk("#2E2A28"), "#3A3A3E", dk("#4A403A"), 40));
  items.push(...chair(-540, 840, "+x", dk("#20242B"), 300));
  items.push(...chair(-220, 1080, "-z", dk("#3F4A57"), 270));
  items.push(...chair(160, 1080, "-z", dk("#3F4A57"), 270));
  items.push(...chair(-240, 610, "+z", dk("#3F4A57"), 250));
  items.push(...chair(200, 610, "+z", dk("#3F4A57"), 250));
  items.push(laptop(370, TOP, 840, "+x", num(o, "laptopOff", 0) > 0.5));
  if (num(o, "mugNote", 0) > 0) items.push(...mug(-370, TOP, 800, dk("#E9E4DA"), "+x"));
  if (num(o, "binder", 0) > 0) items.push(item([250, TOP + 8, 905], box([180, TOP, 870], [320, TOP + 16, 940], dk("#243B5E"), { top: dk("#2F4E7A") })));
  if (num(o, "card", 0) > 0) {
    const c = Math.min(1, num(o, "card", 0));
    items.push(item([300, TOP + 1, 790], [
      quad([260, TOP + 0.8, 770], [340, TOP + 0.8, 770], [340, TOP + 0.8, 810], [260, TOP + 0.8, 810], "#FFFDF7", { opacity: c }),
      { kind: "line", a: [270, TOP + 1.2, 795], b: [330, TOP + 1.2, 795], stroke: "#2B3A55", width: 2.5, opacity: c },
    ], { bounds: [[258, TOP, 768], [342, TOP + 2, 812]] }));
  }
  // water glasses for the board
  for (const [gx, gz] of [[-220, 930], [160, 930]] as [number, number][])
    items.push(item([gx, TOP + 18, gz], box([gx - 9, TOP, gz - 9], [gx + 9, TOP + 36, gz + 9], "#CFE4EE", { top: "#E8F4F8" })));
  items.push(...plant(W - 90, D - 110, dk("#3A3A3E"), 300));
  items.push(...plant(W - 90, 160, dk("#3A3A3E"), 260));
  // the firm's name etched on the partition's frosted band, read from the corridor and the room
  items.push(item([-W, 173, 1180], [{
    kind: "bill",
    at: [-W, 173, 1180],
    render: (sx, sy, k) => (
      <text x={sx} y={sy} textAnchor="middle" dominantBaseline="middle" fontFamily={fonts.display} fontWeight={700} fontSize={Math.max(8, 18 * k)} letterSpacing={3 * k} fill="#7C8A96" opacity={0.8}>
        KESTREL
      </text>
    ),
  }], { bounds: [[-W - 2, 160, 1100], [-W + 2, 186, 1260]] }));

  return {
    sky,
    under,
    items,
    lamp: { at: tod === "morning" ? [-600, 700, D + 1200] : grey ? [0, 900, D + 400] : [400, 800, D + 1600], color: tod === "morning" ? "#FFE2B0" : grey ? "#DDE6EE" : dusk ? "#FFB46B" : "#FFF4DE", strength: grey ? 0.45 : 0.75 },
    glow: (B) => {
      const mode = str(o, "screen", "slide");
      return mode === "slide" || mode === "card" ? glowAt(B, [W - 20, 350, 840], 380, "#DDEBF5", 0.22, `bscr${u}`) : null;
    },
  };
};
