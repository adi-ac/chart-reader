import Anthropic from "@anthropic-ai/sdk";

/** The eval's key (eval/*.ts). */
export const KEY_ENV_VAR = "CHARTREADER_ANTHROPIC_KEY";
/** The live read's key, set in Vercel's environment (src/app/api/read/route.ts). */
export const LIVE_KEY_ENV_VAR = "ANTHROPIC_API_KEY";

/**
 * The key is passed to the SDK explicitly and never logged. Only the variable's
 * name ever appears in messages.
 */
export function createAnthropicClient(envVar: string = KEY_ENV_VAR): Anthropic {
  const apiKey = process.env[envVar];
  if (!apiKey) {
    throw new Error(`${envVar} is not set.`);
  }
  // baseURL is pinned so an ambient ANTHROPIC_BASE_URL can't send the key elsewhere.
  return new Anthropic({ apiKey, baseURL: "https://api.anthropic.com", maxRetries: 4 });
}
