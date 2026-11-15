// Shared by `npm run eval` (eval/run.ts) and `npm run eval:holdout` (eval/holdout.ts).
//
// There's deliberately no way to run one chart: PRODUCT.md says to rerun all
// runs after a fix, never single charts until they look good.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { messagesApi } from "../src/lib/read/api";
import { createAnthropicClient } from "../src/lib/read/client";
import { mediaTypeFor } from "../src/lib/read/readChart";
import { BUDGET_USD, RUNS_PER_CHART, loadBaseline, projectCost } from "./cost";
import {
  TEST_SET_DIR,
  loadDevCharts,
  loadEvalCharts,
  loadHoldoutCharts,
  retiredHoldout,
  unkeyedImages,
  type EvalChart,
} from "./keys";
import type { Suite } from "./report";
import { RefusedToStart, runEval } from "./runner";

export const RESULTS_DIR = path.resolve(process.cwd(), "eval/results");

/**
 * The newest official link-1 report: a complete run of `npm run eval`, not a
 * re-score, not a holdout run, not INCOMPLETE. Null when there's none. Its
 * folder name is returned, for example "2026-11-15T15-19-13-862Z".
 */
export function latestOfficialLink1Report(resultsDir = RESULTS_DIR): string | null {
  if (!existsSync(resultsDir)) return null;
  const official = readdirSync(resultsDir)
    .filter((name) => {
      const file = path.join(resultsDir, name, "report.json");
      if (!existsSync(file)) return false;
      const json = JSON.parse(readFileSync(file, "utf8")) as { suite?: string; rescore?: unknown; status?: string };
      return (json.suite ?? "link1") === "link1" && !json.rescore && json.status === "complete";
    })
    .sort();
  return official.at(-1) ?? null;
}

function plan(suite: Suite): EvalChart[] {
  if (suite === "holdout") {
    const charts = loadHoldoutCharts();
    console.log("answer-keys.json matches its frozen hash.");
    console.log(`${charts.length * RUNS_PER_CHART} planned runs: ${charts.length} holdout charts × ${RUNS_PER_CHART}.`);
    for (const c of charts) console.log(`  holdout  ${c.file}`);
    for (const r of retiredHoldout()) console.log(`  skipped, retired ${r.date}: ${r.file}`);
    return charts;
  }
  if (suite === "dev") {
    const charts = loadDevCharts();
    console.log("answer-keys.json matches its frozen hash.");
    console.log("Development check on retired holdout charts. Not a holdout result.");
    console.log(`${charts.length * RUNS_PER_CHART} planned runs: ${charts.length} retired charts × ${RUNS_PER_CHART}.`);
    for (const c of charts) console.log(`  retired  ${c.file}`);
    return charts;
  }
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
  return charts;
}

/** Runs one suite, or with --dry-run only projects its cost. Returns the process exit code. */
export async function runSuite(suite: Suite, args: string[], resultsDir = RESULTS_DIR): Promise<number> {
  const unknown = args.filter((a) => a !== "--dry-run");
  if (unknown.length > 0) {
    console.error(`Unknown argument: ${unknown.join(" ")}. The only flag is --dry-run.`);
    return 1;
  }
  const dryRun = args.includes("--dry-run");

  // PRODUCT.md: the holdout only counts as the final check after a link-1 run.
  let follows: string | undefined;
  if (suite === "holdout") {
    const official = latestOfficialLink1Report(resultsDir);
    if (!official) {
      console.error("Refusing to run the holdout: there's no official link-1 report yet. Run `npm run eval` first.");
      return 1;
    }
    follows = official;
    console.log(`Follows the official link-1 report ${official}.`);
  }

  const charts = plan(suite);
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
  const outDir = path.join(resultsDir, suite === "link1" ? stamp : `${stamp}-${suite}`);
  try {
    const result = await runEval({
      api,
      charts,
      loadImage,
      baseline,
      outDir,
      suite,
      follows,
      skipped: suite === "holdout" ? retiredHoldout().map(({ file, reason }) => ({ file, reason })) : undefined,
      log: (line) => console.log(line),
    });
    console.log(`\nReport: ${path.relative(process.cwd(), result.reportPath)}`);
    if (!result.status.complete) {
      console.log(`INCOMPLETE, not an official result: ${result.status.reason}`);
      return 2;
    }
    const passed = result.records.filter((r) => r.group === suite).every((r) => r.score.pass);
    const label = { link1: "Link 1", holdout: "Holdout", dev: "Development check (not a holdout result)" }[suite];
    console.log(`${label}: ${passed ? "PASS" : "FAIL"}. Spent $${result.spentUsd.toFixed(2)}.`);
    return passed ? 0 : 1;
  } catch (err) {
    if (err instanceof RefusedToStart) {
      console.error(err.message);
      return 1;
    }
    throw err;
  }
}
