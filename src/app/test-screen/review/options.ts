// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decision is written down. The real tokens are unchanged.
//
// The theme switch's floating pill: a lighter edge (?edge=) and a softer shadow (?shadow=).
// Today its shadow-nav is a 1px ring (nav-edge: black at 6%, white at 16% in dark mode) and
// 0 1px 2px at 4% (nav-shadow; transparent in dark mode).

export const EDGE_PARAM = "edge";
export const SHADOW_PARAM = "shadow";

// The ring's alpha in each mode. Dark mode keeps today's ratio to light (16% for 6%), so each
// preset's dark alpha is 16 × light / 6, rounded to a whole percent: 13, 11 and 8.
export const EDGES = [
  { id: "6", label: "6% (now)", light: 0.06, dark: 0.16 },
  { id: "5", label: "5%", light: 0.05, dark: 0.13 },
  { id: "4", label: "4%", light: 0.04, dark: 0.11 },
  { id: "3", label: "3%", light: 0.03, dark: 0.08 },
  { id: "none", label: "None", light: 0, dark: 0 },
] as const;

// Black shadows, light mode only: in dark mode each stays transparent, as nav-shadow is
// today. Drawn in black there, they'd barely show (measured in the panel's note).
export const SHADOWS = [
  { id: "none", label: "None", spec: null },
  { id: "now", label: "Now", spec: { y: 1, blur: 2, alpha: 0.04 } },
  { id: "softer", label: "Softer", spec: { y: 1, blur: 4, alpha: 0.03 } },
  { id: "lifted", label: "Lifted", spec: { y: 4, blur: 16, alpha: 0.05 } },
] as const;

export const EDGE_FALLBACK = "6";
export const SHADOW_FALLBACK = "now";

export type Edge = (typeof EDGES)[number];
export type Shadow = (typeof SHADOWS)[number];

const rem = (px: number) => `${px / 16}rem`;
// "0 4px 16px at 5%", for the panel.
export const shadowText = (s: Shadow) =>
  s.spec ? `0 ${s.spec.y}${"px"} ${s.spec.blur}${"px"} at ${s.spec.alpha * 100}%` : "none";

// light-dark() picks by the page's color scheme, which data-theme sets, so a forced
// ?theme=dark gets the dark value too.
const ring = (e: Edge) =>
  e.light === 0
    ? "transparent"
    : // design-lint-allow: prototype presets, black and white at a share, until one is picked
      `light-dark(oklch(0 0 0 / ${e.light}), oklch(1 0 0 / ${e.dark}))`;
const drop = (s: Shadow) =>
  s.spec
    ? // design-lint-allow: prototype presets, black at a share, until one is picked
      `0 ${rem(s.spec.y)} ${rem(s.spec.blur)} light-dark(oklch(0 0 0 / ${s.spec.alpha}), transparent)`
    : "0 0 transparent";

// The ring stays first, on top, as in shadow-nav. Unlayered, so it beats the utility.
const pillRules = [
  `:root { --review-edge: var(--color-nav-edge); --review-shadow: 0 ${rem(1)} ${rem(2)} var(--color-nav-shadow); }`,
  ...EDGES.slice(1).map((e) => `:root[data-review-edge="${e.id}"] { --review-edge: ${ring(e)}; }`),
  ...SHADOWS.filter((s) => s.id !== SHADOW_FALLBACK).map((s) => `:root[data-review-shadow="${s.id}"] { --review-shadow: ${drop(s)}; }`),
  `:root[data-review-edge] .shadow-nav, :root[data-review-shadow] .shadow-nav { box-shadow: 0 0 0 ${rem(1)} var(--review-edge), var(--review-shadow); }`,
].join("\n");

// The panel's own chrome, from the tokens: a raised surface like the floating pills.
const panelRules = `.review-panel { padding: var(--spacing-2) var(--spacing-3); border-radius: var(--radius-highlight); background: var(--color-surface); box-shadow: var(--shadow-nav); }`;

export const overrideCss = `${pillRules}\n${panelRules}`;

// Runs inline before paint: puts ?edge= and ?shadow= on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var e=q.get(${JSON.stringify(EDGE_PARAM)}),s=q.get(${JSON.stringify(SHADOW_PARAM)});
if(${JSON.stringify(EDGES.map((e) => e.id))}.indexOf(e)>0)d.setAttribute("data-review-edge",e);
if(${JSON.stringify(SHADOWS.map((s) => s.id))}.indexOf(s)>-1&&s!==${JSON.stringify(SHADOW_FALLBACK)})d.setAttribute("data-review-shadow",s);
})()`;
