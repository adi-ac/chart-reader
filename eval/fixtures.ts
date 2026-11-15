// Hand-written readings and outcomes for the scorer and runner tests.

import type {
  Axis,
  ChartReading,
  DetectedTrap,
  Question,
  Reading,
  Region,
} from "../src/lib/reading/contract";
import type { WireReading } from "../src/lib/reading/schema";
import type { ReadOutcome } from "../src/lib/read/readChart";

export const REGION: Region = { x: 0.1, y: 0.1, width: 0.2, height: 0.2 };

export const META = {
  stopReason: "end_turn" as const,
  servedModel: "claude-opus-5-5",
  fallbackServed: false,
  usage: { inputTokens: 1000, outputTokens: 1000, cacheCreationInputTokens: 0, cacheReadInputTokens: 0 },
};

export function ok(reading: Reading): ReadOutcome {
  return { ok: true, reading, meta: META };
}

export function axis(overrides: Partial<Axis> & Pick<Axis, "id">): Axis {
  return {
    side: overrides.id === "x" ? "bottom" : overrides.id === "y2" ? "right" : "left",
    title: null,
    unit: null,
    scale: "linear",
    shown: true,
    min: null,
    max: null,
    ticks: [],
    ...overrides,
  };
}

export function trap(overrides: Partial<DetectedTrap> & Pick<DetectedTrap, "type">): DetectedTrap {
  return {
    axis: null,
    status: "stated",
    questionId: null,
    truncation: null,
    axisStart: null,
    detail: "",
    evidence: [REGION],
    ...overrides,
  };
}

export function question(overrides: Partial<Question> & Pick<Question, "about">): Question {
  return {
    id: "q1",
    prompt: "Does this axis start at 0 or 160?",
    spotlight: REGION,
    choices: [
      { id: "a", label: "Starts at 0" },
      { id: "b", label: "Starts at 160" },
    ],
    bestGuessChoiceId: "b",
    affectsClaimIds: [],
    ...overrides,
  };
}

export function chartReading(overrides: Partial<ChartReading> = {}, chart: Partial<ChartReading["chart"]> = {}): ChartReading {
  return {
    path: "read",
    headline: "Shares fell about 30% from the October high.",
    questions: [],
    claims: [],
    limits: [],
    ...overrides,
    chart: {
      type: "line",
      title: null,
      axes: [axis({ id: "x", scale: "time" }), axis({ id: "y", min: 160, max: 240 })],
      series: [{ id: "s1", name: "Close", color: "blue", axis: "y" }],
      stacked: false,
      timeRange: "Oct 1 to Nov 12, 2026",
      traps: [],
      ...chart,
    },
  };
}

/** The wire shape the model would send for a reading: the inverse of fromWire. */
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
          about: { ...q.about, axis: q.about.axis ?? "none", seriesId: text(q.about.seriesId) },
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
