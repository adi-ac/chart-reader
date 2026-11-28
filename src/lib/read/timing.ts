// When each part of a reading arrives during a real read (2026-11-28, docs/decisions/reading.md,
// "Where a read's time goes"). The read is two calls in a row, each thinking first and then
// writing its JSON: call 1 the path, chart and traps; call 2 the headline, questions, claims and
// limits, in that order (WireDetailsSchema). A call's time is its time to first token plus its
// output tokens (thinking and text) at the model's output speed.
//
// Measured, not guessed: the first real read from the app (BLS productivity, 50.5 s) against that
// chart's stored read (881 and 3,443 output tokens) gives about 93 output tokens a second with 2 s
// to each call's first token; BLS earnings (1,412 and 5,124 tokens) then comes to about 74 s,
// against "under 90 s" seen live. The text is estimated from the reading's JSON at 3.5
// characters a token; the rest of a call's output is thinking.
//
// /proto/paste uses it to play a stored reading at a real read's pace ("Wait" on the panel).
import type { Reading } from "../reading/contract";

export const READ_SPEED = { outputTokensPerSecond: 93, firstTokenMs: 2000 } as const;

/** The eval's medians (4 official sets, 144 reads with both calls), for a reading with no stored usage. */
export const MEDIAN_TOKENS: ReadTokens = { call1: 1196, call2: 3838 };

/** A read's output tokens per call (thinking and text together). call2 is null when the path needs no call 2. */
export type ReadTokens = { call1: number; call2: number | null };

/** Ms from the read's start. */
export type ReadSchedule = {
  /** Call 1 done: the chart's structure (type, axes, series, traps) is known. */
  call1Ms: number;
  /** Call 2's thinking done, its first text arriving. */
  textMs: number;
  headlineMs: number;
  /** Every question written (the same as headlineMs when there are none). */
  questionsMs: number;
  /** When each claim, then each limit, is written, in order. */
  claimsMs: number[];
  limitsMs: number[];
  /** The read's end: the whole reading, as the page gets it today. */
  doneMs: number;
};

const CHARS_PER_TOKEN = 3.5;
const tokensOf = (v: unknown) => JSON.stringify(v).length / CHARS_PER_TOKEN;

export function readSchedule(reading: Reading, tokens: ReadTokens = MEDIAN_TOKENS): ReadSchedule {
  const msPerToken = 1000 / READ_SPEED.outputTokensPerSecond;
  const call1Ms = READ_SPEED.firstTokenMs + tokens.call1 * msPerToken;
  if (reading.path !== "read" || tokens.call2 === null) {
    return { call1Ms, textMs: call1Ms, headlineMs: call1Ms, questionsMs: call1Ms, claimsMs: [], limitsMs: [], doneMs: call1Ms };
  }
  const headline = tokensOf(reading.headline);
  const questions = tokensOf(reading.questions);
  const claims = reading.claims.map(tokensOf);
  const limits = reading.limits.map(tokensOf);
  const text = headline + questions + claims.reduce((a, b) => a + b, 0) + limits.reduce((a, b) => a + b, 0);
  const thinking = Math.max(0, tokens.call2 - text);
  const doneMs = call1Ms + READ_SPEED.firstTokenMs + Math.max(tokens.call2, text) * msPerToken;
  const textMs = call1Ms + READ_SPEED.firstTokenMs + thinking * msPerToken;
  let at = textMs + headline * msPerToken;
  const headlineMs = at;
  at += questions * msPerToken;
  const questionsMs = at;
  const claimsMs = claims.map((t) => (at += t * msPerToken));
  const limitsMs = limits.map((t) => (at += t * msPerToken));
  return { call1Ms, textMs, headlineMs, questionsMs, claimsMs, limitsMs, doneMs };
}
