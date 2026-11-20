// PROTOTYPE (2026-11-20): /proto/desktop-edge. The marks' edge on non-touch devices only,
// under (hover: hover) and (pointer: fine). Two controls, chart marks and list markers
// together:
// - the hover (active, not pinned) edge: 1px today, up to 1.75px;
// - the resting edge: 1px today, up to 1.5px.
// The pinned edge stays 2px. Touch (rest 1px, pinned 1.33px) never changes: every rule here
// sits inside the media query. Mark draws the edge as an SVG stroke twice the edge's width
// (Mark.tsx), so the CSS below sets stroke-width to twice the value. It picks the states by
// Mark's own classes: an active edge has stroke-mark-edge-active, and an active edge that
// isn't pinned keeps stroke-2. Delete with src/app/proto.
import type { Line, PanelControl } from "../_shared/Panel";

export const PREFIX = "de";
export const TITLE = "Desktop edge";
const HOVER = ["1", "1.25", "1.33", "1.5", "1.67", "1.75"];
const REST = ["1", "1.25", "1.33", "1.5"];
const PINNED = 2;
// A chart mark's disc, edge included, grows 1.15x while active; at rest it doesn't.
const CHART_SCALE = 1.15;

const fmt = (n: number) => String(Math.round(n * 100) / 100);
const dp = (css: number) => `1× ${fmt(css)}${Number.isInteger(Math.round(css * 100) / 100) ? " ✓" : ""} · 2× ${fmt(css * 2)}${Number.isInteger(Math.round(css * 200) / 100) ? " ✓" : ""}`;

function hoverLines(h: string, r: string): Line[] {
  const v = Number(h);
  const lines: Line[] = [
    { text: `List markers, device px: ${dp(v)}` },
    { text: `Chart marks (1.15× disc) draw it at ${fmt(v * CHART_SCALE)}: ${dp(v * CHART_SCALE)}` },
  ];
  if (v >= PINNED) lines.push({ level: "fail", text: `Equals or exceeds the ${PINNED}-pixel pinned edge: a click would add nothing` });
  else lines.push({ text: `${fmt(PINNED - v)} under the ${PINNED}-pixel pinned edge (${fmt(PINNED / v)}× hover)` });
  if (Number(r) >= v) lines.push({ level: "edge", text: "As thick as the resting edge or thinner: hover adds no weight, only the pastel and the scale" });
  return lines;
}

function restLines(r: string, h: string): Line[] {
  const v = Number(r);
  const lines: Line[] = [{ text: `Device px (chart marks and list markers, unscaled at rest): ${dp(v)}` }];
  if (v >= Number(h)) lines.push({ level: "edge", text: `At or above the hover edge (${h}px)` });
  return lines;
}

const table = (a: string[], b: string[], f: (x: string, y: string) => Line[]) =>
  Object.fromEntries(a.flatMap((x) => b.map((y) => [`${x}|${y}`, f(x, y)])));

export const CONTROLS: PanelControl[] = [
  {
    id: "hover",
    label: "Hover edge (desktop)",
    today: "1",
    options: HOVER.map((v) => ({ value: v, label: `${v}px` })),
    lines: { deps: ["hover", "rest"], table: table(HOVER, REST, hoverLines) },
  },
  {
    id: "rest",
    label: "Resting edge (desktop)",
    today: "1",
    options: REST.map((v) => ({ value: v, label: `${v}px` })),
    lines: { deps: ["rest", "hover"], table: table(REST, HOVER, restLines) },
  },
];

// Picks only, and only under (hover: hover) and (pointer: fine). Unlayered, so it beats
// Mark's utilities in @layer utilities. Stroke width is twice the edge.
export function css() {
  const pick = `:root[data-${PREFIX}-view="picks"]`;
  const rules: string[] = [];
  for (const v of HOVER.filter((x) => x !== "1"))
    rules.push(`${pick}[data-${PREFIX}-hover="${v}"] .size-mark rect.stroke-mark-edge-active.stroke-2 { stroke-width: ${Number(v) * 2}px; }`);
  for (const v of REST.filter((x) => x !== "1"))
    rules.push(`${pick}[data-${PREFIX}-rest="${v}"] .size-mark rect:not(.stroke-mark-edge-active) { stroke-width: ${Number(v) * 2}px; }`);
  return `@media (hover: hover) and (pointer: fine) {\n${rules.join("\n")}\n}`;
}
