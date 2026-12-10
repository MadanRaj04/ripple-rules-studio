import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const sg = loadSpaceGrotesk("normal", { weights: ["600", "700"], subsets: ["latin"] });
const cz = loadCinzel("normal", { weights: ["700", "900"], subsets: ["latin"] });
const it = loadInter("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });

export const fonts = {
  display: sg.fontFamily,
  mythic: cz.fontFamily,
  body: it.fontFamily,
} as const;
