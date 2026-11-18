// PROTOTYPE (2026-11-18): reads the rendered headline for the review panel, in the page and in
// its measuring copies (they call window.__reviewMeasure). Delete with the rest of ./review.

export type Here = {
  width: number;
  side: boolean; // the chart beside the header, not under it
  headlinePx: number;
  headlineLines: number;
  headlineHeight: number; // the h1's box, in px
  ledePx: number;
  tracking: string; // the h1's letter spacing, in em
  lineHeight: number; // the h1's line height, as a ratio
  chartTop: number; // where the chart starts, from the top of the page
  notesTop: number; // where "What it shows" starts, from the top of the page
};

// Where the browser put an element's first or last baseline: a zero-size inline-block sits
// on it, and comes out again before anything paints.
function baseline(el: Element, which: "first" | "last") {
  const mark = document.createElement("span");
  mark.style.display = "inline-block";
  if (which === "first") el.prepend(mark);
  else el.append(mark);
  const y = mark.getBoundingClientRect().bottom;
  mark.remove();
  return y;
}

const round = (n: number, places = 1) => Math.round(n * 10 ** places) / 10 ** places;

export function measure(): Here {
  const h1 = document.querySelector("h1")!;
  const lede = h1.nextElementSibling!;
  const figure = document.querySelector("figure")!;
  const notes = document.querySelector("section")!;
  const cs = getComputedStyle(h1);
  const size = parseFloat(cs.fontSize);
  const lh = parseFloat(cs.lineHeight);
  return {
    width: window.innerWidth,
    side: figure.getBoundingClientRect().top < lede.getBoundingClientRect().bottom,
    headlinePx: round(size, 2),
    headlineLines: Math.round((baseline(h1, "last") - baseline(h1, "first")) / lh) + 1,
    headlineHeight: round(h1.getBoundingClientRect().height),
    ledePx: round(parseFloat(getComputedStyle(lede).fontSize), 2),
    // Zero letter spacing computes to "normal".
    tracking: `${cs.letterSpacing === "normal" ? 0 : round(parseFloat(cs.letterSpacing) / size, 4)}`,
    lineHeight: round(lh / size, 3),
    chartTop: round(figure.getBoundingClientRect().top + window.scrollY),
    notesTop: round(notes.getBoundingClientRect().top + window.scrollY),
  };
}
