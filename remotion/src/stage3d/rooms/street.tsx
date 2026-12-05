import { mix } from "../../brand/color";
import { fonts } from "../../brand/fonts";
import { NATURAL_SKY } from "../../world/palettes";
import { actorItem } from "../actor3d";
import type { Basis, Drawable, Item, V3 } from "../stage";
import { box, drawOne, floorEllipse, quad } from "../stage";
import { decal } from "./decal";
import { item, num, rnd, solid, str, type Room } from "./kit";
import { starDome } from "./sky";

/**
 * STREET (EP03 "No Sleep"): a city high street at night, in a world where nobody sleeps. The road runs along z
 * (away from the default camera), shops face it from both sides, streetlights along both kerbs, the city beyond
 * the far end. Everything is lit: every window, every sign, every lamp.
 *
 * Real proportions at 200 units = 1 m (an adult is ~356 = 1.75 m): a 7 m road, 3 m pavements, 2.8 m storeys,
 * 6.5 m streetlights every 8 m, a 12 m single-deck bus 2.5 m wide. Keep new pieces to this scale.
 *
 * Options (setProps / setKeys):
 *   power      0..1 every light in the street (1 default; 0 = the blackout). As the street goes dark the sky
 *              clears to a deep, clean navy.
 *   darkZ      the blackout as a wave: every light beyond this z is off. Key it from 16000 down to -6000 over a
 *              second and the dark rushes down the street toward the camera, block by block.
 *   flicker    0..1 the streetlights stutter (the grid straining)
 *   sky        "night" (default, a dark city sky) | "glow" (the orange light-pollution dome)
 *   stars      0..1 stars over the night sky (default 0: there are none over a lit city);  milky 0..1 the Milky Way
 *   tram       1: the tram line (rails, overhead wire) and the tram;  tramZ = z of its front (drives +z in the
 *              right lane, x 100..600). Its lights follow the power where it stands. Key tramZ with the ease
 *              that keeps speed continuous: ease "in" then "linear" then "out" (cubic: a ramp of T s covers
 *              v·T/3). Riders: camera and actor keys with `ride: "tramZ"` take z relative to its front.
 *   tramPax    0..1 share of the seated passengers still on board (they climb out: key it to 0 on a cut)
 *   tramMin    the board over the cab: minutes past 8 p.m. (59 shows "8:59", 60 shows "9:00")
 *   tramStop   1: a tram shelter on the right pavement, x 800..1010, z 1700..2300 (Pip waits at x 900, z 2000)
 *   bus        1: the night bus is in the street;  busZ = z of its front (key it with ease "linear" to drive it)
 *   busCount   a convoy: n buses, each busGap (3200) behind the one before;  busTheo = which one Theo drives (0 the
 *              lead; -1 none); busTheoSelf 0 hides him so he can be staged as an actor (x 210, z busZ - 200 -
 *              busTheo·busGap, seatY 156, ground 70)
 *   busPax     0..1 share of the passengers on board (0 = empty);  busLights 0..1 headlights, board and cabin
 *              light (0 = engine off);  busHazard 1 blinks the indicators;  busDoor 0..1 the kerb-side front door
 *              (z busZ-460..busZ-160 on x 568) folding open
 *   theoExpr   Theo's face at the wheel (default "happy")
 *   cars       n cars, alternating lanes (+z on the right at x 330, -z on the left at x -330), from carZ0 (-2400;
 *              the left lane from carZ0L) every 2700;  carDrive = distance driven;  carPull 0..1 steers them to the kerb (x ±530);
 *              hazard 1 blinks their indicators;  carLights 0..1
 *   stopSign   the letter on the stop's sign (default "T"; "N7" for the bus stop)
 *   day        0..1 daylight: a natural blue sky, nothing darkened, the streetlights' pools off (pair it with power 0
 *              so the lamps, signs and windows are unlit)
 *   homes      0..1 share of the flats' windows still lit (1 default): key it down and the city goes to bed,
 *              window by window
 *   benches    1: street benches against the shop fronts (x ±1180, seat top y 106 like the shelter's: seatY 112),
 *              at z BENCH_Z (-1400, 400, 3300, 5300, 7300) on both pavements; sitters face the road
 *   dogT0      scene time the dog sets off from z dogZ0 (default 2200) along x dogX (default -1000) at dogV per
 *              second (default -240: toward the camera). Key its walker beside it (x -900) with the same numbers.
 *   robin      1: a robin on the head of the right-hand lamp at z 1600 (head at x 500, y 1300);  sing 0..1
 *   screen     the headline on the big screen (right side; screen z 4000..5150, y 1000..1700); screenSub line 2
 *
 * Marks: road x -700..700, pavements to x ±1300 where the shopfronts stand. People walk the pavements at
 * x ±800..±1200. Right side (shop fronts face -x): COFFEE z 300..1500 (door z 900; the queue stands at x 1100
 * from z 820 back toward the camera), BAKERY z 1500..2850, the big screen building z 3900..5250.
 * Left side (fronts face +x): GYM z 750..1950, LAUNDRY z 1950..3150. Lamps at x ±760, z -3200 + 1600 n, heads
 * reaching 260 over the road. Bus lane x 60..560, driving +z; Theo sits at x 210, 200 behind the front.
 * Tram (relative to tramZ): cab -500..0 (driver at x 350), the board over the cab at -560 facing back, doors both
 * sides at -1000 and -3000 (±130), seats facing forward in rows TRAM_ROWS: left seat hip x 210, right x 490,
 * seatY 98 (floor 12). Pip's seat: right, row -1400.
 */
const KERB = 700;
const FRONT = 1300;
const STOREY = 560;
const BUS = { x0: 60, x1: 560, len: 2400, floor: 70, top: 680 };
const LAMP_H = 1300;
const LAMP_X = KERB + 60;
const ARM = 260;
const Z_NEAR = -6000;
const Z_FAR = 16000;
/** the building rows run on past both ends of the street, the same blocks facing the road, until the fog takes them
 *  (a band of towers across the far end, facing the camera, read as a wall standing in the road) */
const B_NEAR = -34000;
const B_FAR = 52000;
/** the road surface runs on far past the buildings, into the fog, both ways */
const R_NEAR = -60000;
const R_FAR = 70000;
/** the ground reaches the horizon everywhere */
const G = 90000;
/** the street benches (option benches): z of each, on both pavements at x ±1180 */
export const BENCH_Z = [-1400, 400, 3300, 5300, 7300];
/** the tram: 2.5 m wide, 3.2 m to the roof, 22 m long, a low floor (6 cm: riders walk on and off at ground 0) */
const TRAM = { x0: 100, x1: 600, floor: 12, top: 640, len: 4400 };
/** seat rows (z of the hip, relative to the front), clear of the doors at -1000 and -3000 */
export const TRAM_ROWS = [-760, -1400, -1740, -2080, -2420, -3400, -3740, -4080];
const TRAM_DOORS = [-1000, -3000];

type Bld = { z0: number; z1: number; h: number; col: string; shop?: string; sub?: string; neon?: string; inside?: "gym" | "bakery" | "coffee" | "laundry" | "shop"; tall?: boolean; far?: boolean };
const FACADES = ["#5B4A44", "#4E5A63", "#6B5E4F", "#3F4B57", "#5A5048", "#4F5B52", "#6A5446", "#465260"];

const side = (s: -1 | 1): Bld[] => {
  const fixed: Bld[] =
    s === 1
      ? [
          { z0: -3600, z1: -2250, h: 3100, col: FACADES[0], shop: "PHARMACY", neon: "#7FD1C4", inside: "shop" },
          { z0: -2250, z1: -1050, h: 4200, col: FACADES[1], shop: "NOODLES", neon: "#FF9E5E", inside: "shop" },
          { z0: -1050, z1: 300, h: 2700, col: FACADES[2], shop: "BARBER · OPEN", neon: "#F3C77A", inside: "shop" },
          { z0: 300, z1: 1500, h: 3700, col: FACADES[3], shop: "COFFEE", sub: "open all night", neon: "#FF9E5E", inside: "coffee" },
          { z0: 1500, z1: 2850, h: 2900, col: FACADES[4], shop: "BAKERY", sub: "never closes", neon: "#F3C77A", inside: "bakery" },
          { z0: 2850, z1: 3900, h: 4600, col: FACADES[5], shop: "BOOKS", neon: "#7FD1C4", inside: "shop" },
          { z0: 3900, z1: 5250, h: 5900, col: FACADES[6], tall: true },
          { z0: 5250, z1: 6450, h: 3300, col: FACADES[7], shop: "MARKET", neon: "#F3C77A", inside: "shop" },
        ]
      : [
          { z0: -3600, z1: -2400, h: 3700, col: FACADES[4], shop: "DINER", neon: "#FF9E5E", inside: "shop" },
          { z0: -2400, z1: -1200, h: 2900, col: FACADES[7], shop: "TOYS", neon: "#7FD1C4", inside: "shop" },
          { z0: -1200, z1: 0, h: 4400, col: FACADES[1], shop: "BANK", neon: "#F3C77A", inside: "shop" },
          { z0: 0, z1: 750, h: 3300, col: FACADES[5], shop: "FLOWERS", neon: "#7FD1C4", inside: "shop" },
          { z0: 750, z1: 1950, h: 4000, col: FACADES[2], shop: "GYM · 24H", neon: "#7FD1C4", inside: "gym" },
          { z0: 1950, z1: 3150, h: 3100, col: FACADES[0], shop: "LAUNDRY", neon: "#F3C77A", inside: "laundry" },
          { z0: 3150, z1: 4350, h: 5100, col: FACADES[3], shop: "OFFICES", neon: "#F3C77A", inside: "shop" },
          { z0: 4350, z1: 5550, h: 3500, col: FACADES[6], shop: "CINEMA", neon: "#FF9E5E", inside: "shop" },
          { z0: 5550, z1: 6450, h: 4200, col: FACADES[5] },
        ];
  const out = [...fixed];
  // on up the street: shops as far as Z_FAR, then plain blocks (`far`) on into the fog
  let z = 6450;
  let i = 0;
  while (z < B_FAR) {
    const k = i + (s > 0 ? 40 : 80);
    const w = 1000 + rnd(k, 1) * 800;
    const far = z >= Z_FAR;
    out.push({ z0: z, z1: z + w, h: 2600 + rnd(k, 2) * 3600, col: FACADES[(i * 3 + (s > 0 ? 1 : 4)) % FACADES.length], shop: !far && rnd(k, 3) > 0.5 ? "OPEN" : undefined, neon: ["#F3C77A", "#7FD1C4", "#FF9E5E"][i % 3], inside: far ? undefined : "shop", far });
    z += w;
    i++;
  }
  // and back down it, behind the default camera: shops to Z_NEAR, plain blocks beyond
  z = -3600;
  i = 0;
  while (z > B_NEAR) {
    const k = i + (s > 0 ? 140 : 180);
    const w = 1000 + rnd(k, 1) * 800;
    const far = z <= Z_NEAR;
    out.push({ z0: z - w, z1: z, h: 2600 + rnd(k, 2) * 3600, col: FACADES[(i * 5 + (s > 0 ? 2 : 6)) % FACADES.length], shop: !far && rnd(k, 3) > 0.4 ? "OPEN" : undefined, neon: ["#F3C77A", "#7FD1C4", "#FF9E5E"][i % 3], inside: far ? undefined : "shop", far });
    z -= w;
    i++;
  }
  return out;
};
const LEFT = side(-1);
const RIGHT = side(1);

/** what you see through a lit shop window (world units: w wide, h tall, from the top) */
const inside = (kind: Bld["inside"], w: number, h: number, t: number, seed: number, on: number): React.ReactNode => {
  // a person seen through the glass, ~1.75 m, standing on the shop floor (y = h)
  const fig = (x: number, col: string, key: string | number, bob = 0, s = 1.75) => (
    <g key={key} transform={`translate(${x} ${h + bob}) scale(${s})`} opacity={0.55 * on}>
      <circle cx={0} cy={-170} r={28} fill={col} />
      <rect x={-24} y={-140} width={48} height={90} rx={20} fill={col} />
      <rect x={-20} y={-54} width={15} height={56} rx={6} fill={col} />
      <rect x={5} y={-54} width={15} height={56} rx={6} fill={col} />
    </g>
  );
  const sil = "#3A2E2A";
  if (kind === "gym") {
    const n = Math.max(3, Math.floor(w / 280));
    return Array.from({ length: n }, (_, i) => {
      const cx = (w / n) * (i + 0.5);
      return (
        <g key={i}>
          <rect x={cx - 90} y={h - 36} width={180} height={22} rx={8} fill={sil} opacity={0.6 * on} />
          <rect x={cx + 70} y={h - 150} width={12} height={120} fill={sil} opacity={0.6 * on} />
          {fig(cx, sil, `r${i}`, -40 - Math.abs(Math.sin(t * 7 + i * 1.7)) * 14, 1.6)}
        </g>
      );
    });
  }
  if (kind === "bakery")
    return (
      <g opacity={on}>
        {[0, 1, 2].map((r) => (
          <rect key={r} x={40} y={130 + r * 100} width={w - 80} height={10} fill="#8A6142" opacity={0.8} />
        ))}
        {Array.from({ length: 24 }, (_, i) => (
          <ellipse key={i} cx={80 + (i % 8) * ((w - 160) / 7)} cy={118 + Math.floor(i / 8) * 100} rx={36} ry={16} fill={["#D9A35E", "#C78A45", "#E8BE7A"][i % 3]} />
        ))}
        {fig(w * 0.72, sil, "baker")}
      </g>
    );
  if (kind === "coffee")
    return (
      <g>
        <rect x={30} y={h - 150} width={w - 60} height={30} fill="#6B4A33" opacity={0.8 * on} />
        {[0, 1, 2, 3, 4].map((i) => fig(110 + i * ((w - 220) / 4), sil, i, Math.sin(t * 1.3 + i) * 3))}
      </g>
    );
  if (kind === "laundry") {
    const n = Math.max(3, Math.floor(w / 260));
    return (
      <g opacity={on}>
        {Array.from({ length: n }, (_, i) => {
          const x = 40 + i * ((w - 80) / n);
          const ww = (w - 80) / n - 30;
          return (
            <g key={i}>
              <rect x={x} y={h - 190} width={ww} height={180} rx={10} fill="#D8DCE0" />
              <circle cx={x + ww / 2} cy={h - 100} r={56} fill="#6E8FA6" />
              <circle cx={x + ww / 2 + Math.cos(t * 5 + i) * 20} cy={h - 100 + Math.sin(t * 5 + i) * 20} r={20} fill="#E9DCC4" />
            </g>
          );
        })}
        {fig(w - 120, sil, "l")}
      </g>
    );
  }
  return (
    <g>
      <rect x={40} y={h - 170} width={w - 80} height={20} fill="#6B4A33" opacity={0.5 * on} />
      {fig(w * (0.3 + rnd(seed, 5) * 0.4), sil, "s")}
    </g>
  );
};

export const street: Room = (o, t, u) => {
  const power0 = Math.max(0, Math.min(1, num(o, "power", 1)));
  // the blackout can roll down the street as a wave: lights beyond darkZ are off
  const darkZ = num(o, "darkZ", 1e9);
  // (once the wave has reached the near end, the blocks behind it are dark too)
  const pwr = (z: number) => (z > darkZ || darkZ <= Z_NEAR ? 0 : power0);
  // the street's overall light (how much of it is still lit), for the sky and the general darkness
  const power = power0 * Math.max(0, Math.min(1, (darkZ - Z_NEAR) / (Z_FAR - Z_NEAR)));
  const flick = num(o, "flicker", 0);
  // a stuttering grid: some frames the lamps dip (deterministic per frame)
  const fi = Math.floor(t * 30);
  const stutter = flick > 0 ? 1 - flick * (rnd(fi, 3) > 0.62 ? 0.75 : rnd(fi, 4) * 0.2) : 1;
  const glowSky = str(o, "sky", "night") === "glow";
  // the glow: a low, orange dome of light pollution, orange right up overhead (warm browns, never purple).
  // With the power off the light pollution goes and the sky clears to a deep navy.
  const lit: [string, string, string] = glowSky ? ["#6A3A24", "#A9582E", "#E8904E"] : ["#0A1130", "#1C2A52", "#6A4E48"];
  const clear: [string, string, string] = ["#03061A", "#0A1534", "#1B2A4A"];
  // daylight: a natural blue sky and nothing darkened
  const day = Math.max(0, Math.min(1, num(o, "day", 0)));
  const sky = lit.map((c, i) => mix(mix(clear[i], c, power), NATURAL_SKY.day[i], day)) as [string, string, string];
  const night = (c: string, k = 0.38) => mix(mix(c, "#0E1424", Math.min(0.9, k + (1 - power) * 0.35) * (1 - day)), "#FFF1DC", 0.14 * day);
  // an unlit window: dark at night, the sky reflected by day
  const GLASS_OFF = mix("#2A2C33", "#86A3BC", day);
  const homes = num(o, "homes", 1);

  const under: Drawable[] = [];
  // stars (only where the sky is dark): fixed directions, drawn at infinity
  const stars = num(o, "stars", 0);
  if (stars > 0) under.push(starDome(t, stars, num(o, "milky", 0)));
  // ground: the road, kerbs, pavements
  under.push(quad([-G, 0, -G], [G, 0, -G], [G, 0, G], [-G, 0, G], night("#3A3D44"), { normal: [0, 1, 0] }));
  under.push(quad([-KERB, 0.5, R_NEAR], [KERB, 0.5, R_NEAR], [KERB, 0.5, R_FAR], [-KERB, 0.5, R_FAR], night("#2B2E36"), { normal: [0, 1, 0] }));
  for (const s of [-1, 1]) {
    under.push(quad([s * KERB, 0.8, R_NEAR], [s * (KERB + 30), 0.8, R_NEAR], [s * (KERB + 30), 0.8, R_FAR], [s * KERB, 0.8, R_FAR], night("#8A8C92"), { normal: [0, 1, 0] }));
    for (let z = B_NEAR; z < B_FAR; z += 300) under.push({ kind: "line", a: [s * (KERB + 30), 0.9, z], b: [s * FRONT, 0.9, z], stroke: night("#33363D"), width: 3, opacity: 0.5 });
  }
  for (let z = B_NEAR + 100; z < B_FAR; z += 600) under.push(quad([-12, 0.9, z], [12, 0.9, z], [12, 0.9, z + 300], [-12, 0.9, z + 300], night("#C9C4B4", 0.3), { normal: [0, 1, 0] }));
  // pools of lamplight on the ground (soft: a radial gradient over each pool)
  const lampZs = Array.from({ length: 13 }, (_, i) => -3200 + i * 1600);
  for (const z of lampZs) {
    const lz = pwr(z) * stutter;
    if (lz > 0.02) for (const s of [-1, 1]) under.push({ ...floorEllipse(s * (LAMP_X - ARM), z, 560, 560, `url(#pool${u})`, lz, 1.1, 32), blend: "screen" });
  }
  // the tram line: rails set in the right lane
  const tram = num(o, "tram", 0) > 0;
  const railX = (TRAM.x0 + TRAM.x1) / 2;
  if (tram)
    for (const rx of [railX - 143, railX + 143]) {
      under.push(quad([rx - 9, 1, R_NEAR], [rx + 9, 1, R_NEAR], [rx + 9, 1, R_FAR], [rx - 9, 1, R_FAR], night("#8E9198", 0.3), { normal: [0, 1, 0] }));
      under.push(quad([rx - 22, 0.95, R_NEAR], [rx - 9, 0.95, R_NEAR], [rx - 9, 0.95, R_FAR], [rx - 22, 0.95, R_FAR], night("#24262C"), { normal: [0, 1, 0] }));
    }

  const items: Item[] = [];
  /* ---------------- buildings */
  for (const [s, list] of [[-1, LEFT], [1, RIGHT]] as [-1 | 1, Bld[]][]) {
    list.forEach((b, bi) => {
      // this building's power (the blackout wave reaches it by its middle)
      const power = pwr((b.z0 + b.z1) / 2);
      const xf = s * FRONT;
      const xb = s * (FRONT + 1600);
      // past the ends of the street the blocks fade toward the horizon colour, the further the more (the fog
      // band then takes them at the horizon); their windows thin out with the distance
      const dz = b.far ? Math.max(b.z0 - Z_FAR, Z_NEAR - b.z1, 0) : 0;
      const fade = (c: string) => (dz > 0 ? mix(c, sky[2], Math.min(0.8, dz / 28000)) : c);
      const draw: Drawable[] = [...box([Math.min(xf, xb), 0, b.z0], [Math.max(xf, xb), b.h, b.z1], fade(night(b.col)))];
      const n: V3 = [-s, 0, 0];
      const xw = xf - s * 2; // just in front of the wall
      const at = (z: number, y: number): V3 => [xw, y, z];
      // a decal along this wall, from z0 to z1 (reads left to right as seen from the road)
      const along = (z0: number, z1: number, y: number) => ({ o: s < 0 ? at(z0, y) : at(z1, y), u: [0, 0, s < 0 ? 1 : -1] as V3, w: z1 - z0 });
      // upper floors: every window lit
      const step = 400;
      const cols = Math.max(2, Math.floor((b.z1 - b.z0 - 160) / step));
      const pitch = (b.z1 - b.z0 - 160) / cols;
      for (let r = 0; 820 + r * STOREY + 300 < b.h - 200; r++)
        for (let c = 0; c < cols; c++) {
          const z0 = b.z0 + 80 + c * pitch + pitch * 0.2;
          const z1 = z0 + pitch * 0.6;
          const y0 = 820 + r * STOREY;
          const wi = bi * 131 + r * 17 + c + (s > 0 ? 7 : 0);
          const on = rnd(wi, 9) < 0.94 && rnd(wi, 10) < homes ? power : 0;
          if (dz > 0 && (on === 0 || rnd(wi, 11) < dz / 30000)) continue;
          draw.push(quad(at(z0, y0), at(z1, y0), at(z1, y0 + 300), at(z0, y0 + 300), fade(on > 0 ? mix(night(GLASS_OFF), "#FFD58A", 0.9 * on) : night(GLASS_OFF)), { normal: n }));
        }
      if (b.tall) {
        // the big screen
        const headline = str(o, "screen", "");
        const subl = str(o, "screenSub", "");
        const ad = !headline;
        const sz0 = 4000;
        const sz1 = 5150;
        draw.push(quad(at(sz0 - 30, 970), at(sz1 + 30, 970), at(sz1 + 30, 1730), at(sz0 - 30, 1730), "#111318", { normal: n }));
        const lit = power > 0.05;
        draw.push(quad(at(sz0, 1000), at(sz1, 1000), at(sz1, 1700), at(sz0, 1700), lit ? (ad ? mix("#1C4E5A", "#2F8F8A", 0.5 + 0.5 * Math.sin(t * 0.8)) : "#E9E4D8") : "#16181E", { normal: n }));
        if (lit) {
          const d = along(sz0, sz1, 1000);
          const w = d.w;
          draw.push(
            decal(`${u}scr`, d.o, d.u, w, 700, n,
              ad ? (
                <g opacity={power}>
                  <text x={w / 2} y={300} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={120} fill="#F4EBDD">WE NEVER CLOSE</text>
                  <text x={w / 2} y={430} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fontSize={60} fill="#BDE7DF">24 hours · 7 days · forever</text>
                </g>
              ) : (
                <g opacity={power}>
                  <rect x={0} y={0} width={w} height={120} fill="#C0392B" />
                  <text x={40} y={84} fontFamily={fonts.display} fontWeight={700} fontSize={66} fill="#FFFFFF" letterSpacing={5}>BREAKING</text>
                  <text x={w / 2} y={330} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={104} fill="#1C1C20">{headline}</text>
                  <text x={w / 2} y={460} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fontSize={54} fill="#2B2B2B">{subl}</text>
                </g>
              ),
            ),
          );
        }
      }
      if (b.shop || b.inside) {
        // the shopfront: a lit window (2.35 m), what's inside, the sign above
        const z0 = b.z0 + 70;
        const z1 = b.z1 - 70;
        const wy0 = 30;
        const wy1 = 500;
        draw.push(quad(at(z0, wy0), at(z1, wy0), at(z1, wy1), at(z0, wy1), mix(night(GLASS_OFF), "#FFE6B0", 0.85 * power), { normal: n }));
        const d = along(z0, z1, wy0);
        draw.push(decal(`${u}w${s < 0 ? "L" : "R"}${bi}`, d.o, d.u, d.w, wy1 - wy0, n, inside(b.inside, d.w, wy1 - wy0, t, bi, power)));
        for (const zz of [z0 + d.w / 3, z0 + (2 * d.w) / 3]) draw.push(quad(at(zz - 8, wy0), at(zz + 8, wy0), at(zz + 8, wy1), at(zz - 8, wy1), night("#24262C"), { normal: n }));
        if (b.shop) {
          draw.push(quad(at(z0, 540), at(z1, 540), at(z1, 690), at(z0, 690), night("#1E2026"), { normal: n }));
          const neon = b.neon ?? "#F3C77A";
          const on = power > 0.05;
          const sd = along(z0, z1, 540);
          draw.push(
            decal(`${u}g${s < 0 ? "L" : "R"}${bi}`, sd.o, sd.u, sd.w, 150, n, (
              <g>
                <text x={sd.w / 2} y={b.sub ? 82 : 108} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={b.sub ? 84 : 96} letterSpacing={8} fill={on ? neon : night("#5A5A5A")} style={on ? { filter: `drop-shadow(0 0 14px ${neon})` } : undefined} opacity={on ? 0.4 + 0.6 * power : 1}>
                  {b.shop}
                </text>
                {b.sub ? (
                  <text x={sd.w / 2} y={132} textAnchor="middle" fontFamily={fonts.body} fontWeight={700} fontSize={34} letterSpacing={4} fill={on ? "#F4EBDD" : night("#5A5A5A")}>{b.sub.toUpperCase()}</text>
                ) : null}
              </g>
            )),
          );
        }
      }
      items.push(item([(xf + xb) / 2, b.h / 2, (b.z0 + b.z1) / 2], draw, { bounds: [[Math.min(xf, xb), 0, b.z0], [Math.max(xf, xb), b.h, b.z1]] }));
    });
  }

  /* ---------------- streetlights */
  const robin = num(o, "robin", 0) > 0;
  const sing = num(o, "sing", 0);
  for (const z of lampZs)
    for (const s of [-1, 1]) {
      const x = s * LAMP_X;
      const hx = x - s * ARM;
      const robinHere = robin && s === 1 && z === 1600;
      const lamps = pwr(z) * stutter;
      // the pole is its own item, and the arm with the head another: one box round both would reach over the
      // road and tangle with anything driving under it (a tram, a bus) in the depth sort
      items.push(solid([x - 12, 0, z - 12], [x + 12, LAMP_H - 14, z + 12], "#2E3238"));
      if (tram && s === 1) {
        // the overhead wire hangs from the right-hand arms, over the middle of the tram lane
        const wy = LAMP_H - 150;
        items.push(item([railX, wy, z + 800], [
          { kind: "line", a: [railX, wy, z], b: [railX, wy, z + 1600], stroke: "#1E2024", width: 5 },
          { kind: "line", a: [hx, LAMP_H - 20, z], b: [railX, wy, z], stroke: "#1E2024", width: 4 },
        ], { bounds: [[railX - 4, wy - 4, z], [hx + 4, LAMP_H - 16, z + 1600]] }));
      }
      const draw: Drawable[] = [
        ...box([Math.min(x, hx) - 6, LAMP_H - 14, z - 8], [Math.max(x, hx) + 6, LAMP_H, z + 8], "#2E3238"),
        ...box([hx - 50, LAMP_H - 40, z - 26], [hx + 50, LAMP_H - 8, z + 26], "#2E3238", { bottom: true }),
        {
          kind: "bill",
          at: [hx, LAMP_H - 46, z],
          render: (sx, sy, k) =>
            lamps > 0.02 ? (
              <g>
                <circle cx={sx} cy={sy} r={300 * k} fill={`url(#lampGlow${u})`} opacity={lamps} />
                <ellipse cx={sx} cy={sy} rx={46 * k} ry={10 * k} fill="#FFF3D6" opacity={lamps} />
              </g>
            ) : null,
        },
      ];
      if (robinHere) {
        // a robin on the lamp head, singing at 3 a.m. (a robin is ~14 cm: drawn at 0.5 of these units)
        draw.push({
          kind: "bill",
          at: [hx + 20, LAMP_H - 8, z],
          render: (sx, sy, k0) => {
            const k = k0 * 0.55;
            const open = sing * (0.5 + 0.5 * Math.sin(t * 18));
            const hop = sing * Math.abs(Math.sin(t * 3)) * 2;
            return (
              <g transform={`translate(${sx} ${sy - hop * k}) scale(${k})`}>
                <path d="M 18 -12 L 36 -4 L 18 -2 Z" fill="#5A4636" />
                <ellipse cx={0} cy={-14} rx={20} ry={14} fill="#7A5A3E" />
                <ellipse cx={-4} cy={-12} rx={12} ry={10} fill="#E0683A" />
                <circle cx={-16} cy={-26} r={10} fill="#7A5A3E" />
                <circle cx={-20} cy={-25} r={6} fill="#E0683A" />
                <circle cx={-17} cy={-29} r={1.8} fill="#141414" />
                <path d={`M -25 -28 L -36 ${-27 - open * 3} L -25 -25 Z`} fill="#3A2E26" />
                <path d={`M -25 -25 L -35 ${-23 + open * 4} L -25 -23 Z`} fill="#3A2E26" />
                <line x1={-2} y1={-1} x2={-2} y2={4} stroke="#3A2E26" strokeWidth={1.5} />
                <line x1={4} y1={-1} x2={4} y2={4} stroke="#3A2E26" strokeWidth={1.5} />
                {sing > 0.05
                  ? [0, 1, 2].map((i) => {
                      const ph = (t * 0.7 + i / 3) % 1;
                      return (
                        <text key={i} x={-40 - ph * 40 + Math.sin(ph * 9 + i) * 8} y={-36 - ph * 90} fontFamily={fonts.body} fontWeight={700} fontSize={22} fill="#FBE9C9" opacity={sing * Math.sin(ph * Math.PI)}>
                          {i % 2 ? "♪" : "♫"}
                        </text>
                      );
                    })
                  : null}
              </g>
            );
          },
        });
      }
      items.push(item([(x + hx) / 2, LAMP_H - 20, z], draw, { bounds: [[Math.min(x, hx) - 50, LAMP_H - 46, z - 26], [Math.max(x, hx) + 50, LAMP_H + (robinHere ? 30 : 0), z + 26]] }));
    }

  /* ---------------- the dog (its walker is a scene actor keyed beside it) */
  if (o.dogT0 !== undefined) {
    const dogT0 = num(o, "dogT0", 0);
    if (t >= dogT0) {
      const v = num(o, "dogV", -240);
      const f = v >= 0 ? 1 : -1; // the way it faces
      const dz = num(o, "dogZ0", 2200) + (t - dogT0) * v;
      const dx = num(o, "dogX", -1000);
      const sw = Math.sin(t * 11);
      const c = "#C08A52";
      const cd = mix(c, "#000000", 0.25);
      const draw: Drawable[] = [
        floorEllipse(dx, dz, 40, 80, "#000000", 0.25, 1.2),
        // legs, swinging
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({ kind: "line", a: [dx + sx * 14, 80, dz + sz * 46] as V3, b: [dx + sx * 14, 3, dz + sz * 46 + sw * sx * sz * 16] as V3, stroke: cd, width: 12 }) as Drawable)),
        ...box([dx - 24, 66, dz - 62], [dx + 24, 116, dz + 62], c),
        // head, snout, ears (at the front)
        ...box([dx - 20, 100, dz + f * 58 - (f < 0 ? 44 : 0)], [dx + 20, 148, dz + f * 58 + (f > 0 ? 44 : 0)], c),
        ...box([dx - 11, 104, dz + f * 100 - (f < 0 ? 24 : 0)], [dx + 11, 126, dz + f * 100 + (f > 0 ? 24 : 0)], cd),
        { kind: "line", a: [dx - 18, 144, dz + f * 72], b: [dx - 24, 118, dz + f * 70], stroke: cd, width: 12 },
        { kind: "line", a: [dx + 18, 144, dz + f * 72], b: [dx + 24, 118, dz + f * 70], stroke: cd, width: 12 },
        // tail, wagging
        { kind: "line", a: [dx, 108, dz - f * 62], b: [dx + Math.sin(t * 14) * 18, 150, dz - f * 96], stroke: c, width: 10 },
      ];
      items.push(item([dx, 70, dz], draw, { bounds: [[dx - 26, 0, dz - 130], [dx + 26, 150, dz + 130]] }));
    }
  }

  /* ---------------- the night buses: a convoy (bus 0 leads at busZ, the rest follow busGap behind) */
  const busN = num(o, "bus", 0) > 0 ? Math.max(1, Math.round(num(o, "busCount", 1))) : 0;
  const theoBus = Math.round(num(o, "busTheo", 0));
  const theoDrawn = num(o, "busTheoSelf", 1) > 0;
  const busPax = Math.max(0, Math.min(1, num(o, "busPax", 1)));
  const busDoor = Math.max(0, Math.min(1, num(o, "busDoor", 0)));
  const busOn = Math.max(0, Math.min(1, num(o, "busLights", 1)));
  const busHaz = num(o, "busHazard", 0) > 0 && Math.sin(t * Math.PI * 2.8) > 0;
  for (let bi = 0; bi < busN; bi++) {
    const zf = num(o, "busZ", 0) - bi * num(o, "busGap", 3200);
    const zr = zf - BUS.len;
    const { x0, x1, floor, top } = BUS;
    const body = "#2F5D62"; // the city's teal buses
    const band = "#E9E4D8";
    const glass = mix("#3A4048", "#FFE7B8", busOn);
    // the cabin walls: lit cream, or with the engine off a dim grey lit from the street (near-black read as a hole)
    const inside = mix("#5C5852", "#D8CCB4", busOn);
    const winY0 = floor + 280;
    const winY1 = top - 70;
    const DOOR0 = zf - 460;
    const DOOR1 = zf - 160;
    const winHoles = (x: number): V3[][] => Array.from({ length: 6 }, (_, i) => {
      const w0 = zr + 120 + i * 300;
      return [[x, winY0, w0], [x, winY0, w0 + 260], [x, winY1, w0 + 260], [x, winY1, w0]] as V3[];
    });
    // real wheels: discs standing in the bus's sides (the y-z plane), a tyre 25 cm wide under the body, the hub's
    // bolts turning as it rolls (they were screen circles, so from the front they stood sideways across the road).
    // Drawn with their side of the body, after it, and only when the camera is outside that side or off an end:
    // as items of their own they lost the depth sort to the body.
    const wheels = (wx: number, side: 1 | -1): Drawable => ({
      kind: "custom",
      render: (B: Basis) => {
        const out = side < 0 ? B.cam.x < x0 : B.cam.x > x1 + 8;
        if (!out && B.cam.z < zf && B.cam.z > zr) return null;
        const parts: Drawable[] = [];
        for (const wz of [zr + 450, zf - 600]) {
          const R = 100;
          const N = 18;
          const inX = wx - side * 50;
          const ring = (xx: number, rr: number): V3[] => Array.from({ length: N }, (_, i) => [xx, R + Math.cos((i / N) * Math.PI * 2) * rr, wz + Math.sin((i / N) * Math.PI * 2) * rr] as V3);
          const outer = ring(wx, R);
          const inner = ring(inX, R);
          outer.forEach((p, i) => {
            const j = (i + 1) % N;
            const th = ((i + 0.5) / N) * Math.PI * 2;
            parts.push({ kind: "poly", pts: [p, outer[j], inner[j], inner[i]], fill: "#1B1C20", normal: [0, Math.cos(th), Math.sin(th)] });
          });
          parts.push({ kind: "poly", pts: outer, fill: "#202126", normal: [side, 0, 0] });
          parts.push({ kind: "poly", pts: ring(wx + side, R * 0.55), fill: "#8A8C92", normal: [side, 0, 0] });
          parts.push({ kind: "poly", pts: ring(wx + side * 1.5, R * 0.2), fill: "#5A5D63", normal: [side, 0, 0] });
          const spin = wz / R;
          for (let i = 0; i < 5; i++) {
            const a = spin + (i / 5) * Math.PI * 2;
            parts.push({ kind: "line", a: [wx + side * 2, R + Math.cos(a) * 22, wz + Math.sin(a) * 22], b: [wx + side * 2, R + Math.cos(a) * 24, wz + Math.sin(a) * 24], stroke: "#5A5D63", width: 5 });
          }
        }
        return <g>{parts.map((d, i) => drawOne(B, d, `wh${i}`))}</g>;
      },
    });
    // the kerb side (+x), seen from inside and from the pavement: a panel behind the door (windows, band, wheels), a
    // short one in front of it and a lintel over it. Split at the door so whoever stands in the doorway is clear of
    // every panel along z and the depth sort can place them.
    const kerb = (a: number, b: number, y0: number, y1: number, holes: V3[][], extra: Drawable[], bx = 16): Item =>
      item([x1 + 4, (y0 + y1) / 2, (a + b) / 2], [
        { kind: "poly", pts: [[x1, y0, a], [x1, y0, b], [x1, y1, b], [x1, y1, a]], holes: holes.map((h) => h.map((q) => [x1, q[1], q[2]] as V3)), fill: inside, normal: [-1, 0, 0] },
        { kind: "poly", pts: [[x1 + 8, y0, b], [x1 + 8, y0, a], [x1 + 8, y1, a], [x1 + 8, y1, b]], holes: holes.map((h) => h.map((q) => [x1 + 8, q[1], q[2]] as V3)), fill: mix(body, "#FFFFFF", 0.06), normal: [1, 0, 0] },
        ...extra,
      ], { bounds: [[x1, y0 < floor ? 0 : y0, a], [x1 + bx, y1, b]] });
    items.push(kerb(zr, DOOR0, 30, top, winHoles(x1), [
      quad([x1 + 9, floor + 150, DOOR0 - 10], [x1 + 9, floor + 150, zr], [x1 + 9, floor + 190, zr], [x1 + 9, floor + 190, DOOR0 - 10], band, { normal: [1, 0, 0] }),
      ...winHoles(x1 + 9).map((h) => quad(h[1], h[0], h[3], h[2], mix(glass, "#9FB6C2", 0.25), { normal: [1, 0, 0], opacity: 0.55 })),
      wheels(x1 + 16, 1),
    ]));
    items.push(kerb(DOOR1, zf, 30, top, [], [], 8));
    items.push(kerb(DOOR0, DOOR1, winY1, top, [], [], 8));
    // the folding front door on the kerb side: two glass leaves that swing in on their outer hinges
    {
      const ang = busDoor * 80 * (Math.PI / 180);
      const leaf = (hz: number, dz: number): Drawable => {
        const ex = x1 + 8 - Math.sin(ang) * 150;
        const ez = hz + dz * Math.cos(ang) * 150;
        return { kind: "poly", pts: [[x1 + 8, floor + 34, hz], [ex, floor + 34, ez], [ex, winY1 - 4, ez], [x1 + 8, winY1 - 4, hz]], fill: mix(body, "#9FC0CC", 0.55), stroke: "#1C2226", strokeWidth: 6, opacity: 0.9 };
      };
      items.push(item([x1 - 20, (floor + winY1) / 2, (DOOR0 + DOOR1) / 2], [leaf(DOOR0, 1), leaf(DOOR1, -1)], { bounds: [[x1 - 150, floor, DOOR0], [x1 + 10, winY1, DOOR1]] }));
    }
    // roof and floor
    // (the roof needs its inside face, the ceiling: without it the sky showed through from the door)
    items.push(item([(x0 + x1) / 2, top + 13, (zf + zr) / 2], [
      ...box([x0, top, zr], [x1 + 8, top + 26, zf], body, { top: mix(body, "#FFFFFF", 0.1) }),
      quad([x0, top - 0.5, zr], [x1 + 8, top - 0.5, zr], [x1 + 8, top - 0.5, zf], [x0, top - 0.5, zf], mix(inside, "#FFFFFF", 0.08), { normal: [0, -1, 0] }),
      ...(busOn > 0.05 ? [quad([(x0 + x1) / 2 - 16, top - 1, zr + 200], [(x0 + x1) / 2 + 16, top - 1, zr + 200], [(x0 + x1) / 2 + 16, top - 1, zf - 400], [(x0 + x1) / 2 - 16, top - 1, zf - 400], "#FFF8E6", { normal: [0, -1, 0], opacity: busOn })] : []),
    ], { bounds: [[x0, top - 1, zr], [x1 + 8, top + 26, zf]] }));
    items.push(solid([x0, 30, zr], [x1 + 8, floor, zf], mix(body, "#000000", 0.3)));
    // the inside of the road-side wall (seen through the kerb-side door and windows)
    items.push(item([x0 + 3, (floor + top) / 2, (zf + zr) / 2], [{ kind: "poly", pts: [[x0 + 3, floor, zr], [x0 + 3, floor, zf], [x0 + 3, top, zf], [x0 + 3, top, zr]], holes: winHoles(x0 + 3), fill: inside, normal: [1, 0, 0] }], { bounds: [[x0 + 2, floor, zr], [x0 + 4, top, zf]] }));
    // seats down both sides (behind the door and the driver)
    for (let i = 0; i < 6; i++) {
      const sz = zr + 200 + i * 300;
      if (sz + 130 > DOOR0 - 40) continue;
      for (const [sx0, sx1] of [[x0 + 24, x0 + 200], [x1 - 200, x1 - 24]]) {
        items.push(solid([sx0, floor, sz], [sx1, floor + 110, sz + 120], "#34404C", {}, { seat: "base" }));
        items.push(solid([sx0, floor + 110, sz], [sx1, floor + 270, sz + 26], "#3E4C5A", {}, { seat: [0, 0, -1] }));
      }
    }
    // passengers: heads and shoulders in the windows, swaying with the bus (busPax 0 = empty)
    const skins = ["#E8BE98", "#C98F66", "#9A6444", "#F3D3B8", "#6B4330", "#DDAA85"];
    const tops = ["#4A5A68", "#B4553F", "#D9B26A", "#2F4A6E", "#7C9A6E", "#E0A07A", "#3B3E44"];
    const pass: Drawable[] = [];
    for (let i = 0; i < 16; i++) {
      if (rnd(i + bi * 31, 23) >= busPax) continue;
      const pz = zr + 160 + i * ((BUS.len - 560) / 15);
      const px = x0 + 110 + rnd(i + bi * 31, 21) * (x1 - x0 - 220);
      const stand = rnd(i + bi * 31, 22) > 0.45;
      const py = floor + (stand ? 330 : 250) + Math.sin(t * 2.2 + i) * 3;
      pass.push({
        kind: "bill",
        at: [px, py, pz],
        render: (sx, sy, k) => (
          <g key={i}>
            <rect x={sx - 55 * k} y={sy + 38 * k} width={110 * k} height={170 * k} rx={40 * k} fill={tops[(i + bi) % tops.length]} />
            <circle cx={sx} cy={sy} r={44 * k} fill={skins[(i + bi) % skins.length]} />
          </g>
        ),
      });
    }
    if (pass.length) items.push(item([(x0 + x1) / 2, floor + 250, (zf + zr) / 2 - 150], pass, { bounds: [[x0 + 60, floor, zr + 80], [x1 - 60, top - 40, zf - 420]] }));
    // the driver, seated at the front left facing +z: Theo in his cap in bus `busTheo` (busTheoSelf 0: stage him as an actor)
    const tz = zf - 200;
    items.push(solid([150, floor, tz - 60], [270, floor + 80, tz + 50], "#2B2E35", {}, { seat: "base" })); // driver's seat
    if (bi !== theoBus || theoDrawn)
      items.push(actorItem({ id: `driver${bi}`, look: bi === theoBus ? "theo" : "dad", seed: 40 + bi, keys: [{ t: 0, x: 210, z: tz, yaw: 0, pose: "sit", expr: (bi === theoBus ? str(o, "theoExpr", "happy") : "calm") as never, motion: "idle" }], seatY: floor + 86, ground: floor }, t, { x: 2000, color: "#FFE7B8", strength: 0.4 * busOn }));
    // the steering wheel, low in front of him (a ring seen from the front)
    items.push(item([210, floor + 220, zf - 90], [{ kind: "bill", at: [210, floor + 220, zf - 90], render: (sx, sy, k) => <ellipse cx={sx} cy={sy} rx={52 * k} ry={22 * k} fill="none" stroke="#1C1C20" strokeWidth={10 * k} /> }], { bounds: [[150, floor + 196, zf - 100], [270, floor + 244, zf - 80]] }));
    // the road side (-x): the panel with its windows cut out and a white band
    items.push(
      item([x0, (floor + top) / 2, (zf + zr) / 2], [
        { kind: "poly", pts: [[x0, 30, zr], [x0, 30, zf], [x0, top, zf], [x0, top, zr]], holes: winHoles(x0), fill: mix(body, "#000000", 0.05), normal: [-1, 0, 0] },
        quad([x0 - 1, floor + 150, zr], [x0 - 1, floor + 150, zf - 40], [x0 - 1, floor + 190, zf - 40], [x0 - 1, floor + 190, zr], band, { normal: [-1, 0, 0] }),
        wheels(x0 - 8, -1),
      ], { bounds: [[x0 - 8, 0, zr], [x0 + 2, top, zf]] }),
    );
    const amber = (x: number, y: number, z: number): Drawable => ({ kind: "bill", at: [x, y, z], render: (sx, sy, k) => <circle cx={sx} cy={sy} r={busHaz ? 20 * k : 10 * k} fill={busHaz ? "#FFB030" : "#5A4020"} /> });
    // the front: windscreen (cut out), destination board, headlights, indicators
    items.push(
      item([(x0 + x1) / 2, (floor + top) / 2, zf], [
        { kind: "poly", pts: [[x0, 30, zf], [x1 + 8, 30, zf], [x1 + 8, top, zf], [x0, top, zf]], holes: [[[x0 + 30, floor + 200, zf], [x1 - 22, floor + 200, zf], [x1 - 22, top - 110, zf], [x0 + 30, top - 110, zf]]], fill: body, normal: [0, 0, 1] },
        { kind: "poly", pts: [[x1, floor, zf - 2], [x0, floor, zf - 2], [x0, top, zf - 2], [x1, top, zf - 2]], holes: [[[x1 - 22, floor + 200, zf - 2], [x0 + 30, floor + 200, zf - 2], [x0 + 30, top - 110, zf - 2], [x1 - 22, top - 110, zf - 2]]], fill: inside, normal: [0, 0, -1] },
        quad([x0 + 40, top - 100, zf + 1], [x1 - 30, top - 100, zf + 1], [x1 - 30, top - 20, zf + 1], [x0 + 40, top - 20, zf + 1], "#1C1C20", { normal: [0, 0, 1] }),
        decal(`${u}bus${bi}`, [x1 - 30, top - 100, zf + 2], [-1, 0, 0], x1 - x0 - 70, 80, [0, 0, 1], (
          <text x={(x1 - x0 - 70) / 2} y={58} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={48} fill={mix("#3A3020", "#FFB347", busOn)} letterSpacing={3}>{bi === theoBus ? "N7 · LAST BUS" : `N${7 - Math.min(5, busN - 1 - bi)} · HOME`}</text>
        )),
        { kind: "bill", at: [x0 + 70, floor + 90, zf + 2], render: (sx, sy, k) => <circle cx={sx} cy={sy} r={24 * k} fill={mix("#4A4A48", "#FFF3D6", busOn)} /> },
        { kind: "bill", at: [x1 - 60, floor + 90, zf + 2], render: (sx, sy, k) => <circle cx={sx} cy={sy} r={24 * k} fill={mix("#4A4A48", "#FFF3D6", busOn)} /> },
        amber(x0 + 30, floor + 150, zf + 3),
        amber(x1 - 20, floor + 150, zf + 3),
      ], { bounds: [[x0 - 10, 0, zf - 2], [x1 + 18, top, zf + 3]] }),
    );
    // the back
    items.push(
      item([(x0 + x1) / 2, (floor + top) / 2, zr], [
        // outside (the rear window cut out, with glass in it) and the lit rear wall inside
        { kind: "poly", pts: [[x1 + 8, 30, zr], [x0, 30, zr], [x0, top, zr], [x1 + 8, top, zr]], holes: [[[x1 - 30, floor + 300, zr], [x0 + 40, floor + 300, zr], [x0 + 40, top - 60, zr], [x1 - 30, top - 60, zr]]], fill: mix(body, "#000000", 0.1), normal: [0, 0, -1] },
        { kind: "poly", pts: [[x0, floor, zr + 2], [x1, floor, zr + 2], [x1, top, zr + 2], [x0, top, zr + 2]], holes: [[[x0 + 40, floor + 300, zr + 2], [x1 - 30, floor + 300, zr + 2], [x1 - 30, top - 60, zr + 2], [x0 + 40, top - 60, zr + 2]]], fill: inside, normal: [0, 0, 1] },
        quad([x1 - 30, floor + 300, zr - 1], [x0 + 40, floor + 300, zr - 1], [x0 + 40, top - 60, zr - 1], [x1 - 30, top - 60, zr - 1], mix(glass, "#C9B18A", 0.3), { opacity: 0.55 }),
        { kind: "bill", at: [x0 + 70, floor + 110, zr - 2], render: (sx, sy, k) => <circle cx={sx} cy={sy} r={22 * k} fill={mix("#5A2420", "#E0483A", busOn)} /> },
        { kind: "bill", at: [x1 - 60, floor + 110, zr - 2], render: (sx, sy, k) => <circle cx={sx} cy={sy} r={22 * k} fill={mix("#5A2420", "#E0483A", busOn)} /> },
        amber(x0 + 30, floor + 170, zr - 3),
        amber(x1 - 20, floor + 170, zr - 3),
      ], { bounds: [[x0 - 10, 0, zr - 3], [x1 + 18, top, zr + 2]] }),
    );
  }

  /* ---------------- cars, in both lanes (right lane drives +z, left -z). carDrive = how far they've driven;
     carPull 0..1 steers them over to the kerb; hazard 1 blinks every indicator */
  const carN = Math.round(num(o, "cars", 0));
  if (carN > 0) {
    const drive = num(o, "carDrive", 0);
    const pull = Math.max(0, Math.min(1, num(o, "carPull", 0)));
    const haz = num(o, "hazard", 0) > 0;
    const carOn = Math.max(0, Math.min(1, num(o, "carLights", 1)));
    const COLS = ["#4A5A68", "#CBBBA0", "#7FA89A", "#2F4A6E", "#E0A07A", "#3B3E44", "#A0522D", "#D9D4C7"];
    for (let i = 0; i < carN; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const lane = Math.floor(i / 2);
      const x = dir * (330 + 200 * pull);
      const z = (dir > 0 ? num(o, "carZ0", -2400) : num(o, "carZ0L", num(o, "carZ0", -2400) + 1300)) + lane * 2700 + rnd(i, 61) * 500 + dir * drive;
      const col = COLS[i % COLS.length];
      const fz = z + dir * 440;
      const bz = z - dir * 440;
      items.push(solid([x - 170, 46, z - 440], [x + 170, 170, z + 440], col, { top: mix(col, "#FFFFFF", 0.12) }));
      const c0 = dir > 0 ? z - 280 : z - 120;
      const c1 = dir > 0 ? z + 120 : z + 280;
      items.push(solid([x - 150, 170, c0], [x + 150, 290, c1], "#2A3440", { top: col }));
      for (const wz of [z - 270, z + 270]) items.push(solid([x - 176, 0, wz - 64], [x + 176, 96, wz + 64], "#16171B"));
      const blink = haz && Math.sin(t * Math.PI * 2.6 + i * 0.9) > 0;
      const lamp = (lx: number, ly: number, lz: number, fill: string, r: number): Drawable => ({ kind: "bill", at: [lx, ly, lz], render: (sx, sy, k) => <circle cx={sx} cy={sy} r={r * k} fill={fill} /> });
      items.push(item([x, 120, fz], [
        lamp(x - 120, 120, fz + dir * 2, mix("#4A4A48", "#FFF3D6", carOn), 22),
        lamp(x + 120, 120, fz + dir * 2, mix("#4A4A48", "#FFF3D6", carOn), 22),
        lamp(x - 160, 150, fz + dir * 2, blink ? "#FFB030" : "#5A4020", blink ? 18 : 9),
        lamp(x + 160, 150, fz + dir * 2, blink ? "#FFB030" : "#5A4020", blink ? 18 : 9),
      ], { bounds: [[x - 170, 100, Math.min(fz, fz + dir * 3)], [x + 170, 170, Math.max(fz, fz + dir * 3)]] }));
      items.push(item([x, 120, bz], [
        lamp(x - 120, 130, bz - dir * 2, mix("#5A2420", "#E0483A", carOn), 18),
        lamp(x + 120, 130, bz - dir * 2, mix("#5A2420", "#E0483A", carOn), 18),
        lamp(x - 160, 150, bz - dir * 2, blink ? "#FFB030" : "#5A4020", blink ? 18 : 9),
        lamp(x + 160, 150, bz - dir * 2, blink ? "#FFB030" : "#5A4020", blink ? 18 : 9),
      ], { bounds: [[x - 170, 100, Math.min(bz, bz - dir * 3)], [x + 170, 170, Math.max(bz, bz - dir * 3)]] }));
    }
  }

  /* ---------------- street benches against the shop fronts, both pavements */
  if (num(o, "benches", 0) > 0)
    for (const sd of [-1, 1])
      for (const bz of BENCH_Z) {
        const xa = sd * 1150;
        const xb = sd * 1210;
        const lo = Math.min(xa, xb);
        const hi = Math.max(xa, xb);
        // the seat with its legs (as items of their own the legs closed sort cycles with the sitter), and the back
        items.push(item([(lo + hi) / 2, 53, bz], [...[bz - 160, bz + 150].flatMap((lz) => box([lo + 6, 0, lz], [hi - 6, 90, lz + 10], night("#2E3238"))), ...box([lo, 90, bz - 180], [hi, 106, bz + 180], night("#6B4E36"))], { seat: "base" }));
        items.push(solid([sd > 0 ? hi - 10 : lo, 106, bz - 180], [sd > 0 ? hi : lo + 10, 250, bz + 180], night("#6B4E36"), {}, { seat: [sd, 0, 0] })); // back
      }

  /* ---------------- the tram stop: a glass shelter on the right pavement */
  if (num(o, "tramStop", 0) > 0) {
    const sp = pwr(2000);
    const z0 = 1700;
    const z1 = 2300;
    items.push(solid([800, 560, z0], [1010, 586, z1], "#3A3F46", { bottom: true })); // roof
    items.push(item([1004, 300, 2000], [
      quad([1000, 40, z0], [1000, 40, z1], [1000, 540, z1], [1000, 540, z0], "#9FB6C2", { normal: [-1, 0, 0], opacity: 0.25 }),
      quad([1008, 40, z1], [1008, 40, z0], [1008, 540, z0], [1008, 540, z1], "#9FB6C2", { normal: [1, 0, 0], opacity: 0.25 }),
    ], { bounds: [[1000, 0, z0], [1008, 560, z1]] }));
    for (const zz of [z0 + 10, z1 - 10]) items.push(solid([996, 0, zz - 8], [1012, 560, zz + 8], "#2E3238"));
    items.push(solid([930, 90, z0 + 80], [990, 106, z1 - 80], "#4A4038", {}, { seat: "base" })); // bench
    // the stop sign: a pole at the kerb end with a lit "T" board and the route
    items.push(solid([792, 0, z0 - 70], [808, 760, z0 - 54], "#2E3238"));
    items.push(item([800, 700, z0 - 62], [
      ...box([760, 620, z0 - 70], [840, 760, z0 - 54], mix("#1E2026", "#F3C77A", 0.6 * sp)),
      { kind: "bill", at: [800, 690, z0 - 72], render: (sx, sy, k) => <text x={sx} y={sy + 22 * k} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={64 * k} fill="#1C1C20">{str(o, "stopSign", "T")}</text> },
    ], { bounds: [[760, 620, z0 - 72], [840, 760, z0 - 54]] }));
  }

  /* ---------------- the tram */
  if (tram) {
    const zf = num(o, "tramZ", 0);
    const { x0, x1, floor, top, len } = TRAM;
    const zr = zf - len;
    // the tram draws from the overhead wire where it stands
    const on = pwr(zf - len / 2);
    const body = "#C98A2E"; // ochre, a cream band under the windows, a grey roof
    const cream = "#EFE4CC";
    const inner = mix("#E6D8BA", "#161B28", 0.82 * (1 - on));
    const ceil = mix("#F4EBD6", "#141926", 0.85 * (1 - on));
    const seatC = mix("#3F6B5C", "#121620", 0.6 * (1 - on));
    const winY0 = floor + 270;
    const winY1 = top - 70;
    // window and door openings, along z (relative), shared by both sides
    const opens: [number, number, number, number][] = []; // za, zb, y0, y1
    for (const d of TRAM_DOORS) opens.push([zf + d - 130, zf + d + 130, floor + 20, top - 50]);
    // windows spaced evenly along each stretch of wall between the doorways and the cab (a fixed 560 step left a
    // blank wall beside each door, and anyone walking the aisle there vanished from outside)
    {
      const ends = [zr, ...TRAM_DOORS.flatMap((d) => [zf + d - 130, zf + d + 130]).sort((p, q) => p - q), zf - 540];
      for (let i = 0; i < ends.length; i += 2) {
        const avail = ends[i + 1] - ends[i] - 60;
        const n = Math.max(1, Math.round(avail / 560));
        const w = avail / n - 60;
        for (let k = 0; k < n; k++) opens.push([ends[i] + 60 + k * (w + 60), ends[i] + 60 + k * (w + 60) + w, winY0, winY1]);
      }
    }
    // the cab's side windows
    opens.push([zf - 480, zf - 120, winY0 - 40, winY1]);
    // each side in panels between the doorways, one item each, plus a lintel over each doorway. One wall item the
    // length of the tram straddled anyone in a doorway, so the sort could not place them (and a bias to fix that
    // pushed the whole wall behind the seats: the tram lost its side).
    const doorZ = TRAM_DOORS.map((d) => zf + d).sort((p, q) => p - q);
    const segs: [number, number][] = [];
    {
      let a0 = zr;
      for (const d of doorZ) {
        segs.push([a0, d - 130]);
        a0 = d + 130;
      }
      segs.push([a0, zf]);
    }
    const wins = opens.slice(TRAM_DOORS.length);
    const glassC = on > 0.05 ? "#FFE7B8" : "#7C8CA8";
    for (const [xs, n] of [[x0, -1], [x1, 1]] as [number, 1 | -1][]) {
      for (const [a, b] of segs) {
        const ws = wins.filter(([wa, wb]) => wa >= a && wb <= b);
        const holes = ws.map(([wa, wb, y0, y1]) => [[xs, y0, wa], [xs, y0, wb], [xs, y1, wb], [xs, y1, wa]] as V3[]);
        items.push(item([xs, (floor + top) / 2, (a + b) / 2], [
          // outside: ochre with a cream band under the windows; inside: the lit cabin wall; glass in the windows
          { kind: "poly", pts: [[xs, 30, a], [xs, 30, b], [xs, top, b], [xs, top, a]], holes, fill: night(body, 0.2), normal: [n, 0, 0] },
          quad([xs + n, floor + 190, a], [xs + n, floor + 190, b], [xs + n, floor + 240, b], [xs + n, floor + 240, a], night(cream, 0.2), { normal: [n, 0, 0] }),
          { kind: "poly", pts: [[xs, 30, a], [xs, 30, b], [xs, top, b], [xs, top, a]], holes, fill: inner, normal: [-n, 0, 0] },
          ...ws.map(([wa, wb, y0, y1]) => quad([xs, y0, wa], [xs, y0, wb], [xs, y1, wb], [xs, y1, wa], glassC, { opacity: 0.1 + 0.08 * on })),
        ], { bounds: [[xs - 2, 0, a], [xs + 2, top, b]] }));
      }
      for (const d of doorZ)
        items.push(item([xs, top - 25, d], [
          quad([xs, top - 50, d - 130], [xs, top - 50, d + 130], [xs, top, d + 130], [xs, top, d - 130], night(body, 0.2), { normal: [n, 0, 0] }),
          quad([xs, top - 50, d - 130], [xs, top - 50, d + 130], [xs, top, d + 130], [xs, top, d - 130], inner, { normal: [-n, 0, 0] }),
        ], { bounds: [[xs - 2, top - 50, d - 130], [xs + 2, top, d + 130]] }));
    }
    // roof (the ceiling inside, with its strip lights), floor
    items.push(item([(x0 + x1) / 2, top + 15, zf - len / 2], [
      ...box([x0, top, zr], [x1, top + 30, zf], night("#5C6066", 0.2)),
      quad([x0, top, zr], [x1, top, zr], [x1, top, zf], [x0, top, zf], ceil, { normal: [0, -1, 0] }),
      ...(on > 0.05 ? [-1, 1].map((sx) => quad([(x0 + x1) / 2 + sx * 100 - 14, top - 1, zr + 200], [(x0 + x1) / 2 + sx * 100 + 14, top - 1, zr + 200], [(x0 + x1) / 2 + sx * 100 + 14, top - 1, zf - 600], [(x0 + x1) / 2 + sx * 100 - 14, top - 1, zf - 600], "#FFF8E6", { normal: [0, -1, 0], opacity: on })) : []),
      // the pantograph up to the wire
      { kind: "line", a: [railX - 60, top + 30, zf - 2300], b: [railX, 1000, zf - 2200], stroke: "#1E2024", width: 6 },
      { kind: "line", a: [railX + 60, top + 30, zf - 2300], b: [railX, 1000, zf - 2200], stroke: "#1E2024", width: 6 },
      { kind: "line", a: [railX, 1000, zf - 2200], b: [railX, LAMP_H - 150, zf - 2320], stroke: "#1E2024", width: 6 },
    ], { bounds: [[x0, top, zr], [x1, top + 30, zf]] }));
    items.push(solid([x0 + 3, 2, zr], [x1 - 3, floor, zf], night("#3A332D", 0.3), { top: mix("#6B5A4A", "#141822", 0.75 * (1 - on)) }));
    // seats, one solid each (base and back), facing forward
    for (const r of TRAM_ROWS)
      for (const [a, b] of [[x0 + 30, x0 + 190], [x1 - 190, x1 - 30]]) {
        items.push(solid([a, floor, zf + r - 70], [b, floor + 80, zf + r + 55], seatC, {}, { seat: "base" }));
        items.push(solid([a, floor + 80, zf + r - 92], [b, floor + 200, zf + r - 70], seatC, {}, { seat: [0, 0, -1] }));
      }
    // the passengers, seated (Pip's seat, right row -1400, is left free for the scene's Pip)
    const LOOKS = ["neighbor", "office", "jogger", "dad", "crowd", "scientist", "grandpa", "manager"] as const;
    const seats: [number, number][] = [];
    TRAM_ROWS.forEach((r, ri) => [210, 490].forEach((x, si) => {
      if (r === -1400 && x === 490) return;
      // the front row, just past the door you board by, stays empty: a passenger there, seen through the doorway,
      // was drawn over you on the step (a layering cycle with the tram's wall)
      if (r === -760) return;
      if (rnd(ri * 2 + si, 41) < 0.62) seats.push([x, r]);
    }));
    const pax = Math.round(seats.length * Math.max(0, Math.min(1, num(o, "tramPax", 1))));
    seats.slice(0, pax).forEach(([x, r], i) =>
      items.push(actorItem({ id: `tp${i}`, look: LOOKS[i % LOOKS.length], seed: 300 + i, keys: [{ t: 0, x, z: zf + r, yaw: 0, pose: "sit", expr: (["neutral", "calm", "think", "neutral"] as const)[i % 4], motion: "idle" }], seatY: floor + 86, ground: floor }, t, { x: 2000, color: "#FFE7B8", strength: 0.35 * on })),
    );
    // the driver in the cab, and the cab's back wall (glass above) with the board over it
    items.push(solid([290, floor, zf - 320], [410, floor + 80, zf - 200], "#2B2E35", {}, { seat: "base" }));
    items.push(actorItem({ id: "driver", look: "dad", seed: 77, keys: [{ t: 0, x: 350, z: zf - 260, yaw: 0, pose: "sit", expr: "calm", motion: "idle" }], seatY: floor + 86, ground: floor }, t, { x: 2000, color: "#FFE7B8", strength: 0.3 * on }));
    const cz = zf - 520;
    items.push(item([(x0 + x1) / 2, (floor + top) / 2, cz], [
      { kind: "poly", pts: [[x0, floor, cz], [x1, floor, cz], [x1, top, cz], [x0, top, cz]], holes: [[[x0 + 40, floor + 300, cz], [x1 - 40, floor + 300, cz], [x1 - 40, top - 170, cz], [x0 + 40, top - 170, cz]]], fill: inner, normal: [0, 0, -1] },
    ], { bounds: [[x0, floor, cz - 2], [x1, top, cz]] }));
    const min = Math.floor(num(o, "tramMin", 50));
    const clock = `${8 + Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
    const bw = 300;
    items.push(item([(x0 + x1) / 2, top - 110, cz - 6], [
      ...box([(x0 + x1) / 2 - bw / 2 - 10, top - 160, cz - 14], [(x0 + x1) / 2 + bw / 2 + 10, top - 50, cz - 4], "#16171B"),
      ...(on > 0.05
        ? [decal(`${u}tram`, [(x0 + x1) / 2 - bw / 2, top - 150, cz - 15], [1, 0, 0], bw, 90, [0, 0, -1], (
            <g opacity={on}>
              <text x={10} y={36} fontFamily={fonts.body} fontWeight={700} fontSize={24} fill="#FFB347" letterSpacing={2}>NEXT: ELM ROAD</text>
              <text x={bw - 10} y={78} textAnchor="end" fontFamily={fonts.display} fontWeight={700} fontSize={56} fill="#FFB347">{clock}</text>
            </g>
          ))]
        : []),
    ], { bounds: [[(x0 + x1) / 2 - bw / 2 - 10, top - 160, cz - 16], [(x0 + x1) / 2 + bw / 2 + 10, top - 50, cz - 4]] }));
    // the front: windscreen, the route board, headlights; the back
    items.push(item([(x0 + x1) / 2, (floor + top) / 2, zf], [
      { kind: "poly", pts: [[x0, 30, zf], [x1, 30, zf], [x1, top, zf], [x0, top, zf]], holes: [[[x0 + 40, floor + 230, zf], [x1 - 40, floor + 230, zf], [x1 - 40, top - 110, zf], [x0 + 40, top - 110, zf]]], fill: night(body, 0.2), normal: [0, 0, 1] },
      { kind: "poly", pts: [[x1, 30, zf - 2], [x0, 30, zf - 2], [x0, top, zf - 2], [x1, top, zf - 2]], holes: [[[x1 - 40, floor + 230, zf - 2], [x0 + 40, floor + 230, zf - 2], [x0 + 40, top - 110, zf - 2], [x1 - 40, top - 110, zf - 2]]], fill: inner, normal: [0, 0, -1] },
      quad([x0 + 40, floor + 230, zf + 0.5], [x1 - 40, floor + 230, zf + 0.5], [x1 - 40, top - 110, zf + 0.5], [x0 + 40, top - 110, zf + 0.5], on > 0.05 ? "#FFE7B8" : "#7C8CA8", { opacity: 0.16 }),
      quad([x0 + 50, top - 100, zf + 1], [x1 - 50, top - 100, zf + 1], [x1 - 50, top - 20, zf + 1], [x0 + 50, top - 20, zf + 1], "#1C1C20", { normal: [0, 0, 1] }),
      ...(on > 0.05
        ? [
            decal(`${u}tramF`, [x1 - 50, top - 100, zf + 2], [-1, 0, 0], x1 - x0 - 100, 80, [0, 0, 1], (
              <text x={(x1 - x0 - 100) / 2} y={58} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={46} fill="#FFB347" opacity={on} letterSpacing={3}>3 · HARBOUR</text>
            )),
            { kind: "bill", at: [x0 + 70, floor + 110, zf + 2], render: (sx: number, sy: number, k: number) => <circle cx={sx} cy={sy} r={26 * k} fill="#FFF3D6" opacity={on} /> } as Drawable,
            { kind: "bill", at: [x1 - 70, floor + 110, zf + 2], render: (sx: number, sy: number, k: number) => <circle cx={sx} cy={sy} r={26 * k} fill="#FFF3D6" opacity={on} /> } as Drawable,
          ]
        : []),
    ], { bounds: [[x0 - 3, 0, zf - 2], [x1 + 3, top, zf + 3]] }));
    const xm = (x0 + x1) / 2;
    const rearWin = (a: number, b: number): V3[] => [[b, floor + 300, zr], [a, floor + 300, zr], [a, top - 110, zr], [b, top - 110, zr]];
    items.push(item([(x0 + x1) / 2, (floor + top) / 2, zr], [
      // inside: the rear wall, lit
      { kind: "poly", pts: [[x0, 30, zr + 2], [x1, 30, zr + 2], [x1, top, zr + 2], [x0, top, zr + 2]], holes: [rearWin(x0 + 50, xm - 15), rearWin(xm + 15, x1 - 50)].map((h) => h.map((q) => [q[0], q[1], zr + 2] as V3)), fill: inner, normal: [0, 0, 1] },
      { kind: "poly", pts: [[x1, 30, zr], [x0, 30, zr], [x0, top, zr], [x1, top, zr]], holes: [rearWin(x0 + 50, xm - 15), rearWin(xm + 15, x1 - 50)], fill: night(body, 0.25), normal: [0, 0, -1] },
      ...[rearWin(x0 + 50, xm - 15), rearWin(xm + 15, x1 - 50)].map((h) => ({ kind: "poly", pts: h.map((q) => [q[0], q[1], zr - 1] as V3), fill: on > 0.05 ? "#FFE7B8" : "#7C8CA8", opacity: 0.22 + 0.1 * on, normal: [0, 0, -1] }) as Drawable),
      quad([x1, floor + 190, zr - 1], [x0, floor + 190, zr - 1], [x0, floor + 240, zr - 1], [x1, floor + 240, zr - 1], night(cream, 0.2), { normal: [0, 0, -1] }),
      quad([x1, 30, zr - 1.5], [x0, 30, zr - 1.5], [x0, 70, zr - 1.5], [x1, 70, zr - 1.5], night("#2B2E35", 0.2), { normal: [0, 0, -1] }),
      quad([xm + 70, top - 90, zr - 1.5], [xm - 70, top - 90, zr - 1.5], [xm - 70, top - 30, zr - 1.5], [xm + 70, top - 30, zr - 1.5], "#1C1C20", { normal: [0, 0, -1] }),
      { kind: "bill", at: [xm, top - 60, zr - 3], render: (sx, sy, k) => <text x={sx} y={sy + 16 * k} textAnchor="middle" fontFamily={fonts.display} fontWeight={700} fontSize={44 * k} fill={on > 0.05 ? "#FFB347" : "#4A3A20"}>3</text> },
      { kind: "bill", at: [x0 + 70, floor + 110, zr - 2], render: (sx, sy, k) => <circle cx={sx} cy={sy} r={22 * k} fill={on > 0.05 ? "#E0483A" : "#4A2020"} /> },
      { kind: "bill", at: [x1 - 70, floor + 110, zr - 2], render: (sx, sy, k) => <circle cx={sx} cy={sy} r={22 * k} fill={on > 0.05 ? "#E0483A" : "#4A2020"} /> },
    ], { bounds: [[x0 - 3, 0, zr - 3], [x1 + 3, top, zr + 2]] }));
    // its light spilling onto the road either side
    if (on > 0.05)
      for (const sx of [x0 - 260, x1 + 260]) under.push({ ...floorEllipse(sx, zf - len / 2, 300, len / 2, `url(#pool${u})`, on * 0.8, 1.2, 32), blend: "screen" });
  }

  return {
    sky,
    under,
    items,
    // the road and the ground run on to the horizon; fog takes them before they end
    fog: { color: sky[2], start: 15000, end: 45000 },
    lamp: { at: [LAMP_X - ARM, LAMP_H, 900], color: "#FFD9A0", strength: 0.55 * power * (1 - day) },
    defs: (
      <>
        <radialGradient id={`lampGlow${u}`}>
          <stop offset="0%" stopColor="#FFE2A8" stopOpacity={0.55} />
          <stop offset="45%" stopColor="#FFC777" stopOpacity={0.16} />
          <stop offset="100%" stopColor="#FFC777" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`pool${u}`}>
          <stop offset="0%" stopColor="#FFC777" stopOpacity={0.32} />
          <stop offset="60%" stopColor="#FFC777" stopOpacity={0.1} />
          <stop offset="100%" stopColor="#FFC777" stopOpacity={0} />
        </radialGradient>
      </>
    ),
  };
};
