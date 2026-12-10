#!/usr/bin/env node
/**
 * Preflight: every automatic check an episode must pass BEFORE it is rendered (by script or from Studio).
 *
 *   npm run preflight -- no-sleep          (or: node scripts/preflight.mjs no-sleep)
 *
 * 1. typecheck            tsc --noEmit
 * 2. anchors + key order  check-anchors.mjs: every word anchor resolves, and no key jumps the queue
 * 3. motion audit         motion-audit.mjs: teleports, jerks, spins, arm snaps, sitting in the air ...
 * 4. 3D layering          sort-debug.mjs --scan: no painter's-sort cycles in any stage3d scene (step 0.25 s)
 *
 * Exit code 1 if any check fails. Passing is necessary, not sufficient: the stills check in
 * references/3d-qa-checklist.md (every shot, every vehicle and doorway frame by frame) still applies.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ep = process.argv[2];
const strictStory = process.argv.includes("--story");
if (!ep) {
  console.error("usage: npm run preflight -- <episodeId> [--story]");
  process.exit(2);
}
const steps = [
  ["typecheck", "npx", ["tsc", "--noEmit", "-p", "."]],
  ["anchors + key order", "node", ["scripts/check-anchors.mjs", ep]],
  ["motion audit", "node", ["scripts/motion-audit.mjs", ep]],
  ["3D layering (sort scan)", "node", ["scripts/sort-debug.mjs", ep, "--scan", "--step=0.25"]],
  ["story & shot-variety lint", "node", ["scripts/lint-story.mjs", ep, ...(strictStory ? ["--strict"] : [])]],
];
const results = [];
for (const [name, cmd, args] of steps) {
  process.stdout.write(`\n=== ${name}\n`);
  const r = spawnSync(cmd, args, { cwd: root, stdio: "pipe", encoding: "utf8", shell: process.platform === "win32" });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n");
  // the tail is the summary; failures print their lines above it
  console.log((r.status === 0 ? out.slice(-2) : out.slice(-40)).join("\n"));
  results.push([name, r.status === 0]);
}
console.log("\n=== preflight " + ep);
for (const [name, ok] of results) console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);
const failed = results.some(([, ok]) => !ok);
console.log(failed ? "\nDo not render: fix the failures above." : "\nAutomatic checks pass. Now the stills check (references/3d-qa-checklist.md), then render.");
process.exit(failed ? 1 : 0);
