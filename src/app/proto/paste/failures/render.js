/* eslint-disable @typescript-eslint/no-require-imports -- a CommonJS Node script, run by draw.py */
// PROTOTYPE (2026-11-27): renders an SVG to a PNG of the same size with Chromium, for draw.py's
// photo stand-ins. node render.js in.svg out.png. Delete with src/app/proto.
const { chromium } = require("playwright");
const fs = require("fs");

(async () => {
  const [input, output] = process.argv.slice(2);
  const svg = fs.readFileSync(input, "utf8");
  const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/).map(Number);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await page.screenshot({ path: output, clip: { x: 0, y: 0, width: w, height: h } });
  await browser.close();
})();
