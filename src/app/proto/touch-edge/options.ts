// PROTOTYPE (2026-11-20): /proto/touch-edge. The edge of a pinned (tapped) mark on touch
// screens: --mark-edge-pinned under (hover: none) and (pointer: coarse), 1px today. Desktop
// keeps 2px. Chart marks and list markers read the same token, so they change together.
// "Show on this device" applies the touch value without the media query, so it can be judged
// on a desktop too (click a mark, then move the pointer off it). Delete with src/app/proto.
import type { Line, PanelControl, PanelSwitch } from "../_shared/Panel";

export const PREFIX = "te";
export const TITLE = "Touch edge";
const TODAY = "1";
const EDGES = ["1", "1.25", "1.33", "1.5", "1.67", "1.75", "2"];
// A chart mark's disc, edge included, grows 1.15x while active (Mark.tsx), so its edge is
// drawn at 1.15 times the value. List markers don't grow.
const CHART_SCALE = 1.15;

const fmt = (n: number) => String(Math.round(n * 100) / 100);
const whole = (n: number) => Math.abs(n - Math.round(n)) < 0.005;
const at = (css: number, dpr: number) => {
  const d = css * dpr;
  return `${fmt(d)}${whole(d) ? " ✓" : ""}`;
};

function lines(v: string): Line[] {
  const px = Number(v);
  return [
    { text: `List markers, device px: 2× ${at(px, 2)} · 3× ${at(px, 3)}` },
    // design-lint-allow: a readout in the panel, not a design value
    { text: `Chart marks (1.15× disc) draw it at ${fmt(px * CHART_SCALE)}px: 2× ${at(px * CHART_SCALE, 2)} · 3× ${at(px * CHART_SCALE, 3)}` },
    { text: "Desktop (mouse) keeps its 2-pixel edge whatever this is." },
  ];
}

export const CONTROLS: PanelControl[] = [
  {
    id: "edge",
    label: "Pinned edge on touch",
    today: TODAY,
    options: EDGES.map((v) => ({ value: v, label: `${v}px` })),
    lines: { deps: ["edge"], table: Object.fromEntries(EDGES.map((v) => [v, lines(v)])) },
  },
];

export const SWITCHES: PanelSwitch[] = [
  {
    id: "device",
    label: "Show on this device",
    note: (on) =>
      `This screen is ${typeof window === "undefined" ? "?" : fmt(window.devicePixelRatio)}× and ${
        typeof window !== "undefined" && matchMedia("(hover: none) and (pointer: coarse)").matches
          ? "a touch screen: the value applies anyway"
          : "not a touch screen"
      }${on ? "; applying the touch value here" : ""}.`,
  },
];

// Picks: the chosen value on touch screens, and everywhere while "Show on this device" is on.
// Today with the switch on shows today's touch value (1px) here. Unlayered, so it beats the
// token in @layer base.
export function css() {
  const root = ":root";
  const v = `[data-${PREFIX}-view`;
  const out: string[] = [];
  for (const e of EDGES) {
    const pick = `${root}${v}="picks"][data-${PREFIX}-edge="${e}"]`;
    if (e !== TODAY) out.push(`@media (hover: none) and (pointer: coarse) { ${pick} { --mark-edge-pinned: ${e}px; } }`);
    out.push(`${pick}[data-${PREFIX}-device="on"] { --mark-edge-pinned: ${e}px; }`);
  }
  out.push(`${root}${v}="today"][data-${PREFIX}-device="on"] { --mark-edge-pinned: ${TODAY}px; }`);
  return out.join("\n");
}
