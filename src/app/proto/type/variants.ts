// PROTOTYPE /proto/type — throwaway.
// Round 5: Gothic (?v=1) is the baseline. ?v=2 is Stack Sans Headline 600 with
// a body face and an overline mono chosen live (?body=…&mono=…).
// Rules: mono only for uppercase overlines (sentence case in the source);
// numbers use the body face, proportional in prose where the face has
// proportional figures, tabular with narrow "." and "," in tables.
// Body roles follow Gothic's scale (1.25, 16px base). Each body face is sized so
// its x-height matches Schibsted's at 16px, and its line heights are held at the
// same pixel values, so reading size and rhythm stay constant across bodies.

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
  // scale: size multiplier that matches the body's x-height to Schibsted's.
  // wt: text weight, for faces whose 400 reads darker than the others.
  body: Face & { scale: number; wt?: number; tabularOnly?: boolean };
  // em: size multiplier that matches the mono's cap height to the body face's.
  mono: Face & { em: number; wt: number; wdth?: number };
};

// Measured at 1000px in Chromium: x-height and cap height as a fraction of the em.
const SCHIBSTED_XH = 0.531;

export type BodyOption = {
  id: string;
  label: string;
  css: string;
  xh: number;
  cap: number;
  wt?: number;
  tabularOnly?: boolean;
};

export const bodyOptions: BodyOption[] = [
  { id: "onest", label: "Onest", css: "var(--p-onest), sans-serif", xh: 0.531, cap: 0.719 },
  { id: "stack-sans-text", label: "Stack Sans Text", css: "var(--p-stack-sans-text), sans-serif", xh: 0.563, cap: 0.703, wt: 360 },
  { id: "scoutie-sans", label: "Scoutie Sans", css: "var(--p-scoutie-sans), sans-serif", xh: 0.516, cap: 0.703 },
  { id: "zalando-sans", label: "Zalando Sans", css: "var(--p-zalando-sans), sans-serif", xh: 0.516, cap: 0.719 },
  { id: "hanken-grotesk", label: "Hanken Grotesk", css: "var(--p-hanken-grotesk), sans-serif", xh: 0.5, cap: 0.703, tabularOnly: true },
  { id: "rethink-sans", label: "Rethink Sans", css: "var(--p-rethink-sans), sans-serif", xh: 0.5, cap: 0.703, tabularOnly: true },
  { id: "ysabeau-office", label: "Ysabeau Office", css: "var(--p-ysabeau-office), sans-serif", xh: 0.422, cap: 0.672, tabularOnly: true },
];

export type MonoOption = {
  id: string;
  label: string;
  character: string;
  css: string;
  cap: number;
  wt: number;
  wdth?: number;
};

export const monoOptions: MonoOption[] = [
  { id: "chivo-mono", label: "Chivo Mono", character: "plain newspaper grotesk", css: "var(--p-chivo-mono), monospace", cap: 0.688, wt: 450 },
  { id: "reddit-mono", label: "Reddit Mono", character: "narrow, engineered", css: "var(--p-reddit-mono), monospace", cap: 0.734, wt: 500 },
  { id: "azeret-mono", label: "Azeret Mono", character: "wide, geometric", css: "var(--p-azeret-mono), monospace", cap: 0.703, wt: 450 },
  { id: "sometype-mono", label: "Sometype Mono", character: "sturdy typewriter", css: "var(--p-sometype-mono), monospace", cap: 0.656, wt: 500 },
  { id: "spline-sans-mono", label: "Spline Sans Mono", character: "soft, rounded joins", css: "var(--p-spline-mono), monospace", cap: 0.734, wt: 500 },
  { id: "kode-mono", label: "Kode Mono", character: "squared, techy", css: "var(--p-kode-mono), monospace", cap: 0.703, wt: 450 },
];

export const defaultBody = "onest";
export const defaultMono = "reddit-mono";

const gothic: Direction = {
  id: "gothic",
  name: "Gothic",
  character: "Baseline. A sturdy display grotesk over a newspaper grotesk",
  heading: { css: "var(--p-special-gothic), sans-serif", label: "Special Gothic", wt: 475, headline: [31, 39], headlineLh: 1.1, headlineTr: -0.01, section: 25 },
  body: { css: "var(--p-schibsted), sans-serif", label: "Schibsted Grotesk", scale: 1 },
  mono: { css: "var(--p-chivo-mono), monospace", label: "Chivo Mono", em: 1.03, wt: 450 },
};

function stack(bodyId: string, monoId: string): Direction {
  const b = bodyOptions.find((o) => o.id === bodyId) ?? bodyOptions[0];
  const m = monoOptions.find((o) => o.id === monoId) ?? monoOptions[0];
  const scale = +(SCHIBSTED_XH / b.xh).toFixed(3);
  return {
    id: "stack",
    name: "Stack Sans Headline",
    character: "A tight, compact tech grotesk, with the body and overline mono chosen below",
    heading: { css: "var(--p-stack-sans-headline), sans-serif", label: "Stack Sans Headline", wt: 600, headline: [29, 36], headlineLh: 1.08, headlineTr: -0.02, section: 23, sectionTr: -0.015 },
    body: { css: b.css, label: b.label, scale, wt: b.wt, tabularOnly: b.tabularOnly },
    // Overline capitals match the body face's capitals at the overline size.
    mono: { css: m.css, label: m.label, em: +((scale * b.cap) / m.cap).toFixed(3), wt: m.wt, wdth: m.wdth },
  };
}

export const pickerItems = [
  { id: "gothic", name: "Gothic" },
  { id: "stack", name: "Stack Sans Headline" },
];

export function directionFor(index: number, bodyId: string, monoId: string): Direction {
  return index === 0 ? gothic : stack(bodyId, monoId);
}

export const scaleLabel = "Body roles: 1.25 (major third), 16px base, x-height matched to Schibsted.";

export function rolesFor(d: Direction): Record<RoleName, Role> {
  const h = d.heading;
  const bw = d.body.wt ?? 400;
  const s = d.body.scale;
  // Scale the size, divide the line height: same x-height, same pixel leading.
  const b = (size: number, lh: number) => ({ size: +(size * s).toFixed(2), lh: +(lh / s).toFixed(3) });
  return {
    overline: { family: "mono", size: 12, lh: 1.4, tr: 0.04, wt: d.mono.wt, wdth: d.mono.wdth, upper: true, muted: true },
    headline: { family: "heading", size: h.headline, lh: h.headlineLh, tr: h.headlineTr, wt: h.wt, wdth: h.wdth },
    lede: { family: "body", ...b(20, 1.5), wt: bw, muted: true },
    section: { family: "heading", size: h.section, lh: 1.15, tr: h.sectionTr, wt: h.wt, wdth: h.wdth },
    body: { family: "body", ...b(16, 1.55), wt: bw },
    label: { family: "body", ...b(13, 1.4), wt: bw + 100, muted: true },
    caption: { family: "body", ...b(13, 1.45), wt: bw, muted: true },
  };
}

const rem = (px: number) => `${+(px / 16).toFixed(4)}rem`;

function fluid(size: Role["size"], scale = 1) {
  if (typeof size === "number") return rem(size * scale);
  const [min, max] = size.map((x) => x * scale);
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
