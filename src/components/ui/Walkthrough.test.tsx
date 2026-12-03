// The Walkthrough prototype's parts (2026-12-02): MarkPairs held to one active pair, ChartBand in
// the figure's first layer, and MarkPager's markers.
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BAND_TIMING, ChartBand } from "./ChartBand";
import { ChartFigure, ChartMark } from "./ChartFigure";
import { MarkPairs } from "./Mark";
import { MarkPager } from "./MarkPager";
import { ReadingHeader } from "./ReadingHeader";
import { SectionHeader } from "./SectionHeader";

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
        <ChartBand id="1" kind="claim" areas={[{ x: 0, y: 0, width: 0.2, height: 0.2 }]} />
      </ChartFigure>
    </MarkPairs>,
  );
  const bands = [...html.matchAll(/<svg[^>]*class="chart-band /g)].map((m) => m.index);
  const outline = html.search(/<span aria-hidden="true" class="[^"]*border-dashed/);
  const mark = html.search(/<button type="button"/);
  assert.equal(bands.length, 1);
  assert.ok(bands[0] < outline && bands[0] < mark, "the band is under the outlines and the marks, wherever it is in the children");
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

test("trimmed text: the header ends at the subheading's baseline, the section header starts at its capitals", () => {
  const header = renderToStaticMarkup(<ReadingHeader trim overline="Bar chart" headline="One." subheading="Two." />);
  assert.match(header, /<p class="[^"]*text-box-end[^"]*">Two\.<\/p>/);
  assert.doesNotMatch(header, /<h1[^>]*text-box-end/, "with a subheading, the headline isn't trimmed");
  const bare = renderToStaticMarkup(<ReadingHeader trim overline="Bar chart" headline="One." />);
  assert.match(bare, /<h1[^>]*text-box-end/, "without one, the headline ends the header");
  const section = renderToStaticMarkup(<SectionHeader trim title="What it shows" count="Claim 1 of 8" />);
  assert.equal([...section.matchAll(/text-box-start/g)].length, 2, "both overlines start at their capitals");
  assert.doesNotMatch(renderToStaticMarkup(<SectionHeader title="What it shows" />), /text-box/, "untrimmed by default");
});

test("the Walkthrough's header and section header aren't trimmed on tablets, as the reading's aren't", () => {
  const header = renderToStaticMarkup(<ReadingHeader trim="not-tablet" layout="side" overline="Bar chart" headline="One." subheading="Two." />);
  assert.match(header, /<p class="[^"]*max-sm:text-box-end side:text-box-end[^"]*">Two\.<\/p>/);
  assert.doesNotMatch(header, /(?<![:-])text-box-end/, "untrimmed from the sm breakpoint to side");
  const section = renderToStaticMarkup(<SectionHeader trim="not-tablet" title="What it shows" count="Claim 1 of 8" />);
  assert.equal([...section.matchAll(/max-sm:text-box-start side:text-box-start/g)].length, 2, "both overlines, phones and desktops only");
});

test("the reading's header is trimmed on phones only, so its subheading → chart gap matches the Walkthrough's", () => {
  const header = renderToStaticMarkup(<ReadingHeader trim="phone" layout="side" overline="Bar chart" headline="One." subheading="Two." />);
  assert.match(header, /<p class="[^"]*max-sm:text-box-end[^"]*">Two\.<\/p>/);
  assert.doesNotMatch(header, /(?<!max-sm:)text-box-end/, "untrimmed from the sm breakpoint");
});

test("Back and Next are primary, and disabled they have no fill, at the same size", () => {
  const steps = [{ id: "1", kind: "claim" as const }, { id: "2", kind: "claim" as const }];
  const html = renderToStaticMarkup(<MarkPager aria-label="Marks" steps={steps} current={0} onChange={() => {}} />);
  const buttons = [...html.matchAll(/<button type="button"[^>]*class="([^"]*)"[^>]*aria-keyshortcuts="(ArrowLeft|ArrowRight)"([^>]*)>/g)];
  assert.equal(buttons.length, 4, "Back and Next, each as the phone's arrow and the words from the sm breakpoint");
  for (const [, classes, key, rest] of buttons) {
    if (key === "ArrowLeft") {
      assert.match(rest, /disabled=""/);
      assert.match(classes, /bg-transparent/, "disabled Back: the text variant, no fill");
      assert.doesNotMatch(classes, /(^|\s)bg-primary(\s|$)/);
    } else {
      assert.match(classes, /(^|\s)bg-primary(\s|$)/, "enabled Next: primary");
    }
  }
  // The same size either way: the size classes don't depend on the variant.
  const size = (c: string) => c.split(" ").filter((t) => /size-|h-control|px-control-action/.test(t)).sort().join(" ");
  const phone = buttons.filter(([, c]) => c.includes("size-control-action") && !c.includes("h-control-action-phone"));
  assert.equal(size(phone[0][1]), size(phone[1][1]));
});

test("markers are the pill-control size, gap-3 apart in a row that scrolls when it doesn't fit", () => {
  const steps = [{ id: "1", kind: "claim" as const }, { id: "2", kind: "claim" as const }];
  const html = renderToStaticMarkup(<MarkPager aria-label="Marks" steps={steps} current={0} onChange={() => {}} />);
  assert.match(html, /size-pill-control[^"]*"[^>]*><span class="grid scale-108"/);
  assert.match(html, /<ol aria-label="Claims" data-fade="none" class="pager-scroll [^"]*justify-center-safe gap-3 overflow-x-auto/);
});

test("the band's crossfade is short, the old band leaving first, reduced motion shorter still", () => {
  assert.ok(BAND_TIMING.out <= BAND_TIMING.in && BAND_TIMING.in <= 300);
  assert.ok(BAND_TIMING.quick < BAND_TIMING.out && BAND_TIMING.reduced < BAND_TIMING.out);
});
