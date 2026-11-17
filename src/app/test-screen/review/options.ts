// PROTOTYPE (2026-11-17, round 2): the /test-screen review options, applied as page-level
// overrides until Adi picks. Only src/app/test-screen imports this; delete the review folder
// once the decisions are written down. The real tokens are unchanged.
//
// a) The theme switch: a smaller pill and buttons, corners kept concentric.
// b) The "ChartReader" wordmark: a little larger, same weight.
// c) The action bar's buttons: taller, both always one height.
//
// Round 1 (the marks' resting edge, the headline and subheading sizes) was decided and is
// now in the tokens: docs/decisions/color.md and type.md.

export const SWITCH_PARAM = "switch";
export const WORD_PARAM = "word";
export const ACT_PARAM = "act";

const rem = (px: number) => `${Math.round((px / 16) * 1e4) / 1e4}rem`;

// ---- a) The theme switch ----

// Pill height, button size, and the icon size I'd use. The inset is (pill − button) / 2, so
// the pill's radius minus the inset is the button's radius: the corners stay concentric.
export const SWITCHES = [
  { id: "44-32", pill: 44, button: 32, icon: 14 },
  { id: "40-30", pill: 40, button: 30, icon: 13 },
  { id: "38-28", pill: 38, button: 28, icon: 12 },
  { id: "36-28", pill: 36, button: 28, icon: 12 },
] as const;
export type SwitchSpec = (typeof SWITCHES)[number];
export const inset = (s: SwitchSpec) => (s.pill - s.button) / 2;

// ---- b) The wordmark ----

// text-wordmark is 15px today; the presets add 1, 2 and 4px. Weight (600), tracking
// (−0.01em) and line height (1.2) stay the role's.
export const WORDS = [15, 16, 17, 19] as const;

// ---- c) The action bar's buttons ----

// Height, and side padding in proportion to today's 14px at 32px (0.4375), rounded to the
// nearest even px. 16 and 18 are spacing steps; 20 isn't.
export const ACTS = [
  { id: "32", height: 32, padding: 14 },
  { id: "36", height: 36, padding: 16 },
  { id: "40", height: 40, padding: 18 },
  { id: "44", height: 44, padding: 20 },
] as const;

export const SWITCH_IDS = SWITCHES.map((s) => s.id);
export const WORD_IDS = WORDS.map(String);
export const ACT_IDS = ACTS.map((a) => a.id);

// ---- The CSS and the before-paint script ----

const THEME = `[role="group"][aria-label="Theme"]`;

const switchRules = SWITCHES.slice(1)
  .map((s) => {
    const root = `:root[data-review-switch="${s.id}"] ${THEME}`;
    return [
      `${root} { height: ${rem(s.pill)}; padding-inline: ${rem(inset(s))}; }`,
      `${root} button { width: ${rem(s.button)}; height: ${rem(s.button)}; }`,
      `${root} svg { width: ${rem(s.icon)}; height: ${rem(s.icon)}; }`,
    ].join("\n");
  })
  .join("\n");

const wordRules = WORDS.slice(1)
  .map((w) => `:root[data-review-word="${w}"] body > header nav a { font-size: ${rem(w)}; }`)
  .join("\n");

const actRules = ACTS.slice(1)
  .map(
    (a) =>
      `:root[data-review-act="${a.id}"] [aria-label="Reading actions"] button { height: ${rem(a.height)}; padding-inline: ${rem(a.padding)}; }`,
  )
  .join("\n");

// Unlayered, so they beat the utilities.
export const overrideCss = `${switchRules}\n${wordRules}\n${actRules}`;

// Runs inline before paint: puts ?switch=, ?word= and ?act= on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
function set(k,a,ok){var v=q.get(k);if(ok.indexOf(v)>0)d.setAttribute(a,v)}
set(${JSON.stringify(SWITCH_PARAM)},"data-review-switch",${JSON.stringify(SWITCH_IDS)});
set(${JSON.stringify(WORD_PARAM)},"data-review-word",${JSON.stringify(WORD_IDS)});
set(${JSON.stringify(ACT_PARAM)},"data-review-act",${JSON.stringify(ACT_IDS)});
})()`;
