// PROTOTYPE (2026-11-22): /proto/questions, the panel's controls (Panel.tsx), each kept in the
// URL. Delete src/app/proto with the prototype.
// - dweight: a done step's "Question N" label (not the current one), in ink. Its color stays
//   ink (Adi, 2026-11-22).
// - done (a switch): previews a done step from the start, by opening on question 2 with
//   question 1 answered with its best guess (Questions.tsx).
import type { PanelControl, PanelSwitch } from "./panel/Panel";

export const PREFIX = "q";
export const TITLE = "Questions";

// Wide steps: at 12px the whole of 460-560 moved "Question 1" by about 0.4px. The font's
// weight axis runs 200-700.
const WEIGHTS = ["400", "460", "510", "525", "550", "560", "620", "700"];
const WEIGHT_NOTE: Record<string, string> = {
  "400": "Under text-label's 460: no role uses it",
  "460": "text-label's own weight (the upcoming labels')",
  "510": "PROPOSED today, the current label's weight",
  "525": "No role uses it",
  "550": "No role uses it",
  "560": "No role uses it",
  "620": "Heavier than the headings (600): no role uses it",
  "700": "The font's heaviest; no role uses it",
};

export const CONTROLS: PanelControl[] = [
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

// Picks only, unlayered, so they beat the utilities.
export function css() {
  const pick = `:root[data-${PREFIX}-view="picks"]`;
  const rules: string[] = [];
  for (const w of WEIGHTS.filter((x) => x !== "510")) rules.push(`${pick}[data-${PREFIX}-dweight="${w}"] .proto-label-done { font-weight: ${w}; }`);
  return rules.join("\n");
}
