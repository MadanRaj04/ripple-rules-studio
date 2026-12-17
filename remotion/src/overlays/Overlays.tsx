import React from "react";
import { useUid } from "../world/uid";
import { Easing } from "remotion";
import { fonts } from "../brand/fonts";
import { channel, palette as c } from "../brand/tokens";
import { LogoMark } from "../brand/Logo";
import { StickFigure } from "../character/StickFigure";
import { POSES } from "../character/rig";

/**
 * OVERLAYS — screen-space graphics. Each takes `lt` = seconds since the overlay
 * started and `life` = seconds until it ends, so they can animate in AND out.
 */

const out = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.45, 0, 0.25, 1);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const fadeIO = (lt: number, life: number, f = 0.35) => clamp(Math.min(lt / f, (life - lt) / f));

const shadow = "0 3px 0 rgba(18,17,42,0.55), 0 0 24px rgba(18,17,42,0.55)";

export type OverlayTime = { lt: number; life: number };

/* ------------------------------------------------------------------ HUD */

export const fmt = (n: number, decimals = 0) => n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export const Hud: React.FC<{ primary: string; tag?: string; secondary?: string; value?: number; decimals?: number; t: number; /** 1 just after the figure changed, falling to 0: a mint pulse */ flash?: number }> = ({
  primary,
  tag,
  secondary,
  value,
  decimals = 0,
  t,
  flash = 0,
}) => {
  const p = out(clamp(t / 0.45));
  const sec = secondary && value !== undefined ? secondary.replace("{n}", fmt(value, decimals)) : secondary;
  return (
    <div style={{ position: "absolute", left: 64, top: 46, opacity: p, translate: `${(1 - p) * -20}px 0`, textShadow: shadow }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <svg width={26} height={26} viewBox="0 0 26 26">
          <circle cx={13} cy={13} r={11} fill="none" stroke={c.mint} strokeWidth={2.5} opacity={0.55} />
          <circle cx={13} cy={13} r={5.5} fill={c.mint} />
        </svg>
        <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 38, color: flash > 0.25 ? c.mint : c.cream, letterSpacing: 1, ...(flash > 0 ? { display: "inline-block", transformOrigin: "0 60%", scale: String(1 + flash * 0.22) } : {}) }}>{primary}</span>
        {tag ? (
          <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 24, color: c.cream, opacity: 0.85, letterSpacing: 1.5 }}>· {tag}</span>
        ) : null}
      </div>
      {sec ? (
        <div style={{ marginLeft: 40, marginTop: 4, fontFamily: fonts.display, fontWeight: 700, fontSize: 24, color: c.mint, letterSpacing: 2 }}>{sec}</div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------ TIME TAG + OLD PHOTO */

/** "24 YEARS AGO": one line at the top, on a soft dark patch so it reads over any picture (clear of the HUD's corner and, on
 *  an old photo, inside its border: `inset`) */
export const TimeTag: React.FC<OverlayTime & { text: string; inset?: number }> = ({ lt, life, text, inset = 0 }) => {
  const o = fadeIO(lt, life, 0.3);
  const p = out(clamp(lt / 0.5));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 360, right: 360, top: inset, height: 300, background: "radial-gradient(ellipse 50% 100% at 50% 0%, rgba(16,20,44,0.82) 0%, rgba(16,20,44,0.62) 50%, rgba(16,20,44,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 78, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 88, lineHeight: 1, letterSpacing: 6 + (1 - p) * 14, color: c.cream, textShadow: shadow, whiteSpace: "nowrap" }}>{text.toUpperCase()}</div>
        <div style={{ width: 200 * p, height: 8, borderRadius: 4, background: c.mint }} />
      </div>
    </div>
  );
};

/** the filter a remembered scene's picture goes through (the print's border is `OldPhoto`) */
export const MEMORY_FILTER = "sepia(0.26) saturate(0.95) contrast(0.92) brightness(1.02)";
/** an old photo print: a cream border with rounded inner corners, light faded into the corners, a crease and a few specks */
export const OldPhoto: React.FC = () => {
  const uid = useUid();
  return (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <radialGradient id={`op${uid}`} cx="50%" cy="48%" r="72%">
        <stop offset="55%" stopColor="#F6E3BC" stopOpacity={0} />
        <stop offset="100%" stopColor="#F6E3BC" stopOpacity={0.5} />
      </radialGradient>
    </defs>
    <rect width={1920} height={1080} fill={`url(#op${uid})`} />
    <path d="M 1920 250 L 1700 120 L 1560 0" fill="none" stroke="#FFF6E0" strokeOpacity={0.5} strokeWidth={3} />
    {[[240, 300, 3], [420, 820, 2.4], [980, 190, 2.6], [1330, 700, 3.2], [1640, 420, 2.4], [1500, 930, 2.8], [150, 640, 2.4]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill="#FFF8E8" opacity={0.55} />
    ))}
    <path fillRule="evenodd" d="M 0 0 H 1920 V 1080 H 0 Z M 64 36 Q 36 36 36 64 V 1016 Q 36 1044 64 1044 H 1856 Q 1884 1044 1884 1016 V 64 Q 1884 36 1856 36 Z" fill="#F3EAD6" />
    <rect x={36} y={36} width={1848} height={1008} rx={28} fill="none" stroke="#6B5636" strokeOpacity={0.35} strokeWidth={3} />
  </svg>
  );
};

/* --------------------------------------------------------- TITLE CARD */

export const TitleCard: React.FC<OverlayTime & { kicker: string; line: string; highlight?: string; band?: boolean }> = ({ lt, life, kicker, line, highlight, band }) => {
  const o = fadeIO(lt, life, 0.4);
  const words = line.split(" ");
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", paddingBottom: 170, opacity: o }}>
      {band ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 620, background: "linear-gradient(to top, rgba(16,20,44,0.78) 0%, rgba(16,20,44,0.62) 45%, rgba(16,20,44,0) 100%)" }} /> : null}
      {/* ripple burst behind the title */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => {
          const p = out(clamp((lt - 0.2 - i * 0.2) / 1.6));
          return <ellipse key={i} cx={960} cy={830} rx={120 + p * 800} ry={(120 + p * 800) * 0.32} fill="none" stroke={c.mint} strokeWidth={6 - i * 1.5} opacity={(1 - p) * 0.8} />;
        })}
      </svg>
      <div
        style={{
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: 44,
          letterSpacing: 14,
          color: c.cream,
          textShadow: shadow,
          opacity: out(clamp(lt / 0.5)),
          translate: `0 ${(1 - out(clamp(lt / 0.5))) * 20}px`,
        }}
      >
        {kicker.toUpperCase()}
      </div>
      <div style={{ display: "flex", gap: 30, marginTop: 6 }}>
        {words.map((w, i) => {
          const p = out(clamp((lt - 0.25 - i * 0.12) / 0.5));
          const hl = highlight && w.replace(/[^\w%]/g, "").toUpperCase() === highlight.toUpperCase();
          return (
            <span
              key={i}
              style={{
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 150,
                lineHeight: 1.05,
                color: hl ? c.mint : c.cream,
                textShadow: shadow,
                opacity: p,
                scale: String(0.8 + 0.2 * p),
                display: "inline-block",
              }}
            >
              {w.toUpperCase()}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ----------------------------------------------------------- NAME TAG */

export const NameTag: React.FC<OverlayTime & { x: number; y: number; name: string; role?: string }> = ({ lt, life, x, y, name, role }) => {
  const o = fadeIO(lt, life, 0.3);
  const p = out(clamp(lt / 0.4));
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: `-50% ${-100 + (1 - p) * 12}%`, opacity: o, textShadow: shadow, whiteSpace: "nowrap", textAlign: "center" }}>
      <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 30, color: c.mint, letterSpacing: 2 }}>{name.toUpperCase()}</span>
      {role ? <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 30, color: c.cream, letterSpacing: 2 }}> · {role.toUpperCase()}</span> : null}
      <div style={{ width: 3, height: 26 * p, background: c.cream, opacity: 0.7, margin: "6px auto 0" }} />
    </div>
  );
};

/* --------------------------------------------------------- ACTOR METER */

const METER_TONE = { alert: "#FF6A5C", joy: "#FFD25A", calm: "#4FD6B0", cool: "#7FB2FF" } as const;
export type MeterTone = keyof typeof METER_TONE;

/**
 * A feeling/stat bar that rides above a character ("PANIC 87%"): pops in, the number counts,
 * the bar fills, and it jiggles when the value crosses a big step. Strong retention device:
 * it tells the viewer what to feel and gives the eye a number to watch.
 */
export const ActorMeter: React.FC<OverlayTime & { x: number; y: number; label: string; from: number; to: number; tone?: MeterTone; unit?: string }> = ({
  lt,
  life,
  x,
  y,
  label,
  from,
  to,
  tone = "alert",
  unit = "%",
}) => {
  const o = fadeIO(lt, life, 0.25);
  const pop = lt < 0.35 ? 0.6 + 0.4 * out(lt / 0.35) + Math.sin((lt / 0.35) * Math.PI) * 0.12 : 1;
  const p = inOut(clamp((lt - 0.25) / 1.1));
  const v = from + (to - from) * p;
  const col = METER_TONE[tone];
  const shake = p > 0 && p < 1 && Math.abs(to - from) > 40 ? Math.sin(lt * 60) * 2 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x + shake,
        top: y,
        translate: "-50% -100%",
        scale: String(pop),
        opacity: o,
        background: "rgba(18,17,42,0.86)",
        border: "2px solid rgba(255,244,224,0.25)",
        borderRadius: 14,
        padding: "8px 16px 10px",
        minWidth: 210,
        boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: 18, fontFamily: fonts.display, fontWeight: 700, fontSize: 30, color: c.cream, letterSpacing: 1.5, lineHeight: 1.1 }}>
        <span>{label.toUpperCase()}</span>
        <span style={{ color: col }}>
          {Math.round(v)}
          {unit}
        </span>
      </div>
      <div style={{ height: 8, borderRadius: 4, background: "rgba(255,244,224,0.15)", marginTop: 6, overflow: "hidden" }}>
        <div style={{ width: `${clamp(v / 100) * 100}%`, height: "100%", background: col, borderRadius: 4 }} />
      </div>
    </div>
  );
};

/* --------------------------------------------------------- STAT METER */

export const StatMeter: React.FC<OverlayTime & { label: string; from: number; to: number; unit?: string; verdict?: string; sub?: string; max?: number }> = ({
  lt,
  life,
  label,
  from,
  to,
  unit = "",
  verdict,
  sub,
  max,
}) => {
  const o = fadeIO(lt, life);
  const p = inOut(clamp((lt - 0.3) / 1.4));
  const v = from + (to - from) * p;
  const m = max ?? Math.max(Math.abs(from), Math.abs(to)) ?? 1;
  const frac = clamp(v / (m || 1));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", flexDirection: "column", alignItems: "center", opacity: o, textShadow: shadow }}>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: c.cream }}>{label.toUpperCase()}</div>
      <div style={{ width: 620, height: 22, borderRadius: 11, background: "rgba(255,244,224,0.18)", marginTop: 16, overflow: "hidden", border: `2px solid rgba(255,244,224,0.35)` }}>
        <div style={{ width: `${frac * 100}%`, height: "100%", background: c.mint, borderRadius: 11 }} />
      </div>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 96, color: c.cream, marginTop: 8, lineHeight: 1 }}>
        {fmt(v, Number.isInteger(from) && Number.isInteger(to) ? 0 : 1)}
        {unit ? <span style={{ fontSize: 56, marginLeft: 12 }}>{unit}</span> : null}
      </div>
      {verdict ? (
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 40, color: c.mint, letterSpacing: 4, marginTop: 6, opacity: clamp((lt - 1.6) / 0.3) }}>{verdict.toUpperCase()}</div>
      ) : null}
      {sub ? (
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 26, color: c.cream, letterSpacing: 4, opacity: clamp((lt - 1.9) / 0.3) * 0.85 }}>{sub.toUpperCase()}</div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------ BIG WORD */

export const BigWord: React.FC<OverlayTime & { text: string; sub?: string; y?: number }> = ({ lt, life, text, sub, y = 760 }) => {
  const o = fadeIO(lt, life);
  const chars = text.toUpperCase().split("");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, translate: "0 -50%", textAlign: "center", opacity: o, textShadow: shadow }}>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 120, letterSpacing: 30 + (1 - out(clamp(lt / 1.2))) * 30, color: c.cream, marginRight: -30 }}>
        {chars.map((ch, i) => (
          <span key={i} style={{ opacity: clamp((lt - i * 0.04) / 0.25), display: "inline-block" }}>
            {ch === " " ? " " : ch}
          </span>
        ))}
      </div>
      <div style={{ width: 240 * out(clamp((lt - 0.3) / 0.6)), height: 6, background: c.mint, margin: "0 auto", borderRadius: 3 }} />
      {sub ? <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: c.cream, marginTop: 14, opacity: clamp((lt - 0.6) / 0.3) }}>{sub.toUpperCase()}</div> : null}
    </div>
  );
};

/* ------------------------------------------------------------ RULE CARD */

export const RuleCard: React.FC<OverlayTime & { rule: string; oldValue: string; newValue: string; number?: number }> = ({ lt, life, rule, oldValue, newValue, number = 1 }) => {
  const enter = out(clamp(lt / 0.6));
  const exit = clamp((life - lt) / 0.4);
  const strike = inOut(clamp((lt - 0.9) / 0.35));
  const stamp = clamp((lt - 1.35) / 0.25);
  const stampScale = 1.8 - out(stamp) * 0.8;
  const ripple = (i: number) => out(clamp((lt - 1.4 - i * 0.18) / 1.3));
  // long values ("8 HOURS" → "CANCELLED") stack: the struck-out value, then the stamp under it
  const stack = oldValue.length + newValue.length > 9;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: exit }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={960} cy={540} r={200 + ripple(i) * 700} fill="none" stroke={c.mint} strokeWidth={8 - i * 2} opacity={ripple(i) > 0 ? (1 - ripple(i)) * 0.9 : 0} />
        ))}
      </svg>
      <div
        style={{
          width: 760,
          padding: "44px 56px 52px",
          background: c.cream,
          borderRadius: 10,
          rotate: `${-3 + (1 - enter) * -8}deg`,
          translate: `0 ${(1 - enter) * 700}px`,
          boxShadow: "0 30px 60px rgba(18,17,42,0.55)",
          fontFamily: fonts.hand,
          color: c.midnight,
          position: "relative",
          backgroundImage: `repeating-linear-gradient(transparent 0 61px, ${c.indigo100} 61px 63px)`,
          backgroundPosition: "0 40px",
        }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 22, background: c.mint, borderRadius: "10px 10px 0 0" }} />
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: c.indigo500, marginTop: 6 }}>RULE #{number}</div>
        <div style={{ fontSize: 78, lineHeight: 1.15, marginTop: 6 }}>{rule}</div>
        <div style={{ display: "flex", flexDirection: stack ? "column" : "row", alignItems: stack ? "flex-start" : "center", gap: stack ? 22 : 40, marginTop: 4, whiteSpace: "nowrap" }}>
          <div style={{ position: "relative", fontSize: 96, lineHeight: 1 }}>
            {oldValue}
            <div style={{ position: "absolute", left: -10, top: "52%", height: 10, width: `${strike * 112}%`, background: c.midnight, borderRadius: 5, rotate: "-6deg" }} />
          </div>
          <div
            style={{
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 88,
              color: c.mintDeep,
              border: `8px solid ${c.mintDeep}`,
              borderRadius: 14,
              padding: "0 22px",
              rotate: "-8deg",
              opacity: stamp,
              scale: String(stampScale),
            }}
          >
            {newValue}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ DIAGRAMS */

export const EarthSpinDiagram: React.FC<OverlayTime & { t: number; tangentAt: number; departAt: number }> = ({ lt, life, t, tangentAt, departAt }) => {
  const u = useUid();
  const o = fadeIO(lt, life, 0.5);
  const R = 300;
  const cx = 960;
  const cy = 640;
  const spin = t * 10;
  // Pip leaves the surface along the tangent while the ground rotates away
  const dep = inOut(clamp((lt - departAt) / 4));
  const d = dep * 520;
  const surfaceAng = (-90 + dep * 50) * (Math.PI / 180);
  const pipX = cx + d;
  const pipY = cy - R - 22;
  const footX = cx + Math.cos(surfaceAng) * R;
  const footY = cy + Math.sin(surfaceAng) * R;
  const showTangent = out(clamp((lt - tangentAt) / 0.8));
  const lbl = clamp((lt - departAt - 1) / 0.5);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: o }}>
      <defs>
        <clipPath id={`earthClip${u}`}>
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={R + 26} fill="#8EC7F2" opacity={0.18} />
      <circle cx={cx} cy={cy} r={R} fill="#2F7FC0" />
      <g clipPath={`url(#earthClip${u})`}>
        {Array.from({ length: 6 }).map((_, i) => {
          const a = ((i * 60 + spin) % 360) * (Math.PI / 180);
          return <ellipse key={i} cx={cx + Math.cos(a) * R * 0.6} cy={cy + Math.sin(a) * R * 0.5} rx={90} ry={56} fill="#5E9E4A" />;
        })}
        <circle cx={cx - 110} cy={cy - 120} r={R} fill="#FFFFFF" opacity={0.1} />
      </g>
      {/* spin arrow */}
      <path d={`M ${cx - R - 60} ${cy + 40} A ${R + 60} ${R + 60} 0 0 1 ${cx - 120} ${cy - R - 40}`} fill="none" stroke={c.cream} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" opacity={0.7} />
      <path d={`M ${cx - 120} ${cy - R - 40} l -26 -14 l 4 30 Z`} fill={c.cream} opacity={0.7} />
      {/* tangent line */}
      <line x1={cx - 40} y1={pipY} x2={cx - 40 + 700 * showTangent} y2={pipY} stroke={c.mint} strokeWidth={5} strokeDasharray="18 12" />
      {/* where you WOULD be (on the ground) */}
      <circle cx={footX} cy={footY} r={10} fill={c.cream} opacity={clamp((lt - departAt - 0.2) / 0.4)} />
      {/* Pip */}
      <g transform={`translate(${pipX} ${pipY + 30}) scale(0.42)`}>
        <StickFigure pose={POSES.float} expression={lt > departAt + 0.8 ? "shocked" : "neutral"} look="pip" t={t} grounded={false} scarf="trail" />
      </g>
      <g opacity={lbl} style={{ fontFamily: fonts.display, fontWeight: 700 }}>
        <text x={cx + 300} y={pipY - 80} fill={c.mint} fontSize={36} letterSpacing={3}>
          YOU: STRAIGHT LINE
        </text>
        <text x={footX + 30} y={footY + 70} fill={c.cream} fontSize={30} letterSpacing={3}>
          THE GROUND: CURVES AWAY
        </text>
      </g>
    </svg>
  );
};

/* --------------------------------------------------------- RIPPLE REPORT */

export const RippleReport: React.FC<OverlayTime & { fact: string; source?: string; question: string; options: string[] }> = ({ lt, life, fact, source, question, options }) => {
  const o = fadeIO(lt, life, 0.4);
  const head = out(clamp(lt / 0.6));
  const factIn = out(clamp((lt - 0.5) / 0.6));
  const qIn = out(clamp((lt - 2.4) / 0.6));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 1380, opacity: o, padding: "100px 0 0 130px", display: "flex", flexDirection: "column", gap: 32 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: head, translate: `${(1 - head) * -40}px 0` }}>
        <LogoMark size={90} t={lt} />
        <div>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 70, color: c.cream, letterSpacing: 4, lineHeight: 1 }}>RIPPLE REPORT</div>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 24, color: c.mint, letterSpacing: 8, marginTop: 6 }}>THE REAL SCIENCE</div>
        </div>
      </div>
      <div
        style={{
          background: "rgba(255,244,224,0.08)",
          border: `2px solid rgba(61,219,176,0.5)`,
          borderRadius: 22,
          padding: "30px 40px",
          opacity: factIn,
          translate: `0 ${(1 - factIn) * 30}px`,
        }}
      >
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 24, letterSpacing: 6, color: c.mint }}>THIS PART IS REAL</div>
        <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 44, color: c.cream, lineHeight: 1.3, marginTop: 10 }}>{fact}</div>
        {source ? <div style={{ fontFamily: fonts.body, fontSize: 22, color: c.indigo200, marginTop: 12 }}>{source}</div> : null}
      </div>
      <div style={{ opacity: qIn, translate: `0 ${(1 - qIn) * 30}px` }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 52, color: c.cream, lineHeight: 1.15 }}>{question}</div>
        <div style={{ display: "flex", gap: 22, marginTop: 22 }}>
          {options.map((op, i) => {
            const p = out(clamp((lt - 2.9 - i * 0.18) / 0.4));
            return (
              <div
                key={i}
                style={{
                  fontFamily: fonts.display,
                  fontWeight: 700,
                  fontSize: 34,
                  color: c.midnight,
                  background: i === 0 ? c.mint : c.cream,
                  padding: "12px 28px",
                  borderRadius: 40,
                  opacity: p,
                  scale: String(0.8 + 0.2 * p),
                }}
              >
                {String.fromCharCode(65 + i)} · {op}
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 28, color: c.indigo200, marginTop: 20, opacity: clamp((lt - 3.8) / 0.4) }}>Vote in the comments ↓</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ END CARD */

export const EndCard: React.FC<OverlayTime & { nextRule: string }> = ({ lt, life, nextRule }) => {
  const o = fadeIO(lt, life, 0.4);
  const p = clamp(lt / 1.6);
  const txt = out(clamp((lt - 0.8) / 0.6));
  const sub = out(clamp((lt - 1.3) / 0.6));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, display: "flex", alignItems: "center", justifyContent: "center", gap: 80 }}>
      <LogoMark size={440} p={p} t={lt} />
      <div style={{ width: 860 }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: c.mint, opacity: txt }}>NEXT RULE TO BREAK</div>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 84, color: c.cream, lineHeight: 1.05, marginTop: 10, opacity: txt, translate: `${(1 - txt) * 40}px 0` }}>{nextRule}</div>
        <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 32, color: c.indigo200, marginTop: 26, opacity: sub }}>{channel.tagline}</div>
        <div
          style={{
            display: "inline-block",
            marginTop: 30,
            background: c.cream,
            color: c.midnight,
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: 34,
            padding: "14px 36px",
            borderRadius: 44,
            opacity: sub,
            scale: String(0.9 + 0.1 * sub + Math.max(0, Math.sin((lt - 2) * 3)) * 0.03),
          }}
        >
          SUBSCRIBE · {channel.handle}
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------- LOGO STING */

export const LogoSting: React.FC<{ lt: number }> = ({ lt }) => {
  if (lt < 0 || lt > 2.4) return null;
  const p = clamp(lt / 1.4);
  const word = out(clamp((lt - 0.7) / 0.5));
  const o = clamp((2.4 - lt) / 0.3);
  return (
    <div style={{ position: "absolute", inset: 0, background: c.midnight, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: o }}>
      <LogoMark size={420} p={p} t={lt} />
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 92, color: c.cream, marginTop: 10, opacity: word, letterSpacing: 2 + (1 - word) * 20 }}>{channel.name}</div>
    </div>
  );
};

/* ------------------------------------------------------------ CAPTIONS (kinetic) */

/**
 * Burned-in kinetic captions. The whole line is visible; words already spoken are cream,
 * upcoming words are dimmed, the current word pops. Words wrapped in *asterisks* in the
 * script are emphasis words: mint + a touch bigger (the asterisks are stripped for TTS).
 * Each word lights up when it is actually spoken: the VO manifest's per-word start times (aligned
 * to the take's audio). Without them, the line's duration is spread over its words by length.
 */
export const Caption: React.FC<{ text: string; lt: number; dur: number; words?: { w: string; t: number }[] }> = ({ text, lt, dur, words: timed }) => {
  if (lt < 0 || lt > dur + 0.15) return null;
  const words = text.split(" ");
  let starts: number[];
  if (timed && timed.length === words.length) {
    starts = timed.map((w) => w.t);
  } else {
    const weights = words.map((w) => w.replace(/[^\w]/g, "").length + 2);
    const total = weights.reduce((a, b) => a + b, 0);
    let acc = 0;
    starts = weights.map((w) => {
      const st = (acc / total) * dur;
      acc += w;
      return st;
    });
  }
  const o = clamp(Math.min(lt / 0.12, (dur + 0.15 - lt) / 0.12));
  const rise = out(clamp(lt / 0.25));
  return (
    <div style={{ position: "absolute", left: 200, right: 200, bottom: 58, textAlign: "center", opacity: o, textWrap: "balance", translate: `0 ${(1 - rise) * 14}px` }}>
      <span
        style={{
          fontFamily: fonts.body,
          fontWeight: 800,
          fontSize: 46,
          lineHeight: 1.38,
          wordSpacing: 0,
          color: c.cream,
          textShadow: "0 0 3px #12112A, 0 0 3px #12112A, 0 4px 0 #12112A, 0 0 22px rgba(18,17,42,.8)",
        }}
      >
        {words.map((raw, i) => {
          const emph = /^\*.*\*[.,!?;:]*$/.test(raw);
          const w = raw.replace(/\*/g, "");
          const spoken = lt >= starts[i];
          const current = spoken && (i === words.length - 1 || lt < starts[i + 1]);
          const pop = current ? out(clamp((lt - starts[i]) / 0.12)) : 0;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: emph && spoken ? c.mint : c.cream,
                opacity: spoken ? 1 : 0.5,
                // emphasis is a real size change (takes up layout space), so it never overlaps its
                // neighbours; the pop is a small scale from the word's own centre, and the gap
                // between words is wide enough to absorb it
                fontSize: emph ? "1.12em" : "1em",
                scale: String(1 + pop * 0.07),
                transformOrigin: "50% 70%",
                translate: `0 ${-pop * 4}px`,
                marginRight: i < words.length - 1 ? "0.36em" : 0,
                textTransform: emph ? "uppercase" : "none",
                letterSpacing: emph ? "0.02em" : 0,
              }}
            >
              {w}
            </span>
          );
        })}
      </span>
    </div>
  );
};

/* ------------------------------------------------------------ CHAPTER CARD */

const NUM_WORDS = ["ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE"];

export const ChapterCard: React.FC<OverlayTime & { number: number; title: string; sub?: string }> = ({ lt, life, number, title, sub }) => {
  const wipe = inOut(clamp(lt / 0.5));
  const exit = inOut(clamp((lt - (life - 0.45)) / 0.45));
  const num = out(clamp((lt - 0.25) / 0.7));
  const ttl = out(clamp((lt - 0.5) / 0.6));
  const sb = out(clamp((lt - 0.8) / 0.5));
  const ring = (k: number) => out(clamp((lt - 0.3 - k * 0.15) / 1.8));
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${exit * 100}% 0 ${(1 - wipe) * 100}%)` }}>
      <div style={{ position: "absolute", inset: 0, background: c.midnight }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} cx={560} cy={540} r={100 + ring(k) * 900} fill="none" stroke={c.mint} strokeWidth={6 - k} opacity={(1 - ring(k)) * 0.6} />
        ))}
        <rect x={0} y={0} width={1920} height={1080} fill="none" stroke={c.indigo600} strokeWidth={40} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 250,
          top: 540,
          translate: "0 -50%",
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: 520,
          lineHeight: 1,
          color: "transparent",
          WebkitTextStroke: `8px ${c.mint}`,
          opacity: num,
          scale: String(1.2 - 0.2 * num),
        }}
      >
        {String(number).padStart(2, "0")}
      </div>
      <div style={{ position: "absolute", left: 900, top: 540, translate: "0 -50%", width: 900 }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 36, letterSpacing: 14, color: c.mint, opacity: ttl }}>PART {NUM_WORDS[number] ?? number}</div>
        <div
          style={{
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: 110,
            lineHeight: 1.0,
            color: c.cream,
            marginTop: 14,
            opacity: ttl,
            translate: `${(1 - ttl) * 60}px 0`,
            textWrap: "balance",
          }}
        >
          {title}
        </div>
        {sub ? <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 36, color: c.indigo200, marginTop: 22, opacity: sb }}>{sub}</div> : null}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ TEASER */

export const Teaser: React.FC<OverlayTime & { text: string; sub?: string }> = ({ lt, life, text, sub }) => {
  const o = fadeIO(lt, life, 0.25);
  const slam = clamp(lt / 0.18);
  const sc = 1.6 - 0.6 * out(slam);
  const jitter = lt < 0.5 ? Math.sin(lt * 90) * (0.5 - lt) * 16 : 0;
  const bar = inOut(clamp(lt / 0.3));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(18,17,42,0.62)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120 * bar, background: c.ink }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120 * bar, background: c.ink }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 540, translate: `${jitter}px -50%`, textAlign: "center" }}>
        <div
          style={{
            display: "inline-block",
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: 104,
            lineHeight: 1.05,
            color: c.cream,
            scale: String(sc),
            opacity: slam,
            maxWidth: 1500,
            textWrap: "balance",
            textShadow: shadow,
          }}
        >
          {text.toUpperCase()}
        </div>
        <div style={{ width: 360 * out(clamp((lt - 0.25) / 0.4)), height: 8, background: c.mint, margin: "20px auto 0", borderRadius: 4 }} />
        {sub ? <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: c.mint, marginTop: 18, opacity: clamp((lt - 0.5) / 0.3) }}>{sub.toUpperCase()}</div> : null}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ STAMP */

const STAMP_COL = { mint: c.mint, cream: c.cream, alert: "#F2C14E" };

export const Stamp: React.FC<OverlayTime & { text: string; x?: number; y?: number; rot?: number; color?: "mint" | "cream" | "alert" }> = ({ lt, life, text, x = 960, y = 420, rot = -8, color = "mint" }) => {
  const o = fadeIO(lt, life, 0.2);
  const hit = clamp(lt / 0.16);
  const sc = 2.4 - 1.4 * hit;
  const col = STAMP_COL[color];
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", rotate: `${rot}deg`, opacity: o * hit, scale: String(sc) }}>
      <div
        style={{
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: 92,
          letterSpacing: 6,
          color: col,
          border: `10px solid ${col}`,
          borderRadius: 18,
          padding: "4px 34px",
          whiteSpace: "nowrap",
          background: "rgba(18,17,42,0.35)",
          boxShadow: "0 0 0 4px rgba(18,17,42,0.35)",
        }}
      >
        {text.toUpperCase()}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ COMPARE */

export const Compare: React.FC<OverlayTime & { title?: string; left: { label: string; value: string }; right: { label: string; value: string }; winner?: "left" | "right"; place?: "center" | "top" }> = ({
  lt,
  life,
  title,
  left,
  right,
  winner,
  place = "center",
}) => {
  const o = fadeIO(lt, life, 0.35);
  const card = (side: "left" | "right", d: { label: string; value: string }, k: number) => {
    const p = out(clamp((lt - 0.15 - k * 0.2) / 0.55));
    const win = winner === side && lt > 1.4;
    return (
      <div
        style={{
          width: 600,
          padding: "36px 40px",
          borderRadius: 28,
          background: "rgba(30,29,69,0.88)",
          border: `4px solid ${win ? c.mint : "rgba(255,244,224,0.25)"}`,
          opacity: p,
          translate: `${(1 - p) * (side === "left" ? -80 : 80)}px 0`,
          textAlign: "center",
          scale: String(win ? 1.04 : 1),
          boxShadow: win ? "0 0 60px rgba(61,219,176,0.35)" : "0 20px 50px rgba(18,17,42,0.5)",
        }}
      >
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: win ? c.mint : c.indigo200 }}>{d.label.toUpperCase()}</div>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 96, color: c.cream, lineHeight: 1.05, marginTop: 10 }}>{d.value}</div>
      </div>
    );
  };
  const vs = out(clamp((lt - 0.5) / 0.4));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: place === "top" ? "flex-start" : "center", paddingTop: place === "top" ? 96 : 0, paddingBottom: place === "top" ? 0 : 140 }}>
      {title ? <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 44, letterSpacing: 10, color: c.cream, marginBottom: 34, textShadow: shadow }}>{title.toUpperCase()}</div> : null}
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        {card("left", left, 0)}
        <div style={{ width: 110, height: 110, borderRadius: 55, background: c.mint, color: c.midnight, fontFamily: fonts.display, fontWeight: 700, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", scale: String(vs) }}>VS</div>
        {card("right", right, 1)}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ COUNTDOWN */

export const Countdown: React.FC<OverlayTime & { label: string; from: number; to: number; unit?: string; decimals?: number; x?: number; y?: number; size?: number }> = ({ lt, life, label, from, to, unit, decimals = 0, x = 960, y = 540, size = 1 }) => {
  const o = fadeIO(lt, life, 0.3);
  const p = clamp((lt - 0.3) / Math.max(0.5, life - 0.9));
  const v = from + (to - from) * p;
  const shown = decimals ? v : Math.round(v);
  const tick = (shown % 1) === 0 ? 1 - ((lt * 1) % 1) * 0.04 : 1;
  const R = 230;
  const C = 2 * Math.PI * R;
  return (
    <div style={{ position: "absolute", left: x - 310, top: y - 310, width: 620, height: 620, opacity: o, display: "flex", alignItems: "center", justifyContent: "center", scale: String(size) }}>
      <svg width={620} height={620} style={{ position: "absolute", inset: 0 }}>
        <circle cx={310} cy={310} r={R} fill="rgba(18,17,42,0.65)" stroke="rgba(255,244,224,0.15)" strokeWidth={22} />
        <circle cx={310} cy={310} r={R} fill="none" stroke={c.mint} strokeWidth={22} strokeDasharray={C} strokeDashoffset={C * p} strokeLinecap="round" transform="rotate(-90 310 310)" />
      </svg>
      <div style={{ textAlign: "center", scale: String(tick), zIndex: 1 }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 28, letterSpacing: 8, color: c.mint }}>{label.toUpperCase()}</div>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 170, color: c.cream, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{fmt(shown, decimals)}</div>
        {unit ? <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 36, letterSpacing: 6, color: c.cream, opacity: 0.8 }}>{unit.toUpperCase()}</div> : null}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ CALLOUT */

export const Callout: React.FC<OverlayTime & { text: string; x: number; y: number; side?: "left" | "right" }> = ({ lt, life, text, x, y, side = "right" }) => {
  const o = fadeIO(lt, life, 0.25);
  const draw = out(clamp(lt / 0.45));
  const lbl = out(clamp((lt - 0.3) / 0.35));
  const dir = side === "right" ? 1 : -1;
  const lx = x + dir * 230;
  // the label rides above what it points at, but never leaves the top of the frame (a mover heading up
  // pulls the pointer short instead of dragging its label off screen); continuous, so it never pops
  const ly = Math.max(80, y - 150);
  const path = `M ${lx - dir * 20} ${ly + 30} Q ${x + dir * 160} ${(ly + 30 + y - 14) / 2} ${x + dir * 26} ${y - 14}`;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={path} fill="none" stroke={c.ink} strokeOpacity={0.5} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform="translate(0 3)" />
        <path d={path} fill="none" stroke={c.cream} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <circle cx={x + dir * 26} cy={y - 14} r={10 * draw} fill={c.mint} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: lx,
          top: ly,
          translate: `${side === "right" ? "0" : "-100%"} -50%`,
          background: c.cream,
          color: c.midnight,
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: 34,
          padding: "10px 24px",
          borderRadius: 16,
          whiteSpace: "nowrap",
          opacity: lbl,
          scale: String(0.8 + 0.2 * lbl),
          boxShadow: "0 10px 30px rgba(18,17,42,0.45)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ LIST */

export const ListPanel: React.FC<OverlayTime & { title: string; items: string[]; step?: number }> = ({ lt, life, title, items, step = 1.2 }) => {
  const o = fadeIO(lt, life, 0.35);
  const head = out(clamp(lt / 0.5));
  return (
    <div style={{ position: "absolute", left: 110, top: 150, width: 820, opacity: o }}>
      <div style={{ background: "rgba(21,20,51,0.86)", borderRadius: 28, padding: "36px 44px", border: "2px solid rgba(166,163,220,0.3)", translate: `${(1 - head) * -60}px 0` }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: c.mint }}>{title.toUpperCase()}</div>
        {items.map((it, i) => {
          const p = out(clamp((lt - 0.4 - i * step) / 0.45));
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 22, opacity: p, translate: `${(1 - p) * 40}px 0` }}>
              <div style={{ width: 58, height: 58, borderRadius: 29, background: i === items.length - 1 ? c.mint : c.indigo500, color: i === items.length - 1 ? c.midnight : c.cream, fontFamily: fonts.display, fontWeight: 700, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {i + 1}
              </div>
              <div style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 40, color: c.cream, lineHeight: 1.15 }}>{it}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ FACT BANNER */

export const FactBanner: React.FC<OverlayTime & { text: string; label?: string }> = ({ lt, life, text, label = "Real fact" }) => {
  const o = fadeIO(lt, life, 0.3);
  const p = out(clamp(lt / 0.5));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, background: "rgba(21,20,51,0.88)", borderRadius: 60, padding: "18px 40px 18px 22px", border: `3px solid ${c.mint}`, scale: String(0.9 + 0.1 * p), translate: `0 ${(1 - p) * -30}px`, maxWidth: 1500 }}>
        <div style={{ background: c.mint, color: c.midnight, fontFamily: fonts.display, fontWeight: 700, fontSize: 24, letterSpacing: 4, padding: "8px 18px", borderRadius: 30, whiteSpace: "nowrap" }}>{label.toUpperCase()}</div>
        <div style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 36, color: c.cream, lineHeight: 1.2 }}>{text}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ QUESTION */

export const Question: React.FC<OverlayTime & { text: string }> = ({ lt, life, text }) => {
  const o = fadeIO(lt, life, 0.3);
  const p = out(clamp(lt / 0.5));
  const ring = (k: number) => out(clamp((lt - k * 0.25) / 1.6));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(18,17,42,0.75), rgba(18,17,42,0.3))" }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={960} cy={540} r={160 + ring(k) * 700} fill="none" stroke={c.mint} strokeWidth={5 - k} opacity={(1 - ring(k)) * 0.7} />
        ))}
      </svg>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 96, color: c.cream, textAlign: "center", maxWidth: 1400, lineHeight: 1.08, scale: String(0.85 + 0.15 * p), opacity: p, textWrap: "balance", textShadow: shadow, zIndex: 1 }}>
        {text}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------ CHAPTER PROGRESS (episode chrome) */

export const ChapterProgress: React.FC<{ chapters: { title: string; start: number; end: number }[]; frame: number; total: number; visible: number }> = ({ chapters, frame, total, visible }) => {
  if (!chapters.length || visible <= 0) return null;
  const current = chapters.findIndex((ch) => frame >= ch.start && frame < ch.end);
  const changedAgo = current >= 0 ? frame - chapters[current].start : 999;
  const pulse = clamp(1 - changedAgo / 45);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, opacity: visible }}>
      <div style={{ display: "flex", gap: 6, padding: "14px 64px 0" }}>
        {chapters.map((ch, i) => {
          const fill = clamp((frame - ch.start) / Math.max(1, ch.end - ch.start));
          return (
            <div key={i} style={{ flex: (ch.end - ch.start) / total, height: 7, borderRadius: 4, background: "rgba(255,244,224,0.18)", overflow: "hidden" }}>
              <div style={{ width: `${fill * 100}%`, height: "100%", background: i === current ? c.mint : c.cream, opacity: i === current ? 1 : 0.7 }} />
            </div>
          );
        })}
      </div>
      {current >= 0 ? (
        <div style={{ position: "absolute", right: 64, top: 34, fontFamily: fonts.display, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: c.cream, textShadow: shadow, opacity: 0.85, scale: String(1 + pulse * 0.15), transformOrigin: "right center" }}>
          <span style={{ color: c.mint }}>{String(current + 1).padStart(2, "0")}</span> · {chapters[current].title.toUpperCase()}
        </div>
      ) : null}
    </div>
  );
};
