import { z } from "zod";
import {
  ASKABLE_TRAPS,
  BASIC_COLORS,
  SUPPORTED_CHART_TYPES,
  TRAP_TYPES,
  UNREADABLE_REASONS,
  type Reading,
} from "./contract";

// Zod mirror of contract.ts, used as the structured-output format and to
// validate responses. Numeric ranges and cross-references are checked in
// validate.ts, because structured outputs don't support those constraints.

const AxisIdSchema = z.enum(["x", "y", "y2"]);

const RegionSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
});

const AxisSchema = z.object({
  id: AxisIdSchema,
  side: z.enum(["bottom", "left", "right", "top"]),
  title: z.string().nullable(),
  unit: z.string().nullable(),
  scale: z.enum(["linear", "log", "categorical", "time"]),
  shown: z.boolean(),
  min: z.number().nullable(),
  max: z.number().nullable(),
  ticks: z.array(z.string()),
  region: RegionSchema.nullable(),
});

const SeriesSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  color: z.enum(BASIC_COLORS).nullable(),
  axis: AxisIdSchema,
});

const DetectedTrapSchema = z.object({
  type: z.enum(TRAP_TYPES),
  axis: AxisIdSchema.nullable(),
  status: z.enum(["stated", "asked"]),
  questionId: z.string().nullable(),
  truncation: z.enum(["nonzero_start", "clipped_values"]).nullable(),
  axisStart: z.number().nullable(),
  detail: z.string(),
  evidence: z.array(RegionSchema),
});

const ChartSchema = z.object({
  type: z.enum(SUPPORTED_CHART_TYPES),
  title: z.string().nullable(),
  axes: z.array(AxisSchema),
  series: z.array(SeriesSchema),
  stacked: z.boolean(),
  timeRange: z.string().nullable(),
  traps: z.array(DetectedTrapSchema),
});

const QuestionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  about: z.object({
    trap: z.enum(ASKABLE_TRAPS),
    axis: AxisIdSchema.nullable(),
    seriesId: z.string().nullable(),
  }),
  spotlight: RegionSchema,
  choices: z.array(z.object({ id: z.string(), label: z.string() })),
  bestGuessChoiceId: z.string(),
  affectsClaimIds: z.array(z.string()),
});

const ClaimSchema = z.object({
  id: z.string(),
  text: z.string(),
  basis: z.enum(["read", "calculated", "interpretation"]),
  value: z
    .object({ number: z.number(), unit: z.string().nullable() })
    .nullable(),
  evidence: z.array(
    z.object({
      kind: z.enum(["point", "bar", "slice", "range", "label"]),
      region: RegionSchema,
      label: z.string().nullable(),
    }),
  ),
  dependsOnQuestionIds: z.array(z.string()),
  status: z.enum(["clear", "unconfirmed", "unreadable"]),
  assumption: z.string().nullable(),
});

const LimitSchema = z.object({
  id: z.string(),
  text: z.string(),
  kind: z.enum([
    "trap",
    "missing_units",
    "missing_time_range",
    "assumption",
    "causation",
    "data_caveat",
    "unreadable",
  ]),
  trap: z.enum(TRAP_TYPES).nullable(),
  questionId: z.string().nullable(),
});

export const ReadingSchema = z.discriminatedUnion("path", [
  z.object({
    path: z.literal("read"),
    chart: ChartSchema,
    headline: z.string(),
    questions: z.array(QuestionSchema),
    claims: z.array(ClaimSchema),
    limits: z.array(LimitSchema),
  }),
  z.object({
    path: z.literal("cant_read_reliably"),
    reasons: z.array(z.enum(UNREADABLE_REASONS)),
    message: z.string(),
    chart: ChartSchema.nullable(),
    claims: z.array(ClaimSchema),
    limits: z.array(LimitSchema),
  }),
  z.object({
    path: z.literal("crop_to_single_chart"),
    message: z.string(),
  }),
  z.object({
    path: z.literal("not_supported"),
    detectedType: z.string(),
    message: z.string(),
    supported: z.array(z.enum(SUPPORTED_CHART_TYPES)),
  }),
]);

// Structured outputs need an object at the top level, so the union is wrapped.
export const ReadingEnvelopeSchema = z.object({ reading: ReadingSchema });

// Compile-time guard: the Zod schema and the hand-written contract must match exactly.
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
const schemaMatchesContract: Equal<z.infer<typeof ReadingSchema>, Reading> =
  true;
void schemaMatchesContract;
