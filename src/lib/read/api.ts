import type Anthropic from "@anthropic-ai/sdk";
import type {
  BetaMessage,
  BetaUsage,
  MessageCountTokensParams,
  MessageCreateParamsBase,
} from "@anthropic-ai/sdk/resources/beta/messages/messages";

export const MODEL = "claude-opus-5-5";

/** Refusal fallback: on a policy decline the API reruns the request on another model. */
export const FALLBACK_PARAMS = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default",
} satisfies Pick<MessageCreateParamsBase, "betas" | "fallbacks">;

/** The two calls the read, the judge and the cost guard need. Narrow so tests can fake it. */
export interface MessagesApi {
  send(
    params: MessageCreateParamsBase,
    options?: {
      signal?: AbortSignal;
      /** Called once, with the ms from the request to the first text delta: where the call's
       *  thinking ends and its JSON starts (2026-11-28, the live route's timing log). */
      onFirstText?: (ms: number) => void;
    },
  ): Promise<BetaMessage>;
  countTokens(params: MessageCountTokensParams): Promise<number>;
}

export function messagesApi(client: Anthropic): MessagesApi {
  return {
    // Streamed so long thinking and large outputs don't hit HTTP timeouts.
    send: (params, options) => {
      const stream = client.beta.messages.stream(params, { signal: options?.signal });
      const onFirstText = options?.onFirstText;
      if (onFirstText) {
        const start = Date.now();
        let seen = false;
        stream.on("text", () => {
          if (seen) return;
          seen = true;
          onFirstText(Date.now() - start);
        });
      }
      return stream.finalMessage();
    },
    countTokens: async (params) =>
      (await client.beta.messages.countTokens(params)).input_tokens,
  };
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  cacheCreationInputTokens: number;
  cacheReadInputTokens: number;
}

export function toTokenUsage(usage: BetaUsage): TokenUsage {
  return {
    inputTokens: usage.input_tokens,
    outputTokens: usage.output_tokens,
    cacheCreationInputTokens: usage.cache_creation_input_tokens ?? 0,
    cacheReadInputTokens: usage.cache_read_input_tokens ?? 0,
  };
}

/** True when a fallback model, not MODEL, produced the response. */
export function fallbackServed(message: BetaMessage): boolean {
  return (message.usage.iterations ?? []).some(
    (i) => i.type === "fallback_message",
  );
}

/** The model's JSON answer from a structured-output response. */
export function responseText(message: BetaMessage): string {
  return message.content
    .flatMap((block) => (block.type === "text" ? [block.text] : []))
    .join("");
}
