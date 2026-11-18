// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decisions are written down. The real tokens are unchanged, and no color changes.
//
// Choices in the URL and on <html> as data-review-*. The headline from 640px (40rem):
//   ?dsize=   its size at 1280px and up: 24 to 29px (29 now)
//   ?dstart=  its size at 640px, where the tablet range starts: 23 to 26px, or 27.35 (now).
//             From 640 the size runs in a straight line to ?dsize= at 1280. Below 27.35 the
//             phone curve's top follows it, so nothing jumps at 639/640: the phone headline
//             still starts at 22px at 360 and now ends at the picked size at 640.
//   ?dtrack=  its letter spacing: -0.025 to 0em (-0.01 now)
//   ?dlh=     its line height: 1.30 (now) to 1.44
//   ?headline= the headline's words: the ferry's or two real headlines from the eval runs
// Phones change only through the curve's top, and only when ?dstart= is below 27.35. The
// current value of each is its fallback and leaves the URL clean.

// short: the button's words on a phone, where a row has to fit 264px.
export type Option = { id: string; label: string; short?: string };

const opts = (ids: string[]) => ids.map((id) => ({ id, label: id }));
export const DSIZES = opts(["24", "25", "26", "27", "28", "29"]);
export const DSTARTS = opts(["23", "24", "25", "26", "27.35"]);
export const DTRACKS = opts(["-0.025", "-0.02", "-0.015", "-0.01", "-0.005", "0"]);
export const DLHS = opts(["1.30", "1.32", "1.34", "1.36", "1.38", "1.40", "1.42", "1.44"]);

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

export const DSIZE = key("dsize", "29", DSIZES);
export const DSTART = key("dstart", "27.35", DSTARTS);
export const DTRACK = key("dtrack", "-0.01", DTRACKS);
export const DLH = key("dlh", "1.30", DLHS);
export const HEADLINE_TEXT = key("headline", "ferry", HEADLINE_TEXTS);
export const KEYS = [DSIZE, DSTART, DTRACK, DLH, HEADLINE_TEXT];

// The sizes in px. "27.35" is today's 1.70926rem exactly; the phone curve starts at 22px at
// 360px (1.375rem) in every case.
const PHONE_START = 22;
export const startPx = (id: string) => (id === "27.35" ? 1.70926 * 16 : Number(id));

// The headline's size at a window width for a pick, as the CSS below computes it: the phone
// curve under 640 (22px at 360 to the 640 size, flat below 360), then a straight line from
// the 640 size to the 1280 size, flat from 1280.
export function sizeAt(width: number, start: string, desktop: string) {
  const s = startPx(start);
  if (width < 640) {
    const w = Math.max(width, 360);
    return PHONE_START + ((s - PHONE_START) * (w - 360)) / 280;
  }
  const d = Number(desktop);
  const w = Math.min(width, 1280);
  return s + ((d - s) * (w - 640)) / 640;
}

const rem = (px: number) => `${+(px / 16).toFixed(5)}rem`;
// A line through (w1, s1) and (w2, s2), held between the two sizes, as a CSS clamp.
function line(w1: number, s1: number, w2: number, s2: number) {
  const slope = (s2 - s1) / (w2 - w1);
  const base = s1 - slope * w1;
  const sign = slope < 0 ? "-" : "+";
  return `clamp(${rem(Math.min(s1, s2))}, ${rem(base)} ${sign} ${+Math.abs(slope * 100).toFixed(5)}vw, ${rem(Math.max(s1, s2))})`;
}

// One selector for a pair of picks: a pick's fallback is the absence of its attribute.
const pick = (k: Key, id: string) => (id === k.fallback ? `:not([${k.attr}])` : `[${k.attr}="${id}"]`);
const on = (k: Key, id: string) => `:root${pick(k, id)}`;
const phone = (rules: string) => `@media (width < 40rem) { ${rules} }`;
const wide = (rules: string) => `@media (width >= 40rem) { ${rules} }`;

// The role reads --display-size and --display-leading, which these set over the base layer's
// values; its letter spacing is a value in the role, so that one goes on the h1 itself.
const headline = [
  // The phone curve's top, for each tablet start below today's.
  ...DSTARTS.filter((o) => o.id !== DSTART.fallback).map((o) =>
    phone(`${on(DSTART, o.id)} { --display-size: ${line(360, PHONE_START, 640, startPx(o.id))}; }`),
  ),
  // From 640px: every pair of 640 and 1280 sizes but today's.
  ...DSTARTS.flatMap((s) =>
    DSIZES.filter((d) => !(s.id === DSTART.fallback && d.id === DSIZE.fallback)).map((d) =>
      wide(`:root${pick(DSTART, s.id)}${pick(DSIZE, d.id)} { --display-size: ${line(640, startPx(s.id), 1280, Number(d.id))}; }`),
    ),
  ),
  ...DTRACKS.filter((o) => o.id !== DTRACK.fallback).map((o) =>
    wide(`${on(DTRACK, o.id)} header:has(> h1) > h1 { letter-spacing: ${o.id}em; }`),
  ),
  ...DLHS.filter((o) => o.id !== DLH.fallback).map((o) => wide(`${on(DLH, o.id)} { --display-leading: ${o.id}; }`)),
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
