import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type {
  BetaMessage,
  MessageCreateParamsBase,
} from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { Reading } from "../reading/contract";
import { WireEnvelopeSchema, fromWire } from "../reading/schema";
import { validateReading } from "../reading/validate";
import {
  FALLBACK_PARAMS,
  MODEL,
  fallbackServed,
  responseText,
  toTokenUsage,
  type MessagesApi,
  type TokenUsage,
} from "./api";
import { READ_SYSTEM_PROMPT } from "./prompt";

export type ImageMediaType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";

export interface ChartImage {
  data: Buffer;
  mediaType: ImageMediaType;
}

export function mediaTypeFor(path: string): ImageMediaType {
  const ext = path.toLowerCase().split(".").pop();
  switch (ext) {
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
    default:
      throw new Error(`Unsupported image type: .${ext}`);
  }
}

export interface ReadMeta {
  stopReason: BetaMessage["stop_reason"];
  servedModel: string;
  fallbackServed: boolean;
  usage: TokenUsage;
}

/** Why a response that came back still isn't a usable reading. */
export type ReadFailure =
  | { kind: "refusal"; detail: string }
  | { kind: "max_tokens"; detail: string }
  | { kind: "parse_failed"; detail: string }
  | { kind: "contract_violation"; detail: string; reading: Reading };

export type ReadOutcome =
  | { ok: true; reading: Reading; meta: ReadMeta }
  | { ok: false; failure: ReadFailure; meta: ReadMeta };

// Only the JSON schema is sent. With the helper's parse function attached, the
// SDK would throw on a bad response and the run's token usage would be lost.
const READING_FORMAT = {
  type: "json_schema" as const,
  schema: betaZodOutputFormat(WireEnvelopeSchema).schema,
};

export function readRequest(image: ChartImage): MessageCreateParamsBase {
  return {
    model: MODEL,
    max_tokens: 32000,
    system: READ_SYSTEM_PROMPT,
    output_config: { effort: "high", format: READING_FORMAT },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: image.mediaType,
              data: image.data.toString("base64"),
            },
          },
          { type: "text", text: "Read this chart." },
        ],
      },
    ],
    ...FALLBACK_PARAMS,
  };
}

/**
 * One read of one chart. API errors (rate limits, billing, outages) are thrown
 * for the caller to classify; everything else comes back as a ReadOutcome.
 */
export async function readChart(
  api: MessagesApi,
  image: ChartImage,
  options: { signal?: AbortSignal } = {},
): Promise<ReadOutcome> {
  const message = await api.send(readRequest(image), options);
  const meta: ReadMeta = {
    stopReason: message.stop_reason,
    servedModel: message.model,
    fallbackServed: fallbackServed(message),
    usage: toTokenUsage(message.usage),
  };

  if (message.stop_reason === "refusal") {
    const category = message.stop_details?.category ?? "unknown";
    return { ok: false, meta, failure: { kind: "refusal", detail: `refused (${category})` } };
  }
  if (message.stop_reason === "max_tokens") {
    return { ok: false, meta, failure: { kind: "max_tokens", detail: "hit max_tokens before finishing" } };
  }

  let json: unknown;
  try {
    json = JSON.parse(responseText(message));
  } catch {
    return { ok: false, meta, failure: { kind: "parse_failed", detail: "response isn't valid JSON" } };
  }
  const parsed = WireEnvelopeSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, meta, failure: { kind: "parse_failed", detail: parsed.error.message } };
  }

  const mapped = fromWire(parsed.data.reading);
  if (mapped.reading === null) {
    return { ok: false, meta, failure: { kind: "parse_failed", detail: mapped.problems.join("; ") } };
  }
  const reading = mapped.reading;
  const violations = [...mapped.problems, ...validateReading(reading)];
  if (violations.length > 0) {
    return {
      ok: false,
      meta,
      failure: { kind: "contract_violation", detail: violations.join("; "), reading },
    };
  }
  return { ok: true, reading, meta };
}
