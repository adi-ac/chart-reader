// Comparison runs (2026-11-28): the read on another model or effort, priced on that model, and
// never taken for the official link-1 result.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { MODEL } from "../src/lib/read/api";
import { costOf } from "../src/lib/read/price";
import { READ_EFFORT, detailsRequest, structureRequest } from "../src/lib/read/readChart";
import { latestOfficialLink1Report } from "./suite";

const image = { data: Buffer.from([1, 2, 3]), mediaType: "image/png" as const };

test("the read's requests keep the live model and effort unless a comparison run sets them", () => {
  const live = structureRequest(image);
  assert.equal(live.model, MODEL);
  assert.equal(live.output_config?.effort, READ_EFFORT);
  const sonnet = structureRequest(image, { model: "claude-sonnet-5-5", effort: "high" });
  assert.equal(sonnet.model, "claude-sonnet-5-5");
  const medium = detailsRequest(image, { path: "not_supported", message: "", reasons: [], detectedType: "", supported: [], chart: null }, { effort: "medium" });
  assert.equal(medium.model, MODEL);
  assert.equal(medium.output_config?.effort, "medium");
});

test("a call is priced on its own model: Sonnet 5.5 at half Opus 5.5's list prices", () => {
  const usage = { inputTokens: 1000, outputTokens: 4000, cacheCreationInputTokens: 7000, cacheReadInputTokens: 6000 };
  assert.ok(Math.abs(costOf(usage, "claude-sonnet-5-5") * 2 - costOf(usage)) < 1e-12);
  assert.throws(() => costOf(usage, "claude-unknown"));
});

test("a comparison run's report is never the official link-1 report", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "results-"));
  const report = (name: string, json: object) => {
    mkdirSync(path.join(dir, name));
    writeFileSync(path.join(dir, name, "report.json"), JSON.stringify(json));
  };
  report("2026-11-15T20-22-15-324Z", { suite: "link1", status: "complete" });
  report("2026-11-28T10-00-00-000Z-variant-sonnet-high", { suite: "link1", status: "complete", variant: { label: "sonnet-high" } });
  assert.equal(latestOfficialLink1Report(dir), "2026-11-15T20-22-15-324Z");
});
