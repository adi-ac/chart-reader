// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged.
//
// Five choices, each in the URL and on <html> as data-review-*. Two groups, each for its own
// widths, plus the headline's words:
//   Desktop and tablet (640px and up)
//     ?dsize= the headline's size at the top of its range, 1280px and up: 30–38px (38 now)
//     ?dlh=   its line height from 640px: 1.20–1.36 (1.26 now)
//   Phones (under 640px)
//     ?msize= its size at the bottom of its range, a 360px window: 22–27px (27 now)
//     ?mlh=   its line height under 640px: 1.28–1.44 (1.34 now)
//   ?headline= the headline's words: the ferry's (76 characters) or two real headlines from
//              the eval runs, at the median length (187) and the 90th percentile (235).
// The size scales fluidly between its two ends, so either end moves the sizes in between:
// at 640px, 768px and 1024px the size depends on both.
// The current value of each is its fallback and leaves the URL clean.

// short: the button's words on a phone, where a row has to fit 264px.
export type Option = { id: string; label: string; short?: string };

const opts = (ids: string[]) => ids.map((id) => ({ id, label: id }));
export const DSIZES = opts(["38", "37", "36", "35", "34", "33", "32", "30"]);
export const DLHS = opts(["1.20", "1.22", "1.24", "1.26", "1.28", "1.30", "1.32", "1.34", "1.36"]);
export const MSIZES = opts(["27", "26", "25", "24", "23", "22"]);
export const MLHS = opts(["1.28", "1.30", "1.32", "1.34", "1.36", "1.38", "1.40", "1.42", "1.44"]);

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

export const DSIZE = key("dsize", "38", DSIZES);
export const DLH = key("dlh", "1.26", DLHS);
export const MSIZE = key("msize", "27", MSIZES);
export const MLH = key("mlh", "1.34", MLHS);
export const HEADLINE_TEXT = key("headline", "ferry", HEADLINE_TEXTS);
export const KEYS = [DSIZE, DLH, MSIZE, MLH, HEADLINE_TEXT];

// The size at a window width, as the display role's clamp gives it: the phone size at 360px,
// the desktop size at 1280px, linear between.
export function sizeAt(width: number, phone: number, desktop: number) {
  const w = Math.min(Math.max(width, 360), 1280);
  return phone + ((desktop - phone) * (w - 360)) / 920;
}

const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;

// Unlayered, so they beat the role utility and the base layer. The size: either end set
// rebuilds the role's clamp from custom properties (the phone size at 22.5rem, the desktop
// size at 80rem). The line heights set --display-leading, which the role reads, each on its
// own side of 40rem (sm).
const size = [
  `:root { --rv-msize: ${MSIZE.fallback}; --rv-dsize: ${DSIZE.fallback}; }`,
  ...MSIZES.filter((o) => o.id !== MSIZE.fallback).map((o) => `${on(MSIZE, o.id)} { --rv-msize: ${o.id}; }`),
  ...DSIZES.filter((o) => o.id !== DSIZE.fallback).map((o) => `${on(DSIZE, o.id)} { --rv-dsize: ${o.id}; }`),
  `:root:is([${MSIZE.attr}], [${DSIZE.attr}]) .text-display {
  font-size: clamp(calc(var(--rv-msize) * 0.0625rem), calc(var(--rv-msize) * 0.0625rem + (100vw - 22.5rem) * (var(--rv-dsize) - var(--rv-msize)) / 920), calc(var(--rv-dsize) * 0.0625rem));
}`,
];
const leading = [
  ...DLHS.filter((o) => o.id !== DLH.fallback).map((o) => `@media (width >= 40rem) { ${on(DLH, o.id)} { --display-leading: ${o.id}; } }`),
  ...MLHS.filter((o) => o.id !== MLH.fallback).map((o) => `@media (width < 40rem) { ${on(MLH, o.id)} { --display-leading: ${o.id}; } }`),
];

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

export const overrideCss = [...size, ...leading, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
