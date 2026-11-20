// PROTOTYPE (2026-11-20): /proto/butter-opacity. The Unconfirmed chip fill's opacity only,
// light mode only: 100% (today) down to 60%, with hue (95), lightness (0.94) and share (x0.5)
// as they are. A translucent fill shows what's under it, so the panel reports the composited
// color and the text and icon contrast both on the page and on an active note's band. Values
// from palette.ts's tone(), in sRGB and P3; compositing in gamma-encoded sRGB, as browsers
// blend. Delete with the rest of src/app/proto/butter-opacity and src/app/proto/_shared.
import { apcaLc, fromHex, over, type RGB, tone, wcagRatio } from "@/lib/color/oklch";
import { ramps, tokens, value } from "@/lib/color/palette";
import { lightOnly } from "../_shared/css";
import type { Line, PanelControl } from "../_shared/Panel";

export const PREFIX = "bo";
export const TITLE = "Unconfirmed opacity";
const ALPHAS = [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6];

const spec = tokens.unconfirmed;
const r = ramps[spec.ramp];
const fillAt = (a: number) => tone(spec.L, r.H, r.share * (spec.k ?? 1), a);
const text = value("on-unconfirmed", "light").rgb;
const icon = value("unconfirmed-icon", "light").rgb;
const grounds = [
  ["page", value("page", "light").rgb],
  ["band", value("highlight", "light").rgb],
] as const;
const hex = (c: RGB) => "#" + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("");

function lines(a: number): Line[] {
  const f = fillAt(1).rgb;
  return grounds.map(([name, bg]) => {
    const c = over(f, a, bg);
    const o = fromHex(hex(c));
    return {
      // design-lint-allow: readout text naming a color, not a style
      text: `On the ${name}: oklch(${o.L} ${o.C} ${o.H}) · text ${wcagRatio(text, c).toFixed(2)}:1 · icon ${wcagRatio(icon, c).toFixed(2)}:1 (Lc ${apcaLc(icon, c).toFixed(1)}) · against the ${name} ${wcagRatio(c, bg).toFixed(2)}:1`,
    };
  });
}

export const CONTROLS: PanelControl[] = [
  {
    id: "alpha",
    label: "Unconfirmed fill opacity",
    today: "1",
    options: ALPHAS.map((a) => ({ value: String(a), label: `${Math.round(a * 100)}%` })),
    lines: { deps: ["alpha"], table: Object.fromEntries(ALPHAS.map((a) => [String(a), lines(a)])) },
  },
];

export function css() {
  return ALPHAS.filter((a) => a !== 1)
    .map((a) => {
      const t = fillAt(a);
      return lightOnly(`:root[data-${PREFIX}-view="picks"][data-${PREFIX}-alpha="${a}"]`, (g) => `--color-unconfirmed: ${g === "p3" ? t.p3 : t.srgb};`);
    })
    .join("\n");
}
