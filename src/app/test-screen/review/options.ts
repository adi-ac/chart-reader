// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged.
//
// Two choices, each in the URL and on <html> as data-review-*:
//   ?htrack= the headline's letter spacing (display role; −0.025em now)
//   ?wtrack= the wordmark's letter spacing (wordmark role; −0.01em now)
// The current value of each is its fallback and leaves the URL clean.

export type Option = { id: string; label: string };

const em = (id: string) => `${id.startsWith("-") ? "−" + id.slice(1) : id === "0" ? "0" : "+" + id}em`;

export const HEADLINE_TRACKS = ["-0.025", "-0.02", "-0.015", "-0.01", "-0.005", "0"].map((id) => ({ id, label: em(id) }));
// From −0.01em, four steps looser up to 0, then +0.005em, since −0.01 is already near 0.
export const WORDMARK_TRACKS = ["-0.01", "-0.0075", "-0.005", "-0.0025", "0", "0.005"].map((id) => ({ id, label: em(id) }));

export type Key = { param: string; attr: string; fallback: string; ids: readonly string[] };
const key = (param: string, fallback: string, options: readonly Option[]): Key => ({
  param,
  attr: `data-review-${param}`,
  fallback,
  ids: options.map((o) => o.id),
});

export const HTRACK = key("htrack", "-0.025", HEADLINE_TRACKS);
export const WTRACK = key("wtrack", "-0.01", WORDMARK_TRACKS);
export const KEYS = [HTRACK, WTRACK];

const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;

// Unlayered, so they beat the role utilities, which Tailwind puts in its utilities layer.
// @theme inline writes the role's values into .text-display and .text-wordmark, so the
// overrides target the classes rather than the custom properties.
const tracking = [
  ...HEADLINE_TRACKS.filter((t) => t.id !== HTRACK.fallback).map((t) => `${on(HTRACK, t.id)} .text-display { letter-spacing: ${t.id}em; }`),
  ...WORDMARK_TRACKS.filter((t) => t.id !== WTRACK.fallback).map((t) => `${on(WTRACK, t.id)} .text-wordmark { letter-spacing: ${t.id}em; }`),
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

export const overrideCss = [...tracking, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
