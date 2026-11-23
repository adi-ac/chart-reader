"use client";
// PROTOTYPE (2026-11-23): the read's progress under the pasted image, two ways (the panel's
// "Progress"). Delete src/app/proto with the prototype.
//
// - "line": PRODUCT.md's "one-line stepper under the image". Three 4px segments, 8px apart, the
//   questions Stepper's lines and colors (on-secondary done and current, line to come), so the
//   read's line reads as the same family as the questions' one that follows. The current segment
//   fills left to right over its step, linear (it's showing time passing). Under it, the step's
//   words in text-ui ink-muted, centered. Reduced motion: the current segment shows full at once.
// - "loader": the Loader (Loading Segments) with the step's words as its line. Its bars hold
//   still under reduced motion (Loader's own rule).
//
// Either way the words sit in a role="status", so a screen reader hears each step as it starts,
// with "Step N of 3" ahead of it.
import { useEffect, useRef } from "react";
import { Loader } from "@/components/ui";

export type ProgressStyle = "line" | "loader";

// What each step says. The read is two calls (structure, then details: readChart.ts), so the
// first step could end when the first call does; the other two are split by time.
export const STEPS = ["Finding the axes", "Reading the values", "Checking for traps"];

export function ReadProgress({
  style,
  step,
  stepMs,
  frozen = false,
  reduced,
}: {
  style: ProgressStyle;
  step: number;
  stepMs: number;
  frozen?: boolean;
  reduced: boolean;
}) {
  const at = Math.min(step, STEPS.length - 1);
  const words = STEPS[at];
  const said = `Step ${at + 1} of ${STEPS.length}: ${words}.`;

  if (style === "loader") {
    return (
      <div className="flex flex-col items-center">
        <span className="sr-only">{said}</span>
        <Loader>{`${words}…`}</Loader>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <ol aria-hidden="true" className="grid grid-cols-3 gap-2">
        {STEPS.map((s, i) => (
          <li key={s} className="h-1 overflow-hidden rounded-chip bg-line">
            {i < at ? <span className="block h-full bg-on-secondary" /> : null}
            {i === at ? <Fill key={`${at}-${stepMs}`} ms={stepMs} mode={frozen ? "half" : reduced ? "full" : "animate"} /> : null}
          </li>
        ))}
      </ol>
      <p role="status" className="text-center text-ui text-ink-muted">
        <span className="sr-only">{`Step ${at + 1} of ${STEPS.length}: `}</span>
        <span key={words} className="animate-fade-in motion-reduce:animate-none">
          {words}
        </span>
      </p>
    </div>
  );
}

/** The current segment filling over its step: transform only, linear. */
// "half" is the panel's frozen preview; "full" is reduced motion, where nothing sweeps.
function Fill({ ms, mode }: { ms: number; mode: "animate" | "half" | "full" }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!el.current) return;
    if (mode !== "animate") {
      el.current.style.transform = mode === "half" ? "scaleX(0.5)" : "none";
      return;
    }
    const a = el.current.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: ms,
      easing: "linear",
      fill: "forwards",
    });
    return () => a.cancel();
  }, [ms, mode]);
  return <span ref={el} className="block h-full origin-left bg-on-secondary" />;
}
