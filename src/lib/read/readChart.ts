import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type {
  BetaMessage,
  MessageCreateParamsBase,
} from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { z } from "zod";
import type { Reading } from "../reading/contract";
import {
  WireDetailsSchema,
  WireStructureSchema,
  combineWire,
  fromWire,
  needsDetails,
  type WireDetails,
  type WireStructure,
} from "../reading/schema";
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
  /** Stop reason of the last call made. */
  stopReason: BetaMessage["stop_reason"];
  /** The model that served each call, joined when they differ. */
  servedModel: string;
  fallbackServed: boolean;
  /** Every call made for this read, both attempts when it was retried. */
  usage: TokenUsage;
  /** Per call, for the attempt whose outcome this is. details is null when call 2 wasn't made. */
  calls: { structure: TokenUsage; details: TokenUsage | null };
  /** Set when the first attempt broke the contract and the whole read was made again. */
  retry: { firstFailure: string; firstAttemptUsage: TokenUsage } | null;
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

// Only the JSON schemas are sent. With the helper's parse function attached,
// the SDK would throw on a bad response and the run's token usage would be lost.
const STRUCTURE_FORMAT = {
  type: "json_schema" as const,
  schema: betaZodOutputFormat(WireStructureSchema).schema,
};
const DETAILS_FORMAT = {
  type: "json_schema" as const,
  schema: betaZodOutputFormat(WireDetailsSchema).schema,
};

const STRUCTURE_TASK = "Step 1 of 2. Read this chart: return the path and, if there's a chart to read, the chart and its traps.";
const DETAILS_TASK = "Step 2 of 2. Step 1 returned this for the same image:";

/**
 * Both calls start with the same system prompt and image, and the image block
 * carries the cache breakpoint, so call 2 can read call 1's cache entry.
 */
function request(
  image: ChartImage,
  task: string,
  format: typeof STRUCTURE_FORMAT,
  maxTokens: number,
): MessageCreateParamsBase {
  return {
    model: MODEL,
    max_tokens: maxTokens,
    system: READ_SYSTEM_PROMPT,
    output_config: { effort: "high", format },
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
            cache_control: { type: "ephemeral" },
          },
          { type: "text", text: task },
        ],
      },
    ],
    ...FALLBACK_PARAMS,
  };
}

export function structureRequest(image: ChartImage): MessageCreateParamsBase {
  return request(image, STRUCTURE_TASK, STRUCTURE_FORMAT, 32000);
}

export function detailsRequest(image: ChartImage, structure: WireStructure): MessageCreateParamsBase {
  const task = `${DETAILS_TASK}\n<step_1>\n${JSON.stringify(structure, null, 2)}\n</step_1>\nReturn the headline, questions, claims and limits for this reading.`;
  return request(image, task, DETAILS_FORMAT, 32000);
}

type Parsed<T> = { ok: true; value: T } | { ok: false; failure: ReadFailure };

function parseCall<T>(message: BetaMessage, schema: z.ZodType<T>, step: string): Parsed<T> {
  if (message.stop_reason === "refusal") {
    const category = message.stop_details?.category ?? "unknown";
    return { ok: false, failure: { kind: "refusal", detail: `${step}: refused (${category})` } };
  }
  if (message.stop_reason === "max_tokens") {
    return { ok: false, failure: { kind: "max_tokens", detail: `${step}: hit max_tokens before finishing` } };
  }
  let json: unknown;
  try {
    json = JSON.parse(responseText(message));
  } catch {
    return { ok: false, failure: { kind: "parse_failed", detail: `${step}: response isn't valid JSON` } };
  }
  const parsed = schema.safeParse(json);
  return parsed.success
    ? { ok: true, value: parsed.data }
    : { ok: false, failure: { kind: "parse_failed", detail: `${step}: ${parsed.error.message}` } };
}

const addUsage = (a: TokenUsage, b: TokenUsage | null): TokenUsage =>
  b === null
    ? a
    : {
        inputTokens: a.inputTokens + b.inputTokens,
        outputTokens: a.outputTokens + b.outputTokens,
        cacheCreationInputTokens: a.cacheCreationInputTokens + b.cacheCreationInputTokens,
        cacheReadInputTokens: a.cacheReadInputTokens + b.cacheReadInputTokens,
      };

function metaFor(first: BetaMessage, second: BetaMessage | null): ReadMeta {
  const structure = toTokenUsage(first.usage);
  const details = second ? toTokenUsage(second.usage) : null;
  const models = [...new Set([first.model, ...(second ? [second.model] : [])])];
  return {
    stopReason: (second ?? first).stop_reason,
    servedModel: models.join(", "),
    fallbackServed: fallbackServed(first) || (second !== null && fallbackServed(second)),
    usage: addUsage(structure, details),
    calls: { structure, details },
    retry: null,
  };
}

export interface ReadOptions {
  signal?: AbortSignal;
  /** Called with each call's usage as soon as it returns, so spend is counted even if a later call throws. */
  onUsage?: (usage: TokenUsage) => void;
}

/**
 * One read of one chart. When the reading breaks the contract (validateReading,
 * or content its path can't carry), the whole read is made again, once. If the
 * retry fails too, the read fails exactly as a single attempt would, with the
 * retry's failure. Regions are never clamped or repaired. Both attempts' usage
 * goes to onUsage and into meta.usage, and meta.retry records the first failure.
 * Refusals, max_tokens and parse failures aren't retried. API errors (rate
 * limits, billing, outages) are thrown for the caller to classify.
 */
export async function readChart(
  api: MessagesApi,
  image: ChartImage,
  options: ReadOptions = {},
): Promise<ReadOutcome> {
  const first = await readOnce(api, image, options);
  if (first.ok || first.failure.kind !== "contract_violation") return first;
  const second = await readOnce(api, image, options);
  return {
    ...second,
    meta: {
      ...second.meta,
      usage: addUsage(first.meta.usage, second.meta.usage),
      retry: { firstFailure: first.failure.detail, firstAttemptUsage: first.meta.usage },
    },
  };
}

/**
 * A single attempt: call 1 for the path, chart and traps, then call 2 for the
 * headline, questions, claims and limits when the path needs them. A failure
 * in either call fails the attempt.
 */
async function readOnce(
  api: MessagesApi,
  image: ChartImage,
  options: ReadOptions,
): Promise<ReadOutcome> {
  const { signal, onUsage } = options;

  const first = await api.send(structureRequest(image), { signal });
  onUsage?.(toTokenUsage(first.usage));
  const structure = parseCall(first, WireStructureSchema, "call 1");
  if (!structure.ok) return { ok: false, failure: structure.failure, meta: metaFor(first, null) };

  if (structure.value.path === "read" && structure.value.chart === null) {
    return {
      ok: false,
      failure: { kind: "parse_failed", detail: "call 1: path is read but chart is null" },
      meta: metaFor(first, null),
    };
  }

  let second: BetaMessage | null = null;
  let details: WireDetails | null = null;
  if (needsDetails(structure.value.path)) {
    second = await api.send(detailsRequest(image, structure.value), { signal });
    onUsage?.(toTokenUsage(second.usage));
    const parsed = parseCall(second, WireDetailsSchema, "call 2");
    if (!parsed.ok) return { ok: false, failure: parsed.failure, meta: metaFor(first, second) };
    details = parsed.value;
  }
  const meta = metaFor(first, second);

  const mapped = fromWire(combineWire(structure.value, details));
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
