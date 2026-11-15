import { APIError, APIUserAbortError } from "@anthropic-ai/sdk";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { MessagesApi } from "../src/lib/read/api";
import { readChart, type ChartImage } from "../src/lib/read/readChart";
import {
  BUDGET_USD,
  RUNS_PER_CHART,
  SpendTracker,
  projectCost,
  type CostBaseline,
  type Projection,
} from "./cost";
import { judgeRun, type JudgeOutcome } from "./judge";
import type { EvalChart } from "./keys";
import { buildReport, type EvalStatus, type Suite } from "./report";
import { scoreRun, type RunOutcome, type RunScore } from "./score";

export interface RunRecord {
  file: string;
  group: EvalChart["group"];
  run: number;
  outcome: RunOutcome;
  score: RunScore;
  judge: JudgeOutcome | null;
}

export class RefusedToStart extends Error {}

export interface EvalOptions {
  api: MessagesApi;
  charts: EvalChart[];
  loadImage: (file: string) => ChartImage;
  baseline: CostBaseline | null;
  outDir: string;
  concurrency?: number;
  log?: (line: string) => void;
  /** Defaults to link1. Decides which group of charts the verdict covers. */
  suite?: Suite;
  /** Holdout runs: the official link-1 report they follow. */
  follows?: string;
  /** Holdout runs: retired holdout charts that were skipped, with why. */
  skipped?: { file: string; reason: string }[];
}

export interface EvalResult {
  status: EvalStatus;
  records: RunRecord[];
  projection: Projection;
  spentUsd: number;
  reportPath: string;
}

/**
 * Errors that say nothing about the read: budget, billing, rate limits, outages.
 * One of these stops the whole eval, and the report is marked INCOMPLETE
 * instead of scoring the remaining runs as failures.
 */
export function infrastructureFailure(err: unknown): string | null {
  if (!(err instanceof APIError) || err instanceof APIUserAbortError) return null;
  if (err.status === 402 || err.type === "billing_error") return "billing error (402)";
  if (err.status === 429 || err.type === "rate_limit_error") return "rate limit (429), still failing after retries";
  if (err.status === 529 || err.type === "overloaded_error") return "API overloaded (529), still failing after retries";
  if (/credit balance|spend(ing)? limit|usage limit|billing/i.test(err.message)) {
    return `spend or billing limit (${err.status ?? "no status"})`;
  }
  return null;
}

/** Status, type and message only. Never headers, never the request. */
export function describeError(err: unknown): string {
  if (err instanceof APIError) {
    return [err.status, err.type, err.message].filter(Boolean).join(" ");
  }
  return err instanceof Error ? err.message : String(err);
}

export async function runEval(options: EvalOptions): Promise<EvalResult> {
  const { api, charts, loadImage, baseline, outDir, concurrency = 3, suite = "link1", follows, skipped } = options;
  const log = options.log ?? (() => {});

  if (!baseline) {
    throw new RefusedToStart(
      "No cost baseline (eval/cost-baseline.json). Run `npm run eval:baseline` first.",
    );
  }
  const withImages = charts.map((chart) => ({ chart, image: loadImage(chart.file) }));
  const projection = await projectCost(api, withImages, baseline);
  if (!projection.withinBudget) {
    throw new RefusedToStart(
      `Projected cost $${projection.totalUsd.toFixed(2)} is over the $${BUDGET_USD} budget. Not starting.`,
    );
  }
  log(`Projected cost $${projection.totalUsd.toFixed(2)} (budget $${BUDGET_USD}). Starting ${projection.runs} runs.`);

  const tracker = new SpendTracker();
  const controller = new AbortController();
  let abortReason: string | null = null;
  const abort = (reason: string) => {
    if (abortReason) return;
    abortReason = reason;
    log(`Aborting: ${reason}`);
    controller.abort();
  };

  const records: RunRecord[] = [];
  const runsDir = path.join(outDir, "runs");
  mkdirSync(runsDir, { recursive: true });

  const runOne = async ({ chart, image, run }: { chart: EvalChart; image: ChartImage; run: number }) => {
    if (controller.signal.aborted) return;
    const signal = controller.signal;
    let outcome: RunOutcome;
    try {
      // Spend is counted per call, so a failure in call 2 still counts call 1.
      outcome = await readChart(api, image, { signal, onUsage: (usage) => tracker.add(usage) });
    } catch (err) {
      if (signal.aborted) return;
      const infra = infrastructureFailure(err);
      if (infra) return abort(infra);
      outcome = { ok: false, failure: { kind: "api_error", detail: describeError(err) }, meta: null };
    }

    const score = scoreRun(chart.key, outcome);
    const reading = outcome.ok
      ? outcome.reading
      : outcome.failure.kind === "contract_violation"
        ? outcome.failure.reading
        : null;

    let judge: JudgeOutcome | null = null;
    if (reading && !tracker.overLimit && !signal.aborted) {
      try {
        judge = await judgeRun(api, chart.key, reading, { signal });
        tracker.add(judge.usage);
      } catch (err) {
        if (!signal.aborted) {
          const infra = infrastructureFailure(err);
          if (infra) abort(infra);
          else judge = { ok: false, detail: describeError(err), usage: null };
        }
      }
    }

    const record: RunRecord = { file: chart.file, group: chart.group, run, outcome, score, judge };
    records.push(record);
    const name = `${chart.file.replace(/[/\\]/g, "__")}__${run}.json`;
    writeFileSync(path.join(runsDir, name), `${JSON.stringify(record, null, 2)}\n`);
    log(`${score.pass ? "pass" : "FAIL"}  ${chart.file} #${run}  ($${tracker.spentUsd.toFixed(2)} spent)`);

    if (tracker.overLimit) {
      abort(`actual spend $${tracker.spentUsd.toFixed(2)} passed the $${BUDGET_USD} budget`);
    }
  };

  // Different charts run concurrently; each chart's runs run back to back, so
  // runs 2 and up read the cache entries run 1 wrote for each read call.
  const queue = [...withImages];
  await Promise.all(
    Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
      for (let item = queue.shift(); item && !controller.signal.aborted; item = queue.shift()) {
        for (let run = 1; run <= RUNS_PER_CHART && !controller.signal.aborted; run++) {
          await runOne({ ...item, run });
        }
      }
    }),
  );

  const status: EvalStatus = abortReason
    ? { complete: false, reason: abortReason }
    : { complete: true };
  const report = buildReport({
    records,
    status,
    projection,
    spentUsd: tracker.spentUsd,
    expectedRuns: charts.filter((c) => c.group === suite).length * RUNS_PER_CHART,
    suite,
    follows,
    skipped,
  });
  writeFileSync(path.join(outDir, "report.json"), `${JSON.stringify(report.json, null, 2)}\n`);
  const reportPath = path.join(outDir, "report.md");
  writeFileSync(reportPath, report.markdown);

  return { status, records, projection, spentUsd: tracker.spentUsd, reportPath };
}
