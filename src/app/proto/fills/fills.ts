// PROTOTYPE (2026-11-19): the /proto/fills versions, as CSS. Round 2.
//
// Round 1 (Adi chose 0.94): the five washes at L 0.93, secondary (secondary buttons and the
// theme switch's selected button) and the four status chips, moved together to one rest
// lightness. Every version here keeps them at that fixed rest, L 0.94.
//
// Round 2: secondary-hover only (secondary buttons, and the theme switch's selected button,
// hovered): 0.90 (today), 0.905, 0.91 and 0.915. Pressed stays at 0.87.
//
// Every value goes through palette.ts's own tone() with the token's hue and tint share, in
// sRGB and P3. Light mode only: a forced light theme, or the system's light mode with no
// forced dark. Delete with the rest of src/app/proto/fills.
import { tone } from "@/lib/color/oklch";
import { ramps, tokens } from "@/lib/color/palette";

export const REST_TOKENS = ["secondary", "confirmed", "unconfirmed", "unreadable", "question"] as const;
export const REST_L = 0.94;
export const HOVER_LEVELS = [0.9, 0.905, 0.91, 0.915] as const;
export const ATTR = "data-fills";

function decl(name: string, L: number, gamut: "srgb" | "p3") {
  const s = tokens[name];
  const r = ramps[s.ramp];
  const t = tone(L, r.H, r.share * (s.k ?? 1));
  return `--color-${name}: ${gamut === "p3" ? t.p3 : t.srgb};`;
}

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

// Unlayered, so it beats the tokens in @layer base.
export function fillsCss() {
  const rest = lightOnly(`:root[${ATTR}]`, (g) => REST_TOKENS.map((n) => decl(n, REST_L, g)).join(" "));
  const hovers = HOVER_LEVELS.map((L, i) =>
    lightOnly(`:root[${ATTR}="${i + 1}"]`, (g) => decl("secondary-hover", L, g)),
  );
  return [rest, ...hovers].join("\n");
}
