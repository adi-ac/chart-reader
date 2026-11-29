// ChartFigure draws every range mark's dashed outline before any mark (2026-11-29): positioned
// parts with no z-index paint in DOM order, so a mark has to come after every outline to sit above
// it. EIA's reading had the next mark's outline cutting through the mark before it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ChartFigure, ChartMark } from "./ChartFigure";
import { ChartSpotlight } from "./ChartSpotlight";
import { MarkPairs } from "./Mark";

const image = { src: "/chart.png", width: 560, height: 400 };
const range = (x: number) => ({ x, y: 0.2, width: 0.2, height: 0.5 });

function render(children: React.ReactNode) {
  return renderToStaticMarkup(
    <MarkPairs>
      <ChartFigure image={image} alt="A chart">
        {children}
      </ChartFigure>
    </MarkPairs>,
  );
}

// The positions of every outline (aria-hidden dashed span) and every mark (button) in the markup.
function order(html: string) {
  const outlines = [...html.matchAll(/<span aria-hidden="true" class="[^"]*border-dashed/g)].map((m) => m.index);
  const marks = [...html.matchAll(/<button type="button"/g)].map((m) => m.index);
  return { outlines, marks };
}

test("every outline comes before every mark, so marks paint above them", () => {
  const html = render(
    <>
      <ChartMark id="1" kind="claim" x={0.1} y={0.3} range={range(0.05)} description="Claim 1" />
      <ChartMark id="2" kind="claim" x={0.3} y={0.3} range={range(0.25)} description="Claim 2" />
      <ChartMark id="3" kind="claim" x={0.5} y={0.3} description="Claim 3" />
      <ChartMark id="4" kind="claim" x={0.7} y={0.3} range={range(0.6)} description="Claim 4" />
      <ChartMark id="A" kind="limit" x={0.9} y={0.8} description="Limit A" />
    </>,
  );
  const { outlines, marks } = order(html);
  assert.equal(outlines.length, 3, "one outline per range mark");
  assert.equal(marks.length, 5, "one button per mark");
  assert.ok(Math.max(...outlines) < Math.min(...marks), "the last outline is before the first mark");
});

test("no z-index on an outline or a mark's button reorders them", () => {
  const html = render(<ChartMark id="1" kind="claim" x={0.1} y={0.3} range={range(0.05)} description="Claim 1" />);
  const outline = html.match(/<span aria-hidden="true" class="([^"]*border-dashed[^"]*)"/)?.[1] ?? "";
  const button = html.match(/<button type="button"[^>]* class="([^"]*)"/)?.[1] ?? "";
  for (const classes of [outline, button]) assert.doesNotMatch(classes, /(^|\s)-?z-/, "the order comes from the DOM, not a z-index");
});

test("each mark is drawn once, and a spotlight once", () => {
  const html = render(
    <>
      <ChartMark id="1" kind="claim" x={0.1} y={0.3} range={range(0.05)} description="Claim 1" />
      <ChartSpotlight region={{ x: 0.1, y: 0.1, width: 0.3, height: 0.3 }} />
    </>,
  );
  assert.equal([...html.matchAll(/aria-label="Claim 1"/g)].length, 1);
  assert.equal([...html.matchAll(/<svg[^>]*class="clip-chart/g)].length, 1, "the spotlight's svg, once");
});
