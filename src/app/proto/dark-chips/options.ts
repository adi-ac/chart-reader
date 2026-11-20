// PROTOTYPE (2026-11-20): /proto/dark-chips. The Confirmed and Unconfirmed fills in dark mode
// only: lightness (0.255 today, up to 0.33) and share multiplier (0.8 today, up to 1.0), one
// pair of controls per chip. Hue stays. Light mode never changes. Every value is from
// palette.ts's tone(), in sRGB and P3. Delete with the rest of src/app/proto/dark-chips.
import { apcaLc, tone, wcagRatio } from "@/lib/color/oklch";
import { ramps, value } from "@/lib/color/palette";
import { darkOnly } from "../_shared/css";
import type { Line, PanelControl } from "../_shared/Panel";

export const PREFIX = "dc";
export const TITLE = "Dark chips";
const LS = [0.255, 0.27, 0.285, 0.3, 0.315, 0.33];
const KS = [0.8, 0.9, 1];
const TODAY = { L: 0.255, k: 0.8 };
const waiting = value("question", "dark").C;

const chips = [
  { s: "confirmed", label: "Confirmed", ramp: "mint", l: "cl", k: "ck" },
  { s: "unconfirmed", label: "Unconfirmed", ramp: "butter", l: "ul", k: "uk" },
] as const;

const fill = (ramp: "mint" | "butter", L: number, k: number) => tone(L, ramps[ramp].H, ramps[ramp].share * k);

export const CONTROLS: PanelControl[] = chips.flatMap((c) => {
  const text = value(`on-${c.s}`, "dark").rgb;
  const icon = value(`${c.s}-icon`, "dark").rgb;
  return [
    {
      id: c.l,
      label: `${c.label} lightness`,
      today: String(TODAY.L),
      options: LS.map((L) => ({ value: String(L), label: `L ${L}` })),
    },
    {
      id: c.k,
      label: `${c.label} share multiplier`,
      today: String(TODAY.k),
      options: KS.map((k) => ({ value: String(k), label: `×${k}` })),
      lines: {
        deps: [c.l, c.k],
        table: Object.fromEntries(
          LS.flatMap((L) =>
            KS.map((k) => {
              const f = fill(c.ramp, L, k);
              return [
                `${L}|${k}`,
                [
                  { text: `Fill C ${f.C.toFixed(3)} (Waiting ${waiting.toFixed(3)})` },
                  { text: `Chip text ${wcagRatio(text, f.rgb).toFixed(2)}:1 · Lc ${apcaLc(text, f.rgb).toFixed(1)}` },
                  { text: `Icon on fill ${wcagRatio(icon, f.rgb).toFixed(2)}:1` },
                ] as Line[],
              ];
            }),
          ),
        ),
      },
    },
  ];
});

export function css() {
  return chips
    .flatMap((c) =>
      LS.flatMap((L) =>
        KS.filter((k) => !(L === TODAY.L && k === TODAY.k)).map((k) => {
          const t = fill(c.ramp, L, k);
          return darkOnly(
            `:root[data-${PREFIX}-view="picks"][data-${PREFIX}-${c.l}="${L}"][data-${PREFIX}-${c.k}="${k}"]`,
            (g) => `--color-${c.s}: ${g === "p3" ? t.p3 : t.srgb};`,
          );
        }),
      ),
    )
    .join("\n");
}
