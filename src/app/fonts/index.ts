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

export const fontVariables = [stackSansHeadline, stackSansText, chivoMono]
  .map((font) => font.variable)
  .join(" ");
