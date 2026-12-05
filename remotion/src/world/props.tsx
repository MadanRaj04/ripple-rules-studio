import React from "react";
import { random } from "remotion";
import { useUid } from "./uid";
import { shade, tint } from "../brand/color";
import { palette as c, wardrobe as w } from "../brand/tokens";
import type { PropKind } from "../engine/types";
import { mat } from "./palettes";

/** height of one floor of the "facade" prop (ground floor = 1, floor n spans y -n*F … -(n-1)*F) */
export const FACADE_FLOOR = 280;

/**
 * Prop library. Every prop is drawn around (0,0) = its centre (lampPost/bench/bike/tree/chair/table/fridge: base),
 * at a scale where Pip is ~300px tall. Style: flat 2–3 tones + one soft highlight, no outlines.
 * `color` tints props that take one (balloon, umbrella, boat, bus, book).
 */
export const PropShape: React.FC<{ kind: PropKind; t: number; seed?: number; color?: string; v?: number }> = ({ kind, t, seed = 0, color, v = 0 }) => {
  const u = useUid();
  switch (kind) {
    case "mug":
      return (
        <g>
          <path d="M 22 -8 q 16 0 16 12 q 0 12 -16 12" fill="none" stroke={c.creamDim} strokeWidth={6} />
          <rect x={-20} y={-24} width={42} height={48} rx={8} fill={c.cream} />
          <rect x={-20} y={-24} width={12} height={48} rx={6} fill={c.creamDim} opacity={0.6} />
          <rect x={-20} y={-6} width={42} height={9} fill={color ?? mat.ceramic} />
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
          <circle r={18} fill={mat.waterLight} opacity={0.8} />
          <circle cx={4} cy={5} r={11} fill={mat.water} opacity={0.5} />
          <circle cx={-6} cy={-6} r={5} fill={c.cream} opacity={0.75} />
        </g>
      );
    }
    case "book":
      return (
        <g>
          <rect x={-30} y={-22} width={60} height={44} rx={3} fill={c.cream} />
          <rect x={-34} y={-24} width={60} height={48} rx={4} fill={color ?? (seed % 2 ? mat.bookBlue : mat.bookGreen)} />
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
          <circle cx={-22} cy={-30} r={10} fill={mat.chrome} />
          <circle cx={22} cy={-30} r={10} fill={mat.chrome} />
          <circle r={36} fill={"#C94F4F"} />
          <circle r={28} fill={c.cream} />
          <line x1={0} y1={0} x2={0} y2={-18} stroke={c.midnight} strokeWidth={4} strokeLinecap="round" />
          <line x1={0} y1={0} x2={14} y2={0} stroke={c.midnight} strokeWidth={4} strokeLinecap="round" />
          <line x1={-20} y1={34} x2={-26} y2={44} stroke={mat.iron} strokeWidth={6} strokeLinecap="round" />
          <line x1={20} y1={34} x2={26} y2={44} stroke={mat.iron} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    }
    case "car": {
      const body = color ?? mat.carBlue;
      return (
        <g>
          <path d="M -210 0 L -200 -60 Q -190 -78 -160 -80 L -110 -80 L -70 -130 Q -60 -140 -40 -140 L 90 -140 Q 110 -140 125 -125 L 165 -80 L 195 -76 Q 215 -72 215 -50 L 215 0 Z" fill={body} />
          <path d="M -210 -20 L 215 -20 L 215 0 L -210 0 Z" fill={shade(body, 0.3)} />
          <path d="M -60 -122 L -95 -84 L 0 -84 L 0 -126 Z" fill={mat.glass} opacity={0.85} />
          <path d="M 12 -126 L 12 -84 L 140 -84 L 108 -122 Z" fill={mat.glass} opacity={0.85} />
          <path d="M -40 -122 L -54 -100" stroke={c.cream} strokeWidth={6} opacity={0.5} strokeLinecap="round" />
          <rect x={190} y={-60} width={20} height={12} rx={4} fill={c.creamGlow} />
          <rect x={-212} y={-60} width={14} height={12} rx={4} fill={c.coralLight} opacity={0.0} />
          <circle cx={-120} cy={0} r={34} fill={c.ink} />
          <circle cx={-120} cy={0} r={14} fill={mat.hubcap} />
          <circle cx={130} cy={0} r={34} fill={c.ink} />
          <circle cx={130} cy={0} r={14} fill={mat.hubcap} />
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
            <rect key={i} x={-300 + i * 100} y={-226} width={80} height={86} rx={8} fill={mat.glass} opacity={0.9} />
          ))}
          <rect x={-330} y={-130} width={660} height={14} fill={tint(body, 0.4)} />
          <rect x={300} y={-110} width={22} height={18} rx={4} fill={c.creamGlow} />
          <circle cx={-200} cy={-14} r={40} fill={c.ink} />
          <circle cx={-200} cy={-14} r={16} fill={mat.hubcap} />
          <circle cx={200} cy={-14} r={40} fill={c.ink} />
          <circle cx={200} cy={-14} r={16} fill={mat.hubcap} />
        </g>
      );
    }
    case "ball":
      return (
        <g>
          <circle r={30} fill={c.cream} />
          <circle cx={6} cy={6} r={24} fill={c.creamDim} opacity={0.5} />
          <path d="M -30 0 Q 0 -14 30 0" stroke={"#C94F4F"} strokeWidth={5} fill="none" />
          <path d="M -26 14 Q 0 2 26 14" stroke={"#C94F4F"} strokeWidth={5} fill="none" />
        </g>
      );
    case "plant":
      return (
        <g>
          <path d="M 0 -30 Q -40 -80 -30 -120 Q 0 -90 0 -30" fill={mat.foliage} />
          <path d="M 0 -30 Q 40 -70 34 -110 Q 6 -84 0 -30" fill={mat.grassLight} opacity={0.85} />
          <path d="M 0 -30 Q -6 -90 6 -140 Q 14 -90 0 -30" fill={mat.foliage} />
          <path d="M -32 -34 L 32 -34 L 24 30 L -24 30 Z" fill={mat.terracotta} />
          <path d="M -32 -34 L -16 -34 L -12 30 L -24 30 Z" fill={"#A35A3D"} />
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
          <rect x={-7} y={-520} width={14} height={520} fill={mat.iron} />
          <rect x={-16} y={-14} width={32} height={14} rx={4} fill={mat.iron} />
          <path d="M -7 -520 Q -7 -560 40 -560 L 60 -560" stroke={mat.iron} strokeWidth={12} fill="none" />
          <path d="M 40 -566 L 84 -566 L 76 -544 L 48 -544 Z" fill={"#2A2D31"} />
          <path d="M 50 -544 L 74 -544 L 170 -20 L -46 -20 Z" fill={c.creamGlow} opacity={0.07} />
          <circle cx={62} cy={-542} r={40} fill={c.creamGlow} opacity={0.12} />
          <ellipse cx={62} cy={-542} rx={18} ry={6} fill={c.creamGlow} />
        </g>
      );
    case "bench":
      // park bench seen from the front and a little from above (origin = base centre): the seat is a
      // top surface from its front edge (y -62) back to the backrest (y -80), so a figure sitting with
      // turn: 1 has a visible seat on both sides of its hips. Front-facing sitters: feet at the base line + 6.
      return (
        <g>
          <rect x={-96} y={-62} width={12} height={62} fill={mat.iron} />
          <rect x={84} y={-62} width={12} height={62} fill={mat.iron} />
          <rect x={-100} y={-128} width={10} height={50} fill={mat.iron} />
          <rect x={90} y={-128} width={10} height={50} fill={mat.iron} />
          {/* backrest planks */}
          <rect x={-112} y={-130} width={224} height={14} rx={5} fill={mat.oak} />
          <rect x={-112} y={-106} width={224} height={14} rx={5} fill={mat.oak} />
          <rect x={-112} y={-130} width={224} height={4} rx={2} fill={mat.oakLight} opacity={0.6} />
          {/* seat top, seen from above */}
          <path d="M -114 -62 L 114 -62 L 110 -82 L -110 -82 Z" fill={mat.oakLight} />
          <path d="M -110 -82 L 110 -82 L 111 -77 L -111 -77 Z" fill={mat.oakDark} opacity={0.35} />
          <line x1={-112} y1={-72} x2={112} y2={-72} stroke={mat.oakDark} strokeWidth={2} opacity={0.4} />
          {/* front edge of the seat */}
          <rect x={-114} y={-62} width={228} height={12} rx={4} fill={mat.oak} />
          <rect x={-114} y={-52} width={228} height={2} fill={mat.oakDark} opacity={0.5} />
        </g>
      );
    case "bike":
      return (
        <g stroke={mat.carBlue} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={-56} cy={-36} r={36} />
          <circle cx={56} cy={-36} r={36} />
          <path d="M -56 -36 L -16 -36 L 24 -86 L -26 -86 Z M -16 -36 L -34 -96 M 24 -86 L 56 -36 M 24 -86 L 18 -106 L 36 -110" />
        </g>
      );
    case "cat": {
      const tail = Math.sin(t * 2 + seed) * 10;
      return (
        <g>
          <ellipse cx={0} cy={-26} rx={40} ry={24} fill={mat.tabby} />
          <ellipse cx={0} cy={-16} rx={34} ry={12} fill={mat.tabbyDark} opacity={0.5} />
          <circle cx={36} cy={-52} r={20} fill={mat.tabby} />
          <path d="M 24 -66 L 26 -84 L 38 -70 Z M 40 -70 L 50 -84 L 52 -64 Z" fill={mat.tabby} />
          <path d={`M -40 -30 Q -70 -60 ${-56 + tail} -80`} stroke={mat.tabby} strokeWidth={9} fill="none" strokeLinecap="round" />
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
          <circle r={26} fill={"#FFB347"} opacity={0.55} />
          <circle r={18} fill={"#FFD27A"} opacity={0.75} />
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
          <path d="M -50 30 Q -56 -40 0 -44 Q 56 -40 50 30 Z" fill={mat.steel} />
          <path d="M -50 30 Q -56 -40 -10 -44 Q -34 -10 -30 30 Z" fill={mat.steelDark} opacity={0.5} />
          <path d="M 46 -4 Q 80 -10 86 -36" stroke={mat.steel} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M -30 -50 Q 0 -86 30 -50" stroke={mat.iron} strokeWidth={9} fill="none" strokeLinecap="round" />
          <rect x={-56} y={24} width={112} height={12} rx={6} fill={mat.iron} />
        </g>
      );
    case "fridge":
      return (
        <g>
          <rect x={-90} y={-420} width={180} height={420} rx={16} fill={mat.porcelain} />
          <rect x={-90} y={-420} width={40} height={420} rx={14} fill={mat.chrome} opacity={0.45} />
          <rect x={-90} y={-290} width={180} height={8} fill={mat.steel} />
          <rect x={56} y={-380} width={10} height={70} rx={5} fill={mat.steelDark} />
          <rect x={56} y={-250} width={10} height={90} rx={5} fill={mat.steelDark} />
          <rect x={-60} y={-370} width={38} height={46} rx={4} fill={c.cream} transform="rotate(-6 -41 -347)" />
          <circle cx={-8} cy={-352} r={10} fill={c.mint} />
        </g>
      );
    case "chair":
      return (
        <g>
          <rect x={-46} y={-110} width={92} height={14} rx={6} fill={mat.oak} />
          <rect x={30} y={-240} width={14} height={240} rx={6} fill={mat.oakDark} />
          <rect x={-40} y={-110} width={12} height={110} rx={5} fill={mat.oakDark} />
          <rect x={30} y={-230} width={14} height={90} rx={6} fill={mat.oak} />
        </g>
      );
    case "table":
      return (
        <g>
          <rect x={-200} y={-170} width={400} height={20} rx={8} fill={mat.oak} />
          <rect x={-200} y={-170} width={400} height={6} rx={3} fill={mat.oakLight} opacity={0.7} />
          <rect x={-180} y={-150} width={16} height={150} rx={6} fill={mat.oakDark} />
          <rect x={164} y={-150} width={16} height={150} rx={6} fill={mat.oakDark} />
        </g>
      );
    case "tree": {
      const sway = Math.sin(t * 0.8 + seed) * 2;
      const leaf = color ?? mat.foliage;
      return (
        <g>
          <path d="M -18 0 L -10 -230 L 10 -230 L 18 0 Z" fill={mat.bark} />
          <path d="M -4 -150 L -60 -230" stroke={mat.bark} strokeWidth={12} strokeLinecap="round" />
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
      const col = color ?? mat.foliage;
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
          <path d="M -200 -30 L -246 -106 L -214 -106 L -150 -36 Z" fill={mat.steel} />
          <rect x={-230} y={-40} width={440} height={70} rx={35} fill={body} />
          <path d="M 170 -40 Q 240 -38 250 -4 Q 240 30 170 30 Z" fill={body} />
          <path d="M 196 -26 Q 226 -24 236 -8 L 196 -8 Z" fill={mat.iron} />
          {Array.from({ length: 9 }).map((_, i) => (
            <circle key={i} cx={-150 + i * 36} cy={-14} r={7} fill={mat.glassDark} />
          ))}
          <rect x={-230} y={8} width={440} height={8} fill={c.mint} opacity={0.8} />
          <path d="M -40 10 L -130 110 L -90 110 L 40 10 Z" fill={mat.steel} />
          <path d="M -40 -30 L -100 -90 L -76 -90 L 20 -30 Z" fill={mat.steel} />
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
          <rect x={-26} y={-96} width={24} height={20} rx={4} fill={mat.glass} />
          <rect x={10} y={-96} width={24} height={20} rx={4} fill={mat.glass} />
          <rect x={4} y={-160} width={10} height={50} fill={mat.iron} />
        </g>
      );
    }
    case "cloud":
      return (
        <g fill={color ?? mat.cloud}>
          <ellipse cx={0} cy={0} rx={170} ry={46} />
          <ellipse cx={-60} cy={-24} rx={80} ry={50} />
          <ellipse cx={50} cy={-34} rx={90} ry={60} />
          <ellipse cx={20} cy={14} rx={150} ry={22} fill={mat.cloudShade} opacity={0.5} />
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
            <clipPath id={`earth${seed}${u}`}>
              <circle r={200} />
            </clipPath>
            <radialGradient id={`earthG${seed}${u}`} cx="35%" cy="30%" r="80%">
              <stop offset="0%" stopColor={"#4FA3E0"} />
              <stop offset="100%" stopColor={"#1B4F8C"} />
            </radialGradient>
          </defs>
          <circle r={226} fill={"#9ED8FF"} opacity={0.12} />
          <circle r={210} fill={"#6FB6F0"} opacity={0.3} />
          <circle r={200} fill={`url(#earthG${seed}${u})`} />
          <g clipPath={`url(#earth${seed}${u})`}>
            {Array.from({ length: 7 }).map((_, i) => {
              const a = ((i * 51 + spin) % 360) - 180;
              const x = a * 2.6;
              return <ellipse key={i} cx={x} cy={-80 + ((i * 37) % 160)} rx={70 - (i % 3) * 14} ry={40 + (i % 2) * 20} fill={"#5E9E4A"} opacity={0.75} />;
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
          <rect x={-120} y={-20} width={80} height={40} fill={"#2E4F86"} />
          <rect x={40} y={-20} width={80} height={40} fill={"#2E4F86"} />
          {[-110, -90, -70, -50, 50, 70, 90, 110].map((x) => (
            <rect key={x} x={x - 1} y={-20} width={2} height={40} fill={mat.steel} />
          ))}
          <rect x={-40} y={-4} width={80} height={8} fill={mat.steel} />
          <rect x={-26} y={-30} width={52} height={60} rx={8} fill={c.creamDim} />
          <circle cx={0} cy={-44} r={12} fill={c.cream} />
        </g>
      );
    case "rock":
      return (
        <g>
          <path d="M -60 0 L -50 -40 L -10 -64 L 40 -52 L 64 -14 L 56 0 Z" fill={mat.rock} />
          <path d="M -50 -40 L -10 -64 L 0 -30 Z" fill={mat.rockLight} />
        </g>
      );
    case "wave": {
      const ph = t * 2 + seed;
      return (
        <path
          d={`M -300 0 ${Array.from({ length: 13 })
            .map((_, i) => `Q ${-275 + i * 50} ${-20 + Math.sin(ph + i) * 8} ${-250 + i * 50} 0`)
            .join(" ")} L 350 60 L -300 60 Z`}
          fill={color ?? mat.water}
        />
      );
    }
    /* ---- props with state v (0 … 1) ---- */
    case "door": {
      // an interior door, origin = bottom centre. v = how far it is open (the leaf swings toward us)
      const open = Math.max(0, Math.min(1, v));
      const leaf = 120 * (1 - open * 0.85);
      return (
        <g>
          <rect x={-74} y={-268} width={148} height={270} rx={4} fill={mat.oakDark} />
          <rect x={-64} y={-258} width={128} height={256} fill="#2A2530" />
          <g>
            <rect x={-64} y={-258} width={leaf + 8} height={252} rx={3} fill={color ?? mat.porcelain} />
            <rect x={-56} y={-246} width={Math.max(0, leaf - 8)} height={96} rx={3} fill="#000000" opacity={0.05} />
            <rect x={-56} y={-136} width={Math.max(0, leaf - 8)} height={112} rx={3} fill="#000000" opacity={0.05} />
            {open < 0.6 ? <circle cx={-64 + leaf - 8} cy={-128} r={6} fill={mat.steelDark} /> : null}
          </g>
          {/* the gap under the door, where air leaks */}
          <rect x={-60} y={-6} width={120} height={6} fill="#141018" opacity={0.7} />
        </g>
      );
    }
    case "facade": {
      // the side of an apartment building, close up. Origin = BOTTOM-LEFT corner (the edge a climber floats
      // beside); it runs 900 px to the right. 7 floors of FACADE_FLOOR px (ground floor = 1) with a number
      // plate by the left edge of each, so "fourth floor … fifth … sixth" reads on screen, then the roof
      // parapet at y = -7 * FACADE_FLOOR. Windows are lit warm (it is dusk in EP02).
      const FH = FACADE_FLOOR;
      const W = 900;
      const top = -7 * FH;
      return (
        <g>
          <rect x={0} y={top} width={W} height={-top} fill={color ?? mat.brick} />
          {/* brick courses */}
          {Array.from({ length: Math.floor(-top / 28) }).map((_, i) => (
            <rect key={`bc${i}`} x={0} y={top + i * 28} width={W} height={2} fill={mat.brickDark} opacity={0.25} />
          ))}
          {/* the left edge catches the light, the far side falls into shade */}
          <rect x={0} y={top} width={22} height={-top} fill={c.cream} opacity={0.1} />
          <rect x={W - 160} y={top} width={160} height={-top} fill="#000000" opacity={0.12} />
          {Array.from({ length: 7 }).map((_, k) => {
            const y0 = -(k + 1) * FH; // top of floor k+1
            const lit = random(`fw${k}`) > 0.35;
            return (
              <g key={`fl${k}`}>
                {/* floor ledge */}
                <rect x={-14} y={y0 - 6} width={W + 14} height={16} fill={mat.brickDark} />
                <rect x={-14} y={y0 - 6} width={W + 14} height={4} fill={c.cream} opacity={0.18} />
                {k === 0 ? (
                  <>
                    <rect x={250} y={-230} width={130} height={230} fill="#3A2C26" />
                    <rect x={430} y={-200} width={330} height={150} fill={mat.glassDark} />
                    <rect x={430} y={-200} width={330} height={150} fill={c.creamGlow} opacity={0.35} />
                  </>
                ) : (
                  [0, 1, 2].map((j) => {
                    const on = random(`fw${k}_${j}`) > 0.4 || (lit && j === 1);
                    const wx = 180 + j * 230;
                    return (
                      <g key={j}>
                        <rect x={wx - 8} y={y0 + 62} width={156} height={160} fill={mat.brickDark} />
                        <rect x={wx} y={y0 + 70} width={140} height={144} fill={on ? "#F2C77A" : mat.glassDark} />
                        {on ? <rect x={wx} y={y0 + 70} width={140} height={144} fill={c.creamGlow} opacity={0.35} /> : null}
                        <rect x={wx + 67} y={y0 + 70} width={6} height={144} fill={mat.brickDark} />
                        <rect x={wx - 12} y={y0 + 214} width={164} height={12} fill={mat.concreteLight} />
                      </g>
                    );
                  })
                )}
                {/* floor number plate */}
                <rect x={40} y={y0 + 110} width={84} height={70} rx={10} fill="#22262B" />
                <text x={82} y={y0 + 162} textAnchor="middle" fontFamily="Space Grotesk" fontWeight={700} fontSize={50} fill={c.cream}>
                  {k + 1}
                </text>
              </g>
            );
          })}
          {/* roof parapet + a water tank on top */}
          <rect x={-20} y={top - 40} width={W + 40} height={40} fill={mat.concreteDark} />
          <rect x={-20} y={top - 40} width={W + 40} height={8} fill={c.cream} opacity={0.2} />
          <rect x={560} y={top - 200} width={150} height={150} rx={10} fill={mat.oakDark} />
          <rect x={570} y={top - 50} width={10} height={14} fill={mat.iron} />
          <rect x={690} y={top - 50} width={10} height={14} fill={mat.iron} />
        </g>
      );
    }
    case "roofDoor": {
      // rooftop stair hut with its door, origin = bottom centre. v = door open
      const open = Math.max(0, Math.min(1, v));
      const leaf = 104 * (1 - open * 0.9);
      return (
        <g>
          <rect x={-170} y={-330} width={340} height={332} fill={color ?? "#8E8278"} />
          <rect x={-170} y={-330} width={340} height={30} fill="#000000" opacity={0.15} />
          <rect x={-186} y={-348} width={372} height={24} rx={4} fill="#5E554F" />
          <rect x={-60} y={-248} width={120} height={250} fill="#1C1820" />
          <rect x={-60} y={-248} width={leaf + 16} height={250} fill="#B5543F" />
          <rect x={-60} y={-248} width={leaf + 16} height={250} fill="none" stroke="#7E3A2C" strokeWidth={4} />
          {open < 0.6 ? <circle cx={-60 + leaf} cy={-120} r={7} fill="#E8DFCF" /> : null}
          <rect x={-40} y={-300} width={80} height={30} rx={4} fill="#3DDBB0" opacity={0.75} />
        </g>
      );
    }
    case "tapeRoll":
      return (
        <g>
          <circle r={24} fill="#F2B544" />
          <circle r={11} fill={mat.oakDark} />
          <circle r={7} fill="#2A2530" />
        </g>
      );
    case "tapeStrip": {
      // a strip of tape laid from the origin to the right, v = how much of its 300 px is down
      const len = 300 * Math.max(0, Math.min(1, v));
      return <rect x={0} y={-11} width={len} height={22} rx={3} fill="#F2B544" opacity={0.92} stroke="#C98A1E" strokeWidth={2} />;
    }
    case "towel": {
      // a folded towel; v = how far it has been stuffed into the gap (flattens and slides under)
      const k = Math.max(0, Math.min(1, v));
      const h = 46 * (1 - k * 0.75);
      return (
        <g>
          <rect x={-70} y={-h} width={140} height={h} rx={12} fill={color ?? "#6FB7C9"} />
          <rect x={-70} y={-h + 8} width={140} height={6} fill="#FFFFFF" opacity={0.5} />
          <rect x={-70} y={-12} width={140} height={5} fill="#FFFFFF" opacity={0.35} />
        </g>
      );
    }
    case "coffeePot":
      return (
        <g>
          <path d="M -34 -70 L 34 -70 L 44 30 Q 44 46 28 46 L -28 46 Q -44 46 -44 30 Z" fill={mat.glass} opacity={0.85} />
          <path d="M -40 -6 L 40 -6 L 44 30 Q 44 46 28 46 L -28 46 Q -44 46 -44 30 Z" fill="#5B3A2E" />
          <rect x={-38} y={-86} width={76} height={20} rx={6} fill="#2A2530" />
          <path d="M -38 -82 L -62 -92 L -40 -66 Z" fill="#2A2530" />
          <path d="M 38 -60 q 34 0 34 34 q 0 30 -34 30" fill="none" stroke="#2A2530" strokeWidth={12} strokeLinecap="round" />
        </g>
      );
    case "toaster":
      return (
        <g>
          <rect x={-80} y={-110} width={160} height={110} rx={26} fill={mat.steel} />
          <rect x={-80} y={-110} width={50} height={110} rx={22} fill="#FFFFFF" opacity={0.25} />
          <rect x={-52} y={-112} width={104} height={12} rx={6} fill="#3A3A44" />
          <rect x={82} y={-70} width={12} height={34} rx={4} fill="#3A3A44" />
          <rect x={-80} y={-8} width={160} height={8} rx={4} fill={mat.steelDark} />
        </g>
      );
    default:
      return null;
  }
};
