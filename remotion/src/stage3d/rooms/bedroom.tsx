import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import { DISTANT_CITY, NATURAL_SKY } from "../../world/palettes";
import { actorItem } from "../actor3d";
import type { Drawable, Item, V3 } from "../stage";
import { box, drawOne, floorEllipse, fogBand, lit, quad, track } from "../stage";
import { decal } from "./decal";
import { cityBand, item, num, shell, solid, str, type Room } from "./kit";

/**
 * BEDROOM (EP03 "No Sleep"): Pip's flat, second floor. Bed on the right with its head against the back wall,
 * the window on the back wall to the left of it, a desk on the left wall, a nightstand with an alarm clock.
 * Through the window: the street below, the neighbour's lawn and house across it, then the city.
 *
 * Options (setProps / setKeys):
 *   tod        "night" (default) | "day"
 *   curtain    0 closed … 1 open
 *   clock      alarm clock text, e.g. "3:00"
 *   cityLit    share of city windows lit, 0..1 (default 1: nobody sleeps)
 *   neighbour  true: the neighbour mows his lawn across the street, under his porch light
 *   lamp       0..1 the bedside lamp
 *   sleeper    1: someone lies in the bed (Pip, staged head only): the duvet rises over the body and the arms lie
 *              on top of the covers
 *   cat        1: the cat asleep on the duvet (x 170, z 975);  twitch 0..1 its paws;  dream 0..1 a dream bubble
 *
 * Marks (for staging): bed x -60..360, z 840..1300, mattress top y 96. Pip lying, propped on the pillow: x 150,
 * z 1000, yaw 180, tilt 74, bedY 112. Window x -620..-220 (y 170..470) on the back wall z 1300; stand at it: x -420, z 1170.
 */
const W = 700;
const D = 1300;
const H = 560;
const FLOOR2 = -420; // the street is one floor down
const WIN: [number, number, number, number] = [-620, -220, 170, 470];

export const bedroom: Room = (o, t, u) => {
  const night = str(o, "tod", "night") !== "day";
  const dark = night ? 0.5 : 0;
  const dk = (c: string, k = dark) => mix(c, "#0E1424", k);
  const curtain = num(o, "curtain", night ? 0 : 1);
  const lampK = num(o, "lamp", 0);
  const sky: [string, string, string] = night ? ["#0A1130", "#1C2A52", "#7A5B4C"] : NATURAL_SKY.day;

  /* ---------------- outside: street, the neighbour's lawn and house, the city */
  const out: Drawable[] = [];
  const g = FLOOR2;
  // the ground and the street run on to the horizon; fog takes them before they end, and the city rises out of it
  out.push(quad([-90000, g, D], [90000, g, D], [90000, g, D + 90000], [-90000, g, D + 90000], night ? "#2A2C33" : "#6F7277", { normal: [0, 1, 0] }));
  // pavement and kerb, road markings
  out.push(quad([-90000, g + 0.5, D], [90000, g + 0.5, D], [90000, g + 0.5, D + 180], [-90000, g + 0.5, D + 180], night ? "#4A4A4C" : "#A7A49C"));
  // the city: blocks in rows along streets, facing this one, row after row; the rows past the fog's start go
  // under the fog band, the nearer ones over it, so the far end fades out gradually
  const city = (z0: number, z1: number) => cityBand({ z0, z1, x0: -11000, x1: 10000, groundY: g, base: night ? DISTANT_CITY.night : DISTANT_CITY.day, hazeColor: sky[2], lit: night ? num(o, "cityLit", 1) : 0.15, seed: 11 + z0, ref: D + 2600 });
  out.push(...city(D + 2600 + 2600 * 4, D + 2600 + 2600 * 12));
  out.push(fogBand({ color: sky[2], start: 6000, end: 40000, ground: g }, `bf${u}`));
  out.push(...city(D + 2600, D + 2600 + 2600 * 4));
  for (let x = -30000; x < 30000; x += 420) out.push(quad([x, g + 0.6, D + 470], [x + 200, g + 0.6, D + 470], [x + 200, g + 0.6, D + 490], [x, g + 0.6, D + 490], night ? "#B9A66A" : "#E6DDB8"));
  // the neighbour's lawn (mown stripes) and house
  const lawn0 = D + 900;
  const lawn1 = D + 2100;
  for (let i = 0; i < 10; i++) {
    const x0 = -1500 + i * 200;
    const c = i % 2 ? "#2F5A33" : "#386B3B";
    out.push(quad([x0, g + 0.7, lawn0], [x0 + 200, g + 0.7, lawn0], [x0 + 200, g + 0.7, lawn1], [x0, g + 0.7, lawn1], night ? mix(c, "#0E1424", 0.35) : c));
  }
  if (o.neighbour) out.push(floorEllipse(-600, lawn0 + 520, 800, 420, `url(#porch${u})`, 0.95, g + 1));
  const hx0 = -1500;
  const hx1 = 500;
  out.push(quad([hx0, g, lawn1], [hx1, g, lawn1], [hx1, g + 380, lawn1], [hx0, g + 380, lawn1], night ? "#4C3B33" : "#A26F55"));
  out.push({ kind: "poly", pts: [[hx0 - 60, g + 380, lawn1 - 10], [hx1 + 60, g + 380, lawn1 - 10], [(hx0 + hx1) / 2, g + 620, lawn1 - 10]], fill: night ? "#2E2A2C" : "#5E4A42" });
  for (const [x, y] of [[-1300, 110], [-900, 110], [-200, 110], [100, 110]] as [number, number][])
    out.push(quad([x, g + y, lawn1 - 2], [x + 200, g + y, lawn1 - 2], [x + 200, g + y + 160, lawn1 - 2], [x, g + y + 160, lawn1 - 2], night ? "#F2C77A" : "#5E7487"));
  out.push(quad([-560, g, lawn1 - 2], [-420, g, lawn1 - 2], [-420, g + 250, lawn1 - 2], [-560, g + 250, lawn1 - 2], "#3B2A22"));
  // street lamps
  for (const x of [-1800, 600, 3000]) {
    out.push({ kind: "line", a: [x, g, D + 140], b: [x, g + 560, D + 140], stroke: "#3A3C40", width: 14 });
    out.push(quad([x - 50, g + 560, D + 120], [x + 50, g + 560, D + 120], [x + 50, g + 575, D + 160], [x - 50, g + 575, D + 160], night ? "#FFD9A0" : "#9A9A9A"));
    if (night) out.push(floorEllipse(x, D + 260, 320, 220, `url(#porch${u})`, 0.6, g + 1));
  }

  /* ---------------- the neighbour, mowing at 3 a.m. (outside: drawn with the street, before the room) */
  if (o.neighbour) {
    const tt = t % 12;
    const xx = track(tt, [[0, -950], [5, -250, "inOut"], [6, -250], [11, -950, "inOut"], [12, -950]]);
    const yaw = track(tt, [[0, 90], [5, 90], [6, -90, "inOut"], [11, -90], [12, 90, "inOut"]]);
    const z = lawn0 + 420 + (Math.floor(t / 12) % 3) * 120;
    // the mower first: from the window it is beside him, and his hands close over its grip
    out.push(...mower([xx, g, z], yaw, night ? 0.55 : 0, t));
    out.push(...actorItem({ id: "neighbour", look: "grandpa", ground: g, keys: [{ t: 0, x: xx, z, yaw, pose: "reachForward", motion: "walk", expr: "happy" }], seed: 5, grip: { f: 58, y: 150, w: 54 } }, t).draw);
  }

  /* ---------------- the room */
  out.push(...shell({ W, D, H, floor: "#8C6A4E", wall: night ? "#9FA6B4" : "#D9C8AA", ceiling: "#C9C1B0", skirting: "#E8DFCC", backWindows: [WIN], dark }));
  // floor boards
  for (let x = -W + 110; x < W; x += 110) out.push({ kind: "line", a: [x, 0.4, 0], b: [x, 0.4, D], stroke: dk("#6E523C"), width: 2, opacity: 0.5 });
  // rug
  out.push(quad([-420, 0.8, 520], [200, 0.8, 520], [200, 0.8, 900], [-420, 0.8, 900], dk("#B4553F")));
  out.push(quad([-395, 1, 545], [175, 1, 545], [175, 1, 875], [-395, 1, 875], "none", { stroke: dk("#E3B48A"), strokeWidth: 3 }));
  // the window's light on the floor (the city's glow, once the curtains open)
  if (night && curtain > 0) out.push({ kind: "poly", pts: [[WIN[0] + 20, 1.2, D - 10], [WIN[1] - 20, 1.2, D - 10], [WIN[1] + 160, 1.2, D - 520], [WIN[0] - 60, 1.2, D - 520]], fill: "#F2B36B", opacity: 0.16 * curtain });
  // window frame, sill, mullion
  const [wx0, wx1, wy0, wy1] = WIN;
  out.push(...box([wx0 - 24, wy0 - 22, D - 26], [wx1 + 24, wy0, D], dk("#EDE5D4")));
  out.push(quad([(wx0 + wx1) / 2 - 6, wy0, D - 3], [(wx0 + wx1) / 2 + 6, wy0, D - 3], [(wx0 + wx1) / 2 + 6, wy1, D - 3], [(wx0 + wx1) / 2 - 6, wy1, D - 3], dk("#EDE5D4"), { normal: [0, 0, -1] }));
  out.push(quad([wx0, wy0 + 150, D - 3], [wx1, wy0 + 150, D - 3], [wx1, wy0 + 160, D - 3], [wx0, wy0 + 160, D - 3], dk("#EDE5D4"), { normal: [0, 0, -1] }));
  // a poster on the right wall, a mirror-like frame on the back wall right of the bed
  out.push(quad([W - 2, 230, 360], [W - 2, 230, 640], [W - 2, 470, 640], [W - 2, 470, 360], dk("#2F5D62"), { normal: [-1, 0, 0] }));
  out.push(quad([W - 3, 260, 390], [W - 3, 260, 610], [W - 3, 440, 610], [W - 3, 440, 390], dk("#E0A458"), { normal: [-1, 0, 0] }));

  /* ---------------- furniture */
  const items: Item[] = [];
  const C = (c: string) => dk(c);
  // bed: frame, mattress, pillow, duvet (the duvet sits over a lying sleeper: bias keeps it in front)
  items.push(solid([-60, 0, 840], [360, 52, 1300], C("#6B4A33")));
  items.push(solid([-50, 52, 850], [350, 96, 1296], C("#EFE8DA")));
  items.push(solid([-40, 0, 1290], [350, 300, 1300], C("#5A3D2A"))); // headboard
  items.push(solid([0, 96, 1175], [300, 122, 1275], C("#F6F1E6"), { top: C("#FFFFFF") }));
  items.push(solid([-56, 96, 846], [356, 112, 1085], C("#3E7C74"), { top: C("#4A8E84") }, { bias: 120 }));
  items.push(solid([-60, 20, 846], [-52, 104, 1085], C("#336A63"))); // duvet hanging over the side
  items.push(solid([-50, 96, 1085], [350, 118, 1135], C("#F1EADC"), { top: C("#FBF6EC") })); // the sheet turned down over the duvet
  // someone in the bed (option sleeper: 1 when Pip lies in it): the duvet rises over the body, the turned-down sheet
  // over the chest, and the arms lie on top of the covers (the actor itself is drawn head only)
  if (num(o, "sleeper", 0) > 0) {
    const hump = (z0: number, z1: number, top: number, col: string): Drawable[] => {
      const b0 = 70, b1 = 230, t0 = 100, t1 = 200, y0 = 112;
      const P = (pts: V3[], n: V3): Drawable => ({ kind: "poly", pts, fill: lit(col, n), normal: n });
      return [
        P([[t0, top, z0], [t1, top, z0], [t1, top, z1], [t0, top, z1]], [0, 1, 0]),
        P([[b0, y0, z0], [t0, top, z0], [t0, top, z1], [b0, y0, z1]], [-0.6, 0.8, 0]),
        P([[t1, top, z0], [b1, y0, z0], [b1, y0, z1], [t1, top, z1]], [0.6, 0.8, 0]),
        P([[b0, y0, z0], [b1, y0, z0], [t1, top, z0], [t0, top, z0]], [0, 0.5, -0.86]),
      ];
    };
    items.push(item([150, 125, 920], hump(860, 990, 128, C("#3E7C74")), { bias: 130 }));
    items.push(item([150, 135, 1040], hump(990, 1085, 138, C("#3E7C74")), { bias: 130 }));
    items.push(item([150, 140, 1110], hump(1085, 1118, 140, C("#F1EADC")), { bias: 130 }));
    // the arms out over the covers, hands resting on the belly
    const cream = "#F4EBDD";
    const edge = "#CFC3AE";
    const arm = (sx: number, ex: number, hx: number): Drawable[] => {
      const pts: V3[] = [[sx, 143, 1100], [ex, 141, 1052], [hx, 141, 1022]];
      return [
        { kind: "line", a: pts[0], b: pts[1], stroke: edge, width: 16 },
        { kind: "line", a: pts[1], b: pts[2], stroke: edge, width: 16 },
        { kind: "line", a: pts[0], b: pts[1], stroke: cream, width: 11 },
        { kind: "line", a: pts[1], b: pts[2], stroke: cream, width: 11 },
      ];
    };
    items.push(item([150, 155, 1050], [...arm(98, 84, 134), ...arm(202, 216, 166)], { bounds: [[70, 138, 1015], [230, 148, 1105]], bias: 150 }));
  }
  // the cat, curled asleep on the duvet (the rule only changed humans). twitch: its paws; dream: a dream bubble
  if (num(o, "cat", 0) > 0) {
    const twitch = num(o, "twitch", 0);
    const dream = num(o, "dream", 0);
    items.push(
      item([170, 140, 975], [
        {
          kind: "bill",
          at: [170, 112, 975],
          render: (sx, sy, k) => {
            const br = 1 + Math.sin(t * 1.6) * 0.03; // slow sleeping breaths
            const tw = twitch * Math.sin(t * 26) * 3 * (Math.sin(t * 3.1) > 0 ? 1 : 0.2);
            const fur = C("#D9893F");
            const stripe = C("#B8692C");
            return (
              <g transform={`translate(${sx} ${sy}) scale(${k})`}>
                <ellipse cx={4} cy={-2} rx={62} ry={10} fill="#000000" opacity={0.18} />
                {/* tail around the front */}
                <path d="M 52 -14 C 70 6, 20 14, -20 8 C -40 6, -52 0, -54 -6" fill="none" stroke={fur} strokeWidth={13} strokeLinecap="round" />
                <g transform={`translate(0 -30) scale(1 ${br}) translate(0 30)`}>
                  <ellipse cx={6} cy={-30} rx={56} ry={30} fill={fur} />
                  {[-14, 8, 30].map((x) => (
                    <path key={x} d={`M ${x} -58 q 6 12 0 26`} fill="none" stroke={stripe} strokeWidth={6} strokeLinecap="round" />
                  ))}
                </g>
                {/* front paws (twitching) */}
                <ellipse cx={-30 + tw} cy={-6} rx={12} ry={7} fill={C("#F2C28C")} />
                <ellipse cx={-12 - tw * 0.6} cy={-4} rx={12} ry={7} fill={C("#F2C28C")} />
                {/* head tucked in, eyes shut */}
                <circle cx={-40} cy={-26} r={22} fill={fur} />
                <path d="M -58 -40 L -54 -60 L -44 -44 Z" fill={fur} />
                <path d="M -36 -44 L -28 -62 L -22 -42 Z" fill={fur} />
                <path d="M -52 -27 q 5 4 10 0" fill="none" stroke="#3A2A1E" strokeWidth={2.5} strokeLinecap="round" />
                <path d="M -38 -27 q 5 4 10 0" fill="none" stroke="#3A2A1E" strokeWidth={2.5} strokeLinecap="round" />
                <ellipse cx={-44} cy={-18} rx={3} ry={2} fill="#C9706A" />
                {/* the dream */}
                {dream > 0.02 ? (
                  <g opacity={dream}>
                    <circle cx={-30} cy={-80} r={5} fill="#FFFFFF" />
                    <circle cx={-18} cy={-100} r={8} fill="#FFFFFF" />
                    <ellipse cx={14} cy={-142} rx={54} ry={34} fill="#FFFFFF" />
                    <g transform={`translate(${14 + Math.sin(t * 2) * 6} -142)`}>
                      <ellipse cx={0} cy={0} rx={20} ry={10} fill="#6E8FA6" />
                      <path d="M 18 0 L 32 -10 L 32 10 Z" fill="#6E8FA6" />
                      <circle cx={-10} cy={-2} r={2.2} fill="#1C1C20" />
                    </g>
                  </g>
                ) : null}
              </g>
            );
          },
        },
      ], { bounds: [[100, 112.6, 930], [240, 170, 1030]] }),
    );
  }
  // nightstand, alarm clock, lamp
  items.push(solid([400, 0, 1150], [530, 118, 1280], C("#7E5A3E")));
  const clock = str(o, "clock", "3:00");
  items.push(
    item([465, 140, 1200], [
      ...box([425, 122, 1188], [505, 164, 1215], "#24262C", { top: "#34373F" }),
      ...box([430, 118, 1192], [442, 122, 1210], "#17181C"),
      ...box([488, 118, 1192], [500, 122, 1210], "#17181C"),
      decal(`clock${u}`, [429, 126, 1187.5], [1, 0, 0], 72, 34, [0, 0, -1], (
        <g>
          <rect x={0} y={0} width={72} height={34} rx={4} fill="#0D0D10" />
          <text x={36} y={18} textAnchor="middle" dominantBaseline="middle" fontFamily={fonts.display} fontWeight={700} fontSize={25} fill="#FF5A4A" opacity={0.35} stroke="#FF5A4A" strokeWidth={3}>
            {clock}
          </text>
          <text x={36} y={18} textAnchor="middle" dominantBaseline="middle" fontFamily={fonts.display} fontWeight={700} fontSize={25} fill="#FF6A5A">
            {clock}
          </text>
        </g>
      )),
    ], { bounds: [[425, 118, 1187], [505, 164, 1215]] }),
  );
  items.push(solid([470, 118, 1235], [500, 190, 1265], C("#C9B79A")));
  items.push(item([485, 215, 1250], [{ kind: "poly", pts: [[450, 190, 1250], [520, 190, 1250], [505, 240, 1250], [465, 240, 1250]], fill: lampK > 0.5 ? "#FFE2A8" : C("#E9DCC4") }], { bounds: [[450, 190, 1240], [520, 240, 1260]] }));
  // desk on the left wall, chair, laptop
  items.push(solid([-W, 150, 420], [-W + 170, 166, 800], C("#B98A5E")));
  for (const z of [430, 790]) items.push(solid([-W + 150, 0, z - 10], [-W + 165, 150, z], C("#8A6142")));
  items.push(solid([-W + 40, 166, 520], [-W + 120, 172, 640], C("#3A3D44")));
  items.push(solid([-W + 180, 0, 560], [-W + 250, 96, 640], C("#4E6E8E")));
  items.push(solid([-W + 245, 96, 560], [-W + 255, 200, 640], C("#4E6E8E")));

  /* ---------------- curtains (in front of the window, sliding open) */
  const over: Drawable[] = [];
  const pw = 40 + 200 * (1 - curtain); // each panel's width
  const cz = D - 30;
  const curtainCol = dk("#2F5D62", dark * 0.8);
  const panel = (x0: number, x1: number): Drawable[] => {
    const folds: Drawable[] = [quad([x0, wy0 - 60, cz], [x1, wy0 - 60, cz], [x1, wy1 + 50, cz], [x0, wy1 + 50, cz], curtainCol, { normal: [0, 0, -1] })];
    for (let x = x0 + 30; x < x1 - 10; x += 38) folds.push({ kind: "line", a: [x, wy0 - 55, cz - 1], b: [x, wy1 + 45, cz - 1], stroke: mix(curtainCol, "#000", 0.3), width: 5, opacity: 0.6 });
    return folds;
  };
  const curtains: Item[] = [
    item([wx0 - 40 + pw / 2, 320, cz], panel(wx0 - 40, wx0 - 40 + pw), { bounds: [[wx0 - 40, wy0 - 60, cz - 4], [wx0 - 40 + pw, wy1 + 50, cz + 2]] }),
    item([wx1 + 40 - pw / 2, 320, cz], panel(wx1 + 40 - pw, wx1 + 40), { bounds: [[wx1 + 40 - pw, wy0 - 60, cz - 4], [wx1 + 40, wy1 + 50, cz + 2]] }),
    solid([wx0 - 70, wy1 + 50, cz - 6], [wx1 + 70, wy1 + 58, cz + 6], dk("#3B2A22")),
  ];
  items.push(...curtains);

  const lampAt: V3 = night ? [(wx0 + wx1) / 2, 320, D + 400] : [-200, 500, D + 600];
  return {
    sky,
    under: out,
    items,
    over,
    lamp: { at: lampK > 0.5 ? [485, 215, 1250] : lampAt, color: night ? "#F2B36B" : "#FFF1D2", strength: night ? 0.55 : 0.4 },
    defs: (
      <radialGradient id={`porch${u}`}>
        <stop offset="0%" stopColor="#FFE2A8" stopOpacity={0.55} />
        <stop offset="100%" stopColor="#FFE2A8" stopOpacity={0} />
      </radialGradient>
    ),
  };
};


/** A push mower in front of someone at `p` (their hip's x/z on the ground) facing `yaw`: a deck on four wheels,
 *  the engine and its fuel cap on top, the grass bag behind, and a handle rising to a grip bar where the hands go
 *  (actor grip { f: 58, y: 150, w: 54 }). `dark` dims it for night. */
const mower = (p: V3, yaw: number, dark: number, t: number): Drawable[] => {
  const ry = (yaw * Math.PI) / 180;
  const f: V3 = [Math.sin(ry), 0, Math.cos(ry)];
  const r: V3 = [Math.cos(ry), 0, -Math.sin(ry)];
  // local (forward, up, right) to world
  const L = (a: number, y: number, b: number): V3 => [p[0] + f[0] * a + r[0] * b, p[1] + y, p[2] + f[2] * a + r[2] * b];
  const C = (c: string) => mix(c, "#0E1424", dark);
  const face = (pts: V3[], n: V3, col: string): Drawable => ({ kind: "poly", pts, fill: lit(C(col), n), normal: n });
  const wn = (a: number, y: number, b: number): V3 => [f[0] * a + r[0] * b, y, f[2] * a + r[2] * b];
  /** a box in the mower's frame: a0..a1 forward, y0..y1 up, b0..b1 across */
  const ob = (a0: number, a1: number, y0: number, y1: number, b0: number, b1: number, col: string, topCol = col): Drawable[] => [
    face([L(a0, y1, b0), L(a1, y1, b0), L(a1, y1, b1), L(a0, y1, b1)], [0, 1, 0], topCol),
    face([L(a1, y0, b0), L(a1, y0, b1), L(a1, y1, b1), L(a1, y1, b0)], wn(1, 0, 0), col),
    face([L(a0, y0, b1), L(a0, y0, b0), L(a0, y1, b0), L(a0, y1, b1)], wn(-1, 0, 0), col),
    face([L(a0, y0, b1), L(a1, y0, b1), L(a1, y1, b1), L(a0, y1, b1)], wn(0, 0, 1), col),
    face([L(a1, y0, b0), L(a0, y0, b0), L(a0, y1, b0), L(a1, y1, b0)], wn(0, 0, -1), col),
  ];
  let out: Drawable[] = [];
  // wheels: discs in the mower's side planes, the hub turning as it rolls
  const wheel = (a: number, b: number, rad: number) => {
    const n = 14;
    const ring: V3[] = [];
    for (let i = 0; i < n; i++) {
      const th = (i / n) * Math.PI * 2;
      ring.push(L(a + Math.cos(th) * rad, rad + Math.sin(th) * rad, b));
    }
    const side = b > 0 ? 1 : -1;
    out.push({ kind: "poly", pts: ring, fill: C("#1E1F22"), normal: wn(0, 0, side) });
    out.push({ kind: "poly", pts: ring.map((q) => [q[0] - r[0] * side * 8, q[1], q[2] - r[2] * side * 8] as V3), fill: C("#1E1F22"), normal: wn(0, 0, -side) });
    const spin = t * 9;
    out.push({ kind: "line", a: L(a + Math.cos(spin) * rad * 0.5, rad + Math.sin(spin) * rad * 0.5, b + side), b: L(a - Math.cos(spin) * rad * 0.5, rad - Math.sin(spin) * rad * 0.5, b + side), stroke: C("#8E949C"), width: 3 });
    out.push({ kind: "line", a: L(a, rad, b + side), b: L(a, rad, b + side), stroke: C("#C9CDD2"), width: 9 });
  };
  // far-side wheels first, then the body, then the near side: which side is near depends on the camera, so the
  // parts are put in order at draw time
  const parts = (near: number): Drawable[] => {
  out = [];
  wheel(196, -56 * near, 15);
  wheel(130, -56 * near, 17);
  // the deck: a low shell with a sloped skirt, the engine on top
  out.push(...ob(116, 214, 12, 34, -52, 52, "#C0392B", "#D2473A"));
  out.push(face([L(214, 34, -52), L(226, 22, -46), L(226, 22, 46), L(214, 34, 52)], wn(0.7, 0.7, 0), "#C0392B"));
  out.push(...ob(150, 196, 34, 64, -22, 22, "#2E3035", "#3A3D44"));
  out.push(...ob(158, 188, 64, 70, -14, 14, "#43464D"));
  out.push(...ob(164, 176, 70, 78, -5, 5, "#E1B12C"));
  // the grass bag behind the deck
  out.push(...ob(84, 118, 16, 58, -38, 38, "#3C4A3A", "#4A5A47"));
  wheel(196, 56 * near, 15);
  wheel(130, 56 * near, 17);
  // the handle: two tubes from the deck's back corners up to the grip bar
  const tube = "#2B2B2B";
  for (const b of [-30, 30]) out.push({ kind: "line", a: L(118, 36, b * 1.3), b: L(58, 150, b), stroke: C(tube), width: 6 });
  out.push({ kind: "line", a: L(84, 104, -32), b: L(84, 104, 32), stroke: C(tube), width: 4 });
  out.push({ kind: "line", a: L(58, 150, -36), b: L(58, 150, 36), stroke: C("#151515"), width: 9 });
  // the bail lever under the grip
  out.push({ kind: "line", a: L(62, 140, -26), b: L(62, 140, 26), stroke: C("#C9CDD2"), width: 3 });
  return out;
  };
  return [
    {
      kind: "custom",
      render: (B) => {
        const near = r[0] * (B.cam.x - p[0]) + r[2] * (B.cam.z - p[2]) >= 0 ? 1 : -1;
        return <g>{parts(near).map((d, i) => drawOne(B, d, `mw${i}`))}</g>;
      },
    },
  ];
};
