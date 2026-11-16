// PROTOTYPE /proto/type — throwaway. One object per type direction.
// Round 3 rules, for every direction:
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
  body: Face;
  // em: size multiplier that matches the mono's cap height to the body face's.
  mono: Face & { em: number; wt: number };
};

export const directions: Direction[] = [
  {
    id: "gothic",
    name: "Gothic",
    character: "Baseline. A sturdy display grotesk over a newspaper grotesk",
    heading: {
      css: "var(--p-special-gothic), sans-serif",
      label: "Special Gothic",
      wt: 475,
      headline: [31, 39],
      headlineLh: 1.1,
      headlineTr: -0.01,
      section: 25,
    },
    body: { css: "var(--p-schibsted), sans-serif", label: "Schibsted Grotesk" },
    mono: { css: "var(--p-chivo-mono), monospace", label: "Chivo Mono", em: 1.04, wt: 450 },
  },
  {
    id: "civic",
    name: "Civic",
    character: "Condensed civic signage over a wide, plain public-information text face",
    heading: {
      css: "var(--p-big-shoulders), sans-serif",
      label: "Big Shoulders Display",
      wt: 700,
      headline: [38, 52],
      headlineLh: 1.0,
      headlineTr: 0,
      section: 30,
      sectionTr: 0.005,
    },
    body: { css: "var(--p-public-sans), sans-serif", label: "Public Sans" },
    mono: { css: "var(--p-overpass-mono), monospace", label: "Overpass Mono", em: 1.04, wt: 500 },
  },
  {
    id: "expanded",
    name: "Expanded",
    character: "A wide, crisp grotesk over a narrow humanist text face",
    heading: {
      css: "var(--p-mona-sans), sans-serif",
      label: "Mona Sans, 125% width",
      wt: 600,
      wdth: 125,
      headline: [26, 33],
      headlineLh: 1.12,
      headlineTr: -0.015,
      section: 21,
      sectionTr: -0.01,
    },
    body: { css: "var(--p-source-sans), sans-serif", label: "Source Sans 3" },
    mono: { css: "var(--p-azeret-mono), monospace", label: "Azeret Mono", em: 0.95, wt: 450 },
  },
  {
    id: "soft",
    name: "Soft",
    character: "A display grotesk with soft, funnel-shaped curves over a rational text grotesk",
    heading: {
      css: "var(--p-funnel-display), sans-serif",
      label: "Funnel Display",
      wt: 600,
      headline: [31, 40],
      headlineLh: 1.08,
      headlineTr: -0.02,
      section: 25,
      sectionTr: -0.01,
    },
    body: { css: "var(--p-instrument-sans), sans-serif", label: "Instrument Sans" },
    mono: { css: "var(--p-spline-mono), monospace", label: "Spline Sans Mono", em: 0.99, wt: 500 },
  },
  {
    id: "tall",
    name: "Tall",
    character: "A tall, low-x-height editorial grotesque over a text face built not to be misread",
    heading: {
      css: "var(--p-darker-grotesque), sans-serif",
      label: "Darker Grotesque",
      wt: 700,
      headline: [38, 50],
      headlineLh: 0.98,
      headlineTr: -0.005,
      section: 31,
    },
    body: { css: "var(--p-atkinson), sans-serif", label: "Atkinson Hyperlegible Next" },
    mono: { css: "var(--p-sometype-mono), monospace", label: "Sometype Mono", em: 1.03, wt: 500 },
  },
];

export const scaleLabel = "Body roles: 1.25 (major third), 16px base. Headings sized per face.";

export function rolesFor(d: Direction): Record<RoleName, Role> {
  const h = d.heading;
  return {
    overline: { family: "mono", size: 12, lh: 1.4, tr: 0.04, wt: d.mono.wt, upper: true, muted: true },
    headline: { family: "heading", size: h.headline, lh: h.headlineLh, tr: h.headlineTr, wt: h.wt, wdth: h.wdth },
    lede: { family: "body", size: 20, lh: 1.5, wt: 400, muted: true },
    section: { family: "heading", size: h.section, lh: 1.15, tr: h.sectionTr, wt: h.wt, wdth: h.wdth },
    body: { family: "body", size: 16, lh: 1.55, wt: 400 },
    label: { family: "body", size: 13, lh: 1.4, wt: 500, muted: true },
    caption: { family: "body", size: 13, lh: 1.45, wt: 400, muted: true },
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
  const vars: Record<string, string> = { "--body-face": d.body.css };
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
