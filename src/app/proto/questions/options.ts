// PROTOTYPE (2026-11-22): /proto/questions, the panel's controls (Panel.tsx), each kept in the
// URL. Delete src/app/proto with the prototype.
// - gap: the question block's two gaps, heading → choices and choices → best-guess line,
//   together. 16px today (spacing 4). A pick that wouldn't fit the page at 1280 × 800 without
//   scrolling narrows the column from 1024px (stepper, chart and question together, so their
//   edges stay lined up), just enough to fit there: see FIT.
// - dweight: a done step's "Question N" label (not the current one), in ink. Its color stays
//   ink (Adi, 2026-11-22).
// - done (a switch): previews a done step from the start, by opening on question 2 with
//   question 1 answered with its best guess (Questions.tsx).
import type { Line, PanelControl, PanelSwitch } from "./panel/Panel";

export const PREFIX = "q";
export const TITLE = "Questions";

const GAPS = [
  { value: "16", token: "spacing 4 (gap-4)" },
  { value: "18", token: "spacing 4.5 (gap-4.5)" },
  { value: "20", token: "spacing 5 (gap-5)" },
  { value: "24", token: "spacing 6 (gap-6)" },
  { value: "28", token: "no step between 24 and 32: needs a new one" },
];

// FIT: measured in Chromium at 1280 × 800, 2026-11-22. At the 620 column (chart 620 × 443) a
// gap of 18 overflowed by 1, 20 by 5, 24 by 13 and 28 by 21 (the page's 48 of bottom padding included).
// The chart is 1.4 times as wide as tall, so the column narrows by 1.4 times the overflow,
// from 1024px (a pick applies at 1440 × 900 too). null keeps 620 (max-w-lede).
export const FIT: Record<string, { column: number | null; chart: string }> = {
  "16": { column: null, chart: "fits; column and chart 620 wide (chart 443 tall)" },
  "18": { column: 618, chart: "column and chart narrowed to 618 (chart 441 tall) to fit" },
  "20": { column: 612, chart: "column and chart narrowed to 612 (chart 437 tall) to fit" },
  "24": { column: 601, chart: "column and chart narrowed to 601 (chart 429 tall) to fit" },
  "28": { column: 590, chart: "column and chart narrowed to 590 (chart 421 tall) to fit" },
};

// Wide steps: at 12px the whole of 460-560 moved "Question 1" by about 0.4px. The font's
// weight axis runs 200-700.
const WEIGHTS = ["400", "460", "510", "560", "620", "700"];
const WEIGHT_NOTE: Record<string, string> = {
  "400": "Under text-label's 460: no role uses it",
  "460": "text-label's own weight (the upcoming labels')",
  "510": "PROPOSED today, the current label's weight",
  "560": "No role uses it",
  "620": "Heavier than the headings (600): no role uses it",
  "700": "The font's heaviest; no role uses it",
};

const gapLines = (v: string): Line[] => {
  const g = GAPS.find((x) => x.value === v)!;
  const fit = FIT[v];
  return [
    { text: `Token: ${g.token}`, ...(v === "28" ? { level: "edge" as const } : {}) },
    ...(fit ? [{ text: `1280 × 800: ${fit.chart}` }] : []),
  ];
};

export const CONTROLS: PanelControl[] = [
  {
    id: "gap",
    label: "Question block gaps",
    today: "16",
    options: GAPS.map((g) => ({ value: g.value, label: `${g.value}px` })),
    lines: { deps: ["gap"], table: Object.fromEntries(GAPS.map((g) => [g.value, gapLines(g.value)])) },
  },
  {
    id: "dweight",
    label: "Done label weight",
    today: "510",
    options: WEIGHTS.map((w) => ({ value: w, label: w })),
    lines: { deps: ["dweight"], table: Object.fromEntries(WEIGHTS.map((w) => [w, [{ text: WEIGHT_NOTE[w] }]])) },
  },
];

export const SWITCHES: PanelSwitch[] = [{ id: "done", label: "Preview a done step (open on question 2)" }];
export const SWITCH_IDS = SWITCHES.map((s) => s.id);

// Picks only, unlayered, so they beat the utilities. Sizes in rem, 16px to the rem.
export function css() {
  const pick = `:root[data-${PREFIX}-view="picks"]`;
  const rules: string[] = [];
  for (const g of GAPS.filter((x) => x.value !== "16")) {
    rules.push(`${pick}[data-${PREFIX}-gap="${g.value}"] .proto-qblock { row-gap: ${Number(g.value) / 16}rem; }`);
    const fit = FIT[g.value];
    if (fit?.column)
      rules.push(`@media (min-width: 64rem) { ${pick}[data-${PREFIX}-gap="${g.value}"] .proto-col { max-width: ${fit.column / 16}rem; } }`);
  }
  for (const w of WEIGHTS.filter((x) => x !== "510")) rules.push(`${pick}[data-${PREFIX}-dweight="${w}"] .proto-label-done { font-weight: ${w}; }`);
  return rules.join("\n");
}
