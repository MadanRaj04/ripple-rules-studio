import React from "react";
import { shade, tint } from "../brand/color";
import { palette as c, wardrobe as w } from "../brand/tokens";
import type { PropKind } from "../engine/types";

/**
 * Prop library. Every prop is drawn around (0,0) = its centre (lampPost/bench/bike/tree/chair/table/fridge: base),
 * at a scale where Pip is ~300px tall. Style: flat 2–3 tones + one soft highlight, no outlines.
 * `color` tints props that take one (balloon, umbrella, boat, bus, book).
 */
export const PropShape: React.FC<{ kind: PropKind; t: number; seed?: number; color?: string }> = ({ kind, t, seed = 0, color }) => {
  switch (kind) {
    case "mug":
      return (
        <g>
          <path d="M 22 -8 q 16 0 16 12 q 0 12 -16 12" fill="none" stroke={c.creamDim} strokeWidth={6} />
          <rect x={-20} y={-24} width={42} height={48} rx={8} fill={c.cream} />
          <rect x={-20} y={-24} width={12} height={48} rx={6} fill={c.creamDim} opacity={0.6} />
          <rect x={-20} y={-6} width={42} height={9} fill={color ?? c.indigo300} />
        </g>
      );
    case "coffeeBlob": {
      const wv = Math.sin(t * 5 + seed) * 0.12;
      return (
        <g transform={`scale(${1 + wv} ${1 - wv})`}>
          <circle r={14} fill="#A98572" />
          <circle cx={3} cy={4} r={9} fill="#8C6A5A" />
          <circle cx={-4} cy={-5} r={4} fill={c.cream} opacity={0.5} />
        </g>
      );
    }
    case "water": {
      const wv = Math.sin(t * 4 + seed) * 0.14;
      return (
        <g transform={`scale(${1 + wv} ${1 - wv})`}>
          <circle r={18} fill={c.indigo200} opacity={0.8} />
          <circle cx={4} cy={5} r={11} fill={c.indigo300} opacity={0.5} />
          <circle cx={-6} cy={-6} r={5} fill={c.cream} opacity={0.75} />
        </g>
      );
    }
    case "book":
      return (
        <g>
          <rect x={-30} y={-22} width={60} height={44} rx={3} fill={c.cream} />
          <rect x={-34} y={-24} width={60} height={48} rx={4} fill={color ?? (seed % 2 ? c.indigo400 : c.mintDeep)} />
          <rect x={-34} y={-24} width={10} height={48} rx={3} fill="#000" opacity={0.15} />
          <rect x={-20} y={-12} width={30} height={5} rx={2} fill={c.cream} opacity={0.7} />
        </g>
      );
    case "pillow":
      return (
        <g>
          <rect x={-70} y={-26} width={140} height={52} rx={26} fill={c.cream} />
          <path d="M -56 10 Q 0 24 56 10" stroke={c.creamDim} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    case "alarm": {
      const ring = Math.sin(t * 40) * 4;
      return (
        <g transform={`rotate(${ring})`}>
          <circle cx={-22} cy={-30} r={10} fill={c.indigo300} />
          <circle cx={22} cy={-30} r={10} fill={c.indigo300} />
          <circle r={36} fill={c.indigo400} />
          <circle r={28} fill={c.cream} />
          <line x1={0} y1={0} x2={0} y2={-18} stroke={c.midnight} strokeWidth={4} strokeLinecap="round" />
          <line x1={0} y1={0} x2={14} y2={0} stroke={c.midnight} strokeWidth={4} strokeLinecap="round" />
          <line x1={-20} y1={34} x2={-26} y2={44} stroke={c.indigo300} strokeWidth={6} strokeLinecap="round" />
          <line x1={20} y1={34} x2={26} y2={44} stroke={c.indigo300} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    }
    case "car": {
      const body = color ?? c.indigo400;
      return (
        <g>
          <path d="M -210 0 L -200 -60 Q -190 -78 -160 -80 L -110 -80 L -70 -130 Q -60 -140 -40 -140 L 90 -140 Q 110 -140 125 -125 L 165 -80 L 195 -76 Q 215 -72 215 -50 L 215 0 Z" fill={body} />
          <path d="M -210 -20 L 215 -20 L 215 0 L -210 0 Z" fill={shade(body, 0.3)} />
          <path d="M -60 -122 L -95 -84 L 0 -84 L 0 -126 Z" fill={c.indigo200} opacity={0.85} />
          <path d="M 12 -126 L 12 -84 L 140 -84 L 108 -122 Z" fill={c.indigo200} opacity={0.85} />
          <path d="M -40 -122 L -54 -100" stroke={c.cream} strokeWidth={6} opacity={0.5} strokeLinecap="round" />
          <rect x={190} y={-60} width={20} height={12} rx={4} fill={c.creamGlow} />
          <rect x={-212} y={-60} width={14} height={12} rx={4} fill={c.coralLight} opacity={0.0} />
          <circle cx={-120} cy={0} r={34} fill={c.ink} />
          <circle cx={-120} cy={0} r={14} fill={c.indigo300} />
          <circle cx={130} cy={0} r={34} fill={c.ink} />
          <circle cx={130} cy={0} r={14} fill={c.indigo300} />
        </g>
      );
    }
    case "bus": {
      const body = color ?? w.mustard;
      return (
        <g>
          <rect x={-330} y={-250} width={660} height={230} rx={26} fill={body} />
          <rect x={-330} y={-70} width={660} height={50} rx={10} fill={shade(body, 0.3)} />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x={-300 + i * 100} y={-226} width={80} height={86} rx={8} fill={c.indigo200} opacity={0.9} />
          ))}
          <rect x={-330} y={-130} width={660} height={14} fill={tint(body, 0.4)} />
          <rect x={300} y={-110} width={22} height={18} rx={4} fill={c.creamGlow} />
          <circle cx={-200} cy={-14} r={40} fill={c.ink} />
          <circle cx={-200} cy={-14} r={16} fill={c.indigo300} />
          <circle cx={200} cy={-14} r={40} fill={c.ink} />
          <circle cx={200} cy={-14} r={16} fill={c.indigo300} />
        </g>
      );
    }
    case "ball":
      return (
        <g>
          <circle r={30} fill={c.cream} />
          <circle cx={6} cy={6} r={24} fill={c.creamDim} opacity={0.5} />
          <path d="M -30 0 Q 0 -14 30 0" stroke={c.indigo400} strokeWidth={5} fill="none" />
          <path d="M -26 14 Q 0 2 26 14" stroke={c.indigo400} strokeWidth={5} fill="none" />
        </g>
      );
    case "plant":
      return (
        <g>
          <path d="M 0 -30 Q -40 -80 -30 -120 Q 0 -90 0 -30" fill={c.mintDeep} />
          <path d="M 0 -30 Q 40 -70 34 -110 Q 6 -84 0 -30" fill={c.mint} opacity={0.85} />
          <path d="M 0 -30 Q -6 -90 6 -140 Q 14 -90 0 -30" fill={c.mintDeep} />
          <path d="M -32 -34 L 32 -34 L 24 30 L -24 30 Z" fill={c.indigo400} />
          <path d="M -32 -34 L -16 -34 L -12 30 L -24 30 Z" fill={c.indigo500} />
        </g>
      );
    case "bird": {
      const f = Math.sin(t * 14 + seed) * 18;
      return <path d={`M -26 ${-f} Q -12 -4 0 2 Q 12 -4 26 ${-f}`} stroke={color ?? c.ink} strokeWidth={5} fill="none" strokeLinecap="round" />;
    }
    case "phone":
      return (
        <g>
          <rect x={-18} y={-32} width={36} height={64} rx={7} fill={c.ink} />
          <rect x={-14} y={-26} width={28} height={50} rx={4} fill={c.mint} opacity={0.85} />
          <rect x={-10} y={-20} width={20} height={4} rx={2} fill={c.cream} opacity={0.7} />
        </g>
      );
    case "lampPost":
      return (
        <g>
          <rect x={-7} y={-520} width={14} height={520} fill={c.indigo800} />
          <rect x={-16} y={-14} width={32} height={14} rx={4} fill={c.indigo800} />
          <path d="M -7 -520 Q -7 -560 40 -560 L 60 -560" stroke={c.indigo800} strokeWidth={12} fill="none" />
          <path d="M 40 -566 L 84 -566 L 76 -544 L 48 -544 Z" fill={c.indigo900} />
          <path d="M 50 -544 L 74 -544 L 170 -20 L -46 -20 Z" fill={c.creamGlow} opacity={0.07} />
          <circle cx={62} cy={-542} r={40} fill={c.creamGlow} opacity={0.12} />
          <ellipse cx={62} cy={-542} rx={18} ry={6} fill={c.creamGlow} />
        </g>
      );
    case "bench":
      return (
        <g>
          <rect x={-110} y={-62} width={220} height={14} rx={6} fill={c.indigo500} />
          <rect x={-110} y={-100} width={220} height={14} rx={6} fill={c.indigo500} />
          <rect x={-110} y={-100} width={220} height={5} rx={2} fill={c.indigo300} opacity={0.6} />
          <rect x={-96} y={-62} width={12} height={62} fill={c.indigo800} />
          <rect x={84} y={-62} width={12} height={62} fill={c.indigo800} />
        </g>
      );
    case "bike":
      return (
        <g stroke={c.indigo200} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={-56} cy={-36} r={36} />
          <circle cx={56} cy={-36} r={36} />
          <path d="M -56 -36 L -16 -36 L 24 -86 L -26 -86 Z M -16 -36 L -34 -96 M 24 -86 L 56 -36 M 24 -86 L 18 -106 L 36 -110" />
        </g>
      );
    case "cat": {
      const tail = Math.sin(t * 2 + seed) * 10;
      return (
        <g>
          <ellipse cx={0} cy={-26} rx={40} ry={24} fill={c.indigo300} />
          <ellipse cx={0} cy={-16} rx={34} ry={12} fill={c.indigo400} opacity={0.5} />
          <circle cx={36} cy={-52} r={20} fill={c.indigo300} />
          <path d="M 24 -66 L 26 -84 L 38 -70 Z M 40 -70 L 50 -84 L 52 -64 Z" fill={c.indigo300} />
          <path d={`M -40 -30 Q -70 -60 ${-56 + tail} -80`} stroke={c.indigo300} strokeWidth={9} fill="none" strokeLinecap="round" />
          <circle cx={42} cy={-54} r={3.5} fill={c.midnight} />
          <circle cx={50} cy={-52} r={3} fill={c.midnight} />
        </g>
      );
    }
    case "dog": {
      const tail = Math.sin(t * 10 + seed) * 18;
      return (
        <g>
          <path d={`M -50 -50 Q -70 -70 ${-66 + tail * 0.4} ${-92 + Math.abs(tail) * 0.3}`} stroke={w.sand} strokeWidth={9} fill="none" strokeLinecap="round" />
          <rect x={-50} y={-72} width={90} height={42} rx={21} fill={w.sand} />
          <rect x={-42} y={-38} width={12} height={38} rx={6} fill={shade(w.sand, 0.2)} />
          <rect x={22} y={-38} width={12} height={38} rx={6} fill={shade(w.sand, 0.2)} />
          <rect x={-30} y={-38} width={12} height={38} rx={6} fill={w.sand} />
          <rect x={34} y={-38} width={12} height={38} rx={6} fill={w.sand} />
          <circle cx={50} cy={-84} r={24} fill={w.sand} />
          <ellipse cx={72} cy={-78} rx={14} ry={10} fill={tint(w.sand, 0.3)} />
          <circle cx={84} cy={-80} r={5} fill={c.ink} />
          <ellipse cx={40} cy={-86} rx={9} ry={18} fill={shade(w.sand, 0.3)} transform="rotate(20 40 -86)" />
          <circle cx={56} cy={-90} r={3.5} fill={c.ink} />
          <rect x={30} y={-66} width={30} height={7} rx={3} fill={c.mint} />
        </g>
      );
    }
    case "fish": {
      const wag = Math.sin(t * 8 + seed) * 10;
      const col = color ?? w.teal;
      return (
        <g>
          <path d={`M -30 0 L ${-52} ${-16 + wag * 0.4} L ${-52} ${16 + wag * 0.4} Z`} fill={shade(col, 0.2)} />
          <ellipse cx={0} cy={0} rx={34} ry={18} fill={col} />
          <ellipse cx={4} cy={6} rx={26} ry={9} fill={tint(col, 0.35)} opacity={0.6} />
          <circle cx={20} cy={-4} r={4} fill={c.ink} />
          <circle cx={21} cy={-5} r={1.4} fill={c.cream} />
        </g>
      );
    }
    case "flame": {
      // a zero-g candle flame: a sphere, not a teardrop
      const pulse = 1 + Math.sin(t * 6 + seed) * 0.05;
      return (
        <g transform={`scale(${pulse})`}>
          <circle r={42} fill={c.sun} opacity={0.14} />
          <circle r={26} fill={c.indigo200} opacity={0.55} />
          <circle r={18} fill={c.indigo100} opacity={0.75} />
          <circle r={9} fill={c.cream} />
          <rect x={-6} y={30} width={12} height={70} rx={4} fill={c.cream} />
          <rect x={-1.5} y={18} width={3} height={14} fill={c.ink} />
        </g>
      );
    }
    case "toast":
      return (
        <g>
          <path d="M -34 34 L -34 -14 Q -40 -40 -14 -40 Q 0 -50 14 -40 Q 40 -40 34 -14 L 34 34 Z" fill={w.sand} />
          <path d="M -26 28 L -26 -10 Q -30 -30 -10 -30 Q 0 -38 10 -30 Q 30 -30 26 -10 L 26 28 Z" fill={tint(w.sand, 0.45)} />
        </g>
      );
    case "cereal":
      return (
        <g>
          {Array.from({ length: 9 }).map((_, i) => {
            const a = (i / 9) * Math.PI * 2 + seed;
            const r = 20 + (i % 3) * 16;
            const x = Math.cos(a + t * 0.3) * r;
            const y = Math.sin(a + t * 0.3) * r * 0.7;
            return <circle key={i} cx={x} cy={y} r={8} fill="none" stroke={w.mustard} strokeWidth={6} />;
          })}
        </g>
      );
    case "kettle":
      return (
        <g>
          <path d="M -50 30 Q -56 -40 0 -44 Q 56 -40 50 30 Z" fill={c.indigo300} />
          <path d="M -50 30 Q -56 -40 -10 -44 Q -34 -10 -30 30 Z" fill={c.indigo400} opacity={0.5} />
          <path d="M 46 -4 Q 80 -10 86 -36" stroke={c.indigo300} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M -30 -50 Q 0 -86 30 -50" stroke={c.indigo500} strokeWidth={9} fill="none" strokeLinecap="round" />
          <rect x={-56} y={24} width={112} height={12} rx={6} fill={c.indigo500} />
        </g>
      );
    case "fridge":
      return (
        <g>
          <rect x={-90} y={-420} width={180} height={420} rx={16} fill={c.indigo200} />
          <rect x={-90} y={-420} width={40} height={420} rx={14} fill={c.indigo300} opacity={0.45} />
          <rect x={-90} y={-290} width={180} height={8} fill={c.indigo400} />
          <rect x={56} y={-380} width={10} height={70} rx={5} fill={c.indigo500} />
          <rect x={56} y={-250} width={10} height={90} rx={5} fill={c.indigo500} />
          <rect x={-60} y={-370} width={38} height={46} rx={4} fill={c.cream} transform="rotate(-6 -41 -347)" />
          <circle cx={-8} cy={-352} r={10} fill={c.mint} />
        </g>
      );
    case "chair":
      return (
        <g>
          <rect x={-46} y={-110} width={92} height={14} rx={6} fill={c.indigo400} />
          <rect x={30} y={-240} width={14} height={240} rx={6} fill={c.indigo500} />
          <rect x={-40} y={-110} width={12} height={110} rx={5} fill={c.indigo500} />
          <rect x={30} y={-230} width={14} height={90} rx={6} fill={c.indigo400} />
        </g>
      );
    case "table":
      return (
        <g>
          <rect x={-200} y={-170} width={400} height={20} rx={8} fill={c.indigo400} />
          <rect x={-200} y={-170} width={400} height={6} rx={3} fill={c.indigo300} opacity={0.7} />
          <rect x={-180} y={-150} width={16} height={150} rx={6} fill={c.indigo600} />
          <rect x={164} y={-150} width={16} height={150} rx={6} fill={c.indigo600} />
        </g>
      );
    case "tree": {
      const sway = Math.sin(t * 0.8 + seed) * 2;
      const leaf = color ?? c.mintDeep;
      return (
        <g>
          <path d="M -18 0 L -10 -230 L 10 -230 L 18 0 Z" fill={c.indigo700} />
          <path d="M -4 -150 L -60 -230" stroke={c.indigo700} strokeWidth={12} strokeLinecap="round" />
          <g transform={`rotate(${sway} 0 -230)`}>
            <circle cx={-70} cy={-260} r={80} fill={shade(leaf, 0.35)} />
            <circle cx={70} cy={-270} r={86} fill={shade(leaf, 0.3)} />
            <circle cx={0} cy={-330} r={104} fill={shade(leaf, 0.15)} />
            <circle cx={-30} cy={-360} r={60} fill={leaf} opacity={0.75} />
            <circle cx={-46} cy={-380} r={26} fill={tint(leaf, 0.3)} opacity={0.6} />
          </g>
        </g>
      );
    }
    case "leaf": {
      const col = color ?? c.mintDeep;
      return (
        <g transform={`rotate(${Math.sin(t * 2 + seed) * 30})`}>
          <path d="M -16 0 Q 0 -14 16 0 Q 0 14 -16 0 Z" fill={col} />
          <path d="M -14 0 L 14 0" stroke={shade(col, 0.3)} strokeWidth={2} />
        </g>
      );
    }
    case "umbrella": {
      const col = color ?? w.teal;
      return (
        <g>
          <path d="M -110 0 Q -110 -100 0 -100 Q 110 -100 110 0 Q 92 -16 74 0 Q 56 -16 37 0 Q 18 -16 0 0 Q -18 -16 -37 0 Q -56 -16 -74 0 Q -92 -16 -110 0 Z" fill={col} />
          <path d="M 0 -100 Q 40 -60 37 0 Q 18 -16 0 0 Z" fill={tint(col, 0.25)} opacity={0.7} />
          <path d="M 0 -100 L 0 120 q 0 22 -22 22" stroke={c.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      );
    }
    case "balloon": {
      const col = color ?? c.mint;
      const sw = Math.sin(t * 1.4 + seed) * 6;
      return (
        <g>
          <path d={`M 0 52 Q ${sw} 90 ${-sw} 130 Q ${sw} 170 0 200`} stroke={c.creamDim} strokeWidth={3} fill="none" />
          <ellipse cx={0} cy={0} rx={42} ry={52} fill={col} />
          <ellipse cx={-14} cy={-18} rx={10} ry={16} fill={c.cream} opacity={0.45} />
          <path d="M -6 52 L 6 52 L 0 60 Z" fill={col} />
        </g>
      );
    }
    case "plane": {
      const body = color ?? c.cream;
      return (
        <g>
          <path d="M -200 -30 L -246 -106 L -214 -106 L -150 -36 Z" fill={c.indigo300} />
          <rect x={-230} y={-40} width={440} height={70} rx={35} fill={body} />
          <path d="M 170 -40 Q 240 -38 250 -4 Q 240 30 170 30 Z" fill={body} />
          <path d="M 196 -26 Q 226 -24 236 -8 L 196 -8 Z" fill={c.indigo500} />
          {Array.from({ length: 9 }).map((_, i) => (
            <circle key={i} cx={-150 + i * 36} cy={-14} r={7} fill={c.indigo400} />
          ))}
          <rect x={-230} y={8} width={440} height={8} fill={c.mint} opacity={0.8} />
          <path d="M -40 10 L -130 110 L -90 110 L 40 10 Z" fill={c.indigo200} />
          <path d="M -40 -30 L -100 -90 L -76 -90 L 20 -30 Z" fill={c.indigo300} />
        </g>
      );
    }
    case "boat": {
      const col = color ?? w.slate;
      return (
        <g>
          <path d="M -150 -40 L 150 -40 L 110 30 L -110 30 Z" fill={col} />
          <path d="M -150 -40 L 150 -40 L 144 -28 L -144 -28 Z" fill={tint(col, 0.35)} />
          <rect x={-40} y={-110} width={90} height={70} rx={8} fill={c.cream} />
          <rect x={-26} y={-96} width={24} height={20} rx={4} fill={c.indigo300} />
          <rect x={10} y={-96} width={24} height={20} rx={4} fill={c.indigo300} />
          <rect x={4} y={-160} width={10} height={50} fill={c.indigo700} />
        </g>
      );
    }
    case "cloud":
      return (
        <g fill={color ?? c.indigo100}>
          <ellipse cx={0} cy={0} rx={170} ry={46} />
          <ellipse cx={-60} cy={-24} rx={80} ry={50} />
          <ellipse cx={50} cy={-34} rx={90} ry={60} />
          <ellipse cx={20} cy={14} rx={150} ry={22} fill={c.indigo200} opacity={0.5} />
        </g>
      );
    case "moon":
      return (
        <g>
          <circle r={110} fill={c.cream} opacity={0.08} />
          <circle r={80} fill={c.creamDim} />
          <circle cx={-14} cy={-12} r={70} fill={c.cream} opacity={0.6} />
          <circle cx={-26} cy={-20} r={14} fill={c.creamDim} />
          <circle cx={22} cy={18} r={20} fill={c.creamDim} />
          <circle cx={30} cy={-34} r={9} fill={c.creamDim} />
        </g>
      );
    case "earth": {
      const spin = (t * 8 + seed * 40) % 360;
      return (
        <g>
          <defs>
            <clipPath id={`earth${seed}`}>
              <circle r={200} />
            </clipPath>
            <radialGradient id={`earthG${seed}`} cx="35%" cy="30%" r="80%">
              <stop offset="0%" stopColor={c.indigo300} />
              <stop offset="100%" stopColor={c.indigo600} />
            </radialGradient>
          </defs>
          <circle r={226} fill={c.mint} opacity={0.12} />
          <circle r={210} fill={c.skyGlow} opacity={0.3} />
          <circle r={200} fill={`url(#earthG${seed})`} />
          <g clipPath={`url(#earth${seed})`}>
            {Array.from({ length: 7 }).map((_, i) => {
              const a = ((i * 51 + spin) % 360) - 180;
              const x = a * 2.6;
              return <ellipse key={i} cx={x} cy={-80 + ((i * 37) % 160)} rx={70 - (i % 3) * 14} ry={40 + (i % 2) * 20} fill={c.mintDeep} opacity={0.75} />;
            })}
            {Array.from({ length: 5 }).map((_, i) => {
              const a = ((i * 73 + spin * 1.4) % 360) - 180;
              return <ellipse key={`c${i}`} cx={a * 2.4} cy={-120 + i * 60} rx={60} ry={10} fill={c.cream} opacity={0.5} />;
            })}
            <circle cx={90} cy={90} r={220} fill={c.ink} opacity={0.35} />
          </g>
        </g>
      );
    }
    case "satellite":
      return (
        <g>
          <rect x={-120} y={-20} width={80} height={40} fill={c.indigo400} />
          <rect x={40} y={-20} width={80} height={40} fill={c.indigo400} />
          {[-110, -90, -70, -50, 50, 70, 90, 110].map((x) => (
            <rect key={x} x={x - 1} y={-20} width={2} height={40} fill={c.indigo200} />
          ))}
          <rect x={-40} y={-4} width={80} height={8} fill={c.indigo300} />
          <rect x={-26} y={-30} width={52} height={60} rx={8} fill={c.creamDim} />
          <circle cx={0} cy={-44} r={12} fill={c.cream} />
        </g>
      );
    case "rock":
      return (
        <g>
          <path d="M -60 0 L -50 -40 L -10 -64 L 40 -52 L 64 -14 L 56 0 Z" fill={c.indigo500} />
          <path d="M -50 -40 L -10 -64 L 0 -30 Z" fill={c.indigo400} />
        </g>
      );
    case "wave": {
      const ph = t * 2 + seed;
      return (
        <path
          d={`M -300 0 ${Array.from({ length: 13 })
            .map((_, i) => `Q ${-275 + i * 50} ${-20 + Math.sin(ph + i) * 8} ${-250 + i * 50} 0`)
            .join(" ")} L 350 60 L -300 60 Z`}
          fill={color ?? c.indigo400}
        />
      );
    }
    default:
      return null;
  }
};
