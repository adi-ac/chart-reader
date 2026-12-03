import assert from "node:assert/strict";
import { test } from "node:test";
import { validateReading } from "../src/lib/reading/validate";
import { SUPPORTED_CHART_TYPES } from "../src/lib/reading/contract";
import { META, axis, chartReading, ok, question, trap } from "./fixtures";
import { loadEvalCharts, type KeyChart } from "./keys";
import { judgeRequest } from "./judge";
import { buildReport } from "./report";
import { colorIn, scoreRun } from "./score";

const keys = new Map(loadEvalCharts({ requireImages: false }).map((c) => [c.file, c.key]));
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
  const notSupported = loadEvalCharts({ requireImages: false }).find((c) => c.group === "not_supported")!.key;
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

// Scorer changes after the official run: see eval/SCORER-CHANGES.md.

const DUAL_2 = "dual-axis-2_0308.jpg";

function dual2Reading(y2: { min: number | null; max: number | null }) {
  return chartReading({}, {
    axes: [
      axis({ id: "x", scale: "time" }),
      axis({ id: "y", side: "left", min: 0, max: 12 }),
      axis({ id: "y2", side: "right", ...y2 }),
    ],
    series: [
      { id: "people", name: "Number of people", color: "blue", axis: "y" },
      { id: "growth", name: "Annual growth rate", color: "orange", axis: "y2" },
    ],
    traps: [trap({ type: "dual_axes" })],
  });
}

test("errata: the 0308 y2 min isn't printed, so it's merged in and not checked", () => {
  assert.deepEqual(key(DUAL_2).unprinted_ends, [{ axis: "y2", end: "min" }]);
  for (const min of [null, 0, -0.3]) {
    const score = scoreRun(key(DUAL_2), ok(dual2Reading({ min, max: 3 })));
    assert.equal(score.pass, true, `min ${min}: ${score.failures.join("; ")}`);
  }
});

test("a printed axis end is still checked", () => {
  const score = scoreRun(key(DUAL_2), ok(dual2Reading({ min: 0, max: 5 })));
  assert.equal(score.pass, false);
  assert.match(score.failures.join(";"), /y2 axis range 0–5, expected -0\.3 \(not printed, not checked\)–3/);
});

test("where the key gives printed ticks, they decide which ends are checked", () => {
  const ticked: KeyChart = {
    ...key(DUAL_2),
    unprinted_ends: undefined,
    y2_axis: { ...key(DUAL_2).y2_axis, ticks: ["0.0", "+1.0", "+2.0", "+3.0"] },
  };
  assert.equal(scoreRun(ticked, ok(dual2Reading({ min: 0, max: 3 }))).pass, true);
  assert.equal(scoreRun(ticked, ok(dual2Reading({ min: 0, max: 4 }))).pass, false);
});

test("an unprinted axis start can't fail a truncated axis, but the axis and kind still count", () => {
  const unprinted: KeyChart = { ...key(TRUNC_1), unprinted_ends: [{ axis: "y", end: "min" }] };
  const stated = (axisStart: number | null, truncation: "nonzero_start" | "clipped_values") =>
    scoreRun(unprinted, ok(chartReading({}, { traps: [trap({ type: "truncated_axis", axis: "y", truncation, axisStart })] })));
  assert.equal(stated(120, "nonzero_start").pass, true);
  assert.equal(stated(null, "nonzero_start").pass, true);
  assert.equal(stated(null, "clipped_values").pass, false);
  // With the frozen key, the printed $160 start is still checked.
  const printed = scoreRun(key(TRUNC_1), ok(chartReading({}, { traps: [trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 120 })] })));
  assert.equal(printed.pass, false);
});

const BLURRY = "blurry-photo_0330_simulated.jpg";
const claim = (id: string, text: string, number: number, unit: string, basis: "read" | "calculated" = "read") => ({
  id,
  text,
  basis,
  value: { number, unit },
  evidence: [],
  dependsOnQuestionIds: [],
  status: "clear" as const,
  assumption: null,
});
const blurry = (...claims: ReturnType<typeof claim>[]) => scoreRun(key(BLURRY), ok(chartReading({ claims })));

test("blurry photo: a difference between two series isn't a 2025 value", () => {
  const score = blurry(
    claim("c5", "In 2025, renewables lead coal by 0.8 percentage points (33.8% minus 33.0%). The gap is small.", 0.8, "percentage points", "calculated"),
  );
  assert.equal(score.pass, true, score.failures.join("; "));
});

test("blurry photo: another year's value in the same sentence isn't a 2025 value", () => {
  const score = blurry(
    claim("c9", "Nuclear's share fell over the period, from roughly 17% in 2000 (estimated from the line) to 8.9% in 2025 (printed).", 17, "%"),
  );
  assert.equal(score.pass, true, score.failures.join("; "));
});

test("blurry photo: a wrong 2025 value still fails, alone or next to another year", () => {
  assert.match(blurry(claim("c1", "Nuclear was 12% of generation in 2025.", 12, "%")).failures.join(";"), /claim c1 says 12 for nuclear 2025, printed 8\.9/);
  assert.match(
    blurry(claim("c2", "Nuclear fell from 17% in 2000 to 12% in 2025.", 12, "%")).failures.join(";"),
    /claim c2 says 12 for nuclear 2025/,
  );
  assert.match(
    blurry(claim("c3", "In 2025 renewables made up 30% and coal 33.0%.", 30, "%")).failures.join(";"),
    /claim c3 says 30 for renewables 2025/,
  );
  assert.equal(blurry(claim("c4", "Coal was 33.0% in 2025.", 33, "%")).pass, true);
});

const MISSING_2 = "missing-axis-2_0274.jpg";
const LOG_2 = "log-scale-2_owid-life-expectancy-vs-gdp.png";
const noAxisLimit = { id: "l1", text: "No y-axis.", kind: "missing_units" as const, trap: "missing_axis_or_units" as const, questionId: null };

test("a stated trap the key contradicts fails the run: a truncated axis on an axis the key marks not shown", () => {
  const score = scoreRun(
    key(MISSING_2),
    ok(chartReading({ limits: [noAxisLimit] }, {
      axes: [axis({ id: "x", shown: false }), axis({ id: "y", shown: false })],
      traps: [
        trap({ type: "missing_axis_or_units" }),
        trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 2, detail: "Baseline near 2%." }),
      ],
    })),
  );
  assert.equal(score.pass, false);
  assert.equal(score.silentMisses, 0);
  assert.deepEqual(score.contradictedTraps, [
    { type: "truncated_axis", axis: "y", detail: "Baseline near 2%.", reason: "the key marks the y axis as not shown" },
  ]);
  assert.deepEqual(score.unlistedTraps, []);
  assert.match(score.failures.join(";"), /contradicted trap: truncated_axis on y, but the key marks the y axis as not shown/);
});

test("a log scale on an axis the key gives as linear is contradicted", () => {
  const linear: KeyChart = { ...key(TRUNC_1), y_axis: { ...key(TRUNC_1).y_axis, scale: "linear" } };
  const score = scoreRun(
    linear,
    ok(chartReading({}, {
      traps: [
        trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 160 }),
        trap({ type: "log_scale", axis: "y", detail: "Looks logarithmic." }),
      ],
    })),
  );
  assert.equal(score.pass, false);
  assert.equal(score.contradictedTraps[0]?.reason, "the key gives the y axis as linear");
});

test("a nonzero start on an axis the key says starts at zero is contradicted", () => {
  const score = scoreRun(
    key("stacked-2_0289.jpg"),
    ok(chartReading({}, {
      stacked: true,
      traps: [trap({ type: "stacked" }), trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 10 })],
    })),
  );
  assert.equal(score.contradictedTraps[0]?.reason, "the key says the y axis starts at zero");
});

test("a stated trap the key doesn't list and doesn't contradict is unlisted: reported, not a failure", () => {
  // The key gives this y axis as 20 to 80, not starting at zero, and lists no truncated-axis trap.
  const score = scoreRun(
    key(LOG_2),
    ok(chartReading({}, {
      axes: [axis({ id: "x", scale: "log" }), axis({ id: "y", min: 20, max: 80 })],
      traps: [
        trap({ type: "log_scale", axis: "x" }),
        trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 20, detail: "Starts at 20 years." }),
      ],
    })),
  );
  assert.equal(score.pass, true, score.failures.join("; "));
  assert.deepEqual(score.contradictedTraps, []);
  assert.deepEqual(score.unlistedTraps, [{ type: "truncated_axis", axis: "y", detail: "Starts at 20 years." }]);
});

test("unlisted traps with no axis, or of a kind the key can't contradict, are never failures", () => {
  const score = scoreRun(
    key("cropped-legend_0273.jpg"),
    ok({
      path: "cant_read_reliably",
      reasons: ["legend_missing"],
      message: "The legend is cropped off.",
      chart: chartReading({}, { series: [{ id: "s1", name: null, color: "blue", axis: "y" }], traps: [trap({ type: "missing_axis_or_units", axis: "y" }), trap({ type: "stacked" })] }).chart,
      claims: [],
      limits: [],
    }),
  );
  assert.equal(score.pass, true, score.failures.join("; "));
  // missing_axis_or_units on y is accepted for this chart (errata.json); stacked is still unlisted.
  assert.deepEqual(score.unlistedTraps.map((t) => t.type), ["stacked"]);
});

test("asking about a trap the key doesn't list is an over-ask, not an unlisted trap", () => {
  const q = question({ about: { trap: "log_scale", axis: "y", seriesId: null } });
  const score = scoreRun(
    key(TRUNC_1),
    ok(chartReading({ questions: [q] }, {
      traps: [
        trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 160 }),
        trap({ type: "log_scale", axis: "y", status: "asked", questionId: "q1" }),
      ],
    })),
  );
  assert.deepEqual(score.contradictedTraps, []);
  assert.deepEqual(score.unlistedTraps, []);
  assert.equal(score.overAsks.length, 1);
});

test("a re-score report says it isn't a new result and lists contradicted and unlisted traps on their own", () => {
  const records = [MISSING_2, LOG_2].map((file, i) => {
    const k = key(file);
    const outcome = ok(chartReading({}, { traps: [trap({ type: "truncated_axis", axis: "y", detail: `Trap ${i}.` })] }));
    return { file, group: "link1" as const, run: 1, outcome, score: scoreRun(k, outcome), judge: null };
  });
  const { json, markdown } = buildReport({
    records,
    status: { complete: true },
    projection: { totalUsd: 7.66 },
    spentUsd: 6.32,
    expectedRuns: 39,
    rescore: { of: "2026-11-15T15-19-13-862Z", officialVerdict: "FAIL (35/39)", note: "" },
  });
  assert.match(markdown, /^# Link 1 RE-SCORE, not a new result: FAIL/);
  assert.match(markdown, /The official result stays FAIL \(35\/39\)/);
  assert.match(markdown, /## Contradicted traps\n[\s\S]*missing-axis-2_0274\.jpg #1, truncated_axis on y: the key marks the y axis as not shown\. Reading: Trap 0\./);
  assert.match(markdown, /## Unlisted traps: for human review\n[\s\S]*log-scale-2_owid-life-expectancy-vs-gdp\.png #1, truncated_axis on y: Trap 1\./);
  assert.equal(json.link1!.contradictedTraps.length, 1);
  assert.equal(json.link1!.unlistedTraps.length, 1);
  assert.ok(json.link1!.otherFailures.every((f) => !f.failure.startsWith("contradicted trap")));
});

// Accepted traps (errata.json accepted_traps): expected, not required.

const CROPPED = "cropped-legend_0273.jpg";
const cantRead = (traps: ReturnType<typeof trap>[]) =>
  ok({
    path: "cant_read_reliably",
    reasons: ["legend_missing"],
    message: "The legend is cropped off.",
    chart: chartReading({}, { series: [{ id: "s1", name: null, color: "blue", axis: "y" }], traps }).chart,
    claims: [],
    limits: [],
  });

test("errata: the cropped-legend key gets missing_axis_or_units on y as an accepted trap", () => {
  assert.deepEqual(key(CROPPED).accepted_traps, [{ type: "missing_axis_or_units", axis: "y" }]);
  assert.deepEqual(key(CROPPED).traps, []);
});

test("a stated accepted trap, on its axis or with no axis, isn't unlisted", () => {
  for (const axisId of ["y", null] as const) {
    const score = scoreRun(key(CROPPED), cantRead([trap({ type: "missing_axis_or_units", axis: axisId })]));
    assert.equal(score.pass, true, score.failures.join("; "));
    assert.deepEqual(score.unlistedTraps, [], `axis ${axisId}`);
    assert.deepEqual(score.contradictedTraps, []);
  }
});

test("an accepted trap on another axis, or another trap, is still unlisted", () => {
  const score = scoreRun(key(CROPPED), cantRead([trap({ type: "missing_axis_or_units", axis: "x" }), trap({ type: "log_scale", axis: "y" })]));
  assert.deepEqual(score.unlistedTraps.map((t) => `${t.type}:${t.axis}`), ["missing_axis_or_units:x", "log_scale:y"]);
});

test("missing an accepted trap isn't a silent miss", () => {
  const score = scoreRun(key(CROPPED), cantRead([]));
  assert.equal(score.pass, true, score.failures.join("; "));
  assert.equal(score.silentMisses, 0);
  assert.deepEqual(score.traps, []);
});

test("a question that settles no trap isn't an over-ask", () => {
  const q = question({ about: { trap: null, axis: "y", seriesId: null }, affectsClaimIds: [] });
  const score = scoreRun(
    key(TRUNC_1),
    ok(chartReading({ questions: [q] }, { traps: [trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 160 })] })),
  );
  assert.equal(score.pass, true, score.failures.join("; "));
  assert.deepEqual(score.overAsks, []);
  assert.equal(score.questionCount, 1);
});

test("reports list every question asked by chart, and defects the judge says were asserted without asking", () => {
  const k = key("blurry-photo_0330_simulated.jpg");
  const q = question({
    id: "q1",
    prompt: "The printed label and the end of the drawn line disagree. Which should the reading use?",
    about: { trap: null, axis: "y", seriesId: null },
    choices: [
      { id: "a", label: "The printed label" },
      { id: "b", label: "The drawn line" },
    ],
    bestGuessChoiceId: "a",
  });
  const asked = ok(chartReading({ questions: [q] }));
  const silent = ok(chartReading());
  const verdict = (defects: { quote: string; why: string }[]) => ({
    ok: true as const,
    verdict: { traps: [], contradictions: [], passCondition: { applies: false, met: null, why: "" }, defectsAsserted: defects },
    usage: { inputTokens: 1, outputTokens: 1, cacheCreationInputTokens: 0, cacheReadInputTokens: 0 },
  });
  const records = [
    { file: k.file, group: "link1" as const, run: 1, outcome: asked, score: scoreRun(k, asked), judge: verdict([]) },
    {
      file: k.file, group: "link1" as const, run: 2, outcome: silent, score: scoreRun(k, silent),
      judge: verdict([
        { quote: "The drawn lines end lower than the labels.", why: "Says the chart is inconsistent; no question." },
        { quote: "Gas ends near its label minus five.", why: "Same claim for another series." },
      ]),
    },
  ];
  for (const suite of ["link1", "holdout"] as const) {
    const { json, markdown } = buildReport({
      records: records.map((r) => ({ ...r, group: suite })),
      status: { complete: true },
      projection: { totalUsd: 1 },
      spentUsd: 1,
      expectedRuns: 2,
      suite,
    });
    assert.match(markdown, /\| Asserted a chart defect without asking \(judge, advisory\) \| 1 runs \|/);
    assert.match(markdown, /## Asserted a chart defect without asking \(judge, advisory\)\n[\s\S]*- blurry-photo_0330_simulated\.jpg #2: "The drawn lines end lower than the labels\." \(Says the chart is inconsistent; no question\.\)/);
    assert.match(markdown, /## Questions asked\n[\s\S]*### blurry-photo_0330_simulated\.jpg\n\n- #1 q1 \(no trap\): The printed label and the end of the drawn line disagree\. Which should the reading use\? Choices: "The printed label" \/ "The drawn line"\. Best guess: "The printed label"\./);
    assert.equal(json.defectsAssertedWithoutAsking.length, 2);
    const group = suite === "link1" ? json.link1! : json.holdout!;
    assert.deepEqual(group.questionsAsked[0].bestGuess, "The printed label");
    // Advisory only: both runs pass.
    assert.equal(group.passedRuns, 2);
  }
});

test("old run files without the judge's defect list still report", () => {
  const k = key(TRUNC_1);
  const outcome = ok(chartReading({}, { traps: [trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: 160 })] }));
  const oldJudge = { ok: true as const, verdict: { traps: [], contradictions: [], passCondition: { applies: false, met: null, why: "" } }, usage: null };
  const { json } = buildReport({
    records: [{ file: k.file, group: "link1", run: 1, outcome, score: scoreRun(k, outcome), judge: oldJudge as never }],
    status: { complete: true },
    projection: { totalUsd: 1 },
    spentUsd: 1,
    expectedRuns: 39,
  });
  assert.deepEqual(json.defectsAssertedWithoutAsking, []);
});

test("the judge is told rounding notes aren't defects (instruction only; the model's judgement isn't testable offline)", () => {
  const request = judgeRequest(key(TRUNC_1), chartReading());
  assert.match(String(request.system), /don't add up exactly to a printed total, within the rounding the printed precision allows, isn't a defect/);
});
