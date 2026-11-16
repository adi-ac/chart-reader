// PROTOTYPE /proto/type — throwaway. Self-hosted OFL fonts (Fontsource 5.3.x, latin subset).
import localFont from "next/font/local";

export const specialGothic = localFont({
  src: "./fonts/special-gothic-latin-standard-normal.woff2",
  weight: "400 700",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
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
export const zalandoSans = localFont({
  src: "./fonts/zalando-sans-latin-wght-normal.woff2",
  weight: "200 900",
  variable: "--p-zalando-sans",
});
export const onest = localFont({
  src: "./fonts/onest-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--p-onest",
});
export const azeretMono = localFont({
  src: "./fonts/azeret-mono-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--p-azeret-mono",
});
export const ysabeauOffice = localFont({
  src: "./fonts/ysabeau-office-latin-wght-normal.woff2",
  weight: "1 1000",
  variable: "--p-ysabeau-office",
});
export const stackSansText = localFont({
  src: "./fonts/stack-sans-text-latin-wght-normal.woff2",
  weight: "200 700",
  variable: "--p-stack-sans-text",
});
export const splineMono = localFont({
  src: "./fonts/spline-sans-mono-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--p-spline-mono",
});
export const scoutieSans = localFont({
  src: "./fonts/scoutie-sans-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--p-scoutie-sans",
});
export const sometypeMono = localFont({
  src: "./fonts/sometype-mono-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--p-sometype-mono",
});
export const stackSansHeadline = localFont({
  src: "./fonts/stack-sans-headline-latin-wght-normal.woff2",
  weight: "200 700",
  variable: "--p-stack-sans-headline",
});
export const redditMono = localFont({
  src: "./fonts/reddit-mono-latin-wght-normal.woff2",
  weight: "200 900",
  variable: "--p-reddit-mono",
});
export const hankenGrotesk = localFont({
  src: "./fonts/hanken-grotesk-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--p-hanken-grotesk",
});
export const rethinkSans = localFont({
  src: "./fonts/rethink-sans-latin-wght-normal.woff2",
  weight: "400 800",
  variable: "--p-rethink-sans",
});
export const kodeMono = localFont({
  src: "./fonts/kode-mono-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--p-kode-mono",
});

export const fontVars = [
  specialGothic, schibsted, chivoMono, zalandoSans, onest, azeretMono, ysabeauOffice, stackSansText, splineMono, scoutieSans, sometypeMono, stackSansHeadline, redditMono, hankenGrotesk, rethinkSans, kodeMono,
]
  .map((f) => f.variable)
  .join(" ");
