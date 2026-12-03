import { APIError } from "@anthropic-ai/sdk";
import type { BetaMessage } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import type { MessageCreateParamsBase } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { Reading } from "../src/lib/reading/contract";
import { splitWire, toWire } from "../src/lib/reading/schema";
import type { MessagesApi, TokenUsage } from "../src/lib/read/api";
import { READ_SYSTEM_PROMPT } from "../src/lib/read/prompt";
import { BUDGET_USD, RUNS_PER_CHART, costOf, projectCost, type CostBaseline } from "./cost";
import { chartReading } from "./fixtures";
import { loadEvalCharts } from "./keys";
import { RefusedToStart, runEval } from "./runner";

const charts = loadEvalCharts({ requireImages: false });
const loadImage = () => ({ data: Buffer.from("not really an image"), mediaType: "image/png" as const });

const usage = (output: number): TokenUsage => ({
  inputTokens: 1000,
  outputTokens: output,
  cacheCreationInputTokens: 0,
  cacheReadInputTokens: 0,
});

const CROP: Reading = { path: "crop_to_single_chart", message: "Crop to one chart." };

const baseline = (output = 1000): CostBaseline => ({
  measuredOn: "2026-11-15T00:00:00Z",
  model: "claude-opus-5-5",
  read: { structure: usage(output), details: usage(output) },
  judge: usage(output / 4),
  structure: splitWire(toWire(CROP)).structure,
  reading: CROP,
});

// Cast: a partial message with only the fields readChart, judgeRun and the spend tracker read.
function message(body: unknown, outputTokens: number): BetaMessage {
  return {
    model: "claude-opus-5-5",
    stop_reason: "end_turn",
    stop_details: null,
    usage: {
      input_tokens: 1000,
      output_tokens: outputTokens,
      cache_creation_input_tokens: 0,
      cache_read_input_tokens: 0,
      iterations: null,
    },
    content: [{ type: "text", text: JSON.stringify(body) }],
  } as unknown as BetaMessage;
}

const JUDGE_OK = { traps: [], contradictions: [], passCondition: { applies: false, met: null, why: "" }, defectsAsserted: [] };

const isCall2 = (params: MessageCreateParamsBase) => JSON.stringify(params.messages).includes("Step 2 of 2");

/**
 * A fake API that answers every read with the given reading (a crop request by
 * default), call 1 and call 2 separately, or throws on a chosen read call.
 * Read calls are numbered across both calls of every run.
 */
function fakeApi(opts: { reading?: Reading; failOnRead?: number; error?: () => Error; outputTokens?: number } = {}) {
  const wire = splitWire(toWire(opts.reading ?? CROP));
  let reads = 0;
  let sends = 0;
  const api: MessagesApi = {
    async send(params) {
      sends++;
      if (params.system === READ_SYSTEM_PROMPT) {
        reads++;
        if (opts.failOnRead === reads && opts.error) throw opts.error();
        return message(isCall2(params) ? wire.details : wire.structure, opts.outputTokens ?? 2000);
      }
      return message(JUDGE_OK, 500);
    },
    async countTokens() {
      return 1500;
    },
  };
  return { api, counts: () => ({ reads, sends }) };
}

const apiError = (status: number, type: string) => () =>
  APIError.generate(status, { type: "error", error: { type, message: `${type} for test` } }, undefined, new Headers());

const outDir = () => mkdtempSync(path.join(tmpdir(), "chartreader-eval-"));

for (const [status, type] of [
  [402, "billing_error"],
  [429, "rate_limit_error"],
  [529, "overloaded_error"],
] as const) {
  test(`a ${status} mid-run stops the eval and marks it INCOMPLETE without scoring failures`, async () => {
    const { api } = fakeApi({ failOnRead: 5, error: apiError(status, type) });
    const dir = outDir();
    const result = await runEval({ api, charts, loadImage, baseline: baseline(), outDir: dir, concurrency: 1 });

    assert.equal(result.status.complete, false);
    assert.equal(result.records.length, 4);
    assert.ok(result.records.every((r) => r.outcome.ok || r.outcome.failure.kind !== "api_error"));
    const md = readFileSync(result.reportPath, "utf8");
    assert.match(md, /^# Link 1 eval: INCOMPLETE — not an official result/);
    assert.doesNotMatch(md, /Link 1 eval: (PASS|FAIL)/);
    const json = JSON.parse(readFileSync(path.join(dir, "report.json"), "utf8"));
    assert.equal(json.status, "INCOMPLETE");
    assert.equal(json.link1.verdict, null);
  });
}

test("a message about a spend limit is treated as a budget error", async () => {
  const { api } = fakeApi({
    failOnRead: 2,
    error: () => APIError.generate(400, { type: "error", error: { type: "invalid_request_error", message: "Workspace spend limit reached" } }, undefined, new Headers()),
  });
  const result = await runEval({ api, charts, loadImage, baseline: baseline(), outDir: outDir(), concurrency: 1 });
  assert.equal(result.status.complete, false);
});

test("the budget is $12, for the pre-flight check and the mid-run stop", () => {
  assert.equal(BUDGET_USD, 12);
});

test("actual spend passing the budget stops the eval", async () => {
  // Each read reports 150k output tokens ($3), far above the baseline the projection used.
  const { api } = fakeApi({ outputTokens: 150_000 });
  const result = await runEval({ api, charts, loadImage, baseline: baseline(), outDir: outDir(), concurrency: 1 });
  assert.equal(result.status.complete, false);
  assert.ok(!result.status.complete && /passed the \$12 budget/.test(result.status.reason));
  // The stop comes after the first run that takes spend past the budget.
  const perRun = costOf(usage(150_000)) + costOf(usage(500));
  assert.equal(result.records.length, Math.floor(BUDGET_USD / perRun) + 1);
});

test("an ordinary API error fails that run and the eval carries on", async () => {
  const { api } = fakeApi({ failOnRead: 1, error: apiError(500, "api_error") });
  const dir = outDir();
  const result = await runEval({ api, charts, loadImage, baseline: baseline(), outDir: dir, concurrency: 1 });

  assert.equal(result.status.complete, true);
  assert.equal(result.records.length, 51);
  const failed = result.records.find((r) => !r.outcome.ok && r.outcome.failure.kind === "api_error");
  assert.ok(failed);
  assert.equal(failed.score.pass, false);
  assert.equal(readdirSync(path.join(dir, "runs")).length, 51);
  assert.match(readFileSync(result.reportPath, "utf8"), /^# Link 1 eval: FAIL/);
});

test("a projection over $12 refuses to start, and nothing is sent", async () => {
  const { api, counts } = fakeApi();
  await assert.rejects(
    runEval({ api, charts, loadImage, baseline: baseline(100_000), outDir: outDir() }),
    (err: unknown) => err instanceof RefusedToStart && /over the \$12 budget/.test(err.message),
  );
  assert.equal(counts().sends, 0);
});

test("a read path makes two calls per run, and both count toward spend", async () => {
  const { api, counts } = fakeApi({ reading: chartReading() });
  const result = await runEval({ api, charts, loadImage, baseline: baseline(), outDir: outDir(), concurrency: 1 });

  assert.equal(result.status.complete, true);
  assert.equal(counts().reads, 51 * 2);
  assert.ok(result.records.every((r) => r.outcome.ok && r.outcome.meta.calls.details !== null));
  const perRun = 2 * costOf(usage(2000)) + costOf(usage(500));
  assert.ok(Math.abs(result.spentUsd - 51 * perRun) < 1e-9);
});

test("a crop path skips call 2", async () => {
  const { api, counts } = fakeApi();
  const result = await runEval({ api, charts, loadImage, baseline: baseline(), outDir: outDir(), concurrency: 1 });
  assert.equal(counts().reads, 51);
  assert.ok(result.records.every((r) => r.outcome.meta?.calls.details === null));
});

test("a billing error in call 2 aborts as INCOMPLETE and call 1's spend still counts", async () => {
  const { api } = fakeApi({ reading: chartReading(), failOnRead: 2, error: apiError(402, "billing_error") });
  const result = await runEval({ api, charts, loadImage, baseline: baseline(), outDir: outDir(), concurrency: 1 });

  assert.equal(result.status.complete, false);
  assert.equal(result.records.length, 0);
  assert.ok(Math.abs(result.spentUsd - costOf(usage(2000))) < 1e-9);
});

test("an ordinary API error in call 2 fails that run and the eval carries on", async () => {
  const { api } = fakeApi({ reading: chartReading(), failOnRead: 2, error: apiError(500, "api_error") });
  const result = await runEval({ api, charts, loadImage, baseline: baseline(), outDir: outDir(), concurrency: 1 });

  assert.equal(result.status.complete, true);
  const failed = result.records.filter((r) => !r.outcome.ok);
  assert.equal(failed.length, 1);
  assert.equal(failed[0].score.pass, false);
});

test("each chart's runs go back to back, and different charts run at the same time", async () => {
  // The fake image is the chart's file name, so each read call can say which chart it's for.
  const loadNamed = (file: string) => ({ data: Buffer.from(file), mediaType: "image/png" as const });
  const wire = splitWire(toWire(chartReading()));
  const inFlight = new Map<string, number>();
  const order: string[] = [];
  let maxPerChart = 0;
  let maxCharts = 0;
  const api: MessagesApi = {
    async send(params) {
      if (params.system !== READ_SYSTEM_PROMPT) return message(JUDGE_OK, 500);
      const content = params.messages[0].content as { type: string; source?: { data: string } }[];
      const file = Buffer.from(content[0].source?.data ?? "", "base64").toString();
      const call2 = isCall2(params);
      if (!call2) order.push(file);
      inFlight.set(file, (inFlight.get(file) ?? 0) + 1);
      maxPerChart = Math.max(maxPerChart, inFlight.get(file) ?? 0);
      maxCharts = Math.max(maxCharts, [...inFlight.values()].filter((n) => n > 0).length);
      await new Promise((resolve) => setTimeout(resolve, 2));
      inFlight.set(file, (inFlight.get(file) ?? 1) - 1);
      return message(call2 ? wire.details : wire.structure, 2000);
    },
    async countTokens() {
      return 1500;
    },
  };
  const result = await runEval({ api, charts, loadImage: loadNamed, baseline: baseline(), outDir: outDir(), concurrency: 3 });

  assert.equal(result.status.complete, true);
  assert.equal(maxPerChart, 1);
  assert.equal(maxCharts, 3);
  // Within each chart, run n+1 starts only after run n has finished.
  for (const chart of charts) {
    const runs = result.records.filter((r) => r.file === chart.file).map((r) => r.run);
    assert.deepEqual(runs, [1, 2, 3]);
  }
  assert.equal(order.length, charts.length * RUNS_PER_CHART);
});

test("the projection charges the cache write once per chart and cache reads for the later runs", async () => {
  // 1500 counted tokens per call; the baseline's uncached tail is 1000 per read call.
  const { api } = fakeApi();
  const projection = await projectCost(api, [{ chart: charts[0], image: loadImage() }], baseline());
  const prefix = 500;
  const tail = 1000;
  const readCall = (prefix * 5 + prefix * 0.2 * 2 + tail * 4 * 3) / 1_000_000;
  const judge = (1500 * 4 * 3) / 1_000_000;
  const output = ((1500 + 1500 + 375) * 20 * 3) / 1_000_000;
  assert.ok(Math.abs(projection.totalUsd - (2 * readCall + judge + output)) < 1e-9);
});

test("no baseline refuses to start", async () => {
  const { api, counts } = fakeApi();
  await assert.rejects(
    runEval({ api, charts, loadImage, baseline: null, outDir: outDir() }),
    RefusedToStart,
  );
  assert.equal(counts().sends, 0);
});

test("the eval never plans a holdout chart or a source original", () => {
  assert.equal(charts.length, 17);
  assert.ok(charts.every((c) => !c.file.includes("holdout") && !c.file.includes("-source_")));
});

test("a retried read counts both attempts toward spend and is listed under Retried runs", async () => {
  const outside = chartReading({}, { traps: [{ type: "stacked", axis: null, status: "stated", questionId: null, truncation: null, axisStart: null, detail: "", evidence: [{ x: 0.9, y: 0.2, width: 0.3, height: 0.1 }] }] });
  const { api, counts } = fakeApi({ reading: outside });
  const result = await runEval({ api, charts, loadImage, baseline: baseline(), outDir: outDir(), concurrency: 1 });

  assert.equal(result.status.complete, true);
  assert.equal(counts().reads, 51 * 4);
  assert.ok(result.records.every((r) => r.outcome.meta?.retry?.firstFailure === "chart.traps[0]: region is outside the image (0 to 1)"));
  const perRun = 4 * costOf(usage(2000)) + costOf(usage(500));
  assert.ok(Math.abs(result.spentUsd - 51 * perRun) < 1e-9);
  const md = readFileSync(result.reportPath, "utf8");
  assert.match(md, /\| Retried runs \| 51 \|/);
  assert.match(md, /## Retried runs\n[\s\S]*- blurry-photo_0330_simulated\.jpg #1: first attempt: chart\.traps\[0\]: region is outside the image \(0 to 1\); the retry failed too \(contract_violation\)\./);
});

test("a run that wasn't retried shows Retried runs: 0", async () => {
  const { api } = fakeApi();
  const result = await runEval({ api, charts, loadImage, baseline: baseline(), outDir: outDir(), concurrency: 1 });
  assert.match(readFileSync(result.reportPath, "utf8"), /\| Retried runs \| 0 \|[\s\S]*## Retried runs\n\n[^\n]*\n\nNone\./);
});
