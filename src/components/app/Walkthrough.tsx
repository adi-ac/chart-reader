"use client";
// Walkthrough: the final reading one mark at a time (2026-12-02, a prototype for Adi, beside the
// reading as it is; the view switch in the header row picks it). Laid out like the questions page,
// in its centered column (560px on phones; on tablets, 640–1023px, the reading's own text column,
// with the chart at 560px centered in it; 618px from 1024px):
// - the overline, the headline and the subheading, left-aligned in that column (Adi, 2026-12-02);
// - the chart with its claims' marks. The Walkthrough steps through the claims only (Adi,
//   2026-12-02): the limits ("What it can't tell you") aren't steps, and their marks are left off
//   the chart, since nothing steps to them. The current mark is active and the rest stay at rest,
//   and the band (ChartBand) shows the claim's evidence regions in its pair's hue. The range
//   outlines are left off: the band shows the current claim's span, and the others' would only
//   crowd it. A click or tap on a chart mark goes to that mark;
// - the current claim's note, under "What it shows · Claim 2 of 8", with its tag, range and status
//   as the reading shows them. No actions;
// - MarkPager in a bar: Back, a marker per claim, Next. From 640px it's held at the bottom of the
//   viewport. From 1024px the header, chart and note are centered between the header row and the
//   bar; on tablets (640–1023px) they start at the top, as the reading does (Adi, 2026-12-03).
//   Under 640px (Adi, 2026-12-02) it's in the page's flow at the end, after the note, like the
//   reading's action bar, so you scroll down to it; phones keep the content at the top. At every
//   width the note's room is the reading's longest note, so nothing moves as you step: on a phone,
//   Back and Next stay under the thumb.
// - The gaps: the subheading's last line → the chart's top edge (block, 48px; Adi, 2026-12-02, over
//   44, 36 and 32px), and the chart's bottom edge → "What it shows" (block), measured on the letters: the subheading ends at its
//   baseline and the section header starts at its capitals (text-box trim), so the line height's
//   leading doesn't add to one gap and not the other. On tablets (640–1023px) the spacing is the
//   reading's instead (Adi, 2026-12-03), so switching views moves nothing: the header and the
//   section header untrimmed, block between them and the chart, and the reading's caption room
//   and section gap under it.
// Desktop layout options (Adi, 2026-12-03, a workbench option, readingView.ts): from 1024px, "center"
// (the default, above), "top" (the same column from the top, page-start under the header row, as
// the reading starts), "side" (the reading's two columns: the header and the claim on the left, the
// chart on the right, where the reading has them, so switching views moves neither) and "beside"
// (the header on top in the left column's width, then the chart on the left with the claim beside
// it, from its top). The two-column ones use the reading's content column. Under 1024px every
// option is the layout above, and the bar is the same in all four.
// The left and right arrow keys step too, wherever focus is but in a field (they're not character
// keys, and nothing else on this page uses them). A screen reader hears each new note (aria-live).
import type { StaticImageData } from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChartBand, ChartFigure, ChartMark, MarkPager, MarkPairs, NoteText, ReadingHeader, SectionHeader } from "@/components/ui";
import type { ReadingScreen } from "@/lib/reading/screen";
import { cx } from "@/components/ui/cx";
import { Meta } from "./ReadingView";
import { useReadingView } from "./readingView";

export type WalkthroughProps = {
  reading: ReadingScreen<StaticImageData>;
  imageTone?: "light" | "dark";
};

export function Walkthrough({ reading, imageTone }: WalkthroughProps) {
  const { claims } = reading;
  const [index, setStep] = useState(0);
  const setIndex = useCallback(
    (to: (i: number) => number) => setStep((i) => Math.max(0, Math.min(claims.length - 1, to(i)))),
    [claims.length],
  );
  const current = claims[Math.min(index, claims.length - 1)];
  const go = useCallback((i: number) => setIndex(() => i), [setIndex]);

  // The left and right arrow keys, wherever focus is (the page, the walkthrough, or the view switch
  // just pressed to get here), except in something that takes text, where they move the caret.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const at = e.target instanceof Element ? e.target : null;
      if (at?.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      setIndex((i) => i + (e.key === "ArrowRight" ? 1 : -1));
    };
    // In the capture phase, so the Walkthrough has the keys first and marks them handled: the
    // workbench's picker (/proto/paste) switches sample sets on the same keys, unless handled.
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [setIndex]);

  const select = useCallback((id: string) => go(claims.findIndex((c) => c.id === id)), [go, claims]);
  const { walkthroughLayout: layout } = useReadingView();
  const twoColumns = layout === "side" || layout === "beside";
  if (!current) return null;

  return (
    <main className="flex w-full flex-1 flex-col">
      {/* From 1024px the content is centered in the room between the header row and the bar; when
          it's taller than that room, the room grows with it, so it starts at the top and scrolls,
          never under either bar. Phones and tablets start at the top, page-start under the header
          row, as the reading does (tablets: Adi, 2026-12-03). */}
      <div
        className={cx(
          "flex flex-1 flex-col px-gutter pt-page-start pb-block sm:pb-page-start",
          layout === "center" && "side:justify-center",
          // The two-column layouts take the reading's content column, gutter inside it.
          twoColumns && "side:px-0",
        )}
      >
        {/* The text column: on tablets (640–1023px) the reading's own, the content column inside
            the gutter (max-w-page), so switching views doesn't re-wrap the text (Adi, 2026-12-03);
            560px on phones, where that's the full width anyway, and 618px from 1024px. */}
        <div
          className={cx(
            "mx-auto w-full max-w-chart sm:max-w-page",
            twoColumns ? "side:grid side:grid-cols-2 side:items-start side:gap-x-column side:px-gutter" : "side:max-w-question",
            // "side": the chart spans both rows on the right; the header's row is only as tall as
            // the header, so the claim starts block under it (grid-rows-head).
            layout === "side" && "side:grid-rows-head",
          )}
        >
          <ReadingHeader trim="not-tablet" layout="side" overline={reading.overline} headline={reading.headline} subheading={reading.subheading ?? undefined} />
          <MarkPairs active={current.id} onSelect={select}>
            {/* The subheading's baseline → the chart: block (48px, Adi, 2026-12-02), the same as
                the chart → "What it shows"'s capitals. On tablets the header isn't trimmed, as in
                the reading, so it's the reading's block from its line box. The chart keeps its size on tablets: 560px
                (max-w-chart), centered in the wider text column; from 1024px the column's 618px. */}
            <div
              className={cx(
                "mx-auto mt-block w-full max-w-chart side:max-w-none",
                layout === "side" && "side:col-start-2 side:row-span-2 side:row-start-1 side:mt-0",
                layout === "beside" && "side:col-start-1 side:row-start-2",
              )}
            >
              <ChartFigure layout="side" image={reading.image} imageTone={imageTone} alt={reading.alt}>
                <ChartBand id={current.id} kind="claim" areas={current.areas} />
                {claims.map((c) => (
                  <ChartMark key={c.id} id={c.id} kind="claim" x={c.mark.x} y={c.mark.y} description={c.markDescription} />
                ))}
              </ChartFigure>
            </div>
            {/* On tablets the note starts where the reading's "What it shows" does: under the
                chart, the reading has its caption (mt-3 and one text-caption line), then
                mt-section. This holds that room with the same tokens, empty, so switching views
                moves nothing (Adi, 2026-12-03). Phones and desktops keep the 48px from the chart. */}
            <div aria-hidden="true" className="mt-3 hidden h-lh text-caption sm:block side:hidden" />

            {/* The current claim's note, read out when it changes. Every claim's note is laid in
                the same grid cell and only the current one is visible, so the cell is as tall as
                the longest note at this width (the grid sizes it, again on every resize and font
                load) and nothing moves as you step, phones included (Adi, 2026-12-02). On tablets
                it spans the text column, as the header does, with no list marker (Adi,
                2026-12-03). */}
            <section
              aria-live="polite"
              aria-labelledby="walkthrough-note"
              className={cx(
                "mt-block grid sm:mt-section side:mt-block",
                layout === "side" && "side:col-start-1 side:row-start-2",
                // "beside": from the chart's top, beside it.
                layout === "beside" && "side:col-start-2 side:row-start-2",
              )}
            >
              {claims.map((c, i) => {
                const isCurrent = i === index;
                return (
                  <div key={c.id} aria-hidden={isCurrent ? undefined : true} className={cx("col-start-1 row-start-1", !isCurrent && "invisible")}>
                    <SectionHeader trim="not-tablet" id={isCurrent ? "walkthrough-note" : undefined} title="What it shows" count={`Claim ${c.id} of ${claims.length}`} />
                    <div className="pt-item">
                      <NoteText pair={isCurrent ? c.id : undefined}>{c.text}</NoteText>
                      <Meta note={c} />
                    </div>
                  </div>
                );
              })}
            </section>
          </MarkPairs>
        </div>
      </div>

      {/* The pager's bar, like the reading's action bar: the page's background, the hairline on
          top, the safe area under it (pager-end). From 640px it's sticky, at the end of a page
          that fills the viewport, so it sits at the viewport's bottom while the page scrolls and,
          at the end, under the note, never over it. Under 640px it's in the flow, after the note
          (Adi, 2026-12-02). */}
      <div className="mt-auto bg-page px-gutter pt-3 pb-pager-end hairline-above sm:sticky sm:bottom-0">
        {/* As wide as the text column: 560px on phones, the reading's content column on tablets
            (max-w-page, so Back and Next sit on its edges, 24px in from the window's; Adi,
            2026-12-03) and 618px from 1024px. */}
        <div className="mx-auto w-full max-w-chart sm:max-w-page side:max-w-question">
          <MarkPager
            aria-label="Marks"
            steps={claims.map((c) => ({ id: c.id, kind: "claim" as const }))}
            current={index}
            onChange={go}
          />
        </div>
      </div>
    </main>
  );
}
