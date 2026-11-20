// PROTOTYPE (2026-11-20): /proto/light-tweaks, light mode only. Two independent controls:
// the Unconfirmed icon's lightness (hue 95, full share; 0.475 today, down to 0.44) and the
// page background's lightness (neutral; 0.985 today, up to 1.0). The panel reports the icon
// on its fill, and what sits on the page against it: chips, the secondary button, the band,
// the chart image's white and its 12% edge, the theme pill and its 5% ring, the list markers'
// white, their 60% edge and the stripes. Values from palette.ts's tone(), in sRGB and P3.
// Delete with the rest of src/app/proto/light-tweaks and src/app/proto/_shared.
import { apcaLc, over, type RGB, tone, wcagRatio } from "@/lib/color/oklch";
import { ramps, value } from "@/lib/color/palette";
import { lightOnly } from "../_shared/css";
import type { Line, PanelControl } from "../_shared/Panel";

export const PREFIX = "lt";
export const TITLE = "Light tweaks";
const ICON_L = [0.475, 0.47, 0.465, 0.46, 0.455, 0.45, 0.445, 0.44];
const PAGE_L = [0.985, 0.9875, 0.99, 0.9925, 0.9975, 1];

const v = (n: string) => value(n, "light");
const icon = (L: number) => tone(L, ramps.butter.H, ramps.butter.share);
const page = (L: number) => tone(L, ramps.neutral.H, 0);
const comp = (n: string, base: RGB) => {
  const t = v(n);
  return t.alpha < 1 ? over(t.rgb, t.alpha, base) : t.rgb;
};
const r2 = (n: number) => n.toFixed(2);

function iconLines(L: number): Line[] {
  const i = icon(L);
  const f = v("unconfirmed").rgb;
  const ratio = wcagRatio(i.rgb, f);
  return [
    { text: `Icon C ${i.C.toFixed(3)} (today ${icon(0.475).C.toFixed(3)})` },
    { text: `Icon on fill ${r2(ratio)}:1 · Lc ${apcaLc(i.rgb, f).toFixed(1)} ${ratio >= 3 ? "✓ 3:1" : "✗ under 3:1"}`, level: ratio >= 3 ? undefined : "fail" },
  ];
}

function pageLines(L: number): Line[] {
  const p = page(L).rgb;
  const white = v("mark").rgb; // the chart image's white, and every white surface
  const vs = (c: RGB) => wcagRatio(c, p);
  const fill = (label: string, c: RGB, edge: string): Line => {
    const x = vs(c);
    return x < 1.015
      ? { text: `${label} ${r2(x)}:1: the same as the page; only ${edge} sets it apart`, level: "edge" }
      : { text: `${label} ${r2(x)}:1` };
  };
  return [
    { text: `Chips: Confirmed ${r2(vs(v("confirmed").rgb))} · Unconfirmed ${r2(vs(v("unconfirmed").rgb))} · Unreadable ${r2(vs(v("unreadable").rgb))} · Waiting ${r2(vs(v("question").rgb))}:1` },
    { text: `Secondary button ${r2(vs(v("secondary").rgb))}:1 · highlight band ${r2(vs(v("highlight").rgb))}:1` },
    fill("Chart image's white", white, "its 12% edge"),
    { text: `Chart edge (12% on the white) ${r2(vs(comp("chart-edge", white)))}:1` },
    fill("Theme pill's white", v("surface").rgb, "its 5% ring"),
    { text: `Pill ring (5% on the page) ${r2(vs(comp("nav-edge", p)))}:1` },
    fill("List markers' white", v("mark-list").rgb, "their 60% edge"),
    { text: `Marker edge ${r2(vs(comp("mark-list-edge", p)))}:1 (Lc ${apcaLc(comp("mark-list-edge", p), p).toFixed(1)}) · stripes ${r2(vs(comp("mark-stripe", white)))}:1` },
  ];
}

export const CONTROLS: PanelControl[] = [
  {
    id: "icon",
    label: "Unconfirmed icon lightness",
    today: "0.475",
    options: ICON_L.map((L) => ({ value: String(L), label: `L ${L}` })),
    lines: { deps: ["icon"], table: Object.fromEntries(ICON_L.map((L) => [String(L), iconLines(L)])) },
  },
  {
    id: "page",
    label: "Page lightness",
    today: "0.985",
    // design-lint-allow: label text naming the page's hex, not a style
    options: PAGE_L.map((L) => ({ value: String(L), label: L === 1 ? "L 1.0 (#FFFFFF)" : L === 0.985 ? "L 0.985 (#FAFAFA)" : `L ${L}` })),
    lines: { deps: ["page"], table: Object.fromEntries(PAGE_L.map((L) => [String(L), pageLines(L)])) },
  },
];

export function css() {
  const root = (id: string, L: number) => `:root[data-${PREFIX}-view="picks"][data-${PREFIX}-${id}="${L}"]`;
  const icons = ICON_L.filter((L) => L !== 0.475).map((L) => {
    const t = icon(L);
    return lightOnly(root("icon", L), (g) => `--color-unconfirmed-icon: ${g === "p3" ? t.p3 : t.srgb};`);
  });
  const pages = PAGE_L.filter((L) => L !== 0.985).map((L) => {
    const t = page(L);
    return lightOnly(root("page", L), () => `--color-page: ${t.srgb};`);
  });
  return [...icons, ...pages].join("\n");
}
