import { APIError } from "@anthropic-ai/sdk";
import type { BetaMessage, MessageCreateParamsBase } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import type { Reading } from "../src/lib/reading/contract";
import { splitWire, toWire } from "../src/lib/reading/schema";
import type { MessagesApi, TokenUsage } from "../src/lib/read/api";
import { READ_SYSTEM_PROMPT } from "../src/lib/read/prompt";
import type { CostBaseline } from "./cost";
import { chartReading, trap } from "./fixtures";
import { loadEvalCharts, loadHoldoutCharts } from "./keys";
import { RefusedToStart, runEval } from "./runner";
import { scoreRun } from "./score";
import { latestOfficialLink1Report, runSuite } from "./suite";

const holdout = loadHoldoutCharts();
const loadImage = () => ({ data: Buffer.from("not really an image"), mediaType: "image/png" as const });
const tmp = (prefix: string) => mkdtempSync(path.join(tmpdir(), prefix));

const usage = (output: number): TokenUsage => ({
  inputTokens: 1000,
  outputTokens: output,
  cacheCreationInputTokens: 0,
  cacheReadInputTokens: 0,
});

const READ = chartReading();

const baseline = (output = 1000): CostBaseline => ({
  measuredOn: "2026-11-15T00:00:00Z",
  model: "claude-opus-5-5",
  read: { structure: usage(output), details: usage(output) },
  judge: usage(output / 4),
  structure: splitWire(toWire(READ)).structure,
  reading: READ,
});

function message(body: unknown, outputTokens: number): BetaMessage {
  return {
    model: "claude-opus-5-5",
    stop_reason: "end_turn",
    stop_details: null,
    usage: { input_tokens: 1000, output_tokens: outputTokens, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, iterations: null },
    content: [{ type: "text", text: JSON.stringify(body) }],
  } as unknown as BetaMessage;
}

const JUDGE_OK = { traps: [], contradictions: [], passCondition: { applies: false, met: null, why: "" } };
const isCall2 = (params: MessageCreateParamsBase) => JSON.stringify(params.messages).includes("Step 2 of 2");

function fakeApi(opts: { reading?: Reading; failOnRead?: number; error?: () => Error } = {}) {
  const wire = splitWire(toWire(opts.reading ?? READ));
  let reads = 0;
  let sends = 0;
  const api: MessagesApi = {
    async send(params) {
      sends++;
      if (params.system !== READ_SYSTEM_PROMPT) return message(JUDGE_OK, 500);
      reads++;
      if (opts.failOnRead === reads && opts.error) throw opts.error();
      return message(isCall2(params) ? wire.details : wire.structure, 2000);
    },
    async countTokens() {
      return 1500;
    },
  };
  return { api, counts: () => ({ reads, sends }) };
}

test("the holdout is the key's 3 holdout charts, verified against the frozen hash", () => {
  assert.deepEqual(
    holdout.map((c) => c.file).sort(),
    ["holdout/holdout-combo_0319.jpg", "holdout/holdout-donut_0270.jpg", "holdout/holdout-scatter_0341.jpg"],
  );
  assert.ok(holdout.every((c) => c.group === "holdout" && c.key.slot === "holdout" && c.key.expected_path === "read"));
  assert.ok(holdout.every((c) => c.key.traps.length === 0));
});

test("a holdout must_state goes to the judge as the pass condition, and nowhere else", () => {
  const donut = holdout.find((c) => c.file.includes("donut"))!;
  assert.ok(donut.key.must_state);
  assert.equal(donut.key.pass_condition, `The reading states this: ${donut.key.must_state}`);
  // The structured score ignores it: a reading that doesn't state it still passes.
  assert.equal(scoreRun(donut.key, { ok: true, reading: READ, meta: null as never }).pass, true);
});

test("the link-1 eval still never plans a holdout chart", () => {
  assert.ok(loadEvalCharts().every((c) => c.group !== "holdout" && !c.file.includes("holdout")));
});

test("holdout scoring: wrong path and contradicted traps fail, unlisted traps don't", () => {
  const combo = holdout.find((c) => c.file.includes("combo"))!.key;
  const score = (reading: Reading) => scoreRun(combo, { ok: true, reading, meta: null as never });
  assert.equal(score(READ).pass, true);
  assert.equal(score({ path: "crop_to_single_chart", message: "Crop." }).pass, false);
  const unlisted = score(chartReading({}, { traps: [trap({ type: "truncated_axis", axis: "y", truncation: "nonzero_start", axisStart: -4 })] }));
  assert.equal(unlisted.pass, true);
  assert.equal(unlisted.unlistedTraps.length, 1);
});

function writeReport(dir: string, name: string, json: object) {
  mkdirSync(path.join(dir, name), { recursive: true });
  writeFileSync(path.join(dir, name, "report.json"), JSON.stringify(json));
}

test("only a complete, official link-1 report counts as one", () => {
  const dir = tmp("chartreader-results-");
  assert.equal(latestOfficialLink1Report(dir), null);
  writeReport(dir, "2026-01-01T00-00-00-000Z", { status: "INCOMPLETE" });
  writeReport(dir, "2026-01-02T00-00-00-000Z-holdout", { suite: "holdout", status: "complete" });
  writeReport(path.join(dir, "2026-01-03T00-00-00-000Z"), "rescore", { rescore: { of: "x" }, status: "complete" });
  assert.equal(latestOfficialLink1Report(dir), null);
  writeReport(dir, "2026-01-04T00-00-00-000Z", { status: "complete" });
  writeReport(dir, "2026-01-05T00-00-00-000Z", { suite: "link1", status: "complete" });
  assert.equal(latestOfficialLink1Report(dir), "2026-01-05T00-00-00-000Z");
  assert.equal(latestOfficialLink1Report(path.join(dir, "missing")), null);
});

test("the official link-1 run on record counts", () => {
  assert.ok(latestOfficialLink1Report());
});

test("the holdout refuses to run, even as a dry run, with no official link-1 report", async () => {
  // The check comes before the dry-run branch, so it guards real runs the same
  // way. Only the dry run is exercised here, so a regression can't make billed calls.
  assert.equal(await runSuite("holdout", ["--dry-run"], tmp("chartreader-no-results-")), 1);
});

test("the holdout takes no per-chart filter", async () => {
  assert.equal(await runSuite("holdout", ["holdout/holdout-donut_0270.jpg"], tmp("chartreader-x-")), 1);
});

test("a holdout run is 9 runs, scored and reported as its own suite", async () => {
  const { api, counts } = fakeApi();
  const dir = tmp("chartreader-holdout-");
  const result = await runEval({
    api, charts: holdout, loadImage, baseline: baseline(), outDir: dir, concurrency: 1,
    suite: "holdout", follows: "2026-11-15T15-19-13-862Z",
  });
  assert.equal(result.status.complete, true);
  assert.equal(result.records.length, 9);
  assert.equal(counts().reads, 18);
  const json = JSON.parse(readFileSync(path.join(dir, "report.json"), "utf8"));
  assert.equal(json.suite, "holdout");
  assert.equal(json.follows, "2026-11-15T15-19-13-862Z");
  assert.equal(json.holdout.verdict, "PASS");
  assert.equal(json.holdout.expectedRuns, 9);
  assert.equal(json.link1, undefined);
  const md = readFileSync(result.reportPath, "utf8");
  assert.match(md, /^# Holdout eval: PASS/);
  assert.match(md, /Run after the official link-1 report 2026-11-15T15-19-13-862Z/);
  assert.doesNotMatch(md, /Not supported/);
});

test("the holdout has the same budget guard and INCOMPLETE handling", async () => {
  const over = fakeApi();
  await assert.rejects(
    runEval({ api: over.api, charts: holdout, loadImage, baseline: baseline(1_000_000), outDir: tmp("chartreader-h-"), suite: "holdout" }),
    (err: unknown) => err instanceof RefusedToStart && /over the \$12 budget/.test(err.message),
  );
  assert.equal(over.counts().sends, 0);

  const billing = fakeApi({
    failOnRead: 3,
    error: () => APIError.generate(402, { type: "error", error: { type: "billing_error", message: "billing" } }, undefined, new Headers()),
  });
  const dir = tmp("chartreader-h-");
  const result = await runEval({ api: billing.api, charts: holdout, loadImage, baseline: baseline(), outDir: dir, concurrency: 1, suite: "holdout" });
  assert.equal(result.status.complete, false);
  assert.match(readFileSync(result.reportPath, "utf8"), /^# Holdout eval: INCOMPLETE — not an official result/);
});
