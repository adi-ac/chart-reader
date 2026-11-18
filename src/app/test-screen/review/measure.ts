// PROTOTYPE (2026-11-18): reads the rendered header for the review panel, in the page and in
// its measuring copies (they call window.__reviewMeasure). Delete with the rest of ./review.

export type Here = {
  width: number;
  side: boolean; // the chart beside the header, not under it
  trimmed: boolean; // text-box trim applied (picked, and the browser supports it)
  ohBox: number; // overline → headline, box to box: the gap as set, in px
  ohVisible: number; // the overline's baseline → the top of the headline's capitals
  hsBox: number;
  hsVisible: number; // the headline's last baseline → the top of the subheading's capitals
  ohInner: number; // the space inside the two line boxes: ohVisible − ohBox
  hsInner: number;
  headerHeight: number;
  chartTop: number; // from the top of the page
  notesTop: number;
  headlineLines: number;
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

const round = (n: number) => Math.round(n * 10) / 10;

export function measure(): Here {
  const h1 = document.querySelector("h1")!;
  const header = h1.parentElement!;
  const overline = h1.previousElementSibling!;
  const lede = h1.nextElementSibling!;
  const figure = document.querySelector("figure")!;
  const notes = document.querySelector("section")!;
  const [o, h, l] = [overline, h1, lede].map((el) => el.getBoundingClientRect());
  // The top of the capitals and the baseline, as the browser laid them out. Trimmed (text-box:
  // trim-both cap alphabetic), the boxes' edges are those lines, so the gap as set is the
  // visible gap.
  const overlineBase = baseline(overline, "last");
  const headlineCap = baseline(h1, "first") - capHeight(h1);
  const headlineBase = baseline(h1, "last");
  const ledeCap = baseline(lede, "first") - capHeight(lede);
  const trimmed = getComputedStyle(h1).getPropertyValue("text-box-trim") === "trim-both";
  const ohBox = h.top - o.bottom;
  const hsBox = l.top - h.bottom;
  const ohVisible = headlineCap - overlineBase;
  const hsVisible = ledeCap - headlineBase;
  const lineHeight = parseFloat(getComputedStyle(h1).lineHeight);
  return {
    width: window.innerWidth,
    side: figure.getBoundingClientRect().top < l.bottom,
    trimmed,
    ohBox: round(ohBox),
    ohVisible: round(ohVisible),
    hsBox: round(hsBox),
    hsVisible: round(hsVisible),
    ohInner: round(ohVisible - ohBox),
    hsInner: round(hsVisible - hsBox),
    headerHeight: round(header.getBoundingClientRect().height),
    chartTop: round(figure.getBoundingClientRect().top + window.scrollY),
    notesTop: round(notes.getBoundingClientRect().top + window.scrollY),
    // From the first baseline to the last, which trimming doesn't move.
    headlineLines: Math.round((headlineBase - baseline(h1, "first")) / lineHeight) + 1,
  };
}
