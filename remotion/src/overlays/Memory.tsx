import React from "react";
import { AbsoluteFill } from "remotion";
import { fonts } from "../brand/fonts";
import { palette as c } from "../brand/tokens";
import { useUid } from "../world/uid";
import type { OverlayTime } from "./Overlays";
import { Brain, Fig, GOLD, INK, Txt, clamp, ctx, inOut, mix, out, rnd, shake, type Beats } from "./Science";

/**
 * EP04 ("What If You Remembered Everything?") — word-keyed visual boards matching Science.tsx / World.tsx.
 * Every step lands on its spoken word via `beats: Record<string, number>` (seconds since overlay start).
 * Safe layout: all key art stays between y = 130 and y = 855 (clear of top HUD/chapter bar and bottom 200px captions).
 */

type DiagProps = OverlayTime & { t: number; beats: Beats };

/* ------------------------------------------------------------ 1. MEMORY FILTER (Ebbinghaus Forgetting Curve)
 * Beats: curve (70% fade), filter (old friction softens), off (FILTER OFF -> everything jams bright red)
 */
export const MemoryFilterDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const u = useUid();
  const fade = clamp(Math.min(lt / 0.35, (life - lt) / 0.35));
  const curveP = out(k.p("curve", 0.9));
  const filterP = out(k.p("filter", 0.7));
  const offP = out(k.p("off", 0.45));
  const sh = shake(lt, k.B("off"), 14, 0.45);

  // Ebbinghaus exponential retention curve: 100% -> 30% over 24h
  const gx = 205;
  const gy = 235;
  const gw = 715;
  const gh = 455;
  const pts: string[] = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    if (u > curveP) break;
    const x = gx + u * gw;
    const normalY = gy + (1 - (0.3 + 0.7 * Math.exp(-u * 4.2))) * gh;
    const flatY = gy + 18; // 100% locked flat when filter switches OFF
    const y = mix(normalY, flatY, offP);
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }

  const cards = [
    { label: "COFFEE RECEIPT", red: false },
    { label: "RANDOM LICENSE PLATE", red: false },
    { label: "AWKWARD PAUSE", red: true },
    { label: "TRAIN COUGH", red: false },
    { label: "OLD ARGUMENT", red: true },
    { label: "ROUTE 14 · 6:30 PM", red: true },
  ];

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <radialGradient id={`mfBg${u}`} cx="50%" cy="46%" r="62%">
            <stop offset="0%" stopColor={c.indigo800} />
            <stop offset="100%" stopColor={c.midnight} />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill={`url(#mfBg${u})`} />
        <g transform={`translate(${sh} 0)`}>
          <Txt x={960} y={165} text={offP > 0.3 ? "MEMORY FILTER: OFF" : "THE FORGETTING CURVE"} size={50} color={offP > 0.3 ? c.coral : c.mint} />

          {/* Left panel: Ebbinghaus 24h curve */}
          <rect x={110} y={200} width={860} height={580} rx={26} fill={c.indigo800} stroke={offP > 0.3 ? c.coral : c.indigo400} strokeWidth={4} />
          {/* grid */}
          {[0.25, 0.5, 0.75, 1].map((r) => (
            <line key={r} x1={gx} y1={gy + gh * r} x2={gx + gw} y2={gy + gh * r} stroke={c.indigo400} strokeOpacity={0.22} strokeWidth={2} />
          ))}
          <line x1={gx} y1={gy} x2={gx} y2={gy + gh} stroke={c.creamDim} strokeWidth={4} />
          <line x1={gx} y1={gy + gh} x2={gx + gw} y2={gy + gh} stroke={c.creamDim} strokeWidth={4} />
          <text x={gx - 16} y={gy + 16} fill={c.creamDim} fontFamily={fonts.display} fontSize={22} fontWeight={700} textAnchor="end">
            100%
          </text>
          <text x={gx - 16} y={gy + gh * 0.7 + 8} fill={c.mint} fontFamily={fonts.display} fontSize={22} fontWeight={700} textAnchor="end">
            30%
          </text>
          <text x={gx + gw} y={gy + gh + 36} fill={c.creamDim} fontFamily={fonts.display} fontSize={22} fontWeight={700} textAnchor="end">
            24 HOURS
          </text>

          {/* Animated curve */}
          {pts.length > 1 ? (
            <path d={pts.join(" ")} fill="none" stroke={offP > 0.3 ? c.coral : c.mint} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          ) : null}

          <Txt
            x={540}
            y={gy + gh * 0.44}
            text={offP > 0.3 ? "0% DELETED" : "~70% DROPPED IN 24H"}
            size={40}
            color={offP > 0.3 ? c.coral : c.cream}
            o={Math.max(curveP, offP)}
          />
          <text x={540} y={755} fill={c.indigo200} fontFamily={fonts.body} fontSize={20} textAnchor="middle" fontWeight={600}>
            H. Ebbinghaus (1885) · active pruning lets daily clutter &amp; old sting fade
          </text>

          {/* Right panel: daily memories dissolving vs locked at full volume (leaves right margin for Pip) */}
          <rect x={1010} y={200} width={680} height={580} rx={26} fill={c.indigo800} stroke={offP > 0.3 ? c.coral : c.indigo400} strokeWidth={4} />
          <Txt x={1350} y={252} text={offP > 0.3 ? "STUCK AT FULL VOLUME" : "DAILY NOISE PRUNED"} size={30} color={offP > 0.3 ? c.coral : c.cream} />

          {cards.map((card, i) => {
            const y = 290 + i * 74;
            const normalOp = card.red ? mix(0.95, 0.25, filterP) : mix(0.85, 0.14, filterP);
            const cardOp = mix(normalOp, 1, offP);
            const col = offP > 0.3 && card.red ? c.coral : offP > 0.3 ? GOLD : c.indigo400;
            const pulse = offP > 0.3 && card.red ? 1 + Math.sin(t * 9 + i) * 0.02 : 1;
            return (
              <g key={card.label} transform={`translate(1350 ${y + 26}) scale(${pulse}) translate(-1350 ${-(y + 26)})`} opacity={cardOp}>
                <rect x={1048} y={y} width={604} height={56} rx={12} fill={offP > 0.3 && card.red ? "rgba(255,90,78,0.22)" : "rgba(255,255,255,0.06)"} stroke={col} strokeWidth={3} />
                <text x={1074} y={y + 36} fill={c.cream} fontFamily={fonts.display} fontSize={23} fontWeight={700} letterSpacing={1.2}>
                  {card.label}
                </text>
                <text x={1630} y={y + 36} fill={offP > 0.3 ? col : c.mint} fontFamily={fonts.display} fontSize={19} fontWeight={700} textAnchor="end">
                  {offP > 0.3 ? "LOCKED · 100%" : "FADING..."}
                </text>
              </g>
            );
          })}

          {/* Pip reacting cleanly in the right margin beside the panel */}
          <Fig x={1805} y={830} s={0.58} flip pose={offP > 0.3 ? "shock" : "think"} expr={offP > 0.3 ? "panicked" : "sideEye"} look="pip" t={t} seed={3} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 2. FAN EFFECT (Anderson 1974 + Cowan 4-Chunk Doorway)
 * Beats: chunks (4-chunk doorway), q3 (Q3 cue fires 47 memories), jam (doorway jams solid)
 */
export const FanEffectDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const u = useUid();
  const fade = clamp(Math.min(lt / 0.35, (life - lt) / 0.35));
  const chunksP = out(k.p("chunks", 0.6));
  const q3P = out(k.p("q3", 0.9));
  const jamP = out(k.p("jam", 0.5));
  const sh = shake(lt, k.B("jam"), 16, 0.55);

  const tags = ["Q3 DECK v1", "Q3 EMAIL", "Q3 PODCAST", "Q3 11.8%", "Q3 14.6%", "Q3 SLACK", "Q3 2024", "Q3 MEMO", "Q3 DRAFT", "Q3 RECEIPT", "Q3 NOTE", "Q3 AUDIT"];

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <radialGradient id={`feBg${u}`} cx="50%" cy="46%" r="62%">
            <stop offset="0%" stopColor={c.indigo800} />
            <stop offset="100%" stopColor={c.midnight} />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill={`url(#feBg${u})`} />
        <g transform={`translate(${sh} 0)`}>
          <Txt x={960} y={162} text="THE FAN EFFECT" size={54} color={jamP > 0.2 ? c.coral : c.mint} />
          <text x={960} y={200} fill={c.indigo200} fontFamily={fonts.body} fontSize={22} textAnchor="middle" fontWeight={600}>
            Anderson (1974) &amp; Cowan (2001) · more links per cue = slower retrieval
          </text>

          {/* Left: Cue trigger "Q3" */}
          <g transform={`translate(280 510) scale(${1 + Math.sin(t * 7) * 0.03 * q3P})`}>
            <circle r={115} fill={c.indigo800} stroke={q3P > 0.1 ? GOLD : c.mint} strokeWidth={8} />
            <Txt x={0} y={-8} text="CUE WORD" size={22} color={c.indigo200} />
            <Txt x={0} y={42} text='"Q3"' size={62} color={GOLD} />
          </g>

          {/* Center-Right: 4-Chunk Narrow Doorway */}
          <rect x={1150} y={248} width={60} height={185} rx={12} fill={c.indigo400} stroke={INK} strokeWidth={4} />
          <rect x={1150} y={580} width={60} height={180} rx={12} fill={c.indigo400} stroke={INK} strokeWidth={4} />
          <rect x={1145} y={433} width={70} height={147} fill="none" stroke={jamP > 0.2 ? c.coral : c.mint} strokeWidth={5} strokeDasharray="10 8" opacity={chunksP} />
          <Txt x={1180} y={232} text="WORKING MEMORY" size={26} color={c.cream} o={chunksP} />
          <Txt x={1180} y={796} text="ONLY ~4 CHUNKS FIT" size={26} color={jamP > 0.2 ? c.coral : c.mint} o={chunksP} />

          {/* 47 colliding memory cards rushing from Q3 into the 4-chunk doorway */}
          {Array.from({ length: 24 }, (_, i) => {
            const delay = (i % 12) * 0.06;
            const prog = clamp((lt - k.B("q3") - delay) / 0.75);
            const eased = out(prog);
            const laneY = 270 + ((i * 73) % 480);
            const targetX = jamP > 0.1 ? 950 + (i % 4) * 42 : 1020;
            const targetY = 445 + ((i * 37) % 145);
            const x = mix(410, targetX, eased);
            const y = mix(laneY, targetY, eased) + (jamP > 0.1 ? Math.sin(t * 28 + i) * 5 * jamP : 0);
            const rot = (rnd(i, 3) - 0.5) * (jamP > 0.1 ? 26 : 10);
            const label = tags[i % tags.length];
            const isRight = i === 4;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`} opacity={prog > 0.02 ? 0.94 : 0}>
                <rect x={-96} y={-24} width={192} height={48} rx={10} fill={isRight ? c.mint : c.indigo800} stroke={isRight ? INK : jamP > 0.2 ? c.coral : GOLD} strokeWidth={3} />
                <text x={0} y={8} fill={isRight ? INK : c.cream} fontFamily={fonts.display} fontSize={20} fontWeight={700} textAnchor="middle">
                  {label}
                </text>
              </g>
            );
          })}

          {/* Right side: Retrieval meter & Pip jammed */}
          <rect x={1310} y={280} width={500} height={470} rx={24} fill={c.indigo800} stroke={jamP > 0.2 ? c.coral : c.indigo400} strokeWidth={4} />
          <Txt x={1560} y={336} text="SPEECH OUTPUT" size={28} color={c.indigo200} />
          <Txt x={1560} y={405} text={jamP > 0.2 ? "JAMMED (47 MATCHES)" : "WAITING..."} size={34} color={jamP > 0.2 ? c.coral : c.mint} />
          {/* Progress bar */}
          <rect x={1360} y={430} width={400} height={26} rx={13} fill="rgba(255,255,255,0.1)" />
          <rect x={1360} y={430} width={400 * clamp(0.15 + q3P * 0.5 + jamP * 0.35)} height={26} rx={13} fill={jamP > 0.2 ? c.coral : GOLD} />
          <Fig x={1560} y={735} s={0.65} flip pose={jamP > 0.2 ? "brace" : "think"} expr={jamP > 0.2 ? "panicked" : "worried"} look="pip" t={t} seed={5} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 3. RAW REPLAY (HSAM + Unedited Memory Reveal)
 * Beats: hsam (<100 people), radio (kitchen radio pileup), wristband (pale blue clinic wristband)
 */
export const RawReplayDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const u = useUid();
  const fade = clamp(Math.min(lt / 0.35, (life - lt) / 0.35));
  const hsamP = out(k.p("hsam", 0.6));
  const radioP = out(k.p("radio", 0.7));
  const bandP = out(k.p("wristband", 0.7));

  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <radialGradient id={`rrBg${u}`} cx="50%" cy="46%" r="62%">
            <stop offset="0%" stopColor={c.indigo800} />
            <stop offset="100%" stopColor={c.midnight} />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill={`url(#rrBg${u})`} />
        <Txt x={960} y={160} text={radioP > 0.2 ? "UNEDITED PLAYBACK · 2 YEARS AGO" : "HYPERTHYMESIA (HSAM)"} size={48} color={bandP > 0.2 ? c.mint : GOLD} />

        {/* Left card: HSAM Brain / What Pride Kept */}
        <rect x={110} y={205} width={760} height={600} rx={26} fill={c.indigo800} stroke={c.indigo400} strokeWidth={4} />
        <Txt x={490} y={258} text={radioP > 0.2 ? "WHAT YOUR ANGER KEPT" : "< 100 VERIFIED CASES ON EARTH"} size={28} color={c.coral} />
        <g transform="translate(490 482) scale(0.8)" opacity={hsamP}>
          <Brain x={0} y={0} s={0.95} hippo={0.95} amyg={{ col: c.coral, glow: radioP > 0.2 ? 0.9 : 0.45 }} />
        </g>
        <rect x={170} y={645} width={640} height={115} rx={16} fill="rgba(255,90,78,0.16)" stroke={c.coral} strokeWidth={3} />
        <Txt x={490} y={695} text={radioP > 0.2 ? '"THEO BAILED ON MOVING DAY"' : "OLD GRIEF = PRESENT TENSE"} size={28} color={c.cream} />
        <text x={490} y={736} fill={c.indigo200} fontFamily={fonts.body} fontSize={20} textAnchor="middle" fontWeight={600}>
          {radioP > 0.2 ? "Edited story · missing the background audio" : "UC Irvine (2006) · involuntary autobiographical playback"}
        </text>

        {/* Right card: Raw Recording (Radio Alert + Pale Blue ER Wristband) */}
        <rect x={930} y={205} width={880} height={600} rx={26} fill={c.indigo800} stroke={bandP > 0.2 ? c.mint : GOLD} strokeWidth={4} opacity={Math.max(0.25, radioP)} />
        <Txt x={1370} y={258} text="RAW RECORDING · 100% FIDELITY" size={28} color={c.mint} o={radioP} />

        {/* Kitchen Radio box + live waveform */}
        <g opacity={radioP} transform={`translate(990 300)`}>
          <rect x={0} y={0} width={760} height={200} rx={18} fill="#14182D" stroke={GOLD} strokeWidth={3} />
          {/* radio speaker grille */}
          <rect x={28} y={28} width={140} height={144} rx={14} fill="#252B4A" stroke={GOLD} strokeWidth={2.5} />
          {[0, 1, 2, 3, 4].map((r) => (
            <line key={r} x1={48} y1={52 + r * 24} x2={148} y2={52 + r * 24} stroke={GOLD} strokeWidth={4} strokeLinecap="round" opacity={0.65} />
          ))}
          <text x={196} y={60} fill={GOLD} fontFamily={fonts.display} fontSize={21} fontWeight={700} letterSpacing={1.5}>
            BACKGROUND KITCHEN RADIO · 6:22 PM
          </text>
          <text x={196} y={100} fill={c.cream} fontFamily={fonts.display} fontSize={24} fontWeight={700}>
            &ldquo;3-CAR PILEUP ON 5TH AVENUE —
          </text>
          <text x={196} y={134} fill={c.mint} fontFamily={fonts.display} fontSize={23} fontWeight={700}>
            ROUTE 14 REROUTED TO GENERAL HOSPITAL&rdquo;
          </text>
          {/* animated audio bars */}
          {Array.from({ length: 18 }, (_, b) => {
            const h = 8 + Math.abs(Math.sin(t * 11 + b * 0.8)) * 22;
            return <rect key={b} x={200 + b * 28} y={182 - h} width={14} height={h} rx={4} fill={c.mint} opacity={0.8} />;
          })}
        </g>

        {/* Next morning frame: Pale blue clinic wristband under Theo's hoodie cuff */}
        <g opacity={bandP} transform={`translate(990 540)`}>
          <rect x={0} y={0} width={760} height={220} rx={18} fill="#14182D" stroke={c.mint} strokeWidth={3} />
          <text x={32} y={44} fill={c.mint} fontFamily={fonts.display} fontSize={22} fontWeight={700} letterSpacing={2}>
            NEXT MORNING · SUNDAY 9:10 AM
          </text>
          {/* stylized sleeve + wrist + glowing pale blue ER clinic wristband */}
          <g transform="translate(80 120)">
            <rect x={0} y={-34} width={220} height={68} rx={18} fill="#4E5B6E" stroke={INK} strokeWidth={4} />
            <rect x={210} y={-24} width={135} height={48} rx={14} fill="#E8BE98" stroke={INK} strokeWidth={4} />
            {/* Pale blue hospital wristband */}
            <rect x={225} y={-26} width={38} height={52} rx={6} fill="#9CE5FF" stroke="#1E6C8E" strokeWidth={3} />
            <line x1={235} y1={-12} x2={253} y2={-12} stroke="#1E6C8E" strokeWidth={3} />
            <line x1={235} y1={4} x2={253} y2={4} stroke="#1E6C8E" strokeWidth={3} />
            <circle cx={244} cy={0} r={34 + Math.sin(t * 6) * 4} fill="none" stroke="#9CE5FF" strokeWidth={3} opacity={0.75} />
          </g>
          <text x={440} y={108} fill={c.cream} fontFamily={fonts.display} fontSize={27} fontWeight={700}>
            ER CLINIC WRISTBAND
          </text>
          <text x={440} y={144} fill="#9CE5FF" fontFamily={fonts.body} fontSize={20} fontWeight={600}>
            Drove an injured passenger to ER
          </text>
          <text x={440} y={176} fill={c.indigo200} fontFamily={fonts.body} fontSize={18}>
            Never even threw it in your face.
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 4. DILEMMA MAP (5 Minutes to Nine -> wipes up into 3D street)
 * Beats: bus (Route 14 appears), choice (ONLY TIME FOR ONE), wipe (slides up revealing 3D street behind!)
 */
export const MemoryDilemmaDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const fade = clamp(Math.min(lt / 0.3, (life - lt) / 0.25));
  const busP = out(k.p("bus", 0.55));
  const choiceP = out(k.p("choice", 0.45));
  const wipeP = inOut(k.p("wipe", 0.65));

  return (
    <AbsoluteFill style={{ opacity: fade, transform: `translateY(${-wipeP * 1080}px)` }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <rect width={1920} height={1080} fill={c.midnight} />
        <Txt x={960} y={175} text="MONDAY · 8:55 AM" size={56} color={c.coral} />
        <Txt x={960} y={228} text="FIVE MINUTES TO NINE" size={30} color={c.indigo200} />

        {/* Center node: LOBBY */}
        <line x1={960} y1={520} x2={440} y2={520} stroke={GOLD} strokeWidth={8} strokeDasharray="16 12" />
        <line x1={960} y1={520} x2={1480} y2={520} stroke={c.mint} strokeWidth={8} strokeDasharray="16 12" opacity={busP} />

        {/* Left Option: BOARDROOM */}
        <g transform="translate(420 520)">
          <rect x={-230} y={-140} width={460} height={280} rx={24} fill={c.indigo800} stroke={GOLD} strokeWidth={5} />
          <Txt x={0} y={-70} text="BOARDROOM · 6F" size={34} color={GOLD} />
          <Txt x={0} y={-16} text="42-PAGE BINDER" size={28} color={c.cream} />
          <text x={0} y={38} fill={c.indigo200} fontFamily={fonts.body} fontSize={22} textAnchor="middle">
            Save the account &amp; your lease
          </text>
          <Txt x={0} y={98} text="9:00 AM SHARP" size={28} color={c.coral} />
        </g>

        {/* Right Option: ROUTE 14 BUS */}
        <g transform={`translate(1500 520) scale(${0.85 + busP * 0.15})`} opacity={busP}>
          <rect x={-230} y={-140} width={460} height={280} rx={24} fill={c.indigo800} stroke={c.mint} strokeWidth={5} />
          <Txt x={0} y={-70} text="ROUTE 14 BUS STOP" size={34} color={c.mint} />
          <Txt x={0} y={-16} text="THEO AT THE WHEEL" size={28} color={c.cream} />
          <text x={0} y={38} fill={c.indigo200} fontFamily={fonts.body} fontSize={22} textAnchor="middle">
            40 m across the rainy street
          </text>
          <Txt x={0} y={98} text="GREEN LIGHT IN 90s" size={28} color={c.mint} />
        </g>

        {/* Center You + Clock */}
        <circle cx={960} cy={520} r={96} fill={c.indigo800} stroke={c.coral} strokeWidth={8} />
        <Txt x={960} y={512} text="05:00" size={48} color={c.cream} />
        <Txt x={960} y={552} text="YOU" size={22} color={c.coral} />

        {/* Bottom Decision Banner (above 210px captions) */}
        <g opacity={choiceP} transform={`translate(960 795) scale(${0.88 + choiceP * 0.12})`}>
          <rect x={-320} y={-44} width={640} height={88} rx={18} fill={c.coral} stroke={INK} strokeWidth={5} />
          <Txt x={0} y={14} text="WHICH ONE DO YOU CHOOSE?" size={34} color={c.cream} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ 5. RIPPLE REPORT VISUAL COLUMN (right x 1410..1870)
 * Follows Lesson #58: RippleReport panel runs to x ≈ 1390, leaving a crisp 460-wide right column.
 * Beats: science (70% fade), hsam (<100 brain), vote (3 pills light up)
 */
export const ReportMemoryDiagram: React.FC<DiagProps> = ({ lt, life, t, beats }) => {
  const k = ctx(lt, t, beats);
  const u = useUid();
  const fade = clamp(Math.min(lt / 0.4, (life - lt) / 0.35));
  const sciP = out(k.p("science", 0.7));
  const hsamP = out(k.p("hsam", 0.7));
  const voteP = out(k.p("vote", 0.6));

  return (
    <AbsoluteFill style={{ opacity: fade, pointerEvents: "none" }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <linearGradient id={`rmFade${u}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={c.mint} stopOpacity={1} />
            <stop offset="100%" stopColor={c.mint} stopOpacity={0.12} />
          </linearGradient>
        </defs>
        {/* Right-hand companion column: x 1410..1860, y 120..850 */}
        <rect x={1410} y={120} width={450} height={720} rx={24} fill={c.indigo800} stroke={c.indigo400} strokeWidth={4} />
        <Txt x={1635} y={172} text="BY THE NUMBERS" size={28} color={c.mint} />

        {/* Block 1: 70% fade bar */}
        <g opacity={sciP}>
          <rect x={1445} y={205} width={380} height={145} rx={16} fill="rgba(255,255,255,0.05)" stroke={c.indigo400} strokeWidth={2.5} />
          <Txt x={1635} y={252} text="70% PRUNED IN 24H" size={28} color={c.cream} />
          <rect x={1475} y={276} width={320} height={24} rx={12} fill={`url(#rmFade${u})`} />
          <text x={1635} y={330} fill={c.indigo200} fontFamily={fonts.body} fontSize={18} textAnchor="middle">
            Ebbinghaus Forgetting Curve (1885)
          </text>
        </g>

        {/* Block 2: <100 HSAM Brain */}
        <g opacity={hsamP}>
          <rect x={1445} y={375} width={380} height={175} rx={16} fill="rgba(255,255,255,0.05)" stroke={GOLD} strokeWidth={2.5} />
          <g transform="translate(1524 466) scale(0.24)">
            <Brain x={0} y={0} s={1} hippo={0.9} amyg={{ col: GOLD, glow: 0.7 }} />
          </g>
          <Txt x={1712} y={445} text="< 100" size={42} color={GOLD} />
          <text x={1712} y={482} fill={c.cream} fontFamily={fonts.display} fontSize={19} fontWeight={700} textAnchor="middle">
            VERIFIED HSAM
          </text>
          <text x={1712} y={512} fill={c.indigo200} fontFamily={fonts.body} fontSize={16} textAnchor="middle">
            UC Irvine (2006)
          </text>
        </g>

        {/* Block 3: Pip waving to the comments */}
        <g opacity={voteP}>
          <Fig x={1635} y={825} s={0.62} pose="wave" expr="happy" look="pip" t={t} seed={9} />
          <Txt x={1635} y={608} text="VOTE BELOW!" size={30} color={c.mint} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
