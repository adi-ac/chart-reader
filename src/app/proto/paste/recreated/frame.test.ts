// The recreated charts' frame (README.md, The frame), light and dark: no "Redrawn from [source] for
// ChartReader." line (Adi, 2026-11-26); every chart's last line of text on baseline 390, the
// bottom of the frame, whether that's the footer's last line or, on a chart with no footer, the
// plot's axis labels; and the footer's lines 12 apart, stacking up from there. OWID's three charts
// end on one changes line, "Chart redrawn for ChartReader." (OWID's CC BY asks for changes to be
// indicated); no other chart has it.
//
// Five charts (BLS's three, EIA, Pew tax) fit their plot to the space their header leaves
// (2026-11-26): the same gap above the plot, from the header's last ink, as below it, to the
// footer's first line or, with no footer, to baseline 390. draw.py records the measures in
// <name>.regions.json ("frame"); a chart with no footer is checked against its SVG too (its last
// line of text, the x-axis labels, sits that gap above 390). The other four keep the frame as it
// was: the last line on 390.
//
// Every subtitle starts 20 under its title's last line (2026-11-27): 66 under a two-line title,
// 47 under Pew tax's one line. Pew tax's legend and plot are one block with the plot gap above it,
// from the subtitle, and below it, to the footer; its subtitle has no blank (README.md, Changes).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { RECREATED_READINGS } from "./readings";

const FITTED = ["bls-productivity", "bls-earnings-cpi", "bls-cpi-categories", "eia-electricity-losses", "pew-tax-frustrations"];
const PLOT_GAP = 13;
type Frame = { header: number; plot_top: number; plot_bottom: number; band_bottom: number };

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
  const frame = (JSON.parse(readFileSync(`${dir}/${id}.regions.json`, "utf8")) as { frame?: Frame }).frame;
  if (FITTED.includes(id)) {
    test(`${id}: the plot has the same gap above and below it`, () => {
      assert.ok(frame, "no frame measures");
      assert.ok(Math.abs(frame.plot_top - frame.header - PLOT_GAP) < 0.05, `above: ${frame.plot_top - frame.header}`);
      assert.ok(Math.abs(frame.band_bottom - frame.plot_bottom - PLOT_GAP) < 0.05, `below: ${frame.band_bottom - frame.plot_bottom}`);
    });
  } else {
    test(`${id}: keeps the frame's plot (no fit)`, () => assert.equal(frame, undefined));
  }
  for (const file of [`${id}.svg`, `${id}.dark.svg`]) {
    const svg = readFileSync(`${dir}/${file}`, "utf8");

    test(`${file}: the subtitle starts 20 under the title's last line`, () => {
      const lines = texts(svg);
      const titles = lines.filter((t) => t.size === 15).map((t) => t.y);
      const sub = lines.find((t) => t.size === 12 && t.y > Math.max(...titles));
      if (sub) assert.equal(sub.y, Math.max(...titles) + 20);
    });

    if (id === "pew-tax-frustrations") {
      test(`${file}: the legend and plot sit the plot gap under the subtitle and over the footer, with no blank`, () => {
        const sub = texts(svg).find((t) => t.size === 12)!;
        assert.equal(sub.s, "% who say each bothers them about the federal tax system");
        const legendTop = Number(/<rect x="[^"]*" y="([^"]*)" width="10" height="10"/.exec(svg)![1]);
        assert.equal(legendTop - sub.y, PLOT_GAP);
        assert.ok(frame && Math.abs(frame.band_bottom - frame.plot_bottom - PLOT_GAP) < 0.05);
      });
    }

    test(`${file}: no "Redrawn from" line`, () => {
      assert.equal(texts(svg).filter((t) => /Redrawn from/.test(t.s)).length, 0);
    });

    test(`${file}: the last line of text sits on baseline 390, or a plot gap above it`, () => {
      const last = Math.max(...texts(svg).map((t) => t.y));
      const noFooter = footer(svg).length === 0;
      assert.equal(last, FITTED.includes(id) && noFooter ? 390 - PLOT_GAP : 390);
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
