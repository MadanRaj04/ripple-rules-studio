// Print a Short's timeline: each shot's start (s and frame), length, footage offset in its scene, voice lines and
// sound effects. Use the frame numbers to pick stills.  Usage: node scripts/short-plan.mjs <shortId>
import { build } from "esbuild";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";

const id = process.argv[2] || "ep05-walls";
const dir = path.resolve("node_modules/.cache/short-plan");
fs.mkdirSync(dir, { recursive: true });
const entry = path.join(dir, "entry.ts");
fs.writeFileSync(
  entry,
  `
import { resolveTiming } from "${path.resolve("src/engine/timing").replace(/\\/g, "/")}";
import { planShort } from "${path.resolve("src/shorts/plan").replace(/\\/g, "/")}";
import { SHORTS } from "${path.resolve("src/shorts").replace(/\\/g, "/")}";
import { EPISODES } from "${path.resolve("src/episodes").replace(/\\/g, "/")}";
import fs from "fs";
export const run = (id: string) => {
  const spec = SHORTS[id];
  if (!spec) throw new Error("Unknown Short " + id + ": " + Object.keys(SHORTS).join(", "));
  const ep = EPISODES[spec.source];
  const man = JSON.parse(fs.readFileSync("public/episodes/" + ep.id + "/vo/manifest.json", "utf8"));
  const p = planShort(spec, ep, resolveTiming(ep, man));
  for (const s of p.shots)
    console.log(s.s.id.padEnd(12), "start", s.start.toFixed(2).padStart(6), "frame", String(Math.round(s.start * 30)).padStart(5), " dur", s.dur.toFixed(2).padStart(5), " footage", (s.s.scene + "@" + s.footage.toFixed(2)).padEnd(22), "vo", s.vo.map((v) => v.start.toFixed(2) + "-" + (v.start + v.dur).toFixed(2)).join(" "));
  console.log("total", p.total.toFixed(2), "s,", Math.ceil(p.total * 30), "frames; end card", p.endStart?.toFixed(2) ?? "none");
  console.log("sfx", p.sfx.map((x) => x.src.replace("sfx/", "") + "@" + x.at.toFixed(2)).join(" "));
};
`,
);
const out = path.join(dir, "out.mjs");
await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error", external: ["remotion", "react", "@remotion/*"] });
(await import(pathToFileURL(out).href)).run(id);
