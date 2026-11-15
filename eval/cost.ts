import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { MessageCreateParamsBase } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { Reading } from "../src/lib/reading/contract";
import type { WireStructure } from "../src/lib/reading/schema";
import type { MessagesApi, TokenUsage } from "../src/lib/read/api";
import { detailsRequest, structureRequest, type ChartImage } from "../src/lib/read/readChart";
import { judgeRequest } from "./judge";
import type { EvalChart } from "./keys";

// The workspace has a hard $30/month spend cap. An eval that hits it mid-run
// would spoil the official result, so the run has to fit under BUDGET_USD
// before it starts, and stops if actual spend passes it.

export const BUDGET_USD = 12;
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
 * Input cost of one read call across a chart's RUNS_PER_CHART runs. Everything
 * up to the image's cache breakpoint (the output schema, system prompt and
 * image) is the prefix: run 1 writes it to the cache and the later runs, made
 * back to back, read it. The tail after the breakpoint is never cached.
 */
export function cachedCallInputUsd(countedTokens: number, tailTokens: number): number {
  const tail = Math.min(tailTokens, countedTokens);
  const prefix = countedTokens - tail;
  const perMtok =
    prefix * PRICE_PER_MTOK.cacheWrite +
    prefix * PRICE_PER_MTOK.cacheRead * (RUNS_PER_CHART - 1) +
    tail * PRICE_PER_MTOK.input * RUNS_PER_CHART;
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
): Promise<Projection> {
  const tail = {
    structure: baseline.read.structure.inputTokens,
    details: baseline.read.details.inputTokens,
  };
  const output = (u: TokenUsage) => Math.ceil(u.outputTokens * OUTPUT_MARGIN);
  const outputUsdPerRun =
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
      cachedCallInputUsd(structureInputTokens, tail.structure) +
      cachedCallInputUsd(detailsInputTokens, tail.details) +
      (judgeInputTokens * PRICE_PER_MTOK.input * RUNS_PER_CHART) / 1_000_000;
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
