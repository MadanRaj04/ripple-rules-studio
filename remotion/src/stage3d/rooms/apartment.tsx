import { mix } from "../../brand/color";
import type { Drawable, Item } from "../stage";
import { box, quad } from "../stage";
import { glowAt, plant, rainOnGlass, table } from "./furniture";
import { fonts } from "../../brand/fonts";
import { flat6, flat6Recess } from "./flat6";
import { cityBand, item, num, rnd, str, type Room } from "./kit";
import { keysSvg, plane } from "./props";
import { PhaseRipple } from "../phase";

/**
 * APARTMENT (EP04): your one-room flat on the 7th floor. A big window in the back wall (the city), the sofa in
 * front of it facing the room, the coffee table with the binder, the galley kitchen along the left wall (the
 * radio), a floor lamp, the front door in the right wall. The flashback dresses it for moving day (boxes).
 *
 * EP06 adds a kitchen table, the pencilled door frame and Theo's corner with `ep6` 1: see flat6.tsx for its marks.
 *
 * Options: tod "night" (default) | "morning" | "rainyday" (the flashback: grey daylight);  curtain 0..1 open
 *   (default 1);  lamp 0..1 the floor lamp;  rain 0..1 on the glass;  binder 0..1 (open, pages spread);
 *   boxes 0..1 moving boxes;  radio 0..1 the radio's dial lit;  hour the wall clock (default 23);  door 0..1 open.
 *
 * Marks (200 = 1 m): sofa seat x 120..520, z 890..1020, seat top 90: sit at x 320, z 950, yaw 180, seatY 92.
 * Coffee table x 160..480, z 640..760, top 90. Standing at the window: x -120, z 1080, yaw 0 (looking out) or
 * yaw 180 (back to it). Kitchen counter x -760..-620, z 250..1000, top 180; the radio at x -690, z 820. Front
 * door: right wall, z 160..360 (stand in it at x 700, z 260).
 */
const W = 760;
const D = 1200;
const H = 540;

export const apartment: Room = (o, t, u) => {
  // numeric switches, so a set key can flip them on a word: past (the moving-day flashback), morning
  const tod = num(o, "past", 0) > 0.5 ? "rainyday" : num(o, "morning", 0) > 0.5 ? "morning" : str(o, "tod", "night");
  const night = tod === "night";
  const flash = tod === "rainyday";
  const lamp = Math.max(0, Math.min(1, num(o, "lamp", night ? 0.6 : 0)));
  const curtain = Math.max(0, Math.min(1, num(o, "curtain", 1)));
  const sky: [string, string, string] = night ? ["#050A1A", "#0E1A36", "#1F2E52"] : flash ? ["#6A7480", "#8E98A2", "#B4BCC2"] : ["#5B8ED6", "#F2C49A", "#FFE2B4"];
  // the room's darkness: at night the lamp lifts it
  const dark = night ? 0.62 - lamp * 0.32 - (num(o, "ep6", 0) ? 0.12 * num(o, "pend", 0) : 0) : flash ? 0.12 : 0;
  const dk = (c: string) => mix(c, "#0C1222", dark);
  // EP05: `stranger` 1 dresses the same plan as a stranger's flat (other colours, his things)
  const S = num(o, "stranger", 0) > 0.5;
  const sc = (mine: string, his: string) => dk(S ? his : mine);

  const under: Drawable[] = [];
  const g = -1400;
  under.push(quad([-40000, g, D], [40000, g, D], [40000, g, 60000], [-40000, g, 60000], night ? "#141A26" : "#7C8088", { normal: [0, 1, 0] }));
  under.push(...cityBand({ x0: -7000, x1: 7000, z0: D + 1800, z1: D + 1800 + 2600 * 8, groundY: g, base: night ? "#1E2A40" : flash ? "#7E8790" : "#9AA9BE", hazeColor: sky[2], lit: night ? 0.5 : 0.04, seed: 77, hazeStart: 2000, hazeEnd: 20000 }));

  const WX0 = -320;
  const WX1 = 320;
  const WY0 = 150;
  const WY1 = 470;
  // shell
  under.push(quad([-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D], sc("#9A7652", "#6E5A48"), { normal: [0, 1, 0] }));
  for (let x = -W + 90; x < W; x += 90) under.push({ kind: "line", a: [x, 0.4, 0], b: [x, 0.4, D], stroke: dk("#7E5E40"), width: 1.6, opacity: 0.7 });
  under.push(quad([-W, H, 0], [W, H, 0], [W, H, D], [-W, H, D], dk("#EDE6D6"), { normal: [0, -1, 0] }));
  under.push({ kind: "poly", pts: [[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], holes: [[[WX0, WY0, D], [WX1, WY0, D], [WX1, WY1, D], [WX0, WY1, D]]], fill: sc("#D8CBB2", "#C9D3B8"), normal: [0, 0, -1] });
  const E6 = num(o, "ep6", 0) > 0;
  const f6 = E6 ? flat6(o, t, u, dk, { W, D, night }) : null;
  if (E6) {
    // the side walls have their doorways cut out: the bedroom passage on the left, the landing on the right
    under.push(...flat6Recess(dk, W));
    under.push({ kind: "poly", pts: [[-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0]], holes: [[[-W, 0, 40], [-W, 0, 190], [-W, 420, 190], [-W, 420, 40]]], fill: sc("#E2D7BF", "#B9C9AE"), normal: [1, 0, 0] });
    under.push({ kind: "poly", pts: [[W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0]], holes: [[[W, 0, 160], [W, 0, 360], [W, 440, 360], [W, 440, 160]]], fill: sc("#CBD5C8", "#D9C0A8"), normal: [-1, 0, 0] });
  } else {
    under.push(quad([-W, 0, 0], [-W, 0, D], [-W, H, D], [-W, H, 0], sc("#E2D7BF", "#B9C9AE"), { normal: [1, 0, 0] }));
    under.push(quad([W, 0, 0], [W, 0, D], [W, H, D], [W, H, 0], sc("#CBD5C8", "#D9C0A8"), { normal: [-1, 0, 0] }));
  }
  // the fourth wall (only seen looking back at it from inside: culled from outside, like a film set)
  under.push(quad([-W, 0, 0], [W, 0, 0], [W, H, 0], [-W, H, 0], dk("#D8CBB2"), { normal: [0, 0, 1] }));
  under.push(quad([-200, 200, 1], [120, 200, 1], [120, 400, 1], [-200, 400, 1], dk("#3F6B5C"), { normal: [0, 0, 1] }));
  // window frame, glass, rain
  under.push(...box([WX0 - 14, WY0 - 18, D - 20], [WX1 + 14, WY0, D + 2], dk("#F2EEE6")));
  under.push({ kind: "line", a: [0, WY0, D - 1], b: [0, WY1, D - 1], stroke: dk("#F2EEE6"), width: 6 });
  under.push(quad([WX0, WY0, D - 1], [WX1, WY0, D - 1], [WX1, WY1, D - 1], [WX0, WY1, D - 1], "#9FC3D6", { normal: [0, 0, -1], opacity: 0.1 }));
  if (num(o, "rain", 0) > 0) under.push(...rainOnGlass([WX0, WY0, D - 2], [WX1 - WX0, 0, 0], WY1 - WY0, [0, 0, -1], t, 31, Math.round(40 * num(o, "rain", 0))));
  // morning sun on the floor
  if (tod === "morning") under.push({ kind: "poly", pts: [[WX0, 1, D], [WX1, 1, D], [WX1 + 140, 1, D - 620], [WX0 + 140, 1, D - 620]], fill: "#FFE2B0", opacity: 0.28 * curtain });
  // rug
  under.push(quad([60, 0.8, 560], [580, 0.8, 560], [580, 0.8, 850], [60, 0.8, 850], sc("#3F6B5C", "#8E3B2E"), { normal: [0, 1, 0] }));
  under.push(quad([90, 1, 590], [550, 1, 590], [550, 1, 820], [90, 1, 820], sc("#4E7E6C", "#B5583F"), { normal: [0, 1, 0] }));
  // upper kitchen cabinets and a framed photo (you and Theo) on the right wall
  under.push(...box([-W, 300, E6 ? 400 : 250], [-W + 70, 470, 1000], dk("#F2EEE6")));
  under.push(quad([W - 2, 260, 560], [W - 2, 260, 760], [W - 2, 400, 760], [W - 2, 400, 560], dk("#2B2B2B"), { normal: [-1, 0, 0] }));
  under.push(quad([W - 3, 270, 570], [W - 3, 270, 750], [W - 3, 390, 750], [W - 3, 390, 570], dk("#E9C9A0"), { normal: [-1, 0, 0] }));
  under.push(quad([W - 4, 290, 610], [W - 4, 290, 650], [W - 4, 350, 650], [W - 4, 350, 610], dk("#FF5A4E"), { normal: [-1, 0, 0] }));
  under.push(quad([W - 4, 290, 670], [W - 4, 290, 710], [W - 4, 350, 710], [W - 4, 350, 670], dk("#C98F66"), { normal: [-1, 0, 0] }));
  // the front door in the right wall
  {
    const a = (Math.max(0, Math.min(1, num(o, "door", 0))) * 80 * Math.PI) / 180;
    if (!E6) under.push(quad([W - 1, 0, 160], [W - 1, 0, 360], [W - 1, 440, 360], [W - 1, 440, 160], dk("#1E2024"), { normal: [-1, 0, 0] }));
    const p = (s: number, y: number): [number, number, number] => [W - 2 - Math.sin(a) * s, y, 160 + Math.cos(a) * s];
    under.push({ kind: "poly", pts: [p(0, 0), p(200, 0), p(200, 440), p(0, 440)], fill: dk("#6B4A33") });
    under.push({ kind: "line", a: p(180, 210), b: p(180, 230), stroke: "#C9B26B", width: 5 });
  }

  const items: Item[] = [];
  if (f6) {
    under.push(...f6.under);
    items.push(...f6.items);
  }
  // curtains: two panels drawn across the window from each side (open = gathered at the sides)
  {
    const half = (WX1 - WX0) / 2;
    const cover = half * (1 - curtain) + 40;
    const panel = (x0: number, x1: number): Drawable[] => {
      const out: Drawable[] = [quad([x0, WY0 - 30, D - 30], [x1, WY0 - 30, D - 30], [x1, WY1 + 30, D - 30], [x0, WY1 + 30, D - 30], sc("#2F4E7A", "#C79A3A"), { normal: [0, 0, -1] })];
      for (let x = Math.min(x0, x1) + 18; x < Math.max(x0, x1); x += 26) out.push({ kind: "line", a: [x, WY0 - 30, D - 31], b: [x, WY1 + 30, D - 31], stroke: dk("#243B5E"), width: 3, opacity: 0.7 });
      return out;
    };
    items.push(item([WX0 + cover / 2, 310, D - 30], panel(WX0 - 40, WX0 - 40 + cover), { bounds: [[WX0 - 40, WY0 - 30, D - 32], [WX0 - 40 + cover, WY1 + 30, D - 28]] }));
    items.push(item([WX1 - cover / 2, 310, D - 30], panel(WX1 + 40 - cover, WX1 + 40), { bounds: [[WX1 + 40 - cover, WY0 - 30, D - 32], [WX1 + 40, WY1 + 30, D - 28]] }));
  }
  // the sofa (facing the room): base cushion and the back as seat items, arms as solids
  const sofa = sc("#B07A4F", "#3E6E73");
  items.push(item([320, 45, 955], box([120, 0, 890], [520, 90, 1020], sofa, { top: dk("#C38C5E") }), { seat: "base" }));
  items.push(item([320, 120, 1040], box([110, 0, 1020], [530, 200, 1062], sofa), { seat: [0, 0, 1] }));
  items.push(item([95, 70, 965], box([70, 0, 880], [120, 140, 1062], sofa)));
  items.push(item([545, 70, 965], box([520, 0, 880], [570, 140, 1062], sofa)));
  // coffee table, binder (open, pages spread) and a phone
  items.push(table(160, 480, 640, 760, 90, dk("#6B4A33"), dk("#4A3424"), dk("#7C5A3E"), 18));
  if (num(o, "binder", 0) > 0) {
    items.push(item([300, 92, 700], [
      ...box([230, 90, 670], [370, 96, 730], dk("#243B5E"), { top: dk("#F4F1EA") }),
      quad([380, 90.6, 650], [450, 90.6, 660], [445, 90.6, 715], [376, 90.6, 705], dk("#FFFDF7")),
      quad([186, 90.6, 690], [228, 90.6, 676], [240, 90.6, 735], [196, 90.6, 748], dk("#FFFDF7")),
    ], { bounds: [[180, 90, 645], [455, 97, 750]] }));
  }
  // kitchen: counter, fridge, kettle, the radio
  items.push(item([-690, 90, 625], box([-W, 0, 250], [-620, 180, 1000], dk("#F2EEE6"), { top: dk("#8C9299") })));
  items.push(item([-690, 200, 1080], box([-W, 0, 1010], [-620, 400, 1160], dk("#D9DEE3"))));
  items.push(item([-680, 205, 420], box([-700, 180, 400], [-660, 230, 440], dk("#3A3A3E"))));
  {
    const on = num(o, "radio", 0) + (flash ? 1 : 0);
    const fx = -649;
    const face: Drawable[] = [
      ...box([-730, 180, 770], [-650, 245, 870], dk("#8A6142"), { top: dk("#9A7150") }),
      // speaker grille (left), tuning window with its needle (right), two knobs, the antenna
      quad([fx, 190, 780], [fx, 190, 822], [fx, 236, 822], [fx, 236, 780], dk("#CDB78C"), { normal: [1, 0, 0] }),
      quad([fx - 0.5, 214, 830], [fx - 0.5, 214, 862], [fx - 0.5, 236, 862], [fx - 0.5, 236, 830], on > 0 ? "#FFD58A" : dk("#2B2B2B"), { normal: [1, 0, 0] }),
      { kind: "line", a: [fx + 1, 215, 846], b: [fx + 1, 235, 846], stroke: "#C0392B", width: 2 },
      ...box([fx, 194, 834], [fx + 6, 206, 846], dk("#D9D3C4")),
      ...box([fx, 194, 850], [fx + 6, 206, 862], dk("#D9D3C4")),
      { kind: "line", a: [-690, 245, 860], b: [-660, 330, 880], stroke: dk("#8C9299"), width: 2.5 },
    ];
    for (let y = 196; y < 234; y += 6) face.push({ kind: "line", a: [fx + 1, y, 782], b: [fx + 1, y, 820], stroke: dk("#7A6248"), width: 2.2 });
    items.push(item([-690, 212, 820], face, { bounds: [[-732, 180, 768], [-642, 330, 882]] }));
  }
  // floor lamp
  items.push(item([640, 200, 1080], [
    ...box([624, 0, 1064], [656, 8, 1096], "#2B2B2B"),
    { kind: "line", a: [640, 8, 1080], b: [640, 330, 1080], stroke: "#2B2B2B", width: 4 },
    ...box([600, 330, 1040], [680, 390, 1120], lamp > 0.05 ? "#FFE6B0" : dk("#E9DCC4"), { top: dk("#E9DCC4") }),
  ], { bounds: [[598, 0, 1038], [682, 390, 1122]] }));
  // the wall clock (hands follow `hour`) on the left wall above the cabinets' end
  {
    const hour = num(o, "hour", 23);
    items.push(item([-W + 2, 500, 140], [{
      kind: "bill",
      at: [-W + 4, 490, 140],
      render: (sx, sy, k) => {
        const r = 30 * k;
        const hA = (((hour % 12) / 12) * 360 - 90) * (Math.PI / 180);
        const mA = (((hour % 1) * 360) - 90) * (Math.PI / 180);
        return (
          <g>
            <circle cx={sx} cy={sy} r={r} fill={dk("#FBF8F0")} stroke={dk("#2B2B2B")} strokeWidth={4 * k} />
            <line x1={sx} y1={sy} x2={sx + Math.cos(hA) * r * 0.5} y2={sy + Math.sin(hA) * r * 0.5} stroke="#2B2B2B" strokeWidth={4 * k} strokeLinecap="round" />
            <line x1={sx} y1={sy} x2={sx + Math.cos(mA) * r * 0.78} y2={sy + Math.sin(mA) * r * 0.78} stroke="#2B2B2B" strokeWidth={2.5 * k} strokeLinecap="round" />
          </g>
        );
      },
    }], { bounds: [[-W, 455, 105], [-W + 6, 525, 175]] }));
  }
  if (!(num(o, "kitchen", 0) > 0) && !E6) items.push(...plant(-520, D - 90, dk("#B4553F"), 240, dk("#4F8F52")));
  // EP05 kitchen dressing (`kitchen` 1): Theo's train ticket on the fridge, the mug, Theo's keys.
  //   mugSink 0..1 the mug sinks into the worktop;  keysY the keys' height (180 on the worktop; below -2 they are
  //   gone through the floor), keysX their x (they slide off the worktop's edge at x -620 toward the room)
  if (num(o, "kitchen", 0) > 0) {
    const fx = -619;
    // a printed ticket (30 x 20 cm) under a magnet, its text laid ON the paper and fitted to it (textLength)
    items.push(item([fx, 280, 1080], [
      quad([fx, 250, 1040], [fx, 250, 1120], [fx, 300, 1120], [fx, 300, 1040], dk("#FFF6DE"), { normal: [1, 0, 0] }),
      plane(`tk${u}`, [fx + 0.6, 300, 1040], [0, 0, 1], [0, -1, 0], 80, 50, (
        <g>
          <rect x={0} y={0} width={80} height={11} fill={dk("#2E7D6B")} />
          <text x={4} y={8.4} fontSize={7} fontFamily={fonts.display} fontWeight={700} fill="#FFF6DE" textLength={50} lengthAdjust="spacingAndGlyphs">RAIL TICKET</text>
          <text x={5} y={27} fontSize={12} fontFamily={fonts.display} fontWeight={700} fill="#2B2B2B" textLength={70} lengthAdjust="spacingAndGlyphs">THEO · 10:00</text>
          <text x={5} y={38} fontSize={6.5} fontFamily={fonts.body} fontWeight={700} fill="#5A5A5A" textLength={60} lengthAdjust="spacingAndGlyphs">PLATFORM 2 · NORTH</text>
          <line x1={5} y1={43} x2={75} y2={43} stroke="#8A857A" strokeWidth={0.8} strokeDasharray="2 1.5" />
        </g>
      )),
      // the magnet on the top-right corner, clear of the printed text
      ...box([fx, 292, 1104], [fx + 5, 304, 1116], dk("#E0533D")),
    ], { bounds: [[fx, 248, 1038], [fx + 6, 310, 1122]] }));
    // the mug: a lit cylinder that sinks into the worktop (its height shrinks into the top)
    const sink = Math.max(0, Math.min(1, num(o, "mugSink", 0)));
    if (sink < 0.98) {
      const mx = -670;
      const mz = 600;
      const R = 14;
      const top = 180 + 32 * (1 - sink);
      const ghost = Math.max(0, Math.min(1, num(o, "mugGhost", 0)));
      const ring: Drawable[] = [];
      const n = 14;
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = ((i + 1) / n) * Math.PI * 2;
        const nx = Math.cos((a0 + a1) / 2);
        const nz = Math.sin((a0 + a1) / 2);
        const lit = 0.5 + 0.5 * Math.max(0, nx * 0.8 - nz * 0.3);
        ring.push(quad([mx + Math.cos(a0) * R, 180, mz + Math.sin(a0) * R], [mx + Math.cos(a1) * R, 180, mz + Math.sin(a1) * R], [mx + Math.cos(a1) * R, top, mz + Math.sin(a1) * R], [mx + Math.cos(a0) * R, top, mz + Math.sin(a0) * R], dk(mix("#B8432F", "#E86A50", lit)), { normal: [nx, 0, nz] }));
      }
      ring.push({ kind: "poly", pts: Array.from({ length: n }, (_, i): [number, number, number] => [mx + Math.cos((i / n) * Math.PI * 2) * R, top, mz + Math.sin((i / n) * Math.PI * 2) * R]), fill: dk("#3B2418"), normal: [0, 1, 0] });
      if (sink < 0.5) {
        ring.push({ kind: "line", a: [mx + R, top - 6, mz - 2], b: [mx + R + 10, top - 16, mz - 2], stroke: dk("#B8432F"), width: 5 });
        ring.push({ kind: "line", a: [mx + R + 10, top - 16, mz - 2], b: [mx + R, top - 26, mz - 2], stroke: dk("#B8432F"), width: 5 });
      }
      if (ghost > 0) {
        for (const d of ring) if (d.kind === "poly" || d.kind === "line") d.opacity = 1 - ghost * 0.6;
        // the ceramic ripples where the hand passes through it (mugPhase runs the ripple once)
        const mp = num(o, "mugPhase", 0);
        if (mp > 0 && mp < 1)
          ring.push({ kind: "bill", at: [mx, (180 + top) / 2, mz], render: (sx, sy, k) => {
            const w = 130 * k;
            return (
              <g transform={`translate(${sx - w / 2} ${sy - w / 2})`}>
                <PhaseRipple w={w} h={w} p={mp} t={t} seed={5} id={`mgr${u}`} />
              </g>
            );
          } });
      }
      items.push(item([mx, 190, mz], ring, { bounds: [[mx - R - 12, 179, mz - R], [mx + R + 12, top + 1, mz + R]], bias: ghost > 0 ? 400 : 0 }));
    }
    const ky = num(o, "keysY", 180);
    if (ky > -2) {
      const kx = num(o, "keysX", -660);
      const kz = 540;
      // the keys lie flat (a drawing laid on the worktop's plane, seen in true perspective); falling, they tumble
      const tumble = ky < 179 ? ((180 - ky) * 4 * Math.PI) / 180 : 0;
      const kv: [number, number, number] = [0, Math.sin(tumble), -Math.cos(tumble)];
      items.push(item([kx, ky + 1, kz], [
        plane(`ky${u}`, [kx - 20, ky + 0.8 + 15 * Math.sin(tumble), kz + 15 * Math.cos(tumble)], [1, 0, 0], kv, 40, 30, keysSvg, { twoSided: true }),
      ], { bounds: [[kx - 20, ky, kz - 16], [kx + 20, ky + 16, kz + 16]] }));
    }
  }
  // EP05 the stranger's newspaper (`paper` 1 up in front of his face, 0 lowered to his lap)
  if (S) {
    const up = Math.max(0, Math.min(1, num(o, "paper", 1)));
    const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
    // held open in both hands (the actor's grip: hands at x 320 ± 80, the paper's side edges, at mid height):
    // up it covers his face (seated, eyes about 250), lowered it rests just above his lap, tipped toward him
    const y0 = lerp(105, 190, up);
    const y1 = lerp(195, 330, up);
    const z = lerp(900, 895, up);
    const zt = lerp(925, 895, up);
    const rows = [0.2, 0.35, 0.5, 0.65, 0.8];
    items.push(item([320, (y0 + y1) / 2, z], [
      quad([236, y0, z], [404, y0, z], [404, y1, zt], [236, y1, zt], dk("#EDE8DC"), { normal: [0, 0, -1] }),
      ...rows.map((f): Drawable => ({ kind: "line", a: [250, lerp(y1, y0, f), lerp(zt, z, f) - 1], b: [310, lerp(y1, y0, f), lerp(zt, z, f) - 1], stroke: "#8A857A", width: 2 })),
      ...rows.map((f): Drawable => ({ kind: "line", a: [330, lerp(y1, y0, f), lerp(zt, z, f) - 1], b: [392, lerp(y1, y0, f), lerp(zt, z, f) - 1], stroke: "#8A857A", width: 2 })),
      { kind: "line", a: [320, y0, z - 1], b: [320, y1, zt - 1], stroke: "#B8B2A4", width: 2 },
    ], { bounds: [[236, y0, Math.min(z, zt) - 2], [404, y1, Math.max(z, zt) + 1]] }));
  }
  // EP05: the right-hand wall ripples where Pip comes through it (wallPhase 0..1 at wallPhaseY / wallPhaseZ)
  {
    const wp = num(o, "wallPhase", 0);
    if (wp > 0 && wp < 1) {
      const y = num(o, "wallPhaseY", 200);
      const z = num(o, "wallPhaseZ", 520);
      const size = 700;
      items.push(item([W - 2, y, z], [plane(`awr${u}`, [W - 1.5, y + size / 2, z + size / 2], [0, 0, -1], [0, -1, 0], size, size, <PhaseRipple w={size} h={size} p={wp} t={t} seed={9} id={`awp${u}`} />)], { bounds: [[W - 2, y - size / 2, z - size / 2], [W - 1, y + size / 2, z + size / 2]] }));
    }
  }
  // moving boxes (the flashback)
  if (num(o, "boxes", 0) > 0 || flash) {
    const spots: [number, number, number][] = [[-480, 420, 0], [-360, 380, 0], [-420, 400, 1], [560, 600, 0], [600, 760, 0], [580, 680, 1], [-200, 900, 0]];
    spots.forEach(([x, z, lvl], i) => {
      const s = 90 + rnd(i, 1) * 40;
      const y0 = lvl * 110;
      items.push(item([x, y0 + s / 2, z], [
        ...box([x - s / 2, y0, z - s / 2], [x + s / 2, y0 + s * 0.85, z + s / 2], dk("#C49A6C"), { top: dk("#D4AA7C") }),
        { kind: "line", a: [x - s / 2, y0 + s * 0.85 + 0.5, z], b: [x + s / 2, y0 + s * 0.85 + 0.5, z], stroke: dk("#B98A50"), width: 6 },
      ]));
    });
  }

  return {
    sky,
    under,
    items,
    lamp: night ? { at: [640, 380, 1080], color: "#FFD9A0", strength: 0.4 + lamp * 0.6 } : { at: [0, 600, D + 1400], color: tod === "morning" ? "#FFE2B0" : "#DDE6EE", strength: 0.7 },
    glow: (B) => (
      <>
        {lamp > 0.05 ? glowAt(B, [640, 370, 1080], num(o, "ep6", 0) ? 210 : 520, "#FFD9A0", (num(o, "ep6", 0) ? 0.34 : 0.5) * lamp, `al${u}`) : null}
        {num(o, "radio", 0) > 0 || flash ? glowAt(B, [-646, 210, 810], 120, "#FFD58A", 0.5, `ar${u}`) : null}
        {f6?.glow(B)}
      </>
    ),
  };
};
