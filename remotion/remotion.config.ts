/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Draw frames on the GPU and run more tabs. With Chrome's default software drawing, one process did all
// the work (CPU ~15% busy); on the RTX 3070 laptop 150 street frames took 139 s that way, 21 s like this,
// with identical pictures (PSNR 46 dB). If a machine has no usable GPU, render with --gl=swangle.
Config.setChromiumOpenGlRenderer("angle");
Config.setConcurrency(12);
