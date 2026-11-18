// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged, and no color changes.
//
// Choices in the URL and on <html> as data-review-*:
//   ?barb=  the action bar's padding under its buttons, at every width: 20 (now), 24, 32,
//           40, 48 or 64px; 20px above them stays. Under 640px the device's safe area
//           (env(safe-area-inset-bottom), the iPhone home indicator) is added on top.
//   ?navm=  the header row → the page's first content (page-start) under 640px: 24 (now),
//           20, 16, 12 or 8px
//   ?navt=  the same from 640 to 1023px: 48 (now), 40, 32, 24 or 16px. From 1024px it stays
//           48px.
//   ?cover=on  viewport-fit=cover, so the page reaches under the home indicator and
//           env(safe-area-inset-*) has a value on an iPhone; off today, so the inset is 0
// Presets marked with an asterisk aren't spacing steps yet: 32px would be step 8 and 40px
// step 10. The panel builds them from existing steps, with no raw value.
// The current value of each is its fallback and leaves the URL clean.

// short: the button's words on a phone. size: the CSS length. newStep: needs a step.
export type Option = { id: string; label: string; short?: string };
type Size = Option & { size: string; newStep?: boolean };

const step = (s: string) => `var(--spacing-${s})`;
const S32 = { id: "32", label: "32*", size: `calc(${step("16")} / 2)`, newStep: true };
const S40 = { id: "40", label: "40*", size: `calc(${step("12")} - ${step("2")})`, newStep: true };

export const BARBS: Size[] = [
  { id: "20", label: "20", size: step("5") },
  { id: "24", label: "24", size: step("6") },
  S32,
  S40,
  { id: "48", label: "48", size: step("12") },
  { id: "64", label: "64", size: step("16") },
];
export const NAVMS: Size[] = [
  { id: "24", label: "24", size: step("6") },
  { id: "20", label: "20", size: step("5") },
  { id: "16", label: "16", size: step("4") },
  { id: "12", label: "12", size: step("3") },
  { id: "8", label: "8", size: step("2") },
];
export const NAVTS: Size[] = [
  { id: "48", label: "48", size: step("12") },
  S40,
  S32,
  { id: "24", label: "24", size: step("6") },
  { id: "16", label: "16", size: step("4") },
];
export const COVERS: Option[] = [
  { id: "off", label: "Off" },
  { id: "on", label: "Cover" },
];

export type Key = { param: string; attr: string; fallback: string; ids: readonly string[] };
const key = (param: string, fallback: string, options: readonly Option[]): Key => ({
  param,
  attr: `data-review-${param}`,
  fallback,
  ids: options.map((o) => o.id),
});

export const BARB = key("barb", "20", BARBS);
export const NAVM = key("navm", "24", NAVMS);
export const NAVT = key("navt", "48", NAVTS);
export const COVER = key("cover", "off", COVERS);
export const KEYS = [BARB, NAVM, NAVT, COVER];

const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;
// ActionBar's inner row: the group inside the full-width line.
// design-lint-allow: a selector, not a value
const BAR = `.hairline-above > [role="group"]`;

// The bar's padding under the buttons reads --review-barb (20px, the bar role, by default).
// Under 640px the safe area goes on top of it, so on an iPhone with cover on the buttons
// keep the picked space above the home indicator; with cover off, or on a device without
// one, env() is 0 and nothing changes.
const bar = [
  ...BARBS.filter((o) => o.id !== BARB.fallback).map((o) => `${on(BARB, o.id)} { --review-barb: ${o.size}; }`),
  `${BAR} { padding-bottom: var(--review-barb, var(--spacing-bar)); }`,
  `@media (width < 40rem) { ${BAR} { padding-bottom: calc(var(--review-barb, var(--spacing-bar)) + env(safe-area-inset-bottom, 0rem)); } }`,
];

// page-start, over the base layer's 24px (phones) and 48px (640 to 1023px).
const nav = [
  ...NAVMS.filter((o) => o.id !== NAVM.fallback).map((o) => `@media (width < 40rem) { ${on(NAVM, o.id)} { --spacing-page-start: ${o.size}; } }`),
  ...NAVTS.filter((o) => o.id !== NAVT.fallback).map(
    (o) => `@media (40rem <= width < 64rem) { ${on(NAVT, o.id)} { --spacing-page-start: ${o.size}; } }`,
  ),
];

// With cover on, the page also reaches under the notch in landscape, so the body takes the
// side insets.
const cover = [`${on(COVER, "on")} body { padding-inline: env(safe-area-inset-left, 0rem) env(safe-area-inset-right, 0rem); }`];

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

export const overrideCss = [...bar, ...nav, ...cover, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
if(d.getAttribute("${COVER.attr}")==="on")setCover(true);
function setCover(c){var m=document.querySelector('meta[name="viewport"]');if(!m)return;var t=m.content.replace(/,\\s*viewport-fit=cover/,"");m.content=c?t+", viewport-fit=cover":t}
})()`;
