import { z } from "zod";
import {
  ASKABLE_TRAPS,
  BASIC_COLORS,
  SUPPORTED_CHART_TYPES,
  TRAP_TYPES,
  UNREADABLE_REASONS,
  type CantReadReliably,
  type Chart,
  type ChartReading,
  type Claim,
  type CropToSingleChart,
  type Limit,
  type NotSupported,
  type Question,
  type Reading,
} from "./contract";

// The wire schemas: what the model fills in as its structured output.
//
// contract.ts stays the source of truth. The wire shape is flatter so the API
// can compile it into a grammar. Strict schemas allow at most 16 parameters with
// union types, and every nullable field counts, so: one object with a path enum
// instead of a union of four, "none" / "unknown" enum members instead of
// nullable enums, "" instead of null for missing text, and a claim's value as
// two plain fields. Only the chart and four numbers stay nullable. fromWire()
// maps it back to the contract, and the Equal checks below fail tsc if the
// mapping drifts from contract.ts.
//
// Ranges and counts (regions inside 0 to 1, 2 to 4 choices, at most three
// questions) aren't in the wire schema; validateReading() enforces them.

const AxisIdSchema = z.enum(["x", "y", "y2"]);
const AxisRefSchema = z.enum(["x", "y", "y2", "none"]);

/** Text the chart may not show. "" on the wire, null in the contract. */
const TextSchema = z.string();

const RegionSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
});

const WireAxisSchema = z.object({
  id: AxisIdSchema,
  side: z.enum(["bottom", "left", "right", "top"]),
  title: TextSchema,
  unit: TextSchema,
  scale: z.enum(["linear", "log", "categorical", "time"]),
  shown: z.boolean(),
  min: z.number().nullable(),
  max: z.number().nullable(),
  ticks: z.array(z.string()),
});

const WireSeriesSchema = z.object({
  id: z.string(),
  name: TextSchema,
  color: z.enum([...BASIC_COLORS, "unknown"]),
  axis: AxisIdSchema,
});

const WireTrapSchema = z.object({
  type: z.enum(TRAP_TYPES),
  axis: AxisRefSchema,
  status: z.enum(["stated", "asked"]),
  questionId: TextSchema,
  truncation: z.enum(["nonzero_start", "clipped_values", "none"]),
  axisStart: z.number().nullable(),
  detail: z.string(),
  evidence: z.array(RegionSchema),
});

const WireChartSchema = z.object({
  type: z.enum(SUPPORTED_CHART_TYPES),
  title: TextSchema,
  axes: z.array(WireAxisSchema),
  series: z.array(WireSeriesSchema),
  stacked: z.boolean(),
  timeRange: TextSchema,
  traps: z.array(WireTrapSchema),
});

const WireQuestionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  about: z.object({
    trap: z.enum([...ASKABLE_TRAPS, "none"]),
    axis: AxisRefSchema,
    seriesId: TextSchema,
  }),
  spotlight: RegionSchema,
  choices: z.array(z.object({ id: z.string(), label: z.string() })),
  bestGuessChoiceId: z.string(),
  affectsClaimIds: z.array(z.string()),
});

const WireClaimSchema = z.object({
  id: z.string(),
  text: z.string(),
  basis: z.enum(["read", "calculated", "interpretation"]),
  valueNumber: z.number().nullable(),
  valueUnit: TextSchema,
  evidence: z.array(
    z.object({
      kind: z.enum(["point", "bar", "slice", "range", "label"]),
      region: RegionSchema,
      label: TextSchema,
    }),
  ),
  dependsOnQuestionIds: z.array(z.string()),
  status: z.enum(["clear", "unconfirmed", "unreadable"]),
  assumption: TextSchema,
});

const WireLimitSchema = z.object({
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
  trap: z.enum([...TRAP_TYPES, "none"]),
  questionId: TextSchema,
});

// The whole reading is too large for one strict schema, so the read is two
// calls. Each schema is checked against the API's complexity limits in
// eval/wire.test.ts.

/**
 * Call 1: the path and, for a chart it can read, the chart and its traps.
 * Every field is always present; fields another path uses stay empty.
 */
export const WireStructureSchema = z.object({
  path: z.enum(["read", "cant_read_reliably", "crop_to_single_chart", "not_supported"]),
  message: z.string(),
  reasons: z.array(z.enum(UNREADABLE_REASONS)),
  detectedType: z.string(),
  supported: z.array(z.enum(SUPPORTED_CHART_TYPES)),
  chart: WireChartSchema.nullable(),
});
export type WireStructure = z.infer<typeof WireStructureSchema>;

/** Call 2, for the read and cant_read_reliably paths only: what the chart from call 1 shows. */
export const WireDetailsSchema = z.object({
  headline: z.string(),
  questions: z.array(WireQuestionSchema),
  claims: z.array(WireClaimSchema),
  limits: z.array(WireLimitSchema),
});
export type WireDetails = z.infer<typeof WireDetailsSchema>;

/** The paths that need call 2. The other two are complete after call 1. */
export function needsDetails(path: WireStructure["path"]): boolean {
  return path === "read" || path === "cant_read_reliably";
}

export const EMPTY_DETAILS: WireDetails = { headline: "", questions: [], claims: [], limits: [] };

/** Both calls' output together, before mapping to the contract. */
export type WireReading = WireStructure & WireDetails;

export function combineWire(structure: WireStructure, details: WireDetails | null): WireReading {
  return { ...structure, ...(details ?? EMPTY_DETAILS) };
}

type WireChart = z.infer<typeof WireChartSchema>;
type WireQuestion = z.infer<typeof WireQuestionSchema>;
type WireClaim = z.infer<typeof WireClaimSchema>;
type WireLimit = z.infer<typeof WireLimitSchema>;

const noneToNull = <T extends string>(v: T | "none") => (v === "none" ? null : v) as Exclude<T, "none"> | null;
const emptyToNull = (v: string) => (v === "" ? null : v);

function mapChart(w: WireChart) {
  return {
    type: w.type,
    title: emptyToNull(w.title),
    axes: w.axes.map((a) => ({
      id: a.id,
      side: a.side,
      title: emptyToNull(a.title),
      unit: emptyToNull(a.unit),
      scale: a.scale,
      shown: a.shown,
      min: a.min,
      max: a.max,
      ticks: a.ticks,
    })),
    series: w.series.map((s) => ({
      id: s.id,
      name: emptyToNull(s.name),
      color: s.color === "unknown" ? null : s.color,
      axis: s.axis,
    })),
    stacked: w.stacked,
    timeRange: emptyToNull(w.timeRange),
    traps: w.traps.map((t) => ({
      type: t.type,
      axis: noneToNull(t.axis),
      status: t.status,
      questionId: emptyToNull(t.questionId),
      truncation: noneToNull(t.truncation),
      axisStart: t.axisStart,
      detail: t.detail,
      evidence: t.evidence,
    })),
  };
}

function mapQuestion(w: WireQuestion) {
  return {
    id: w.id,
    prompt: w.prompt,
    about: { trap: noneToNull(w.about.trap), axis: noneToNull(w.about.axis), seriesId: emptyToNull(w.about.seriesId) },
    spotlight: w.spotlight,
    choices: w.choices,
    bestGuessChoiceId: w.bestGuessChoiceId,
    affectsClaimIds: w.affectsClaimIds,
  };
}

function mapClaim(w: WireClaim) {
  return {
    id: w.id,
    text: w.text,
    basis: w.basis,
    value: w.valueNumber === null ? null : { number: w.valueNumber, unit: emptyToNull(w.valueUnit) },
    evidence: w.evidence.map((e) => ({ kind: e.kind, region: e.region, label: emptyToNull(e.label) })),
    dependsOnQuestionIds: w.dependsOnQuestionIds,
    status: w.status,
    assumption: emptyToNull(w.assumption),
  };
}

function mapLimit(w: WireLimit) {
  return { id: w.id, text: w.text, kind: w.kind, trap: noneToNull(w.trap), questionId: emptyToNull(w.questionId) };
}

function mapChartReading(w: WireReading, chart: WireChart) {
  return {
    path: "read" as const,
    chart: mapChart(chart),
    headline: w.headline,
    questions: w.questions.map(mapQuestion),
    claims: w.claims.map(mapClaim),
    limits: w.limits.map(mapLimit),
  };
}

function mapCantRead(w: WireReading) {
  return {
    path: "cant_read_reliably" as const,
    reasons: w.reasons,
    message: w.message,
    chart: w.chart === null ? null : mapChart(w.chart),
    claims: w.claims.map(mapClaim),
    limits: w.limits.map(mapLimit),
  };
}

function mapCrop(w: WireReading) {
  return { path: "crop_to_single_chart" as const, message: w.message };
}

function mapNotSupported(w: WireReading) {
  return {
    path: "not_supported" as const,
    detectedType: w.detectedType,
    message: w.message,
    supported: w.supported,
  };
}

export type FromWire =
  | { reading: Reading; problems: string[] }
  | { reading: null; problems: string[] };

/**
 * Maps the wire shape to the contract. `problems` lists content the chosen
 * path can't carry; it's reported as a contract violation, never dropped
 * silently. Empty text fields of other paths are ignored.
 */
export function fromWire(w: WireReading): FromWire {
  const problems: string[] = [];
  const stray = (what: string, n: number) => {
    if (n > 0) problems.push(`${w.path} can't carry ${what} (${n} given)`);
  };
  switch (w.path) {
    case "read":
      if (w.chart === null) {
        return { reading: null, problems: ["path is read but chart is null"] };
      }
      return { reading: mapChartReading(w, w.chart), problems };
    case "cant_read_reliably":
      stray("questions", w.questions.length);
      return { reading: mapCantRead(w), problems };
    case "crop_to_single_chart":
    case "not_supported":
      stray("a chart", w.chart === null ? 0 : 1);
      stray("questions", w.questions.length);
      stray("claims", w.claims.length);
      stray("limits", w.limits.length);
      return {
        reading: w.path === "crop_to_single_chart" ? mapCrop(w) : mapNotSupported(w),
        problems,
      };
  }
}

/**
 * The wire shape for a reading: the inverse of fromWire. Used for stand-ins
 * when counting tokens, and by the tests.
 */
export function toWire(reading: Reading): WireReading {
  const empty: WireReading = {
    path: reading.path,
    message: "",
    headline: "",
    reasons: [],
    detectedType: "",
    supported: [],
    chart: null,
    questions: [],
    claims: [],
    limits: [],
  };
  const text = (v: string | null) => v ?? "";
  const chart = (c: ChartReading["chart"]): NonNullable<WireReading["chart"]> => ({
    ...c,
    title: text(c.title),
    timeRange: text(c.timeRange),
    axes: c.axes.map((a) => ({ ...a, title: text(a.title), unit: text(a.unit) })),
    series: c.series.map((s) => ({ ...s, name: text(s.name), color: s.color ?? "unknown" })),
    traps: c.traps.map((t) => ({
      ...t,
      axis: t.axis ?? "none",
      questionId: text(t.questionId),
      truncation: t.truncation ?? "none",
    })),
  });
  const claims = (cs: ChartReading["claims"]): WireReading["claims"] =>
    cs.map(({ value, ...c }) => ({
      ...c,
      valueNumber: value?.number ?? null,
      valueUnit: text(value?.unit ?? null),
      evidence: c.evidence.map((e) => ({ ...e, label: text(e.label) })),
      assumption: text(c.assumption),
    }));
  const limits = (ls: ChartReading["limits"]): WireReading["limits"] =>
    ls.map((l) => ({ ...l, trap: l.trap ?? "none", questionId: text(l.questionId) }));

  switch (reading.path) {
    case "read":
      return {
        ...empty,
        headline: reading.headline,
        chart: chart(reading.chart),
        questions: reading.questions.map((q) => ({
          ...q,
          about: { trap: q.about.trap ?? "none", axis: q.about.axis ?? "none", seriesId: text(q.about.seriesId) },
        })),
        claims: claims(reading.claims),
        limits: limits(reading.limits),
      };
    case "cant_read_reliably":
      return {
        ...empty,
        reasons: reading.reasons,
        message: reading.message,
        chart: reading.chart && chart(reading.chart),
        claims: claims(reading.claims),
        limits: limits(reading.limits),
      };
    case "crop_to_single_chart":
      return { ...empty, message: reading.message };
    case "not_supported":
      return { ...empty, detectedType: reading.detectedType, message: reading.message, supported: reading.supported };
  }
}

/** Splits a wire reading into what call 1 and call 2 return. */
export function splitWire(w: WireReading): { structure: WireStructure; details: WireDetails } {
  const { headline, questions, claims, limits, ...structure } = w;
  return { structure, details: { headline, questions, claims, limits } };
}

// Compile-time guard: every mapped result must equal its contract type exactly.
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
const mappingMatchesContract: [
  Equal<ReturnType<typeof mapChart>, Chart>,
  Equal<ReturnType<typeof mapQuestion>, Question>,
  Equal<ReturnType<typeof mapClaim>, Claim>,
  Equal<ReturnType<typeof mapLimit>, Limit>,
  Equal<ReturnType<typeof mapChartReading>, ChartReading>,
  Equal<ReturnType<typeof mapCantRead>, CantReadReliably>,
  Equal<ReturnType<typeof mapCrop>, CropToSingleChart>,
  Equal<ReturnType<typeof mapNotSupported>, NotSupported>,
] = [true, true, true, true, true, true, true, true];
void mappingMatchesContract;
