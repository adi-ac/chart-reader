import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { MessageCreateParamsBase } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { Reading } from "../src/lib/reading/contract";
import type { WireStructure } from "../src/lib/reading/schema";
import type { MessagesApi, TokenUsage } from "../src/lib/read/api";
import { detailsRequest, structureRequest, type ChartImage, type ReadConfig } from "../src/lib/read/readChart";
import { judgeRequest } from "./judge";
import { MODEL } from "../src/lib/read/api";
import { PRICE_PER_MTOK, costOf, priceOf } from "../src/lib/read/price";
import type { EvalChart } from "./keys";

// The workspace has a hard $30/month spend cap. An eval that hits it mid-run
// would spoil the official result, so the run has to fit under BUDGET_USD
// before it starts, and stops if actual spend passes it.

export const BUDGET_USD = 12;

/** A budget as the logs show it: $12, or $7.53 for what's left of one. */
export const dollars = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
export const RUNS_PER_CHART = 3;
/** Output tokens vary run to run; the projection pads the measured baseline by half. */
export const OUTPUT_MARGIN = 1.5;

// The prices live with the read (src/lib/read/price.ts), so the eval and the live read's
// spending cap count dollars the same way.
export { PRICE_PER_MTOK, costOf } from "../src/lib/read/price";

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


/**
 * Input cost of one read call across a chart's RUNS_PER_CHART runs. Everything
 * up to the image's cache breakpoint (the output schema, system prompt and
 * image) is the prefix: run 1 writes it to the cache and the later runs, made
 * back to back, read it. The tail after the breakpoint is never cached.
 */
export function cachedCallInputUsd(
  countedTokens: number,
  tailTokens: number,
  price: ReturnType<typeof priceOf> = PRICE_PER_MTOK,
): number {
  const tail = Math.min(tailTokens, countedTokens);
  const prefix = countedTokens - tail;
  const perMtok =
    prefix * price.cacheWrite +
    prefix * price.cacheRead * (RUNS_PER_CHART - 1) +
    tail * price.input * RUNS_PER_CHART;
  return perMtok / 1_000_000;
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
  /**
   * Uncached input tokens after the cache breakpoint, per call, measured in the
   * baseline. The rest of each call's counted input is the cached prefix.
   */
  uncachedTail: { structure: number; details: number };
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
 * Each chart's runs are made back to back, so for each read call run 1 pays
 * the cache write on the prefix and the later runs pay cache reads (see
 * cachedCallInputUsd). The uncached tail of each call is taken from the
 * baseline. The judge isn't cached.
 */
export async function projectCost(
  api: MessagesApi,
  charts: { chart: EvalChart; image: ChartImage }[],
  baseline: CostBaseline,
  // A comparison run's model and effort for the read (2026-11-28); the judge stays on MODEL. The
  // read is priced on its own model with the baseline's token counts (Opus 5.5 at high), which
  // overstates a lower effort.
  config: ReadConfig = {},
  limitUsd: number = BUDGET_USD,
): Promise<Projection> {
  const tail = {
    structure: baseline.read.structure.inputTokens,
    details: baseline.read.details.inputTokens,
  };
  const readPrice = priceOf(config.model ?? MODEL);
  const judgePrice = priceOf(MODEL);
  const output = (u: TokenUsage) => Math.ceil(u.outputTokens * OUTPUT_MARGIN);
  const outputUsdPerRun =
    ((output(baseline.read.structure) + output(baseline.read.details)) * readPrice.output +
      output(baseline.judge) * judgePrice.output) /
    1_000_000;

  const projected: ChartProjection[] = [];
  for (const { chart, image } of charts) {
    const structureInputTokens = await api.countTokens(countParams(structureRequest(image, config)));
    const detailsInputTokens = await api.countTokens(
      countParams(detailsRequest(image, baseline.structure, config)),
    );
    const judgeInputTokens = await api.countTokens(
      countParams(judgeRequest(chart.key, baseline.reading)),
    );
    const inputUsd =
      cachedCallInputUsd(structureInputTokens, tail.structure, readPrice) +
      cachedCallInputUsd(detailsInputTokens, tail.details, readPrice) +
      (judgeInputTokens * judgePrice.input * RUNS_PER_CHART) / 1_000_000;
    projected.push({
      file: chart.file,
      structureInputTokens,
      detailsInputTokens,
      judgeInputTokens,
      usd: inputUsd + outputUsdPerRun * RUNS_PER_CHART,
    });
  }

  const totalUsd = projected.reduce((sum, c) => sum + c.usd, 0);
  return {
    charts: projected,
    runs: charts.length * RUNS_PER_CHART,
    uncachedTail: tail,
    totalUsd,
    withinBudget: totalUsd <= limitUsd,
  };
}

/** Adds up what the run has actually spent, from each response's usage. */
export class SpendTracker {
  spentUsd = 0;
  constructor(readonly limitUsd = BUDGET_USD) {}

  /** One call's usage, priced on its model (the read's or the judge's; MODEL when left out). */
  add(usage: TokenUsage | null, model: string = MODEL): void {
    if (usage) this.spentUsd += costOf(usage, model);
  }

  get overLimit(): boolean {
    return this.spentUsd > this.limitUsd;
  }
}
