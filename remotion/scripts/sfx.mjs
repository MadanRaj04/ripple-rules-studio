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
 *   public/sfx/sting.wav   — twist hit: 0.6 s swell into a deep boom (cue at "<word>-0.6")
 *   public/sfx/reveal.wav  — good twist: 0.6 s swell into a bright chord (cue at "<word>-0.6")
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

const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const onlySet = onlyArg ? new Set(onlyArg.split("=")[1].split(",").map((s) => s.trim())) : null;

const ff = (args, out) => {
  if (onlySet && !onlySet.has(path.basename(out, ".wav")) && !onlySet.has(out)) return;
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

/* ------------------------------------------------------------------ AMBIENCE BEDS (40 s each)
 * Played quietly under every scene so the world is never silent: picked from the weather first,
 * then the set (see engine/ambience.ts). All synthesised, no recordings.
 */
fs.mkdirSync(path.join(pub, "amb"), { recursive: true });
const D = 40;
const chirp = (o, p, f) =>
  `0.16*sin(2*PI*(${f}+${f * 0.35}*sin(2*PI*11*t))*t)*lt(mod(t+${o},${p}),0.22)*sin(PI*mod(t+${o},${p})/0.22)*lt(mod(t+${o},${p * 3}),${p * 1.6})`;
// city: low traffic rumble + air hiss + far-off horn now and then
ff(
  ["-f", "lavfi", "-i", `anoisesrc=d=${D}:c=brown:a=0.6:seed=11`, "-f", "lavfi", "-i", `anoisesrc=d=${D}:c=pink:a=0.12:seed=12`,
   "-f", "lavfi", "-i", `aevalsrc='0.05*sin(2*PI*392*t)*lt(mod(t,17),0.5)*sin(PI*mod(t,17)/0.5)+0.04*sin(2*PI*330*t)*lt(mod(t+6,23),0.35)*sin(PI*mod(t+6,23)/0.35)':s=44100:d=${D}`,
   "-filter_complex", "[0]lowpass=f=420,volume=1.3[a];[1]highpass=f=900,lowpass=f=5000[b];[a][b][2]amix=inputs=3:normalize=0,afade=t=in:d=1,afade=t=out:st=38:d=2"],
  "amb/city.wav",
);
// park: leaves rustling + birdsong
ff(
  ["-f", "lavfi", "-i", `anoisesrc=d=${D}:c=pink:a=0.25:seed=21`,
   "-f", "lavfi", "-i", `aevalsrc='${chirp(0, 2.3, 3100)}+${chirp(0.9, 3.1, 3900)}+${chirp(1.7, 4.3, 2600)}+${chirp(2.2, 1.7, 4400)}':s=44100:d=${D}`,
   "-filter_complex", "[0]highpass=f=600,lowpass=f=3500,tremolo=f=0.2:d=0.5,volume=1.8[a];[1]aecho=0.6:0.4:90:0.25[b];[a][b]amix=inputs=2:normalize=0,afade=t=in:d=1,afade=t=out:st=38:d=2"],
  "amb/park.wav",
);
// room tone: quiet air + fridge hum
ff(
  ["-f", "lavfi", "-i", `anoisesrc=d=${D}:c=brown:a=0.25:seed=31`, "-f", "lavfi", "-i", `aevalsrc='0.012*sin(2*PI*100*t)+0.006*sin(2*PI*200*t)':s=44100:d=${D}`,
   "-filter_complex", "[0]lowpass=f=260[a];[a][1]amix=inputs=2:normalize=0,afade=t=in:d=1,afade=t=out:st=38:d=2"],
  "amb/room.wav",
);
// wind: gusting band of noise
ff(
  ["-f", "lavfi", "-i", `anoisesrc=d=${D}:c=pink:a=0.7:seed=41`,
   "-af", "bandpass=f=500:width_type=o:w=1.6,tremolo=f=0.13:d=0.75,volume=1.1,afade=t=in:d=1,afade=t=out:st=38:d=2"],
  "amb/wind.wav",
);
// rain: hiss + patter + body
ff(
  ["-f", "lavfi", "-i", `anoisesrc=d=${D}:c=white:a=0.25:seed=51`, "-f", "lavfi", "-i", `anoisesrc=d=${D}:c=brown:a=0.5:seed=52`,
   "-filter_complex", "[0]highpass=f=1200,lowpass=f=9000[a];[1]lowpass=f=600,volume=0.8[b];[a][b]amix=inputs=2:normalize=0,afade=t=in:d=1,afade=t=out:st=38:d=2"],
  "amb/rain.wav",
);
// storm: heavy rain + low rolling rumble
ff(
  ["-f", "lavfi", "-i", `anoisesrc=d=${D}:c=white:a=0.4:seed=61`, "-f", "lavfi", "-i", `anoisesrc=d=${D}:c=brown:a=0.9:seed=62`,
   "-filter_complex", "[0]highpass=f=900,lowpass=f=8000[a];[1]lowpass=f=180,tremolo=f=0.11:d=0.7,volume=1.6[b];[a][b]amix=inputs=2:normalize=0,afade=t=in:d=1,afade=t=out:st=38:d=2"],
  "amb/storm.wav",
);
// ocean: slow wave swells
ff(
  ["-f", "lavfi", "-i", `anoisesrc=d=${D}:c=pink:a=0.6:seed=71`,
   "-af", "lowpass=f=1400,tremolo=f=0.11:d=0.85,volume=1.2,afade=t=in:d=1,afade=t=out:st=38:d=2"],
  "amb/ocean.wav",
);
// space: a low, slowly beating drone
ff(
  ["-f", "lavfi", "-i", `aevalsrc='0.08*sin(2*PI*55*t)+0.06*sin(2*PI*55.4*t)+0.03*sin(2*PI*110.3*t)+0.02*sin(2*PI*164.9*t)':s=44100:d=${D}`,
   "-af", "afade=t=in:d=2,afade=t=out:st=37:d=3"],
  "amb/space.wav",
);
// thunder: crack + long rolling decay
ff(
  ["-f", "lavfi", "-i", "anoisesrc=d=4:c=brown:a=1:seed=81", "-f", "lavfi", "-i", "anoisesrc=d=0.4:c=white:a=0.6:seed=82",
   "-filter_complex", "[0]lowpass=f=300,volume=2.2,afade=t=out:st=0.2:d=3.8:curve=exp[a];[1]highpass=f=1500,afade=t=out:d=0.4[b];[b][a]amix=inputs=2:normalize=0"],
  "sfx/thunder.wav",
);
// sting: the twist hit (EP02 feedback: twists needed punch). A 0.6 s reverse swell rising INTO a deep boom with a
// dark low cluster and a long tail. The hit lands 0.6 s in: cue it at "<word>-0.6" so it lands ON the twist word,
// and pair it with a music drop-out (scene musicDips) so the silence before the reveal does half the work.
const stingTail = "aecho=0.8:0.6:70|140|260:0.45|0.3|0.2";
// the swell: 0.6 s of noise rising steeply (filter opening) into the hit, which follows it at 0.6 s
const swellFrom = (_hit) => `[2]highpass=f=300,lowpass=f=6000,volume='0.9*pow(t/0.6,2.5)':eval=frame,afade=t=out:st=0.55:d=0.05[s];[0][n]amix=inputs=2:normalize=0,${stingTail}[h];[s][h]concat=n=2:v=0:a=1`;
ff(
  ["-f", "lavfi", "-i", "aevalsrc='0.9*sin(2*PI*(34+70*exp(-9*t))*t)*exp(-2.4*t)+0.22*(sin(2*PI*55*t)+0.5*sin(2*PI*110*t)+0.33*sin(2*PI*165*t))*exp(-1.3*t)+0.18*(sin(2*PI*58.3*t)+0.5*sin(2*PI*116.6*t))*exp(-1.3*t)':s=44100:d=3",
   "-f", "lavfi", "-i", "anoisesrc=d=3:c=pink:a=0.8:seed=91", "-f", "lavfi", "-i", "anoisesrc=d=0.6:c=pink:a=0.6:seed=93",
   "-filter_complex", `[1]lowpass=f=2500,afade=t=out:d=0.5,volume=0.7[n];${swellFrom(3)},alimiter=limit=0.9,afade=t=out:st=3.0:d=0.6`],
  "sfx/sting.wav",
);
// reveal: the bright twist (a good surprise: the stars come back, the superpower was sleep). The same reverse
// swell into a shimmering G-major chord. Its peak is also 0.6 s in.
ff(
  ["-f", "lavfi", "-i", "aevalsrc='(0.22*sin(2*PI*392*t)+0.18*sin(2*PI*493.9*t)+0.16*sin(2*PI*587.3*t)+0.12*sin(2*PI*784*t)+0.07*sin(2*PI*1174.7*t))*exp(-0.9*t)*(1+0.08*sin(2*PI*5*t))+0.25*sin(2*PI*98*t)*exp(-1.2*t)':s=44100:d=3.5",
   "-f", "lavfi", "-i", "anoisesrc=d=3.5:c=white:a=0.15:seed=92", "-f", "lavfi", "-i", "anoisesrc=d=0.6:c=white:a=0.35:seed=94",
   "-filter_complex", `[1]highpass=f=5000,afade=t=out:d=0.4,volume=0.4[n];${swellFrom(3.5)},alimiter=limit=0.9,afade=t=out:st=3.4:d=0.7`],
  "sfx/reveal.wav",
);
// knock: crisp three-tap wooden door knock (Phase 3 foley kit)
ff(
  [
    "-f", "lavfi", "-i",
    "aevalsrc='(0.8*sin(2*PI*(180+260*exp(-65*t))*t)*exp(-26*t))*(lt(t,0.16))+(0.75*sin(2*PI*(175+250*exp(-65*(t-0.19)))*(t-0.19))*exp(-26*(t-0.19)))*between(t,0.19,0.35)+(0.85*sin(2*PI*(190+270*exp(-65*(t-0.38)))*(t-0.38))*exp(-24*(t-0.38)))*between(t,0.38,0.65)':s=44100:d=0.7",
    "-af", "lowpass=f=1800,volume=1.1",
  ],
  "sfx/knock.wav",
);
// thud: tight low body/object thud (Phase 3 foley kit)
ff(
  [
    "-f", "lavfi", "-i",
    "aevalsrc='0.95*sin(2*PI*(52+110*exp(-22*t))*t)*exp(-11*t)':s=44100:d=0.55",
    "-af", "lowpass=f=550,volume=1.15",
  ],
  "sfx/thud.wav",
);
