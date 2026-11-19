// PROTOTYPE (2026-11-19): /proto/chips, the options and their CSS. Confirmed (mint) and
// Unconfirmed (butter), toned down by share only: each control multiplies the token's share
// of its hue's ceiling, at today's lightness (fill 0.94, icon 0.45) and hue. Everything comes
// from palette.ts's own tone(), in sRGB and P3. Light mode only: dark mode never changes.
// Delete with the rest of src/app/proto/chips.
import { apcaLc, tone, wcagRatio } from "@/lib/color/oklch";
import { ramps, value } from "@/lib/color/palette";

export const FILL_K = [0.8, 0.7, 0.6, 0.5, 0.45, 0.4, 0.35, 0.3] as const;
export const ICON_K = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4] as const;
const FILL_L = 0.94;
const ICON_L = 0.45;

// Where the hue stops reading as green or yellow, judged by eye from renders of each value
// beside the Waiting chip (Chromium, sRGB). "edge" is borderline; "lost" no longer reads as
// its hue.
const HUE_FLAGS: Record<string, Record<string, { level: "edge" | "lost"; note: string }>> = {
  cf: { "0.35": { level: "edge", note: "barely mint" }, "0.3": { level: "lost", note: "reads pale gray" } },
  uf: {
    "0.4": { level: "edge", note: "cream-yellow" },
    "0.35": { level: "lost", note: "reads cream" },
    "0.3": { level: "lost", note: "reads beige" },
  },
  ci: { "0.5": { level: "edge", note: "gray-green" }, "0.4": { level: "lost", note: "reads slate gray" } },
  ui: {
    "0.6": { level: "edge", note: "olive-brown" },
    "0.5": { level: "lost", note: "reads taupe" },
    "0.4": { level: "lost", note: "reads gray-brown" },
  },
};

export type Control = {
  id: "cf" | "uf" | "ci" | "ui";
  label: string;
  token: string;
  today: number;
  options: { k: number; C: number; flag?: { level: "edge" | "lost"; note: string } }[];
};

const status = { confirmed: "mint", unconfirmed: "butter" } as const;
const C = (ramp: keyof typeof ramps, L: number, k: number) => tone(L, ramps[ramp].H, ramps[ramp].share * k);

export const CONTROLS: Control[] = (
  [
    ["cf", "Confirmed fill", "confirmed", "mint", FILL_L, FILL_K, 0.8],
    ["uf", "Unconfirmed fill", "unconfirmed", "butter", FILL_L, FILL_K, 0.8],
    ["ci", "Confirmed icon", "confirmed-icon", "mint", ICON_L, ICON_K, 1],
    ["ui", "Unconfirmed icon", "unconfirmed-icon", "butter", ICON_L, ICON_K, 1],
  ] as const
).map(([id, label, token, ramp, L, ks, today]) => ({
  id,
  label,
  token,
  today,
  options: ks.map((k) => ({ k, C: Math.round(C(ramp, L, k).C * 1000) / 1000, flag: HUE_FLAGS[id][String(k)] })),
}));

// The Waiting chip, for reference: its fill and icon chroma today.
export const WAITING = { fill: value("question", "light").C, icon: value("question-icon", "light").C };

// Icon on fill, for every pair of a status's options: WCAG ratio and APCA Lc.
export type Contrast = { ratio: number; lc: number };
export function contrastTable(s: keyof typeof status) {
  const ramp = status[s];
  return FILL_K.map((fk) =>
    ICON_K.map((ik) => {
      const f = C(ramp, FILL_L, fk).rgb;
      const i = C(ramp, ICON_L, ik).rgb;
      return { ratio: Math.round(wcagRatio(i, f) * 100) / 100, lc: Math.round(apcaLc(i, f) * 10) / 10 };
    }),
  );
}

export const ATTRS = { view: "data-chips-view", cf: "data-cf", uf: "data-uf", ci: "data-ci", ui: "data-ui" } as const;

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

// One rule per option that differs from today, active only while the view is "picks".
// Unlayered, so it beats the tokens in @layer base.
export function chipsCss() {
  const ramps_ = { cf: "mint", uf: "butter", ci: "mint", ui: "butter" } as const;
  return CONTROLS.flatMap((c) =>
    c.options
      .filter((o) => o.k !== c.today)
      .map((o) => {
        const L = c.id === "cf" || c.id === "uf" ? FILL_L : ICON_L;
        const t = C(ramps_[c.id], L, o.k);
        return lightOnly(`:root[${ATTRS.view}="picks"][${ATTRS[c.id]}="${o.k}"]`, (g) => `--color-${c.token}: ${g === "p3" ? t.p3 : t.srgb};`);
      }),
  ).join("\n");
}

// Runs before the page paints: the choices from the URL onto <html>.
export function chipsScript() {
  const defaults = Object.fromEntries(CONTROLS.map((c) => [c.id, String(c.today)]));
  const allowed = Object.fromEntries(CONTROLS.map((c) => [c.id, c.options.map((o) => String(o.k))]));
  return `(() => {
  const p = new URLSearchParams(location.search);
  const r = document.documentElement;
  const attrs = ${JSON.stringify(ATTRS)};
  const defaults = ${JSON.stringify(defaults)};
  const allowed = ${JSON.stringify(allowed)};
  r.setAttribute(attrs.view, p.get("view") === "today" ? "today" : "picks");
  for (const id of Object.keys(defaults)) {
    const v = p.get(id);
    r.setAttribute(attrs[id], allowed[id].includes(v) ? v : defaults[id]);
  }
})();`;
}
