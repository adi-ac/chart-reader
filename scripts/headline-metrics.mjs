// Writes src/samples/recreated/headline-metrics.json: each character's advance width, in em, in the
// reading header's two faces as the reading screen sets them at 1440 (ReadingHeader, layout "side"):
// the headline in Stack Sans Headline at weight 500 with -0.005em tracking, the subheading in Stack
// Sans Text at weight 360 with -0.0075em. readings.test.ts wraps each Recreated headline and
// subheading into the 602px column with them and counts the lines (Adi's rule, 2026-11-30: two to
// three lines each at 1440). Widths are per character, so kerning is ignored; the test was checked
// against the browser's own line counts.
//
// Uses the app's own font files (src/app/fonts) in a blank page, so no server is needed:
//   node scripts/headline-metrics.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

// Playwright may be installed globally rather than in the project (require finds it; import may not).
const { chromium } = createRequire(import.meta.url)("playwright");

const font = (file) => `data:font/woff2;base64,${readFileSync(new URL(`../src/app/fonts/${file}`, import.meta.url)).toString("base64")}`;
const ROLES = {
  headline: { family: "H", file: "stack-sans-headline-latin-wght-normal.woff2", weight: 500, tracking: -0.005 },
  subheading: { family: "T", file: "stack-sans-text-latin-wght-normal.woff2", weight: 360, tracking: -0.0075 },
};
// Printable ASCII and the typography the readings use.
const CHARS = [...Array(95)].map((_, i) => String.fromCharCode(32 + i)).join("") + "–—’‘“”…×°€£·";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<style>${Object.values(ROLES)
  .map((r) => `@font-face { font-family: ${r.family}; src: url(${font(r.file)}) format("woff2"); font-weight: 100 900; }`)
  .join("\n")}</style><p style="font-family: H">a</p><p style="font-family: T">a</p>`);
const out = { generated: "node scripts/headline-metrics.mjs", size: 100, roles: {} };
for (const [role, r] of Object.entries(ROLES)) {
  await page.evaluate(async ({ family, weight }) => { await document.fonts.load(`${weight} 100px ${family}`); }, r);
  out.roles[role] = {
    weight: r.weight,
    tracking: r.tracking,
    // Advance widths at 100px, in em, without tracking (the test adds it per character).
    widths: await page.evaluate(({ family, weight, chars }) => {
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = `${weight} 100px ${family}`;
      return Object.fromEntries([...chars].map((c) => [c, Math.round((ctx.measureText(c).width / 100) * 10000) / 10000]));
    }, { ...r, chars: CHARS }),
  };
}
await browser.close();
writeFileSync(new URL("../src/samples/recreated/headline-metrics.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
console.log("wrote headline-metrics.json");
