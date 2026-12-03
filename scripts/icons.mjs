// The site's icons from Adi's mark, "Even rise" (2026-12-03; docs/decisions/reading.md, "ChartReader's
// mark"), in design/brand: favicon.ico at 16, 32 and 48px from chartreader-mark.svg (the same file
// as src/app/icon.svg), and apple-icon.png at 180 × 180 from chartreader-mark-square.svg, the mark
// on a full-bleed tile (iOS rounds it). Chromium draws each size from the SVG, so the small sizes
// are rasterized at their own size, not scaled down.
//
//   node scripts/icons.mjs
//
// Needs Playwright's Chromium (preinstalled here) and Pillow (python3), which drops the touch
// icon's alpha channel so it has no transparency at all.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

// Playwright is installed globally here, not in package.json, so it's required, not imported.
const { chromium } = createRequire(import.meta.url)("playwright");

const APP = new URL("../src/app/", import.meta.url);
const BRAND = new URL("../design/brand/", import.meta.url);
const svg = readFileSync(new URL("chartreader-mark.svg", BRAND), "utf8");
const square = readFileSync(new URL("chartreader-mark-square.svg", BRAND), "utf8");

async function render(page, source, size) {
  await page.setViewportSize({ width: size, height: size });
  const src = `data:image/svg+xml;base64,${Buffer.from(source).toString("base64")}`;
  await page.setContent(`<style>html,body{margin:0;background:transparent}</style><img src="${src}" width="${size}" height="${size}" style="display:block">`);
  await page.waitForFunction(() => document.images[0].complete);
  return page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
}

// An ICO whose entries are PNGs (every browser since IE 9 reads them).
function ico(entries) {
  const head = Buffer.alloc(6 + 16 * entries.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(entries.length, 4);
  let offset = head.length;
  entries.forEach(({ size, png }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, at);
    head.writeUInt8(size >= 256 ? 0 : size, at + 1);
    head.writeUInt8(0, at + 2);
    head.writeUInt8(0, at + 3);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(png.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...entries.map((e) => e.png)]);
}

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
const sizes = [16, 32, 48];
const entries = [];
for (const size of sizes) entries.push({ size, png: await render(page, svg, size) });
writeFileSync(new URL("favicon.ico", APP), ico(entries));
const apple = new URL("apple-icon.png", APP);
writeFileSync(apple, await render(page, square, 180));
await browser.close();
// No alpha channel: the tile is full bleed, so this only drops the channel, not any pixels.
execFileSync("python3", ["-c", "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[1], optimize=True)", apple.pathname]);
console.log(`favicon.ico (${sizes.join(", ")}px) and apple-icon.png (180px) from design/brand`);
