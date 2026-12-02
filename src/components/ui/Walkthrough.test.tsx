// The Walkthrough prototype's parts (2026-12-02): MarkPairs held to one active pair, ChartBand in
// the figure's first layer, and MarkPager's markers.
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ChartBand } from "./ChartBand";
import { ChartFigure, ChartMark } from "./ChartFigure";
import { MarkPairs } from "./Mark";
import { MarkPager } from "./MarkPager";

const image = { src: "/chart.png", width: 560, height: 400 };

test("a controlled MarkPairs lights only the pair it's given", () => {
  const html = renderToStaticMarkup(
    <MarkPairs active="2" onSelect={() => {}}>
      <ChartFigure image={image} alt="A chart">
        <ChartMark id="1" kind="claim" x={0.1} y={0.3} description="Claim 1" />
        <ChartMark id="2" kind="claim" x={0.3} y={0.3} description="Claim 2" />
        <ChartMark id="A" kind="limit" x={0.5} y={0.3} description="Limit A" />
      </ChartFigure>
    </MarkPairs>,
  );
  const pressed = [...html.matchAll(/aria-label="([^"]+)" aria-describedby="[^"]*" aria-pressed="(true|false)"/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(pressed, [
    ["Claim 1", "false"],
    ["Claim 2", "true"],
    ["Limit A", "false"],
  ]);
});

test("the band is drawn once, before every mark", () => {
  const html = renderToStaticMarkup(
    <MarkPairs active="1">
      <ChartFigure image={image} alt="A chart">
        <ChartMark id="1" kind="claim" x={0.1} y={0.3} range={{ x: 0, y: 0, width: 0.2, height: 0.2 }} description="Claim 1" />
        <ChartBand id="1" kind="claim" areas={[{ x: 0, y: 0, width: 0.2, height: 0.2 }]} slots={1} />
      </ChartFigure>
    </MarkPairs>,
  );
  const bands = [...html.matchAll(/<svg[^>]*class="chart-band /g)].map((m) => m.index);
  const outline = html.search(/<span aria-hidden="true" class="[^"]*border-dashed/);
  const mark = html.search(/<button type="button"/);
  assert.equal(bands.length, 1);
  assert.ok(bands[0] < outline && bands[0] < mark, "the band is under the outlines and the marks, wherever it is in the children");
  assert.match(html, /--band:var\(--color-mark-pair-1\)/);
});

test("the pager marks the current step and disables Back at the start", () => {
  const html = renderToStaticMarkup(
    <MarkPager
      aria-label="Marks"
      steps={[
        { id: "1", kind: "claim" },
        { id: "2", kind: "claim" },
        { id: "A", kind: "limit", wholeChart: true },
      ]}
      current={0}
      onChange={() => {}}
    />,
  );
  assert.match(html, /aria-label="Claim 1" aria-current="step"/);
  assert.doesNotMatch(html, /aria-label="Claim 2" aria-current/);
  assert.match(html, /aria-keyshortcuts="ArrowLeft" disabled=""/);
  assert.doesNotMatch(html, /aria-keyshortcuts="ArrowRight" disabled/);
  // The whole-chart limit keeps its striped marker while it isn't the current step.
  assert.match(html, /aria-label="Limit A, the whole chart"[\s\S]*mark-stripes/);
});

test("on the last step Next is disabled and a whole-chart limit's marker is active, not striped", () => {
  const html = renderToStaticMarkup(
    <MarkPager aria-label="Marks" steps={[{ id: "1", kind: "claim" }, { id: "A", kind: "limit", wholeChart: true }]} current={1} onChange={() => {}} />,
  );
  assert.match(html, /aria-keyshortcuts="ArrowRight" disabled=""/);
  assert.doesNotMatch(html, /mark-stripes/);
  assert.match(html, /bg-mark-pair-3/, "limit A takes lavender, its pair's pastel");
});

test("claims on the top row and limits on the bottom row; one row when there are no limits", () => {
  const two = renderToStaticMarkup(
    <MarkPager
      aria-label="Marks"
      steps={[{ id: "1", kind: "claim" }, { id: "2", kind: "claim" }, { id: "A", kind: "limit" }]}
      current={0}
      onChange={() => {}}
    />,
  );
  const claims = two.indexOf('<ol aria-label="Claims"');
  const limits = two.indexOf('<ul aria-label="Limits"');
  assert.ok(claims >= 0 && limits > claims, "the claims' row comes first, then the limits'");
  assert.ok(two.indexOf('aria-label="Limit A"') > limits && two.indexOf('aria-label="Claim 2"') < limits);
  const one = renderToStaticMarkup(<MarkPager aria-label="Marks" steps={[{ id: "1", kind: "claim" }]} current={0} onChange={() => {}} />);
  assert.doesNotMatch(one, /aria-label="Limits"/);
});
