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
// A real read also says why it takes a while (Adi, 2026-11-29, his words, READ_NOTE), at the foot
// of the viewport, 32px up (bar-end, the action bar's: plus the home indicator's safe area on
// phones once the page sets viewport-fit=cover), in text-caption ink-muted (Adi's pick, from
// status, failure and body on the workbench), centered, full width in the gutter on phones and
// 448px from 640px (max-w-failure, the failed read's message).
//
// Even spacing (Adi, 2026-11-29): the Loader sits in the space between the header row and the
// note, centered there, so the header row → the Loader and the countdown → the note are the same
// gap at every height. The column starts under the header row (its own tokens, nav-top +
// nav-height; the layer is fixed to the whole viewport), then an empty space, the Loader with its
// countdown, an equal space (never under 24px: on a very short screen it holds and the first one
// gives way), and the note. A sample's read has no note and keeps the Loader on the viewport's
// center, as the Loader of the handoff into the reading is (Questions.tsx).
//
// The note arrives and leaves with the Loader, with no motion of its own. It's plain text outside
// the Loader's live region, in the element that takes focus when the read starts (PasteFlow), so
// a screen reader reads it once, not on every step. data-read-note lets the workbench lift it over
// its panel (proto/paste/panel.css).
import { useEffect, useState } from "react";
import { Loader } from "@/components/ui";
import { countdownWords } from "@/lib/paste/countdown";

// What each step says. The read is two calls (structure, then details: readChart.ts), so the
// first step could end when the first call does; the other two are split by time.
export const STEPS = ["Finding the axes", "Reading the values", "Checking for traps"];

// The note's size and line height, for Adi to compare on the workbench (2026-11-29, "Note size",
// ?notesize=, and "Note line height", ?noteleading=), in any combination: the size is a role
// (text-caption at 13px, then the CANDIDATE text-caption-size-* roles in globals.css: size,
// tracking and weight), and the line height a ratio from a line-height token, set on top, so the
// spacing scales with the size. Literal names, so Tailwind finds them. "/" always takes
// text-caption, 13px at 1.45.
export type NoteSize = "13" | "13.5" | "14" | "14.5" | "15";
const NOTE_SIZE: Record<NoteSize, string> = {
  "13": "text-caption",
  "13.5": "text-caption-size-135",
  "14": "text-caption-size-140",
  "14.5": "text-caption-size-145",
  "15": "text-caption-size-150",
};
export type NoteLeading = "1.45" | "1.5" | "1.55" | "1.6" | "1.65" | "1.7" | "1.75" | "1.8" | "1.85";
const NOTE_LEADING: Record<NoteLeading, string> = {
  "1.45": "var(--text-caption--line-height)",
  "1.5": "var(--text-caption-150--line-height)",
  "1.55": "var(--text-caption-155--line-height)",
  "1.6": "var(--text-caption-160--line-height)",
  "1.65": "var(--text-caption-165--line-height)",
  "1.7": "var(--text-caption-170--line-height)",
  "1.75": "var(--text-caption-175--line-height)",
  "1.8": "var(--text-caption-180--line-height)",
  "1.85": "var(--text-caption-185--line-height)",
};

// Why a real read takes a while: Adi's words, exactly (2026-11-29).
export const READ_NOTE =
  "Charts can mislead in small ways, like a truncated axis or a missing unit. ChartReader would rather be right than fast. It reads every label, axis and value on your chart, then checks them against each other. This takes about a minute.";

export function ReadProgress({
  step,
  countdown,
  noteSize = "13",
  noteLeading = "1.45",
}: {
  step: number;
  /** The note's size: the workbench's "Note size"; "/" takes text-caption's 13px. */
  noteSize?: NoteSize;
  /** The note's line height: the workbench's "Note line height"; "/" takes text-caption's 1.45. */
  noteLeading?: NoteLeading;
  /** A real read's start (Date.now()), and its estimate; left out for a sample's read. */
  countdown?: { startedAt: number; estimateMs: number };
}) {
  const at = Math.min(step, STEPS.length - 1);
  const words = STEPS[at];
  const loader = (
    <div className="flex flex-col items-center">
      <span className="sr-only">{`Step ${at + 1} of ${STEPS.length}.`}</span>
      <Loader>{words}</Loader>
      {countdown ? <Countdown {...countdown} /> : null}
    </div>
  );
  if (!countdown) {
    // A sample's read: the Loader on the viewport's center.
    return (
      <div className="flex h-full w-full flex-col items-center justify-center">
        {loader}
      </div>
    );
  }
  // A real read: under the header row, two equal spaces around the Loader, then the note.
  return (
    <div className="flex h-full w-full flex-col items-center" style={{ paddingTop: "calc(var(--spacing-nav-top) + var(--spacing-nav-height))" }}>
      <div className="flex-1" />
      {loader}
      <div className="min-h-6 flex-1" />
      <div className="flex w-full justify-center pb-bar-end">
        <p
          data-read-note
          className={`w-full text-center ${NOTE_SIZE[noteSize]} text-pretty text-ink-muted sm:max-w-failure`}
          style={{ lineHeight: NOTE_LEADING[noteLeading] }}
        >
          {READ_NOTE}
        </p>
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
