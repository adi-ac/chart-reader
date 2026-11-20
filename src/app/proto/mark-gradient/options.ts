// PROTOTYPE (2026-11-20): /proto/mark-gradient. The active mark pastels (mark-pair-1 to 4),
// on chart marks and list markers, as a top-to-bottom gradient: lighter at the top, darker at
// the bottom, centered on today's color with the same hue and share. One control, the spread
// in L. The pastels are fixed in both modes (they sit on the chart image), so this applies in
// both. Every value is from palette.ts's tone(), in sRGB and P3. Delete with the rest of
// src/app/proto/mark-gradient.
import { apcaLc, tone, wcagRatio } from "@/lib/color/oklch";
import { ramps, tokens, value } from "@/lib/color/palette";
import { bothModes } from "../_shared/css";
import type { PanelControl } from "../_shared/Panel";

export const PREFIX = "mg";
export const TITLE = "Mark gradient";
const SPREADS = [0, 0.01, 0.015, 0.02, 0.03];
const PAIRS = [1, 2, 3, 4] as const;
const ink = value("mark-ink", "light").rgb;

const ends = (n: number, d: number) => {
  const s = tokens[`mark-pair-${n}`];
  const r = ramps[s.ramp];
  return { name: s.ramp, L: s.L, top: tone(s.L + d, r.H, r.share), bottom: tone(s.L - d, r.H, r.share) };
};

export const CONTROLS: PanelControl[] = [
  {
    id: "spread",
    label: "Spread in L",
    today: "0",
    options: SPREADS.map((d) => ({ value: String(d), label: d === 0 ? "none (flat)" : `±${d}` })),
    lines: {
      deps: ["spread"],
      table: Object.fromEntries(
        SPREADS.map((d) => [
          String(d),
          PAIRS.map((n) => {
            const e = ends(n, d);
            const name = e.name[0].toUpperCase() + e.name.slice(1);
            return {
              text: `${name}: L ${(e.L + d).toFixed(3)} → ${(e.L - d).toFixed(3)}, ink on the bottom ${wcagRatio(ink, e.bottom.rgb).toFixed(2)}:1 · Lc ${apcaLc(ink, e.bottom.rgb).toFixed(1)}`,
            };
          }),
        ]),
      ),
    },
  },
];

export function css() {
  return SPREADS.filter((d) => d !== 0)
    .flatMap((d) =>
      PAIRS.map((n) => {
        const e = ends(n, d);
        return bothModes(
          `:root[data-${PREFIX}-view="picks"][data-${PREFIX}-spread="${d}"] .bg-mark-pair-${n}`,
          (g) => `background-image: linear-gradient(to bottom in oklab, ${g === "p3" ? e.top.p3 : e.top.srgb}, ${g === "p3" ? e.bottom.p3 : e.bottom.srgb});`,
        );
      }),
    )
    .join("\n");
}
