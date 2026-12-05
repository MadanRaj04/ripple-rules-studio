import React from "react";
import type { Basis, Drawable, V3 } from "../stage";
import { project } from "../stage";

/**
 * Text or a drawing laid flat on a wall: `o` is its bottom-left corner in the world, `u` runs along its width
 * (length w), up is +y (height h). The SVG children use local coordinates (world units) 0..w across, 0..h down
 * from the top.
 *
 * SVG has no perspective transform, only affine. One affine map for a wide decal seen at a steep angle drifts
 * badly (a laundry's washing machines showed up in the gym window next door), so the decal is cut into vertical
 * strips, each mapped by its own affine from its own projected corners and clipped to its width.
 */
export const decal = (id: string, o: V3, u: V3, w: number, h: number, normal: V3, children: React.ReactNode): Drawable => ({
  kind: "custom",
  render: (B: Basis) => {
    const c: V3 = [o[0] + u[0] * 0.5 * w, o[1] + h / 2, o[2] + u[2] * 0.5 * w];
    const view = [c[0] - B.cam.x, c[1] - B.cam.y, c[2] - B.cam.z];
    if (normal[0] * view[0] + normal[1] * view[1] + normal[2] * view[2] >= 0) return null;
    const P = (x: number, y: number) => project(B, [o[0] + u[0] * x, o[1] + h - y, o[2] + u[2] * x]);
    // strips ~50 wide: fine enough that letters don't break at the seams (each strip's bottom edge is only
    // approximately where its neighbour's is)
    const n = Math.max(1, Math.min(32, Math.ceil(w / 50)));
    const out: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) {
      const x0 = (w / n) * i;
      const x1 = (w / n) * (i + 1);
      const T = P(x0, 0);
      const R = P(x1, 0);
      const L = P(x0, h);
      if (!T || !R || !L) continue;
      const sw = x1 - x0;
      const a = (R.s[0] - T.s[0]) / sw;
      const b = (R.s[1] - T.s[1]) / sw;
      const cc = (L.s[0] - T.s[0]) / h;
      const d = (L.s[1] - T.s[1]) / h;
      // local x maps to the strip: shift so x0 sits at T
      const e = T.s[0] - a * x0;
      const f = T.s[1] - b * x0;
      out.push(
        <g key={i} transform={`matrix(${a} ${b} ${cc} ${d} ${e} ${f})`}>
          <clipPath id={`${id}_${i}`}>
            <rect x={x0 - 0.6} y={-2} width={sw + 1.2} height={h + 4} />
          </clipPath>
          <g clipPath={`url(#${id}_${i})`}>{children}</g>
        </g>,
      );
    }
    return <g>{out}</g>;
  },
});

