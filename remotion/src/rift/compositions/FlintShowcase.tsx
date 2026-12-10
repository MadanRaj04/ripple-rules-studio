import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../brand/fonts";
import { rift } from "../brand/tokens";
import { FlintRig } from "../character/FlintRig";
import { sampleFlint } from "../engine/keyframes";
import { MagicParticles } from "../fx/MagicParticles";
import { RiftPortal } from "../fx/RiftPortal";

const SAMPLES: { label: string; at: number }[] = [
  { label: "3-POINT HERO LANDING · IMPACT SQUASH", at: 9.32 },
  { label: "UPWARD CLAW PARRY · DETERMINED", at: 11.72 },
  { label: "3/4 ACTION GUARD · SMUG SMIRK", at: 13.0 },
  { label: "MID-AIR CLEAVE · BATTLE FIERCE", at: 16.02 },
  { label: "QUANTUM-TUNNEL THRUST · PHASE BLADE", at: 23.1 },
  { label: "VICTORY SHOULDER REST · SMUG", at: 26.2 },
];

/**
 * Interactive Studio Gallery: inspect Flint's overhauled cel-shaded design,
 * fitted tunic/boots, Rift Blade, and keyframed combat poses up close.
 */
export const FlintShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const idx = Math.floor(t / 2.0) % SAMPLES.length;
  const cur = SAMPLES[idx];
  const s = sampleFlint(cur.at);
  const centered = { ...s, visible: true, x: 640, y: 830, bodyRot: 0 };

  return (
    <AbsoluteFill style={{ background: rift.riftVoidDeep }}>
      <Img
        src={staticFile("realms/rift-realm-vista.jpg")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.42 }}
      />
      <RiftPortal t={t} x={1360} y={510} open={0.85} scale={0.95} />
      <MagicParticles t={t} count={40} windX={60} intensity={0.85} seed={5} />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <FlintRig state={centered} scale={1.65} t={t} vel={{ x: 260, y: 0 }} shadowOpacity={0.55} />
      </svg>

      <div
        style={{
          position: "absolute",
          left: 84,
          top: 72,
          fontFamily: fonts.mythic,
          fontWeight: 900,
          fontSize: 54,
          letterSpacing: 5,
          color: rift.solarGoldLight,
          textShadow: "0 4px 20px rgba(0,0,0,0.8)",
        }}
      >
        FLINT · CHARACTER &amp; COMBAT RIG v2
      </div>
      <div
        style={{
          position: "absolute",
          left: 84,
          top: 144,
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: 26,
          letterSpacing: 3,
          color: rift.cream,
          background: "rgba(20,17,43,0.82)",
          border: `2px solid ${rift.arcaneVioletLight}`,
          padding: "8px 20px",
          borderRadius: 10,
        }}
      >
        {cur.label}
      </div>
    </AbsoluteFill>
  );
};
