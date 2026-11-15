// npm run eval            run all 39 link-1 runs and 12 not-supported runs
// npm run eval -- --dry-run   check the key, list the runs, project the cost; nothing billed
//
// There's deliberately no way to run one chart: PRODUCT.md says to rerun all
// 39 after a fix, never single charts until they look good.

import { readFileSync } from "node:fs";
import path from "node:path";
import { messagesApi } from "../src/lib/read/api";
import { createAnthropicClient } from "../src/lib/read/client";
import { mediaTypeFor } from "../src/lib/read/readChart";
import { BUDGET_USD, RUNS_PER_CHART, loadBaseline, projectCost } from "./cost";
import { TEST_SET_DIR, loadEvalCharts, unkeyedImages } from "./keys";
import { RefusedToStart, describeError, runEval } from "./runner";

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const unknown = args.filter((a) => a !== "--dry-run");
  if (unknown.length > 0) {
    console.error(`Unknown argument: ${unknown.join(" ")}. The only flag is --dry-run.`);
    return 1;
  }
  const dryRun = args.includes("--dry-run");

  const charts = loadEvalCharts();
  console.log("answer-keys.json matches its frozen hash.");
  for (const file of unkeyedImages(charts)) {
    console.warn(`Warning: ${file} is in test-set/ but not in the answer key. It won't run.`);
  }
  const link1 = charts.filter((c) => c.group === "link1");
  const notSupported = charts.filter((c) => c.group === "not_supported");
  console.log(
    `${charts.length * RUNS_PER_CHART} planned runs: ${link1.length} link-1 charts × ${RUNS_PER_CHART} = ${link1.length * RUNS_PER_CHART}, plus ${notSupported.length} not-supported × ${RUNS_PER_CHART} = ${notSupported.length * RUNS_PER_CHART}.`,
  );
  for (const c of charts) console.log(`  ${c.group === "link1" ? "link-1" : "not-supported"}  ${c.file}`);

  const loadImage = (file: string) => ({
    data: readFileSync(path.join(TEST_SET_DIR, file)),
    mediaType: mediaTypeFor(file),
  });
  const baseline = loadBaseline();
  const api = messagesApi(createAnthropicClient());

  if (dryRun) {
    if (!baseline) {
      console.log("\nNo cost baseline yet. Run `npm run eval:baseline` first; the real run refuses to start without it.");
      return 0;
    }
    const projection = await projectCost(
      api,
      charts.map((chart) => ({ chart, image: loadImage(chart.file) })),
      baseline,
    );
    const t = projection.uncachedTail;
    console.log(`\nProjected cost (token counts are free; nothing was billed):`);
    console.log(
      `  Each read call's input up to the image is cached: run 1 writes it, runs 2 and 3 read it. Uncached tail from the baseline: call 1 ${t.structure} tokens, call 2 ${t.details}.`,
    );
    for (const c of projection.charts) {
      console.log(
        `  $${c.usd.toFixed(3).padStart(6)}  ${c.file}  (input tokens: call 1 ${c.structureInputTokens}, call 2 ${c.detailsInputTokens}, judge ${c.judgeInputTokens})`,
      );
    }
    console.log(
      `Total for ${projection.runs} reads (two calls each) and ${projection.runs} judge calls: $${projection.totalUsd.toFixed(2)}. Budget $${BUDGET_USD}: ${projection.withinBudget ? "within budget" : "OVER BUDGET, the real run will refuse to start"}.`,
    );
    return 0;
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outDir = path.resolve(process.cwd(), "eval/results", stamp);
  try {
    const result = await runEval({
      api,
      charts,
      loadImage,
      baseline,
      outDir,
      log: (line) => console.log(line),
    });
    console.log(`\nReport: ${path.relative(process.cwd(), result.reportPath)}`);
    if (!result.status.complete) {
      console.log(`INCOMPLETE, not an official result: ${result.status.reason}`);
      return 2;
    }
    const passed = result.records.filter((r) => r.group === "link1").every((r) => r.score.pass);
    console.log(`Link 1: ${passed ? "PASS" : "FAIL"}. Spent $${result.spentUsd.toFixed(2)}.`);
    return passed ? 0 : 1;
  } catch (err) {
    if (err instanceof RefusedToStart) {
      console.error(err.message);
      return 1;
    }
    throw err;
  }
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(describeError(err));
    process.exit(1);
  },
);
