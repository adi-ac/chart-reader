// PROTOTYPE (2026-11-18): reads the rendered page for the review panel's "Here" line, and
// for the script that filled ./measured.ts (it calls window.__reviewMeasure). Delete with
// the rest of ./review.

export type Line = { text: string; width: number };

export type Here = {
  width: number;
  side: boolean;
  headlinePx: number;
  headlineLines: number;
  headlineHeight: number; // the h1's box, in px
  ledeChars: number[]; // characters on each of the subheading's lines
  notesTop: number; // where "What it shows" starts, from the top of the page, in px
  chartWidth: number;
};

// Each rendered line of an element's text, with its words and how far it reaches from the
// element's left edge, from where each character lands. The space a line breaks at doesn't
// count.
export function lines(el: Element): Line[] {
  const out: Line[] = [];
  const left = el.getBoundingClientRect().left;
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let top: number | null = null;
  let text = "";
  let right = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const s = node.textContent ?? "";
    for (let i = 0; i < s.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getClientRects()[0];
      if (!rect || rect.width === 0) continue;
      if (top !== null && rect.top - top > rect.height / 2) {
        out.push({ text: text.trim(), width: Math.round(right - left) });
        text = "";
        right = 0;
      }
      if (text === "") top = rect.top;
      text += s[i];
      right = Math.max(right, rect.right);
    }
  }
  if (text) out.push({ text: text.trim(), width: Math.round(right - left) });
  return out;
}

export function measure(): Here {
  const h1 = document.querySelector("h1")!;
  const lede = h1.nextElementSibling!;
  const figure = document.querySelector("figure")!;
  const notes = document.querySelector("section")!;
  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    width: window.innerWidth,
    // Side by side when the chart starts beside the subheading instead of under the header.
    side: figure.getBoundingClientRect().top < lede.getBoundingClientRect().bottom,
    headlinePx: round(parseFloat(getComputedStyle(h1).fontSize)),
    headlineLines: lines(h1).length,
    headlineHeight: round(h1.getBoundingClientRect().height),
    ledeChars: lines(lede).map((l) => l.text.length),
    notesTop: round(notes.getBoundingClientRect().top + window.scrollY),
    chartWidth: Math.round(figure.getBoundingClientRect().width),
  };
}
