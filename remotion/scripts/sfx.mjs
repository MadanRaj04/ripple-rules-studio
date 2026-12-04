#!/usr/bin/env node
/**
 * Synthesises the channel's own sound kit with ffmpeg (no downloads, no licences):
 *   public/sfx/ripple.wav  — the trademark "rule changed" chime
 *   public/sfx/whoosh.wav  — glide / fast move
 *   public/sfx/pop.wav     — UI pop for cards and stats
 *   public/sfx/alarm.wav   — alarm-clock beeps
 *   public/sfx/impact.wav  — low thud for punch-ins, stamps, landings
 *   public/sfx/tick.wav    — countdown tick
 *   public/sfx/riser.wav   — 2 s tension sweep before a reveal / teaser
 *   public/sfx/glitch.wav  — digital stutter
 *   public/music/pad.wav   — 64 s seamless ambient pad (loops cleanly)
 * Replace any of these with real recordings later; keep the file names.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "public");
fs.mkdirSync(path.join(pub, "sfx"), { recursive: true });
fs.mkdirSync(path.join(pub, "music"), { recursive: true });

const ff = (args, out) => {
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args, "-ar", "44100", path.join(pub, out)], { stdio: "inherit" });
  console.log("wrote", out);
};

ff(
  [
    "-f", "lavfi", "-i",
    "aevalsrc='0.45*sin(2*PI*659.25*t)*exp(-3.5*t)+0.3*sin(2*PI*987.77*t)*exp(-4.5*t)+0.18*sin(2*PI*1318.5*t)*exp(-6*t)+0.12*sin(2*PI*329.63*t)*exp(-2.5*t)':s=44100:d=2.2",
    "-af", "aecho=0.8:0.6:140|290:0.35|0.2,afade=t=out:st=1.6:d=0.6,volume=0.9",
  ],
  "sfx/ripple.wav",
);

ff(
  ["-f", "lavfi", "-i", "anoisesrc=d=1.1:c=pink:a=0.5:seed=7", "-af", "highpass=f=250,lowpass=f=2400,afade=t=in:d=0.4:curve=qsin,afade=t=out:st=0.45:d=0.65:curve=qsin,volume=1.4"],
  "sfx/whoosh.wav",
);

ff(["-f", "lavfi", "-i", "aevalsrc='0.7*sin(2*PI*(420+700*exp(-28*t))*t)*exp(-16*t)':s=44100:d=0.35"], "sfx/pop.wav");

ff(["-f", "lavfi", "-i", "aevalsrc='0.3*sin(2*PI*1760*t)*lt(mod(t,0.42),0.11)*lt(mod(t,1.68),1.2)':s=44100:d=2.4", "-af", "afade=t=out:st=2.0:d=0.4"], "sfx/alarm.wav");

ff(["-f", "lavfi", "-i", "aevalsrc='0.9*sin(2*PI*(48+90*exp(-14*t))*t)*exp(-7*t)':s=44100:d=0.9", "-af", "lowpass=f=900,volume=1.2"], "sfx/impact.wav");

ff(["-f", "lavfi", "-i", "aevalsrc='0.5*sin(2*PI*2400*t)*exp(-90*t)+0.3*sin(2*PI*1200*t)*exp(-60*t)':s=44100:d=0.12"], "sfx/tick.wav");

ff(
  ["-f", "lavfi", "-i", "aevalsrc='0.25*sin(2*PI*(200*t+180*t*t)*1)*(t/2)+0.12*sin(2*PI*(300*t+260*t*t))*(t/2)':s=44100:d=2", "-af", "afade=t=out:st=1.85:d=0.15,volume=1.1"],
  "sfx/riser.wav",
);

ff(["-f", "lavfi", "-i", "aevalsrc='0.35*sin(2*PI*(800+600*sin(2*PI*31*t))*t)*lt(mod(t,0.08),0.05)':s=44100:d=0.45", "-af", "volume=0.9"], "sfx/glitch.wav");

// Pad: every frequency is a multiple of 1/64 Hz so the 64 s file loops without a click.
const voices = [
  [110, 0.07, 1 / 16],
  [110.25, 0.05, 1 / 32],
  [164.8125, 0.05, 3 / 64],
  [220, 0.045, 1 / 32],
  [261.625, 0.035, 5 / 64],
  [329.625, 0.03, 1 / 16],
  [392, 0.022, 3 / 64],
  [493.875, 0.015, 7 / 64],
];
const expr = voices.map(([f, a, l], i) => `${a}*sin(2*PI*${f}*t)*(0.55+0.45*sin(2*PI*${l}*t+${i}))`).join("+");
ff(["-f", "lavfi", "-i", `aevalsrc='${expr}':s=44100:d=64`, "-af", "lowpass=f=1400,volume=1.6"], "music/pad.wav");
