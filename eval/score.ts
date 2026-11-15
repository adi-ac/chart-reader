import {
  BASIC_COLORS,
  SUPPORTED_CHART_TYPES,
  type AxisId,
  type BasicColor,
  type ChartReading,
  type DetectedTrap,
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

/** A trap the reading states that the key doesn't list. */
export interface UnlistedTrap {
  type: TrapType;
  axis: AxisId | null;
  detail: string;
}

/** An unlisted trap the key contradicts. A failure, reported apart from silent misses. */
export interface ContradictedTrap extends UnlistedTrap {
  /** What in the key contradicts it. */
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
  /** Unlisted traps the key contradicts. Each one fails the run. */
  contradictedTraps: ContradictedTrap[];
  /** Unlisted traps the key doesn't contradict. Reported for human review; they don't fail the run. */
  unlistedTraps: UnlistedTrap[];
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

  // Stated traps the key doesn't list: a failure only where the key contradicts
  // them, otherwise left for a person to review. Asked ones are over-asks (below).
  const chart = reading?.path === "read" || reading?.path === "cant_read_reliably" ? reading.chart : null;
  const keyTraps = new Set(key.traps.map((t) => t.type));
  const contradictedTraps: ContradictedTrap[] = [];
  const unlistedTraps: UnlistedTrap[] = [];
  for (const d of chart?.traps ?? []) {
    if (d.status !== "stated" || keyTraps.has(d.type) || isAccepted(key, d)) continue;
    const unlisted = { type: d.type, axis: d.axis, detail: d.detail };
    const reason = keyContradiction(key, d);
    if (reason) contradictedTraps.push({ ...unlisted, reason });
    else unlistedTraps.push(unlisted);
  }
  for (const t of contradictedTraps) {
    failures.push(`contradicted trap: ${t.type}${t.axis ? ` on ${t.axis}` : ""}, but ${t.reason} (${t.detail})`);
  }

  const questions = reading?.path === "read" ? reading.questions : [];
  const overAsks = questions.flatMap((q): OverAsk[] => {
    // A question that settles no trap (a label against a mark, a value past the
    // last tick) isn't an over-ask: it's listed in the report with the others.
    if (q.about.trap === null) return [];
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
    contradictedTraps,
    unlistedTraps,
    failures,
  };
}

/**
 * Whether errata.json accepts this stated trap for the chart: the same type,
 * on the accepted axis or on no axis. An accepted trap is expected but not
 * required, so it's neither unlisted when stated nor a silent miss when missed.
 */
function isAccepted(key: KeyChart, d: DetectedTrap): boolean {
  return (key.accepted_traps ?? []).some((a) => a.type === d.type && (d.axis === null || a.axis === null || d.axis === a.axis));
}

/**
 * What in the key contradicts a stated trap it doesn't list, or null when the
 * key says nothing against it. Only explicit key facts count: an axis marked
 * not shown, an axis given a scale other than log, or an axis the key says
 * starts at zero.
 */
function keyContradiction(key: KeyChart, d: DetectedTrap): string | null {
  if (d.axis === null) return null;
  const axis = keyAxes(key).find((a) => a.id === d.axis)?.axis;
  if (!axis) return null;
  switch (d.type) {
    case "truncated_axis":
      if (axis.shown === false) return `the key marks the ${d.axis} axis as not shown`;
      if (d.truncation === "nonzero_start" && axis.starts_at_zero === true) {
        return `the key says the ${d.axis} axis starts at zero`;
      }
      return null;
    case "log_scale":
      if (axis.shown === false) return `the key marks the ${d.axis} axis as not shown`;
      if (axis.scale && axis.scale !== "log") return `the key gives the ${d.axis} axis as ${axis.scale}`;
      return null;
    default:
      return null;
  }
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

/** The number in a printed tick label: "$1,000" → 1000, "+0.5" → 0.5, "−2" → -2. */
export function tickValue(label: string): number | null {
  const m = label.replace(/,/g, "").replace(/\u2212/g, "-").match(/[-+]?\d+(?:\.\d+)?/);
  return m ? Number.parseFloat(m[0]) : null;
}

interface KeyRange {
  min: number;
  max: number;
  /** ±5% of the key's range. */
  tol: number;
  /** Whether each end is a printed tick value. Only printed ends are compared. */
  minPrinted: boolean;
  maxPrinted: boolean;
}

/**
 * The key axis's numeric range, when the key gives both ends. An end counts as
 * printed if the key's printed ticks include it; where the key records no
 * ticks, it counts as printed unless errata.json lists it as unprinted.
 */
function keyRange(key: KeyChart, id: AxisId, axis: KeyAxis): KeyRange | null {
  const { min, max } = axis;
  if (typeof min !== "number" || typeof max !== "number") return null;
  const printed = (end: "min" | "max", value: number) =>
    axis.ticks
      ? axis.ticks.some((t) => tickValue(t) === value)
      : !(key.unprinted_ends ?? []).some((e) => e.axis === id && e.end === end);
  return {
    min,
    max,
    tol: TOLERANCE * (max - min),
    minPrinted: printed("min", min),
    maxPrinted: printed("max", max),
  };
}

const endLabel = (value: number, printed: boolean) => (printed ? `${value}` : `${value} (not printed, not checked)`);

function close(actual: number | null, expected: number, tol: number): boolean {
  return actual !== null && Math.abs(actual - expected) <= tol;
}

function checkTruncated(key: KeyChart, reading: ChartReading): string | null {
  const stated = reading.chart.traps.filter(
    (d) => d.type === "truncated_axis" && d.status === "stated",
  );
  const target = keyAxes(key)
    .filter((a) => a.id !== "x" && a.axis.starts_at_zero === false)
    .map((a) => ({ id: a.id, range: keyRange(key, a.id, a.axis) }))
    .find((a) => a.range !== null);

  if (!target) {
    // The key's axes all start at zero, so the truncation is values running off the axis.
    return stated.some((d) => d.truncation === "clipped_values")
      ? null
      : "expected values clipped at the axis end (truncation: clipped_values)";
  }

  const { min, tol, minPrinted } = target.range!; // non-null: filtered by the find above
  // An axis start that isn't printed can't be checked, so only the axis and kind are.
  const match = stated.find(
    (d) =>
      d.axis === target.id &&
      d.truncation === "nonzero_start" &&
      (!minPrinted || close(d.axisStart, min, tol)),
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
    const range = keyRange(key, id, axis);
    const minWrong = range?.minPrinted && !close(readAxis.min, range.min, range.tol);
    const maxWrong = range?.maxPrinted && !close(readAxis.max, range.max, range.tol);
    if (range && (minWrong || maxWrong)) {
      problems.push(
        `${id} axis range ${readAxis.min}–${readAxis.max}, expected ${endLabel(range.min, range.minPrinted)}–${endLabel(range.max, range.maxPrinted)} (±${round(range.tol)})`,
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

const YEAR = /\b(?:19|20)\d{2}\b/g;
const NUMBER = /[-+]?\d+(?:\.\d+)?/g;
/** Words and marks that separate one value from the next inside a sentence. */
const CLAUSE_BREAK = /[,;()]|\b(?:to|from|and|but|while|whereas|versus|vs)\b/i;

const yearsIn = (text: string) => [...new Set(text.match(YEAR) ?? [])];

/**
 * The year and series a claim's number is stated for, read from the clause the
 * number sits in, then from its sentence. Null when the text doesn't pin both
 * down to one each.
 */
function attributeNumber(
  text: string,
  value: number,
  series: string[],
): { year: string; series: string } | null {
  const sentences = text.split(/(?<=\.)\s+/);
  for (const sentence of sentences) {
    const clauses = sentence.split(CLAUSE_BREAK);
    for (const clause of clauses) {
      const numbers = (clause.replace(YEAR, " ").match(NUMBER) ?? []).map(Number.parseFloat);
      if (!numbers.some((n) => Math.abs(n - value) < 1e-9)) continue;
      const pick = (inClause: string[], inSentence: string[]) =>
        inClause.length === 1 ? inClause[0] : inClause.length === 0 && inSentence.length === 1 ? inSentence[0] : null;
      const year = pick(yearsIn(clause), yearsIn(sentence));
      const named = (part: string) => series.filter((s) => part.includes(s));
      const name = pick(named(clause), named(sentence));
      return year && name ? { year, series: name } : null;
    }
  }
  // The number isn't written out: only an unambiguous claim counts.
  const years = yearsIn(text);
  const named = series.filter((s) => text.includes(s));
  return years.length === 1 && named.length === 1 ? { year: years[0], series: named[0] } : null;
}

/**
 * Printed 2025 values on the blurry chart. A claim is a confident wrong number
 * when it states one series' 2025 value and gets it more than 1 point wrong.
 * Differences (calculated claims, percentage points) and other years' values
 * in the same sentence don't count.
 */
function confidentWrongNumbers(key: KeyChart, reading: ChartReading): string[] {
  const printed = (key.key_values ?? []).flatMap((kv) => {
    if (kv.approx || typeof kv.value !== "string" || !kv.label.includes("2025")) return [];
    const n = Number.parseFloat(kv.value);
    if (!kv.value.trim().endsWith("%") || Number.isNaN(n)) return [];
    return [{ series: kv.label.split(/\s+/)[0].toLowerCase(), value: n }];
  });
  return reading.claims.flatMap((c) => {
    if (!c.value || c.basis === "calculated" || /point/i.test(c.value.unit ?? "")) return [];
    const text = c.text.toLowerCase();
    const stated = attributeNumber(text, c.value.number, printed.map((p) => p.series));
    if (!stated || stated.year !== "2025") return [];
    const hit = printed.find((p) => p.series === stated.series);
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
