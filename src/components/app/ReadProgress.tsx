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
import { useEffect, useState } from "react";
import { Loader } from "@/components/ui";
import { countdownWords } from "@/lib/paste/countdown";

// What each step says. The read is two calls (structure, then details: readChart.ts), so the
// first step could end when the first call does; the other two are split by time.
export const STEPS = ["Finding the axes", "Reading the values", "Checking for traps"];

export function ReadProgress({
  step,
  countdown,
}: {
  step: number;
  /** A real read's start (Date.now()), and its estimate; left out for a sample's read. */
  countdown?: { startedAt: number; estimateMs: number };
}) {
  const at = Math.min(step, STEPS.length - 1);
  const words = STEPS[at];
  return (
    <div className="flex flex-col items-center">
      <span className="sr-only">{`Step ${at + 1} of ${STEPS.length}.`}</span>
      <Loader>{words}</Loader>
      {countdown ? <Countdown {...countdown} /> : null}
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
