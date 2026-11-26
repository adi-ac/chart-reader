// The recreated charts' frame (README.md, The frame), light and dark: no "Redrawn from [source] for
// ChartReader." line (Adi, 2026-11-26); every chart's last line of text on baseline 390, the
// bottom of the frame, whether that's the footer's last line or, on a chart with no footer, the
// plot's axis labels; and the footer's lines 12 apart, stacking up from there. OWID's three charts
// end on one changes line, "Chart redrawn for ChartReader." (OWID's CC BY asks for changes to be
// indicated); no other chart has it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { RECREATED_READINGS } from "./readings";

const dir = "src/app/proto/paste/recreated";
const texts = (svg: string) =>
  [...svg.matchAll(/<text x="[^"]*" y="([^"]*)" font-size="([^"]*)"[^>]*>([^<]*)<\/text>/g)].map(([, y, size, s]) => ({
    y: Number(y),
    size: Number(size),
    s,
  }));
// The footer: 10px lines at x 20 below the plot, which are the last 10px lines at the left margin.
const footer = (svg: string) => {
  const small = [...svg.matchAll(/<text x="20" y="([^"]*)" font-size="10" fill="[^"]*">/g)].map((m) => Number(m[1]));
  const out: number[] = [];
  for (let i = small.length - 1; i >= 0 && small[i] === 390 - 12 * out.length; i--) out.unshift(small[i]);
  return out;
};

for (const { id } of RECREATED_READINGS) {
  for (const file of [`${id}.svg`, `${id}.dark.svg`]) {
    const svg = readFileSync(`${dir}/${file}`, "utf8");

    test(`${file}: no "Redrawn from" line`, () => {
      assert.equal(texts(svg).filter((t) => /Redrawn from/.test(t.s)).length, 0);
    });

    test(`${file}: the last line of text sits on baseline 390`, () => {
      assert.equal(Math.max(...texts(svg).map((t) => t.y)), 390);
    });

    test(`${file}: the changes line is OWID's last line, and on no other chart`, () => {
      const changes = texts(svg).filter((t) => t.s === "Chart redrawn for ChartReader.");
      if (id.startsWith("owid-")) {
        assert.equal(changes.length, 1);
        assert.equal(changes[0].y, 390);
        assert.equal(changes[0].size, 10);
      } else assert.equal(changes.length, 0);
    });

    test(`${file}: the footer's lines, if any, are 12 apart and end at 390`, () => {
      const lines = footer(svg);
      lines.forEach((y, i) => assert.equal(y, 390 - 12 * (lines.length - 1 - i)));
    });
  }
}
