import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { MessageCreateParamsBase } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { z } from "zod";
import type { Reading } from "../src/lib/reading/contract";
import {
  FALLBACK_PARAMS,
  MODEL,
  responseText,
  toTokenUsage,
  type MessagesApi,
  type TokenUsage,
} from "../src/lib/read/api";
import type { KeyChart } from "./keys";

// Advisory only. The judge reads the prose the structured checks can't, and
// its verdict sits next to the structured score in the report. It never
// changes pass or fail.

export const JudgeVerdictSchema = z.object({
  traps: z.array(
    z.object({
      type: z.string(),
      verdict: z.enum(["stated_correctly", "stated_wrongly", "asked", "missing"]),
      quote: z.string().nullable(),
      why: z.string(),
    }),
  ),
  contradictions: z.array(
    z.object({
      claimId: z.string().nullable(),
      keyFact: z.string(),
      why: z.string(),
    }),
  ),
  passCondition: z.object({
    applies: z.boolean(),
    met: z.boolean().nullable(),
    why: z.string(),
  }),
  /** Advisory: places the reading says the chart is wrong or inconsistent, with no question covering it. */
  defectsAsserted: z.array(z.object({ quote: z.string(), why: z.string() })),
});
export type JudgeVerdict = z.infer<typeof JudgeVerdictSchema>;

export type JudgeOutcome =
  | { ok: true; verdict: JudgeVerdict; usage: TokenUsage }
  | { ok: false; detail: string; usage: TokenUsage | null };

const JUDGE_SYSTEM_PROMPT = `You check one chart reading against that chart's answer key. You don't see the image; the key is the ground truth.

For each trap in the key's "traps" list, give a verdict:
- stated_correctly: the reading states the trap and gets it right (right axis, right start value, right series on each axis, values read as band thickness for stacked charts, change described as factors for log scales).
- stated_wrongly: the reading mentions it but gets it wrong, and doesn't ask about it.
- asked: one of the reading's questions is about it.
- missing: neither stated nor asked.
Quote the reading's words that support the verdict.

Then list every claim, headline or limit that contradicts the key: wrong values (allow ±5% of the axis range for values the key marks approx), a stacked band read by its top edge, a comparison of two series across different axes, invented units, invented series names, causal claims the key says the chart can't support.

If the key has a "pass_condition", say whether the reading meets it. Otherwise set applies to false and met to null.

Finally, list in defectsAsserted every place where the reading says the chart's own labels, marks or axes are wrong, inconsistent or don't match each other (for example, that drawn lines end somewhere other than their printed labels), and none of the reading's questions asks about it. Quote the reading's words. Leave out anything a question covers, and limits that only say something isn't printed (missing units, no legend, no time range). A note that printed parts don't add up exactly to a printed total, within the rounding the printed precision allows, isn't a defect: noting rounding is correct.

Judge only what's written. Don't reward effort or tone.`;

const JUDGE_FORMAT = {
  type: "json_schema" as const,
  schema: betaZodOutputFormat(JudgeVerdictSchema).schema,
};

export function judgeRequest(key: KeyChart, reading: Reading): MessageCreateParamsBase {
  return {
    model: MODEL,
    max_tokens: 16000,
    system: JUDGE_SYSTEM_PROMPT,
    output_config: { effort: "medium", format: JUDGE_FORMAT },
    messages: [
      {
        role: "user",
        content: `<answer_key>\n${JSON.stringify(key, null, 2)}\n</answer_key>\n\n<reading>\n${JSON.stringify(reading, null, 2)}\n</reading>`,
      },
    ],
    ...FALLBACK_PARAMS,
  };
}

export async function judgeRun(
  api: MessagesApi,
  key: KeyChart,
  reading: Reading,
  options: { signal?: AbortSignal } = {},
): Promise<JudgeOutcome> {
  const message = await api.send(judgeRequest(key, reading), options);
  const usage = toTokenUsage(message.usage);
  if (message.stop_reason === "refusal" || message.stop_reason === "max_tokens") {
    return { ok: false, detail: `judge stopped: ${message.stop_reason}`, usage };
  }
  try {
    const parsed = JudgeVerdictSchema.safeParse(JSON.parse(responseText(message)));
    return parsed.success
      ? { ok: true, verdict: parsed.data, usage }
      : { ok: false, detail: parsed.error.message, usage };
  } catch {
    return { ok: false, detail: "judge response isn't valid JSON", usage };
  }
}
