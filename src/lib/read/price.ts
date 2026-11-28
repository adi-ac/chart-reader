import { MODEL, type TokenUsage } from "./api";

/** List prices, US dollars per million tokens: Claude Opus 5.5 (MODEL, api.ts, the read and the
 *  judge) and Claude Sonnet 5.5 (2026-11-28: the eval's comparison runs, `--model`). */
export const PRICES = {
  "claude-opus-5-5": { input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 },
  "claude-sonnet-5-5": { input: 2, cacheWrite: 2.5, cacheRead: 0.1, output: 10 },
} as const;
export type PricedModel = keyof typeof PRICES;

/** Claude Opus 5.5's, the read's model (MODEL). */
export const PRICE_PER_MTOK = PRICES[MODEL];

export function priceOf(model: string): (typeof PRICES)[PricedModel] {
  if (!(model in PRICES)) throw new Error(`No price for ${model}: add it to PRICES (price.ts).`);
  return PRICES[model as PricedModel];
}

/** What one call's usage costs, in US dollars, on that model (the read's, MODEL, by default). */
export function costOf(usage: TokenUsage, model: string = MODEL): number {
  const p = priceOf(model);
  return (
    (usage.inputTokens * p.input +
      usage.cacheCreationInputTokens * p.cacheWrite +
      usage.cacheReadInputTokens * p.cacheRead +
      usage.outputTokens * p.output) /
    1_000_000
  );
}
