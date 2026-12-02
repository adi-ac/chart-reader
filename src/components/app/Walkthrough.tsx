"use client";
// Walkthrough: the final reading one mark at a time (2026-12-02, a prototype for Adi, beside the
// reading as it is; the view switch in the header row picks it). Laid out like the questions page,
// in its centered column (560px, 618px from 1024px):
// - the overline, the headline and the subheading, centered;
// - the chart with its marks. The current mark is active and the rest stay at rest, and the band
//   (ChartBand) shows what the current mark is about: a claim's evidence regions in its pair's hue,
//   a limit's area under the limit's lines (the whole chart for a limit with no mark). The range
//   outlines are left off: the band shows the current claim's span, and the others' would only
//   crowd it. A click or tap on a chart mark goes to that mark;
// - the current mark's note, under the section it belongs to ("What it shows", "Claim 2 of 8"), with
//   its tag, range and status as the reading shows them. No actions;
// - MarkPager: Back, a marker per mark, Next.
// The left and right arrow keys step too, wherever focus is but in a field (they're not character
// keys, and nothing else on this page uses them). A screen reader hears each new note (aria-live).
import type { StaticImageData } from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChartBand, ChartFigure, ChartMark, MarkPager, MarkPairs, NoteText, ReadingHeader, SectionHeader } from "@/components/ui";
import type { ReadingScreen } from "@/lib/reading/screen";
import { Meta } from "./ReadingView";

export type WalkthroughProps = {
  reading: ReadingScreen<StaticImageData>;
  imageTone?: "light" | "dark";
};

export function Walkthrough({ reading, imageTone }: WalkthroughProps) {
  const { claims, limits } = reading;
  const steps = useMemo(
    () => [
      ...claims.map((note) => ({ note, kind: "claim" as const, wholeChart: false })),
      ...limits.map((note) => ({ note, kind: "limit" as const, wholeChart: !note.mark })),
    ],
    [claims, limits],
  );
  const [index, setIndex] = useState(0);
  const current = steps[Math.min(index, steps.length - 1)];
  const go = useCallback((i: number) => setIndex(Math.max(0, Math.min(steps.length - 1, i))), [steps.length]);

  // The left and right arrow keys, wherever focus is (the page, the walkthrough, or the view switch
  // just pressed to get here), except in something that takes text, where they move the caret.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const at = e.target as HTMLElement | null;
      if (at?.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      setIndex((i) => Math.max(0, Math.min(steps.length - 1, i + (e.key === "ArrowRight" ? 1 : -1))));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steps.length]);

  const select = useCallback((id: string) => go(steps.findIndex((s) => s.note.id === id)), [go, steps]);
  if (!current) return null;
  const { note, kind } = current;
  const ofKind = kind === "claim" ? claims : limits;
  const slots = Math.max(1, ...steps.map((s) => s.note.areas.length));

  return (
    <main className="flex w-full flex-col">
      <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-section">
        <div className="mx-auto w-full max-w-chart side:max-w-question">
          <ReadingHeader align="center" overline={reading.overline} headline={reading.headline} subheading={reading.subheading ?? undefined} />
          <MarkPairs active={note.id} onSelect={select}>
            <div className="mt-block">
              <ChartFigure layout="side" image={reading.image} imageTone={imageTone} alt={reading.alt}>
                <ChartBand id={note.id} kind={kind} areas={note.areas} slots={slots} />
                {claims.map((c) => (
                  <ChartMark key={c.id} id={c.id} kind="claim" x={c.mark.x} y={c.mark.y} description={c.markDescription} />
                ))}
                {limits.map((l) =>
                  l.mark ? <ChartMark key={l.id} id={l.id} kind="limit" x={l.mark.x} y={l.mark.y} description={l.markDescription} /> : null,
                )}
              </ChartFigure>
            </div>

            {/* The current note, read out when it changes. */}
            <section aria-live="polite" aria-labelledby="walkthrough-note" className="mt-8">
              <SectionHeader
                id="walkthrough-note"
                title={kind === "claim" ? "What it shows" : "What it can’t tell you"}
                count={`${kind === "claim" ? "Claim" : "Limit"} ${note.id} of ${ofKind.length}`}
              />
              <div className="pt-item">
                <NoteText pair={note.id}>{note.text}</NoteText>
                <Meta note={note} />
              </div>
            </section>

            <div className="mt-8">
              <MarkPager
                aria-label="Marks"
                steps={steps.map((s) => ({ id: s.note.id, kind: s.kind, wholeChart: s.wholeChart }))}
                current={index}
                onChange={go}
              />
            </div>
          </MarkPairs>
        </div>
      </div>
    </main>
  );
}
