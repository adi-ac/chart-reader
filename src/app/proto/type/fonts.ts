// PROTOTYPE /proto/type — throwaway. Self-hosted OFL fonts (Fontsource 5.3.x, latin subset).
import localFont from "next/font/local";

// Gothic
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

// Civic
export const bigShoulders = localFont({
  src: "./fonts/big-shoulders-display-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--p-big-shoulders",
});
export const publicSans = localFont({
  src: "./fonts/public-sans-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--p-public-sans",
});
export const overpassMono = localFont({
  src: "./fonts/overpass-mono-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--p-overpass-mono",
});

// Expanded
export const monaSans = localFont({
  src: "./fonts/mona-sans-latin-standard-normal.woff2",
  weight: "200 900",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
  variable: "--p-mona-sans",
});
export const sourceSans = localFont({
  src: "./fonts/source-sans-3-latin-wght-normal.woff2",
  weight: "200 900",
  variable: "--p-source-sans",
});
export const azeretMono = localFont({
  src: "./fonts/azeret-mono-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--p-azeret-mono",
});

// Soft
export const funnelDisplay = localFont({
  src: "./fonts/funnel-display-latin-wght-normal.woff2",
  weight: "300 800",
  variable: "--p-funnel-display",
});
export const instrumentSans = localFont({
  src: "./fonts/instrument-sans-latin-standard-normal.woff2",
  weight: "400 700",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
  variable: "--p-instrument-sans",
});
export const splineMono = localFont({
  src: "./fonts/spline-sans-mono-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--p-spline-mono",
});

// Tall
export const darkerGrotesque = localFont({
  src: "./fonts/darker-grotesque-latin-wght-normal.woff2",
  weight: "300 900",
  variable: "--p-darker-grotesque",
});
export const atkinson = localFont({
  src: "./fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--p-atkinson",
});
export const sometypeMono = localFont({
  src: "./fonts/sometype-mono-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--p-sometype-mono",
});

export const fontVars = [
  specialGothic, schibsted, chivoMono,
  bigShoulders, publicSans, overpassMono,
  monaSans, sourceSans, azeretMono,
  funnelDisplay, instrumentSans, splineMono,
  darkerGrotesque, atkinson, sometypeMono,
]
  .map((f) => f.variable)
  .join(" ");
