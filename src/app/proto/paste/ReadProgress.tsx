"use client";
// PROTOTYPE (2026-11-23): the read's progress, alone in the middle of the screen while the chart
// is read: the Loader (Loading Segments) with the step's words as its line. Adi's pick
// (2026-11-26, docs/decisions/reading.md, "The read's progress"): the Loader, with the
// progress line's text animation, so each step's words fade in as it starts (the Loader does
// that for any words that change). The line, three segments filling under the image, is gone.
// Reduced motion: the bars hold still and the words appear without the fade (Loader's own rules).
// The words have no trailing ellipsis (Adi, 2026-11-26): the bars already say it's working.
//
// The words sit in the Loader's role="status", so a screen reader hears each step as it starts;
// "Step N of 3" is there for a screen reader that reads the page, outside the live region, as
// before. Delete src/app/proto with the prototype.
import { Loader } from "@/components/ui";

// What each step says. The read is two calls (structure, then details: readChart.ts), so the
// first step could end when the first call does; the other two are split by time.
export const STEPS = ["Finding the axes", "Reading the values", "Checking for traps"];

export function ReadProgress({ step }: { step: number }) {
  const at = Math.min(step, STEPS.length - 1);
  const words = STEPS[at];
  return (
    <div className="flex flex-col items-center">
      <span className="sr-only">{`Step ${at + 1} of ${STEPS.length}.`}</span>
      <Loader>{words}</Loader>
    </div>
  );
}
