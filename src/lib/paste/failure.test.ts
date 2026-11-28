// The failure messages (failure.ts): fixed wording, one sentence per reason, and a chart type
// named with the right article and no doubled "chart".
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { type Reading, UNREADABLE_REASONS } from "@/lib/reading/contract";
import { CROP_MESSAGE, REASON_SENTENCES, article, cantReadMessage, chartTypeName, failureMessage, notSupportedMessage } from "./failure";

const failures = (name: string) =>
  JSON.parse(readFileSync(`src/app/proto/paste/failures/${name}.reading.json`, "utf8")).reading as Reading;

test("can't read reliably: the first reason's sentence between the two fixed ones", () => {
  assert.equal(
    cantReadMessage({ reasons: ["legend_missing"] }),
    "ChartReader is unable to reliably read this chart. Its legend is cropped off or missing. Please upload a clearer chart to get a more accurate reading.",
  );
  assert.equal(cantReadMessage({ reasons: ["too_blurry", "labels_unreadable"] }), cantReadMessage({ reasons: ["too_blurry"] }));
});

test("every reason in the contract has one sentence: capitalized, no final period", () => {
  assert.deepEqual(Object.keys(REASON_SENTENCES).sort(), [...UNREADABLE_REASONS].sort());
  for (const s of Object.values(REASON_SENTENCES)) {
    assert.match(s, /^[A-Z]/);
    assert.doesNotMatch(s, /[.!?]$/);
  }
});

test("the read's own message is never in the text", () => {
  const r = failures("legend-missing");
  assert.equal(r.path, "cant_read_reliably");
  if (r.path === "cant_read_reliably") assert.ok(!failureMessage(r)!.includes(r.message));
});

test("crop to a single chart: the fixed sentence, with a curly apostrophe", () => {
  assert.equal(CROP_MESSAGE, "This image appears to contain multiple charts. Please crop to one chart that you’d like to analyze.");
  assert.equal(failureMessage(failures("multi-chart")), CROP_MESSAGE);
});

test("not supported: the stored polar-area answer", () => {
  assert.equal(
    failureMessage(failures("polar-area")),
    "This looks like a polar area chart, which is not supported by ChartReader at this time. Please upload a bar, histogram, area, line, donut, or scatter plot chart.",
  );
});

test("not supported: no doubled “chart”", () => {
  for (const t of ["polar area chart", "Sunburst Chart", "sunburst charts", "dot plot (dumbbell chart)", "radar chart (spider)"]) {
    assert.doesNotMatch(notSupportedMessage({ detectedType: t }), /chart\W+chart/i, t);
  }
  assert.equal(chartTypeName("Polar Area Chart"), "polar area");
  assert.equal(chartTypeName("dot plot (dumbbell chart)"), "dot plot");
  assert.equal(chartTypeName("choropleth map"), "choropleth map");
});

test("not supported: a or an by the sound of the type", () => {
  const named = (t: string) => notSupportedMessage({ detectedType: t }).match(/^This looks like (.+?) chart,/)![1];
  assert.equal(named("polar area chart"), "a polar area");
  assert.equal(named("area chart"), "an area");
  assert.equal(named("Organizational chart"), "an organizational");
  assert.equal(named("isotype chart"), "an isotype");
  assert.equal(named("unit chart"), "a unit");
  assert.equal(named("European-style chart"), "a european-style");
  assert.equal(named("hourly heatmap"), "an hourly heatmap");
  assert.equal(named("umbrella chart"), "an umbrella");
  assert.equal(named("one-axis chart"), "a one-axis");
  assert.equal(named("table"), "a table");
  assert.equal(article("x-y"), "an");
});

test("a reading that is a reading has no failure message", () => {
  assert.equal(failureMessage({ path: "read" } as Reading), null);
});

test("every Failures tile has its message", () => {
  for (const name of ["legend-missing", "blurry-photo", "unreadable-photo", "multi-chart", "polar-area"]) {
    assert.ok(failureMessage(failures(name)), name);
  }
  assert.match(failureMessage(failures("unreadable-photo"))!, /The image is too blurry to read\./);
});
