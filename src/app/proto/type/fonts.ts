// PROTOTYPE /proto/type — throwaway. Self-hosted OFL fonts (Fontsource 5.3.0, latin subset).
import localFont from "next/font/local";

export const geist = localFont({
  src: "./fonts/geist-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--p-geist",
});
export const geistMono = localFont({
  src: "./fonts/geist-mono-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--p-geist-mono",
});
export const atkinson = localFont({
  src: "./fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--p-atkinson",
});
export const atkinsonMono = localFont({
  src: "./fonts/atkinson-hyperlegible-mono-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--p-atkinson-mono",
});
export const archivo = localFont({
  src: "./fonts/archivo-latin-standard-normal.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--p-archivo",
});
export const martianMono = localFont({
  src: "./fonts/martian-mono-latin-standard-normal.woff2",
  weight: "100 800",
  declarations: [{ prop: "font-stretch", value: "75% 112.5%" }],
  variable: "--p-martian-mono",
});
export const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--p-space-grotesk",
});
export const spaceMono = localFont({
  src: [
    { path: "./fonts/space-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/space-mono-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--p-space-mono",
});
export const hanken = localFont({
  src: "./fonts/hanken-grotesk-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--p-hanken",
});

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

export const fontVars = [
  geist, geistMono, atkinson, atkinsonMono, archivo, martianMono, spaceGrotesk, spaceMono, hanken,
  specialGothic, schibsted,
]
  .map((f) => f.variable)
  .join(" ");
