// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged.
//
// Choices in the URL and on <html> as data-review-*. Today the overline, headline and
// subheading sit 16px apart (the stack spacing role, gap-stack in ReadingHeader).
//   ?ohd= overline → headline, 640px and up      ?ohm= overline → headline, under 640px
//   ?hsd= headline → subheading, 640px and up    ?hsm= headline → subheading, under 640px
//         each 16 (now), 14, 12, 10, 8 or 6px, all existing spacing steps
//   ?trim=on  trims each of the three to its capitals and baseline (text-box: trim-both cap
//             alphabetic, as the wordmark does), at every width
//   ?headline= the headline's words: the ferry's or two real headlines from the eval runs
// The current value of each is its fallback and leaves the URL clean.

// short: the button's words on a phone, where a row has to fit 264px.
export type Option = { id: string; label: string; short?: string };

// The gaps, as spacing steps: 16 (4), 14 (3.5), 12 (3), 10 (2.5), 8 (2) and 6px (1.5).
export const GAPS = [
  { id: "16", label: "16", step: "4" },
  { id: "14", label: "14", step: "3\\.5" },
  { id: "12", label: "12", step: "3" },
  { id: "10", label: "10", step: "2\\.5" },
  { id: "8", label: "8", step: "2" },
  { id: "6", label: "6", step: "1\\.5" },
];
export const TRIMS = [
  { id: "off", label: "Line boxes" },
  { id: "on", label: "Trimmed" },
];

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

export const OHD = key("ohd", "16", GAPS);
export const OHM = key("ohm", "16", GAPS);
export const HSD = key("hsd", "16", GAPS);
export const HSM = key("hsm", "16", GAPS);
export const TRIM = key("trim", "off", TRIMS);
export const HEADLINE_TEXT = key("headline", "ferry", HEADLINE_TEXTS);
export const KEYS = [OHD, OHM, HSD, HSM, TRIM, HEADLINE_TEXT];

const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;
// ReadingHeader's header: the one whose child is the h1.
const H = "header:has(> h1)";

// Each gap is the header's 16px stack plus a margin: the picked step less the stack's, so a
// smaller gap is a negative margin. Only in its width group (40rem is sm, 640px).
const gap = (k: Key, target: string, media: string) =>
  GAPS.filter((g) => g.id !== k.fallback).map(
    (g) => `@media (${media}) { ${on(k, g.id)} ${H} > ${target} { margin-top: calc(var(--spacing-${g.step}) - var(--spacing-stack)); } }`,
  );
const gaps = [
  ...gap(OHD, "h1", "width >= 40rem"),
  ...gap(OHM, "h1", "width < 40rem"),
  ...gap(HSD, "h1 + p", "width >= 40rem"),
  ...gap(HSM, "h1 + p", "width < 40rem"),
];
const trim = [`${on(TRIM, "on")} ${H} > * { text-box: trim-both cap alphabetic; }`];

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
.review-probe { position: fixed; top: 0; left: -200vw; height: 100dvh; border: 0; visibility: hidden; pointer-events: none; }
.review-panel > summary::-webkit-details-marker { display: none; }`;

export const overrideCss = [...gaps, ...trim, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
