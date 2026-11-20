// PROTOTYPE (2026-11-20): CSS helpers for the three prototypes. Each wraps a rule body in the
// theme it applies to, in sRGB and then P3 (the later rule wins the tie on a P3 screen).
// Unlayered, so it beats the tokens in @layer base. Delete src/app/proto/_shared with the
// last of the three.
export type Body = (gamut: "srgb" | "p3") => string;

// Light mode: a forced light theme, or the system's light mode with no forced dark.
export function lightOnly(root: string, body: Body) {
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

// Dark mode: a forced dark theme, or the system's dark mode with no forced light.
export function darkOnly(root: string, body: Body) {
  // design-lint-allow: a CSS selector, not a class list
  const system = `${root}:not([data-theme="light"])`;
  // design-lint-allow: a CSS selector, not a class list
  const forced = `${root}[data-theme="dark"]`;
  return [
    `@media (prefers-color-scheme: dark) { ${system} { ${body("srgb")} } }`,
    `${forced} { ${body("srgb")} }`,
    `@media (prefers-color-scheme: dark) and (color-gamut: p3) { ${system} { ${body("p3")} } }`,
    `@media (color-gamut: p3) { ${forced} { ${body("p3")} } }`,
  ].join("\n");
}

// Both modes: for values that sit on the chart image and never change with the theme.
export function bothModes(selector: string, body: Body) {
  return [`${selector} { ${body("srgb")} }`, `@media (color-gamut: p3) { ${selector} { ${body("p3")} } }`].join("\n");
}
