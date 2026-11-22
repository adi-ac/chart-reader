// PROTOTYPE (2026-11-22): /proto/questions, the chart-edge picker. The edge is drawn over the
// wash (Questions.tsx, .proto-chart-edge in questions.css) at #181818 and one of six
// opacities, two points apart so each step shows on a 0.5px hairline, the same in both
// modes. Today on this page: 16%. The image's own chart-edge (12%) is switched off on this
// page, so it doesn't add to this one under the wash; the reading screen's stays 12%.
// Delete src/app/proto with the prototype.
import { over, toSrgb, wcagRatio } from "@/lib/color/oklch";
import type { Line, PanelControl } from "./panel/Panel";

export const PREFIX = "qe";
export const TITLE = "Chart edge";
const OPACITIES = ["6", "8", "10", "12", "14", "16"];

// The edge sits inside the image, so it's #181818 at that opacity over the chart's white;
// it's measured against the page around the chart.
const ink = toSrgb(0.209, 0, 0);
const white = toSrgb(1, 0, 0);
const lightPage = toSrgb(0.99, 0, 0);
const darkPage = toSrgb(0.185, 0, 0);
const hex = (rgb: number[]) =>
  "#" + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();

function lines(v: string): Line[] {
  const edge = over(ink, Number(v) / 100, white);
  return [
    { text: `Over the chart's white: ${hex(edge)}` },
    { text: `Light page: ${wcagRatio(edge, lightPage).toFixed(2)}:1 · dark page: ${wcagRatio(edge, darkPage).toFixed(1)}:1` },
  ];
}

export const CONTROLS: PanelControl[] = [
  {
    id: "edge",
    label: "Chart edge over the wash",
    today: "16",
    options: OPACITIES.map((v) => ({ value: v, label: `${v}%` })),
    lines: { deps: ["edge"], table: Object.fromEntries(OPACITIES.map((v) => [v, lines(v)])) },
  },
];

// Picks only: Today keeps questions.css's 16%. Unlayered, after questions.css in the page.
export function css() {
  return OPACITIES.map(
    (v) =>
      // design-lint-allow: the picker's candidate values, PROPOSED, prototype only
      `:root[data-${PREFIX}-view="picks"][data-${PREFIX}-edge="${v}"] { --proto-chart-edge: oklch(0.209 0 0 / ${Number(v) / 100}); }`,
  ).join("\n");
}
