import React from "react";
import type { Basis, Drawable, V3 } from "../stage";
import { project } from "../stage";
import { rnd } from "./kit";

/**
 * Stars at infinity (fixed directions, so they never parallax), for a sky with no light pollution. `amount` 0..1
 * fades them in (eyes adjusting after a blackout); `milky` 0..1 adds the Milky Way, a band of faint dots arching
 * overhead along the street (z), seen when the camera tilts up.
 */
export const starDome = (t: number, amount: number, milky = 0): Drawable => ({
  kind: "custom",
  render: (B: Basis) => {
    const at = (d: V3) => project(B, [B.cam.x + d[0] * 90000, B.cam.y + d[1] * 90000, B.cam.z + d[2] * 90000]);
    const out: React.ReactNode[] = [];
    for (let i = 0; i < 260; i++) {
      const az = rnd(i, 11) * Math.PI * 2;
      const el = 0.12 + Math.asin(rnd(i, 12)) * 0.95;
      const p = at([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]);
      if (p) out.push(<circle key={`s${i}`} cx={p.s[0]} cy={p.s[1]} r={1.1 + rnd(i, 13) ** 3 * 3} fill="#FFF6E0" opacity={amount * (0.5 + 0.5 * Math.sin(t * (1.3 + rnd(i, 14) * 2) + i))} />);
    }
    if (milky > 0) {
      // the band: a great circle through the zenith, along the street and leaning a little east
      const e1: V3 = [0.28, 0, 0.96];
      const e2: V3 = [0.1, 0.99, -0.03];
      const nrm: V3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      for (let i = 0; i < 900; i++) {
        const a = 0.15 + rnd(i, 21) * (Math.PI - 0.3);
        const off = (rnd(i, 22) + rnd(i, 23) + rnd(i, 24) - 1.5) * 0.16;
        const d: V3 = [0, 1, 2].map((k) => (Math.cos(a) * e1[k] + Math.sin(a) * e2[k]) * Math.cos(off) + nrm[k] * Math.sin(off)) as V3;
        if (d[1] < 0.05) continue;
        const p = at(d);
        if (p) out.push(<circle key={`m${i}`} cx={p.s[0]} cy={p.s[1]} r={0.7 + rnd(i, 25) * 1.3} fill={rnd(i, 26) > 0.7 ? "#FFE4C2" : "#E8EEFF"} opacity={amount * milky * (0.25 + rnd(i, 27) * 0.5)} />);
      }
      // its glow: a soft continuous band (wide faint strokes along the arc, under the dots)
      const pts: string[] = [];
      for (let i = 0; i <= 40; i++) {
        const a = 0.12 + (i / 40) * (Math.PI - 0.24);
        const p = at([0, 1, 2].map((k) => Math.cos(a) * e1[k] + Math.sin(a) * e2[k]) as V3);
        if (p) pts.push(`${p.s[0].toFixed(1)},${p.s[1].toFixed(1)}`);
      }
      if (pts.length > 1)
        out.unshift(
          ...[0.16, 0.09, 0.04].map((w, j) => (
            <polyline key={`band${j}`} points={pts.join(" ")} fill="none" stroke="#B9C6E6" strokeWidth={B.f * w} strokeLinecap="round" strokeLinejoin="round" opacity={amount * milky * 0.05} />
          )),
        );
    }
    return <g>{out}</g>;
  },
});
