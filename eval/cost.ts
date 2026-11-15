import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { MessageCreateParamsBase } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { Reading } from "../src/lib/reading/contract";
import type { WireStructure } from "../src/lib/reading/schema";
import type { MessagesApi, TokenUsage } from "../src/lib/read/api";
import { detailsRequest, structureRequest, type ChartImage } from "../src/lib/read/readChart";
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
  /** One read (both calls) and one judge call on a chart outside the test set. */
  read: { structure: TokenUsage; details: TokenUsage };
  judge: TokenUsage;
  /** The baseline's call-1 output, used as a stand-in when counting call-2 input tokens. */
  structure: WireStructure;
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

/**
 * What one input token cost on average in a measured call, US dollars per
 * million, with cache writes and reads blended in. Token counts can't tell
 * which tokens will be cached, so the projection applies this rate to them.
 */
export function inputRate(usage: TokenUsage): number {
  const tokens = usage.inputTokens + usage.cacheCreationInputTokens + usage.cacheReadInputTokens;
  if (tokens === 0) return PRICE_PER_MTOK.input;
  return costOf({ ...usage, outputTokens: 0 }) * 1_000_000 / tokens;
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
  structureInputTokens: number;
  detailsInputTokens: number;
  judgeInputTokens: number;
  /** For all RUNS_PER_CHART runs of this chart: both read calls and the judge. */
  usd: number;
}

export interface Projection {
  charts: ChartProjection[];
  runs: number;
  /** US dollars per million input tokens used for each call. */
  inputRates: { structure: number; details: number; judge: number };
  totalUsd: number;
  withinBudget: boolean;
}

function countParams(request: MessageCreateParamsBase) {
  const { model, system, messages, output_config } = request;
  return { model, system, messages, output_config };
}

/**
 * Projects the cost of every run: call 1, call 2 and the judge, for every
 * chart, even though call 2 is skipped on two of the paths. Token counting is
 * free; nothing here is billed.
 *
 * Input rates come from the baseline. Call 2 re-reads the system prompt and
 * image from call 1's cache, so its measured rate carries the cache discount.
 * Call 1 is never priced below the uncached rate, in case the baseline itself
 * hit a warm cache.
 */
export async function projectCost(
  api: MessagesApi,
  charts: { chart: EvalChart; image: ChartImage }[],
  baseline: CostBaseline,
): Promise<Projection> {
  const rates = {
    structure: Math.max(PRICE_PER_MTOK.input, inputRate(baseline.read.structure)),
    details: inputRate(baseline.read.details),
    judge: Math.max(PRICE_PER_MTOK.input, inputRate(baseline.judge)),
  };
  const output = (u: TokenUsage) => Math.ceil(u.outputTokens * OUTPUT_MARGIN);
  const outputUsd =
    ((output(baseline.read.structure) + output(baseline.read.details) + output(baseline.judge)) *
      PRICE_PER_MTOK.output) /
    1_000_000;

  const projected: ChartProjection[] = [];
  for (const { chart, image } of charts) {
    const structureInputTokens = await api.countTokens(countParams(structureRequest(image)));
    const detailsInputTokens = await api.countTokens(
      countParams(detailsRequest(image, baseline.structure)),
    );
    const judgeInputTokens = await api.countTokens(
      countParams(judgeRequest(chart.key, baseline.reading)),
    );
    const inputUsd =
      (structureInputTokens * rates.structure +
        detailsInputTokens * rates.details +
        judgeInputTokens * rates.judge) /
      1_000_000;
    projected.push({
      file: chart.file,
      structureInputTokens,
      detailsInputTokens,
      judgeInputTokens,
      usd: (inputUsd + outputUsd) * RUNS_PER_CHART,
    });
  }

  const totalUsd = projected.reduce((sum, c) => sum + c.usd, 0);
  return {
    charts: projected,
    runs: charts.length * RUNS_PER_CHART,
    inputRates: rates,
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
