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
// phones once the page sets viewport-fit=cover), in its own role, text-note, 14.5px at 1.75 (Adi's
// pick, 2026-11-29, from 13 to 15px and 1.45 to 1.85 on the workbench), ink-muted, centered, full width in the gutter on phones and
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

// The status line's and the countdown's type, and the gap between them, for Adi to compare on
// the workbench (2026-11-29, "Status type" ?statustype= and "Status gap" ?statusgap=): today's
// text-ui and 4px first. "Same as note" sets both lines in text-note; the Loader's words take it
// in every wait (Loader's CANDIDATE `words`). The gap is a spacing token by px (2px is a
// CANDIDATE token). Literal class names, so Tailwind finds them. "/" keeps text-ui and 4px.
export type StatusType = "today" | "note";
export type StatusGap = "0" | "2" | "4" | "6" | "8";
const COUNTDOWN_TYPE: Record<StatusType, string> = { today: "text-ui", note: "text-note" };
const STATUS_GAP: Record<StatusGap, string> = { "0": "mt-0", "2": "mt-0.5", "4": "mt-1", "6": "mt-1.5", "8": "mt-2" };

// Why a real read takes a while: Adi's words, exactly (2026-11-29).
export const READ_NOTE =
  "Charts can mislead in small ways, like a truncated axis or a missing unit. ChartReader would rather be right than fast. It reads every label, axis and value on your chart, then checks them against each other. This takes about a minute.";

export function ReadProgress({
  step,
  countdown,
  statusType = "today",
  statusGap = "4",
}: {
  step: number;
  /** The workbench's "Status type" and "Status gap"; "/" keeps text-ui and 4px. */
  statusType?: StatusType;
  statusGap?: StatusGap;
  /** A real read's start (Date.now()), and its estimate; left out for a sample's read. */
  countdown?: { startedAt: number; estimateMs: number };
}) {
  const at = Math.min(step, STEPS.length - 1);
  const words = STEPS[at];
  const loader = (
    <div className="flex flex-col items-center">
      <span className="sr-only">{`Step ${at + 1} of ${STEPS.length}.`}</span>
      <Loader words={statusType === "note" ? "note" : "ui"}>{words}</Loader>
      {countdown ? <Countdown {...countdown} className={`${STATUS_GAP[statusGap]} ${COUNTDOWN_TYPE[statusType]}`} /> : null}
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
        <p data-read-note className="w-full text-center text-note text-pretty text-ink-muted sm:max-w-failure">
          {READ_NOTE}
        </p>
      </div>
    </div>
  );
}

function Countdown({ startedAt, estimateMs, className }: { startedAt: number; estimateMs: number; className: string }) {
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
    <p aria-hidden="true" className={`${className} text-center text-ink-muted nums-tabular animate-fade-in motion-reduce:animate-none`}>
      {countdownWords(now - startedAt, estimateMs)}
    </p>
  );
}
