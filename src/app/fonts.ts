import localFont from "next/font/local";

// The two variable fonts (DESIGN.md, section 3), subset by
// scripts/subset-fonts.py. `optional` never swaps a face in after the first
// paint, so a font can't shift the layout (CONSTRAINTS.md, Fonts). The root
// layout sets them on every page.
const display = localFont({
  src: "./fonts/tilt-warp.woff2",
  variable: "--f-display-face",
  display: "optional",
  weight: "400",
  adjustFontFallback: false,
});
const text = localFont({
  src: "./fonts/atkinson-next.woff2",
  variable: "--f-text-face",
  display: "optional",
  weight: "400 800",
});

/** The classes that set both faces' CSS variables. */
export const fontVariables = `${display.variable} ${text.variable}`;
