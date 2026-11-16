// PROTOTYPE /proto/type — throwaway. One object per type direction.
// Round 2: Gothic (Special Gothic 475 + Schibsted Grotesk, no mono) is the base.
// The other three add a mono face back in for overlines and value numbers only:
// numbers in the claims, the table and the mark numbers. Headline, lede and
// limits keep Schibsted's proportional figures in every direction.
// Sizes are px (a [min, max] pair is fluid between 360px and 1280px viewports).
// lh is unitless, tr is em.

export type Family = "heading" | "body" | "mono";
export type Role = {
  family: Family;
  size: number | [number, number];
  lh: number;
  tr?: number;
  wt: number;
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

export type Mono = {
  css: string;
  label: string;
  // Size multiplier that matches the mono's x-height to Schibsted's (measured).
  em: number;
  // Weight that matches Schibsted 400's stem at that size (measured), and the
  // weights for the overline and the mark numbers.
  wt: number;
  overlineWt: number;
  markWt: number;
  // Custom axes, for faces that need them.
  fvs?: string;
};

export type Direction = {
  id: string;
  name: string;
  axis: string;
  // null: no mono; Schibsted carries overlines and every number.
  mono: Mono | null;
  figures: string;
};

const SCHIBSTED = "var(--p-schibsted), sans-serif";
const SPECIAL_GOTHIC = "var(--p-special-gothic), sans-serif";

// Gothic's scale, shared by all four. 1.25 (major third), 16px base.
const gothicRoles: Record<RoleName, Role> = {
  overline: { family: "body", size: 12, lh: 1.4, tr: 0.08, wt: 600, upper: true, muted: true },
  headline: { family: "heading", size: [31, 39], lh: 1.1, tr: -0.01, wt: 475 },
  lede: { family: "body", size: 20, lh: 1.5, wt: 400, muted: true },
  section: { family: "heading", size: 25, lh: 1.2, wt: 475 },
  body: { family: "body", size: 16, lh: 1.55, wt: 400 },
  label: { family: "body", size: 13, lh: 1.4, wt: 500, muted: true },
  caption: { family: "body", size: 13, lh: 1.45, wt: 400, muted: true },
};
export const scaleLabel = "1.25 (major third), 16px base";

export const directions: Direction[] = [
  {
    id: "gothic",
    name: "Gothic",
    axis: "Baseline, no mono: Schibsted carries every number, proportional in prose, tabular in columns",
    mono: null,
    figures: "Proportional in prose; tabular in columns, with narrow “.” and “,”",
  },
  {
    id: "chivo",
    name: "+ Chivo Mono",
    axis: "Kin: a newspaper-grotesk mono from the same family tree as Schibsted, plain zero",
    mono: {
      css: "var(--p-chivo-mono), monospace",
      label: "Chivo Mono",
      em: 1.03,
      wt: 310,
      overlineWt: 450,
      markWt: 560,
    },
    figures: "Mono for value numbers and marks; full-width “.” in columns",
  },
  {
    id: "reddit",
    name: "+ Reddit Mono",
    axis: "Code: the narrowest mono here, dotted zero, engineered and compact",
    mono: {
      css: "var(--p-reddit-mono), monospace",
      label: "Reddit Mono",
      em: 1.02,
      wt: 400,
      overlineWt: 520,
      markWt: 620,
    },
    figures: "Mono for value numbers and marks; full-width “.” in columns",
  },
  {
    id: "sometype",
    name: "+ Sometype Mono",
    axis: "Typewriter: the widest and sturdiest mono here, slashed zero, numbers with presence",
    mono: {
      css: "var(--p-sometype-mono), monospace",
      label: "Sometype Mono",
      em: 1.117,
      wt: 400,
      overlineWt: 500,
      markWt: 600,
    },
    figures: "Mono for value numbers and marks; full-width “.” in columns",
  },
];

export function rolesFor(d: Direction): Record<RoleName, Role> {
  if (!d.mono) return gothicRoles;
  return {
    ...gothicRoles,
    overline: { ...gothicRoles.overline, family: "mono", tr: 0.04, wt: d.mono.overlineWt },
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
  const m = d.mono;
  const faces: Record<Family, string> = {
    heading: SPECIAL_GOTHIC,
    body: SCHIBSTED,
    mono: m ? m.css : SCHIBSTED,
  };
  const vars: Record<string, string> = {
    "--vnum-family": faces.mono,
    "--vnum-scale": String(m ? m.em : 1),
    "--vnum-em": `${m ? m.em : 1}em`,
    "--vnum-wt": String(m ? m.wt : 400),
    "--vnum-variant": m ? "tabular-nums" : "proportional-nums",
    "--mark-wt": String(m ? m.markWt : 600),
    "--mono-fvs": m?.fvs ?? "normal",
    "--sep-variant": m ? "tabular-nums" : "proportional-nums",
  };
  const roles = rolesFor(d);
  for (const name of roleNames) {
    const r = roles[name];
    const isMono = r.family === "mono" && m;
    vars[`--${name}-family`] = faces[r.family];
    vars[`--${name}-size`] = fluid(r.size, isMono ? m.em : 1);
    vars[`--${name}-lh`] = String(r.lh);
    vars[`--${name}-tr`] = `${r.tr ?? 0}em`;
    vars[`--${name}-wt`] = String(r.wt);
    vars[`--${name}-tt`] = r.upper ? "uppercase" : "none";
    vars[`--${name}-fvs`] = isMono && m.fvs ? m.fvs : "normal";
  }
  return vars;
}

export function describe(r: Role, d: Direction) {
  const m = r.family === "mono" ? d.mono : null;
  const size =
    typeof r.size === "number"
      ? `${+(r.size * (m?.em ?? 1)).toFixed(2)}`
      : `${r.size[0]}–${r.size[1]}`;
  const face = r.family === "heading" ? "Special Gothic" : m ? m.label : "Schibsted Grotesk";
  const parts = [face, `${size}px / ${r.lh}`, `weight ${r.wt}`];
  if (r.tr) parts.push(`tracking ${r.tr > 0 ? "+" : "−"}${Math.abs(r.tr)}em`);
  if (r.upper) parts.push("uppercase");
  return parts.join(" · ");
}
