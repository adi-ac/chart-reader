// PROTOTYPE (2026-11-22): /proto/questions, the question heading's size picker. The heading is
// text-heading: 18px today, weight 600 and line height 1.3, which don't change. 16px is on
// the type scale (body's size); 17px and 15px aren't, so picking either needs a new size.
// The readouts are measured (see LINES). Delete src/app/proto with the prototype.
import type { Line, PanelControl } from "./panel/Panel";

export const PREFIX = "qh";
export const TITLE = "Question heading";
const SIZES = ["18", "17", "16", "15"];

// LINES: measured in Chromium on 2026-11-22, not computed here. Heading lines for the three
// questions (fare axis, the 2020 bar, the red line) at 390 and in the 620px column at 1440,
// and the room left under the best-guess line at 1280 × 800 (the same on all three).
const MEASURED: Record<string, { phone: string; column: string; room: string }> = {
  "18": { phone: "1, 2, 1", column: "1, 1, 1", room: "fits, 51 to spare" },
  "17": { phone: "1, 2, 1", column: "1, 1, 1", room: "fits, 53 to spare" },
  "16": { phone: "1, 2, 1", column: "1, 1, 1", room: "fits, 54 to spare" },
  "15": { phone: "1, 2, 1", column: "1, 1, 1", room: "fits, 55 to spare" },
};

function lines(v: string): Line[] {
  const out: Line[] = [];
  if (v === "16") out.push({ text: "On the scale: body's size" });
  else if (v !== "18") out.push({ level: "edge", text: "Not on the type scale: needs a new size" });
  const m = MEASURED[v];
  if (m) {
    out.push({ text: `Lines at 390: ${m.phone} · in the 620 column: ${m.column}` });
    out.push({ text: `1280 × 800: ${m.room}` });
  }
  return out;
}

export const CONTROLS: PanelControl[] = [
  {
    id: "size",
    label: "Question heading size",
    today: "18",
    options: SIZES.map((v) => ({ value: v, label: `${v}px` })),
    lines: { deps: ["size"], table: Object.fromEntries(SIZES.map((v) => [v, lines(v)])) },
  },
];

// Picks only: Today keeps text-heading's 18px. In rem, 16px to the rem.
export function css() {
  return SIZES.filter((v) => v !== "18")
    .map((v) => `:root[data-${PREFIX}-view="picks"][data-${PREFIX}-size="${v}"] .proto-question-heading { font-size: ${Number(v) / 16}rem; }`)
    .join("\n");
}
