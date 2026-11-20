// PROTOTYPE (2026-11-20): /proto/butter. A warmer yellow for Unconfirmed, light mode only.
// Two controls: the hue (98 today, down to 80, toward orange) and the fill's share
// multiplier (0.5 today, up to 0.8: warmer hues lose chroma at the same share). The icon
// follows the hue at its own lightness (0.475) and full share. Every value is from
// palette.ts's tone(), in sRGB and P3. Apricot (60°) is not moved here; below hue 90 the
// panel flags how close butter comes to it. Delete with the rest of src/app/proto/butter.
import { apcaLc, tone, wcagRatio } from "@/lib/color/oklch";
import { hueGap, ramps, tokens, value } from "@/lib/color/palette";
import { lightOnly } from "../_shared/css";
import type { Line, PanelControl } from "../_shared/Panel";

export const PREFIX = "butter";
export const TITLE = "Butter";
const HUES = [98, 95, 92, 90, 87, 85, 82, 80];
const SHARES = [0.5, 0.6, 0.7, 0.8];
const TODAY = { hue: 98, share: 0.5 };
const FILL_L = tokens.unconfirmed.L;
const ICON_L = tokens["unconfirmed-icon"].L;
const S = ramps.butter.share;
const APRICOT = ramps.apricot.H;
const CORAL = ramps.coral.H;

const fill = (H: number, k: number) => tone(FILL_L, H, S * k);
const icon = (H: number) => tone(ICON_L, H, S);
const r2 = (n: number) => n.toFixed(2);
const r3 = (n: number) => n.toFixed(3);

function apricotLine(H: number): Line {
  const gap = hueGap(H, APRICOT);
  if (gap >= 30) return { text: `${gap}° from apricot (${APRICOT}°): clear of the 30° minimum` };
  const moveTo = H - 30;
  return {
    level: "fail",
    text: `Only ${gap}° from apricot (${APRICOT}°). Apricot would have to move to ${moveTo}°, ${hueGap(moveTo, CORAL)}° from coral (${CORAL}°), now 30°`,
  };
}

const waitingFill = value("question", "light").C;

export const CONTROLS: PanelControl[] = [
  {
    id: "hue",
    label: "Hue (fill and icon)",
    today: String(TODAY.hue),
    options: HUES.map((h) => ({ value: String(h), label: `${h}°` })),
    lines: {
      deps: ["hue"],
      table: Object.fromEntries(
        HUES.map((h) => [String(h), [{ text: `Icon C ${r3(icon(h).C)} (L ${ICON_L})` }, apricotLine(h)]]),
      ),
    },
  },
  {
    id: "share",
    label: "Fill share multiplier",
    today: String(TODAY.share),
    options: SHARES.map((k) => ({ value: String(k), label: `×${k}` })),
    lines: {
      deps: ["hue", "share"],
      table: Object.fromEntries(
        HUES.flatMap((h) =>
          SHARES.map((k) => {
            const f = fill(h, k);
            const i = icon(h);
            const ratio = wcagRatio(i.rgb, f.rgb);
            return [
              `${h}|${k}`,
              [
                { text: `Fill C ${r3(f.C)} (today ${r3(fill(TODAY.hue, TODAY.share).C)}, Waiting ${r3(waitingFill)})` },
                {
                  text: `Icon on fill ${r2(ratio)}:1 · Lc ${apcaLc(i.rgb, f.rgb).toFixed(1)} ${ratio >= 3 ? "✓ 3:1" : "✗ under 3:1"}`,
                  level: ratio >= 3 ? undefined : "fail",
                },
              ] as Line[],
            ];
          }),
        ),
      ),
    },
  },
];

export function css() {
  const root = (h: number, k?: number) =>
    `:root[data-${PREFIX}-view="picks"][data-${PREFIX}-hue="${h}"]` + (k === undefined ? "" : `[data-${PREFIX}-share="${k}"]`);
  const fills = HUES.flatMap((h) =>
    SHARES.filter((k) => !(h === TODAY.hue && k === TODAY.share)).map((k) => {
      const t = fill(h, k);
      return lightOnly(root(h, k), (g) => `--color-unconfirmed: ${g === "p3" ? t.p3 : t.srgb};`);
    }),
  );
  const icons = HUES.filter((h) => h !== TODAY.hue).map((h) => {
    const t = icon(h);
    return lightOnly(root(h), (g) => `--color-unconfirmed-icon: ${g === "p3" ? t.p3 : t.srgb};`);
  });
  return [...fills, ...icons].join("\n");
}
