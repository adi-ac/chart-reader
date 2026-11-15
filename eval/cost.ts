import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { MessageCreateParamsBase } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { Reading } from "../src/lib/reading/contract";
import type { MessagesApi, TokenUsage } from "../src/lib/read/api";
import { readRequest, type ChartImage } from "../src/lib/read/readChart";
import { judgeRequest } from "./judge";
import type { EvalChart } from "./keys";

// The workspace has a hard $10/month spend cap. An eval that hits it mid-run
// would spoil the official result, so the run has to fit under BUDGET_USD
// before it starts, and stops if actual spend passes it.

export const BUDGET_USD = 8;
export const RUNS_PER_CHART = 3;
/** Output tokens vary run to run; the projection pads the measured baseline by half. */
export const OUTPUT_MARGIN = 1.5;

/** Claude Opus 5.5 list prices, US dollars per million tokens. */
export const PRICE_PER_MTOK = {
  input: 4,
  cacheWrite: 5,
  cacheRead: 0.2,
  output: 20,
};

export const BASELINE_FILE = path.resolve(process.cwd(), "eval/cost-baseline.json");

export interface CostBaseline {
  measuredOn: string;
  model: string;
  /** One read and one judge call on a chart outside the test set. */
  read: TokenUsage;
  judge: TokenUsage;
  /** The baseline reading, used as a stand-in when counting judge input tokens. */
  reading: Reading;
}

export function costOf(usage: TokenUsage): number {
  return (
    (usage.inputTokens * PRICE_PER_MTOK.input +
      usage.cacheCreationInputTokens * PRICE_PER_MTOK.cacheWrite +
      usage.cacheReadInputTokens * PRICE_PER_MTOK.cacheRead +
      usage.outputTokens * PRICE_PER_MTOK.output) /
    1_000_000
  );
}

export function loadBaseline(): CostBaseline | null {
  return existsSync(BASELINE_FILE)
    ? (JSON.parse(readFileSync(BASELINE_FILE, "utf8")) as CostBaseline)
    : null;
}

export function saveBaseline(baseline: CostBaseline): void {
  writeFileSync(BASELINE_FILE, `${JSON.stringify(baseline, null, 2)}\n`);
}

export interface ChartProjection {
  file: string;
  readInputTokens: number;
  judgeInputTokens: number;
  /** For all RUNS_PER_CHART runs of this chart, read and judge together. */
  usd: number;
}

export interface Projection {
  charts: ChartProjection[];
  runs: number;
  totalUsd: number;
  withinBudget: boolean;
}

function countParams(request: MessageCreateParamsBase) {
  const { model, system, messages, output_config } = request;
  return { model, system, messages, output_config };
}

/** Projects the cost of every read and judge call. Token counting is free; nothing here is billed. */
export async function projectCost(
  api: MessagesApi,
  charts: { chart: EvalChart; image: ChartImage }[],
  baseline: CostBaseline,
): Promise<Projection> {
  const readOutput = Math.ceil(baseline.read.outputTokens * OUTPUT_MARGIN);
  const judgeOutput = Math.ceil(baseline.judge.outputTokens * OUTPUT_MARGIN);

  const projected: ChartProjection[] = [];
  for (const { chart, image } of charts) {
    const readInputTokens = await api.countTokens(countParams(readRequest(image)));
    const judgeInputTokens = await api.countTokens(
      countParams(judgeRequest(chart.key, baseline.reading)),
    );
    const perRun =
      costOf({ inputTokens: readInputTokens, outputTokens: readOutput, cacheCreationInputTokens: 0, cacheReadInputTokens: 0 }) +
      costOf({ inputTokens: judgeInputTokens, outputTokens: judgeOutput, cacheCreationInputTokens: 0, cacheReadInputTokens: 0 });
    projected.push({
      file: chart.file,
      readInputTokens,
      judgeInputTokens,
      usd: perRun * RUNS_PER_CHART,
    });
  }

  const totalUsd = projected.reduce((sum, c) => sum + c.usd, 0);
  return {
    charts: projected,
    runs: charts.length * RUNS_PER_CHART,
    totalUsd,
    withinBudget: totalUsd <= BUDGET_USD,
  };
}

/** Adds up what the run has actually spent, from each response's usage. */
export class SpendTracker {
  spentUsd = 0;
  constructor(readonly limitUsd = BUDGET_USD) {}

  add(usage: TokenUsage | null): void {
    if (usage) this.spentUsd += costOf(usage);
  }

  get overLimit(): boolean {
    return this.spentUsd > this.limitUsd;
  }
}
