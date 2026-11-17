// PROTOTYPE (2026-11-17): review options for /components, applied as page-level overrides
// until Adi picks. Nothing outside src/app/components imports this; delete the folder once
// the decision is written down.
//
// The open question: more line height for reading text. Two controls, because the body
// role (16px: claims, limits, notes, running text) and the lede (18px: the subheading)
// may want different values. The real tokens stay as they are.

export type LineHeightControl = {
  id: "body" | "lede";
  label: string;
  // The URL parameter, the CSS variable and the <html> flag that turn the override on.
  param: string;
  cssVar: string;
  flag: string;
  // What the override applies to.
  selectors: string[];
  // The role's current value in globals.css, and its size in px.
  current: number;
  size: number;
  presets: number[];
};

export const MIN = 1.45;
export const MAX = 1.85;
export const STEP = 0.01;

export const CONTROLS: LineHeightControl[] = [
  {
    id: "body",
    label: "Body",
    param: "body",
    cssVar: "--review-body",
    flag: "data-review-body",
    // The body element too, so 16px text without a role class follows.
    selectors: ["body", ".text-body"],
    current: 1.55,
    size: 16,
    presets: [1.55, 1.6, 1.65, 1.7, 1.75],
  },
  {
    id: "lede",
    label: "Lede",
    param: "lede",
    cssVar: "--review-lede",
    flag: "data-review-lede",
    selectors: [".text-lede"],
    current: 1.55,
    size: 18,
    presets: [1.55, 1.6, 1.65, 1.7],
  },
];

// The roles are declared with @theme inline, so their line heights are written into the
// utilities; the override targets the utilities themselves, only while a value is set.
export const overrideCss = CONTROLS.map(
  (c) => `${c.selectors.map((s) => `:root[${c.flag}] ${s}`).join(", ")} { line-height: var(${c.cssVar}); }`,
).join("\n");

// Runs inline before paint, with the theme script: puts ?body= and ?lede= on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
${CONTROLS.map(
  (c) =>
    `var ${c.id}=parseFloat(q.get(${JSON.stringify(c.param)}));if(${c.id}>=${MIN}&&${c.id}<=${MAX}&&${c.id}!==${c.current}){d.style.setProperty(${JSON.stringify(c.cssVar)},String(${c.id}));d.setAttribute(${JSON.stringify(c.flag)},"")}`,
).join("\n")}
})()`;
