// PROTOTYPE (2026-11-18): reads the rendered page for the review panel's "Here" line, and
// for the script that filled ./measured.ts (it calls window.__reviewMeasure). Delete with
// the rest of ./review.

export type Here = {
  width: number;
  side: boolean;
  headlinePx: number;
  headlineLines: number;
  chartWidth: number;
  noteWidth: number; // a note's text width, in the first notes column
  perLine: { min: number; max: number } | null; // characters a full line, across every note
  barHeight: number;
};

// Characters on each line of a paragraph, from where each character lands. Spaces count,
// as in the usual measure of a line; the space a line breaks at doesn't.
function lineLengths(p: Element): number[] {
  const lines: number[] = [];
  let top: number | null = null;
  let count = 0;
  const range = document.createRange();
  const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getClientRects()[0];
      if (!rect || rect.width === 0) continue; // the collapsed space a line breaks at
      if (top !== null && rect.top - top > rect.height / 2) {
        lines.push(count);
        count = 0;
      }
      if (top === null || rect.top - top > rect.height / 2) top = rect.top;
      count++;
    }
  }
  if (count) lines.push(count);
  return lines;
}

export function measure(): Here {
  const h1 = document.querySelector("h1")!;
  const h1Style = getComputedStyle(h1);
  const headlineLines = Math.round(h1.getBoundingClientRect().height / parseFloat(h1Style.lineHeight));
  const img = document.querySelector("figure img")!;
  const hero = document.querySelector("[data-review-hero]")!;
  const side = getComputedStyle(hero).display === "grid";
  const notes = [...document.querySelectorAll("section li p")];
  // Full lines only: a note's last line ends where the sentence does.
  const full = notes.flatMap((p) => lineLengths(p).slice(0, -1));
  const bar = document.querySelector('[aria-label="Reading actions"]')!.parentElement!;
  return {
    width: window.innerWidth,
    side,
    headlinePx: Math.round(parseFloat(h1Style.fontSize) * 10) / 10,
    headlineLines,
    chartWidth: Math.round(img.getBoundingClientRect().width),
    noteWidth: Math.round(notes[0].getBoundingClientRect().width),
    perLine: full.length ? { min: Math.min(...full), max: Math.max(...full) } : null,
    barHeight: Math.round(bar.getBoundingClientRect().height),
  };
}
