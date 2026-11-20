// PROTOTYPE (2026-11-20): /proto/dark-tweaks, dark mode only (open it in dark). Two controls:
// - the theme pill's ring (nav-edge): white at 16% (today) down to 6%. It's a 1px ring just
//   outside the pill, so it's drawn over the page; the panel reports it against the page and
//   against the pill's fill beside it, and the pill's fill against the page with no ring;
// - the stripes in a whole-chart limit's list marker (mark-stripe): dark mode's ink at 15%
//   (today) up to 30%, against the marker, with the letter on a stripe.
// Values from palette.ts, composited in gamma-encoded sRGB as browsers blend. Light mode
// never changes. Delete with the rest of src/app/proto/dark-tweaks and src/app/proto/_shared.
import { apcaLc, over, tone, wcagRatio } from "@/lib/color/oklch";
import { value } from "@/lib/color/palette";
import { darkOnly } from "../_shared/css";
import type { Line, PanelControl } from "../_shared/Panel";

export const PREFIX = "dt";
export const TITLE = "Dark tweaks";
const RINGS = [0.16, 0.14, 0.12, 0.1, 0.08, 0.06];
const STRIPES = [0.15, 0.18, 0.21, 0.24, 0.27, 0.3];
// The floor the color test holds the dark ring to today, and the one Claude would set instead:
// about the chart's own edge in light mode (1.24:1), the faintest edge the page already relies
// on to define a surface, and above the light-mode ring's 1.12:1.
const TEST_FLOOR = 1.5;
const SUGGESTED_FLOOR = 1.2;

const d = (n: string) => value(n, "dark");
const r2 = (n: number) => n.toFixed(2);
const pct = (a: number) => `${Math.round(a * 100)}%`;
const white = tone(1, 90, 0);
const stripeInk = d("ink");

function ringLines(a: number): Line[] {
  const page = d("page").rgb;
  const pill = d("surface").rgb;
  const ring = over(white.rgb, a, page);
  const vsPage = wcagRatio(ring, page);
  const lines: Line[] = [
    { text: `Ring against the page ${r2(vsPage)}:1 · against the pill ${r2(wcagRatio(ring, pill))}:1` },
    { text: `The pill without its ring: ${r2(wcagRatio(pill, page))}:1 against the page (its fill is darker)` },
  ];
  if (vsPage < TEST_FLOOR)
    lines.push({
      level: vsPage < SUGGESTED_FLOOR ? "fail" : "edge",
      text: `Under the test's ${TEST_FLOOR}:1 floor${vsPage < SUGGESTED_FLOOR ? ` and under ${SUGGESTED_FLOOR}:1, the floor Claude would set instead` : `; above ${SUGGESTED_FLOOR}:1, the floor Claude would set instead`}`,
    });
  return lines;
}

function stripeLines(a: number): Line[] {
  const marker = d("mark-list").rgb;
  const s = over(stripeInk.rgb, a, marker);
  const letter = d("mark-list-ink").rgb;
  const t = wcagRatio(letter, s);
  return [
    { text: `Stripes against the marker ${r2(wcagRatio(s, marker))}:1` },
    { text: `The letter on a stripe ${r2(t)}:1 · Lc ${apcaLc(letter, s).toFixed(1)} ${t >= 4.5 ? "✓ 4.5:1" : "✗ under 4.5:1"}`, level: t >= 4.5 ? undefined : "fail" },
  ];
}

export const CONTROLS: PanelControl[] = [
  {
    id: "ring",
    label: "Theme pill ring (white)",
    today: "0.16",
    options: RINGS.map((a) => ({ value: String(a), label: pct(a) })),
    lines: { deps: ["ring"], table: Object.fromEntries(RINGS.map((a) => [String(a), ringLines(a)])) },
  },
  {
    id: "stripe",
    label: "Whole-chart marker stripes (light ink)",
    today: "0.15",
    options: STRIPES.map((a) => ({ value: String(a), label: pct(a) })),
    lines: { deps: ["stripe"], table: Object.fromEntries(STRIPES.map((a) => [String(a), stripeLines(a)])) },
  },
];

export function css() {
  const pick = `:root[data-${PREFIX}-view="picks"]`;
  const rings = RINGS.filter((a) => a !== 0.16).map((a) => {
    const t = tone(1, 90, 0, a);
    return darkOnly(`${pick}[data-${PREFIX}-ring="${a}"]`, () => `--color-nav-edge: ${t.srgb};`);
  });
  const stripes = STRIPES.filter((a) => a !== 0.15).map((a) => {
    const t = tone(stripeInk.L, stripeInk.H, 0, a);
    return darkOnly(`${pick}[data-${PREFIX}-stripe="${a}"]`, () => `--color-mark-stripe: ${t.srgb};`);
  });
  return [...rings, ...stripes].join("\n");
}
