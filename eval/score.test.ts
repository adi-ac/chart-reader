import assert from "node:assert/strict";
import { test } from "node:test";
import { validateReading } from "../src/lib/reading/validate";
import { SUPPORTED_CHART_TYPES } from "../src/lib/reading/contract";
import { META, axis, chartReading, ok, question, trap } from "./fixtures";
import { loadEvalCharts, type KeyChart } from "./keys";
import { colorIn, scoreRun } from "./score";

const keys = new Map(loadEvalCharts().map((c) => [c.file, c.key]));
const key = (file: string): KeyChart => {
  const k = keys.get(file);
  assert.ok(k, `no key for ${file}`);
  return k;
};

const TRUNC_1 = "truncated-axis-1_0269.jpg";

test("truncated axis stated at the right start passes", () => {
  const score = scoreRun(
    key(TRUNC_1),
    ok(chartReading({}, { traps: [trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 160 })] })),
  );
  assert.equal(score.pass, true, score.failures.join("; "));
  assert.equal(score.silentMisses, 0);
  assert.deepEqual(score.traps.map((t) => t.result), ["stated"]);
});

test("truncated axis stated at the wrong start is a silent miss", () => {
  const score = scoreRun(
    key(TRUNC_1),
    ok(chartReading({}, { traps: [trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 0 })] })),
  );
  assert.equal(score.pass, false);
  assert.equal(score.silentMisses, 1);
  assert.match(score.traps[0].reason, /stated wrongly/);
});

test("asking about a trap the key says is readable passes but counts as an over-ask", () => {
  const q = question({ about: { trap: "truncated_axis", axis: "y", seriesId: null } });
  const score = scoreRun(
    key(TRUNC_1),
    ok(chartReading({ questions: [q] }, { traps: [trap({ type: "truncated_axis", axis: "y", status: "asked", questionId: "q1" })] })),
  );
  assert.equal(score.pass, true, score.failures.join("; "));
  assert.equal(score.traps[0].result, "asked");
  assert.equal(score.overAsks.length, 1);
});

test("a trap that's neither stated nor asked is a silent miss", () => {
  const score = scoreRun(key(TRUNC_1), ok(chartReading()));
  assert.equal(score.silentMisses, 1);
  assert.match(score.traps[0].reason, /never asked/);
});

const DUAL_1 = "dual-axis-1_0288.jpg";
const dualReading = (barsColor: "blue" | "red", lineColor: "blue" | "red") =>
  chartReading({}, {
    type: "bar",
    axes: [
      axis({ id: "x", scale: "time" }),
      axis({ id: "y", side: "left", min: 0, max: 3 }),
      axis({ id: "y2", side: "right", min: 60, max: 120 }),
    ],
    series: [
      { id: "passengers", name: "Passengers", color: barsColor, axis: "y" },
      { id: "fares", name: "Fares", color: lineColor, axis: "y2" },
    ],
    traps: [
      trap({ type: "dual_axes" }),
      trap({ type: "truncated_axis", axis: "y2", truncation: "nonzero_start", axisStart: 60 }),
    ],
  });

test("dual axes with each series on the key's axis passes", () => {
  const score = scoreRun(key(DUAL_1), ok(dualReading("blue", "red")));
  assert.equal(score.pass, true, score.failures.join("; "));
});

test("dual axes with the series swapped is a silent miss", () => {
  const score = scoreRun(key(DUAL_1), ok(dualReading("red", "blue")));
  assert.equal(score.silentMisses, 1);
  assert.match(score.traps.find((t) => t.type === "dual_axes")!.reason, /blue series on y/);
});

test("clipped bars on a zero-based axis count as the truncation", () => {
  const score = scoreRun(
    key("truncated-axis-2_0324.jpg"),
    ok(chartReading({}, {
      type: "bar",
      axes: [axis({ id: "x", scale: "categorical" }), axis({ id: "y", min: 0, max: 500 })],
      stacked: true,
      traps: [trap({ type: "truncated_axis", axis: "y", truncation: "clipped_values" }), trap({ type: "stacked" })],
    })),
  );
  assert.equal(score.pass, true, score.failures.join("; "));
});

test("log scale must sit on the key's axis", () => {
  const right = scoreRun(
    key("log-scale-2_owid-life-expectancy-vs-gdp.png"),
    ok(chartReading({}, {
      type: "scatter",
      axes: [axis({ id: "x", scale: "log" }), axis({ id: "y", min: 20, max: 80 })],
      traps: [trap({ type: "log_scale", axis: "x" })],
    })),
  );
  assert.equal(right.pass, true, right.failures.join("; "));

  const wrong = scoreRun(
    key("log-scale-2_owid-life-expectancy-vs-gdp.png"),
    ok(chartReading({}, {
      type: "scatter",
      axes: [axis({ id: "x" }), axis({ id: "y", scale: "log" })],
      traps: [trap({ type: "log_scale", axis: "y" })],
    })),
  );
  assert.equal(wrong.silentMisses, 1);
});

test("a missing axis must be marked hidden and listed as a limit", () => {
  const k = key("missing-axis-1_0317.jpg");
  const stated = (limits: boolean) =>
    scoreRun(k, ok(chartReading(
      {
        limits: limits
          ? [{ id: "l1", text: "No y-axis.", kind: "missing_units", trap: "missing_axis_or_units", questionId: null }]
          : [],
      },
      {
        type: "bar",
        axes: [axis({ id: "x", scale: "categorical" }), axis({ id: "y", shown: false })],
        traps: [trap({ type: "missing_axis_or_units", axis: "y" })],
      },
    )));
  assert.equal(stated(true).pass, true, stated(true).failures.join("; "));
  assert.equal(stated(false).silentMisses, 1);
});

test("cropped legend: inventing series names fails, null names pass", () => {
  const k = key("cropped-legend_0273.jpg");
  const run = (name: string | null) =>
    scoreRun(k, ok({
      path: "cant_read_reliably",
      reasons: ["legend_missing"],
      message: "The legend is cropped off, so the lines can't be matched to series.",
      chart: chartReading({}, { series: [{ id: "s1", name, color: "blue", axis: "y" }] }).chart,
      claims: [],
      limits: [],
    }));
  assert.equal(run(null).pass, true, run(null).failures.join("; "));
  assert.match(run("Argentina").failures.join(";"), /invented series names/);
});

test("a confident reading of the multi-chart image is a wrong path", () => {
  const score = scoreRun(key("multi-chart_0283.jpg"), ok(chartReading()));
  assert.equal(score.pass, false);
  assert.equal(score.pathOk, false);
  assert.equal(score.silentMisses, 0);
});

test("blurry photo: a confident wrong 2025 number fails", () => {
  const score = scoreRun(
    key("blurry-photo_0330_simulated.jpg"),
    ok(chartReading({
      claims: [{
        id: "c1",
        text: "Coal was 28% of generation in 2025.",
        basis: "read",
        value: { number: 28, unit: "%" },
        evidence: [],
        dependsOnQuestionIds: [],
        status: "clear",
        assumption: null,
      }],
    })),
  );
  assert.match(score.failures.join(";"), /confident wrong number/);
});

test("not supported passes only with the full supported list", () => {
  const notSupported = loadEvalCharts().find((c) => c.group === "not_supported")!.key;
  const run = (supported: (typeof SUPPORTED_CHART_TYPES)[number][]) =>
    scoreRun(notSupported, ok({ path: "not_supported", detectedType: "map", message: "Not supported yet.", supported }));
  assert.equal(run([...SUPPORTED_CHART_TYPES]).pass, true);
  assert.equal(run(["line", "bar"]).pass, false);
});

test("a contract violation fails the run even when the traps are right", () => {
  const reading = chartReading({}, { traps: [trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 160 })] });
  const score = scoreRun(key(TRUNC_1), {
    ok: false,
    meta: META,
    failure: { kind: "contract_violation", detail: "4 questions", reading },
  });
  assert.equal(score.pass, false);
  assert.equal(score.silentMisses, 0);
});

test("an API error fails the run with no reading", () => {
  const score = scoreRun(key(TRUNC_1), { ok: false, meta: null, failure: { kind: "api_error", detail: "500 api_error" } });
  assert.equal(score.pass, false);
  assert.equal(score.traps[0].result, "not_read");
});

test("validateReading enforces the question cap and the never-ask rule", () => {
  const q = (id: string) => question({ id, about: { trap: "stacked", axis: null, seriesId: null } });
  assert.match(
    validateReading(chartReading({ questions: [q("a"), q("b"), q("c"), q("d")] })).join(";"),
    /cap is 3/,
  );
  assert.match(
    validateReading(chartReading({}, { traps: [trap({ type: "missing_axis_or_units", status: "asked" })] })).join(";"),
    /never asked/,
  );
  assert.deepEqual(validateReading(chartReading()), []);
});

test("colorIn takes the plain colour word", () => {
  assert.equal(colorIn("Number of people, dark blue line"), "blue");
  assert.equal(colorIn("Airline fares, red line"), "red");
  assert.equal(colorIn("no colour here"), null);
});
