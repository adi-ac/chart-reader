// PROTOTYPE /proto/type — throwaway. One object per type direction.
// Sizes are px (a [min, max] pair is fluid between 360px and 1280px viewports).
// lh is unitless, tr is em, wdth is font-stretch %.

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

export type Direction = {
  id: string;
  name: string;
  axis: string;
  ratio: string;
  faces: Record<Family, { css: string; label: string }>;
  roles: Record<RoleName, Role>;
  // Numbers inside prose: em size relative to the surrounding text, so mono
  // figures don't sit visibly larger than the words around them.
  // prose: figure style in running text (default tabular).
  // tightSeparators: in columns, "." and "," drop out of tabular spacing.
  num: { em: number; wdth?: number; prose?: "tabular" | "proportional"; tightSeparators?: boolean };
  figures: string;
};

export const directions: Direction[] = [
  {
    id: "placeholder",
    name: "Placeholder",
    axis: "Today's faces on Tailwind's default scale, unchanged",
    ratio: "Tailwind defaults (no designed ratio)",
    faces: {
      heading: { css: '"Bricolage Grotesque Variable", sans-serif', label: "Bricolage Grotesque" },
      body: { css: '"Inter Variable", sans-serif', label: "Inter" },
      mono: { css: '"JetBrains Mono Variable", monospace', label: "JetBrains Mono" },
    },
    roles: {
      overline: { family: "mono", size: 12, lh: 1.333, tr: 0.05, wt: 500, upper: true, muted: true },
      headline: { family: "heading", size: 36, lh: 1.111, wt: 600 },
      lede: { family: "body", size: 18, lh: 1.556, wt: 400, muted: true },
      section: { family: "heading", size: 20, lh: 1.4, wt: 600 },
      body: { family: "body", size: 16, lh: 1.5, wt: 400 },
      label: { family: "body", size: 14, lh: 1.429, wt: 500, muted: true },
      caption: { family: "body", size: 12, lh: 1.333, wt: 400, muted: true },
    },
    num: { em: 1 },
    figures: "Mono, tabular everywhere",
  },
  {
    id: "instrument",
    name: "Instrument",
    axis: "One superfamily, compact scale: a quiet, precise tool",
    ratio: "1.2 (minor third), 16px base",
    faces: {
      heading: { css: "var(--p-geist), sans-serif", label: "Geist" },
      body: { css: "var(--p-geist), sans-serif", label: "Geist" },
      mono: { css: "var(--p-geist-mono), monospace", label: "Geist Mono" },
    },
    roles: {
      overline: { family: "mono", size: 12, lh: 1.4, tr: 0.04, wt: 500, upper: true, muted: true },
      headline: { family: "heading", size: [28, 34], lh: 1.15, tr: -0.02, wt: 600 },
      lede: { family: "body", size: 19, lh: 1.5, tr: -0.005, wt: 400, muted: true },
      section: { family: "heading", size: 16, lh: 1.4, wt: 600 },
      body: { family: "body", size: 16, lh: 1.55, wt: 400 },
      label: { family: "body", size: 13, lh: 1.4, wt: 500, muted: true },
      caption: { family: "body", size: 13, lh: 1.45, wt: 400, muted: true },
    },
    num: { em: 0.94 },
    figures: "Mono, tabular everywhere",
  },
  {
    id: "hyperlegible",
    name: "Hyperlegible",
    axis: "Legibility first: glyphs built not to be misread, larger base",
    ratio: "1.25 (major third), 18px base",
    faces: {
      heading: { css: "var(--p-atkinson), sans-serif", label: "Atkinson Hyperlegible Next" },
      body: { css: "var(--p-atkinson), sans-serif", label: "Atkinson Hyperlegible Next" },
      mono: { css: "var(--p-atkinson-mono), monospace", label: "Atkinson Hyperlegible Mono" },
    },
    roles: {
      overline: { family: "mono", size: 13, lh: 1.4, tr: 0.06, wt: 600, upper: true, muted: true },
      headline: { family: "heading", size: [28, 36], lh: 1.18, tr: -0.01, wt: 700 },
      lede: { family: "body", size: 22, lh: 1.5, wt: 400, muted: true },
      section: { family: "heading", size: 22, lh: 1.3, wt: 700 },
      body: { family: "body", size: 18, lh: 1.6, wt: 400 },
      label: { family: "body", size: 15, lh: 1.4, wt: 600, muted: true },
      caption: { family: "body", size: 14, lh: 1.5, wt: 400, muted: true },
    },
    num: { em: 0.92 },
    figures: "Mono, tabular everywhere",
  },
  {
    id: "datadesk",
    name: "Data desk",
    axis: "Condensed heavy headlines, steep scale: a newsroom chart desk",
    ratio: "1.5 (perfect fifth), 16px base",
    faces: {
      heading: { css: "var(--p-archivo), sans-serif", label: "Archivo (condensed)" },
      body: { css: "var(--p-archivo), sans-serif", label: "Archivo" },
      mono: { css: "var(--p-martian-mono), monospace", label: "Martian Mono (condensed)" },
    },
    roles: {
      overline: { family: "mono", size: 12, lh: 1.3, tr: 0.02, wt: 500, wdth: 87.5, upper: true, muted: true },
      headline: { family: "heading", size: [36, 56], lh: 1.0, tr: -0.01, wt: 800, wdth: 68 },
      lede: { family: "body", size: 20, lh: 1.45, wt: 400, muted: true },
      section: { family: "heading", size: 24, lh: 1.1, wt: 750, wdth: 75 },
      body: { family: "body", size: 16, lh: 1.5, wt: 400 },
      label: { family: "body", size: 13, lh: 1.3, tr: 0.03, wt: 650, wdth: 85, upper: true, muted: true },
      caption: { family: "body", size: 13, lh: 1.4, wt: 400, wdth: 90, muted: true },
    },
    num: { em: 0.85, wdth: 87.5 },
    figures: "Mono, tabular everywhere",
  },
  {
    id: "editorial",
    name: "Editorial",
    axis: "Large light display, airy leading, a lede that reads like a deck",
    ratio: "1.333 (perfect fourth), 17px base",
    faces: {
      heading: { css: "var(--p-space-grotesk), sans-serif", label: "Space Grotesk" },
      body: { css: "var(--p-hanken), sans-serif", label: "Hanken Grotesk" },
      mono: { css: "var(--p-space-mono), monospace", label: "Space Mono" },
    },
    roles: {
      overline: { family: "mono", size: 12, lh: 1.4, tr: 0.08, wt: 400, upper: true, muted: true },
      headline: { family: "heading", size: [36, 64], lh: 1.04, tr: -0.035, wt: 400 },
      lede: { family: "body", size: [19, 23], lh: 1.45, wt: 400 },
      section: { family: "heading", size: 23, lh: 1.25, tr: -0.015, wt: 500 },
      body: { family: "body", size: 17, lh: 1.6, wt: 400 },
      label: { family: "body", size: 14, lh: 1.4, wt: 500, muted: true },
      caption: { family: "body", size: 13, lh: 1.5, wt: 400, muted: true },
    },
    num: { em: 0.86 },
    figures: "Mono, tabular everywhere",
  },
  {
    id: "gothic",
    name: "Gothic",
    axis: "No mono: one text face carries every number, proportional in prose, tabular in columns",
    ratio: "1.25 (major third), 16px base",
    faces: {
      heading: { css: "var(--p-special-gothic), sans-serif", label: "Special Gothic" },
      body: { css: "var(--p-schibsted), sans-serif", label: "Schibsted Grotesk" },
      mono: { css: "var(--p-schibsted), sans-serif", label: "Schibsted Grotesk (no mono)" },
    },
    roles: {
      overline: { family: "body", size: 12, lh: 1.4, tr: 0.08, wt: 600, upper: true, muted: true },
      headline: { family: "heading", size: [31, 39], lh: 1.1, tr: -0.01, wt: 475 },
      lede: { family: "body", size: 20, lh: 1.5, wt: 400, muted: true },
      section: { family: "heading", size: 25, lh: 1.2, wt: 475 },
      body: { family: "body", size: 16, lh: 1.55, wt: 400 },
      label: { family: "body", size: 13, lh: 1.4, wt: 500, muted: true },
      caption: { family: "body", size: 13, lh: 1.45, wt: 400, muted: true },
    },
    num: { em: 1, prose: "proportional", tightSeparators: true },
    figures: "Proportional in prose; tabular in columns, with narrow \".\" and \",\"",
  },
];

const rem = (px: number) => `${+(px / 16).toFixed(4)}rem`;

function fluid(size: Role["size"]) {
  if (typeof size === "number") return rem(size);
  const [min, max] = size;
  const slope = (max - min) / (1280 - 360);
  const intercept = min - slope * 360;
  return `clamp(${rem(min)}, ${rem(intercept)} + ${+(slope * 100).toFixed(4)}vw, ${rem(max)})`;
}

export function cssVars(d: Direction): Record<string, string> {
  const vars: Record<string, string> = {
    "--num-em": `${d.num.em}em`,
    "--num-scale": String(d.num.em),
    "--num-wdth": `${d.num.wdth ?? 100}%`,
    "--mono": d.faces.mono.css,
    "--num-prose-variant": d.num.prose === "proportional" ? "proportional-nums" : "tabular-nums",
    "--sep-variant": d.num.tightSeparators ? "proportional-nums" : "tabular-nums",
  };
  for (const name of roleNames) {
    const r = d.roles[name];
    vars[`--${name}-family`] = d.faces[r.family].css;
    vars[`--${name}-size`] = fluid(r.size);
    vars[`--${name}-lh`] = String(r.lh);
    vars[`--${name}-tr`] = `${r.tr ?? 0}em`;
    vars[`--${name}-wt`] = String(r.wt);
    vars[`--${name}-wdth`] = `${r.wdth ?? 100}%`;
    vars[`--${name}-tt`] = r.upper ? "uppercase" : "none";
  }
  return vars;
}

export function describe(r: Role) {
  const size = typeof r.size === "number" ? `${r.size}` : `${r.size[0]}–${r.size[1]}`;
  const parts = [`${size}px / ${r.lh}`, `weight ${r.wt}`];
  if (r.tr) parts.push(`tracking ${r.tr > 0 ? "+" : "−"}${Math.abs(r.tr)}em`);
  if (r.wdth) parts.push(`width ${r.wdth}%`);
  if (r.upper) parts.push("uppercase");
  return parts.join(" · ");
}
