import type { TokenUsage } from "./api";

/** Claude Opus 5.5 list prices (MODEL, api.ts), US dollars per million tokens. */
export const PRICE_PER_MTOK = {
  input: 4,
  cacheWrite: 5,
  cacheRead: 0.2,
  output: 20,
};

/** What one call's usage costs, in US dollars, at PRICE_PER_MTOK. */
export function costOf(usage: TokenUsage): number {
  return (
    (usage.inputTokens * PRICE_PER_MTOK.input +
      usage.cacheCreationInputTokens * PRICE_PER_MTOK.cacheWrite +
      usage.cacheReadInputTokens * PRICE_PER_MTOK.cacheRead +
      usage.outputTokens * PRICE_PER_MTOK.output) /
    1_000_000
  );
}
