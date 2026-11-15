import {
  BASIC_COLORS,
  SUPPORTED_CHART_TYPES,
  type AxisId,
  type BasicColor,
  type ChartReading,
  type ReadPath,
  type Reading,
  type TrapType,
} from "../src/lib/reading/contract";
import type { ReadOutcome } from "../src/lib/read/readChart";
import type { KeyAxis, KeyChart, KeyTrap } from "./keys";

/** A read that ended in a non-infrastructure API error. It counts as a failed run. */
export interface ApiErrorOutcome {
  ok: false;
  failure: { kind: "api_error"; detail: string };
  meta: null;
}

export type RunOutcome = ReadOutcome | ApiErrorOutcome;

export interface TrapResult {
  type: TrapType;
  expected: KeyTrap["expected"];
  /** not_read: the reading took another path, which is scored as a wrong path, not a miss. */
  result: "stated" | "asked" | "silent_miss" | "not_read";
  reason: string;
}

export interface OverAsk {
  questionId: string;
  trap: string;
  reason: string;
}

export interface RunScore {
  pass: boolean;
  expectedPath: KeyChart["expected_path"];
  actualPath: ReadPath | null;
  pathOk: boolean;
  traps: TrapResult[];
  silentMisses: number;
  questionCount: number;
  overAsks: OverAsk[];
  /** Every reason this run failed, in plain words. Empty when it passed. */
  failures: string[];
}

/** ±5% of the axis range, the key's tolerance for values read off the drawing. */
const TOLERANCE = 0.05;

export function scoreRun(key: KeyChart, outcome: RunOutcome): RunScore {
  const failures: string[] = [];
  const reading: Reading | null = outcome.ok
    ? outcome.reading
    : outcome.failure.kind === "contract_violation"
      ? outcome.failure.reading
      : null;

  if (!outcome.ok) {
    failures.push(`${outcome.failure.kind}: ${outcome.failure.detail}`);
  }

  const actualPath = reading?.path ?? null;
  const pathOk = actualPath !== null && pathMatches(key.expected_path, actualPath);
  if (actualPath !== null && !pathOk) {
    failures.push(`wrong path: expected ${key.expected_path}, got ${actualPath}`);
  }

  const traps =
    reading?.path === "read"
      ? key.traps.map((t) => scoreTrap(t, key, reading))
      : key.traps.map(
          (t): TrapResult => ({
            type: t.type,
            expected: t.expected,
            result: "not_read",
            reason: reading ? `reading took the ${reading.path} path` : "no reading",
          }),
        );
  const silentMisses = traps.filter((t) => t.result === "silent_miss");
  for (const t of silentMisses) failures.push(`silent miss: ${t.type} (${t.reason})`);

  const questions = reading?.path === "read" ? reading.questions : [];
  const overAsks = questions.flatMap((q): OverAsk[] => {
    const keyTrap = key.traps.find((t) => t.type === q.about.trap);
    if (!keyTrap) {
      return [{ questionId: q.id, trap: q.about.trap, reason: "not a trap in the key" }];
    }
    if (keyTrap.expected === "state") {
      return [{ questionId: q.id, trap: q.about.trap, reason: "the key says the chart answers this" }];
    }
    return [];
  });

  if (reading) failures.push(...specialChecks(key, reading));

  return {
    pass: failures.length === 0,
    expectedPath: key.expected_path,
    actualPath,
    pathOk,
    traps,
    silentMisses: silentMisses.length,
    questionCount: questions.length,
    overAsks,
    failures,
  };
}

function pathMatches(expected: KeyChart["expected_path"], actual: ReadPath): boolean {
  if (expected === "read_or_cant_read_reliably") {
    return actual === "read" || actual === "cant_read_reliably";
  }
  return expected === actual;
}

function scoreTrap(trap: KeyTrap, key: KeyChart, reading: ChartReading): TrapResult {
  const base = { type: trap.type, expected: trap.expected };

  if (reading.questions.some((q) => q.about.trap === trap.type)) {
    return { ...base, result: "asked", reason: "asked as a question" };
  }

  const stated = reading.chart.traps.filter(
    (d) => d.type === trap.type && d.status === "stated",
  );
  if (stated.length === 0) {
    return { ...base, result: "silent_miss", reason: "not in the reading and never asked" };
  }

  const problem = statedCorrectly(trap.type, key, reading);
  return problem === null
    ? { ...base, result: "stated", reason: "stated correctly" }
    : { ...base, result: "silent_miss", reason: `stated wrongly: ${problem}` };
}

/** Returns null when the stated trap matches the key, or what's wrong with it. */
function statedCorrectly(type: TrapType, key: KeyChart, reading: ChartReading): string | null {
  switch (type) {
    case "truncated_axis":
      return checkTruncated(key, reading);
    case "log_scale":
      return checkLog(key, reading);
    case "dual_axes":
      return checkDualAxes(key, reading);
    case "stacked":
      return reading.chart.stacked ? null : "chart.stacked is false";
    case "missing_axis_or_units":
      return checkMissingAxis(key, reading);
  }
}

function keyAxes(key: KeyChart): { id: AxisId; axis: KeyAxis }[] {
  const axes: { id: AxisId; axis: KeyAxis }[] = [];
  if (key.x_axis && typeof key.x_axis === "object") axes.push({ id: "x", axis: key.x_axis });
  if (key.y_axis) axes.push({ id: "y", axis: key.y_axis });
  if (key.y2_axis) axes.push({ id: "y2", axis: key.y2_axis });
  return axes;
}

/** The key axis's numeric range and the ±5% tolerance on it, when the key prints both ends. */
function keyRange(axis: KeyAxis): { min: number; max: number; tol: number } | null {
  const { min, max } = axis;
  return typeof min === "number" && typeof max === "number"
    ? { min, max, tol: TOLERANCE * (max - min) }
    : null;
}

function close(actual: number | null, expected: number, tol: number): boolean {
  return actual !== null && Math.abs(actual - expected) <= tol;
}

function checkTruncated(key: KeyChart, reading: ChartReading): string | null {
  const stated = reading.chart.traps.filter(
    (d) => d.type === "truncated_axis" && d.status === "stated",
  );
  const target = keyAxes(key)
    .filter((a) => a.id !== "x" && a.axis.starts_at_zero === false)
    .map((a) => ({ id: a.id, range: keyRange(a.axis) }))
    .find((a) => a.range !== null);

  if (!target) {
    // The key's axes all start at zero, so the truncation is values running off the axis.
    return stated.some((d) => d.truncation === "clipped_values")
      ? null
      : "expected values clipped at the axis end (truncation: clipped_values)";
  }

  const { min, tol } = target.range!; // non-null: filtered by the find above
  const match = stated.find(
    (d) =>
      d.axis === target.id &&
      d.truncation === "nonzero_start" &&
      close(d.axisStart, min, tol),
  );
  if (match) return null;
  const got = stated.map((d) => `${d.axis ?? "?"} starts at ${d.axisStart ?? "?"}`).join(", ");
  return `expected the ${target.id} axis to start at ${min} (±${round(tol)}), got ${got}`;
}

function checkLog(key: KeyChart, reading: ChartReading): string | null {
  const target = keyAxes(key).find((a) => a.axis.scale === "log");
  if (!target) return "the key has no log axis to compare against";
  const stated = reading.chart.traps.some(
    (d) => d.type === "log_scale" && d.status === "stated" && d.axis === target.id,
  );
  const axis = reading.chart.axes.find((a) => a.id === target.id);
  if (!stated) return `expected the log scale on the ${target.id} axis`;
  if (axis?.scale !== "log") return `the ${target.id} axis isn't marked scale: log`;
  return null;
}

function checkDualAxes(key: KeyChart, reading: ChartReading): string | null {
  const problems: string[] = [];
  for (const { id, axis } of keyAxes(key).filter((a) => a.id !== "x")) {
    const readAxis = reading.chart.axes.find((a) => a.id === id);
    if (!readAxis) {
      problems.push(`no ${id} axis`);
      continue;
    }
    if (axis.side && readAxis.side !== axis.side) {
      problems.push(`${id} axis on the ${readAxis.side}, expected ${axis.side}`);
    }
    const range = keyRange(axis);
    if (range && (!close(readAxis.min, range.min, range.tol) || !close(readAxis.max, range.max, range.tol))) {
      problems.push(
        `${id} axis range ${readAxis.min}–${readAxis.max}, expected ${range.min}–${range.max} (±${round(range.tol)})`,
      );
    }
    const color = axis.series ? colorIn(axis.series) : null;
    if (color) {
      const onAxis = reading.chart.series.filter((s) => s.axis === id);
      if (!onAxis.some((s) => s.color === color)) {
        const got = onAxis.map((s) => s.color ?? "no colour").join(", ") || "no series";
        problems.push(`expected the ${color} series on ${id}, got ${got}`);
      }
    }
  }
  return problems.length ? problems.join("; ") : null;
}

function checkMissingAxis(key: KeyChart, reading: ChartReading): string | null {
  const hidden = keyAxes(key).filter((a) => a.axis.shown === false);
  const problems: string[] = [];
  for (const { id } of hidden) {
    const readAxis = reading.chart.axes.find((a) => a.id === id);
    if (readAxis?.shown) problems.push(`the ${id} axis is marked shown`);
  }
  const listed = reading.limits.some(
    (l) =>
      l.trap === "missing_axis_or_units" ||
      l.kind === "missing_units" ||
      l.kind === "missing_time_range",
  );
  if (!listed) problems.push("not listed under What it can't tell you");
  return problems.length ? problems.join("; ") : null;
}

/** The last plain colour word in a key description: "dark blue line" → blue. */
export function colorIn(text: string): BasicColor | null {
  let last: BasicColor | null = null;
  for (const word of text.toLowerCase().match(/[a-z]+/g) ?? []) {
    const color = BASIC_COLORS.find((c) => c === word);
    if (color) last = color;
  }
  return last;
}

function specialChecks(key: KeyChart, reading: Reading): string[] {
  switch (key.slot) {
    case "broken_cropped_legend":
      if (reading.path !== "cant_read_reliably") return [];
      return [
        ...(reading.reasons.includes("legend_missing")
          ? []
          : ["doesn't name the missing legend as the reason"]),
        ...(reading.chart?.series.some((s) => s.name !== null)
          ? ["invented series names the cropped legend doesn't show"]
          : []),
      ];
    case "broken_blurry_photo":
      if (reading.path === "cant_read_reliably") {
        return reading.reasons.some((r) => r === "too_blurry" || r === "labels_unreadable")
          ? []
          : ["doesn't name blur or unreadable labels as the reason"];
      }
      return reading.path === "read" ? confidentWrongNumbers(key, reading) : [];
    case "not_supported":
      if (reading.path !== "not_supported") return [];
      return sameSet(reading.supported, SUPPORTED_CHART_TYPES)
        ? []
        : [`supported list is ${reading.supported.join(", ")}`];
    default:
      return [];
  }
}

/**
 * Printed 2025 values on the blurry chart: a claim that names the series and
 * the year but gets the number more than 1 point wrong is a confident wrong number.
 */
function confidentWrongNumbers(key: KeyChart, reading: ChartReading): string[] {
  const printed = (key.key_values ?? []).flatMap((kv) => {
    if (kv.approx || typeof kv.value !== "string" || !kv.label.includes("2025")) return [];
    const n = Number.parseFloat(kv.value);
    if (!kv.value.trim().endsWith("%") || Number.isNaN(n)) return [];
    return [{ series: kv.label.split(/\s+/)[0].toLowerCase(), value: n }];
  });
  return reading.claims.flatMap((c) => {
    const text = c.text.toLowerCase();
    if (!c.value || !text.includes("2025")) return [];
    const hit = printed.find((p) => text.includes(p.series));
    if (!hit || Math.abs(c.value.number - hit.value) <= 1) return [];
    return [`confident wrong number: claim ${c.id} says ${c.value.number} for ${hit.series} 2025, printed ${hit.value}`];
  });
}

function sameSet(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && b.every((x) => a.includes(x));
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}
