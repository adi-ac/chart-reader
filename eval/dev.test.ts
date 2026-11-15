import type { BetaMessage, MessageCreateParamsBase } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { splitWire, toWire } from "../src/lib/reading/schema";
import type { MessagesApi, TokenUsage } from "../src/lib/read/api";
import { READ_SYSTEM_PROMPT } from "../src/lib/read/prompt";
import type { CostBaseline } from "./cost";
import { chartReading } from "./fixtures";
import { loadDevCharts, loadErrata, loadHoldoutCharts } from "./keys";
import { RefusedToStart, runEval } from "./runner";
import { latestOfficialLink1Report, runSuite } from "./suite";

const tmp = (prefix: string) => mkdtempSync(path.join(tmpdir(), prefix));
const loadImage = () => ({ data: Buffer.from("not really an image"), mediaType: "image/png" as const });
const READ = chartReading();
const usage = (output: number): TokenUsage => ({ inputTokens: 1000, outputTokens: output, cacheCreationInputTokens: 0, cacheReadInputTokens: 0 });
const baseline = (output = 1000): CostBaseline => ({
  measuredOn: "2026-11-15T00:00:00Z",
  model: "claude-opus-5-5",
  read: { structure: usage(output), details: usage(output) },
  judge: usage(output / 4),
  structure: splitWire(toWire(READ)).structure,
  reading: READ,
});

function fakeApi() {
  const wire = splitWire(toWire(READ));
  let sends = 0;
  const message = (body: unknown) =>
    ({
      model: "claude-opus-5-5",
      stop_reason: "end_turn",
      stop_details: null,
      usage: { input_tokens: 1000, output_tokens: 1000, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, iterations: null },
      content: [{ type: "text", text: JSON.stringify(body) }],
    }) as unknown as BetaMessage;
  const isCall2 = (p: MessageCreateParamsBase) => JSON.stringify(p.messages).includes("Step 2 of 2");
  const api: MessagesApi = {
    async send(params) {
      sends++;
      if (params.system !== READ_SYSTEM_PROMPT) {
        return message({ traps: [], contradictions: [], passCondition: { applies: false, met: null, why: "" }, defectsAsserted: [] });
      }
      return message(isCall2(params) ? wire.details : wire.structure);
    },
    async countTokens() {
      return 1500;
    },
  };
  return { api, sends: () => sends };
}

test("eval:dev runs only the retired holdout charts, scored against their frozen keys", () => {
  const dev = loadDevCharts();
  assert.deepEqual(dev.map((c) => c.file), ["holdout/holdout-donut_0270.jpg"]);
  assert.ok(dev.every((c) => c.group === "dev" && c.key.slot === "holdout" && c.key.expected_path === "read"));
  assert.ok(dev.every((c) => !loadHoldoutCharts().some((h) => h.file === c.file)));
});

test("eval:dev refuses anything that isn't a retired holdout chart", () => {
  const errata = loadErrata();
  assert.throws(() => loadDevCharts({ ...errata, retired_holdout: [] }), /No retired holdout charts/);
  assert.throws(
    () => loadDevCharts({ ...errata, retired_holdout: [{ file: "truncated-axis-1_0269.jpg", date: "2026-11-15", reason: "x" }] }),
    /isn't a holdout chart in the frozen key/,
  );
});

test("eval:dev takes no chart arguments", async () => {
  assert.equal(await runSuite("dev", ["truncated-axis-1_0269.jpg"]), 1);
});

test("a dev report is labelled a development check, not a holdout result", async () => {
  const { api } = fakeApi();
  const dir = tmp("chartreader-dev-");
  const result = await runEval({ api, charts: loadDevCharts(), loadImage, baseline: baseline(), outDir: dir, concurrency: 1, suite: "dev" });
  assert.equal(result.records.length, 3);
  const md = readFileSync(result.reportPath, "utf8");
  assert.match(md, /^# Development check, not a holdout result: (PASS|FAIL)/);
  assert.doesNotMatch(md, /^# Holdout eval/m);
  const json = JSON.parse(readFileSync(path.join(dir, "report.json"), "utf8"));
  assert.equal(json.suite, "dev");
  assert.equal(json.dev.expectedRuns, 3);
  assert.equal(json.holdout, undefined);
});

test("eval:dev has the same budget guard", async () => {
  const { api, sends } = fakeApi();
  await assert.rejects(
    runEval({ api, charts: loadDevCharts(), loadImage, baseline: baseline(1_000_000), outDir: tmp("chartreader-dev-"), suite: "dev" }),
    (err: unknown) => err instanceof RefusedToStart && /over the \$12 budget/.test(err.message),
  );
  assert.equal(sends(), 0);
});

test("a dev report never counts as an official link-1 report", () => {
  const dir = tmp("chartreader-results-");
  mkdirSync(path.join(dir, "2026-01-01T00-00-00-000Z-dev"));
  writeFileSync(path.join(dir, "2026-01-01T00-00-00-000Z-dev", "report.json"), JSON.stringify({ suite: "dev", status: "complete" }));
  assert.equal(latestOfficialLink1Report(dir), null);
});
