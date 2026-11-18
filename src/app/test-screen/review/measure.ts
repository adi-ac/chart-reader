// PROTOTYPE (2026-11-18): reads the rendered page for the review panel's "Here" line, and
// for the script that filled ./measured.ts (it calls window.__reviewMeasure). Delete with
// the rest of ./review.

export type Line = { text: string; width: number };

export type Here = {
  width: number;
  side: boolean;
  headline: Line[];
  wordmark: number; // the wordmark's width, in px
  overline: Line[]; // the page overline's lines
  // Each section header: its title's lines, its count's lines, and the space between the
  // title's last character and the count's first, in px.
  sections: { title: Line[]; count: Line[]; gap: number }[];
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
  const wordmark = document.querySelector(".text-wordmark")!;
  const overline = h1.previousElementSibling!;
  const sections = [...document.querySelectorAll("section > header")].map((header) => {
    const [title, count] = [...header.children];
    const t = lines(title);
    const c = count ? lines(count) : [];
    // The title's lines are measured from its own left edge; the count's from the header's.
    const titleRight = title.getBoundingClientRect().left + Math.max(0, ...t.map((l) => l.width));
    const gap = count ? Math.round(count.getBoundingClientRect().left - titleRight) : 0;
    return { title: t, count: c, gap };
  });
  return {
    width: window.innerWidth,
    side,
    headline: lines(h1),
    wordmark: Math.round(wordmark.getBoundingClientRect().width * 10) / 10,
    overline: lines(overline),
    sections,
  };
}
