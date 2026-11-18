// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decision is written down. The real tokens are unchanged.
//
// One choice, in the URL and on <html> as data-review-mlede, under 640px only:
//   ?mlede= the subheading (lede role) on phones: "current" (17px, 360, -0.0075em, 1.70) or
//           "body" (the body role's values: 16px, 360, -0.0075em, 1.75). From 640px it stays
//           the lede role's own.
// The current value is the fallback and leaves the URL clean.

export type Option = { id: string; label: string; short?: string };

export const LEDES = [
  // design-lint-allow: panel copy, not a style
  { id: "current", label: "Current: 17px, 1.70", short: "Current" },
  // design-lint-allow: panel copy, not a style
  { id: "body", label: "Match body: 16px, 1.75", short: "Match body" },
];

export type Key = { param: string; attr: string; fallback: string; ids: readonly string[] };
const key = (param: string, fallback: string, options: readonly Option[]): Key => ({
  param,
  attr: `data-review-${param}`,
  fallback,
  ids: options.map((o) => o.id),
});

export const MLEDE = key("mlede", "current", LEDES);
export const KEYS = [MLEDE];

// Unlayered, so it beats the role utility. The weight (360) and tracking (-0.0075em) already
// match the body's, so only the size and line height change, under 40rem (sm) only.
const lede = [
  `@media (width < 40rem) { :root[${MLEDE.attr}="body"] .text-lede { font-size: var(--text-body); line-height: var(--text-body--line-height); } }`,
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

export const overrideCss = [...lede, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
