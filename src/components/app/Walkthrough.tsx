"use client";
// Walkthrough: the final reading one mark at a time (2026-12-02, a prototype for Adi, beside the
// reading as it is; the view switch in the header row picks it). Laid out like the questions page,
// in its centered column (560px, 618px from 1024px):
// - the overline, the headline and the subheading, left-aligned in that column (Adi, 2026-12-02);
// - the chart with its marks. The current mark is active and the rest stay at rest, and the band
//   (ChartBand) shows what the current mark is about: a claim's evidence regions in its pair's hue,
//   a limit's area under the limit's lines (the whole chart for a limit with no mark). The range
//   outlines are left off: the band shows the current claim's span, and the others' would only
//   crowd it. A click or tap on a chart mark goes to that mark;
// - the current mark's note, under the section it belongs to ("What it shows", "Claim 2 of 8"), with
//   its tag, range and status as the reading shows them. No actions;
// - MarkPager: Back, the claims' markers over the limits', Next. Nothing moves as you step: from
//   640px the note's room is the reading's longest note, and under 640px the pager is in a bar
//   at the bottom of the viewport.
// The left and right arrow keys step too, wherever focus is but in a field (they're not character
// keys, and nothing else on this page uses them). A screen reader hears each new note (aria-live).
import type { StaticImageData } from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChartBand, ChartFigure, ChartMark, MarkPager, MarkPairs, NoteText, ReadingHeader, SectionHeader } from "@/components/ui";
import type { ReadingScreen } from "@/lib/reading/screen";
import { cx } from "@/components/ui/cx";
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
  const slots = Math.max(1, ...steps.map((s) => s.note.areas.length));

  return (
    <main className="flex w-full flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start max-sm:pb-block">
        <div className="mx-auto w-full max-w-chart side:max-w-question">
          <ReadingHeader overline={reading.overline} headline={reading.headline} subheading={reading.subheading ?? undefined} />
          <MarkPairs active={note.id} onSelect={select}>
            {/* The subheading → the chart and the chart → the note: the same gap, block (48px). */}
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

            {/* The current note, read out when it changes. From 640px every note of the reading is
                laid in the same grid cell and only the current one is visible, so the cell is as
                tall as the longest note at this width (the layout measures them, again on every
                resize and font load) and the pager under it never moves. Under 640px only the
                current note takes room: the pager is in the bar at the bottom. */}
            <section aria-live="polite" aria-labelledby="walkthrough-note" className="mt-block grid">
              {steps.map((s, i) => {
                const isCurrent = i === index;
                const all = s.kind === "claim" ? claims : limits;
                return (
                  <div key={s.note.id} aria-hidden={isCurrent ? undefined : true} className={cx("col-start-1 row-start-1", !isCurrent && "invisible max-sm:hidden")}>
                    <SectionHeader
                      id={isCurrent ? "walkthrough-note" : undefined}
                      title={s.kind === "claim" ? "What it shows" : "What it can’t tell you"}
                      count={`${s.kind === "claim" ? "Claim" : "Limit"} ${s.note.id} of ${all.length}`}
                    />
                    <div className="pt-item">
                      <NoteText pair={isCurrent ? s.note.id : undefined}>{s.note.text}</NoteText>
                      <Meta note={s.note} />
                    </div>
                  </div>
                );
              })}
            </section>
          </MarkPairs>
        </div>
      </div>

      {/* The pager. From 640px, 32px under the note in the same column, then the page's end. Under
          640px, a bar at the bottom of the viewport like the reading's action bar: the page's
          background, the hairline on top, the safe area under it (pager-end). It's sticky, at the
          end of a page that fills the viewport, so it sits at the viewport's bottom while the page
          scrolls and, at the end, under the note, never over its last line. */}
      <div className="px-gutter max-sm:sticky max-sm:bottom-0 max-sm:mt-auto max-sm:bg-page max-sm:pt-3 max-sm:pb-pager-end max-sm:hairline-above sm:mt-8 sm:pb-section">
        <div className="mx-auto w-full max-w-chart side:max-w-question">
          <MarkPager
            aria-label="Marks"
            steps={steps.map((s) => ({ id: s.note.id, kind: s.kind, wholeChart: s.wholeChart }))}
            current={index}
            onChange={go}
          />
        </div>
      </div>
    </main>
  );
}
