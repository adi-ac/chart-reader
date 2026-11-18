// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged, and no color changes.
//
// Choices in the URL and on <html> as data-review-*. The headline under 640px (40rem) only;
// tablet and desktop don't change:
//   ?psize=   its size at 360px and below: 18 to 24px (22 now). The curve still ends at 24px
//             at 640, where the tablet range starts, so nothing jumps at 639/640.
//   ?ptrack=  its letter spacing: -0.025 to 0em (-0.01 now)
//   ?plh=     its line height: 1.40 (now) to 1.54
//   ?headline= the headline's words: the ferry's or two real headlines from the eval runs
// The current value of each is its fallback and leaves the URL clean.

// short: the button's words on a phone.
export type Option = { id: string; label: string; short?: string };

const opts = (ids: string[]) => ids.map((id) => ({ id, label: id }));
export const PSIZES = opts(["18", "19", "20", "21", "22", "23", "24"]);
export const PTRACKS = opts(["-0.025", "-0.02", "-0.015", "-0.01", "-0.005", "0"]);
export const PLHS = opts(["1.40", "1.42", "1.44", "1.46", "1.48", "1.50", "1.52", "1.54"]);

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

export const PSIZE = key("psize", "22", PSIZES);
export const PTRACK = key("ptrack", "-0.01", PTRACKS);
export const PLH = key("plh", "1.40", PLHS);
export const HEADLINE_TEXT = key("headline", "ferry", HEADLINE_TEXTS);
export const KEYS = [PSIZE, PTRACK, PLH, HEADLINE_TEXT];

// Where the phone curve ends: 24px at 640px, the tablet range's start.
const END = 24;

// The phone headline's size at a window width for a pick, as the CSS below computes it:
// the picked size at 360 and below, then a straight line to 24px at 640.
export function phoneSizeAt(width: number, at360: string) {
  const s = Number(at360);
  const w = Math.min(Math.max(width, 360), 640);
  return s + ((END - s) * (w - 360)) / 280;
}

const rem = (px: number) => `${+(px / 16).toFixed(5)}rem`;
// A line through (360, s) and (640, 24), held between the two sizes, as a CSS clamp.
function curve(s: number) {
  if (s === END) return rem(END);
  const slope = (END - s) / 280;
  const base = s - slope * 360;
  const sign = slope < 0 ? "-" : "+";
  return `clamp(${rem(Math.min(s, END))}, ${rem(base)} ${sign} ${+Math.abs(slope * 100).toFixed(5)}vw, ${rem(Math.max(s, END))})`;
}

const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;
const phone = (rules: string) => `@media (width < 40rem) { ${rules} }`;

// The role reads --display-size, --display-leading and --display-tracking, which the base
// layer sets for phones; these set them over it, under 640px only.
const headline = [
  ...PSIZES.filter((o) => o.id !== PSIZE.fallback).map((o) => phone(`${on(PSIZE, o.id)} { --display-size: ${curve(Number(o.id))}; }`)),
  ...PTRACKS.filter((o) => o.id !== PTRACK.fallback).map((o) => phone(`${on(PTRACK, o.id)} { --display-tracking: ${o.id}em; }`)),
  ...PLHS.filter((o) => o.id !== PLH.fallback).map((o) => phone(`${on(PLH, o.id)} { --display-leading: ${o.id}; }`)),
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
.review-probe { position: fixed; top: 0; left: -200vw; height: 100dvh; border: 0; visibility: hidden; pointer-events: none; }
.review-panel > summary::-webkit-details-marker { display: none; }`;

export const overrideCss = [...headline, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
