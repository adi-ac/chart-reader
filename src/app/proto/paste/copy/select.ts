// PROTOTYPE (2026-11-27): what "Download reading as image" puts in the image (PRODUCT.md,
// Distribution: the chart with its numbered marks, the headline, the confirmed answers, the key
// limits and a small credit). Pure, so the choice is tested (select.test.ts); render.ts draws it.
// Delete src/app/proto with the prototype.
import type { Limit, Reading } from "@/lib/reading/contract";
import type { ReadingScreen, ScreenClaim, ScreenLimit } from "@/lib/reading/screen";

// How many claims and key limits the image holds at most (the Full reading card, Adi,
// 2026-11-27): the first four claims and the three key limits, in full.
export const HOLDS = { claims: 4, limits: 3 } as const;

// Which limits are "key": what would change how someone reads the chart comes first. A trap (a
// misleading axis, stacking, missing units) first; then one a question settled; then an
// assumption or an unreadable part; then missing units or time range; then data caveats; and
// causation ("this doesn't show why") last, since it's true of nearly every chart. Ties keep
// the reading's order.
const RANK: Record<Limit["kind"], number> = {
  trap: 0,
  assumption: 2,
  unreadable: 2,
  missing_units: 3,
  missing_time_range: 3,
  data_caveat: 4,
  causation: 5,
};

export function keyLimits(reading: Reading, limits: ScreenLimit[], n: number): ScreenLimit[] {
  if (reading.path !== "read") return [];
  const kinds = new Map(reading.limits.map((l) => [l.id, l.kind]));
  const rank = (l: ScreenLimit) => (l.status?.kind === "confirmed" ? 1 : RANK[kinds.get(l.sourceId) ?? "data_caveat"]);
  return limits
    .map((l, i) => ({ l, i }))
    .sort((a, b) => rank(a.l) - rank(b.l) || a.i - b.i)
    .slice(0, n)
    // Back in the reading's order, so the letters read A, B… where they can.
    .sort((a, b) => a.i - b.i)
    .map(({ l }) => l);
}

// The confirmed answers, once each ("Confirmed: starts at 80"), from the notes' chips: several
// notes can carry the same answer.
export function confirmedAnswers(screen: Pick<ReadingScreen, "claims" | "limits">): string[] {
  const words = [...screen.claims, ...screen.limits].flatMap((n) => (n.status?.kind === "confirmed" && n.status.words ? [n.status.words] : []));
  return [...new Set(words)];
}

export type ImageContent = {
  overline: string;
  headline: string;
  confirmed: string[];
  claims: ScreenClaim[];
  limits: ScreenLimit[];
};

/** What the image holds. */
export function imageContent(reading: Reading, screen: ReadingScreen): ImageContent {
  return {
    overline: screen.overline,
    // The first sentence, as the reading screen's headline; the rest stays on the screen.
    headline: screen.headline,
    confirmed: confirmedAnswers(screen),
    claims: screen.claims.slice(0, HOLDS.claims),
    limits: keyLimits(reading, screen.limits, HOLDS.limits),
  };
}
