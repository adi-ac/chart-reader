// PROTOTYPE (2026-11-18): reads the rendered page for the review panel, in the page and in
// its measuring copies (they call window.__reviewMeasure). Delete with the rest of ./review.

export type Here = {
  width: number;
  navBottom: number; // the header row's bottom edge, from the top of the page
  switchBottom: number; // the theme switch's bottom edge
  wordmarkBottom: number; // the wordmark's baseline (it's trimmed to its capitals)
  overlineTop: number; // the overline's box
  overlineCap: number; // the top of the overline's capitals
  headlineTop: number;
  chartTop: number;
  barHeight: number; // the action bar: its line, the padding and the buttons
  barAbove: number; // the padding above the buttons
  barBelow: number; // the padding under them
};

let canvas: HTMLCanvasElement | null = null;

// The capitals' height in an element's font, measured at 1000px and scaled down, since the
// canvas rounds its metrics to whole pixels.
function capHeight(el: Element) {
  const cs = getComputedStyle(el);
  canvas ??= document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  // design-lint-allow: a canvas measuring size, not a style
  ctx.font = `${cs.fontWeight} 1000px ${cs.fontFamily}`;
  return (ctx.measureText("H").actualBoundingBoxAscent * parseFloat(cs.fontSize)) / 1000;
}

// Where the browser put an element's first baseline: a zero-size inline-block sits on it,
// and comes out again before anything paints.
function firstBaseline(el: Element) {
  const mark = document.createElement("span");
  mark.style.display = "inline-block";
  el.prepend(mark);
  const y = mark.getBoundingClientRect().bottom;
  mark.remove();
  return y;
}

const round = (n: number) => Math.round(n * 10) / 10;

export function measure(): Here {
  const y = window.scrollY;
  const nav = document.querySelector("header")!;
  const wordmark = nav.querySelector(".text-box-cap")!;
  const pill = nav.lastElementChild!;
  const h1 = document.querySelector("main h1")!;
  const overline = h1.previousElementSibling!;
  // design-lint-allow: a selector, not a value
  const bar = document.querySelector('.hairline-above > [role="group"]')!;
  const barBox = bar.parentElement!.getBoundingClientRect();
  const cs = getComputedStyle(bar);
  return {
    width: window.innerWidth,
    navBottom: round(nav.getBoundingClientRect().bottom + y),
    switchBottom: round(pill.getBoundingClientRect().bottom + y),
    wordmarkBottom: round(wordmark.getBoundingClientRect().bottom + y),
    overlineTop: round(overline.getBoundingClientRect().top + y),
    overlineCap: round(firstBaseline(overline) - capHeight(overline) + y),
    headlineTop: round(h1.getBoundingClientRect().top + y),
    chartTop: round(document.querySelector("figure")!.getBoundingClientRect().top + y),
    barHeight: round(barBox.height),
    barAbove: round(parseFloat(cs.paddingTop)),
    barBelow: round(parseFloat(cs.paddingBottom)),
  };
}
