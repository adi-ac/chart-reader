import Anthropic from "@anthropic-ai/sdk";

export const KEY_ENV_VAR = "CHARTREADER_ANTHROPIC_KEY";

/**
 * The key is passed to the SDK explicitly and never logged. Only the variable's
 * name ever appears in messages.
 */
export function createAnthropicClient(): Anthropic {
  const apiKey = process.env[KEY_ENV_VAR];
  if (!apiKey) {
    throw new Error(`${KEY_ENV_VAR} is not set.`);
  }
  // baseURL is pinned so an ambient ANTHROPIC_BASE_URL can't send the key elsewhere.
  return new Anthropic({ apiKey, baseURL: "https://api.anthropic.com", maxRetries: 4 });
}
