// Adi's headline rules (2026-11-30, docs/decisions/reading.md), as far as code can check them: a
// reading's headline field is two parts, the headline (its first sentence) and the subheading (the
// rest), and at 1440 each runs two to three lines in the reading header's 602px column; every
// number in them is already in the reading's claims, evidence labels, limits, chart title or
// printed time range.
// Whether they read like an editorial headline and standfirst is for a person, not this.
//
// Lines are counted by wrapping the text with the faces' own advance widths
// (headline-metrics.json, written by scripts/headline-metrics.mjs from the app's font files): the
// headline in Stack Sans Headline at 28px, the subheading in Stack Sans Text at 16px. That matched
// the browser's own count for all 18 stored and reworked Recreated headlines and subheadings when
// it was written. On screen the headline drops its final period (dropFinalPeriod), so it's
// measured without it.
import { dropFinalPeriod, splitFirstSentence } from "@/components/ui/headline";
import type { ChartReading } from "./contract";
import metrics from "./headline-metrics.json";

/** The reading header's column at 1440 (ReadingHeader, layout "side"). */
export const HEADER_COLUMN_1440 = 602;
const SIZE = { headline: 28, subheading: 16 } as const;
export const LINES = { min: 2, max: 3 } as const;

/** How many lines a headline or subheading wraps to at 1440. */
export function linesAt1440(text: string, role: "headline" | "subheading"): number {
  const m = metrics.roles[role];
  const size = SIZE[role];
  const width = (s: string) => [...s].reduce((sum, c) => sum + ((m.widths[c as keyof typeof m.widths] ?? 0.6) + m.tracking) * size, 0);
  const space = width(" ");
  let lines = 1;
  let line = 0;
  for (const word of text.split(" ")) {
    const w = width(word);
    if (line === 0) line = w;
    else if (line + space + w <= HEADER_COLUMN_1440) line += space + w;
    else {
      lines++;
      line = w;
    }
  }
  return lines;
}

/** The numbers a text states: "$14,230", "3.5%", "2026". */
export const numbersIn = (text: string) => text.match(/\$?\d+(?:,\d{3})*(?:\.\d+)?%?/g) ?? [];

export type HeadlineFit = {
  ok: boolean;
  headlineLines: number;
  /** 0 when there's no subheading. */
  subheadingLines: number;
  /** What breaks the rules, in plain words; empty when ok. */
  problems: string[];
};

/** Checks a reading's headline against Adi's rules (above). */
export function headlineFit(reading: Pick<ChartReading, "headline" | "claims" | "limits" | "chart">): HeadlineFit {
  const [headline, subheading] = splitFirstSentence(reading.headline.trim());
  const problems: string[] = [];
  const headlineLines = headline ? linesAt1440(dropFinalPeriod(headline), "headline") : 0;
  const subheadingLines = subheading ? linesAt1440(subheading, "subheading") : 0;
  if (!headline) problems.push("no headline");
  else if (headlineLines < LINES.min || headlineLines > LINES.max) problems.push(`the headline is ${headlineLines} lines at 1440`);
  if (!subheading) problems.push("no subheading");
  else if (subheadingLines < LINES.min || subheadingLines > LINES.max) problems.push(`the subheading is ${subheadingLines} lines at 1440`);
  const source = [
    reading.chart.title,
    reading.chart.timeRange,
    ...reading.claims.flatMap((c) => [c.text, ...c.evidence.map((e) => e.label)]),
    ...reading.limits.map((l) => l.text),
  ].join(" ");
  const missing = numbersIn(reading.headline).filter((n) => !source.includes(n));
  if (missing.length > 0) problems.push(`numbers not in the claims or limits: ${[...new Set(missing)].join(", ")}`);
  return { ok: problems.length === 0, headlineLines, subheadingLines, problems };
}
