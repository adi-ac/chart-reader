// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged.
//
// Two choices, each in the URL and on <html> as data-review-*:
//   ?mlh=      the headline's line height under 640px only, where it's 27px (display role;
//              1.26 now). From 640px it stays 1.26.
//   ?headline= the headline's words: the ferry's (76 characters) or two real headlines from
//              the eval runs, at the median length (187) and the 90th percentile (235).
// The current value of each is its fallback and leaves the URL clean.

// short: the button's words on a phone, where a row has to fit 264px.
export type Option = { id: string; label: string; short?: string };

export const LINE_HEIGHTS = ["1.26", "1.30", "1.34", "1.38", "1.42"].map((id) => ({ id, label: id }));

export const HEADLINE_TEXTS = [
  { id: "ferry", label: "Ferry, 76", short: "Ferry", text: null },
  {
    id: "median",
    label: "Median, 187",
    short: "Median",
    text: "By the chart\u2019s printed labels, renewables (33.8%) are just ahead of coal (33.0%) in share of global electricity at the latest point shown. Coal had the largest share from 2000 until then.",
  },
  {
    id: "long",
    label: "Long, 235",
    short: "Long",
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

export const MLH = key("mlh", "1.26", LINE_HEIGHTS);
export const HEADLINE_TEXT = key("headline", "ferry", HEADLINE_TEXTS);
export const KEYS = [MLH, HEADLINE_TEXT];

const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;

// Unlayered, so it beats the role utility, which Tailwind puts in its utilities layer. @theme
// inline writes the role's values into .text-display, so the override targets the class.
// Under 40rem only: Tailwind's sm (640px), where the phone layout ends.
const leading = LINE_HEIGHTS.filter((l) => l.id !== MLH.fallback).map(
  (l) => `@media (width < 40rem) { ${on(MLH, l.id)} .text-display { line-height: ${l.id}; } }`,
);

// The panel's own chrome, from the tokens: a surface with the floating pill's 1px edge, at
// the bottom-right from 768px, scrolling inside itself. Under 768px it sits at the bottom too,
// 8px above the safe area (so on a 320 × 568 phone the open panel clears the chart's top
// edge under the ferry headline), and never covers the header: closed, a small "Review" pill
// in the middle; open, across the width, its two rows of buttons only, scrolling inside
// itself if it runs taller than 40% of the screen. Under 768px the page also gets bottom
// padding the panel's height (--review-panel-space, set by ReviewPanel), so the action bar
// can scroll clear of it.
const panel = `.review-panel {
  bottom: calc(var(--spacing-gutter) + env(safe-area-inset-bottom, 0rem));
  max-height: calc(100dvh - 2 * var(--spacing-gutter));
  overflow: auto;
  border-radius: var(--radius-highlight);
  background: var(--color-surface);
  box-shadow: 0 0 0 var(--line-hairline) var(--color-nav-edge);
}
@media (width >= 48rem) { .review-panel { width: 34rem; max-width: calc(100vw - 2 * var(--spacing-gutter)); } }
@media (width < 48rem) {
  .review-panel { bottom: calc(var(--spacing-2) + env(safe-area-inset-bottom, 0rem)); max-height: 40dvh; }
  .review-panel:not([open]) { left: 50%; right: auto; translate: -50% 0; border-radius: var(--radius-button); }
  body { padding-bottom: calc(var(--review-panel-space, 0rem) + var(--spacing-gutter)); }
}
.review-panel > summary { list-style: none; cursor: pointer; }
.review-panel > summary::-webkit-details-marker { display: none; }`;

export const overrideCss = [...leading, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
