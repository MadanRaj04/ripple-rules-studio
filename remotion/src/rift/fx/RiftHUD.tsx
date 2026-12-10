import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { fonts } from "../brand/fonts";
import { rift } from "../brand/tokens";
import { clamp, easeOutBack, easeOutExpo, hash, mix } from "../engine/math";

/**
 * Cinema Letterbox Bars (slides smoothly in when the Rift tears open).
 */
export const Letterbox: React.FC<{ amount: number }> = ({ amount }) => {
  const { width, height } = useVideoConfig();
  const isShort = height > width;
  const h = (isShort ? 130 : 88) * clamp(amount);
  if (h <= 0.5) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: h, background: "#06040F" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: h, background: "#06040F" }} />
    </AbsoluteFill>
  );
};

/**
 * Fracturing Rule HUD: starts as calm Pip Mint ("09:47 AM · ODDS 100%"), glitches,
 * and splits cleanly into Solar Gold + Arcane Violet ("RULE OVERFLOW · RIFT ACTIVE").
 */
export const FracturedHUD: React.FC<{
  t: number;
  /** 0 = mint Ripple HUD, 1 = fractured Rift HUD */
  fracture: number;
  label?: string;
  status?: string;
  opacity?: number;
}> = ({ t, fracture, label = "FIFTH AVE · RIFT EVENT", status, opacity = 1 }) => {
  const { width, height } = useVideoConfig();
  const isShort = height > width;
  const f = clamp(fracture);
  if (opacity <= 0.01) return null;

  const fi = Math.floor(t * 30);
  const glitching = f > 0.1 && f < 0.85;
  const gx = glitching ? (hash(fi, 7) - 0.5) * 14 : 0;
  const titleText = status ?? (f > 0.55 ? "RULE OVERFLOW" : glitching ? "99:?? · ERR" : "ODDS: 100%");
  const accent = f > 0.5 ? rift.solarGold : rift.mint;
  const borderCol = f > 0.5 ? rift.arcaneVioletLight : rift.mint;

  return (
    <div
      style={{
        position: "absolute",
        left: isShort ? 44 : 56,
        top: isShort ? 156 : 106,
        opacity,
        transform: `translateX(${gx}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          background: "rgba(12, 9, 28, 0.86)",
          border: `2px solid ${borderCol}`,
          borderLeft: `7px solid ${accent}`,
          borderRadius: 12,
          padding: "10px 20px",
          boxShadow: `0 0 24px ${f > 0.5 ? "rgba(124,58,237,0.45)" : "rgba(61,219,176,0.3)"}`,
          backdropFilter: "blur(6px)",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: fonts.body,
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: 2.6,
              color: f > 0.5 ? rift.arcaneVioletGlow : rift.mintBright,
              textTransform: "uppercase",
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 28,
              letterSpacing: 1.5,
              color: accent,
              lineHeight: 1.15,
              marginTop: 2,
            }}
          >
            {titleText}
          </div>
        </div>
        <div
          style={{
            width: 11,
            height: 11,
            borderRadius: "50%",
            background: accent,
            boxShadow: `0 0 14px ${accent}`,
            opacity: 0.55 + Math.sin(t * 9) * 0.45,
          }}
        />
      </div>
    </div>
  );
};

/**
 * Dramatic Tilted Hero Slam Tag ("FLINT — THE RIFT-STRIDER").
 */
export const HeroTitleSlam: React.FC<{
  t: number;
  at: number;
  until: number;
  name: string;
  subtitle: string;
}> = ({ t, at, until, name, subtitle }) => {
  const { width, height } = useVideoConfig();
  const isShort = height > width;
  if (t < at || t > until) return null;
  const lt = t - at;
  const rem = until - t;
  const enter = easeOutBack(clamp(lt / 0.32));
  const exit = clamp(rem / 0.25);

  return (
    <div
      style={{
        position: "absolute",
        left: isShort ? 56 : 92,
        top: isShort ? 290 : 210,
        opacity: clamp(lt / 0.14) * exit,
        transform: `translateX(${mix(-180, 0, enter)}px) skewX(-8deg)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: "linear-gradient(125deg, rgba(20,17,43,0.95) 0%, rgba(76,29,149,0.88) 100%)",
          border: `3px solid ${rift.solarGold}`,
          borderLeft: `12px solid ${rift.solarGold}`,
          borderRadius: 10,
          padding: "16px 34px 18px 28px",
          boxShadow: "0 16px 48px rgba(0,0,0,0.65), 0 0 36px rgba(255,176,32,0.35)",
        }}
      >
        <div
          style={{
            fontFamily: fonts.mythic,
            fontWeight: 900,
            fontSize: isShort ? 62 : 76,
            letterSpacing: 6,
            color: rift.solarGoldLight,
            lineHeight: 0.96,
            textShadow: "0 4px 0 #120F24, 0 0 26px rgba(255,176,32,0.55)",
          }}
        >
          {name}
        </div>
        <div
          style={{
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: isShort ? 22 : 25,
            letterSpacing: 5,
            color: rift.cream,
            marginTop: 6,
            textTransform: "uppercase",
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
};

/**
 * Punchy Action Caption Bar (supports `*emphasis*` highlighted in Solar Gold / Mint).
 */
export const ActionCaption: React.FC<{
  t: number;
  lines: { at: number; until: number; text: string; tone?: "gold" | "mint" | "violet" }[];
}> = ({ t, lines }) => {
  const { width, height } = useVideoConfig();
  const isShort = height > width;
  const cur = lines.find((l) => t >= l.at && t <= l.until);
  if (!cur) return null;

  const lt = t - cur.at;
  const dur = Math.max(0.1, cur.until - cur.at);
  const fade = clamp(Math.min(lt / 0.14, (cur.until - t) / 0.16));
  const pop = easeOutExpo(clamp(lt / 0.18));
  const hiColor = cur.tone === "mint" ? rift.mintBright : cur.tone === "violet" ? rift.arcaneVioletGlow : rift.solarGoldLight;

  const tokens = cur.text.split(/\s+/);
  const progress = clamp(lt / (dur * 0.88));

  return (
    <div
      style={{
        position: "absolute",
        left: isShort ? 48 : 160,
        right: isShort ? 48 : 160,
        bottom: isShort ? 240 : 108,
        display: "flex",
        justifyContent: "center",
        opacity: fade,
        transform: `translateY(${mix(16, 0, pop)}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          textAlign: "center",
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: isShort ? 44 : 46,
          lineHeight: 1.22,
          color: rift.pureWhite,
          textShadow: "0 4px 12px rgba(0,0,0,0.95), 0 0 4px #090717, 2px 2px 0 #090717, -2px -2px 0 #090717",
          maxWidth: isShort ? 980 : 1440,
        }}
      >
        {tokens.map((raw, i) => {
          const isEmph = /\*[^*]+\*/.test(raw);
          const word = raw.replace(/\*/g, "");
          const spoken = i / tokens.length <= progress + 0.08;
          return (
            <span
              key={i}
              style={{
                color: isEmph ? hiColor : spoken ? rift.pureWhite : "rgba(237,233,254,0.52)",
                display: "inline-block",
                marginRight: 11,
                transform: isEmph && spoken ? "scale(1.07)" : undefined,
                textShadow: isEmph ? `0 0 22px ${hiColor}, 0 4px 12px rgba(0,0,0,0.95)` : undefined,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Brand End Card Sting for Rift Realms (using the real solo logo asset + animated title).
 */
export const RiftEndSting: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const { width, height } = useVideoConfig();
  const isShort = height > width;
  if (t < at) return null;
  const lt = t - at;
  const bgOp = clamp(lt / 0.45);
  const logoP = easeOutBack(clamp((lt - 0.15) / 0.55));
  const textP = easeOutExpo(clamp((lt - 0.4) / 0.5));

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 44%, #261B4A 0%, ${rift.riftVoidDeep} 74%)`,
        opacity: bgOp,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: isShort ? 360 : 300,
          height: isShort ? 360 : 300,
          borderRadius: "50%",
          overflow: "hidden",
          border: `5px solid ${rift.solarGold}`,
          boxShadow: "0 0 70px rgba(124,58,237,0.75), 0 0 30px rgba(255,176,32,0.55)",
          transform: `scale(${mix(0.65, 1, logoP)})`,
        }}
      >
        <Img src={staticFile("realms/rift-realms-logo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div
        style={{
          marginTop: 32,
          textAlign: "center",
          opacity: textP,
          transform: `translateY(${mix(26, 0, textP)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: fonts.mythic,
            fontWeight: 900,
            fontSize: isShort ? 78 : 88,
            letterSpacing: 8,
            color: rift.cream,
            textShadow: "0 0 36px rgba(124,58,237,0.85)",
          }}
        >
          RIFT REALMS
        </div>
        <div
          style={{
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: isShort ? 30 : 32,
            letterSpacing: 4,
            color: rift.solarGoldLight,
            marginTop: 10,
          }}
        >
          BREAK THE RULES. SURVIVE THE REALM.
        </div>
      </div>
    </AbsoluteFill>
  );
};
