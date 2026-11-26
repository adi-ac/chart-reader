// Each recreated chart's dark version (<name>.dark.svg, from draw.py) against its light one: the
// same size and viewBox, and the same markup once colors are set aside, so every element sits
// where it does in light and every reading region, mark and note still lines up.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { RECREATED_READINGS } from "./readings";

const dir = "src/app/proto/paste/recreated";
// The root svg's size, and the markup with every color value replaced by the same placeholder.
// A fill attribute is dropped whole, not replaced: the dark version gives a logo element that
// had none an explicit one (draw.py, LOGO_DEFAULT_FILL_DARK), which is color, not layout.
const root = (svg: string) => svg.match(/<svg\b[^>]*>/)?.[0] ?? "";
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const layout = (svg: string) =>
  svg
    .replace(/\s+fill="[^"]*"/g, "")
    .replace(/\b(stroke|stop-color)="[^"]*"/g, '$1="C"')
    .replace(/\b(fill|stroke):[^;"]*/g, "$1:C");

// The logo's drawn elements with no fill of their own or from a parent: they'd render black, the
// SVG default, and vanish on the dark background (BLS's ring lettering did, 2026-11-26).
const DRAWN = new Set(["path", "rect", "circle", "ellipse", "polygon", "polyline", "line", "text", "tspan", "use"]);
const hasFill = (attrs: string) => /(^|\s)fill="/.test(attrs) || /style="[^"]*(^|;|")\s*fill\s*:/.test(attrs);
function unfilled(logo: string) {
  const found: string[] = [];
  const stack: { tag: string; fill: boolean }[] = [];
  for (const m of logo.matchAll(/<(\/?)([A-Za-z][\w:-]*)([^>]*?)(\/?)>/g)) {
    const [, close, tag, attrs, selfClose] = m;
    if (close) {
      stack.pop();
      continue;
    }
    const hidden = stack.some((s) => ["defs", "clipPath", "mask"].includes(s.tag));
    if (DRAWN.has(tag) && !hidden && !stack.some((s) => s.fill) && !hasFill(attrs)) found.push(m[0].slice(0, 60));
    if (!selfClose) stack.push({ tag, fill: hasFill(attrs) });
  }
  return found;
}
// The logo is the nested <svg x=…> at the end of each chart.
const logoOf = (svg: string) => svg.slice(svg.lastIndexOf("<svg x="));

for (const { id } of RECREATED_READINGS) {
  const light = readFileSync(`${dir}/${id}.svg`, "utf8");
  const dark = readFileSync(`${dir}/${id}.dark.svg`, "utf8");

  test(`${id}: the dark version is the same size`, () => {
    for (const name of ["width", "height", "viewBox"]) assert.equal(attr(root(dark), name), attr(root(light), name), name);
    assert.equal(attr(root(light), "width"), "560");
    assert.equal(attr(root(light), "height"), "400");
  });

  test(`${id}: the dark version has the same layout, only its colors differ`, () => {
    assert.equal(layout(dark), layout(light));
    assert.notEqual(dark, light);
  });

  test(`${id}: every element of the dark version's logo has a fill of its own or from a parent`, () => {
    assert.deepEqual(unfilled(logoOf(dark)), []);
  });

  test(`${id}: the dark version's background is the surface token's dark value`, () => {
    assert.match(dark, /<rect width="560" height="400" fill="#060606"\/>/);
  });
}
