// PROTOTYPE /proto/type — throwaway. Self-hosted OFL fonts (Fontsource 5.3.0, latin subset).
import localFont from "next/font/local";

export const specialGothic = localFont({
  src: "./fonts/special-gothic-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--p-special-gothic",
});
export const schibsted = localFont({
  src: "./fonts/schibsted-grotesk-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--p-schibsted",
});
export const chivoMono = localFont({
  src: "./fonts/chivo-mono-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--p-chivo-mono",
});
export const redditMono = localFont({
  src: "./fonts/reddit-mono-latin-wght-normal.woff2",
  weight: "200 900",
  variable: "--p-reddit-mono",
});
export const sometypeMono = localFont({
  src: "./fonts/sometype-mono-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--p-sometype-mono",
});

export const fontVars = [specialGothic, schibsted, chivoMono, redditMono, sometypeMono]
  .map((f) => f.variable)
  .join(" ");
