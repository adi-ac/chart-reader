"use client";
// The reading's chart marks and band (2026-12-03): the Walkthrough's band (ChartBand) on the
// reading's chart, for the pair that's active, hovered, focused or pinned, as Adi asked: a claim's
// areas in its pair's hue, a limit's with its 45° lines. It fades in from nothing, moves from one
// pair to the next as the Walkthrough steps (Clean overlap) and fades out when nothing is active.
// The dashed range outlines are a workbench option (readingView.ts): off by default, as in the
// Walkthrough, where the band shows the span.
import { ChartBand, ChartMark, useActivePair } from "@/components/ui";
import type { ScreenClaim, ScreenLimit } from "@/lib/reading/screen";
import { useReadingView } from "./readingView";

export function ReadingMarks({ claims, limits }: { claims: ScreenClaim[]; limits: ScreenLimit[] }) {
  const active = useActivePair();
  const { readingOutlines } = useReadingView();
  const claim = claims.find((c) => c.id === active);
  const limit = claim ? undefined : limits.find((l) => l.id === active);
  const note = claim ?? limit;
  return (
    <>
      <ChartBand id={note ? note.id : null} kind={claim ? "claim" : "limit"} areas={note?.areas ?? []} fade />
      {claims.map((c) => (
        <ChartMark
          key={c.id}
          id={c.id}
          kind="claim"
          x={c.mark.x}
          y={c.mark.y}
          range={readingOutlines ? c.span : undefined}
          description={c.markDescription}
        />
      ))}
      {limits.map((l) =>
        l.mark ? <ChartMark key={l.id} id={l.id} kind="limit" x={l.mark.x} y={l.mark.y} description={l.markDescription} /> : null,
      )}
    </>
  );
}
