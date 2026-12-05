// Render single frames of a composition as PNGs (fast checks; never a full render).
//   node scripts/stills.mjs <CompositionId> <outDir> <frame> [frame...] [--scale=0.5]
// Writes <outDir>/f<frame>.png. Tile them with ffmpeg (xstack/hstack) to compare shots side by side.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const args = process.argv.slice(2);
const scaleArg = args.find((a) => a.startsWith("--scale="));
const scale = scaleArg ? Number(scaleArg.split("=")[1]) : 0.5;
const [comp, outDir, ...frames] = args.filter((a) => !a.startsWith("--"));
if (!comp || !outDir || !frames.length) {
  console.error("usage: node scripts/stills.mjs <CompositionId> <outDir> <frame...> [--scale=0.5]");
  process.exit(1);
}
const root = process.cwd();
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: comp });
for (const f of frames) {
  const output = path.join(outDir, `f${f}.png`);
  await renderStill({ serveUrl, composition, frame: Number(f), output, scale });
  console.log(output);
}
