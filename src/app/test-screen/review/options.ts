// PROTOTYPE (2026-11-17): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged.
//
// a) The chart marks' resting edge (--color-mark-edge), today the floating pill's 6% ring.
// b) The headline's and subheading's sizes on the reading header. Line heights (1.26, 1.70)
//    and max widths are unchanged.
//
// Colors come from the palette's own oklch math, so the contrast numbers match the color
// test's.
import { over, tone, wcagRatio, type RGB, type Tone } from "@/lib/color/oklch";
import { value } from "@/lib/color/palette";

export const EDGE_PARAM = "edge";
export const HEAD_PARAM = "head";
export const SUB_PARAM = "sub";

// ---- a) The resting edge ----

export const EDGES = ["current", "ink-24", "ink-40", "ink-60", "solid"] as const;
export type Edge = (typeof EDGES)[number];

const ink = value("ink", "light");
const solid = value("mark-edge-active", "light"); // #181818
const currentEdge = value("mark-edge", "light");

// Chart marks keep one value in both modes (the chart doesn't change), so these do too.
const edgeTone: Record<Edge, Tone> = {
  current: currentEdge,
  "ink-24": tone(ink.L, 0, 0, 0.24),
  "ink-40": tone(ink.L, 0, 0, 0.4),
  "ink-60": tone(ink.L, 0, 0, 0.6),
  solid,
};

export const EDGE_LABELS: Record<Edge, string> = {
  current: "Now",
  "ink-24": "24%",
  "ink-40": "40%",
  "ink-60": "60%",
  solid: "Solid",
};

const EDGE_NAMES: Record<Edge, string> = {
  current: "Current: the pill’s ring, black at 6%",
  "ink-24": "Ink at 24%",
  "ink-40": "Ink at 40%",
  "ink-60": "Ink at 60%",
  // design-lint-allow: a label naming the preset, as Adi named it; the value is mark-edge-active
  solid: "Solid #181818",
};

// The sample chart's own colors (sample-chart.svg): its white plot and its blue bars.
const CHART_WHITE: RGB = [1, 1, 1];
const hexRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB;
// design-lint-allow: the sample chart's two bar fills, read from sample-chart.svg to measure against
const [BAR, BAR_PART] = ["#3d6fb4", "#7f9fcf"].map(hexRgb);
const ACTIVE_EDGE = solid.rgb;

const round = (n: number) => Math.round(n * 100) / 100;

export type EdgeRow = {
  id: Edge;
  name: string;
  value: string;
  onWhite: number;
  onBar: number;
  onPartBar: number;
  // How far the resting edge sits from the active edge, on white: 1.00 means the same line.
  toActive: number;
};

export const EDGE_ROWS: EdgeRow[] = EDGES.map((id) => {
  const t = edgeTone[id];
  const fg = (bg: RGB) => over(t.rgb, t.alpha, bg);
  return {
    id,
    name: EDGE_NAMES[id],
    value: t.srgb,
    onWhite: round(wcagRatio(fg(CHART_WHITE), CHART_WHITE)),
    onBar: round(wcagRatio(fg(BAR), BAR)),
    onPartBar: round(wcagRatio(fg(BAR_PART), BAR_PART)),
    toActive: round(wcagRatio(fg(CHART_WHITE), ACTIVE_EDGE)),
  };
});

// The white mark itself against a bar, for comparison: on a bar the fill draws the shape.
export const MARK_ON_BAR = round(wcagRatio(CHART_WHITE, BAR));

// ---- b) Headline and subheading sizes ----

// Desktop / phone sizes in px. The display role is fluid between 360px and 1280px windows,
// as text-display is today (30px at 360, 44px at 1280).
export const HEADS = [
  [44, 30],
  [40, 28],
  [36, 26],
  [32, 24],
] as const;
export const SUBS = [18, 17, 16] as const;
export type Head = (typeof HEADS)[number];

export const headId = ([d, p]: Head) => `${d}-${p}`;
export const HEAD_DEFAULT = headId(HEADS[0]);
export const SUB_DEFAULT = String(SUBS[0]);

const rem = (px: number) => `${round(px / 16 * 1e4) / 1e4}rem`;

// The same fluid formula as --text-display: min at a 360px window, max at 1280px.
export function fluid([max, min]: Head) {
  const slope = (max - min) / (1280 - 360);
  const intercept = min - 360 * slope;
  return `clamp(${rem(min)}, ${rem(intercept)} + ${round(slope * 100 * 1e4) / 1e4}vw, ${rem(max)})`;
}

export const subSize = (px: number) => rem(px);

// ---- The CSS and the before-paint script ----

function edgeRules(gamut: "srgb" | "p3") {
  return EDGES.filter((e) => e !== "current")
    .map((e) => `:root[data-review-edge="${e}"] { --color-mark-edge: ${gamut === "p3" ? edgeTone[e].p3 : edgeTone[e].srgb}; }`)
    .join("\n");
}

// Only the reading header's h1 and subheading; the specimens in the review section set their
// own sizes inline.
const headRules = HEADS.slice(1)
  .map((h) => `:root[data-review-head="${headId(h)}"] header > h1.text-display { font-size: ${fluid(h)}; }`)
  .join("\n");
const subRules = SUBS.slice(1)
  .map((s) => `:root[data-review-sub="${s}"] header > p.text-lede { font-size: ${subSize(s)}; }`)
  .join("\n");

// Unlayered, after the generated tokens, so they win; the P3 block keeps wide-gamut screens
// on the same values.
export const overrideCss = `${edgeRules("srgb")}\n@media (color-gamut: p3) {\n${edgeRules("p3")}\n}\n${headRules}\n${subRules}`;

export const HEAD_IDS = HEADS.map(headId);
export const SUB_IDS = SUBS.map(String);

// Runs inline before paint: puts ?edge=, ?head= and ?sub= on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
function set(k,a,ok){var v=q.get(k);if(ok.indexOf(v)>0)d.setAttribute(a,v)}
set(${JSON.stringify(EDGE_PARAM)},"data-review-edge",${JSON.stringify(EDGES)});
set(${JSON.stringify(HEAD_PARAM)},"data-review-head",${JSON.stringify(HEAD_IDS)});
set(${JSON.stringify(SUB_PARAM)},"data-review-sub",${JSON.stringify(SUB_IDS)});
})()`;
