import React from "react";
import { AbsoluteFill, Easing, Sequence, getStaticFiles, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { palette } from "../brand/tokens";
import { fonts } from "../brand/fonts";
import { SETS } from "../world/sets";
import { Bokeh, ColorGrade, Dust, Finish, GodRays, Particles, Rain, RippleRing, SpeedLines } from "../world/fx";
import { Actor, ActorShadow, Prop, actorSize, actorState, propFrame, sceneLight } from "./Entities";
import { BUILDS, figureHeight } from "../character/rig";
import { LOOKS, Look } from "../character/looks";
import { Burst, Weather } from "../world/weather";
import { Insert } from "../overlays/Inserts";
import { autoBeatZoom, deadStretches } from "./retention";
import { autoStrikes, sceneAmbience } from "./ambience";
import { FOLEY_MAP, FOLEY_VOLUME, STRICT_DUCK_DB, buildSpeechDuckCurve, dbToGain } from "./audioMix";
import { useEpisode } from "./EpisodeContext";
import { SceneStage } from "../stage3d/SceneStage";
import { RiftStage } from "../rift/stage/RiftStage";
import { Layer, SceneProvider, layerWindow, worldToScreen, Cam } from "./SceneContext";
import { ForegroundFrame, checkBlockingGuardrails, resolveCameraShot, sortDeterministic } from "./cinematography";
import { resolveAt, sampleNumber } from "./timing";
import type { ActorSpec, HookSpec, OverlaySpec, PropSpec, SceneSpec, TimedScene } from "./types";
import { SleepBrainDiagram, AdenosineDiagram } from "../overlays/Science";
import { DaySixDiagram, DilemmaDiagram, DreamDiagram, DropDiagram, NewsDamDiagram, ReportSleepDiagram, TrySleepDiagram } from "../overlays/World";
import { ChannelRevealDiagram, DuoEndDiagram, FalseVacuumDiagram, RealmVoteDiagram, ReportTunnelDiagram, WaveSplitDiagram } from "../overlays/Rift";
import { AgeEndDiagram, AgeVoteDiagram, DuoSting, AmnesiaDiagram, MiceDiagram, MissedCallsDiagram, ReportAgeDiagram, ScarfNoteDiagram, TeenBrainDiagram, VoiceNoteDiagram } from "../overlays/Age";
import { FanEffectDiagram, MemoryDilemmaDiagram, MemoryFilterDiagram, RawReplayDiagram, ReportMemoryDiagram } from "../overlays/Memory";
import { DocumentOverlay, FactCard, SpeechBubble, StakesTracker } from "../overlays/DiegeticUI";
import type { ScreenRect } from "./safeZone";
import {
  BigWord,
  Callout,
  Caption,
  ChapterCard,
  Compare,
  Countdown,
  EarthSpinDiagram,
  EndCard,
  FactBanner,
  Hud,
  ListPanel,
  LogoSting,
  NameTag,
  ActorMeter,
  Question,
  RippleReport,
  RuleCard,
  Stamp,
  StatMeter,
  Teaser,
  TitleCard,
  TimeTag,
  OldPhoto,
  MEMORY_FILTER,
} from "../overlays/Overlays";

const DEFAULT_LIFE: Record<OverlaySpec["type"], number> = {
  title: 4,
  nameTag: 3,
  meter: 3.2,
  stat: 4.5,
  bigWord: 2.6,
  ruleCard: 3.6,
  diagram: 999,
  report: 999,
  endCard: 999,
  logoSting: 2.4,
  chapter: 3.2,
  teaser: 2.6,
  stamp: 2,
  timeTag: 3,
  compare: 5,
  countdown: 4,
  callout: 3,
  list: 8,
  fact: 4.5,
  question: 3.5,
  speechBubble: 3.2,
  factCard: 4.8,
  document: 5.0,
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = Easing.bezier(0.16, 1, 0.3, 1);
const loggedBlocking = new Set<string>();

/** attack/hold/release envelope for hooks */
const env = (t: number, a: number, hold: number, atk = 0.08, rel = 0.35) => {
  if (t < a || t > a + atk + hold + rel) return 0;
  if (t < a + atk) return out((t - a) / atk);
  if (t < a + atk + hold) return 1;
  return 1 - Easing.bezier(0.45, 0, 0.25, 1)((t - a - atk - hold) / rel);
};

type Props = { spec: SceneSpec; timing: TimedScene; captions: boolean; /** montage slice: no audio, captions, HUD or text overlays (diagrams still play) */ preview?: boolean };

/** world px from an actor's anchor (feet if grounded, hip if floating) up to the top of the head */
const headAbove = (actor: ActorSpec, spec: SceneSpec, keyScale: number, grounded: boolean) => {
  const L = BUILDS[(LOOKS[actor.look] as Look).build ?? "adult"];
  const h = grounded ? figureHeight((LOOKS[actor.look] as Look).build) : L.torso + L.neck + L.headR * 2;
  return h * keyScale * actorSize(actor, spec);
};

export const Scene: React.FC<Props> = ({ spec, timing, captions, preview = false }) => {
  const ep = useEpisode()?.ep;
  const voiceVolume = ep?.voiceVolume ?? 1;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tReal = frame / fps;
  const set = SETS[spec.set];
  const hooks = spec.hooks ?? [];

  // freeze-frame hook: the picture holds while VO keeps going
  let t = tReal;
  let frozen: Extract<HookSpec, { type: "freeze" }> | null = null;
  let frozenLt = 0;
  for (const h of hooks) {
    if (h.type !== "freeze") continue;
    const a = resolveAt(h.at, timing);
    const d = h.dur ?? 1.4;
    if (tReal >= a && tReal <= a + d) {
      t = a;
      frozen = h;
      frozenLt = tReal - a;
    }
  }

  // camera: either preset-driven cinematography (Section 1) or legacy keyed camera (+ handheld drift)
  const ck = spec.camera ?? [];
  const shot = resolveCameraShot(spec, timing, t, fps, set.w, set.h);
  const cam: Cam = shot
    ? { ...shot.cam }
    : {
        // layered, non-repeating handheld drift (an operator breathing, not a sine wave)
        x: sampleNumber(ck, "x", t, timing, set.w / 2) + Math.sin(t * 0.45) * 4 + Math.sin(t * 1.13 + 1.7) * 1.8 + Math.sin(t * 2.71 + 0.4) * 0.6,
        y: sampleNumber(ck, "y", t, timing, set.h / 2) + Math.cos(t * 0.33) * 3.5 + Math.sin(t * 0.97 + 2.3) * 1.6 + Math.sin(t * 2.31 + 1.1) * 0.5,
        zoom: sampleNumber(ck, "zoom", t, timing, 1) * (1 + Math.sin(t * 0.21 + 0.5) * 0.004),
        roll: sampleNumber(ck, "roll", t, timing, 0) + Math.sin(t * 0.29 + 0.9) * 0.22,
      };

  // retention: creep in slowly through long stretches where nothing new happens (skipped when preset drift drives the shot)
  if (!shot && spec.autoBeats !== false && !spec.montage) cam.zoom *= autoBeatZoom(deadStretches(spec, timing, 6), tReal);

  // camera follow: blend toward an actor while a follow window is active
  for (const f of spec.follow ?? []) {
    const actor = (spec.actors ?? []).find((x) => x.id === f.actor);
    if (!actor) continue;
    const a = resolveAt(f.at, timing);
    const b = f.until !== undefined ? resolveAt(f.until, timing) : Infinity;
    const wgt = Math.max(0, Math.min(1, (t - a) / 0.8, (b - t) / 0.8));
    if (wgt <= 0) continue;
    const st = actorState(actor, t, timing);
    const k = wgt * wgt * (3 - 2 * wgt);
    cam.x += (st.x + (f.dx ?? 0) - cam.x) * k;
    cam.y += (st.y + (f.dy ?? 0) - cam.y) * k;
  }

  // never show past the edge of a set: below the floor or beyond its sides there is nothing drawn
  // (open backdrops like orbit and void are endless and exempt)
  const keepInSet = () => {
    if (spec.set === "orbit" || spec.set === "void") return;
    cam.zoom = Math.max(cam.zoom, 1920 / set.w, 1080 / set.h);
    const hw = 960 / cam.zoom;
    const hh = 540 / cam.zoom;
    cam.x = Math.min(set.w - hw, Math.max(hw, cam.x));
    cam.y = Math.min(set.h - hh, Math.max(hh - (spec.headroom ?? 0), cam.y));
  };
  keepInSet();

  // hooks that move the camera / screen
  let shakeX = 0;
  let shakeY = 0;
  let flash = 0;
  let flashColor: string = palette.cream;
  let letterbox = 0;
  let speed = 0;
  let glitch = 0;
  for (const h of hooks) {
    const a = resolveAt(h.at, timing);
    switch (h.type) {
      case "punch": {
        const e = env(tReal, a, h.dur ?? 1.1, 0.09, 0.4);
        if (e > 0) {
          cam.zoom *= 1 + ((h.zoom ?? 1.3) - 1) * e;
          if (h.x !== undefined) cam.x += (h.x - cam.x) * e;
          if (h.y !== undefined) cam.y += (h.y - cam.y) * e;
        }
        break;
      }
      case "shake": {
        const d = h.dur ?? 0.6;
        if (tReal >= a && tReal <= a + d) {
          const k = (1 - (tReal - a) / d) * (h.amp ?? 18);
          const fi = Math.floor(tReal * 30);
          shakeX += (random(`shx${fi}`) - 0.5) * 2 * k;
          shakeY += (random(`shy${fi}`) - 0.5) * 2 * k;
        }
        break;
      }
      case "flash": {
        const d = h.dur ?? 0.4;
        if (tReal >= a && tReal <= a + d) {
          flash = Math.max(flash, 1 - (tReal - a) / d);
          flashColor = h.color ?? palette.cream;
        }
        break;
      }
      case "letterbox": {
        const b = h.until !== undefined ? resolveAt(h.until, timing) : timing.seconds + 1;
        letterbox = Math.max(letterbox, clamp(Math.min((tReal - a) / 0.45, (b - tReal) / 0.45)));
        break;
      }
      case "speedlines": {
        const b = h.until !== undefined ? resolveAt(h.until, timing) : a + 1.5;
        speed = Math.max(speed, clamp(Math.min((tReal - a) / 0.2, (b - tReal) / 0.3)));
        break;
      }
      case "glitch": {
        const d = h.dur ?? 0.5;
        if (tReal >= a && tReal <= a + d) glitch = 1 - (tReal - a) / d;
        break;
      }
      default:
        break;
    }
  }
  keepInSet();
  if (glitch > 0) {
    const fi = Math.floor(tReal * 30);
    shakeX += (random(`glx${fi}`) - 0.5) * 40 * glitch;
  }

  // set options: static props + animated numeric keys
  const setValues: Record<string, number | string | boolean> = { ...(spec.setProps ?? {}) };
  const sk = spec.setKeys ?? [];
  const animated = new Set<string>();
  sk.forEach((k) => Object.keys(k).forEach((p) => p !== "at" && p !== "ease" && animated.add(p)));
  animated.forEach((p) => {
    setValues[p] = sampleNumber(sk as { at: string | number }[], p as never, t, timing, Number(setValues[p] ?? 0));
  });

  const actors = spec.actors ?? [];
  const props = spec.props ?? [];
  const headBoxes: ScreenRect[] = actors
    .map((a) => {
      const st = actorState(a, t, timing);
      if (st.opacity < 0.1) return null;
      const grounded = a.grounded ?? true;
      const h = headAbove(a, spec, st.scale, grounded);
      const r = 54 * st.scale * actorSize(a, spec);
      const center = worldToScreen(cam, st.x, st.y - h + r);
      return { x: center.x - r, y: center.y - r, w: r * 2, h: r * 2 };
    })
    .filter((b): b is ScreenRect => b !== null);
  const useDeterministicSort = Boolean(shot) || actors.some((a) => a.zIndex !== undefined) || props.some((p) => p.zIndex !== undefined);
  const byLayer = <T extends { layer?: string }>(arr: T[], l: string) => arr.filter((a) => (a.layer ?? "mid") === l);
  const orderActors = (arr: ActorSpec[]) => (useDeterministicSort ? sortDeterministic(arr, (a) => actorState(a, t, timing).y) : arr);
  const orderProps = (arr: PropSpec[]) => (useDeterministicSort ? sortDeterministic(arr, (p) => propFrame(p, props.indexOf(p) + 1, t, timing).y) : arr);
  const renderActors = (arr: ActorSpec[]) => orderActors(arr).map((a) => <Actor key={a.id} a={a} seed={actors.indexOf(a) + 1} />);
  const renderProps = (arr: PropSpec[]) => orderProps(arr).map((p) => <Prop key={props.indexOf(p)} p={p} seed={props.indexOf(p) + 1} />);
  const renderShadows = (arr: ActorSpec[]) => orderActors(arr).map((a) => <ActorShadow key={a.id} a={a} />);

  // depth of field: wide shots stay sharp, pushing in throws the background out of focus (legacy scenes).
  // Preset scenes disable animated dof blur and use crisp 3-layer separation (static <=2px blur on tight closeup).
  let dof = shot ? 0 : clamp((cam.zoom - 1.08) / 0.55) * (spec.dof ?? 1);
  if (!shot) {
    for (const h of hooks) {
      if (h.type !== "focus") continue;
      const a = resolveAt(h.at, timing);
      const b = h.until !== undefined ? resolveAt(h.until, timing) : a + 3;
      const k = clamp(Math.min((tReal - a) / 0.5, (b - tReal) / 0.5));
      dof = Math.max(dof, k * (h.amount ?? 1));
    }
  }
  const ctx = {
    spec,
    scene: timing,
    t,
    cam,
    setW: set.w,
    setH: set.h,
    setValues,
    dof,
    presetDepthMode: Boolean(shot),
    staticBgBlur: shot?.staticBgBlur ?? 0,
    rimBoost: shot?.rimBoost ?? false,
  };
  // dev-mode blocking guardrails (only active when preset mode or blockingCheck is explicitly enabled)
  if (!preview && process.env.NODE_ENV !== "production" && spec.blockingCheck !== false && (shot || spec.blockingCheck)) {
    const warnings = checkBlockingGuardrails(spec, timing, t, cam, shot?.foreground ?? null);
    for (const w of warnings) {
      const k = `${spec.id}|${w.kind}|${w.actors.join(",")}`;
      if (!loggedBlocking.has(k) && loggedBlocking.size < 200) {
        loggedBlocking.add(k);
        console.warn(w.message);
      }
    }
  }
  const lightningHooks = hooks.filter((h) => h.type === "lightning").map((h) => resolveAt(h.at, timing));
  const bursts = hooks.flatMap((h, i) => (h.type === "burst" ? [{ ...h, a: resolveAt(h.at, timing), i }] : []));
  const floorY = set.floor ?? 900;
  const amb = sceneAmbience(spec);
  const ambOut = spec.ambienceOut !== undefined ? resolveAt(spec.ambienceOut, timing) * fps : null;
  const strictDuckAmb = Boolean(ep?.strictDucking || spec.duckAmbience || ep?.music?.duckDb !== undefined);
  const ambDuckCurve = React.useMemo(() => {
    if (!strictDuckAmb || !amb) return null;
    const totalF = Math.max(1, Math.ceil(timing.seconds * fps));
    const wins = timing.lines.map((l) => ({ startFrame: l.start * fps, endFrame: (l.start + l.dur) * fps }));
    return buildSpeechDuckCurve(wins, fps, totalF, dbToGain(ep?.music?.duckDb ?? STRICT_DUCK_DB));
  }, [strictDuckAmb, amb, timing.seconds, timing.lines, fps, ep?.music?.duckDb]);
  const overlayFoley = (spec.overlays ?? []).flatMap((o, i) => {
    if (!o.sfx) return [];
    const kind = o.sfx === true ? "pop" : o.sfx;
    return [{ key: `ovf${i}`, at: resolveAt(o.at, timing), kind, volume: FOLEY_VOLUME[kind] }];
  });
  const thunder = [...lightningHooks, ...(spec.weather?.kind === "storm" ? autoStrikes(timing.seconds) : [])];
  const insertCuts = hooks.filter((h) => h.type === "insert").map((h) => resolveAt(h.at, timing));
  // insert shot (cutaway) active right now?
  let insert: (Extract<HookSpec, { type: "insert" }> & { a: number; b: number }) | null = null;
  for (const h of hooks) {
    if (h.type !== "insert") continue;
    const a = resolveAt(h.at, timing);
    const b = h.until !== undefined ? resolveAt(h.until, timing) : a + (h.dur ?? 2.6);
    if (tReal >= a && tReal < b) insert = { ...h, a, b };
  }
  const light = sceneLight(spec);
  const grade = spec.grade ?? set.grade ?? "none";
  const clipPath = ep ? `episodes/${ep.id}/clips/${spec.id}.mp4` : "";
  const clip = clipPath && getStaticFiles().some((sf) => sf.name === clipPath) ? clipPath : null;

  return (
    <AbsoluteFill style={{ background: palette.midnight, overflow: "hidden" }}>
      <SceneProvider value={ctx}>
        {clip ? (
          // a hand-made clip for this scene (public/episodes/<episode>/clips/<scene>.mp4) replaces its picture; the
          // scene's voice, music, sfx and captions still play over it (the clip's own sound is muted)
          <Video src={staticFile(clip)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : spec.montage ? (
          <Montage spec={spec} />
        ) : spec.rift ? (
          <>
            {/* the painted Rift stage (src/rift/stage): the tear, Flint, the Warden, 2D figures */}
            <RiftStage spec={spec} timing={timing} t={t} />
            <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              {frozen ? <rect width={1920} height={1080} fill="#55606E" opacity={0.35} style={{ mixBlendMode: "color" }} /> : null}
              <Finish />
              {glitch > 0 ? <GlitchBars t={tReal} k={glitch} /> : null}
            </svg>
          </>
        ) : spec.stage3d ? (
          <>
            {/* a true 3D scene: room, keyed camera, 3D-rigged actors (src/stage3d) */}
            <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, ...(spec.memory ? { filter: MEMORY_FILTER } : {}) }}>
              <SceneStage spec={spec} timing={timing} t={t} opts={setValues} zoom={cam.zoom} />
            </AbsoluteFill>
            <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              {spec.weather ? <Weather spec={spec.weather} pass="front" lightningHooks={lightningHooks} floorY={1080} /> : null}
              {(spec.ripples ?? []).map((r, i) => (
                <RippleRing key={i} x={r.x} y={r.y} t={t - resolveAt(r.at, timing)} scale={r.scale ?? 1} flat={r.flat ?? true} />
              ))}
              {speed > 0 ? <SpeedLines t={tReal} opacity={speed} /> : null}
              <ColorGrade grade={grade} t={t} leak={grade === "warm" || grade === "dream"} />
              {frozen ? <rect width={1920} height={1080} fill="#55606E" opacity={0.35} style={{ mixBlendMode: "color" }} /> : null}
              <Finish />
              {glitch > 0 ? <GlitchBars t={tReal} k={glitch} /> : null}
            </svg>
          </>
        ) : (
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(${shakeX} ${shakeY})`}>
              <set.Back />
              <Weather spec={spec.weather} pass="back" lightningHooks={lightningHooks} floorY={floorY} />
              {shot?.backdropTint ? <rect width={1920} height={1080} fill={shot.backdropTint} /> : null}
              <Layer depth={1}>
                {renderShadows(byLayer(actors, "back"))}
                {renderProps(byLayer(props, "back"))}
                {renderActors(byLayer(actors, "back"))}
                {(spec.ripples ?? []).map((r, i) => (
                  <RippleRing key={i} x={r.x} y={r.y} t={t - resolveAt(r.at, timing)} scale={r.scale ?? 1} flat={r.flat ?? true} />
                ))}
                {renderShadows(byLayer(actors, "mid"))}
                {renderProps(byLayer(props, "mid"))}
                {renderActors(byLayer(actors, "mid"))}
              </Layer>
              {set.Front ? <set.Front /> : null}
              <Layer depth={1}>
                {renderShadows(byLayer(actors, "front"))}
                {renderProps(byLayer(props, "front"))}
                {renderActors(byLayer(actors, "front"))}
                {bursts.map((b) => (
                  <Burst key={b.i} x={b.x} y={b.y} t={t - b.a} kind={b.kind} count={b.count} scale={b.scale} seed={b.i} />
                ))}
              </Layer>
              {shot?.foreground || shot?.preset === "pov" ? <ForegroundFrame fg={shot.foreground} setW={set.w} setH={set.h} preset={shot.preset} /> : null}
              <Weather spec={spec.weather} pass="mid" lightningHooks={lightningHooks} floorY={floorY} />
              <Weather spec={spec.weather} pass="front" lightningHooks={lightningHooks} floorY={floorY} />
              {spec.fx?.rays && light ? <GodRays t={t} side={light.side as -1 | 1} color={light.color} /> : null}
              {/* air particles live in the world (just in front of the actors), so they parallax past
                  the camera instead of sticking to the screen like marks on a window */}
              <Layer depth={1.12}>
                {spec.fx?.dust ? <Dust t={t} win={layerWindow(cam, set.w, set.h, 1.12)} /> : null}
                {spec.fx?.leaves ? <Particles t={t} kind="leaves" up={Boolean(spec.setProps?.zeroG) || spec.set === "park"} win={layerWindow(cam, set.w, set.h, 1.12)} /> : null}
                {spec.fx?.snow ? <Particles t={t} kind="snow" win={layerWindow(cam, set.w, set.h, 1.12)} /> : null}
                {spec.fx?.bubbles ? <Particles t={t} kind="bubbles" up win={layerWindow(cam, set.w, set.h, 1.12)} /> : null}
              </Layer>
              {spec.fx?.rain ? <Rain t={t} /> : null}
              {spec.fx?.bokeh ? <Bokeh t={t} /> : null}
              {speed > 0 ? <SpeedLines t={tReal} opacity={speed} /> : null}
            </g>
            <ColorGrade grade={grade} t={t} leak={grade === "warm" || grade === "dream"} />
            {frozen ? <rect width={1920} height={1080} fill="#55606E" opacity={0.35} style={{ mixBlendMode: "color" }} /> : null}
            <Finish />
            {glitch > 0 ? <GlitchBars t={tReal} k={glitch} /> : null}
          </svg>
        )}

        {insert ? (
          <>
            <Insert shot={insert.shot} lt={tReal - insert.a} life={insert.b - insert.a} t={tReal} title={insert.title} text={insert.text} screen={insert.screen} answer={insert.answer !== undefined ? resolveAt(insert.answer, timing) - insert.a : undefined} prop={insert.prop} tone={insert.tone} zeroG={insert.zeroG} />
            <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <Finish />
            </svg>
          </>
        ) : null}

        {spec.memory ? <OldPhoto /> : null}
        {/* screen-space overlays */}
        {spec.hud && !preview ? (
          <Hud
            t={tReal}
            primary={(spec.hud.primaries ?? []).reduce((v, k) => (resolveAt(k.at, timing) <= t ? k.text : v), spec.hud.primary)}
            flash={(spec.hud.primaries ?? []).reduce((v, k) => {
              const d = t - resolveAt(k.at, timing);
              return d >= 0 && d < 0.7 ? 1 - d / 0.7 : v;
            }, 0)}
            tag={(spec.hud.tags ?? []).reduce((v, k) => (resolveAt(k.at, timing) <= t ? k.tag : v), spec.hud.tag)}
            secondary={(spec.hud.secondaries ?? []).reduce((v: string | undefined, k) => (resolveAt(k.at, timing) <= t ? k.text : v), spec.hud.secondary)}
            decimals={spec.hud.count?.decimals}
            value={
              spec.hud.count
                ? sampleNumber(
                    spec.hud.count.keys ?? [
                      { at: spec.hud.count.at ?? 0, v: spec.hud.count.from },
                      { at: spec.hud.count.until ?? "end", v: spec.hud.count.to, ease: spec.hud.count.ease ?? ("smooth" as const) },
                    ],
                    "v",
                    t,
                    timing,
                    spec.hud.count.from,
                  )
                : undefined
            }
          />
        ) : null}
        {spec.stakesHud && !preview ? (
          <StakesTracker
            t={tReal}
            mode={spec.stakesHud.mode}
            label={spec.stakesHud.label}
            value={
              spec.stakesHud.count
                ? sampleNumber(
                    spec.stakesHud.count.keys ?? [
                      { at: spec.stakesHud.count.at ?? 0, v: spec.stakesHud.count.from },
                      { at: spec.stakesHud.count.until ?? "end", v: spec.stakesHud.count.to, ease: spec.stakesHud.count.ease ?? ("smooth" as const) },
                    ],
                    "v",
                    t,
                    timing,
                    spec.stakesHud.count.from,
                  )
                : (spec.stakesHud.value ?? 0)
            }
            secondaryLabel={spec.stakesHud.secondaryLabel}
            secondaryValue={
              spec.stakesHud.secondaryCount
                ? sampleNumber(
                    [
                      { at: spec.stakesHud.secondaryCount.at ?? 0, v: spec.stakesHud.secondaryCount.from },
                      { at: spec.stakesHud.secondaryCount.until ?? "end", v: spec.stakesHud.secondaryCount.to, ease: spec.stakesHud.secondaryCount.ease ?? ("smooth" as const) },
                    ],
                    "v",
                    t,
                    timing,
                    spec.stakesHud.secondaryCount.from,
                  )
                : spec.stakesHud.secondaryValue
            }
            unit={spec.stakesHud.unit}
            max={spec.stakesHud.max}
            letters={spec.stakesHud.letters}
            corner={spec.stakesHud.corner}
            tone={spec.stakesHud.tone}
            headBoxes={headBoxes}
          />
        ) : null}
        {/* in a montage slice only the diagrams play (for a board scene they are the picture); text overlays stay out */}
        {!insert ? (spec.overlays ?? []).filter((o) => !preview || o.type === "diagram").map((o, i) => <OverlayItem key={i} o={o} t={tReal} timing={timing} cam={cam} actors={actors} spec={spec} headBoxes={headBoxes} />) : null}
        {frozen ? <FreezeLabel lt={frozenLt} dur={frozen.dur ?? 1.4} label={frozen.label} sub={frozen.sub} /> : null}

        {/* letterbox + flash sit above everything but captions */}
        {letterbox > 0 ? (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 110 * Easing.bezier(0.45, 0, 0.25, 1)(letterbox), background: palette.ink }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 110 * Easing.bezier(0.45, 0, 0.25, 1)(letterbox), background: palette.ink }} />
          </>
        ) : null}
        {flash > 0 ? <AbsoluteFill style={{ background: flashColor, opacity: flash * 0.85 }} /> : null}

        {captions && !preview ? timing.lines.map((l, i) => <Caption key={i} text={l.text} lt={tReal - l.start} dur={l.dur} words={l.words} />) : null}

        {/* voice-over */}
        {!preview
          ? timing.lines.map((l, i) =>
              l.audio ? (
                <Sequence key={i} from={Math.round(l.start * fps)} durationInFrames={Math.ceil((l.dur + 0.2) * fps)} name={`VO ${spec.id}:${i}`}>
                  <Audio src={staticFile(l.audio)} volume={voiceVolume} />
                </Sequence>
              ) : null,
            )
          : null}
        {/* ambience bed (fades in/out with the scene; ducks -14 dB under speech when strictDucking is enabled) */}
        {!preview && amb ? (
          <Audio
            src={staticFile(amb.src)}
            loop
            volume={(f) => {
              const envVol = amb.volume * Math.min(1, f / (fps * 0.6), Math.max(0, (timing.seconds * fps - f) / (fps * 0.6)), ambOut === null ? 1 : Math.max(0, 1 - (f - ambOut) / (fps * 2)));
              const duckMul = ambDuckCurve ? ambDuckCurve[Math.min(ambDuckCurve.length - 1, Math.max(0, Math.floor(f)))] : 1;
              return envVol * duckMul;
            }}
          />
        ) : null}
        {!preview
          ? thunder.map((at, i) => (
              <Sequence key={`th${i}`} from={Math.round((at + 0.15) * fps)} name="SFX thunder">
                <Audio src={staticFile("sfx/thunder.wav")} volume={0.5} />
              </Sequence>
            ))
          : null}
        {!preview
          ? insertCuts.map((at, i) => (
              <Sequence key={`ic${i}`} from={Math.max(0, Math.round((at - 0.12) * fps))} name="SFX insert cut">
                <Audio src={staticFile("sfx/whoosh.wav")} volume={0.18} />
              </Sequence>
            ))
          : null}
        {!preview
          ? (spec.sfx ?? []).map((s0, i) => ({ ...s0, dur: s0.until !== undefined ? Math.max(0.05, resolveAt(s0.until, timing) - resolveAt(s0.at, timing)) : s0.dur })).map((s, i) => (
              <Sequence key={`sfx${i}`} from={Math.round(resolveAt(s.at, timing) * fps)} name={`SFX ${s.src}`}>
                <Audio
                  src={staticFile(s.src)}
                  volume={s.dur === undefined ? s.volume ?? 0.6 : (f: number) => (s.volume ?? 0.6) * Math.max(0, Math.min(1, (s.dur! - f / fps) / 0.04))}
                  trimAfter={s.dur === undefined ? undefined : Math.max(1, Math.round((s.dur + 0.05) * fps))}
                />
              </Sequence>
            ))
          : null}
        {!preview
          ? (spec.foley ?? []).map((c, i) => (
              <Sequence key={`foley${i}`} from={Math.max(0, Math.round(resolveAt(c.at, timing) * fps))} name={`Foley ${c.kind}`}>
                <Audio src={staticFile(FOLEY_MAP[c.kind])} volume={c.volume ?? FOLEY_VOLUME[c.kind]} />
              </Sequence>
            ))
          : null}
        {!preview
          ? overlayFoley.map((c) => (
              <Sequence key={c.key} from={Math.max(0, Math.round(c.at * fps))} name={`UI Foley ${c.kind}`}>
                <Audio src={staticFile(FOLEY_MAP[c.kind])} volume={c.volume} />
              </Sequence>
            ))
          : null}
      </SceneProvider>
    </AbsoluteFill>
  );
};

/** Cold-open montage: short muted slices of later scenes, hard cuts with a flash. */
const Montage: React.FC<{ spec: SceneSpec }> = ({ spec }) => {
  const epc = useEpisode();
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  if (!epc) return null;
  let cursor = 0;
  return (
    <AbsoluteFill>
      {(spec.montage ?? []).map((m, i) => {
        const idx = epc.ep.scenes.findIndex((s) => s.id === m.scene);
        if (idx < 0) return null;
        const target = epc.ep.scenes[idx];
        const tt = epc.timing.scenes[idx];
        const from = Math.round(cursor * fps);
        const dur = Math.round(m.seconds * fps);
        cursor += m.seconds;
        const offset = Math.round(resolveAt(m.at, tt, tt.seconds * 0.4) * fps);
        const lf = frame - from;
        const flash = lf >= 0 && lf < 6 ? 1 - lf / 6 : 0;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`montage ${m.scene}`}>
            <Sequence from={-offset} layout="absolute-fill">
              <Scene spec={target} timing={tt} captions={false} preview />
            </Sequence>
            {m.label ? (
              <div style={{ position: "absolute", left: 64, bottom: 150, fontFamily: fonts.display, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: palette.cream, background: "rgba(18,17,42,0.7)", padding: "8px 22px", borderRadius: 12, borderLeft: `8px solid ${palette.mint}` }}>
                {m.label.toUpperCase()}
              </div>
            ) : null}
            <AbsoluteFill style={{ background: palette.cream, opacity: flash * 0.7 }} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const FreezeLabel: React.FC<{ lt: number; dur: number; label?: string; sub?: string }> = ({ lt, dur, label, sub }) => {
  const p = out(clamp(lt / 0.25));
  const o = clamp((dur - lt) / 0.2);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ border: `14px solid ${palette.cream}`, opacity: 0.9 * p }} />
      <div style={{ position: "absolute", left: 70, top: 120, rotate: "-4deg", scale: String(1.5 - 0.5 * p) }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: palette.mint }}>⏸ PAUSE</div>
        {label ? <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 86, color: palette.cream, lineHeight: 1, textShadow: "0 5px 0 #12112A" }}>{label.toUpperCase()}</div> : null}
        {sub ? <div style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 32, color: palette.cream, marginTop: 8, opacity: 0.85 }}>{sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

const GlitchBars: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const fi = Math.floor(t * 30);
  return (
    <g opacity={k}>
      {Array.from({ length: 7 }).map((_, i) => (
        <rect
          key={i}
          x={0}
          y={random(`gb${fi}${i}`) * 1080}
          width={1920}
          height={4 + random(`gh${fi}${i}`) * 30}
          fill={i % 2 ? palette.mint : palette.indigo200}
          opacity={0.25}
          transform={`translate(${(random(`go${fi}${i}`) - 0.5) * 80} 0)`}
        />
      ))}
    </g>
  );
};

const OverlayItem: React.FC<{ o: OverlaySpec; t: number; timing: TimedScene; cam: Cam; actors: ActorSpec[]; spec: SceneSpec; headBoxes: ScreenRect[] }> = ({ o, t, timing, cam, actors, spec, headBoxes }) => {
  const a = resolveAt(o.at, timing);
  const b = "until" in o && o.until !== undefined ? resolveAt(o.until, timing) : Math.min(timing.seconds, a + DEFAULT_LIFE[o.type]);
  if (t < a || t > b) return null;
  const lt = t - a;
  const life = b - a;
  switch (o.type) {
    case "title":
      return <TitleCard lt={lt} life={life} kicker={o.kicker} line={o.line} highlight={o.highlight} band={o.band} />;
    case "nameTag": {
      const actor = actors.find((x) => x.id === o.actor);
      if (!actor) return null;
      const st = actorState(actor, t, timing);
      const grounded = actor.grounded ?? true;
      const headTop = st.y - headAbove(actor, spec, st.scale, grounded) - 12 * st.scale * actorSize(actor, spec);
      const p = worldToScreen(cam, st.x + (o.dx ?? 0), headTop + (o.dy ?? 0));
      return <NameTag lt={lt} life={life} x={p.x} y={p.y} name={o.name} role={o.role} />;
    }
    case "meter": {
      const actor = actors.find((x) => x.id === o.actor);
      if (!actor) return null;
      const st = actorState(actor, t, timing);
      const grounded = actor.grounded ?? true;
      const headTop = st.y - headAbove(actor, spec, st.scale, grounded) - 22 * st.scale * actorSize(actor, spec);
      const p = worldToScreen(cam, st.x + (o.dx ?? 0), headTop + (o.dy ?? 0));
      return <ActorMeter lt={lt} life={life} x={p.x} y={Math.max(150, p.y)} label={o.label} from={o.from ?? 0} to={o.to} tone={o.tone} unit={o.unit} />;
    }
    case "stat":
      return <StatMeter lt={lt} life={life} label={o.label} from={o.from} to={o.to} unit={o.unit} verdict={o.verdict} sub={o.sub} max={o.max} />;
    case "bigWord":
      return <BigWord lt={lt} life={life} text={o.text} sub={o.sub} y={o.y} />;
    case "ruleCard":
      return <RuleCard lt={lt} life={life} rule={o.rule} oldValue={o.oldValue} newValue={o.newValue} number={o.number} />;
    case "diagram": {
      if (o.name === "earthSpin")
        return <EarthSpinDiagram lt={lt} life={life} t={t} tangentAt={resolveAt(o.tangentAt, timing, a + 1.2) - a} departAt={resolveAt(o.departAt, timing, a + 2.2) - a} />;
      const beats = Object.fromEntries(Object.entries(o.beats).map(([k, v]) => [k, resolveAt(v, timing) - a]));
      const D = {
        sleepBrain: SleepBrainDiagram,
        adenosine: AdenosineDiagram,
        daySix: DaySixDiagram,
        trySleep: TrySleepDiagram,
        newsDam: NewsDamDiagram,
        drop: DropDiagram,
        dilemma: DilemmaDiagram,
        dream: DreamDiagram,
        reportSleep: ReportSleepDiagram,
        memoryFilter: MemoryFilterDiagram,
        fanEffect: FanEffectDiagram,
        rawReplay: RawReplayDiagram,
        memoryDilemma: MemoryDilemmaDiagram,
        reportMemory: ReportMemoryDiagram,
        waveSplit: WaveSplitDiagram,
        falseVacuum: FalseVacuumDiagram,
        reportTunnel: ReportTunnelDiagram,
        channelReveal: ChannelRevealDiagram,
        realmVote: RealmVoteDiagram,
        duoEnd: DuoEndDiagram,
        voiceNote: VoiceNoteDiagram,
        teenBrain: TeenBrainDiagram,
        mice: MiceDiagram,
        amnesia: AmnesiaDiagram,
        missedCalls: MissedCallsDiagram,
        reportAge: ReportAgeDiagram,
        ageVote: AgeVoteDiagram,
        ageEnd: AgeEndDiagram,
        scarfNote: ScarfNoteDiagram,
      }[o.name];
      return <D lt={lt} life={life} t={t} beats={beats} />;
    }
    case "report":
      return <RippleReport lt={lt} life={life} fact={o.fact} source={o.source} question={o.question} options={o.options} />;
    case "endCard":
      return <EndCard lt={lt} life={life} nextRule={o.nextRule} />;
    case "logoSting":
      return o.duo ? <DuoSting lt={lt} /> : <LogoSting lt={lt} />;
    case "chapter":
      return <ChapterCard lt={lt} life={life} number={o.number} title={o.title} sub={o.sub} />;
    case "teaser":
      return <Teaser lt={lt} life={life} text={o.text} sub={o.sub} />;
    case "timeTag":
      return <TimeTag lt={lt} life={life} text={o.text} inset={spec.memory ? 36 : 0} />;
    case "stamp":
      return <Stamp lt={lt} life={life} text={o.text} x={o.x} y={o.y} rot={o.rot} color={o.color} />;
    case "compare":
      return <Compare lt={lt} life={life} title={o.title} left={o.left} right={o.right} winner={o.winner} place={o.place} />;
    case "countdown":
      return <Countdown lt={lt} life={life} label={o.label} from={o.from} to={o.to} unit={o.unit} decimals={o.decimals} x={o.x} y={o.y} size={o.size} />;
    case "callout": {
      let x = o.x ?? 960;
      let y = o.y ?? 540;
      if (o.actor) {
        const actor = actors.find((q) => q.id === o.actor);
        if (actor) {
          const st = actorState(actor, t, timing);
          const grounded = actor.grounded ?? true;
          const p = worldToScreen(cam, st.x, (st.y - headAbove(actor, spec, st.scale, grounded) * 0.72) + (o.dy ?? 0));
          x = p.x;
          y = p.y;
        }
      } else if (o.prop) {
        const props = spec.props ?? [];
        const p = props.find((q) => q.id === o.prop);
        if (p) {
          const f = propFrame(p, props.indexOf(p) + 1, t, timing);
          const s = worldToScreen(cam, f.x + (o.dx ?? 0), f.y + (o.dy ?? 0));
          x = s.x;
          y = s.y;
        }
      } else {
        const p = worldToScreen(cam, x, y);
        x = p.x;
        y = p.y;
      }
      return <Callout lt={lt} life={life} text={o.text} x={x} y={y} side={o.side} />;
    }
    case "list":
      return <ListPanel lt={lt} life={life} title={o.title} items={o.items} step={o.step} />;
    case "fact":
      return <FactBanner lt={lt} life={life} text={o.text} label={o.label} />;
    case "question":
      return <Question lt={lt} life={life} text={o.text} />;
    case "speechBubble": {
      let bx = o.x ?? 960;
      let by = o.y ?? 480;
      if (o.actor) {
        const actor = actors.find((q) => q.id === o.actor);
        if (actor) {
          const st = actorState(actor, t, timing);
          const grounded = actor.grounded ?? true;
          const p = worldToScreen(cam, st.x, st.y - headAbove(actor, spec, st.scale, grounded));
          bx = p.x;
          by = p.y;
        }
      }
      return <SpeechBubble lt={lt} life={life} text={o.text} speaker={o.speaker} x={bx} y={by} side={o.side} headBoxes={headBoxes} />;
    }
    case "factCard":
      return <FactCard lt={lt} life={life} title={o.title} stat={o.stat} body={o.body} source={o.source} side={o.side} headBoxes={headBoxes} />;
    case "document":
      return <DocumentOverlay lt={lt} life={life} kind={o.kind} header={o.header} body={o.body} stamp={o.stamp} footer={o.footer} side={o.side} headBoxes={headBoxes} />;
    default:
      return null;
  }
};
