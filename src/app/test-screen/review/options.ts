// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged.
//
// Four choices, each in the URL and on <html> as data-review-*. The three headline controls
// apply under 640px only; from 640px nothing changes.
//   ?mtrack=   the headline's letter spacing on phones: −0.03 to 0em (−0.015 now)
//   ?msize=    its size at a 360px window on phones: 21 to 27px (24 now). Under 640px the size
//              runs from it at 360px to 27.35px at 640px, where today's scale takes over, so
//              640px and up keep their sizes exactly and nothing jumps at 640px.
//   ?mlh=      its line height on phones: 1.30 to 1.50 (1.40 now)
//   ?headline= the headline's words: the ferry's (76 characters) or two real headlines from
//              the eval runs, at the median length (187) and the 90th percentile (235).
// The current value of each is its fallback and leaves the URL clean.

// short: the button's words on a phone, where a row has to fit 264px.
export type Option = { id: string; label: string; short?: string };

const opts = (ids: string[]) => ids.map((id) => ({ id, label: id }));
export const MTRACKS = opts(["-0.03", "-0.025", "-0.02", "-0.015", "-0.01", "-0.005", "0"]);
export const MSIZES = opts(["21", "22", "23", "24", "25", "26", "27"]);
export const MLHS = opts(["1.30", "1.32", "1.34", "1.36", "1.38", "1.40", "1.42", "1.44", "1.46", "1.48", "1.50"]);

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

export const MTRACK = key("mtrack", "-0.015", MTRACKS);
export const MSIZE = key("msize", "24", MSIZES);
export const MLH = key("mlh", "1.40", MLHS);
export const HEADLINE_TEXT = key("headline", "ferry", HEADLINE_TEXTS);
export const KEYS = [MTRACK, MSIZE, MLH, HEADLINE_TEXT];

// Today's size at 640px, where the phone curve hands over: 19.6957px + 1.1957vw.
export const AT_640 = 19.6957 + 0.011957 * 640;

// The size on a phone: the picked size at 360px (and below, the clamp's floor) up to today's
// 27.35px at 640px, linear between. At 24px it's today's curve exactly.
export function phoneSizeAt(width: number, phone: number) {
  const w = Math.min(Math.max(width, 360), 640);
  return phone + ((AT_640 - phone) * (w - 360)) / 280;
}

const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;

// Unlayered, so they beat the role utility and the base layer, and only under 40rem (sm):
// from 640px the role's own values apply untouched.
const size = MSIZES.filter((o) => o.id !== MSIZE.fallback).map((o) => {
  const p = Number(o.id);
  const slope = (AT_640 - p) / 280;
  const rem = (n: number) => `${+(n / 16).toFixed(5)}rem`;
  return `@media (width < 40rem) { ${on(MSIZE, o.id)} .text-display { font-size: clamp(${rem(p)}, ${rem(p - 360 * slope)} + ${+(slope * 100).toFixed(5)}vw, ${rem(AT_640)}); } }`;
});
const tracking = MTRACKS.filter((o) => o.id !== MTRACK.fallback).map(
  (o) => `@media (width < 40rem) { ${on(MTRACK, o.id)} .text-display { letter-spacing: ${o.id}em; } }`,
);
const leading = MLHS.filter((o) => o.id !== MLH.fallback).map(
  (o) => `@media (width < 40rem) { ${on(MLH, o.id)} { --display-leading: ${o.id}; } }`,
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

export const overrideCss = [...size, ...tracking, ...leading, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
