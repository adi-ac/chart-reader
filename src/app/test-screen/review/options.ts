// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decision is written down. The real tokens are unchanged.
//
// The action bar's padding above and below its buttons, inside its full-width line: the
// `bar` spacing role, 16px today. Each preset overrides --spacing-bar on <html>.

export const BAR_PARAM = "bar";

// px, and the spacing step it uses. 20, 32 and 40 aren't steps yet (no 5, 8 or 10), so
// they're shown in rem; picking one would mean adding the step.
export const BARS = [
  { id: "16", px: 16, step: "4" },
  { id: "18", px: 18, step: "4.5" },
  { id: "20", px: 20, step: null },
  { id: "24", px: 24, step: "6" },
  { id: "32", px: 32, step: null },
  { id: "40", px: 40, step: null },
] as const;

export type Bar = (typeof BARS)[number];

// The bar's parts: its line (1px; 0.5px on dense screens), the action-size buttons
// (control-action, 38px) and, stacked on a phone, the gap between them (inline, 8px).
const LINE = 1;
const BUTTON = 38;
const GAP = 8;

// From 640px the buttons sit in one row; under it they stack.
export const rowHeight = (b: Bar) => LINE + 2 * b.px + BUTTON;
export const stackHeight = (b: Bar) => LINE + 2 * b.px + 2 * BUTTON + GAP;

// A step's own variable, with its value as the fallback: Tailwind emits a theme variable only
// once a utility uses it, and nothing uses step 4.5 yet.
const value = (b: Bar) =>
  b.step ? `var(--spacing-${b.step.replace(".", "\\.")}, ${b.px / 16}rem)` : `${b.px / 16}rem`;

// Unlayered, so they beat the token's own definition.
const barRules = BARS.slice(1)
  .map((b) => `:root[data-review-bar="${b.id}"] { --spacing-bar: ${value(b)}; }`)
  .join("\n");

// The panel's own chrome, from the tokens: a raised surface like the floating pills.
const panelRules = `.review-panel { padding: var(--spacing-2) var(--spacing-3); border-radius: var(--radius-highlight); background: var(--color-surface); box-shadow: var(--shadow-nav); }`;

export const overrideCss = `${barRules}\n${panelRules}`;

// Runs inline before paint: puts ?bar= on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var v=q.get(${JSON.stringify(BAR_PARAM)});if(${JSON.stringify(BARS.map((b) => b.id))}.indexOf(v)>0)d.setAttribute("data-review-bar",v);
})()`;
