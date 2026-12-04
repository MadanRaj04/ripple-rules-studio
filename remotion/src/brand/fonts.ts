import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Brand fonts, bundled in public/fonts (Latin subset, variable weight; all three are
 * SIL Open Font License). Loading them locally means renders need no internet access
 * and never time out waiting for Google Fonts.
 */
const FACES = [
  { family: "Space Grotesk", file: "fonts/SpaceGrotesk.woff2", weight: "300 700" },
  { family: "Inter", file: "fonts/Inter.woff2", weight: "100 900" },
  { family: "Patrick Hand", file: "fonts/PatrickHand.woff2", weight: "400" },
] as const;

if (typeof document !== "undefined" && typeof FontFace !== "undefined") {
  const handle = delayRender("Loading brand fonts");
  Promise.all(
    FACES.map((f) => {
      const face = new FontFace(f.family, `url(${staticFile(f.file)}) format("woff2")`, { weight: f.weight, style: "normal" });
      document.fonts.add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error("Font load failed", err);
      continueRender(handle);
    });
}

export const fonts = {
  display: "Space Grotesk",
  body: "Inter",
  hand: "Patrick Hand",
};
