// PROTOTYPE (2026-11-19): /proto/icons, the options and their CSS. The Confirmed (mint) and
// Unconfirmed (butter) icons, by lightness only: hue and share (the full share) stay, so
// chroma follows the ceiling at each lightness. Each value is from palette.ts's own tone(),
// in sRGB and P3, checked against today's chip fills. Light mode only: dark mode never
// changes. Delete with the rest of src/app/proto/icons.
import { apcaLc, tone, wcagRatio } from "@/lib/color/oklch";
import { ramps, value } from "@/lib/color/palette";

export const LEVELS = [0.4, 0.425, 0.45, 0.475, 0.5, 0.525, 0.55, 0.575, 0.6] as const;
const TODAY = 0.45;

export type Option = {
  v: number; // lightness
  C: number;
  ratio: number; // icon on the chip fill (WCAG, symmetric)
  lc: number; // icon on the chip fill (APCA)
  checkLc?: number; // Confirmed only: the check, in the fill color, on the icon circle (APCA)
};
export type Control = { id: "ci" | "ui"; label: string; token: string; today: number; options: Option[] };

const spec = [
  ["ci", "Confirmed icon", "confirmed-icon", "confirmed", "mint"],
  ["ui", "Unconfirmed icon", "unconfirmed-icon", "unconfirmed", "butter"],
] as const;

const icon = (ramp: keyof typeof ramps, L: number) => tone(L, ramps[ramp].H, ramps[ramp].share);

export const CONTROLS: Control[] = spec.map(([id, label, token, fill, ramp]) => {
  const f = value(fill, "light").rgb;
  return {
    id,
    label,
    token,
    today: TODAY,
    options: LEVELS.map((L) => {
      const t = icon(ramp, L);
      const r2 = (n: number) => Math.round(n * 100) / 100;
      const r1 = (n: number) => Math.round(n * 10) / 10;
      return {
        v: L,
        C: Math.round(t.C * 1000) / 1000,
        ratio: r2(wcagRatio(t.rgb, f)),
        lc: r1(apcaLc(t.rgb, f)),
        ...(id === "ci" ? { checkLc: r1(apcaLc(f, t.rgb)) } : {}),
      };
    }),
  };
});

// The Waiting icon, for reference.
export const WAITING_ICON = value("question-icon", "light").C;

export const ATTRS = { view: "data-icons-view", ci: "data-ci", ui: "data-ui" } as const;

// The same rule, light mode only, in sRGB and then P3 (the later rule wins the tie).
function lightOnly(root: string, body: (gamut: "srgb" | "p3") => string) {
  // design-lint-allow: a CSS selector, not a class list
  const system = `${root}:not([data-theme="dark"])`;
  // design-lint-allow: a CSS selector, not a class list
  const forced = `${root}[data-theme="light"]`;
  return [
    `@media (prefers-color-scheme: light) { ${system} { ${body("srgb")} } }`,
    `${forced} { ${body("srgb")} }`,
    `@media (prefers-color-scheme: light) and (color-gamut: p3) { ${system} { ${body("p3")} } }`,
    `@media (color-gamut: p3) { ${forced} { ${body("p3")} } }`,
  ].join("\n");
}

// One rule per value that differs from today, active only while the view is "picks".
// Unlayered, so it beats the tokens in @layer base.
export function iconsCss() {
  return spec
    .flatMap(([id, , token, , ramp]) =>
      LEVELS.filter((L) => L !== TODAY).map((L) => {
        const t = icon(ramp, L);
        return lightOnly(`:root[${ATTRS.view}="picks"][${ATTRS[id]}="${L}"]`, (g) => `--color-${token}: ${g === "p3" ? t.p3 : t.srgb};`);
      }),
    )
    .join("\n");
}

// Runs before the page paints: the choices from the URL onto <html>.
export function iconsScript() {
  const allowed = LEVELS.map(String);
  return `(() => {
  const p = new URLSearchParams(location.search);
  const r = document.documentElement;
  const attrs = ${JSON.stringify(ATTRS)};
  const allowed = ${JSON.stringify(allowed)};
  r.setAttribute(attrs.view, p.get("view") === "today" ? "today" : "picks");
  for (const id of ["ci", "ui"]) {
    const v = p.get(id);
    r.setAttribute(attrs[id], allowed.includes(v) ? v : "${TODAY}");
  }
})();`;
}
