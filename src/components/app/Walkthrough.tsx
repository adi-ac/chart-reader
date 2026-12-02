"use client";
// Walkthrough: the final reading one mark at a time (2026-12-02, a prototype for Adi, beside the
// reading as it is; the view switch in the header row picks it). Laid out like the questions page,
// in its centered column (560px, 618px from 1024px):
// - the overline, the headline and the subheading, left-aligned in that column (Adi, 2026-12-02);
// - the chart with its claims' marks. The Walkthrough steps through the claims only (Adi,
//   2026-12-02): the limits ("What it can't tell you") aren't steps, and their marks are left off
//   the chart, since nothing steps to them. The current mark is active and the rest stay at rest,
//   and the band (ChartBand) shows the claim's evidence regions in its pair's hue. The range
//   outlines are left off: the band shows the current claim's span, and the others' would only
//   crowd it. A click or tap on a chart mark goes to that mark;
// - the current claim's note, under "What it shows · Claim 2 of 8", with its tag, range and status
//   as the reading shows them. No actions;
// - MarkPager, in a bar at the bottom of the viewport at every width (Adi, 2026-12-02): Back, a
//   marker per claim, Next. From 640px the header, chart and note are centered between the header
//   row and the bar, and the note's room is the reading's longest note, so nothing moves as you
//   step; phones keep them at the top.
// - The gaps: the subheading's last line → the chart's top edge (block, 48px, or a workbench option:
//   44, 36 or 32px), and the chart's bottom edge → "What it shows" (block), measured on the letters: the subheading ends at its
//   baseline and the section header starts at its capitals (text-box trim), so the line height's
//   leading doesn't add to one gap and not the other.
// The left and right arrow keys step too, wherever focus is but in a field (they're not character
// keys, and nothing else on this page uses them). A screen reader hears each new note (aria-live).
import type { StaticImageData } from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChartBand, ChartFigure, ChartMark, MarkPager, MarkPairs, NoteText, ReadingHeader, SectionHeader } from "@/components/ui";
import type { ReadingScreen } from "@/lib/reading/screen";
import { cx } from "@/components/ui/cx";
import { Meta } from "./ReadingView";
import { type WalkthroughOptions, useReadingView } from "./readingView";

// The subheading → the chart (a workbench option, 2026-12-02). 44px and 36px borrow size tokens
// (hit, pill-height): there's no 40, 36 or 44 among the spacing steps.
const HEAD_GAP: Record<WalkthroughOptions["headGap"], string> = { "48": "mt-block", "44": "mt-hit", "36": "mt-pill-height", "32": "mt-8" };

export type WalkthroughProps = {
  reading: ReadingScreen<StaticImageData>;
  imageTone?: "light" | "dark";
};

export function Walkthrough({ reading, imageTone }: WalkthroughProps) {
  const { claims } = reading;
  const { options } = useReadingView();
  // The current claim, and which way the last step went (Reveal wipes that way).
  const [{ index, direction }, setStep] = useState<{ index: number; direction: 1 | -1 }>({ index: 0, direction: 1 });
  const setIndex = useCallback(
    (to: (i: number) => number) =>
      setStep((s) => {
        const i = Math.max(0, Math.min(claims.length - 1, to(s.index)));
        return i === s.index ? s : { index: i, direction: i > s.index ? 1 : -1 };
      }),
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
  if (!current) return null;
  const slots = Math.max(1, ...claims.map((c) => c.areas.length));

  return (
    <main className="flex w-full flex-1 flex-col">
      {/* From 640px the content is centered in the room between the header row and the bar; when
          it's taller than that room, the room grows with it, so it starts at the top and scrolls,
          never under either bar. */}
      <div className="flex flex-1 flex-col px-gutter pt-page-start pb-block sm:justify-center sm:pb-page-start">
        <div className="mx-auto w-full max-w-chart side:max-w-question">
          <ReadingHeader trim overline={reading.overline} headline={reading.headline} subheading={reading.subheading ?? undefined} />
          <MarkPairs active={current.id} onSelect={select}>
            {/* The subheading's baseline → the chart: block (48px), or a workbench option (Adi,
                2026-12-02: 44, 36 or 32px). The chart → "What it shows"'s capitals stays block. */}
            <div className={HEAD_GAP[options.headGap]}>
              <ChartFigure layout="side" image={reading.image} imageTone={imageTone} alt={reading.alt}>
                <ChartBand id={current.id} kind="claim" areas={current.areas} slots={slots} transition={options.bandTransition} direction={direction} />
                {claims.map((c) => (
                  <ChartMark key={c.id} id={c.id} kind="claim" x={c.mark.x} y={c.mark.y} description={c.markDescription} />
                ))}
              </ChartFigure>
            </div>

            {/* The current claim's note, read out when it changes. From 640px every claim's note is
                laid in the same grid cell and only the current one is visible, so the cell is as
                tall as the longest note at this width (the layout measures them, again on every
                resize and font load) and nothing moves as you step. Under 640px only the current
                note takes room. */}
            <section aria-live="polite" aria-labelledby="walkthrough-note" className="mt-block grid">
              {claims.map((c, i) => {
                const isCurrent = i === index;
                return (
                  <div key={c.id} aria-hidden={isCurrent ? undefined : true} className={cx("col-start-1 row-start-1", !isCurrent && "invisible max-sm:hidden")}>
                    <SectionHeader trim id={isCurrent ? "walkthrough-note" : undefined} title="What it shows" count={`Claim ${c.id} of ${claims.length}`} />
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

      {/* The pager, in a bar at the bottom of the viewport at every width, like the reading's
          action bar: the page's background, the hairline on top, the safe area under it
          (pager-end). It's sticky, at the end of a page that fills the viewport, so it sits at the
          viewport's bottom while the page scrolls and, at the end, under the note, never over it. */}
      <div className="sticky bottom-0 mt-auto bg-page px-gutter pt-3 pb-pager-end hairline-above">
        <div className="mx-auto w-full max-w-chart side:max-w-question">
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
