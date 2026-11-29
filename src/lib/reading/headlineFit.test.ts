// headlineFit: Adi's headline rules (2026-11-30) as code can check them. The Recreated readings are
// checked against it in samples/recreated/readings.test.ts; these cover what a real read can get wrong.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ferryReading } from "@/app/test-screen/ferry-reading";
import { headlineFit, linesAt1440 } from "./headlineFit";

// EIA's pair, the standard, measured 3 and 3 lines in the browser.
const EIA_HEADLINE = "U.S. electricity sales to end users grew from about 1 quad in 1950 to about 14 quads in 2025";
const EIA_SUB =
  "The share of energy lost in the electrical system fell from about 73% to about 59% (estimated from the drawing), so more energy was still lost than sold in every year.";

test("EIA's pair wraps to three lines each at 1440, as in the browser", () => {
  assert.equal(linesAt1440(EIA_HEADLINE, "headline"), 3);
  assert.equal(linesAt1440(EIA_SUB, "subheading"), 3);
});

test("a one-sentence headline has no subheading", () => {
  const fit = headlineFit({ ...ferryReading, headline: "Riders nearly tripled after 2020." });
  assert.ok(!fit.ok);
  assert.ok(fit.problems.includes("no subheading"));
});

test("a headline that runs past three lines, or a one-line subheading, fails", () => {
  const long = `${EIA_HEADLINE}, while the share of energy lost in the electrical system fell from about 73% to about 59% over the same years. A short one.`;
  const fit = headlineFit({ ...ferryReading, headline: long });
  assert.ok(fit.problems.some((p) => p.startsWith("the headline is")));
  assert.ok(fit.problems.some((p) => p.startsWith("the subheading is 1 line")));
});

test("a number that isn't in the claims or limits fails", () => {
  const fit = headlineFit({ ...ferryReading, headline: `${EIA_HEADLINE}. ${EIA_SUB}` });
  assert.ok(fit.problems.some((p) => p.startsWith("numbers not in the claims or limits")));
});
