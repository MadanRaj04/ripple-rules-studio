import React from "react";
import { fonts } from "../../brand/fonts";
import { palette } from "../../brand/tokens";
import { figureHeight, statureAt } from "../../character/rig";
import type { Basis, Drawable, Item, V3 } from "../stage";
import { box, project, quad } from "../stage";
import { chair, glowAt, mug, pendant, table } from "./furniture";
import { item, num, type RoomOpts } from "./kit";
import { cylinder, holdall, keysSvg, plane } from "./props";

/**
 * EP06 DRESSING of the apartment (`ep6` 1): the same flat as EP04 and EP05, seen as a place two people live in. A
 * kitchen table with two grown-up chairs, the doorway to the bedroom whose frame carries the pencilled heights, a hook
 * for Theo's cap by the front door, his bag and blanket at the sofa, and the things the story puts on the table.
 *
 * Marks (200 = 1 m): table x -420..-180, z 540..690, top 150. Theo's chair x -478 (sit at x -478, z 615, yaw 90, seatY 86),
 *   Pip's chair x -122 (x -122, z 615, yaw -90, seatY 86). The door frame: left wall, opening z 40..190, the marked
 *   architrave z 190..230 at x -752: stand against it at x -712, z 210, yaw 90. Cap hook: right wall, z 430, y 330.
 *   The front door (right wall z 160..360) opens onto a lit landing: stand outside at x 860, z 262, yaw -90.
 * Options:
 *   marks 0..8   how many pencil lines are on the frame: ages 13, 12, 11, 10, 9, 8, 7, 6 (Wed, Thu, Fri ...)
 *   sums 0..6    how many of them have Theo's age written beside them and "= 60", counted from the newest (8 + 52)
 *   top30 1      the line of the first night (30 + 30);  topNew 1  the last line of the story, with both initials
 *   cake 0..1    the very small cake with thirty candles;  flames 0..1 the candles' flames
 *   relics 1     the lanyard, the knee support and the driving licence on the table;  letter 1 the rent letter
 *   mugP 1 / mugT 1  Pip's and Theo's mugs;  glasses 1 reading glasses folded by Theo's hand
 *   lease 1      the tenancy renewal with its dotted line;  laptop 1 the laptop with a two-word email
 *   shakers 0..1 the two salt shakers joined by a string (1 joined, 0.01..0.5 the string pulled away)
 *   toast 1      toast cut in triangles;  pad 1 a sheet of paper and a pencil;  number 1 a phone number on a note
 *   hair 1       a silver hair taped to a note on the fridge;  duffel 1 Theo's bag;  blanket 1 folded on the sofa
 *   sofaBed 1    someone asleep on the sofa under the blanket (stage the sleeper `headOnly`)
 *   capHook 1    Theo's cap on the hook;  keysHook 1 his coach keys on it;  coachSign 1 his folder for the coach party
 *   tooth 1      a loose tooth on a saucer;  capX, capY, capZ  Theo's cap in someone's hand (capDir 1 | -1 its peak's way)
 *   bag 1        the big bag on the floor (bagX 560, bagZ 420)
 *   stool 1      a kitchen step stool against the door frame (stand on it at x -700, z 218, ground 80)
 *   star 1       the gold-and-mint star over the street (EP05);  pend 0..1 the lamp over the table
 */
export const T6 = { x0: -420, x1: -180, z0: 540, z1: 690, top: 150 };
export const FRAME6 = { x: -752, z0: 190, z1: 230 };
const DAYS: [string, number][] = [["WED", 13], ["THU", 12], ["FRI", 11], ["SAT", 10], ["SUN", 9], ["MON", 8], ["TUE", 7], ["WED", 6]];
/** the top of a standing 3D figure's head at an age (the head is drawn 8 lower than the rig's) */
export const headTopAt = (age: number) => figureHeight("adult") * statureAt(age) - 8;

const PAPER = "#FBF6E8";
const INKC = "#2B2B2B";
const PENCIL = "#4A4A4E";

/** Theo's cap as an object (on the hook, in a hand): a half dome and its peak toward `d` */
export const capObj = (p: V3, d: V3, col: string, s = 1): Drawable => ({
  kind: "custom",
  render: (B: Basis) => {
    const c = project(B, p);
    const tip = project(B, [p[0] + d[0] * 40 * s, p[1] + d[1] * 40 * s, p[2] + d[2] * 40 * s]);
    if (!c || !tip) return null;
    const k = (B.f / c.z) * s;
    const dx = tip.s[0] - c.s[0];
    return (
      <g transform={`translate(${c.s[0]} ${c.s[1]}) scale(${k})`}>
        <path d="M -38 0 A 38 36 0 0 1 38 0 Z" fill={col} />
        <path d="M -38 0 A 38 36 0 0 1 -4 -35.6 Q -22 -22 -24 0 Z" fill="#000" opacity={0.12} />
        <circle cx={0} cy={-36} r={3.4} fill={palette.mintDeep} />
        <rect x={dx < 0 ? -62 : -8} y={-7} width={70} height={10} rx={5} fill="#12805F" />
      </g>
    );
  },
});

export const flat6 = (o: RoomOpts, t: number, u: string, dk: (c: string) => string, dim: { W: number; D: number; night: boolean }): { under: Drawable[]; items: Item[]; glow: (B: Basis) => React.ReactNode } => {
  const { W, D, night } = dim;
  const on = (k: string) => num(o, k, 0) > 0;
  const under: Drawable[] = [];
  const items: Item[] = [];
  const top = T6.top;
  const lay = (id: string, x: number, z: number, w: number, h: number, body: React.ReactNode, y = top + 0.6, facePip = true): Drawable =>
    // a sheet lying on the table, its text upright for Pip (he faces -x) or for Theo (who faces +x)
    facePip
      ? plane(`${id}${u}`, [x - h / 2, y, z - w / 2], [0, 0, 1], [1, 0, 0], w, h, body, { cell: 11 })
      : plane(`${id}${u}`, [x + h / 2, y, z + w / 2], [0, 0, -1], [-1, 0, 0], w, h, body, { cell: 11 });

  /* ---------------------------------------------------------------- the door frame with the pencilled heights */
  const FX = -W + 8;
  for (const [z0, z1] of [[0, 40], [190, 230]] as const) under.push(...box([-W, 0, z0], [FX, 420, z1], dk("#F4F0E6")));
  under.push(...box([-W, 420, 0], [FX, 444, 236], dk("#F4F0E6")));
  {
    const marks = Math.round(num(o, "marks", 0));
    const sums = num(o, "sums", 0);
    const x = FX + 0.6;
    const line = (key: string, y: number, label: string, plus: string | null, total: boolean, k = 1, dash = true): Drawable =>
      plane(`mk${key}${u}`, [x, y + 9, 190], [0, 0, 1], [0, -1, 0], 160, 12, (
        <g>
          {/* the line and the day on the wide white architrave; the sums spill onto the wall beside it */}
          {dash ? <path d="M 0.5 9.3 Q 4 8.7 8 9.1" stroke={PENCIL} strokeWidth={1.1} fill="none" strokeLinecap="round" /> : null}
          <text x={10} y={11.6} fontSize={8.6} fontFamily={fonts.display} fontWeight={700} fill={PENCIL}>{label}</text>
          {plus ? <text x={46} y={11.6} fontSize={9.6} fontFamily={fonts.display} fontWeight={700} fill={PENCIL} opacity={k}>{plus}</text> : null}
          {total ? <text x={76} y={11.6} fontSize={9.6} fontFamily={fonts.display} fontWeight={700} fill="#0E9C75" opacity={k}>= 60</text> : null}
        </g>
      ));
    for (let i = 0; i < Math.min(marks, DAYS.length); i++) {
      const [d, a] = DAYS[i];
      const fromNewest = marks - 1 - i;
      const k = Math.max(0, Math.min(1, sums - fromNewest));
      under.push(line(String(a), headTopAt(a), `${d}  ${a}`, k > 0.02 ? `+ ${60 - a}` : null, k > 0.5, Math.min(1, k * 2)));
    }
    const t30 = num(o, "top30", 0);
    if (t30 > 0) under.push(line("30", headTopAt(30), "FRI 30", t30 > 0.02 ? "+ 30" : null, t30 > 0.5, Math.min(1, t30 * 2)));
    // the same height as the first night, so the same line: the new day is written above it
    if (on("topNew")) under.push(line("new", headTopAt(30) + 13, "SUN 30", "P · T", false, 1, false));
  }

  /* ---------------------------------------------------------------- the hook by the front door */
  const HZ = 430;
  under.push(...box([W - 6, 322, HZ - 16], [W, 344, HZ + 16], dk("#6B4A33")));
  under.push(...box([W - 20, 328, HZ - 3], [W - 6, 334, HZ + 3], dk("#C9B26B")));
  if (on("capHook")) under.push(capObj([W - 24, 324, HZ], [-0.4, 0, -0.9], dk(palette.mintDeep), 0.9));
  if (on("keysHook")) under.push(plane(`kh${u}`, [W - 12, 326, HZ - 14], [0, 0, 1], [0, -1, 0], 28, 40, <g transform="rotate(90 14 14)">{keysSvg}</g>, { twoSided: true }));
  if (on("coachSign")) under.push(
    quad([W - 3, 250, 470], [W - 3, 250, 540], [W - 3, 300, 540], [W - 3, 300, 470], dk(PAPER), { normal: [-1, 0, 0] }),
    plane(`cs${u}`, [W - 3.6, 300, 540], [0, 0, -1], [0, -1, 0], 70, 50, (
      <g>
        <rect width={70} height={12} fill={dk("#2E7D6B")} />
        <text x={35} y={9} fontSize={7} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill="#FFF6DE">COACH PARTY</text>
        <text x={35} y={26} fontSize={9} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill={INKC}>SAT 5:00 AM</text>
        <text x={35} y={40} fontSize={7} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fill="#5A5A5A">THE COAST</text>
      </g>
    )),
  );

  /* ---------------------------------------------------------------- the table and its two chairs */
  const wood = dk("#B5814F");
  const tb = table(T6.x0, T6.x1, T6.z0, T6.z1, top, wood, dk("#8A5E38"), dk("#C79460"), 16);
  items.push(tb);
  items.push(...chair(-478, 615, "+x", dk("#4E7E6C"), 262, dk("#3A3A3E")));
  items.push(...chair(-122, 615, "-x", dk("#4E7E6C"), 262, dk("#3A3A3E")));
  const onTable = (at: V3, draw: Drawable[], b: [V3, V3]) => items.push(item(at, draw, { bounds: b }));
  if (on("letter")) onTable([-222, top + 1, 600], [lay("lt", -222, 596, 46, 62, (
    <g>
      <rect width={46} height={62} fill={dk(PAPER)} />
      <rect width={46} height={10} fill={dk("#C0442E")} />
      <text x={4} y={7.4} fontSize={6} fontFamily={fonts.display} fontWeight={700} fill="#FFF6E0">RENT DUE</text>
      {[17, 22, 27, 38, 43].map((y) => <line key={y} x1={4} x2={y === 27 ? 28 : 42} y1={y} y2={y} stroke="#9A9484" strokeWidth={1.2} />)}
      <text x={4} y={56} fontSize={7} fontFamily={fonts.display} fontWeight={700} fill={INKC}>£840</text>
    </g>
  ))], [[-254, top, 572], [-190, top + 1.5, 621]]);
  if (on("lease")) onTable([-226, top + 1, 612], [lay("ls", -226, 612, 56, 76, (
    <g>
      <rect width={56} height={76} fill={dk(PAPER)} />
      <text x={28} y={10} fontSize={5.6} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill={INKC}>TENANCY RENEWAL</text>
      {[18, 23, 28, 33, 38, 43].map((y) => <line key={y} x1={5} x2={y % 2 ? 51 : 44} y1={y} y2={y} stroke="#A49E8E" strokeWidth={1.1} />)}
      <line x1={5} x2={51} y1={64} y2={64} stroke={INKC} strokeWidth={0.9} strokeDasharray="1.6 1.4" />
      <text x={5} y={71} fontSize={2.9} fontFamily={fonts.body} fontWeight={700} fill="#5A5A5A">SIGNED (TENANT, 18 OR OVER)</text>
    </g>
  ))], [[-265, top, 584], [-187, top + 1.5, 641]]);
  if (on("relics")) {
    onTable([-322, top + 1, 560], [lay("ln", -318, 566, 34, 60, (
      <g>
        <path d="M 6 4 Q 17 34 17 38 Q 17 34 28 4" fill="none" stroke={dk("#2E7D6B")} strokeWidth={3} />
        <rect x={5} y={36} width={24} height={23} rx={2} fill={dk("#FFFDF6")} stroke={dk("#B9B2A0")} strokeWidth={0.6} />
        <circle cx={12} cy={46} r={4.6} fill={dk(palette.coral)} />
        <text x={17.8} y={46} fontSize={3} fontFamily={fonts.display} fontWeight={700} fill={INKC}>STAFF</text>
        <line x1={18.5} x2={27} y1={50} y2={50} stroke="#9A9484" strokeWidth={0.9} />
        <line x1={7} x2={27} y1={55} y2={55} stroke="#9A9484" strokeWidth={0.9} />
      </g>
    ))], [[-350, top, 548], [-286, top + 1.5, 584]]);
    // a knee support lying flat: a sleeve with the hole for the kneecap and two straps
    onTable([-322, top + 1, 615], [lay("ks", -322, 615, 40, 56, (
      <g>
        <path d="M 3 2 Q 20 5 37 2 Q 33 18 35 28 Q 33 38 37 54 Q 20 51 3 54 Q 7 38 5 28 Q 7 18 3 2 Z" fill={dk("#4A5F78")} stroke={dk("#2B3848")} strokeWidth={1} />
        {[8, 11, 14].map((y) => <path key={y} d={`M 6 ${y} Q 20 ${y + 2.4} 34 ${y}`} stroke={dk("#5D748F")} strokeWidth={0.9} fill="none" />)}
        {[43, 46, 49].map((y) => <path key={y} d={`M 6 ${y} Q 20 ${y - 1.6} 34 ${y}`} stroke={dk("#5D748F")} strokeWidth={0.9} fill="none" />)}
        <circle cx={20} cy={28} r={8.6} fill={dk("#2B3848")} />
        <circle cx={20} cy={28} r={6} fill={dk("#B98A50")} />
        <rect x={1} y={16.5} width={38} height={4.4} rx={1.6} fill={dk("#22303F")} />
        <rect x={1} y={35.5} width={38} height={4.4} rx={1.6} fill={dk("#22303F")} />
        <rect x={30} y={16} width={9} height={5.4} rx={1} fill={dk("#C9D2DC")} />
        <rect x={30} y={35} width={9} height={5.4} rx={1} fill={dk("#C9D2DC")} />
      </g>
    ))], [[-352, top, 594], [-292, top + 1.5, 636]]);
    onTable([-322, top + 1, 660], [lay("dl", -322, 660, 46, 30, (
      <g>
        <rect width={46} height={30} rx={2.5} fill={dk("#F2D9C8")} />
        <rect width={46} height={7} rx={2.5} fill={dk("#B8566A")} />
        <text x={3} y={5.4} fontSize={4.4} fontFamily={fonts.display} fontWeight={700} fill="#FFF6E0">DRIVING LICENCE</text>
        <rect x={3} y={9} width={13} height={17} fill={dk("#E9E4D6")} />
        <circle cx={9.5} cy={16} r={5} fill={dk(palette.coral)} />
        <path d="M 4.5 26 L 4.5 23 Q 9.5 20.4 14.5 23 L 14.5 26 Z" fill={dk(palette.mint)} />
        <text x={19} y={14} fontSize={5} fontFamily={fonts.display} fontWeight={700} fill={INKC}>PIP</text>
        <text x={19} y={20} fontSize={4} fontFamily={fonts.body} fontWeight={700} fill="#4A4A4E">AGE 30</text>
        <line x1={19} x2={42} y1={25} y2={25} stroke="#9A8478" strokeWidth={0.9} />
      </g>
    ))], [[-338, top, 636], [-306, top + 1.5, 684]]);
  }
  if (on("mugP")) items.push(...mug(-214, top, 566, dk("#E0533D")));
  if (on("mugT")) items.push(...mug(-392, top, 664, dk("#4E7E6C")));
  if (on("glasses")) onTable([-366, top + 2, 570], [lay("gl", -366, 568, 34, 18, (
    <g fill="none" stroke={dk("#1B1B2A")} strokeWidth={1.7} strokeLinecap="round">
      <circle cx={9} cy={8} r={5.6} fill="#CFE3EE" fillOpacity={0.4} />
      <circle cx={25} cy={8} r={5.6} fill="#CFE3EE" fillOpacity={0.4} />
      <path d="M 14.6 7 Q 17 5.4 19.4 7" />
      <path d="M 3.4 8 L 4 14 L 26 15.5 M 30.6 8 L 30 13 L 8 14" opacity={0.8} />
    </g>
  ), top + 1.6, false)], [[-380, top, 550], [-352, top + 3, 588]]);
  if (on("toast")) onTable([-232, top + 4, 612], [
    ...cylinder([-232, top, 612], [-232, top + 3, 612], 22, 27, dk("#F1EDE3"), { n: 20, capB: dk("#FBF8F0"), capA: null }),
    plane(`ts${u}`, [-250, top + 5.4, 594], [0, 0, 1], [1, 0, 0], 36, 36, (
      <g>
        {[[3, 4], [19, 4], [3, 20], [19, 20]].map(([x, y], i) => (
          <path key={i} d={i % 2 ? `M ${x} ${y} h 14 v 13 Z` : `M ${x} ${y} h 13 l -13 13 Z`} fill={dk("#D9A25C")} stroke={dk("#9C6630")} strokeWidth={1.6} strokeLinejoin="round" />
        ))}
      </g>
    )),
  ], [[-260, top, 584], [-204, top + 7, 640]]);
  // part of the table itself: a sheet sorted on its own can come out over the hand that writes on it
  if (on("pad")) tb.draw.push(lay("pd", -226, 612, 44, 58, (
    <g>
      <rect width={44} height={58} fill={dk("#FFFBEF")} />
      {[14, 24, 34, 44].map((y) => <line key={y} x1={4} x2={40} y1={y} y2={y} stroke="#B9CBD6" strokeWidth={0.7} />)}
      {/* the writing isn't shown: wobbly strokes, then the pencil */}
      {Array.from({ length: Math.round(num(o, "pad", 0) * 9) }, (_, i) => <path key={i} d={`M ${5 + (i % 3) * 12} ${13 + Math.floor(i / 3) * 10} q 2.4 -8 4.4 0 t 4.6 -1`} fill="none" stroke={PENCIL} strokeWidth={1.2} strokeLinecap="round" />)}
    </g>
  )));
  if (on("number")) onTable([-368, top + 1, 600], [lay("nb", -372, 600, 60, 30, (
    <g>
      <rect width={60} height={30} fill={dk("#FFF3C4")} />
      <text x={4} y={11} fontSize={6} fontFamily={fonts.body} fontWeight={700} fill={INKC}>At my sister's.</text>
      <text x={4} y={22} fontSize={6.4} fontFamily={fonts.display} fontWeight={700} fill={INKC}>01632 960 148</text>
    </g>
  ), top + 0.8, false)], [[-388, top, 569], [-356, top + 1.5, 631]]);
  if (on("shakers")) {
    const s = num(o, "shakers", 0);
    const apart = Math.max(0, Math.min(1, 1 - s)); // 1 joined .. 0 the string gone
    const sh = (x: number, z: number, h: number, col: string) => onTable([x, top + h / 2, z], [
      ...cylinder([x, top, z], [x, top + h, z], 8, 6, dk(col), { n: 14, capA: null }),
      ...cylinder([x, top + h, z], [x, top + h + 6, z], 6.4, 4.6, dk("#B9C0C6"), { n: 14, capA: null }),
    ], [[x - 9, top, z - 9], [x + 9, top + h + 7, z + 9]]);
    sh(-300 - apart * 14, 650, 34, "#8A8F96");
    sh(-254 + apart * 14, 650, 22, "#F4EFE2");
    if (s > 0.02) {
      const lift = apart * 60;
      const pts = Array.from({ length: 25 }, (_, i): V3 => {
        const a = (i / 24) * Math.PI * 2;
        return [-277 + Math.cos(a) * 36, top + 14 + lift, 650 + Math.sin(a) * 16 - lift * 0.6];
      });
      onTable([-277, top + 14 + lift, 636], pts.slice(1).map((p, i): Drawable => ({ kind: "line", a: pts[i], b: p, stroke: dk("#C0442E"), width: 2, opacity: Math.min(1, s * 3) })), [[-314, top + 13 + lift, 632 - lift * 0.6], [-240, top + 15 + lift, 667 - lift * 0.6]]);
    }
  }
  if (on("laptop")) {
    // the laptop open toward Pip: an inbox with one two-word email
    const x = -236;
    onTable([x, top + 20, 612], [
      ...box([x - 22, top, 580], [x + 22, top + 2.6, 644], dk("#AEB4BC"), { top: dk("#CDD2D8") }),
      quad([x - 22, top + 2.6, 580], [x - 22, top + 2.6, 644], [x - 32, top + 46, 644], [x - 32, top + 46, 580], dk("#15171B")),
      plane(`em${u}`, [x - 31, top + 44.4, 582.5], [0, 0, 1], [0.21, -0.978, 0], 59, 41, (
        <g>
          <rect width={59} height={41} fill="#F6F8FA" />
          <rect width={59} height={6} fill="#3B5875" />
          <text x={3} y={4.6} fontSize={3.8} fontFamily={fonts.display} fontWeight={700} fill="#F6F8FA">INBOX</text>
          <text x={4} y={13.5} fontSize={5.2} fontFamily={fonts.display} fontWeight={700} fill={INKC}>VANCE</text>
          <text x={4} y={25} fontSize={8.4} fontFamily={fonts.display} fontWeight={700} fill={INKC}>Quick chat?</text>
          <rect x={4} y={31} width={17} height={6} rx={3} fill={palette.mintDeep} />
          <text x={12.5} y={35.4} fontSize={3.8} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill="#FFFFFF">REPLY</text>
        </g>
      ), { n: [0.978, 0.21, 0], cell: 10 }),
    ], [[x - 33, top, 579], [x + 22, top + 47, 645]]);
  }
  if (on("cake")) {
    const cx = -300;
    const cz = 615;
    const R = 24;
    const fl = num(o, "flames", 1);
    const candles: { x: number; z: number }[] = [];
    // thirty candles on a 24 cm cake: three rings and they still barely fit
    for (const [n, r] of [[16, 20], [10, 13], [4, 5.5]] as const) for (let i = 0; i < n; i++) candles.push({ x: cx + Math.cos((i / n) * Math.PI * 2 + r) * r, z: cz + Math.sin((i / n) * Math.PI * 2 + r) * r });
    onTable([cx, top + 20, cz], [
      ...cylinder([cx, top, cz], [cx, top + 2, cz], 32, 34, dk("#E9E4DA"), { n: 24, capA: null, capB: dk("#FBF8F0") }),
      ...cylinder([cx, top + 2, cz], [cx, top + 18, cz], R, R, dk("#F3E3C6"), { n: 24, capA: null, capB: dk("#FFF8E8") }),
      ...cylinder([cx, top + 14, cz], [cx, top + 18.4, cz], R + 0.8, R + 0.8, dk("#E0705C"), { n: 24, capA: null, capB: dk("#FFF3E0") }),
      {
        kind: "custom",
        render: (B: Basis) => {
          const ps = candles.map((c, i) => ({ c, i, a: project(B, [c.x, top + 18, c.z]), b: project(B, [c.x, top + 32, c.z]) })).filter((q) => q.a && q.b).sort((p, q) => q.a!.z - p.a!.z);
          return (
            <g>
              {ps.map(({ i, a, b }) => {
                const k = B.f / a!.z;
                const fh = (7 + Math.sin(t * 9 + i * 2.3) * 1.1) * k;
                const sway = Math.sin(t * 5 + i) * 0.8 * k;
                return (
                  <g key={i}>
                    <line x1={a!.s[0]} y1={a!.s[1]} x2={b!.s[0]} y2={b!.s[1]} stroke={i % 3 === 0 ? "#3DDBB0" : i % 3 === 1 ? "#FFF6E0" : "#FF8A7E"} strokeWidth={2 * k} />
                    {fl > 0.05 ? <path d={`M ${b!.s[0]} ${b!.s[1]} q ${-2.6 * k} ${-fh * 0.4} ${sway} ${-fh} q ${2.8 * k - sway} ${fh * 0.55} ${-sway} ${fh}`} fill="#FFC24A" opacity={fl} /> : null}
                    {fl > 0.05 ? <circle cx={b!.s[0]} cy={b!.s[1] - fh * 0.3} r={1.3 * k} fill="#FFF6D0" opacity={fl} /> : null}
                    {fl <= 0.05 && num(o, "smoke", 0) > 0 ? (
                      <path d={`M ${b!.s[0]} ${b!.s[1]} q ${5 * k} ${-12 * k} ${Math.sin(t * 1.7 + i) * 4 * k} ${-24 * k} t ${Math.sin(t * 1.3 + i) * 6 * k} ${-26 * k}`} fill="none" stroke="#D9DEE3" strokeWidth={1.5 * k} opacity={0.34 * num(o, "smoke", 0)} strokeLinecap="round" />
                    ) : null}
                  </g>
                );
              })}
            </g>
          );
        },
      },
    ], [[cx - 34, top, cz - 34], [cx + 34, top + 42, cz + 34]]);
  }

  if (on("tooth")) onTable([-236, top + 3, 616], [
    ...cylinder([-236, top, 616], [-236, top + 3, 616], 17, 22, dk("#F1EDE3"), { n: 20, capB: dk("#FBF8F0"), capA: null }),
    plane(`tt${u}`, [-244, top + 4, 608], [0, 0, 1], [1, 0, 0], 16, 16, (
      <g>
        <path d="M 2.6 5 Q 2.6 1.8 5.4 2.2 Q 8 3.4 10.6 2.2 Q 13.4 1.8 13.4 5 Q 13.6 8 12 9.6 Q 11.6 14.4 10.2 14.4 Q 9.2 14.2 8.8 10.6 Q 8 9.8 7.2 10.6 Q 6.8 14.2 5.8 14.4 Q 4.4 14.4 4 9.6 Q 2.4 8 2.6 5 Z" fill={dk("#FFFFFF")} stroke={dk("#B9B2A0")} strokeWidth={0.8} />
      </g>
    ), { cell: 8 }),
  ], [[-259, top, 593], [-213, top + 5, 639]]);
  if (num(o, "capX", 99999) < 9000) {
    const p: V3 = [num(o, "capX", 0), num(o, "capY", 250), num(o, "capZ", 615)];
    items.push(item(p, [capObj(p, [num(o, "capDir", 1), 0, 0], dk(palette.mintDeep), num(o, "capS", 1))], { bounds: [[p[0] - 40, p[1], p[2] - 30], [p[0] + 40, p[1] + 38, p[2] + 30]], bias: num(o, "capBias", 60) }));
  }
  if (on("stool")) {
    const w = dk("#B58A5A");
    items.push(item([-700, 40, 218], [
      ...box([-728, 0, 192], [-672, 72, 197], w), ...box([-728, 0, 239], [-672, 72, 244], w),
      ...box([-676, 34, 197], [-640, 40, 239], w), ...box([-732, 72, 190], [-668, 80, 246], dk("#4E7E6C")),
    ], { bounds: [[-732, 0, 190], [-640, 80, 246]] }));
  }
  if (on("bag")) items.push(holdall(num(o, "bagX", 560), num(o, "bagZ", 420), dk));

  /* ---------------------------------------------------------------- the fridge: Theo's first grey hair */
  if (on("hair")) {
    const fx = -619;
    items.push(item([fx, 270, 1080], [
      quad([fx, 238, 1036], [fx, 238, 1124], [fx, 302, 1124], [fx, 302, 1036], dk("#FFF3C4"), { normal: [1, 0, 0] }),
      plane(`hr${u}`, [fx + 0.6, 302, 1036], [0, 0, 1], [0, -1, 0], 88, 64, (
        <g>
          <path d="M 10 12 Q 34 2 50 12 T 78 9" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
          <path d="M 10 12 Q 34 2 50 12 T 78 9" fill="none" stroke="#9AA3AB" strokeWidth={1.3} strokeLinecap="round" />
          <rect x={4} y={7} width={11} height={10} fill="#DCE7EC" opacity={0.8} transform="rotate(-8 9 12)" />
          <rect x={73} y={4} width={11} height={10} fill="#DCE7EC" opacity={0.8} transform="rotate(6 78 9)" />
          <text x={44} y={33} fontSize={11.5} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill={INKC}>FOUND ONE.</text>
          <text x={44} y={47} fontSize={11.5} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fill={INKC}>YOUR FAULT.</text>
          <text x={80} y={59} fontSize={9} textAnchor="end" fontFamily={fonts.display} fontWeight={700} fill="#2E7D6B">T.</text>
        </g>
      )),
      ...box([fx, 299, 1074], [fx + 5, 309, 1086], dk("#E0533D")),
    ], { bounds: [[fx, 236, 1034], [fx + 6, 310, 1126]] }));
  }

  /* ---------------------------------------------------------------- Theo's corner: bag, blanket, bed */
  if (on("duffel")) {
    const c = dk("#5E6B4A");
    items.push(item([20, 30, 800], [
      ...cylinder([-30, 28, 800], [74, 28, 800], 27, 27, c, { n: 16, capA: dk("#4C573B"), capB: dk("#4C573B") }),
      { kind: "line", a: [-6, 52, 786], b: [-6, 4, 776], stroke: dk("#C9B68A"), width: 4 },
      { kind: "line", a: [50, 52, 786], b: [50, 4, 776], stroke: dk("#C9B68A"), width: 4 },
      { kind: "line", a: [-6, 54, 790], b: [8, 72, 800], stroke: dk("#C9B68A"), width: 4 },
      { kind: "line", a: [8, 72, 800], b: [36, 72, 800], stroke: dk("#C9B68A"), width: 4 },
      { kind: "line", a: [36, 72, 800], b: [50, 54, 790], stroke: dk("#C9B68A"), width: 4 },
    ], { bounds: [[-32, 0, 772], [76, 74, 828]] }));
  }
  if (on("blanket")) items.push(item([470, 102, 950], box([432, 90, 910], [508, 114, 992], dk("#8FA6A0"), { top: dk("#A8BDB6") })));
  if (on("sofaBed")) {
    // the sleeper lies along the sofa, head on a pillow at its left end: only the head shows, the rest is a mound
    items.push(item([176, 100, 950], box([130, 90, 900], [226, 108, 1004], dk("#F1EDE3"), { top: dk("#FBF8F0") }), { seat: "base" }));
    const rise = Math.sin(t * 1.5) * 1.6;
    const prof: [number, number][] = [[222, 112], [250, 128 + rise], [300, 130 + rise], [352, 118], [430, 112], [484, 116], [512, 104]];
    const polys: Drawable[] = [];
    for (let i = 1; i < prof.length; i++) {
      const [x0, y0] = prof[i - 1];
      const [x1, y1] = prof[i];
      polys.push(quad([x0, 88, 894], [x1, 88, 894], [x1, y1 - 12, 902], [x0, y0 - 12, 902], dk("#7F978F")));
      polys.push(quad([x0, y0 - 12, 902], [x1, y1 - 12, 902], [x1, y1, 930], [x0, y0, 930], dk("#94ABA3")));
      polys.push(quad([x0, y0, 930], [x1, y1, 930], [x1, y1 - 4, 1014], [x0, y0 - 4, 1014], dk("#A8BDB6")));
    }
    items.push(item([370, 118, 950], polys, { bounds: [[222, 88, 892], [514, 134, 1016]] }));
  }

  /* ---------------------------------------------------------------- light over the table, the star outside */
  const pend = num(o, "pend", 0);
  if (pend > 0) items.push(pendant(-300, 615, 540, 150, dk("#3F6B5C")));
  const glow = (B: Basis) => {
    const star = on("star") ? project(B, [num(o, "starX", -120), num(o, "starY", 900), D + 4200]) : null;
    const tw = 0.75 + 0.25 * Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1);
    return (
      <>
        {pend > 0 ? glowAt(B, [-300, 408, 615], 120, "#FFDFA6", 0.4 * pend, `p6${u}`) : null}
        {on("cake") && num(o, "flames", 1) > 0.05 ? glowAt(B, [-300, top + 46, 615], 85, "#FFC46A", (night ? 0.42 : 0.2) * num(o, "flames", 1), `ck${u}`) : null}
        {star && on("star") ? (
          <g transform={`translate(${star.s[0]} ${star.s[1]}) scale(${(B.f / star.z) * 5.4 * tw + 0.3})`} opacity={Math.min(1, num(o, "star", 0)) * tw}>
            <circle r={26} fill="#F2C14E" opacity={0.16} />
            <circle r={13} fill={palette.mint} opacity={0.25} />
            <path d="M 0 -20 L 3.6 -3.6 L 20 0 L 3.6 3.6 L 0 20 L -3.6 3.6 L -20 0 L -3.6 -3.6 Z" fill="#FFE7A6" />
            <path d="M 0 -11 L 2.6 -2.6 L 11 0 L 2.6 2.6 L 0 11 L -2.6 2.6 L -11 0 L -2.6 -2.6 Z" fill={palette.mint} transform="rotate(45)" />
          </g>
        ) : null}
      </>
    );
  };
  return { under, items, glow };
};

/** the bedroom passage seen through the marked doorway, and the landing outside the front door: both drawn before the
 *  walls that have the holes */
export const flat6Recess = (dk: (c: string) => string, W: number): Drawable[] => {
  const L: Drawable[] = [];
  const b = -W - 260;
  L.push(quad([b, 0, -60], [-W, 0, -60], [-W, 0, 320], [b, 0, 320], dk("#8A6A4A"), { normal: [0, 1, 0] }));
  L.push(quad([b, 0, -60], [b, 0, 320], [b, 440, 320], [b, 440, -60], dk("#CDBFA2"), { normal: [1, 0, 0] }));
  L.push(quad([b, 0, 320], [-W, 0, 320], [-W, 440, 320], [b, 440, 320], dk("#BFB194"), { normal: [0, 0, -1] }));
  L.push(quad([b, 0, -60], [-W, 0, -60], [-W, 440, -60], [b, 440, -60], dk("#BFB194"), { normal: [0, 0, 1] }));
  // the bedroom door at the end of it, ajar in shade
  L.push(quad([b + 1, 0, 60], [b + 1, 0, 180], [b + 1, 400, 180], [b + 1, 400, 60], dk("#F0EADC"), { normal: [1, 0, 0] }));
  L.push({ kind: "line", a: [b + 2, 196, 166], b: [b + 2, 208, 166], stroke: dk("#C9B26B"), width: 4 });
  const r = W + 420;
  L.push(quad([W, 0, -200], [r, 0, -200], [r, 0, 760], [W, 0, 760], "#7A5A3E", { normal: [0, 1, 0] }));
  L.push(quad([W + 60, 0.5, -200], [W + 260, 0.5, -200], [W + 260, 0.5, 760], [W + 60, 0.5, 760], "#9A3F33", { normal: [0, 1, 0] }));
  L.push(quad([r, 0, -200], [r, 0, 760], [r, 540, 760], [r, 540, -200], "#D9C7A4", { normal: [-1, 0, 0] }));
  L.push(quad([W, 0, 760], [r, 0, 760], [r, 540, 760], [W, 540, 760], "#CDB894", { normal: [0, 0, -1] }));
  L.push(quad([W, 0, -200], [r, 0, -200], [r, 540, -200], [W, 540, -200], "#CDB894", { normal: [0, 0, 1] }));
  L.push({ kind: "line", a: [r - 1, 200, -200], b: [r - 1, 200, 760], stroke: "#B89F78", width: 4 });
  L.push(quad([r - 2, 300, 220], [r - 2, 300, 270], [r - 2, 340, 270], [r - 2, 340, 220], "#FFE3A8", { normal: [-1, 0, 0] }));
  return L;
};
