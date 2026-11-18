// A headline that is one sentence ends without a period: "The ferry carries about 26,500
// riders a day, more than before its 2020 drop". A headline of two or more sentences keeps
// its punctuation, and a question or exclamation mark is never removed
// (docs/decisions/reading.md, 2026-11-18). ReadingHeader applies it to a string headline.
//
// It errs toward keeping the period: whenever it can't tell whether a period ends a
// sentence, it counts it as one, so the headline reads as more than one sentence and keeps
// its final period. A period kept on a one-sentence headline is a smaller slip than a
// multi-sentence headline missing its last one.
//
// Run the tests: npm run test:ui

// Words whose period is part of the word, not the end of a sentence: "Dec. 2025", "No. 1",
// "Apple Inc.". Compared without the period and without case.
const ABBREVIATIONS = new Set([
  "jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec",
  "mr", "mrs", "ms", "dr", "st", "jr", "sr", "no", "vs", "etc", "approx", "est", "fig",
  "inc", "ltd", "co", "corp", "dept",
]);

// "U.S.", "U.K.", "a.m.", "e.g.": two or more letters, each with its own period.
const INITIALISM = /^(?:[A-Za-z]\.){2,}$/;

// The word that ends at a given position, without opening punctuation, and only its last
// part when a dash or slash joins two: "(U.S." → "U.S.", "Jun.–Oct." → "Oct.".
function wordBefore(text: string, end: number) {
  const start = text.lastIndexOf(" ", end - 1) + 1;
  const word = text.slice(start, end).replace(/^[("'“‘[]+/, "");
  return word.split(/[–—/-]/).pop() ?? word;
}

const isAbbreviation = (word: string) => ABBREVIATIONS.has(word.replace(/\.$/, "").toLowerCase());

// A sentence ends inside the text: ".", "!" or "?", then optional closing quotes or a bracket,
// a space, and the next sentence's start (a capital or a digit, after optional opening
// punctuation). A period inside a number ("$2.50", "33.8%") is never followed by a space,
// so it never matches. A period after a listed abbreviation doesn't count; one after an
// initialism ("U.S.") counts when a capital follows, since "the U.S. Prices rose" can't be
// told from "U.S. Steel rose" without reading it.
// Returns where the first sentence ends (after its closing quotes or bracket), or null.
function firstSentenceEnd(text: string): number | null {
  const breaks = /([.!?])(["'”’)\]]*)\s+["'“‘([]*[A-Z0-9]/g;
  for (let m = breaks.exec(text); m; m = breaks.exec(text)) {
    if (m[1] !== "." || !isAbbreviation(wordBefore(text, m.index + 1))) {
      return m.index + 1 + m[2].length;
    }
  }
  return null;
}

const hasSentenceBreak = (text: string) => firstSentenceEnd(text) !== null;

// Splits text after its first sentence, by the same rule: "The ferry carries… drop. The
// average fare rose…" → ["The ferry carries… drop.", "The average fare rose…"]. Text of one
// sentence comes back whole, with null. The reading screen's subheading is the headline's
// second sentence on (src/lib/reading/screen.ts).
export function splitFirstSentence(text: string): [string, string | null] {
  const end = firstSentenceEnd(text.trimEnd());
  if (end === null) return [text, null];
  return [text.slice(0, end), text.slice(end).trim()];
}

export function dropFinalPeriod(headline: string): string {
  const text = headline.trimEnd();
  // Only a single final period: not "?", "!", an ellipsis ("...", "…"), or a period inside
  // closing quotes.
  if (!text.endsWith(".") || text.endsWith("..")) return headline;
  // The period belongs to the last word: "…in the U.S.", "…from Apple Inc.".
  const last = wordBefore(text, text.length);
  if (INITIALISM.test(last) || isAbbreviation(last)) return headline;
  const body = text.slice(0, -1);
  if (hasSentenceBreak(body)) return headline;
  return body;
}
