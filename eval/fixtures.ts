// Hand-written readings and outcomes for the scorer and runner tests.

import type {
  Axis,
  ChartReading,
  DetectedTrap,
  Question,
  Reading,
  Region,
} from "../src/lib/reading/contract";
import type { ReadOutcome } from "../src/lib/read/readChart";

export const REGION: Region = { x: 0.1, y: 0.1, width: 0.2, height: 0.2 };

const USAGE = { inputTokens: 1000, outputTokens: 1000, cacheCreationInputTokens: 0, cacheReadInputTokens: 0 };

export const META = {
  stopReason: "end_turn" as const,
  servedModel: "claude-opus-5-5",
  fallbackServed: false,
  usage: USAGE,
  calls: { structure: USAGE, details: null },
  retry: null,
  headlineFit: null,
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

