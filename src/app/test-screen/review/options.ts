// PROTOTYPE (2026-11-17, round 3): the /test-screen review options, applied as page-level
// overrides until Adi picks. Only src/app/test-screen imports this; delete the review folder
// once the decision is written down. The real tokens are unchanged.
//
// The action bar's buttons: taller, both always one height. Earlier rounds (the marks' edge,
// the headline and subheading, the theme switch and the wordmark) are decided and in the
// tokens: docs/decisions/color.md, type.md and surfaces.md.

export const ACT_PARAM = "act";

const rem = (px: number) => `${Math.round((px / 16) * 1e4) / 1e4}rem`;

// Height and side padding. The padding keeps today's ratio, 14px at 32px (0.4375), rounded
// to the nearest spacing step where the exact value isn't one: 36 → 15.75 → 16, 38 → 16.6 →
// 16, 40 → 17.5 → 18. 44 → 19.25 is shown at 20, which isn't a step (the nearest is 18).
export const ACTS = [
  { id: "32", height: 32, padding: 14, exact: 14 },
  { id: "36", height: 36, padding: 16, exact: 15.75 },
  { id: "38", height: 38, padding: 16, exact: 16.63 },
  { id: "40", height: 40, padding: 18, exact: 17.5 },
  { id: "44", height: 44, padding: 20, exact: 19.25 },
] as const;

export const ACT_IDS = ACTS.map((a) => a.id);

// Unlayered, so they beat the utilities. The label stays 14px (text-button).
const actRules = ACTS.slice(1)
  .map(
    (a) =>
      `:root[data-review-act="${a.id}"] [aria-label="Reading actions"] button { height: ${rem(a.height)}; padding-inline: ${rem(a.padding)}; }`,
  )
  .join("\n");

// The panel's own chrome. FloatingPill now holds only 28px icon buttons, so the review
// panel, which holds 32px Buttons, gets a pill of its own from the same tokens.
const panelRules = `.review-pill { display: flex; align-items: center; gap: var(--spacing-1); padding: var(--spacing-1\\.5); border-radius: var(--radius-nav); background: var(--color-surface); box-shadow: var(--shadow-nav); }`;

export const overrideCss = `${actRules}\n${panelRules}`;

// Runs inline before paint: puts ?act= on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var v=q.get(${JSON.stringify(ACT_PARAM)});if(${JSON.stringify(ACT_IDS)}.indexOf(v)>0)d.setAttribute("data-review-act",v);
})()`;
