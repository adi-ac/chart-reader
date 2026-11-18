// PROTOTYPE (2026-11-18): the /test-screen review options, applied as page-level overrides
// until Adi picks. Only src/app/test-screen imports this; delete the review folder once the
// decision is written down. The real tokens are unchanged.
//
// A faint stroke around the chart image (?stroke=). Today the chart has none
// (docs/decisions/surfaces.md). The stroke is an outline pulled inside the image's edge, so
// the chart keeps its size and the marks their places, and it follows the 8px radius. It's
// the hairline's width: 1px, 0.5px on dense screens.
//
// It's the same in both modes. It's drawn on the chart image, which doesn't change with the
// theme, so like the chart marks it keeps one value: the light-mode line, or ink (#181818,
// the marks' ink) at a share. Following the theme instead would turn the line near-black on
// the white chart in dark mode (13.6:1) and the ink near-white (1.01 to 1.04:1, invisible).
import { over, toSrgb, wcagRatio } from "@/lib/color/oklch";

export const STROKE_PARAM = "stroke";

// L is the color's OKLCH lightness (all neutral), alpha its share over the chart.
export const STROKES = [
  { id: "none", label: "None", L: 0, alpha: 0 },
  { id: "line", label: "Line", L: 0.9, alpha: 1 },
  { id: "8", label: "Ink 8%", L: 0.209, alpha: 0.08 },
  { id: "12", label: "Ink 12%", L: 0.209, alpha: 0.12 },
  { id: "16", label: "Ink 16%", L: 0.209, alpha: 0.16 },
  { id: "24", label: "Ink 24%", L: 0.209, alpha: 0.24 },
] as const;

export type Stroke = (typeof STROKES)[number];

// Contrast of the drawn stroke (its color over the chart's white) against the chart's white,
// and against the page around the chart in each mode (page: L 0.985 light, 0.185 dark).
const gray = (L: number) => toSrgb(L, 0, 0);
const WHITE = gray(1);
export const PAGE = { light: gray(0.985), dark: gray(0.185) };
const drawn = (s: Stroke) => over(gray(s.L), s.alpha, WHITE);
export const onChart = (s: Stroke) => wcagRatio(drawn(s), WHITE);
export const onPage = (s: Stroke, mode: keyof typeof PAGE) => wcagRatio(drawn(s), PAGE[mode]);
// The chart's own white against the page, with no stroke.
export const chartOnPage = (mode: keyof typeof PAGE) => wcagRatio(WHITE, PAGE[mode]);

const color = (s: Stroke) =>
  s.id === "line"
    ? // design-lint-allow: the light-mode line token, pinned so dark mode draws the same pixels on the chart
      "oklch(0.9 0 0)"
    : `color-mix(in srgb, var(--color-mark-ink) ${s.alpha * 100}%, transparent)`;

// Unlayered, so they beat the utilities. On the image itself, so the marks stay above it.
const strokeRules = STROKES.slice(1)
  .map(
    (s) =>
      `:root[data-review-stroke="${s.id}"] figure img { outline: var(--line-hairline) solid ${color(s)}; outline-offset: calc(var(--line-hairline) * -1); }`,
  )
  .join("\n");

// The panel's own chrome, from the tokens: a raised surface like the floating pills.
const panelRules = `.review-panel { padding: var(--spacing-2) var(--spacing-3); border-radius: var(--radius-highlight); background: var(--color-surface); box-shadow: var(--shadow-nav); }`;

export const overrideCss = `${strokeRules}\n${panelRules}`;

// Runs inline before paint: puts ?stroke= on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var v=q.get(${JSON.stringify(STROKE_PARAM)});if(${JSON.stringify(STROKES.map((s) => s.id))}.indexOf(v)>0)d.setAttribute("data-review-stroke",v);
})()`;
