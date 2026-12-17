import type { At } from "../engine/types";

/**
 * A vertical Short (1080x1920) cut from a finished episode.
 *
 * The pictures are the episode's own scenes, played silently (Scene `preview`: no audio, captions, HUD or text
 * overlays) and re-framed: each shot is a window into one scene, seen through a 9:16 crop that can pan and zoom
 * (`frame`). Because the scenes are SVG, the crop is redrawn at full resolution, not upscaled.
 * The sound is rebuilt on top: the episode's own voice-over takes (picked line by line, optionally trimmed to start
 * at a word), the source scenes' sound effects that fall inside each window, and music beds with ducking.
 * Captions, the hook title, stamps, tags and the end card are drawn for the vertical frame.
 *
 * Times inside a shot are seconds from the shot's start, or "v<i>:<word>[#n][+-off]" (a word of the shot's i-th
 * voice line). Times on the Short's timeline (music) are "<shotId>", "<shotId>.end",
 * "<shotId>:v<i>:<word>[#n]" or "<shotId>:v<i>", each with optional "+0.4" / "-0.2" offsets.
 */
export type ShortAt = number | string;

export type ShortVo = {
  /** manifest key of the source episode, "<scene>:<line index>" */
  line: string;
  /** start the take at this word (drops the words before it) */
  from?: string;
  /** shot-local start; default: native timing when the line belongs to the shot's scene and the footage start is
   *  derived from it, else right after the previous line plus `gap` (first line: the shot's `lead`) */
  at?: ShortAt;
  gap?: number;
};

export type FrameKey = {
  t: ShortAt;
  /** crop centre in the 1920x1080 source */
  cx: number;
  cy?: number;
  /** zoom: 1 = the full source height fills the 1920 px of the Short (a 607 px wide window of the source) */
  z?: number;
};

export type ShortShot = {
  id: string;
  /** source scene id */
  scene: string;
  /** footage start (scene-local anchor). Default: the first voice line's own start minus `lead` */
  at?: At;
  /** line the footage up so that a word of the shot's first voice line lands on a moment of the scene */
  sync?: { word: string; at: At };
  /** seconds of footage before the first voice line (default 0.12) */
  lead?: number;
  /** seconds after the last voice line (default 0.18) */
  tail?: number;
  /** fixed length in seconds (overrides lead/tail arithmetic) */
  dur?: number;
  vo?: ShortVo[];
  frame?: FrameKey[];
  /** quick zoom punches: +amt at time t, decaying over ~0.4 s */
  punch?: { t: ShortAt; amt?: number }[];
  /** replay the source scene's own sound effects that fall inside this window (default true) */
  sceneSfx?: boolean;
  sfx?: { src: string; at: ShortAt; volume?: number }[];
  /** caption highlight colour family: "ripple" mint (default) or "rift" gold */
  tone?: "ripple" | "rift";
  /** caption block centre y (default 1290); a list switches it from time t on (e.g. at a camera cut) */
  captionY?: number | { t: ShortAt; y: number }[];
  /** a slammed stamp, e.g. "1 IN 100" */
  stamp?: { at: ShortAt; text: string; y?: number };
  /** a small label pill under the hook title */
  tag?: { at: ShortAt; text: string };
  /** RGB-split glitch bursts */
  glitch?: ShortAt[];
  /** the picture starts this far down (px) and the top of the frame is brand ink, for a `board` above it */
  paneTop?: number;
  /** a scene's own explanation board, cut out along `rect` ([x, y, w, h] in the 1920x1080 source) and shown 960 px wide: a
   *  9:16 window is narrower than any board. The shot's own picture is then drawn without its boards.
   *  `scene` + `at`: take the board from another scene, starting at that moment (default: this shot's scene and footage) */
  board?: { rect: [number, number, number, number]; y?: number; scene?: string; at?: At };
  /** a running label at the top ("AGE 22"), changing on words; hidden while the hook title is up */
  count?: { at: ShortAt; text: string }[];
};

export type ShortMusic = { src: string; from: ShortAt; until?: ShortAt; offset?: number; volume?: number; fadeIn?: number; fadeOut?: number };

export type ShortSpec = {
  id: string;
  /** episode whose scenes and voice takes are used */
  source: string;
  /** hook title over the top of the frame from the first frame (two lines) */
  title?: { lines: [string, string]; until: ShortAt };
  /** a strip of brand ink this tall (px) across the top for the title and the `count`, the picture below it: no words over
   *  a face, and the window into the source is wider (400 px: 767 of the 1920 instead of 607). Use 400 */
  band?: number;
  shots: ShortShot[];
  music?: ShortMusic[];
  /** music level under speech (default 0.5, i.e. -6 dB) */
  duck?: number;
  voiceVolume?: number;
  /** after the last line: hold, then the end card over the last shot's footage (frozen at the scene's end) */
  endCard?: { hold: number; dur: number; lines: [string, string]; cta: string; zoomTo?: number; /** "ripple": Pip's colours (cream and mint), no violet. Default: the Rift's gold */ tone?: "ripple" | "rift" };
};
