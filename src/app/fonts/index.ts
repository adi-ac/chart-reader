// The three faces, self-hosted as variable woff2 (Fontsource 5.3, latin subset, OFL).
// Each exposes a CSS variable; globals.css maps them to the font tokens.
import localFont from "next/font/local";

// Headings: display and heading roles.
export const stackSansHeadline = localFont({
  src: "./stack-sans-headline-latin-wght-normal.woff2",
  weight: "200 700",
  variable: "--ff-stack-sans-headline",
});

// Body, labels, captions and every number.
export const stackSansText = localFont({
  src: "./stack-sans-text-latin-wght-normal.woff2",
  weight: "200 700",
  variable: "--ff-stack-sans-text",
});

// Uppercase overlines only. Nothing else is set in mono.
export const chivoMono = localFont({
  src: "./chivo-mono-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--ff-chivo-mono",
});

// CANDIDATE (2026-11-28), remove unless Adi picks it: Valley Sans, to compare with Stack Sans on
// /proto/paste's panel ("Typeface"). One variable face (wght 100–900, OFL-1.1, Fontsource
// @fontsource-variable/valley-sans 5.3.1, latin subset) for both the headings and the body when
// picked (globals.css, data-typeface). Not preloaded: only a page that picks it downloads it.
export const valleySans = localFont({
  src: "./valley-sans-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--ff-valley-sans",
  preload: false,
});

export const fontVariables = [stackSansHeadline, stackSansText, chivoMono, valleySans]
  .map((font) => font.variable)
  .join(" ");
