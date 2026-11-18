// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens and components are unchanged.
//
// Six choices, each in the URL and on <html> as data-review-*:
//   ?hsize=   the headline's size, desktop/phone: the display role's clamp, 360px → 1280px
//   ?hweight= the headline's weight (Stack Sans Headline's axis runs 200–700)
//   ?bsize=   the body role's size
//   ?bweight= the body role's weight (Stack Sans Text's axis runs 200–700)
//   ?side=    where the header and chart go side by side
//   ?action=  the action buttons' height under 640px, where they stack full width
//   ?headline= the headline's words: the ferry's (76 characters) or two real headlines from
//             the eval runs, at the median length (187) and the 90th percentile (235) of the
//             152 there. Every one of them is longer than the ferry's; the shortest is 102.
// The current value of each is its fallback and leaves the URL clean.

export type Option = { id: string; label: string };

export const HEADLINE_SIZES = [
  { id: "36", label: "36/26", max: 36, min: 26 },
  { id: "38", label: "38/27", max: 38, min: 27 },
  { id: "40", label: "40/28", max: 40, min: 28 },
  { id: "42", label: "42/29", max: 42, min: 29 },
] as const;
export const HEADLINE_WEIGHTS = ["500", "550", "600", "650"].map((w) => ({ id: w, label: w }));
export const BODY_SIZES = ["16", "17"].map((s) => ({ id: s, label: s }));
export const BODY_WEIGHTS = ["340", "360", "380", "400", "420"].map((w) => ({ id: w, label: w }));
export const SIDE_BREAKPOINTS = ["1024", "1120", "1200", "1280"].map((b) => ({ id: b, label: b }));
export const ACTION_HEIGHTS = ["38", "44", "48", "52"].map((h) => ({ id: h, label: h }));

export const HEADLINE_TEXTS = [
  { id: "ferry", label: "Ferry, 76", text: null },
  {
    id: "median",
    label: "Median, 187",
    text: "By the chart’s printed labels, renewables (33.8%) are just ahead of coal (33.0%) in share of global electricity at the latest point shown. Coal had the largest share from 2000 until then.",
  },
  {
    id: "long",
    label: "Long, 235",
    text: "Daily passenger volume at U.S. airports is back above 2019 levels, at roughly 2.7 million a day in early 2026. The airline fare index sits near 116, about 16% above February 2020. These are two separate measures on two separate scales.",
  },
] as const;

export type Key = { param: string; attr: string; fallback: string; ids: readonly string[] };
const key = (param: string, fallback: string, options: readonly Option[]): Key => ({
  param,
  attr: `data-review-${param}`,
  fallback,
  ids: options.map((o) => o.id),
});

export const HSIZE = key("hsize", "40", HEADLINE_SIZES);
export const HWEIGHT = key("hweight", "600", HEADLINE_WEIGHTS);
export const BSIZE = key("bsize", "16", BODY_SIZES);
export const BWEIGHT = key("bweight", "360", BODY_WEIGHTS);
export const SIDE = key("side", "1280", SIDE_BREAKPOINTS);
export const ACTION = key("action", "38", ACTION_HEIGHTS);
export const HEADLINE_TEXT = key("headline", "ferry", HEADLINE_TEXTS);
export const KEYS = [HSIZE, HWEIGHT, BSIZE, BWEIGHT, SIDE, ACTION, HEADLINE_TEXT];

const rem = (px: number) => `${+(px / 16).toFixed(5)}rem`;
const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;

// The display role's clamp, rebuilt the way globals.css builds 28–40: the phone size at a
// 360px window, the desktop size at 1280px, linear between.
export function displayClamp(min: number, max: number) {
  const slope = (max - min) / (1280 - 360);
  return `clamp(${rem(min)}, ${rem(min - 360 * slope)} + ${+(slope * 100).toFixed(5)}vw, ${rem(max)})`;
}

// Unlayered, so they beat the role utilities, which Tailwind puts in its utilities layer.
// @theme inline writes the role's values into .text-display and .text-body, so the
// overrides target those classes rather than the custom properties. The line heights
// (1.26 and 1.75) stay with the roles.
const type = [
  ...HEADLINE_SIZES.filter((s) => s.id !== HSIZE.fallback).map(
    (s) => `${on(HSIZE, s.id)} .text-display { font-size: ${displayClamp(s.min, s.max)}; }`,
  ),
  ...HEADLINE_WEIGHTS.filter((w) => w.id !== HWEIGHT.fallback).map((w) => `${on(HWEIGHT, w.id)} .text-display { font-weight: ${w.id}; }`),
  // The page default is the body role too, so body follows the class.
  ...BODY_SIZES.filter((s) => s.id !== BSIZE.fallback).map(
    (s) => `${on(BSIZE, s.id)} body, ${on(BSIZE, s.id)} .text-body { font-size: ${rem(Number(s.id))}; }`,
  ),
  ...BODY_WEIGHTS.filter((w) => w.id !== BWEIGHT.fallback).map(
    (w) => `${on(BWEIGHT, w.id)} body, ${on(BWEIGHT, w.id)} .text-body { font-weight: ${w.id}; }`,
  ),
];

// The header and chart side by side from an earlier breakpoint: what xl: does at 1280px
// (page.tsx, ReadingHeader layout="side", ChartFigure layout="side"), from the chosen width.
// The chart's next/image sizes hint still says 602px from 1280px; for a prototype on a
// static SVG that costs nothing.
const side = SIDE_BREAKPOINTS.filter((b) => b.id !== SIDE.fallback).map((b) => {
  const s = `${on(SIDE, b.id)} [data-review-hero]`;
  return `@media (width >= ${rem(Number(b.id))}) {
  ${s} { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 0 var(--spacing-column); }
  ${s} h1 + p { max-width: var(--container-lede-side); }
  ${s} figure { max-width: none; }
}`;
});

// Taller action buttons under 640px only, where ActionBar stacks them full width. The label
// stays text-button (14px).
const action = ACTION_HEIGHTS.filter((h) => h.id !== ACTION.fallback).map(
  (h) => `@media (width < 40rem) { ${on(ACTION, h.id)} [aria-label="Reading actions"] .h-control-action { height: ${rem(Number(h.id))}; } }`,
);

// The panel's own chrome, from the tokens: a surface with the floating pill's 1px edge, at
// the bottom-right from 768px, scrolling inside itself. Under 768px, closed, it's a small pill
// in the empty middle of the header row, clear of the wordmark and the theme switch; open, it
// runs across the top.
const panel = `.review-panel {
  max-height: calc(100dvh - 2 * var(--spacing-gutter));
  overflow: auto;
  border-radius: var(--radius-highlight);
  background: var(--color-surface);
  box-shadow: 0 0 0 var(--line-hairline) var(--color-nav-edge);
}
@media (width >= 48rem) { .review-panel { width: 34rem; max-width: calc(100vw - 2 * var(--spacing-gutter)); } }
@media (width < 48rem) { .review-panel:not([open]) { left: 50%; right: auto; translate: -50% 0; border-radius: var(--radius-button); } }
.review-panel > summary { list-style: none; cursor: pointer; }
.review-panel > summary::-webkit-details-marker { display: none; }`;

export const overrideCss = [...type, ...side, ...action, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
