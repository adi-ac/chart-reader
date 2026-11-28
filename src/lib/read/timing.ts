// How long a real read takes (2026-11-28, docs/decisions/reading.md, "Where a read's time goes").
// The read is two calls in a row, each thinking first and then writing its JSON; a call's time is
// its time to first token plus its output tokens (thinking and text) at the model's output speed.
//
// Measured, not guessed: the first real read from the app (BLS productivity, 50.5 s) against that
// chart's stored read (881 and 3,443 output tokens) gives about 93 output tokens a second with 2 s
// to each call's first token; BLS earnings (1,412 and 5,124 tokens) then comes to about 74 s,
// against "under 90 s" seen live.
//
// /proto/paste uses it to play a stored reading at a real read's pace ("Wait: Today" on the panel).
import type { Reading } from "../reading/contract";

export const READ_SPEED = { outputTokensPerSecond: 93, firstTokenMs: 2000 } as const;

/** The eval's medians (4 official sets, 144 reads with both calls), for a reading with no stored usage. */
export const MEDIAN_TOKENS: ReadTokens = { call1: 1196, call2: 3838 };

/** A read's output tokens per call (thinking and text together). call2 is null when the path needs no call 2. */
export type ReadTokens = { call1: number; call2: number | null };

/** Ms from the read's start to its end, when the page gets the whole reading. */
export function readDuration(reading: Reading, tokens: ReadTokens = MEDIAN_TOKENS): number {
  const call = (output: number) => READ_SPEED.firstTokenMs + (output / READ_SPEED.outputTokensPerSecond) * 1000;
  return call(tokens.call1) + (reading.path === "read" && tokens.call2 !== null ? call(tokens.call2) : 0);
}
