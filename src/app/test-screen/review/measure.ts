// PROTOTYPE (2026-11-18): reads the rendered page for the review panel's "Here" line, and
// for the script that filled ./measured.ts (it calls window.__reviewMeasure). Delete with
// the rest of ./review.

export type Line = { text: string; width: number };

export type Here = {
  width: number;
  side: boolean;
  headline: Line[];
  lede: Line[];
  notes: Line[][]; // each claim's and limit's lines, in page order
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
  // Side by side when the chart starts right of the headline instead of under the header.
  const side = figure.getBoundingClientRect().top < lede.getBoundingClientRect().bottom;
  return {
    width: window.innerWidth,
    side,
    headline: lines(h1),
    lede: lines(lede),
    notes: [...document.querySelectorAll("section li p")].map(lines),
  };
}

// Characters on a note's full lines: every line but each note's last, which ends where the
// sentence does. Spaces count; the space a line breaks at doesn't.
export function perLine(notes: Line[][]) {
  const full = notes.flatMap((n) => n.slice(0, -1).map((l) => l.text.length));
  return full.length ? { min: Math.min(...full), max: Math.max(...full) } : null;
}
