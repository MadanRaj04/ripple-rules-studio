import React from "react";
import { Easing, interpolate } from "remotion";
import { fonts } from "../brand/fonts";
import { palette } from "../brand/tokens";
import { SAFE_ZONE, ScreenRect, clampToSafeZone, placeInSafeZone } from "../engine/safeZone";
import type { StakesHudMode } from "../engine/types";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const popEase = Easing.bezier(0.22, 1.32, 0.36, 1);

const formatTimer = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(rem)}` : `${pad(m)}:${pad(rem)}`;
};

const TONE_COLOR = {
  calm: palette.mint,
  warn: "#F5B841",
  critical: palette.coral,
} as const;

/* ------------------------------------------------------------------ PERSISTENT STAKES TRACKER */

export type StakesTrackerProps = {
  t: number;
  mode: StakesHudMode;
  label: string;
  /** primary animated numeric value (hour, seconds, age, day, or active ticker index) */
  value: number;
  /** secondary animated numeric value (e.g. temperature in hourTemp mode) */
  secondaryValue?: number;
  secondaryLabel?: string;
  unit?: string;
  max?: number;
  /** Live Letter Ticker items (e.g. ["E", "T", "A", "O", "I", "N"]) */
  letters?: string[];
  corner?: "top-left" | "top-right";
  tone?: "calm" | "warn" | "critical";
  headBoxes?: ScreenRect[];
};

export const StakesTracker: React.FC<StakesTrackerProps> = ({
  t,
  mode,
  label,
  value,
  secondaryValue,
  secondaryLabel,
  unit,
  max,
  letters = ["A", "E", "I", "O", "U", "T", "R", "S"],
  corner = "top-left",
  tone = "calm",
  headBoxes = [],
}) => {
  const accent = TONE_COLOR[tone];
  const enter = popEase(clamp01(t / 0.38));
  const pulse = tone === "critical" ? 0.55 + 0.45 * Math.sin(t * 7.5) : 1;

  const w = mode === "letterTicker" ? 410 : 385;
  const h = mode === "letterTicker" ? 114 : 92;
  const preferred: ScreenRect = {
    x: corner === "top-right" ? SAFE_ZONE.right - w : SAFE_ZONE.left,
    y: SAFE_ZONE.top,
    w,
    h,
  };
  const box = placeInSafeZone(preferred, headBoxes);

  const mainDisplay = (() => {
    switch (mode) {
      case "hourTemp":
        return `HR ${Math.round(value)}${max ? ` / ${max}` : ""}`;
      case "survivalTimer":
        return formatTimer(value);
      case "age":
        return `${Math.round(value)} ${unit ?? "YRS"}`;
      case "dayCount":
        return `DAY ${Math.round(value)}${max ? ` / ${max}` : ""}`;
      case "letterTicker": {
        const dropped = Math.max(0, Math.min(letters.length, Math.floor(value)));
        return `${letters.length - dropped} / ${letters.length} LEFT`;
      }
      default:
        return `${Math.round(value)}${unit ? ` ${unit}` : ""}`;
    }
  })();

  const subDisplay = (() => {
    if (mode === "hourTemp") {
      const temp = secondaryValue !== undefined ? `${secondaryValue >= 0 ? "+" : ""}${secondaryValue.toFixed(0)}${unit ?? "°C"}` : "";
      return secondaryLabel ? `${secondaryLabel} ${temp}`.trim() : temp;
    }
    if (secondaryLabel && secondaryValue !== undefined) return `${secondaryLabel}: ${Math.round(secondaryValue)}`;
    return secondaryLabel ?? "";
  })();

  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        minHeight: box.h,
        background: "rgba(12, 16, 36, 0.88)",
        border: `2px solid ${accent}`,
        borderLeft: `8px solid ${accent}`,
        borderRadius: 14,
        padding: "12px 18px",
        boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
        transform: `translateY(${(1 - enter) * -18}px) scale(${0.92 + enter * 0.08})`,
        opacity: enter,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div
          style={{
            fontFamily: fonts.body,
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: 2.2,
            color: accent,
            textTransform: "uppercase",
          }}
        >
          {label}
        </div>
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: accent,
            opacity: pulse,
            boxShadow: `0 0 10px ${accent}`,
          }}
        />
      </div>

      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16, marginTop: 4 }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 34, lineHeight: 1.05, color: palette.cream, whiteSpace: "nowrap", flexShrink: 0 }}>
          {mainDisplay}
        </div>
        {subDisplay ? (
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 19, lineHeight: 1.15, color: accent, textAlign: "right" }}>
            {subDisplay}
          </div>
        ) : null}
      </div>

      {mode === "letterTicker" ? (
        <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "nowrap" }}>
          {letters.map((ch, idx) => {
            const gone = idx < Math.floor(value);
            return (
              <span
                key={`${ch}-${idx}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 30,
                  height: 28,
                  borderRadius: 6,
                  fontFamily: fonts.display,
                  fontWeight: 700,
                  fontSize: 18,
                  background: gone ? "rgba(255,90,78,0.18)" : "rgba(61,219,176,0.18)",
                  color: gone ? "#FF7B6B" : palette.cream,
                  textDecoration: gone ? "line-through" : "none",
                  opacity: gone ? 0.55 : 1,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ SPEECH BUBBLE */

export type SpeechBubbleProps = {
  lt: number;
  life: number;
  text: string;
  speaker?: string;
  x: number;
  y: number;
  side?: "left" | "right";
  headBoxes?: ScreenRect[];
};

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({ lt, life, text, speaker, x, y, side = "right", headBoxes = [] }) => {
  const enter = popEase(clamp01(lt / 0.24));
  const exit = clamp01((life - lt) / 0.2);
  const w = Math.min(440, Math.max(220, text.length * 10.5 + 56));
  const h = speaker ? 112 : 88;
  const preferred: ScreenRect = {
    x: side === "left" ? x - w - 24 : x + 24,
    y: y - h - 18,
    w,
    h,
  };
  const box = placeInSafeZone(preferred, headBoxes);
  const tailLeft = box.x >= x;

  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        background: palette.cream,
        color: palette.midnight,
        borderRadius: 20,
        border: `4px solid ${palette.midnight}`,
        padding: "14px 20px",
        boxShadow: "0 10px 0 rgba(18,17,42,0.45)",
        transform: `scale(${0.75 + enter * 0.25})`,
        transformOrigin: tailLeft ? "left bottom" : "right bottom",
        opacity: Math.min(enter, exit),
        boxSizing: "border-box",
      }}
    >
      {speaker ? (
        <div
          style={{
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: 1.5,
            color: palette.coral,
            textTransform: "uppercase",
            marginBottom: 4,
          }}
        >
          {speaker}
        </div>
      ) : null}
      <div style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 24, lineHeight: 1.25 }}>{text}</div>
      {/* crisp SVG comic tail */}
      <svg
        width={28}
        height={22}
        viewBox="0 0 28 22"
        style={{ position: "absolute", bottom: -20, left: tailLeft ? 28 : undefined, right: tailLeft ? undefined : 28 }}
      >
        <path
          d={tailLeft ? "M 4 0 L 24 0 L 0 20 Z" : "M 4 0 L 24 0 L 28 20 Z"}
          fill={palette.cream}
          stroke={palette.midnight}
          strokeWidth={4}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ FACT CARD */

export type FactCardProps = {
  lt: number;
  life: number;
  title: string;
  stat?: string;
  body: string;
  source?: string;
  side?: "left" | "right";
  headBoxes?: ScreenRect[];
};

export const FactCard: React.FC<FactCardProps> = ({ lt, life, title, stat, body, source, side = "right", headBoxes = [] }) => {
  const enter = popEase(clamp01(lt / 0.3));
  const exit = clamp01((life - lt) / 0.25);
  const w = 440;
  const h = stat ? 210 : 164;
  const preferred: ScreenRect = {
    x: side === "left" ? SAFE_ZONE.left : SAFE_ZONE.right - w,
    y: SAFE_ZONE.top + 124,
    w,
    h,
  };
  const box = placeInSafeZone(preferred, headBoxes);

  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        background: "rgba(18, 22, 48, 0.94)",
        border: `2px solid ${palette.mint}`,
        borderTop: `8px solid ${palette.mint}`,
        borderRadius: 16,
        padding: "18px 22px",
        color: palette.cream,
        boxShadow: "0 14px 32px rgba(0,0,0,0.48)",
        transform: `translateX(${(1 - enter) * (side === "left" ? -34 : 34)}px)`,
        opacity: Math.min(enter, exit),
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 15, letterSpacing: 2, color: palette.mint, textTransform: "uppercase" }}>
        {title}
      </div>
      {stat ? (
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 44, lineHeight: 1.05, color: palette.cream, marginTop: 6 }}>
          {stat}
        </div>
      ) : null}
      <div style={{ fontFamily: fonts.body, fontSize: 20, lineHeight: 1.35, color: "#E6ECFA", marginTop: 8 }}>{body}</div>
      {source ? (
        <div style={{ fontFamily: fonts.body, fontSize: 14, color: palette.indigo200, marginTop: 10, opacity: 0.85 }}>
          Source: {source}
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ DOCUMENT OVERLAY */

export type DocumentOverlayProps = {
  lt: number;
  life: number;
  kind?: "letter" | "memo" | "report" | "notice";
  header: string;
  body: string;
  stamp?: string;
  footer?: string;
  side?: "left" | "right" | "center";
  headBoxes?: ScreenRect[];
};

export const DocumentOverlay: React.FC<DocumentOverlayProps> = ({
  lt,
  life,
  kind = "memo",
  header,
  body,
  stamp,
  footer,
  side = "right",
  headBoxes = [],
}) => {
  const enter = popEase(clamp01(lt / 0.34));
  const exit = clamp01((life - lt) / 0.25);
  const stampScale = stamp ? interpolate(clamp01((lt - 0.32) / 0.16), [0, 1], [2.1, 1]) : 1;
  const stampOp = stamp ? clamp01((lt - 0.3) / 0.12) : 0;

  const w = 480;
  const h = 300;
  const preferred: ScreenRect = {
    x: side === "left" ? SAFE_ZONE.left : side === "center" ? (1920 - w) / 2 : SAFE_ZONE.right - w,
    y: SAFE_ZONE.top + 110,
    w,
    h,
  };
  const box = side === "center" ? clampToSafeZone(preferred) : placeInSafeZone(preferred, headBoxes);

  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        minHeight: box.h,
        background: "#F5EFE0",
        color: "#1B1A26",
        borderRadius: 10,
        border: "4px solid #1B1A26",
        padding: "22px 26px",
        boxShadow: "0 18px 40px rgba(0,0,0,0.52)",
        transform: `translateY(${(1 - enter) * 42}px) rotate(${side === "left" ? -1.8 : 1.6}deg)`,
        opacity: Math.min(enter, exit),
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid rgba(27,26,38,0.22)", paddingBottom: 8 }}>
        <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 15, letterSpacing: 2.5, textTransform: "uppercase", color: "#4D556E" }}>
          {kind}
        </span>
        <span style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 13, color: "#7B8298" }}>OFFICIAL RECORD</span>
      </div>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 28, lineHeight: 1.15, marginTop: 12 }}>{header}</div>
      <div style={{ fontFamily: fonts.body, fontSize: 20, lineHeight: 1.4, marginTop: 10, color: "#2D3142" }}>{body}</div>
      {footer ? (
        <div style={{ fontFamily: fonts.body, fontSize: 14, color: "#5E657A", marginTop: 14, borderTop: "1px dashed rgba(27,26,38,0.25)", paddingTop: 8 }}>
          {footer}
        </div>
      ) : null}
      {stamp ? (
        <div
          style={{
            position: "absolute",
            right: 22,
            bottom: 24,
            padding: "6px 14px",
            border: `4px solid ${palette.coral}`,
            borderRadius: 8,
            color: palette.coral,
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: 24,
            letterSpacing: 3,
            textTransform: "uppercase",
            transform: `rotate(-11deg) scale(${stampScale})`,
            opacity: stampOp * 0.92,
          }}
        >
          {stamp}
        </div>
      ) : null}
    </div>
  );
};
