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
import { type HeadlineFit, headlineFit } from "../reading/headlineFit";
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
  /** Adi's headline rules (headlineFit), checked on a reading that came back with a headline; null
   *  otherwise. A miss doesn't fail or retry the read: it's reported (2026-11-30). */
  headlineFit: HeadlineFit | null;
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
/** Which model and effort read: the live read's (MODEL, high) unless the eval's comparison runs
 *  say otherwise (2026-11-28, `npm run eval -- --model … --effort …`). */
export type ReadConfig = { model?: string; effort?: "low" | "medium" | "high" | "xhigh" | "max" };
export const READ_EFFORT = "high";

function request(
  image: ChartImage,
  task: string,
  format: typeof STRUCTURE_FORMAT,
  maxTokens: number,
  config: ReadConfig = {},
): MessageCreateParamsBase {
  return {
    model: config.model ?? MODEL,
    max_tokens: maxTokens,
    system: READ_SYSTEM_PROMPT,
    output_config: { effort: config.effort ?? READ_EFFORT, format },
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

export function structureRequest(image: ChartImage, config?: ReadConfig): MessageCreateParamsBase {
  return request(image, STRUCTURE_TASK, STRUCTURE_FORMAT, 32000, config);
}

export function detailsRequest(image: ChartImage, structure: WireStructure, config?: ReadConfig): MessageCreateParamsBase {
  const task = `${DETAILS_TASK}\n<step_1>\n${JSON.stringify(structure, null, 2)}\n</step_1>\nReturn the headline, questions, claims and limits for this reading.`;
  return request(image, task, DETAILS_FORMAT, 32000, config);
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
    headlineFit: null,
  };
}

export interface ReadOptions {
  signal?: AbortSignal;
  /** Called with each call's usage as soon as it returns, so spend is counted even if a later call throws. */
  onUsage?: (usage: TokenUsage) => void;
  /** Called as each call returns, with how long it took (the live route logs it). */
  onCall?: (call: CallTiming) => void;
  /** The model and effort; the live read's when left out. */
  config?: ReadConfig;
}

/** One call's timing and size: no image data and no reading text, only counts. */
export interface CallTiming {
  step: "call 1" | "call 2";
  /** 2 for the retry that follows a contract violation. */
  attempt: 1 | 2;
  ms: number;
  /** From the request to the first text delta, where thinking ends; null when the API in use doesn't report it. */
  firstTextMs: number | null;
  /** The length of the JSON the call wrote. */
  textChars: number;
  usage: TokenUsage;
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
  const first = await readOnce(api, image, options, 1);
  if (first.ok || first.failure.kind !== "contract_violation") return first;
  const second = await readOnce(api, image, options, 2);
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
  attempt: 1 | 2,
): Promise<ReadOutcome> {
  const { signal, onUsage, onCall, config } = options;
  const send = async (params: MessageCreateParamsBase, step: CallTiming["step"]) => {
    const start = Date.now();
    let firstTextMs: number | null = null;
    const message = await api.send(params, { signal, onFirstText: (ms) => (firstTextMs = ms) });
    const usage = toTokenUsage(message.usage);
    onUsage?.(usage);
    onCall?.({ step, attempt, ms: Date.now() - start, firstTextMs, textChars: responseText(message).length, usage });
    return message;
  };

  const first = await send(structureRequest(image, config), "call 1");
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
    second = await send(detailsRequest(image, structure.value, config), "call 2");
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
  // The headline rules: checked and reported, never a reason to fail or read again (a read costs
  // about $0.13; a headline that wraps to four lines still reads).
  return { ok: true, reading, meta: { ...meta, headlineFit: reading.path === "read" ? headlineFit(reading) : null } };
}
