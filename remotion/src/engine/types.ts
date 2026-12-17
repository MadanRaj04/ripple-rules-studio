/**
 * EPISODE FORMAT — the contract between a script and the renderer.
 *
 * An episode is plain data: scenes -> narration lines -> what happens on screen.
 * Everything time-based uses an `At` anchor so visuals stay locked to the
 * voice-over even when VO durations change:
 *
 *   2.5            seconds from scene start
 *   "L1"           start of narration line 1 (0-based)
 *   "L1+0.4"       0.4s after line 1 starts
 *   "L2.end-0.2"   0.2s before line 2 ends
 *   "end-1"        1s before the scene ends
 *
 * This file must stay type-only (no runtime imports) so Node scripts can load
 * episode files directly.
 */

import type { PoseName, Motion } from "../character/rig";
import type { ExpressionName } from "../character/expressions";
import type { HandPose } from "../character/hands";
import type { Hair, LookName, Outfit } from "../character/looks";
import type { CharacterVisualState, ScarfMode } from "../character/StickFigure";

export type At = number | string;
/** drop = fall under gravity, land, two small bounces */
export type Ease = "smooth" | "linear" | "snap" | "out" | "in" | "spring" | "drop" | "push";

export type SetName = "bedroom" | "street" | "sky" | "void" | "rooftop" | "kitchen" | "park" | "ocean" | "orbit";
export type TimeOfDay = "dawn" | "day" | "dusk" | "night";

export type CameraPreset = "wide" | "medium" | "closeup" | "ots" | "pov";

export type ForegroundKind = "doorframe" | "deskEdge" | "shoulder";
export type ForegroundFrameSpec =
  | ForegroundKind
  | {
      kind: ForegroundKind;
      /** which side of the frame the framing silhouette anchors to (doorframe/shoulder) */
      side?: "left" | "right";
      opacity?: number;
      color?: string;
    };

export type CameraKey = {
  at: At;
  /** world point at the centre of the frame (optional when `preset` is provided) */
  x?: number;
  y?: number;
  zoom?: number;
  /** degrees, tiny dutch-angle for drama */
  roll?: number;
  ease?: Ease;
  /** optional cinematography shot preset */
  preset?: CameraPreset;
  /** optional actor id to auto-frame for `preset` shots */
  target?: string;
  /** optional eased push-in/drift over the duration of this shot */
  drift?: { zoom?: number; x?: number; y?: number };
  /** optional foreground silhouette framing (defaults to "shoulder" on `ots`; null disables) */
  foreground?: ForegroundFrameSpec | null;
  /** static 2px background blur on tight `closeup` shots (default true on closeup; never animated) */
  blurBg?: boolean;
};

/**
 * GRIPS — what a hand is holding. The arm bends (2-bone IK) to reach the target, and a floating
 * actor is pulled so the hand stays on it (they hang from the object instead of hovering near it).
 *   { x, y }                      a fixed world point
 *   { prop: "id", dx?, dy? }      a point on a prop (prop-local offset; follows the prop as it moves)
 *   { actor: "id", hand?: "F"|"B" } another actor's hand (hand-holding chains; default their back hand)
 */
export type GripTarget = { x: number; y: number } | { prop: string; dx?: number; dy?: number } | { actor: string; hand?: "F" | "B" };
/** per-hand grips; null releases. F = front hand, B = back hand */
export type GripSpec = { F?: GripTarget | null; B?: GripTarget | null };

export type ActorKey = {
  at: At;
  /** start / change / release (null) what the hands hold. Step value, like pose. */
  grip?: GripSpec | null;
  /** step value: true = gripping pulls the body to the target (hanging on), false = only the arm reaches */
  hang?: boolean;
  x?: number;
  y?: number;
  scale?: number;
  rot?: number;
  facing?: 1 | -1;
  /** body turn toward the camera: 0 profile (default) … 1 facing the camera (sitting on a bench seen from the front) */
  turn?: number;
  pose?: PoseName;
  expr?: ExpressionName;
  motion?: Motion;
  /** optional articulated hand poses per hand (open | point | grip | fist) */
  handPose?: { F?: HandPose; B?: HandPose };
  /** progressive physical stakes accumulated across an episode (exhaustion, frost, ageLevel: 0..1) */
  visualState?: CharacterVisualState;
  /** explicit speaking toggle for mouth/head-nod micro-life (auto-synced when dialogue lines carry speaker === actor.id) */
  speak?: boolean;
  scarf?: ScarfMode;
  opacity?: number;
  ease?: Ease;
};

export type ActorSpec = {
  id: string;
  look: LookName;
  /** false = floating: (x,y) is the hip, figure can spin. default true: (x,y) is the feet */
  grounded?: boolean;
  /** world y of the floor for the contact shadow (null hides it) */
  shadowY?: number | null;
  /** clothes override: an Outfit, or a number = deterministic random outfit (crowds) */
  outfit?: Outfit | number;
  hair?: Hair;
  /** false = no rim light on this actor */
  lit?: boolean;
  /** draw order: back actors sit behind props, front actors in front of everything */
  layer?: "back" | "mid" | "front";
  /** deterministic z-order tie-breaker within a layer (higher draws in front) */
  zIndex?: number;
  keys: ActorKey[];
  /** trademark mint ripple rings around the actor at these moments */
  ripples?: At[];
  /** gripping pulls the body so the hand stays on the target. default: true when floating, false when grounded */
  hang?: boolean;
};

export type PropKind =
  | "mug"
  | "coffeeBlob"
  | "book"
  | "pillow"
  | "alarm"
  | "car"
  | "ball"
  | "plant"
  | "bird"
  | "phone"
  | "lampPost"
  | "bench"
  | "bike"
  | "water"
  | "cat"
  | "plane"
  | "tree"
  | "dog"
  | "fish"
  | "flame"
  | "toast"
  | "cereal"
  | "bus"
  | "umbrella"
  | "balloon"
  | "chair"
  | "table"
  | "cloud"
  | "moon"
  | "earth"
  | "satellite"
  | "boat"
  | "leaf"
  | "rope"
  | "kettle"
  | "fridge"
  | "rock"
  | "wave"
  | "door"
  | "roofDoor"
  | "tapeRoll"
  | "tapeStrip"
  | "towel"
  | "coffeePot"
  | "toaster"
  | "facade";

/** v: the prop's own state 0 … 1 (door open, tape length, towel stuffed, pot tilt …), see world/props.tsx */
export type PropKey = { at: At; x?: number; y?: number; rot?: number; scale?: number; opacity?: number; v?: number; ease?: Ease };
/** rope prop: endpoints follow actors or fixed points */
export type RopeEnd = { actor: string; hand?: boolean } | { x: number; y: number };

export type PropSpec = {
  /** name it to let actors grip it ({ prop: "id" }) */
  id?: string;
  kind: PropKind;
  keys: PropKey[];
  /** adds a lazy zero-g bob + spin on top of the keys. true = from scene start, or an At anchor = from then */
  drift?: boolean | At;
  layer?: "back" | "mid" | "front";
  /** deterministic z-order tie-breaker within a layer (higher draws in front) */
  zIndex?: number;
  seed?: number;
  /** drift spin speed in degrees/second (default ~10–25) */
  spin?: number;
  /** horizontal flip */
  flip?: boolean;
  /** rope only */
  from?: RopeEnd;
  to?: RopeEnd;
  /** attach this prop to an actor's articulated hand anchor (aligned to forearm angle) */
  handProp?: { actor: string; hand?: "F" | "B"; dx?: number; dy?: number; alignAngle?: boolean };
  /** tint for props that take one (balloon, umbrella, boat) */
  color?: string;
};

export type StakesHudMode = "hourTemp" | "survivalTimer" | "age" | "dayCount" | "letterTicker";

export type StakesHudSpec = {
  mode: StakesHudMode;
  label: string;
  /** static or animated primary value */
  value?: number;
  count?: { from: number; to: number; at?: At; until?: At; ease?: Ease; keys?: { at: At; v: number; ease?: Ease }[] };
  /** optional secondary counter (e.g. temperature in hourTemp mode) */
  secondaryLabel?: string;
  secondaryValue?: number;
  secondaryCount?: { from: number; to: number; at?: At; until?: At; ease?: Ease };
  unit?: string;
  max?: number;
  letters?: string[];
  corner?: "top-left" | "top-right";
  tone?: "calm" | "warn" | "critical";
};

export type HudSpec = {
  /** e.g. "HOUR 0 / 24" — big */
  primary: string;
  /** e.g. "7:00 AM" — inline small tag after primary */
  tag?: string;
  /** the tag changes on a word (a clock passing nine): each key replaces it from its time on */
  tags?: { at: At; tag: string }[];
  /** the main figure changes on a word (EP06: AGE 22 becomes AGE 23): each key replaces it from its time on, with a
   *  short mint pulse so the change is seen */
  primaries?: { at: At; text: string }[];
  /** second line, may contain {n} which is replaced by an animated counter */
  secondary?: string;
  /** the second line changes on a word, like `primaries` */
  secondaries?: { at: At; text: string }[];
  /** animated {n}: either from/to over at..until, or explicit keys for multi-stage counts */
  count?: { from: number; to: number; at?: At; until?: At; decimals?: number; ease?: Ease; keys?: { at: At; v: number; ease?: Ease }[] };
};

export type OverlaySpec = (
  | { type: "title"; at: At; until?: At; kicker: string; line: string; highlight?: string; /** a soft dark band behind the words, for pale pictures */ band?: boolean }
  | { type: "nameTag"; at: At; until?: At; actor: string; name: string; role?: string; dx?: number; dy?: number }
  /** feeling/stat bar riding above a character: "PANIC 87%". tone: alert | joy | calm | cool */
  | { type: "meter"; at: At; until?: At; actor: string; label: string; from?: number; to: number; tone?: "alert" | "joy" | "calm" | "cool"; unit?: string; dx?: number; dy?: number }
  | { type: "stat"; at: At; until?: At; label: string; from: number; to: number; unit?: string; verdict?: string; sub?: string; max?: number }
  | { type: "bigWord"; at: At; until?: At; text: string; sub?: string; y?: number }
  | { type: "ruleCard"; at: At; until?: At; rule: string; oldValue: string; newValue: string; number?: number }
  | { type: "diagram"; at: At; until?: At; name: "earthSpin"; tangentAt?: At; departAt?: At }
  /** science & story visual boards (EP03 + EP04): every step keyed to a named beat, resolved from word anchors */
  | {
      type: "diagram";
      at: At;
      until?: At;
      name:
        | "sleepBrain"
        | "adenosine"
        | "daySix"
        | "trySleep"
        | "newsDam"
        | "drop"
        | "dilemma"
        | "dream"
        | "reportSleep"
        | "memoryFilter"
        | "fanEffect"
        | "rawReplay"
        | "memoryDilemma"
        | "reportMemory"
        | "waveSplit"
        | "falseVacuum"
        | "reportTunnel"
        | "channelReveal"
        | "realmVote"
        | "duoEnd"
        | "voiceNote"
        | "teenBrain"
        | "mice"
        | "amnesia"
        | "scarfNote"
        | "missedCalls"
        | "reportAge"
        | "ageVote"
        | "ageEnd";
      beats: Record<string, At>;
    }
  | { type: "report"; at: At; until?: At; fact: string; source?: string; question: string; options: string[] }
  | { type: "endCard"; at: At; until?: At; nextRule: string }
  /** `duo`: the channel since EP05, Ripple & Rift (half ripples, half rift); without it, the old Ripple Rules mark */
  | { type: "logoSting"; at: At; duo?: boolean }
  /** chapter card: big number + title, full-screen wipe */
  | { type: "chapter"; at: At; until?: At; number: number; title: string; sub?: string }
  /** retention teaser: "BUT THAT'S NOT THE WORST PART" */
  | { type: "teaser"; at: At; until?: At; text: string; sub?: string }
  /** when this is: "24 YEARS AGO", over the top of the picture. Use it on every jump in time */
  | { type: "timeTag"; at: At; until?: At; text: string }
  /** rubber stamp slammed on screen */
  | { type: "stamp"; at: At; until?: At; text: string; x?: number; y?: number; rot?: number; color?: "mint" | "cream" | "alert" }
  /** side-by-side comparison panel */
  | { type: "compare"; at: At; until?: At; title?: string; left: { label: string; value: string }; right: { label: string; value: string }; winner?: "left" | "right"; /** "top": under the HUD, leaving the middle of the frame (and the actor there) clear */ place?: "center" | "top" }
  /** big centre countdown / clock */
  | { type: "countdown"; at: At; until?: At; label: string; from: number; to: number; unit?: string; decimals?: number; /** centre of the ring on screen and its size (default centre, 1) */ x?: number; y?: number; size?: number }
  /** arrow + label pointing at an actor or a world point */
  /** a label with a pointer. Anything that moves must be followed: `actor` (points at the head) or `prop`
   *  (a prop's id; points at its centre + dx/dy). x/y are only for things that stay put. */
  | { type: "callout"; at: At; until?: At; text: string; actor?: string; prop?: string; x?: number; y?: number; side?: "left" | "right"; dx?: number; dy?: number }
  /** numbered list that builds up (top-N style) */
  | { type: "list"; at: At; until?: At; title: string; items: string[]; step?: number }
  /** a full-width fact banner with an icon dot */
  | { type: "fact"; at: At; until?: At; text: string; label?: string }
  /** one-line question to the viewer ("Would YOU let go?") */
  | { type: "question"; at: At; until?: At; text: string }
  /** tactile comic/diegetic speech bubble (clamped to safe zone, optional pop SFX) */
  | { type: "speechBubble"; at: At; until?: At; text: string; speaker?: string; actor?: string; x?: number; y?: number; side?: "left" | "right" }
  /** compact cited-science fact card (clamped to safe zone, avoids actor heads) */
  | { type: "factCard"; at: At; until?: At; title: string; stat?: string; body: string; source?: string; side?: "left" | "right" }
  /** diegetic document / letter / memo card with optional rubber stamp */
  | { type: "document"; at: At; until?: At; kind?: "letter" | "memo" | "report" | "notice"; header: string; body: string; stamp?: string; footer?: string; side?: "left" | "right" | "center" }
) & {
  /** optional beat-level foley trigger when this overlay reveals (true = "pop") */
  sfx?: FoleyKind | boolean;
  /** optional safe-zone clamp so this overlay never collides with heads or bottom captions */
  safeZone?: boolean;
};

/**
 * HOOKS — camera/edit-level punctuation. These are the "visual hooks" that reset attention:
 * punch-in zooms, shakes, flashes, letterbox bars, freeze frames with labels, speed lines.
 */
export type HookSpec =
  | { type: "punch"; at: At; zoom?: number; dur?: number; x?: number; y?: number }
  | { type: "shake"; at: At; dur?: number; amp?: number }
  | { type: "flash"; at: At; color?: string; dur?: number }
  | { type: "letterbox"; at: At; until?: At }
  | { type: "freeze"; at: At; dur?: number; label?: string; sub?: string }
  | { type: "speedlines"; at: At; until?: At }
  | { type: "glitch"; at: At; dur?: number }
  /** throw the background out of focus (rack focus), amount 0..1 */
  | { type: "focus"; at: At; until?: At; amount?: number }
  /** particle burst in world space: sparks, debris, confetti, dust puff, water splash */
  | { type: "burst"; at: At; x: number; y: number; kind?: BurstKind; count?: number; scale?: number }
  /** lightning: bolt + flash (works best with weather "storm") */
  | { type: "lightning"; at: At; x?: number }
  /** hard cut to a close-up cutaway while the narration continues (see overlays/Inserts.tsx) */
  | {
      type: "insert";
      at: At;
      until?: At;
      dur?: number;
      shot: "phone" | "clock" | "grab" | "object" | "topdown" | "headline" | "paper";
      title?: string;
      text?: string;
      screen?: "map" | "news" | "message" | "call";
      /** a "call" screen: the call is answered here (the ringing stops, a call timer runs) */
      answer?: At;
      prop?: PropKind;
      tone?: "warm" | "cool" | "day" | "night" | "dusk";
      zeroG?: boolean;
    };

export type BurstKind = "sparks" | "debris" | "confetti" | "dust" | "splash" | "glass";

export type WeatherKind = "clear" | "rain" | "storm" | "snow" | "wind" | "fog" | "dust" | "zeroG";
export type WeatherSpec = {
  kind: WeatherKind;
  /** 0..1 (default 0.6) */
  intensity?: number;
  /** horizontal wind, -1..1 (default 0.25) */
  wind?: number;
};

/** flint: the Rift Realms hero (Ripple & Rift crossover episodes, EP05 on) */
/** pip_kid / theo_old: the same two people at another age (EP06): an actor whose id is "pip" speaks pip_kid's lines too */
export type SpeakerId = "narrator" | "pip" | "flint" | "npc_a" | "npc_b" | "pip_kid" | "theo_old";
export type DialogueLine = { text: string; speaker?: SpeakerId };
export type DialogueEntry = string | DialogueLine;

export type FoleyKind = "whoosh" | "pop" | "knock" | "alarm" | "thud" | "reveal";
export type FoleyCue = { at: At; kind: FoleyKind; volume?: number };

/** `dur`: cut the sound after this many seconds (a 40 ms fade), e.g. a phone that stops ringing when answered */
export type SfxSpec = { at: At; src: string; volume?: number; dur?: number; /** cut it at this moment (a word), like `dur` */ until?: At };

export type SceneSpec = {
  id: string;
  set: SetName;
  /** static set options, e.g. { tod: "dawn", rain: true } */
  setProps?: Record<string, number | string | boolean>;
  /** animated numeric set options, e.g. [{ at: 0, altitude: 0 }, { at: "end", altitude: 1 }] */
  setKeys?: ({ at: At } & Record<string, number | string>)[];
  hud?: HudSpec;
  /** reusable persistent corner stakes tracker (Hour/Temp, Survival Timer, Age, Day Count, Live Letter Ticker) */
  stakesHud?: StakesHudSpec;
  /** narration or multi-speaker dialogue lines (plain string defaults to narrator) */
  lines: DialogueEntry[];
  camera?: CameraKey[];
  /** camera tracks an actor between at/until (blends in and out over ~0.8s), overriding camera x/y */
  follow?: { actor: string; at: At; until?: At; dx?: number; dy?: number }[];
  /** px the camera may rise above the top of the set (y < 0) into open sky, for climbs and lift-offs on
   *  outdoor sets whose sky reaches up (street, park, rooftop). The ground drops out of frame by parallax. */
  headroom?: number;
  actors?: ActorSpec[];
  props?: PropSpec[];
  overlays?: OverlaySpec[];
  /** world-space ripple bursts (not tied to an actor) */
  ripples?: { at: At; x: number; y: number; scale?: number; flat?: boolean }[];
  fx?: { rain?: boolean; dust?: boolean; stars?: boolean; floaters?: boolean; rays?: boolean; bokeh?: boolean; leaves?: boolean; snow?: boolean; bubbles?: boolean };
  /** weather + ambient particles at three depths (behind, around and in front of the actors) */
  weather?: WeatherSpec;
  /** gravity (0 weightless … 1 Earth, or keyed) and wind for scarves, cloth, limbs, ropes, props (engine/physics.ts) */
  physics?: { gravity?: number | { at: At; g: number; ease?: Ease }[]; wind?: number; gust?: number; updraft?: { at: At; v: number; ease?: Ease }[] };
  /** depth-of-field strength multiplier (default 1; 0 keeps every layer sharp) */
  dof?: number;
  /** automatic retention beats in long static stretches (slow push-in + focus). default true */
  autoBeats?: boolean;
  /** key light for rim-lighting characters. side = where the light comes from on screen. false = flat */
  light?: { side: "left" | "right"; color?: string; strength?: number } | false;
  /** colour grade over the whole frame */
  grade?: "none" | "warm" | "cool" | "alarm" | "night" | "dream";
  hooks?: HookSpec[];
  /** marks the first scene of a chapter (drives the progress bar) */
  chapter?: string;
  /** a remembered scene: the picture is an old photo print (faded, warm, a cream border). Give it `chrome: false` and no
   *  `hud`, because the episode's clock isn't running in it. 3D scenes only */
  memory?: boolean;
  /** hide the progress bar + HUD chrome (stings, end card) */
  chrome?: boolean;
  /** cold-open teaser: plays short muted slices of other scenes */
  montage?: { scene: string; at?: At; seconds: number; label?: string }[];
  sfx?: SfxSpec[];
  /** beat-level foley triggers (whoosh | pop | knock | alarm | thud | reveal) */
  foley?: FoleyCue[];
  /** duck this scene's ambience bed by -14 dB during dialogue even if episode strictDucking is unset */
  duckAmbience?: boolean;
  /** the music drops out for a twist: down to `level` (default 0.08) by `at`, held until `until`, then it
   *  swells back (0.6 s). Pair it with a sting on the twist word: the silence before a reveal is what makes
   *  it land. Ramps: `fall` s down (default 0.35), `rise` s back up (default 0.6). */
  musicDips?: { at: At; until: At; level?: number; fall?: number; rise?: number }[];
  /** how this scene enters. default "cut" */
  enter?: "cut" | "ripple" | "fade" | "whip";
  /** ambient sound bed: a file under public/amb (no extension), or false for silence. Default: from weather/set */
  ambience?: string | false;
  /** fade the ambience bed out from this word over ~2 s (the city goes quiet) */
  ambienceOut?: At;
  /** minimum scene length in seconds (for silent beats) */
  minSeconds?: number;
  /** extra seconds after the last line */
  hold?: number;
  /** emit dev-mode warnings if actors overlap static foreground obstacles or stack on identical coordinates */
  blockingCheck?: boolean;
  /** a true 3D scene (src/stage3d): a room built in perspective, a keyed 3D camera and 3D-rigged actors.
   *  Replaces the 2D set/actors/props/camera; HUD, overlays, inserts, hooks, captions and audio work as usual.
   *  The room reads setProps/setKeys (lights, curtains, screens), so room changes can land on a word. */
  stage3d?: Stage3dSpec;
  /** a painted Rift scene (src/rift/stage): the Rift Realms 2.5D look (painted backdrop, the tear, Flint, the Shadow
   *  Warden) with Pip and friends as 2D figures. EP05 switches to it when the tear rips open. */
  rift?: RiftSpec;
};

/* ------------------------------------------------------------------ the painted Rift stage (EP05 on) */
type RKey = { at: At; ease?: "linear" | "out" | "in" | "inOut" | "back" | "expo"; /** jump to this key (a hard cut) */ cut?: boolean };
/** keys carry forward: a field left out keeps the previous key's value */
export type RiftFigKey = RKey & { x?: number; y?: number; pose?: PoseName; motion?: Motion; expr?: ExpressionName; facing?: 1 | -1; /** body rotation (deg) about the feet */ rot?: number; opacity?: number };
export type RiftSpec = {
  /** painted backdrop: "avenue" (the street under a torn twilight sky) | "vista" (the realm beyond) */
  bg?: "avenue" | "vista";
  /** backdrop brightness keys (1 = as painted) */
  dim?: (RKey & { v: number })[];
  /** the camera: focal point in the 1920×1080 stage, zoom, dutch roll */
  cam: (RKey & { x: number; y: number; zoom: number; roll?: number })[];
  handheld?: number;
  /** the tear: open 0 (a hairline) … 1 (taller than a house), surge 0..1 glow */
  portal?: (RKey & { open?: number; x?: number; y?: number; scale?: number; surge?: number })[];
  /** what the tear shows: the floating city from `city`, the 3 a.m. citadel from `citadel`, until `until` */
  glimpse?: { city: At; citadel?: At; until: At };
  /** eyes opening in the dark of the tear (n pairs) */
  eyes?: { at: At; until?: At; n?: number; big?: boolean }[];
  /** wind toward the tear 0..1 (bends the lampposts, tilts the bus, pulls the particles) */
  pull?: (RKey & { v: number })[];
  warden?: (RKey & { pose?: WardenPoseName; x?: number; y?: number; emerge?: number; shatter?: number; heartCrack?: number; hitFlash?: number })[];
  flint?: (RKey & { pose?: FlintPoseName; x?: number; y?: number; facing?: 1 | -1; expr?: FlintExprName; visible?: boolean; phase?: number; glow?: number; trail?: number; rot?: number })[];
  /** 2D figures from the Ripple world (Pip, Theo…) on the painted street */
  figures?: { id: string; look: LookName; scale?: number; from?: At; until?: At; keys: RiftFigKey[]; /** Theo's suitcase, held in the front hand */ suitcase?: boolean; /** the cap blows off at this time */ capOff?: At; light?: "violet" | "gold" }[];
  /** set dressing: the bus (tilts with the pull unless keyed), lampposts, a bent railing, a tilted car */
  bus?: { x: number; y: number; scale?: number; tilt?: (RKey & { v: number })[] };
  posts?: { x: number; y: number; h?: number }[];
  railing?: { x: number; y: number; w: number };
  cars?: { x: number; y: number; tilt?: number; flip?: boolean }[];
  /** a pebble against a lamppost at x,y: one bounce off per hit, the last one goes through */
  pebble?: { x: number; y: number; hits: At[] };
  sparks?: { at: At; x: number; y: number; tone?: "gold" | "violet" | "mint"; count?: number; radius?: number }[];
  impacts?: { at: At; x: number; y: number; tone?: "gold" | "mint" }[];
  shake?: { at: At; amp: number; dur?: number }[];
  speed?: { at: At; until: At; x?: number; y?: number; tone?: "gold" | "mint" }[];
  /** gold light gathering into a point (Flint forming) */
  form?: { at: At; until: At; x: number; y: number };
  /** a gold copy of a figure carrying on along a path and fading (the half that went through) */
  ghost?: { at: At; dur: number; look: LookName; from: [number, number]; to: [number, number]; scale?: number; pose?: PoseName };
  /** a streak of light flying between two points (a splinter of the crack becoming a blade) */
  streaks?: { at: At; dur?: number; from: [number, number]; to: [number, number]; tone?: "gold" | "violet" | "mint" }[];
  /** a hit counter in the corner */
  counter?: { at: At; until: At; label: string; keys: { at: At; v: number }[] };
  /** the sealed tear: a gold-and-mint star */
  star?: { at: At; x: number; y: number };
  /** the Rift HUD: fracture 0 (the mint Ripple HUD) … 1 (split gold and violet) */
  hud?: { label: string; status?: string; fracture: (RKey & { v: number })[] };
  title?: { at: At; until: At; name: string; sub: string };
};
export type FlintPoseName = import("../rift/stage/presets").FlintPose;
export type WardenPoseName = import("../rift/stage/presets").WardenPose;
export type FlintExprName = import("../rift/engine/keyframes").FlintExpr;

/** one camera key on the 3D stage. Moves ease from the previous key; `cut: true` jumps to this key (a hard cut). */
export type Cam3Key = {
  at: At;
  x: number;
  y: number;
  z: number;
  /** degrees: 0 looks along +z, 90 along +x */
  yaw: number;
  /** degrees, positive looks down */
  pitch: number;
  fov?: number;
  roll?: number;
  ease?: "linear" | "inOut" | "in" | "out";
  cut?: boolean;
  /** ride a moving set value ("tramZ"): z is relative to it, so the camera travels inside a vehicle */
  ride?: string;
  /** depth of field: distance in focus and the blur beyond it (px) */
  focus?: number;
  blur?: number;
};
export type Actor3SpecKey = {
  at: At;
  x?: number;
  z?: number;
  yaw?: number;
  /** a new place on a camera cut: a walker's direction is not read across the jump (stage-audit's `crab`) */
  jump?: boolean;
  /** lean back from upright, degrees (90 = lying on the back) */
  tilt?: number;
  pose?: PoseName;
  expr?: ExpressionName;
  motion?: Motion;
  ease?: "linear" | "inOut" | "in" | "out";
  /** seconds this key's pose takes to blend in (default 0.5: a sit-down). A kick or a flinch is about 0.15 */
  blend?: number;
  /** ride a moving set value ("tramZ"): z is relative to it (a passenger in a moving tram) */
  ride?: string;
  /** progressive visual state (exhaustion, frost, ageLevel: 0..1) applied to 3D actor head & posture */
  visualState?: CharacterVisualState;
  /** explicit speaking toggle for 3D dialogue-synced mouth/head-nod micro-life */
  speak?: boolean;
};
/** things a hand can hold on the 3D stage, drawn in the hand itself (see actor3d) */
export type HandProp = "phone" | "receiver" | "butter" | "pencil" | "pen" | "cap";
export type Actor3Spec = {
  id: string;
  look: LookName;
  keys: Actor3SpecKey[];
  seed?: number;
  scale?: number;
  /** age in years, fixed or keyed (stage3d/actor3d `age`): real height and proportions under twenty, greying from the
   *  mid-thirties. One value per shot: people don't grow on screen, cut to the next age */
  age?: number | { at: At; v: number; ease?: "linear" | "inOut" | "in" | "out" }[];
  seatY?: number;
  /** hip height when lying (tilt 90), e.g. a mattress */
  bedY?: number;
  /** floor height under the actor (a lawn below a window), fixed or keyed (EP06: coming down a flight of stairs) */
  ground?: number | { at: At; v: number; ease?: "linear" | "inOut" | "in" | "out" }[];
  /** draw only the head (in bed, under the covers) */
  headOnly?: boolean;
  /** a small object in one hand ("F" = the hand on the camera's side, the one that holds a phone in phoneEar) */
  carry?: { kind: HandProp; hand?: "F" | "B"; from?: At; until?: At; /** a pen's direction from the hand to its tip (default: down onto a table in front of the body) */ tip?: [number, number, number] }[];
  /** the hand that carries: 1 = right (the default for anyone who carries something), -1 = left */
  handed?: 1 | -1;
  /** a folded note pinned to the scarf, from this time on (EP06) */
  note?: At;
  /** only on stage between these times */
  from?: At;
  until?: At;
  /** one hand holds a point in the room (a pole, a rail, a door handle) by IK, between from and until */
  /** one hand on a world point; with `to` the point travels there between from and until (smoothstep, or at a
   *  steady speed with `linear`: use linear to stay on a prop keyed with ease "linear", e.g. a case being pulled) */
  hold?: {
    at?: [number, number, number];
    /** the hand on a grab point the room exposes (RoomBuild.anchors, e.g. "suitHandle"): it stays on the prop
     *  however the prop is keyed (lesson 145). Overrides at/to/keys. */
    anchor?: string;
    from?: At;
    until?: At;
    /** the points are where the PEN in the carrying hand writes: its tip goes there, the hand behind it (carry `tip`) */
    pen?: boolean;
    /** the other hand lies flat here meanwhile (it keeps the paper still) */
    other?: [number, number, number];
    to?: [number, number, number];
    linear?: boolean;
    /** waypoints: the hand rests, moves on a word, rests again (each move eases into its key; default smooth).
     *  Overrides at/to while the hold is on. */
    keys?: { at: At; p: [number, number, number]; ease?: Ease }[];
  };
  /** passing through a surface between from and until: whatever is past the plane (point p, normal n toward the
   *  side he is on) is hidden, so he goes in head first, with a glowing seam at the cut */
  phase?: { p: [number, number, number]; n: [number, number, number]; from?: At; until?: At };
  /** his head is stuck between two bars (EP06's railings): the bars' plane (point p, normal n toward the side the head is
   *  on) runs between his head and his body, so they are drawn on either side of it */
  stuck?: { p: [number, number, number]; n: [number, number, number]; from?: At; until?: At };
  /** sits at a table whose top is this high, with the hands on it: they are drawn over it, also from the far side */
  onTable?: number;
  /** both hands on a keyboard (give the place with `grip`), going up and down by turns */
  typing?: { from?: At; until?: At };
  /** both hands hold a bar or an object in front of the body (a newspaper, a pram): `f` ahead of the hip, hands `w`
   *  apart, at height `y` (a number, or keys on spoken words so the hands lower with what they hold) */
  grip?: {
    f?: number;
    w: number;
    y?: number | { at: At; v: number }[];
    /** both hands on a bar the room exposes (RoomBuild.anchors, e.g. "suitHandle": Theo's suitcase handle), `w`
     *  apart: the hands follow the prop wherever it is keyed, so they can't drift off it (lesson 145). Overrides f/y. */
    anchor?: string;
    from?: At;
    until?: At;
  };
};
export type Stage3dSpec = {
  /** a room builder in src/stage3d/rooms */
  room: string;
  cam: Cam3Key[];
  actors?: Actor3Spec[];
  /** sway the camera a little like a hand-held operator (default 1; 0 = locked off) */
  handheld?: number;
  /** recall tags: labels pinned to points in the room that snap on like a camera shutter (a memory being filed) */
  tags?: RecallTag[];
/** memories with nothing in the shot to point at: cards that pop on screen (not pinned to the room).
   *  "burst": `count` cards (cycling the items) pop faster and faster over `dur` seconds, around the edges of the
   *  frame; "list": a readout column, each item popping at its own `at` (a spoken word) */
  pops?: RecallPops[];
  /** a playback frame over the shot (a memory replaying): corner brackets, PLAYBACK label, running timecode, scanlines */
  replay?: { at: At; until?: At; label: string; clock?: string }[];
};
export type RecallTone = "mint" | "amber" | "alarm";
export type RecallPopItem = { text: string; sub?: string; tone?: RecallTone; at?: At };
export type RecallPops = { at: At; until?: At; layout?: "burst" | "list"; items: RecallPopItem[]; count?: number; dur?: number; header?: string; side?: "left" | "right"; tone?: RecallTone };
export type RecallTag = { at: At; until?: At; x: number; y: number; z: number; text: string; sub?: string; tone?: RecallTone };

export type VoiceConfig = {
  provider: "voxcpm" | "voicestudio" | "sapi" | "elevenlabs" | "none";
  /** voicestudio: saved voice name or id ("What if 2"). sapi: voice name. elevenlabs: voice id */
  voice?: string;
  /** voicestudio: engine id: "omnivoice" (channel default, fast, supports durations) or "voxcpm2" */
  model?: string;
  /** voicestudio: fixed seed so re-takes sound consistent */
  seed?: number;
  /** voicestudio: speaking speed multiplier (1 = normal) */
  speed?: number;
  /** voicestudio: target seconds for specific lines, keyed "<sceneId>:<lineIndex>" (OmniVoice) */
  durations?: Record<string, number>;
  /** voicestudio: per-line seed override, keyed "<sceneId>:<lineIndex>", to re-roll a garbled take */
  seeds?: Record<string, number>;
  /** voxcpm: seconds of silence between the sentences of one line (each sentence is voiced on its
   *  own, edges trimmed, then joined). Leave unset to voice the line in one go. */
  sentencePause?: number;
  /** voxcpm: a designed voice folder (ref.flac + ref.txt), relative to remotion/, e.g. "voices/explainer" */
  ref?: string;
  /** voxcpm: guidance (default 2) and diffusion steps (default 10); python = accelerated env */
  cfg?: number;
  steps?: number;
  python?: string;
  /** any provider: time-stretch every take after cleaning, pitch kept (0.88 = 12% slower) */
  tempo?: number;
  /** voicestudio: language passed to the engine (default English) */
  language?: string;
  /** voicestudio: API base URL (default http://127.0.0.1:3900) */
  url?: string;
  /** SAPI: -10..10. ElevenLabs: ignored */
  rate?: number;
  /** per-speaker TTS profile overrides (narrator, pip, flint, npc_a, npc_b, pip_kid, theo_old) */
  speakers?: Partial<Record<SpeakerId, Partial<Omit<VoiceConfig, "speakers">>>>;
};

/** One music bed: starts on scene `from` (crossfading from the bed before) and loops until the next
 *  bed. `src: null` is silence (e.g. a hard cut to nothing for an impact). */
export type MusicBed = {
  from: string;
  src: string | null;
  volume?: number;
  /** crossfade in, seconds (default 1.5) */
  fade?: number;
  /** a scored cue: scripts/music-score.mjs composes it (ACE-Step locally, or ElevenLabs) to `src`, made to the
   *  length of its stretch so it plays through once */
  prompt?: string;
  /** for a scored cue: tempo, key ("D minor": pin minor keys on dark cues, the planner may pick major) and
   *  generation seed (default 7) */
  bpm?: number;
  key?: string;
  seed?: number;
};
export type MusicSpec = {
  /** one bed for the whole episode (older form; `beds` wins) */
  src?: string;
  /** master music level (default 0.15). Beds from scripts/music.mjs are all -16 LUFS. */
  volume?: number;
  /** level under the narrator, as a fraction of `volume` (default 1 = no ducking). The music rises
   *  between lines only for gaps longer than ~1 s, so it doesn't pump on every sentence. */
  duck?: number;
  /** strict decibel ducking under any active speech (e.g. -14 dB -> ~0.20x gain); overrides `duck` when set */
  duckDb?: number;
  beds?: MusicBed[];
};

export type EpisodeSpec = {
  id: string;
  /** "What If Gravity Switched Off?" */
  title: string;
  voice: VoiceConfig;
  music?: MusicSpec;
  captions?: boolean;
  /** show the chapter progress bar */
  progress?: boolean;
  /** silence between narration lines in seconds (default motion.lineGap, 0.28). A slower narrator
   *  rhythm without stretching the voice. */
  lineGap?: number;
  /** narration level in the mix (default 1; takes are -16 LUFS). Music, ambience and sfx are set on their own. */
  voiceVolume?: number;
  /** enforce strict -14 dB ducking on both music and ambience beds whenever any VO/dialogue line is active */
  strictDucking?: boolean;
  scenes: SceneSpec[];
};

/* ---------- resolved timing (produced by engine/timing.ts) ---------- */

/** words: per-word start times (s from line start) when the voice engine reports them */
export type TimedLine = { text: string; speaker?: SpeakerId; start: number; dur: number; audio?: string; words?: { w: string; t: number }[] };
export type TimedScene = {
  id: string;
  seconds: number;
  lines: TimedLine[];
  /** absolute first frame of the scene in the episode (after transition overlaps) */
  startFrame?: number;
  frames?: number;
};
export type EpisodeTiming = { scenes: TimedScene[]; transitionSeconds: number };

export type VoManifest = {
  voice: string;
  lines: Record<string, { file: string; seconds: number; text: string; speaker?: SpeakerId; words?: { w: string; t: number }[] }>;
};
