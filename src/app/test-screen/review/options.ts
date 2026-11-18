// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged.
//
// Choices in the URL and on <html> as data-review-*. Every type and layout override applies
// from 640px (40rem) only, so phones stay exactly as they are; no color changes.
//   ?side=     where the header and chart go side by side (1024px now)
//   ?dtrack=   the headline's letter spacing from 640px (-0.015em now)
//   ?dsize=    the headline's size at 1280px and up (35px now). From 640px the size runs from
//              27.35px at 640 (where the phone curve ends, untouched) to it at 1280.
//   ?dlh=      the headline's line height from 640px (1.26 now)
//   ?lbody=on  the subheading takes the body role's values from 640px (16px, 360, -0.0075em,
//              1.75); the three below are then off
//   ?ltrack=   the subheading's letter spacing from 640px (-0.0075em now)
//   ?lsize=    the subheading's size from 640px (17px now; never under 16px, the floor)
//   ?llh=      the subheading's line height from 640px (1.70 now)
//   ?headline= the headline's words: the ferry's or two real headlines from the eval runs
// The current value of each is its fallback and leaves the URL clean.

// short: the button's words on a phone, where a row has to fit 264px.
export type Option = { id: string; label: string; short?: string };

const opts = (ids: string[], unit = "") => ids.map((id) => ({ id, label: `${id}${unit}` }));
export const SIDES = opts(["1024", "1080", "1120", "1160", "1200"]);
export const DTRACKS = opts(["-0.035", "-0.03", "-0.025", "-0.02", "-0.015", "-0.01", "-0.005"]);
export const DSIZES = opts(["29", "30", "31", "32", "33", "34", "35", "36", "37"]);
export const DLHS = opts(["1.16", "1.18", "1.20", "1.22", "1.24", "1.26", "1.28", "1.30"]);
export const LBODY = [
  { id: "off", label: "Own values" },
  { id: "on", label: "Match body" },
];
export const LTRACKS = opts(["-0.02", "-0.0175", "-0.015", "-0.0125", "-0.01", "-0.0075", "-0.005", "-0.0025"]);
export const LSIZES = opts(["16", "16.25", "16.5", "16.75", "17", "17.5", "18"]);
export const LLHS = opts(["1.50", "1.55", "1.60", "1.65", "1.70", "1.75", "1.80"]);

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

export const SIDE = key("side", "1024", SIDES);
export const DTRACK = key("dtrack", "-0.015", DTRACKS);
export const DSIZE = key("dsize", "35", DSIZES);
export const DLH = key("dlh", "1.26", DLHS);
export const LBODY_KEY = key("lbody", "off", LBODY);
export const LTRACK = key("ltrack", "-0.0075", LTRACKS);
export const LSIZE = key("lsize", "17", LSIZES);
export const LLH = key("llh", "1.70", LLHS);
export const HEADLINE_TEXT = key("headline", "ferry", HEADLINE_TEXTS);
export const KEYS = [SIDE, DTRACK, DSIZE, DLH, LBODY_KEY, LTRACK, LSIZE, LLH, HEADLINE_TEXT];

// Today's headline size at 640px, where the phone curve hands over (24px at 360 to 35px at
// 1280, read at 640): the desktop presets all start from it.
export const AT_640 = 19.6957 + 0.011957 * 640;
export function headlineSizeAt(width: number, desktop: number) {
  const w = Math.min(Math.max(width, 640), 1280);
  return AT_640 + ((desktop - AT_640) * (w - 640)) / 640;
}

const on = (k: Key, id: string) => `:root[${k.attr}="${id}"]`;
const rem = (px: number) => `${+(px / 16).toFixed(5)}rem`;
const wide = (rules: string) => `@media (width >= 40rem) { ${rules} }`;

// The side-by-side breakpoint: between 1024px and the picked width the header and chart stack
// as they do under 1024px (the header the content width, the chart up to 560px, centered).
// data-review-hero marks the page's header-and-chart grid.
const side = SIDES.filter((o) => o.id !== SIDE.fallback).map((o) => {
  const s = `${on(SIDE, o.id)} [data-review-hero]`;
  return `@media (64rem <= width < ${rem(Number(o.id))}) {
  ${s} { display: flex; flex-direction: column; gap: var(--spacing-block); }
  ${s} figure { max-width: var(--container-chart); }
}`;
});

// The headline from 640px: the role reads --display-size, --display-tracking and
// --display-leading, which these set over the base layer's sm values.
const headline = [
  ...DTRACKS.filter((o) => o.id !== DTRACK.fallback).map((o) => wide(`${on(DTRACK, o.id)} { --display-tracking: ${o.id}em; }`)),
  ...DSIZES.filter((o) => o.id !== DSIZE.fallback).map((o) => {
    const d = Number(o.id);
    const slope = (d - AT_640) / 640;
    const min = Math.min(AT_640, d);
    const max = Math.max(AT_640, d);
    return wide(`${on(DSIZE, o.id)} { --display-size: clamp(${rem(min)}, ${rem(AT_640 - 640 * slope)} + ${+(slope * 100).toFixed(5)}vw, ${rem(max)}); }`);
  }),
  ...DLHS.filter((o) => o.id !== DLH.fallback).map((o) => wide(`${on(DLH, o.id)} { --display-leading: ${o.id}; }`)),
];

// The subheading from 640px. Size and line height go through --lede-size and --lede-leading;
// tracking, which the role writes as a value, through the class. "Match body" comes last, so
// it wins over the three when it's on: the body's 16px and 1.75 through its tokens, and its
// -0.0075em and 360, the same values the body role holds (those two aren't runtime variables).
const lede = [
  ...LSIZES.filter((o) => o.id !== LSIZE.fallback).map((o) => wide(`${on(LSIZE, o.id)} { --lede-size: ${rem(Number(o.id))}; }`)),
  ...LLHS.filter((o) => o.id !== LLH.fallback).map((o) => wide(`${on(LLH, o.id)} { --lede-leading: ${o.id}; }`)),
  ...LTRACKS.filter((o) => o.id !== LTRACK.fallback).map((o) => wide(`${on(LTRACK, o.id)} .text-lede { letter-spacing: ${o.id}em; }`)),
  wide(`${on(LBODY_KEY, "on")} { --lede-size: var(--text-body); --lede-leading: var(--text-body--line-height); }
  ${on(LBODY_KEY, "on")} .text-lede { letter-spacing: -0.0075em; font-weight: 360; }`),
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

export const overrideCss = [...side, ...headline, ...lede, panel].join("\n");

// Runs inline before paint: puts each valid ?param= that isn't the current value on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var K=${JSON.stringify(KEYS.map((k) => [k.param, k.attr, k.fallback, k.ids]))};
for(var i=0;i<K.length;i++){var v=q.get(K[i][0]);if(v&&v!==K[i][2]&&K[i][3].indexOf(v)>-1)d.setAttribute(K[i][1],v)}
})()`;
