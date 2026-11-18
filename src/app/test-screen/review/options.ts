// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged.
//
// Two choices, each in the URL and on <html> as data-review-*:
//   ?mhtrack=  the headline's letter spacing below 1024px only, where the header is stacked
//              (display role; −0.02em now). From 1024px it stays −0.02em.
//   ?headline= the headline's words: the ferry's (76 characters) or two real headlines from
//              the eval runs, at the median length (187) and the 90th percentile (235).
// The current value of each is its fallback and leaves the URL clean.

export type Option = { id: string; label: string };

const em = (id: string) => `${id.startsWith("-") ? "−" + id.slice(1) : id === "0" ? "0" : "+" + id}em`;

export const TRACKS = ["-0.03", "-0.025", "-0.02", "-0.015", "-0.01", "-0.005"].map((id) => ({ id, label: em(id) }));

export const HEADLINE_TEXTS = [
  { id: "ferry", label: "Ferry, 76", text: null },
  {
    id: "median",
    label: "Median, 187",
    text: "By the chart\u2019s printed labels, renewables (33.8%) are just ahead of coal (33.0%) in share of global electricity at the latest point shown. Coal had the largest share from 2000 until then.",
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

export const MHTRACK = key("mhtrack", "-0.02", TRACKS);
export const HEADLINE_TEXT = key("headline", "ferry", HEADLINE_TEXTS);
export const KEYS = [MHTRACK, HEADLINE_TEXT];

const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;

// Unlayered, so it beats the role utility, which Tailwind puts in its utilities layer. @theme
// inline writes the role's values into .text-display, so the override targets the class.
// Below 64rem only: the side-by-side breakpoint (--breakpoint-side, 1024px), where the
// header stacks. A custom property can't sit in a media query, so the value is repeated.
const tracking = TRACKS.filter((t) => t.id !== MHTRACK.fallback).map(
  (t) => `@media (width < 64rem) { ${on(MHTRACK, t.id)} .text-display { letter-spacing: ${t.id}em; } }`,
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

export const overrideCss = [...tracking, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
