// PROTOTYPE (2026-11-19): the /proto/fills versions, as CSS. The sky, mint, butter and pink
// washes at L 0.93 today: secondary (secondary buttons and the theme switch's selected
// button) and the four status chips (confirmed, unconfirmed, unreadable, question). Each
// version moves all five to one lightness, with the same hue and tint share, through
// palette.ts's own tone(), in sRGB and P3. Hover (0.90) and pressed (0.87) don't change.
// Light mode only: a forced light theme, or the system's light mode with no forced dark.
// Version 1 is today, with no override. Delete with the rest of src/app/proto/fills.
import { tone } from "@/lib/color/oklch";
import { ramps, tokens } from "@/lib/color/palette";

export const FILL_TOKENS = ["secondary", "confirmed", "unconfirmed", "unreadable", "question"] as const;
export const LEVELS = [0.93, 0.935, 0.94, 0.945, 0.95] as const;
export const ATTR = "data-fills";

function decls(L: number, gamut: "srgb" | "p3") {
  return FILL_TOKENS.map((n) => {
    const s = tokens[n];
    const r = ramps[s.ramp];
    const t = tone(L, r.H, r.share * (s.k ?? 1));
    return `--color-${n}: ${gamut === "p3" ? t.p3 : t.srgb};`;
  }).join(" ");
}

// Unlayered, so it beats the tokens in @layer base. Later rules win the p3 tie.
export function fillsCss() {
  return LEVELS.slice(1)
    .map((L, i) => {
      const v = `:root[${ATTR}="${i + 2}"]`;
      // design-lint-allow: a CSS selector, not a class list
      const system = `${v}:not([data-theme="dark"])`;
      // design-lint-allow: a CSS selector, not a class list
      const forced = `${v}[data-theme="light"]`;
      return [
        `@media (prefers-color-scheme: light) { ${system} { ${decls(L, "srgb")} } }`,
        `${forced} { ${decls(L, "srgb")} }`,
        `@media (prefers-color-scheme: light) and (color-gamut: p3) { ${system} { ${decls(L, "p3")} } }`,
        `@media (color-gamut: p3) { ${forced} { ${decls(L, "p3")} } }`,
      ].join("\n");
    })
    .join("\n");
}
