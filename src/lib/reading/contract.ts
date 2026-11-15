/**
 * The reading contract: what one read of one chart produces.
 *
 * The UI draws from these fields and the link-1 eval scores them, so a field
 * that's wrong here is a wrong reading, whatever the prose says.
 * `schema.ts` holds the flatter wire schema the model fills in and maps it back
 * to these types; `tsc` fails if the mapping drifts from them.
 */

export const SUPPORTED_CHART_TYPES = [
  "line",
  "bar",
  "area",
  "donut",
  "histogram",
  "scatter",
] as const;
export type ChartType = (typeof SUPPORTED_CHART_TYPES)[number];

export const TRAP_TYPES = [
  "truncated_axis",
  "log_scale",
  "dual_axes",
  "stacked",
  "missing_axis_or_units",
] as const;
export type TrapType = (typeof TRAP_TYPES)[number];

/** Missing units or time ranges are listed as limits, never asked about. */
export const ASKABLE_TRAPS = [
  "truncated_axis",
  "log_scale",
  "dual_axes",
  "stacked",
] as const;
export type AskableTrap = (typeof ASKABLE_TRAPS)[number];

export const MAX_QUESTIONS = 3;

export type AxisId = "x" | "y" | "y2";

/** A box on the image, as fractions of its width and height (0 to 1, origin top-left). */
export interface Region {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Plain colour names, so a series can be called "the red line". */
export const BASIC_COLORS = [
  "black",
  "grey",
  "white",
  "red",
  "orange",
  "yellow",
  "green",
  "teal",
  "blue",
  "purple",
  "pink",
  "brown",
] as const;
export type BasicColor = (typeof BASIC_COLORS)[number];

export interface Axis {
  id: AxisId;
  side: "bottom" | "left" | "right" | "top";
  title: string | null;
  unit: string | null;
  scale: "linear" | "log" | "categorical" | "time";
  /** False when the chart draws no axis line or ticks for this dimension. */
  shown: boolean;
  /** Lowest and highest values the axis covers, in its own unit. Null if unreadable or not numeric. */
  min: number | null;
  max: number | null;
  /** Tick labels exactly as printed, bottom-to-top or left-to-right. */
  ticks: string[];
}

export interface Series {
  id: string;
  /** Null when the name can't be read, for example a cropped legend. Never invented. */
  name: string | null;
  color: BasicColor | null;
  axis: AxisId;
}

export interface DetectedTrap {
  type: TrapType;
  /** The axis the trap sits on. Null for traps that aren't about one axis. */
  axis: AxisId | null;
  /** Stated in the reading, or turned into a question because the chart is ambiguous. */
  status: "stated" | "asked";
  questionId: string | null;
  /** truncated_axis only: the axis starts above zero, or values run past the axis end. */
  truncation: "nonzero_start" | "clipped_values" | null;
  /** truncated_axis with nonzero_start: the value the axis starts at. */
  axisStart: number | null;
  detail: string;
  evidence: Region[];
}

export interface Chart {
  type: ChartType;
  title: string | null;
  axes: Axis[];
  series: Series[];
  /** True when series are stacked, so values are band thicknesses, not top edges. */
  stacked: boolean;
  /** The time range as printed. Null when the chart doesn't show one. */
  timeRange: string | null;
  traps: DetectedTrap[];
}

export interface Choice {
  id: string;
  /** In the chart's own units, for example "Starts at 80". */
  label: string;
}

export interface Question {
  id: string;
  prompt: string;
  about: {
    /**
     * The trap the answer settles. Null for a question that settles no trap:
     * a printed label against a drawn mark, or a value beyond the last printed tick.
     */
    trap: AskableTrap | null;
    axis: AxisId | null;
    seriesId: string | null;
  };
  /** The exact spot the question is about. */
  spotlight: Region;
  choices: Choice[];
  /** What the reading assumes if the question is skipped. */
  bestGuessChoiceId: string;
  /** The claims an answer would change. Questions are ordered by this count, most first. */
  affectsClaimIds: string[];
}

export interface Evidence {
  kind: "point" | "bar" | "slice" | "range" | "label";
  region: Region;
  label: string | null;
}

export interface Claim {
  id: string;
  text: string;
  /** Read off the chart, calculated from read values, or interpretation. */
  basis: "read" | "calculated" | "interpretation";
  value: { number: number; unit: string | null } | null;
  evidence: Evidence[];
  dependsOnQuestionIds: string[];
  /**
   * clear: stands on what's printed.
   * unconfirmed: rests on an assumption (an open question, or missing units).
   * unreadable: depends on a part of the chart that can't be read.
   */
  status: "clear" | "unconfirmed" | "unreadable";
  /** The assumption an unconfirmed claim rests on, for example "assumed the axis starts at 0". */
  assumption: string | null;
}

export interface Limit {
  id: string;
  text: string;
  kind:
    | "trap"
    | "missing_units"
    | "missing_time_range"
    | "assumption"
    | "causation"
    | "data_caveat"
    | "unreadable";
  trap: TrapType | null;
  questionId: string | null;
}

export const UNREADABLE_REASONS = [
  "legend_missing",
  "labels_unreadable",
  "too_blurry",
  "too_many_series",
  "too_many_questions",
] as const;
export type UnreadableReason = (typeof UNREADABLE_REASONS)[number];

export interface ChartReading {
  path: "read";
  chart: Chart;
  headline: string;
  questions: Question[];
  claims: Claim[];
  limits: Limit[];
}

/** It won't guess. What it could read stays visible; the rest is marked unreadable. */
export interface CantReadReliably {
  path: "cant_read_reliably";
  reasons: UnreadableReason[];
  message: string;
  chart: Chart | null;
  claims: Claim[];
  limits: Limit[];
}

/** A dashboard or multi-chart slide. One sentence asking for a crop. */
export interface CropToSingleChart {
  path: "crop_to_single_chart";
  message: string;
}

export interface NotSupported {
  path: "not_supported";
  /** What the image looks like, for example "map" or "table". */
  detectedType: string;
  message: string;
  supported: ChartType[];
}

export type Reading =
  | ChartReading
  | CantReadReliably
  | CropToSingleChart
  | NotSupported;

export type ReadPath = Reading["path"];
