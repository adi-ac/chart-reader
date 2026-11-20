// PROTOTYPE (2026-11-20): /proto/page-butter, light mode only. Two pickers on one page:
// - the page's lightness: 0.985 (#FAFAFA) to 1.0 (#FFFFFF), 0.993 (#FDFDFD) today, with what
//   sits on the page measured against it (the readouts from commit 8db4a15);
// - Unconfirmed's hue, yellow to orange: 95 today down to 65, with the fill at L 0.944 and its
//   share multiplier (0.475 today to 0.85), the icon following the hue at L 0.45, full share
//   (the butter picker from commit 0eb2b2c, widened).
// Values from palette.ts's tone(), in sRGB and P3. Apricot (60°) and coral (30°) aren't moved.
// Delete with the rest of src/app/proto/page-butter and src/app/proto/_shared.
import { apcaLc, over, type RGB, tone, wcagRatio } from "@/lib/color/oklch";
import { hueGap, ramps, tokens, value } from "@/lib/color/palette";
import { lightOnly } from "../_shared/css";
import type { Line, PanelControl } from "../_shared/Panel";

export const PREFIX = "pb";
export const TITLE = "Page and butter";

// ---- 1. The page ----

// Page lightness, with a note for the old page. Each label's hex is computed from the value
// the palette renders (three decimals), so it matches the screen.
const PAGE: [number, string][] = [
  [0.985, "the old page"],
  [0.9875, ""],
  [0.99, ""],
  [0.993, "today"],
  [0.9975, ""],
  [1, ""],
];
const PAGE_TODAY = 0.993;

const v = (n: string) => value(n, "light");
const neutral = (L: number) => tone(L, ramps.neutral.H, 0);
const hexOf = (L: number) => "#" + neutral(L).rgb.map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
const comp = (n: string, base: RGB) => {
  const t = v(n);
  return t.alpha < 1 ? over(t.rgb, t.alpha, base) : t.rgb;
};
const r2 = (n: number) => n.toFixed(2);

function pageLines(L: number): Line[] {
  const p = neutral(L).rgb;
  const white = v("mark").rgb; // the chart image's white, and every white surface
  const vs = (c: RGB) => wcagRatio(c, p);
  const fill = (label: string, c: RGB, edge: string): Line => {
    const x = vs(c);
    return x < 1.015
      ? { text: `${label} ${r2(x)}:1: the same as the page; only ${edge} sets it apart`, level: "edge" }
      : { text: `${label} ${r2(x)}:1` };
  };
  return [
    { text: `Chips (today's fills): Confirmed ${r2(vs(v("confirmed").rgb))} · Unconfirmed ${r2(vs(v("unconfirmed").rgb))} · Unreadable ${r2(vs(v("unreadable").rgb))} · Waiting ${r2(vs(v("question").rgb))}:1` },
    { text: `Secondary button ${r2(vs(v("secondary").rgb))}:1 · highlight band ${r2(vs(v("highlight").rgb))}:1` },
    fill("Chart image's white", white, "its 12% edge"),
    { text: `Chart edge (12% on the white) ${r2(vs(comp("chart-edge", white)))}:1` },
    fill("Theme pill's white", v("surface").rgb, "its 5% ring"),
    { text: `Pill ring (5% on the page) ${r2(vs(comp("nav-edge", p)))}:1` },
    fill("List markers' white", v("mark-list").rgb, "their 60% edge"),
    { text: `Marker edge ${r2(vs(comp("mark-list-edge", p)))}:1 (Lc ${apcaLc(comp("mark-list-edge", p), p).toFixed(1)}) · stripes ${r2(vs(comp("mark-stripe", white)))}:1` },
  ];
}

// ---- 2. Unconfirmed's hue and fill share ----

const HUES = [95, 92, 90, 87, 85, 82, 80, 75, 70, 65];
const SHARES = [0.475, 0.55, 0.65, 0.75, 0.85];
const TODAY = { hue: 95, share: 0.475 };
const FILL_L = tokens.unconfirmed.L;
const ICON_L = tokens["unconfirmed-icon"].L;
const S = ramps.butter.share;
const APRICOT = ramps.apricot.H;
const CORAL = ramps.coral.H;
const PINK = ramps.pink.H;

const fill = (H: number, k: number) => tone(FILL_L, H, S * k);
const icon = (H: number) => tone(ICON_L, H, S);

// What apricot and coral would have to move to so every pastel keeps 30° from the new butter,
// and apricot and coral 30° from each other; coral can't come within 30° of pink (344°).
function apricotLines(H: number): Line[] {
  const gap = hueGap(H, APRICOT);
  if (gap >= 30) return [{ text: `${gap}° from apricot (${APRICOT}°): clear of the 30° minimum` }];
  const apricot = H - 30;
  const coral = apricot - 30;
  const coralFloor = (PINK + 30) % 360; // 14°
  const lines: Line[] = [
    { level: "fail", text: `Only ${gap}° from apricot (${APRICOT}°)${gap <= 10 ? ": it nears apricot itself, so an Unconfirmed chip could read as an active apricot mark" : ""}` },
    { level: "fail", text: `Apricot would have to move to ${apricot}° or lower (${hueGap(apricot, CORAL)}° from coral at ${CORAL}°)` },
  ];
  lines.push(
    coral >= coralFloor
      ? { level: "edge", text: `To keep 30° between them, coral would move to ${coral}° (${hueGap(coral, PINK)}° from pink at ${PINK}°)` }
      : {
          level: "fail",
          text: `Coral can't keep 30° from apricot: ${coral}° would be ${hueGap(coral, PINK)}° from pink (${PINK}°). At most ${coralFloor}°, which is ${hueGap(coralFloor, apricot)}° from apricot`,
        },
  );
  return lines;
}

const fillLines = (H: number, k: number): Line[] => {
  const f = fill(H, k);
  const i = icon(H);
  const text = v("on-unconfirmed").rgb;
  const ir = wcagRatio(i.rgb, f.rgb);
  const today = fill(TODAY.hue, TODAY.share).C;
  return [
    { text: `Fill C ${f.C.toFixed(3)} (today ${today.toFixed(3)}, Waiting ${v("question").C.toFixed(3)})`, level: f.C < 0.025 ? "edge" : undefined },
    { text: `Chip text ${r2(wcagRatio(text, f.rgb))}:1 · icon on fill ${r2(ir)}:1 (Lc ${apcaLc(i.rgb, f.rgb).toFixed(1)}) ${ir >= 3 ? "✓ 3:1" : "✗ under 3:1"}`, level: ir >= 3 ? undefined : "fail" },
  ];
};

export const CONTROLS: PanelControl[] = [
  {
    id: "page",
    label: "Page lightness",
    today: String(PAGE_TODAY),
    options: PAGE.map(([L, note]) => ({ value: String(L), label: `L ${L} (${hexOf(L)}${note ? `, ${note}` : ""})` })),
    lines: { deps: ["page"], table: Object.fromEntries(PAGE.map(([L]) => [String(L), pageLines(L)])) },
  },
  {
    id: "hue",
    label: "Unconfirmed hue (fill and icon)",
    today: String(TODAY.hue),
    options: HUES.map((h) => ({ value: String(h), label: `${h}°` })),
    lines: {
      deps: ["hue"],
      table: Object.fromEntries(HUES.map((h) => [String(h), [{ text: `Icon C ${icon(h).C.toFixed(3)} (L ${ICON_L})` }, ...apricotLines(h)]])),
    },
  },
  {
    id: "share",
    label: "Unconfirmed fill share multiplier",
    today: String(TODAY.share),
    options: SHARES.map((k) => ({ value: String(k), label: `×${k}` })),
    lines: {
      deps: ["hue", "share"],
      table: Object.fromEntries(HUES.flatMap((h) => SHARES.map((k) => [`${h}|${k}`, fillLines(h, k)]))),
    },
  },
];

export function css() {
  const pick = `:root[data-${PREFIX}-view="picks"]`;
  const pages = PAGE.filter(([L]) => L !== PAGE_TODAY).map(([L]) =>
    lightOnly(`${pick}[data-${PREFIX}-page="${L}"]`, () => `--color-page: ${neutral(L).srgb};`),
  );
  const fills = HUES.flatMap((h) =>
    SHARES.filter((k) => !(h === TODAY.hue && k === TODAY.share)).map((k) => {
      const t = fill(h, k);
      return lightOnly(`${pick}[data-${PREFIX}-hue="${h}"][data-${PREFIX}-share="${k}"]`, (g) => `--color-unconfirmed: ${g === "p3" ? t.p3 : t.srgb};`);
    }),
  );
  const icons = HUES.filter((h) => h !== TODAY.hue).map((h) => {
    const t = icon(h);
    return lightOnly(`${pick}[data-${PREFIX}-hue="${h}"]`, (g) => `--color-unconfirmed-icon: ${g === "p3" ? t.p3 : t.srgb};`);
  });
  return [...pages, ...fills, ...icons].join("\n");
}
