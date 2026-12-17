import React, { useMemo } from "react";
import { AbsoluteFill, CalculateMetadataFunction, Easing, Freeze, Sequence, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { fonts } from "../brand/fonts";
import { palette as c } from "../brand/tokens";
import { calculateEpisodeMetadata, type EpisodeProps } from "../engine/Episode";
import { EpisodeCtx } from "../engine/EpisodeContext";
import { Scene } from "../engine/Scene";
import type { EpisodeSpec, EpisodeTiming } from "../engine/types";
import { EPISODES } from "../episodes";
import { rift } from "../rift/brand/tokens";
import { fonts as riftFonts } from "../rift/brand/fonts";
import { SHORTS } from "../shorts";
import { globalAt, localAt, planShort, type PShot, type PVo, type ShortPlan, type W } from "../shorts/plan";
import type { ShortAt, ShortSpec } from "../shorts/types";

/**
 * SHORT CUT: a vertical 1080x1920 Short cut from a finished episode (see `src/shorts/types.ts`).
 * Pictures: the episode's scenes in `preview` mode (silent, no captions/HUD/text), re-framed through a 9:16 crop.
 * Sound: the episode's own voice takes, the scenes' sound effects inside each window, and music beds with ducking.
 */

const FPS = 30;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const inOut = Easing.bezier(0.45, 0, 0.25, 1);
const outBack = (x: number) => {
  const k = 1.9;
  return 1 + (k + 1) * (x - 1) ** 3 + k * (x - 1) ** 2;
};
export type ShortProps = { shortId: string; timing: EpisodeTiming | null };

export const calculateShortMetadata: CalculateMetadataFunction<ShortProps> = async (opts) => {
  const spec = SHORTS[opts.props.shortId];
  if (!spec) throw new Error(`Unknown Short "${opts.props.shortId}". Add it to src/shorts/index.ts`);
  const ep = EPISODES[spec.source];
  const epProps: EpisodeProps = { episodeId: spec.source, captions: false, timing: null };
  const md = await calculateEpisodeMetadata({ ...opts, props: epProps, defaultProps: epProps } as unknown as Parameters<typeof calculateEpisodeMetadata>[0]);
  const timing = (md.props as EpisodeProps).timing!;
  const plan = planShort(spec, ep, timing);
  return { durationInFrames: Math.ceil(plan.total * FPS), props: { ...opts.props, timing }, defaultOutName: `Short-${spec.id}` };
};

/* ------------------------------------------------------------------ the re-framed picture */
const ShotView: React.FC<{ p: PShot; ep: EpisodeSpec; timing: EpisodeTiming; endCard?: ShortSpec["endCard"]; endStart?: number; band?: number }> = ({ p, ep, timing, endCard, endStart, band }) => {
  const frame = useCurrentFrame();
  const lt = frame / FPS;
  const keys = (p.s.frame ?? [{ t: 0, cx: 960 }])
    .map((k) => ({ t: localAt(k.t, p.vo, p.start), cx: k.cx, cy: k.cy ?? 540, z: k.z ?? 1 }))
    .sort((a, b) => a.t - b.t);
  let k0 = keys[0];
  let k1 = keys[0];
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].t <= lt) k0 = keys[i];
    if (keys[i].t > lt) {
      k1 = keys[i];
      break;
    }
    k1 = keys[i];
  }
  const u = k1.t > k0.t ? inOut(clamp((lt - k0.t) / (k1.t - k0.t))) : 0;
  let cx = mix(k0.cx, k1.cx, u);
  let cy = mix(k0.cy, k1.cy, u);
  let z = mix(k0.z, k1.z, u);
  if (endCard?.zoomTo && endStart !== undefined) z = mix(z, endCard.zoomTo, Easing.out(Easing.cubic)(clamp((p.start + lt - endStart) / endCard.dur)));
  const punch = (p.s.punch ?? []).reduce((acc, q) => {
    const d = lt - localAt(q.t, p.vo, p.start);
    if (d < -0.06 || d > 0.8) return acc;
    return acc + (q.amt ?? 0.08) * (d < 0 ? (d + 0.06) / 0.06 : Math.exp(-d / 0.16));
  }, 0);
  z *= 1 + punch;
  // glitch jitter: a few frames of horizontal shake
  const jit = (p.s.glitch ?? []).reduce((acc: number, g: ShortAt) => {
    const d = lt - localAt(g, p.vo, p.start);
    return d >= 0 && d < 0.22 ? acc + (random(`gj${p.s.id}${frame}`) - 0.5) * 40 : acc;
  }, 0);
  const top = p.s.paneTop ?? band ?? 0;
  const H = 1080 / z;
  const Wd = (H * 1080) / (1920 - top);
  cx = clamp(cx, Wd / 2, 1920 - Wd / 2);
  cy = clamp(cy, H / 2, 1080 - H / 2);
  const S = (1920 - top) / H;
  const tt = timing.scenes[p.sceneIdx];
  const off = Math.round(p.footage * FPS);
  const maxF = (tt.frames ?? Math.ceil(tt.seconds * FPS)) - 1;
  const src = ep.scenes[p.sceneIdx];
  const spec = useMemo(() => (p.s.board ? { ...src, overlays: [] } : src), [src, p.s.board]);
  const inner = <Scene spec={spec} timing={tt} captions={false} preview />;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: c.ink, ...(top ? { top, height: 1920 - top } : {}) }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: "0 0",
          transform: `translate(${jit}px, 0px) scale(${S}) translate(${-(cx - Wd / 2)}px, ${-(cy - H / 2)}px)`,
        }}
      >
        {off + frame > maxF ? (
          <Freeze frame={maxF}>{inner}</Freeze>
        ) : (
          <Sequence from={-off} layout="absolute-fill">
            {inner}
          </Sequence>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ an explanation board, full width */
const BOARD_W = 960;
const BoardCard: React.FC<{ p: PShot; ep: EpisodeSpec; timing: EpisodeTiming }> = ({ p, ep, timing }) => {
  const frame = useCurrentFrame();
  const src = ep.scenes[p.board!.sceneIdx];
  const tt = timing.scenes[p.board!.sceneIdx];
  // only the board: no stage, no people behind it
  const spec = useMemo(() => ({ ...src, stage3d: undefined, hooks: [], overlays: (src.overlays ?? []).filter((o) => o.type === "diagram") }) as EpisodeSpec["scenes"][number], [src]);
  const [x, y, w, h] = p.s.board!.rect;
  const k = BOARD_W / w;
  const off = Math.round(p.board!.footage * FPS);
  const maxF = (tt.frames ?? Math.ceil(tt.seconds * FPS)) - 1;
  const inner = <Scene spec={spec} timing={tt} captions={false} preview />;
  return (
    <div style={{ position: "absolute", left: (1080 - BOARD_W) / 2, top: p.s.board!.y ?? 200, width: BOARD_W, height: h * k, overflow: "hidden", borderRadius: 26 * k, boxShadow: "0 18px 40px rgba(8,6,20,0.55)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `scale(${k}) translate(${-x}px, ${-y}px)` }}>
        {off + frame > maxF ? <Freeze frame={maxF}>{inner}</Freeze> : <Sequence from={-off} layout="absolute-fill">{inner}</Sequence>}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ text */
const STROKE: React.CSSProperties = { WebkitTextStroke: `14px ${c.ink}`, paintOrder: "stroke fill" };

/** y moves with the shot's captionY keys, so a caption can jump with a camera cut mid-phrase */
type Chunk = { words: W[]; start: number; end: number; tone: PVo["tone"]; y: (t: number) => number };
const buildChunks = (plan: ShortPlan): Chunk[] => {
  const out: Chunk[] = [];
  for (const v of plan.vo) {
    const sh = plan.shots[v.shot];
    const cy = sh.s.captionY ?? 1290;
    const yAt = (tg: number) => (typeof cy === "number" ? cy : cy.reduce((acc, k) => (tg - sh.start >= localAt(k.t, sh.vo, sh.start) ? k.y : acc), cy[0]?.y ?? 1290));
    let cur: W[] = [];
    const groups: W[][] = [];
    v.words.forEach((w, i) => {
      cur.push(w);
      const brk = /[.,!?;:]$/.test(w.w.replace(/\*/g, "")) || cur.length >= 3 || i === v.words.length - 1;
      if (brk) {
        groups.push(cur);
        cur = [];
      }
    });
    groups.forEach((g, i) => {
      const next = groups[i + 1];
      out.push({ words: g, start: g[0].t - 0.04, end: next ? next[0].t - 0.04 : v.start + v.dur + 0.12, tone: v.tone, y: yAt });
    });
  }
  return out;
};

const Captions: React.FC<{ chunks: Chunk[]; t: number }> = ({ chunks, t }) => {
  const ch = chunks.find((k) => t >= k.start && t < k.end);
  if (!ch) return null;
  const hi = ch.tone === "rift" ? rift.solarGoldLight : c.mint;
  const pop = clamp((t - ch.start) / 0.09);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: ch.y(t) - 120, height: 240, display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "center", columnGap: 22, rowGap: 0, scale: String(0.86 + 0.14 * outBack(pop)) }}>
      {ch.words.map((w, i) => {
        const lastOn = ch.words.reduce((acc, x, j) => (t >= x.t - 0.02 ? j : acc), -1);
        const on = t >= w.t - 0.02;
        const fresh = clamp((t - w.t) / 0.12);
        return (
          <span
            key={i}
            style={{
              ...STROKE,
              fontFamily: fonts.display,
              fontWeight: 700,
              fontSize: 92,
              lineHeight: 1.05,
              letterSpacing: 1,
              color: on ? (i === lastOn ? hi : c.cream) : "rgba(255,244,224,0.55)",
              display: "inline-block",
              scale: on && fresh < 1 ? String(1 + 0.1 * (1 - fresh)) : "1",
            }}
          >
            {w.w.replace(/\*/g, "").toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};

const Title: React.FC<{ lines: [string, string]; o: number; band?: boolean }> = ({ lines, o, band }) => (
  <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
    {band ? null : <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 560, background: "linear-gradient(rgba(18,15,36,0.72), rgba(18,15,36,0))" }} />}
    <div style={{ position: "absolute", left: 60, right: 60, top: 196, textAlign: "center", fontFamily: fonts.display, fontWeight: 700, lineHeight: 1.08 }}>
      <div style={{ ...STROKE, WebkitTextStroke: `12px ${c.ink}`, fontSize: band ? 70 : 62, color: c.cream, letterSpacing: 1 }}>{lines[0]}</div>
      <div style={{ ...STROKE, WebkitTextStroke: `12px ${c.ink}`, fontSize: band ? 94 : 80, color: c.mint, letterSpacing: 1 }}>{lines[1]}</div>
    </div>
  </AbsoluteFill>
);

const Stamp: React.FC<{ text: string; lt: number; y: number }> = ({ text, lt, y }) => {
  if (lt < 0) return null;
  const p = clamp(lt / 0.18);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y - 90, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          rotate: "-7deg",
          scale: String(2.3 - 1.3 * outBack(p)),
          opacity: clamp(lt / 0.06),
          background: c.cream,
          border: `10px solid ${c.mint}`,
          outline: `6px solid ${c.ink}`,
          borderRadius: 26,
          padding: "10px 46px",
          boxShadow: "0 14px 0 rgba(18,15,36,0.55)",
        }}
      >
        {/* plain dark letters, no outline (lesson 150) */}
        <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 120, color: c.ink, letterSpacing: 4 }}>{text}</span>
      </div>
    </div>
  );
};

const Tag: React.FC<{ text: string; lt: number }> = ({ text, lt }) => {
  if (lt < 0) return null;
  const p = Easing.out(Easing.cubic)(clamp(lt / 0.3));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 418, display: "flex", justifyContent: "center", opacity: p, translate: `${(1 - p) * -60}px 0px` }}>
      <div style={{ background: "rgba(18,15,36,0.86)", borderLeft: `10px solid ${c.mint}`, borderRadius: 14, padding: "10px 26px", fontFamily: fonts.display, fontWeight: 700, fontSize: 36, letterSpacing: 3, color: c.cream }}>
        {text}
      </div>
    </div>
  );
};

/** the running label: pops on every change */
const Count: React.FC<{ keys: { t: number; text: string }[]; lt: number; top: number }> = ({ keys, lt, top }) => {
  const k = keys.reduce<{ t: number; text: string } | null>((acc, q) => (lt >= q.t - 1e-3 ? q : acc), null);
  if (!k) return null;
  const pop = clamp((lt - k.t) / 0.2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
      <div style={{ scale: String(1 + 0.22 * (1 - Easing.out(Easing.cubic)(pop))), background: "rgba(18,15,36,0.88)", border: `7px solid ${c.mint}`, borderRadius: 60, padding: "6px 46px 10px", fontFamily: fonts.display, fontWeight: 700, fontSize: 84, lineHeight: 1.15, letterSpacing: 3, color: c.cream }}>
        {k.text}
      </div>
    </div>
  );
};

const Glitch: React.FC<{ lt: number; frame: number }> = ({ lt, frame }) => {
  if (lt < 0 || lt > 0.24) return null;
  const k = 1 - lt / 0.24;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: (random(`gx${frame}${i}`) - 0.5) * 120,
            width: 1200,
            top: random(`gy${frame}${i}`) * 1920,
            height: 6 + random(`gh${frame}${i}`) * 48,
            background: i % 3 === 0 ? rift.solarGoldLight : i % 3 === 1 ? rift.arcaneVioletLight : c.cream,
            opacity: 0.35 * k,
          }}
        />
      ))}
      <AbsoluteFill style={{ background: c.cream, opacity: lt < 0.05 ? 0.35 : 0 }} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ lt: number; card: NonNullable<ShortSpec["endCard"]>; t: number }> = ({ lt, card, t }) => {
  if (lt < 0) return null;
  const dim = clamp(lt / 0.35);
  const p1 = outBack(clamp((lt - 0.1) / 0.3));
  const p2 = outBack(clamp((lt - 0.55) / 0.3));
  const bob = Math.sin(t * 7) * 12;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: c.ink, opacity: 0.45 * dim }} />
      <div style={{ position: "absolute", left: 40, right: 40, top: 330, textAlign: "center", fontFamily: riftFonts.mythic, fontWeight: 900, lineHeight: 1.02, scale: String(0.6 + 0.4 * p1), opacity: clamp((lt - 0.1) / 0.15) }}>
        <div style={{ fontSize: 132, color: rift.cream, letterSpacing: 4, textShadow: `0 0 34px ${rift.arcaneViolet}` }}>{card.lines[0]}</div>
        <div style={{ fontSize: 150, color: rift.solarGoldLight, letterSpacing: 4, textShadow: `0 0 40px ${rift.solarGold}` }}>{card.lines[1]}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1230, display: "flex", flexDirection: "column", alignItems: "center", opacity: clamp((lt - 0.55) / 0.15), scale: String(0.7 + 0.3 * p2) }}>
        <div style={{ background: `linear-gradient(90deg, ${c.mint}, ${rift.solarGold})`, border: `6px solid ${c.ink}`, borderRadius: 60, padding: "20px 56px", boxShadow: "0 10px 0 rgba(18,15,36,0.6)" }}>
          {/* plain dark letters, no outline (lesson 150) */}
          <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 64, color: c.ink, letterSpacing: 5 }}>{card.cta}</span>
        </div>
        <div style={{ marginTop: 26, translate: `0px ${bob}px`, fontFamily: fonts.display, fontWeight: 700, fontSize: 110, lineHeight: 1, color: c.cream, ...STROKE, WebkitTextStroke: `12px ${c.ink}` }}>↓</div>
      </div>
    </AbsoluteFill>
  );
};

/** the end card in Pip's world: cream and mint, the channel's own letters, no violet */
const EndCardRipple: React.FC<{ lt: number; card: NonNullable<ShortSpec["endCard"]>; t: number }> = ({ lt, card, t }) => {
  if (lt < 0) return null;
  const dim = clamp(lt / 0.35);
  const p1 = outBack(clamp((lt - 0.1) / 0.3));
  const p2 = outBack(clamp((lt - 0.55) / 0.3));
  const fit = (s: string, max: number) => Math.min(max, Math.floor(1500 / Math.max(1, s.length)));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(rgba(18,15,36,${0.82 * dim}) 0%, rgba(18,15,36,${0.72 * dim}) 42%, rgba(18,15,36,${0.3 * dim}) 62%, rgba(18,15,36,${0.72 * dim}) 100%)` }} />
      <div style={{ position: "absolute", left: 50, right: 50, top: 330, textAlign: "center", fontFamily: fonts.display, fontWeight: 700, lineHeight: 1.06, letterSpacing: 1, scale: String(0.6 + 0.4 * p1), opacity: clamp((lt - 0.1) / 0.15) }}>
        <div style={{ ...STROKE, fontSize: fit(card.lines[0], 130), color: c.cream }}>{card.lines[0]}</div>
        <div style={{ ...STROKE, fontSize: fit(card.lines[1], 150), color: c.mint }}>{card.lines[1]}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1230, display: "flex", flexDirection: "column", alignItems: "center", opacity: clamp((lt - 0.55) / 0.15), scale: String(0.7 + 0.3 * p2) }}>
        <div style={{ background: c.mint, border: `6px solid ${c.ink}`, borderRadius: 60, padding: "20px 56px", boxShadow: "0 10px 0 rgba(18,15,36,0.6)" }}>
          <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 64, color: c.ink, letterSpacing: 5 }}>{card.cta}</span>
        </div>
        <div style={{ marginTop: 26, translate: `0px ${Math.sin(t * 7) * 12}px`, fontFamily: fonts.display, fontWeight: 700, fontSize: 110, lineHeight: 1, color: c.cream, ...STROKE, WebkitTextStroke: `12px ${c.ink}` }}>↓</div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the Short */
export const ShortCut: React.FC<ShortProps> = ({ shortId, timing }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const spec = SHORTS[shortId];
  const ep = spec ? EPISODES[spec.source] : undefined;
  const plan = useMemo(() => (spec && ep && timing ? planShort(spec, ep, timing) : null), [spec, ep, timing]);
  const chunks = useMemo(() => (plan ? buildChunks(plan) : []), [plan]);
  if (!spec || !ep || !timing || !plan) return <AbsoluteFill style={{ background: c.midnight }} />;
  const t = frame / FPS;
  const total = durationInFrames / FPS;
  const G = (at: ShortAt) => globalAt(at, plan);
  const titleUntil = spec.title ? G(spec.title.until) : 0;
  const speaking = (tg: number) =>
    plan.vo.reduce((acc, v) => {
      const a = clamp((tg - (v.start - 0.12)) / 0.12);
      const r = clamp((v.start + v.dur + 0.25 - tg) / 0.25);
      return Math.max(acc, Math.min(a, r));
    }, 0);
  const vv = spec.voiceVolume ?? 0.85;
  return (
    <EpisodeCtx.Provider value={{ ep, timing }}>
      <AbsoluteFill style={{ background: c.ink }}>
        {plan.shots.map((p) => {
          const from = Math.round(p.start * FPS);
          const to = Math.round((p.start + p.dur) * FPS);
          return (
            <Sequence key={p.s.id} from={from} durationInFrames={Math.max(1, to - from)} name={`shot ${p.s.id}`}>
              <ShotView p={p} ep={ep} timing={timing} endCard={p === plan.shots[plan.shots.length - 1] ? spec.endCard : undefined} endStart={plan.endStart} band={spec.band} />
              {p.board ? <BoardCard p={p} ep={ep} timing={timing} /> : null}
            </Sequence>
          );
        })}

        {spec.band ? <div style={{ position: "absolute", left: 0, right: 0, top: spec.band - 8, height: 8, background: c.mint, opacity: plan.endStart === undefined ? 1 : 1 - clamp((t - plan.endStart) / 0.2) }} /> : null}
        {spec.title && t < titleUntil ? <Title lines={spec.title.lines} band={spec.band !== undefined} o={clamp((titleUntil - t) / (spec.band ? 0.08 : 0.25))} /> : null}
        {plan.shots.map((p) =>
          // on the same whole frame as the picture's cut (a start of 3.98 s is frame 119, at 3.967 s)
          frame >= Math.round(p.start * FPS) && frame < Math.round((p.start + p.dur) * FPS) ? (
            <React.Fragment key={`ov${p.s.id}`}>
              {p.s.count && t >= titleUntil && !(plan.endStart !== undefined && t >= plan.endStart) ? <Count top={spec.band ? 226 : 196} lt={Math.max(0, t - p.start)} keys={p.s.count.map((q) => ({ t: localAt(q.at, p.vo, p.start), text: q.text }))} /> : null}
              {p.s.tag ? <Tag text={p.s.tag.text} lt={t - p.start - localAt(p.s.tag.at, p.vo, p.start)} /> : null}
              {p.s.stamp ? <Stamp text={p.s.stamp.text} y={p.s.stamp.y ?? 700} lt={t - p.start - localAt(p.s.stamp.at, p.vo, p.start)} /> : null}
              {(p.s.glitch ?? []).map((g, i) => (
                <Glitch key={i} frame={frame} lt={t - p.start - localAt(g, p.vo, p.start)} />
              ))}
            </React.Fragment>
          ) : null,
        )}
        {plan.endStart === undefined || t < plan.endStart ? <Captions chunks={chunks} t={t} /> : null}
        {spec.endCard && plan.endStart !== undefined ? spec.endCard.tone === "ripple" ? <EndCardRipple card={spec.endCard} lt={t - plan.endStart} t={t} /> : <EndCard card={spec.endCard} lt={t - plan.endStart} t={t} /> : null}

        {/* voice */}
        {plan.vo.map((v, i) => (
          <Sequence key={`vo${i}`} from={Math.round(v.start * FPS)} durationInFrames={Math.ceil((v.dur + 0.3) * FPS)} name={`VO ${i}`}>
            <Audio src={staticFile(v.file)} trimBefore={Math.round(v.trim * FPS) || undefined} volume={vv} />
          </Sequence>
        ))}
        {/* sound effects */}
        {plan.sfx.map((s, i) => (
          <Sequence key={`sfx${i}`} from={Math.max(0, Math.round(s.at * FPS))} name={`SFX ${s.src}`}>
            <Audio
              src={staticFile(s.src)}
              volume={s.dur === undefined ? s.volume : (f: number) => s.volume * clamp((s.dur! - f / FPS) / 0.04)}
              trimAfter={s.dur === undefined ? undefined : Math.max(1, Math.round((s.dur + 0.05) * FPS))}
            />
          </Sequence>
        ))}
        {/* music beds, ducked under the voice */}
        {(spec.music ?? []).map((m, i) => {
          const a = G(m.from);
          const b = m.until !== undefined ? G(m.until) : total;
          const from = Math.round(a * FPS);
          const len = Math.max(1, Math.round((b - a) * FPS));
          const fi = m.fadeIn ?? 0.02;
          const fo = m.fadeOut ?? 0.3;
          const duck = spec.duck ?? 0.5;
          return (
            <Sequence key={`mu${i}`} from={from} durationInFrames={len} name={`Music ${m.src}`}>
              <Audio
                src={staticFile(m.src)}
                trimBefore={Math.round((m.offset ?? 0) * FPS) || undefined}
                volume={(f: number) => {
                  const tl = f / FPS;
                  const env = Math.min(clamp(tl / fi), clamp((b - a - tl) / fo));
                  return (m.volume ?? 0.6) * env * (1 - (1 - duck) * speaking(a + tl));
                }}
              />
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </EpisodeCtx.Provider>
  );
};
