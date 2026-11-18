// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens and components are unchanged.
//
// Three choices, each in the URL and on <html> as data-review-*:
//   ?lsize=    the subheading's size (the lede role; 17px now)
//   ?lweight=  the subheading's weight (Stack Sans Text's axis runs 200–700; 360 now)
//   ?headline= the headline's words: the ferry's (76 characters) or two real headlines from
//              the eval runs, at the median length (187) and the 90th percentile (235) of the
//              152 there. Every one of them is longer than the ferry's; the shortest is 102.
// The current value of each is its fallback and leaves the URL clean. The subheading keeps
// its line height (1.70) and its widths (620px stacked, 480px beside the chart).

export type Option = { id: string; label: string };

export const LEDE_SIZES = ["16", "17", "18"].map((s) => ({ id: s, label: s }));
export const LEDE_WEIGHTS = ["340", "360", "380", "400", "420"].map((w) => ({ id: w, label: w }));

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

export const LSIZE = key("lsize", "17", LEDE_SIZES);
export const LWEIGHT = key("lweight", "360", LEDE_WEIGHTS);
export const HEADLINE_TEXT = key("headline", "ferry", HEADLINE_TEXTS);
export const KEYS = [LSIZE, LWEIGHT, HEADLINE_TEXT];

const rem = (px: number) => `${+(px / 16).toFixed(5)}rem`;
const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;

// Unlayered, so they beat the role utility, which Tailwind puts in its utilities layer.
// @theme inline writes the role's values into .text-lede, so the overrides target the class
// rather than the custom properties. The line height (1.70) stays with the role.
const lede = [
  ...LEDE_SIZES.filter((s) => s.id !== LSIZE.fallback).map((s) => `${on(LSIZE, s.id)} .text-lede { font-size: ${rem(Number(s.id))}; }`),
  ...LEDE_WEIGHTS.filter((w) => w.id !== LWEIGHT.fallback).map((w) => `${on(LWEIGHT, w.id)} .text-lede { font-weight: ${w.id}; }`),
];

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

export const overrideCss = [...lede, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
