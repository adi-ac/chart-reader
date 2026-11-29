"use client";
// The read's progress, alone in the middle of the screen while the chart
// is read: the Loader (Loading Segments) with the step's words as its line. Adi's pick
// (2026-11-26, docs/decisions/reading.md, "The read's progress"): the Loader, with the
// progress line's text animation, so each step's words fade in as it starts (the Loader does
// that for any words that change). The line, three segments filling under the image, is gone.
// Reduced motion: the bars hold still and the words appear without the fade (Loader's own rules).
// The words have no trailing ellipsis (Adi, 2026-11-26): the bars already say it's working.
//
// The words sit in the Loader's role="status", so a screen reader hears each step as it starts;
// "Step N of 3" is there for a screen reader that reads the page, outside the live region, as
// before.
//
// A real read (2026-11-29, Adi) also counts down, on a second line under the status: "Estimated
// time remaining: 65 seconds", once a second, then "Almost done" past the estimate (countdown.ts).
// Adi's picks (2026-11-29): the status line's own type role (text-ui) in ink-muted, 4px under it
// (mt-1), tabular figures so it doesn't jitter, centered. It's aria-hidden: a screen reader hears
// the status line's steps, as before, not a number every second.
//
// A real read also says why it takes a while (Adi, 2026-11-29, his words, READ_NOTE), pinned toward
// the bottom of the viewport while the Loader stays centered: the column is an empty top half,
// the Loader, then a bottom half that holds the note at its foot. The halves start equal, so the
// Loader sits on the viewport's center as before; the bottom half can't be shorter than the note
// and 24px above it (pt-6), so on a screen too short for both the Loader rises and the note
// follows it, never under it. The note is 32px above the bottom (bar-end, the action bar's: plus
// the home indicator's safe area on phones once the page sets viewport-fit=cover), in
// text-caption ink-muted, centered, full width in the gutter on phones and 448px from 640px
// (max-w-failure, the failed read's message). It arrives and leaves with the Loader, with no
// motion of its own. It's plain text outside the Loader's live region, in the element that takes
// focus when the read starts (PasteFlow), so a screen reader reads it once, not on every step.
// data-read-note lets the workbench lift it over its panel (proto/paste/panel.css).
//
// Its size, for Adi to compare on the workbench (2026-11-29, "Note size", ?notesize=): existing
// type roles only, today's caption first. "/" always takes caption.
import { useEffect, useState } from "react";
import { Loader } from "@/components/ui";
import { countdownWords } from "@/lib/paste/countdown";

// What each step says. The read is two calls (structure, then details: readChart.ts), so the
// first step could end when the first call does; the other two are split by time.
export const STEPS = ["Finding the axes", "Reading the values", "Checking for traps"];

// Why a real read takes a while: Adi's words, exactly (2026-11-29).
export type NoteSize = "caption" | "status" | "failure" | "body";
// Literal class names, so Tailwind finds them.
const NOTE_TYPE: Record<NoteSize, string> = {
  caption: "text-caption", // 13px / 1.45: metadata beside a claim (today)
  status: "text-ui", // 14px / 1.4: the status line and the countdown above it
  failure: "text-failure", // 14px / 1.7: the drop box's messages
  body: "text-body", // 16px / 1.75: running text, the notes and questions (lede has the same values)
};

export const READ_NOTE =
  "Charts can mislead in small ways, like a truncated axis or a missing unit. ChartReader would rather be right than fast. It reads every label, axis and value on your chart, then checks them against each other. This takes about a minute.";

export function ReadProgress({
  step,
  countdown,
  noteSize = "caption",
}: {
  step: number;
  /** The note's type role: the workbench's "Note size"; "/" takes caption. */
  noteSize?: NoteSize;
  /** A real read's start (Date.now()), and its estimate; left out for a sample's read. */
  countdown?: { startedAt: number; estimateMs: number };
}) {
  const at = Math.min(step, STEPS.length - 1);
  const words = STEPS[at];
  return (
    <div className="flex h-full w-full flex-col items-center">
      <div className="flex-1" />
      <div className="flex flex-col items-center">
        <span className="sr-only">{`Step ${at + 1} of ${STEPS.length}.`}</span>
        <Loader>{words}</Loader>
        {countdown ? <Countdown {...countdown} /> : null}
      </div>
      {/* The padding is on the note's own box, not the half's: a half with padding would start
          taller than the top one and pull the Loader off center. */}
      <div className="flex w-full flex-1 flex-col items-center justify-end">
        {countdown ? (
          <div className="flex w-full justify-center pt-6 pb-bar-end">
            <p data-read-note className={`w-full text-center ${NOTE_TYPE[noteSize]} text-pretty text-ink-muted sm:max-w-failure`}>
              {READ_NOTE}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Countdown({ startedAt, estimateMs }: { startedAt: number; estimateMs: number }) {
  const [now, setNow] = useState(startedAt);
  useEffect(() => {
    // On each whole second from the start, so the number changes once a second, on time.
    let timer = 0;
    const tick = () => {
      setNow(Date.now());
      timer = window.setTimeout(tick, 1000 - ((Date.now() - startedAt) % 1000) + 5);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [startedAt]);
  return (
    <p aria-hidden="true" className="mt-1 text-center text-ui text-ink-muted nums-tabular animate-fade-in motion-reduce:animate-none">
      {countdownWords(now - startedAt, estimateMs)}
    </p>
  );
}
