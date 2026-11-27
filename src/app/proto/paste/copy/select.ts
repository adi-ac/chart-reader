// PROTOTYPE (2026-11-27): what "Copy reading as image" puts in the image (PRODUCT.md,
// Distribution: the chart with its numbered marks, the headline, the confirmed answers, the key
// limits and a small credit). Pure, so the choice is tested (select.test.ts); render.ts draws it.
// Delete src/app/proto with the prototype.
import type { Limit, Reading } from "@/lib/reading/contract";
import type { ReadingScreen, ScreenClaim, ScreenLimit } from "@/lib/reading/screen";

// The three image directions on the panel (Harness.tsx, "Image layout"), for Adi to pick.
export type ImageLayout = "card" | "slide" | "glance";

// How many claims and key limits each direction holds at most. Slide and Glance have a fixed
// size, so render.ts drops from the end (claims first, then limits) until the rest fits.
export const HOLDS: Record<ImageLayout, { claims: number; limits: number; clamp: number | null }> = {
  // The reading as a card: the first four claims and the three key limits, in full.
  card: { claims: 4, limits: 3, clamp: null },
  // A 16:9 slide: up to three claims and two key limits, as many as fit beside the chart.
  slide: { claims: 3, limits: 2, clamp: null },
  // A square for a chat thread: two claims and one key limit, each cut to two lines.
  glance: { claims: 2, limits: 1, clamp: 2 },
};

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

/** What one direction puts in the image, before render.ts fits it to a fixed size. */
export function imageContent(reading: Reading, screen: ReadingScreen, layout: ImageLayout): ImageContent {
  const hold = HOLDS[layout];
  return {
    overline: screen.overline,
    // The first sentence, as the reading screen's headline; the rest stays on the screen.
    headline: screen.headline,
    confirmed: confirmedAnswers(screen),
    claims: screen.claims.slice(0, hold.claims),
    limits: keyLimits(reading, screen.limits, hold.limits),
  };
}

/**
 * The cuts a fixed-size image tries, best first, until one fits (render.ts): any with a key
 * limit before any without (PRODUCT.md asks for the key limits); then the most notes; then the
 * most claims. Each keeps the first claims and the first key limits.
 */
export function cuts(c: ImageContent): ImageContent[] {
  const all: { claims: number; limits: number }[] = [];
  for (let claims = c.claims.length; claims >= 0; claims--)
    for (let limits = c.limits.length; limits >= 0; limits--) all.push({ claims, limits });
  return all
    .sort(
      (a, b) =>
        Number(b.limits > 0) - Number(a.limits > 0) ||
        b.claims + b.limits - (a.claims + a.limits) ||
        b.claims - a.claims,
    )
    .map((n) => ({ ...c, claims: c.claims.slice(0, n.claims), limits: c.limits.slice(0, n.limits) }));
}
