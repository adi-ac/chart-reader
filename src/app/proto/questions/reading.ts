// PROTOTYPE (2026-11-22): /proto/questions. A copy of ../spotlight/reading.ts, so this route
// stands alone. Delete src/app/proto with the prototype.
//
// The ferry reading (src/app/test-screen/ferry-reading.ts) with its questions in the order
// this prototype asks them:
//   1. q-fare-start   real: does the fare axis start at $2.00 or at 0? (limit B)
//   2. q-standin-2020 STAND-IN, made up here so the spotlight has somewhere far away to
//      glide to: the 2020 bar's top. Claims 1 and 2 are made to depend on it.
//   3. q-line-axis    real: which axis the red line uses (claim 4, limit A).
// Everything else is the ferry reading unchanged.
import type { ChartReading, Question, Region } from "@/lib/reading/contract";
import { ferryReading } from "@/app/test-screen/ferry-reading";

const box = (x: number, y: number, width: number, height: number): Region => ({
  x: x / 560,
  y: y / 400,
  width: width / 560,
  height: height / 400,
});

export const STAND_IN_ID = "q-standin-2020";

const standIn: Question = {
  id: STAND_IN_ID,
  prompt: "Does the 2020 bar reach about 9,000 riders or about 10,000?",
  about: { trap: null, axis: "y", seriesId: "riders" },
  // The top of the 2020 bar, a little wider than the bar.
  spotlight: box(128, 256, 48, 14),
  choices: [
    { id: "nine", label: "The 2020 bar reads about 9,000" },
    { id: "ten", label: "It reads about 10,000" },
  ],
  bestGuessChoiceId: "nine",
  affectsClaimIds: ["c1", "c2"],
};

const byId = (id: string) => ferryReading.questions.find((q) => q.id === id)!;

export const protoReading: ChartReading = {
  ...ferryReading,
  questions: [byId("q-fare-start"), standIn, byId("q-line-axis")],
  claims: ferryReading.claims.map((c) =>
    c.id === "c1" || c.id === "c2"
      ? {
          ...c,
          dependsOnQuestionIds: [STAND_IN_ID],
          status: "unconfirmed" as const,
          assumption: "Assumes the 2020 bar reads about 9,000",
        }
      : c,
  ),
};

/** The contract ids of every note an answer changes: claims that depend on it, limits that name it. */
export function affectedNotes(reading: ChartReading, questionId: string): string[] {
  return [
    ...reading.claims.filter((c) => c.dependsOnQuestionIds.includes(questionId)).map((c) => c.id),
    ...reading.limits.filter((l) => l.questionId === questionId).map((l) => l.id),
  ];
}

// ── The answers, in the reading page's URL ──────────────────────────────────
// /proto/questions/reading?q-fare-start=two&q-standin-2020=skipped&q-line-axis=right

export type ProtoAnswer = { choiceId: string } | "skipped";

export function answersToSearch(answers: Record<string, ProtoAnswer>): string {
  const p = new URLSearchParams();
  for (const [id, a] of Object.entries(answers)) p.set(id, a === "skipped" ? "skipped" : a.choiceId);
  return p.toString();
}

export function answersFromSearch(params: Record<string, string | string[] | undefined>): Record<string, ProtoAnswer> {
  const out: Record<string, ProtoAnswer> = {};
  for (const q of protoReading.questions) {
    const v = params[q.id];
    const value = Array.isArray(v) ? v[0] : v;
    if (value === "skipped") out[q.id] = "skipped";
    else if (value && q.choices.some((c) => c.id === value)) out[q.id] = { choiceId: value };
  }
  return out;
}

/**
 * The answers toReadingScreen can take. A choice other than the best guess would change the
 * claims' values, which only a re-read can do (gaps.md 26): those questions are passed as
 * skipped, so their notes stay on the best guess, unconfirmed, and the page says so.
 */
export function forScreen(answers: Record<string, ProtoAnswer>) {
  const offGuess = protoReading.questions.filter((q) => {
    const a = answers[q.id];
    return a !== undefined && a !== "skipped" && a.choiceId !== q.bestGuessChoiceId;
  });
  const screenAnswers = Object.fromEntries(
    Object.entries(answers).map(([id, a]) => [id, offGuess.some((q) => q.id === id) ? ("skipped" as const) : a]),
  );
  return { screenAnswers, offGuess };
}
