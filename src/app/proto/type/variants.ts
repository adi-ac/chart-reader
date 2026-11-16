// PROTOTYPE /proto/type — throwaway. One object per type direction.
// Rounds 3 and 4 rules, for every direction:
// - Mono is used only for uppercase overlines (sentence case in the source).
// - Numbers use the body face: proportional in prose, tabular in tables with
//   narrow "." and ",".
// Body roles share Gothic's scale (1.25, 16px base). Each heading face gets its
// own headline and section size, weight and width, because condensed, expanded
// and low-x-height faces need different sizes to carry the same weight.
// Sizes are px (a [min, max] pair is fluid between 360px and 1280px viewports).

export type Family = "heading" | "body" | "mono";
export type Role = {
  family: Family;
  size: number | [number, number];
  lh: number;
  tr?: number;
  wt: number;
  wdth?: number;
  upper?: boolean;
  muted?: boolean;
};
export const roleNames = [
  "overline",
  "headline",
  "lede",
  "section",
  "body",
  "label",
  "caption",
] as const;
export type RoleName = (typeof roleNames)[number];

type Face = { css: string; label: string };

export type Direction = {
  id: string;
  name: string;
  character: string;
  heading: Face & {
    wt: number;
    wdth?: number;
    headline: [number, number];
    headlineLh: number;
    headlineTr: number;
    section: number;
    sectionTr?: number;
  };
  // wt: text weight, for faces whose 400 reads darker than the others.
  body: Face & { wt?: number };
  // em: size multiplier that matches the mono's cap height to the body face's.
  mono: Face & { em: number; wt: number; wdth?: number };
};

export const directions: Direction[] = [
  {
    id: "gothic",
    name: "Gothic",
    character: "Baseline. A sturdy display grotesk over a newspaper grotesk",
    heading: { css: "var(--p-special-gothic), sans-serif", label: "Special Gothic", wt: 475, headline: [31, 39], headlineLh: 1.1, headlineTr: -0.01, section: 25 },
    body: { css: "var(--p-schibsted), sans-serif", label: "Schibsted Grotesk" },
    mono: { css: "var(--p-chivo-mono), monospace", label: "Chivo Mono", em: 1.03, wt: 450 },
  },
  {
    id: "compressed",
    name: "Compressed",
    character: "A compressed, heavy poster grotesk over a clean, even text sans",
    heading: { css: "var(--p-anybody), sans-serif", label: "Anybody, 70% width", wt: 700, wdth: 70, headline: [36, 50], headlineLh: 1.0, headlineTr: 0, section: 30 },
    body: { css: "var(--p-zalando-sans), sans-serif", label: "Zalando Sans" },
    mono: { css: "var(--p-martian-mono), monospace", label: "Martian Mono, 87.5% width", em: 0.9, wt: 450, wdth: 87.5 },
  },
  {
    id: "wide",
    name: "Wide",
    character: "A wide, confident retail grotesk over a friendly, open text sans",
    heading: { css: "var(--p-zalando-semiexpanded), sans-serif", label: "Zalando Sans SemiExpanded", wt: 700, headline: [27, 34], headlineLh: 1.12, headlineTr: -0.015, section: 22, sectionTr: -0.01 },
    body: { css: "var(--p-onest), sans-serif", label: "Onest" },
    mono: { css: "var(--p-azeret-mono), monospace", label: "Azeret Mono", em: 1.01, wt: 450 },
  },
  {
    id: "calligraphic",
    name: "Calligraphic",
    character: "A humanist sans with calligraphic stress over a sturdy, compact text sans",
    heading: { css: "var(--p-ysabeau-office), sans-serif", label: "Ysabeau Office", wt: 600, headline: [34, 44], headlineLh: 1.08, headlineTr: -0.005, section: 28 },
    body: { css: "var(--p-stack-sans-text), sans-serif", label: "Stack Sans Text", wt: 360 },
    mono: { css: "var(--p-spline-mono), monospace", label: "Spline Sans Mono", em: 0.96, wt: 500 },
  },
  {
    id: "classroom",
    name: "Classroom",
    character: "A chunky, friendly schoolbook display over a warm, plain text sans",
    heading: { css: "var(--p-teachers), sans-serif", label: "Teachers", wt: 700, headline: [32, 42], headlineLh: 1.1, headlineTr: -0.005, section: 27 },
    body: { css: "var(--p-scoutie-sans), sans-serif", label: "Scoutie Sans" },
    mono: { css: "var(--p-sometype-mono), monospace", label: "Sometype Mono", em: 1.08, wt: 500 },
  },
  {
    id: "compact",
    name: "Compact",
    character: "A tight, compact tech grotesk over a wide, airy text sans",
    heading: { css: "var(--p-stack-sans-headline), sans-serif", label: "Stack Sans Headline", wt: 600, headline: [29, 36], headlineLh: 1.08, headlineTr: -0.02, section: 23, sectionTr: -0.015 },
    body: { css: "var(--p-zalando-semiexpanded), sans-serif", label: "Zalando Sans SemiExpanded" },
    mono: { css: "var(--p-reddit-mono), monospace", label: "Reddit Mono", em: 1.0, wt: 500 },
  },
  {
    id: "narrow",
    name: "Narrow",
    character: "Special Gothic condensed to 75% width, over a friendly, open text sans",
    heading: { css: "var(--p-special-gothic), sans-serif", label: "Special Gothic, 75% width", wt: 600, wdth: 75, headline: [36, 48], headlineLh: 1.0, headlineTr: 0, section: 30 },
    body: { css: "var(--p-onest), sans-serif", label: "Onest" },
    mono: { css: "var(--p-overpass-mono), monospace", label: "Overpass Mono", em: 1.01, wt: 500 },
  },
  {
    id: "light",
    name: "Light",
    character: "A large, light grotesk over a dark, sturdy text sans: contrast by weight",
    heading: { css: "var(--p-hanken-grotesk), sans-serif", label: "Hanken Grotesk", wt: 300, headline: [36, 48], headlineLh: 1.05, headlineTr: -0.025, section: 29, sectionTr: -0.015 },
    body: { css: "var(--p-stack-sans-text), sans-serif", label: "Stack Sans Text", wt: 400 },
    mono: { css: "var(--p-red-hat-mono), monospace", label: "Red Hat Mono", em: 1.0, wt: 450 },
  },
  {
    id: "geometric",
    name: "Geometric",
    character: "A bold geometric grotesk with crisp, tight shapes over a warm, plain text sans",
    heading: { css: "var(--p-rethink-sans), sans-serif", label: "Rethink Sans", wt: 700, headline: [30, 38], headlineLh: 1.08, headlineTr: -0.025, section: 24, sectionTr: -0.015 },
    body: { css: "var(--p-scoutie-sans), sans-serif", label: "Scoutie Sans" },
    mono: { css: "var(--p-kode-mono), monospace", label: "Kode Mono", em: 1.0, wt: 450 },
  },
];

export const scaleLabel = "Body roles: 1.25 (major third), 16px base. Headings sized per face.";

export function rolesFor(d: Direction): Record<RoleName, Role> {
  const h = d.heading;
  const bw = d.body.wt ?? 400;
  return {
    overline: { family: "mono", size: 12, lh: 1.4, tr: 0.04, wt: d.mono.wt, wdth: d.mono.wdth, upper: true, muted: true },
    headline: { family: "heading", size: h.headline, lh: h.headlineLh, tr: h.headlineTr, wt: h.wt, wdth: h.wdth },
    lede: { family: "body", size: 20, lh: 1.5, wt: bw, muted: true },
    section: { family: "heading", size: h.section, lh: 1.15, tr: h.sectionTr, wt: h.wt, wdth: h.wdth },
    body: { family: "body", size: 16, lh: 1.55, wt: bw },
    label: { family: "body", size: 13, lh: 1.4, wt: bw + 100, muted: true },
    caption: { family: "body", size: 13, lh: 1.45, wt: bw, muted: true },
  };
}

const rem = (px: number) => `${+(px / 16).toFixed(4)}rem`;

function fluid(size: Role["size"], scale = 1) {
  if (typeof size === "number") return rem(size * scale);
  const [min, max] = size.map((s) => s * scale);
  const slope = (max - min) / (1280 - 360);
  const intercept = min - slope * 360;
  return `clamp(${rem(min)}, ${rem(intercept)} + ${+(slope * 100).toFixed(4)}vw, ${rem(max)})`;
}

export function cssVars(d: Direction): Record<string, string> {
  const faces: Record<Family, string> = { heading: d.heading.css, body: d.body.css, mono: d.mono.css };
  const vars: Record<string, string> = { "--body-face": d.body.css, "--body-face-wt": String(d.body.wt ?? 400) };
  const roles = rolesFor(d);
  for (const name of roleNames) {
    const r = roles[name];
    vars[`--${name}-family`] = faces[r.family];
    vars[`--${name}-size`] = fluid(r.size, r.family === "mono" ? d.mono.em : 1);
    vars[`--${name}-lh`] = String(r.lh);
    vars[`--${name}-tr`] = `${r.tr ?? 0}em`;
    vars[`--${name}-wt`] = String(r.wt);
    vars[`--${name}-wdth`] = `${r.wdth ?? 100}%`;
    vars[`--${name}-tt`] = r.upper ? "uppercase" : "none";
  }
  return vars;
}

export function describe(r: Role, d: Direction) {
  const scale = r.family === "mono" ? d.mono.em : 1;
  const size =
    typeof r.size === "number" ? `${+(r.size * scale).toFixed(2)}` : `${r.size[0]}–${r.size[1]}`;
  const face = { heading: d.heading.label, body: d.body.label, mono: d.mono.label }[r.family];
  const parts = [face, `${size}px / ${r.lh}`, `weight ${r.wt}`];
  if (r.tr) parts.push(`tracking ${r.tr > 0 ? "+" : "−"}${Math.abs(r.tr)}em`);
  if (r.upper) parts.push("uppercase");
  return parts.join(" · ");
}
