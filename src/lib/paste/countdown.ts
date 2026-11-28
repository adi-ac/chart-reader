// The real read's countdown (Adi, 2026-11-29): a second line under the read's status, counting
// down once a second. Real reads only (a pasted, dropped or chosen chart sent to /api/read); a
// sample's stored reading never shows it, except on the workbench's simulated real reads.
//
// The estimate, 65 s, is from the stored eval runs of today's config (Opus 5.5 at high, 144 reads
// with both calls; docs/decisions/reading.md, "The countdown"). At the output speed the one live
// read implies (93 tokens a second) the median read is 59 s and 28% run past 65 s; at the speed
// the eval measured (111 tokens a second) the median is 50 s and 8% run past. 65 s is above the
// median either way, so most reads end early, which reads as good news, and few overrun.
// The live route now logs every read's time (handler.ts); once real reads are in Vercel's logs,
// this should be set from them.
//
// Past the estimate it never shows 0 or a negative number: "Almost done", then, 30 s past (beyond
// the eval's p90 at either speed), "Taking longer than usual". Proposed; Adi to confirm.
export const READ_ESTIMATE_MS = 65_000;
export const OVERRUN_LONG_MS = 30_000;

/** The countdown's words, elapsedMs after the read started. */
export function countdownWords(elapsedMs: number, estimateMs: number = READ_ESTIMATE_MS): string {
  const remaining = Math.ceil((estimateMs - elapsedMs) / 1000);
  if (remaining >= 2) return `Estimated time remaining: ${remaining} seconds`;
  if (remaining === 1) return "Estimated time remaining: 1 second";
  return elapsedMs - estimateMs >= OVERRUN_LONG_MS ? "Taking longer than usual" : "Almost done";
}
