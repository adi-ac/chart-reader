"use client";
// PROTOTYPE (2026-11-22): variant 3, Margin. The question keeps one seat; only the spotlight
// moves.
// - Spotlight: four sky corner brackets round the region, 6px out, like a viewfinder. The
//   region's own lines stay clear of any stroke.
// - The question: from 1024px, in the header's column beside the chart, under the overline
//   (and under the headline once it's in). Under 1024px, a bar fixed to the bottom of the
//   window, a hairline on top, in the thumb's reach; the page scrolls the region into view
//   above it. It never glides; only its words change.
// - After an answer: the headline fades in on the first one, the chips swap, and the first
//   changed note's mark pair is pinned (its pastel on the chart and in the list), so you see
//   what the answer touched while the next question opens. It stays until the next answer,
//   or until you pin something else.
// Delete src/app/proto with the prototype.
import type { StaticImageData } from "next/image";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Choices, PinPair, QuestionLabel, Shell, SpotSvg, changedNoteIds, revealBand, useFlow, useReducedMotion, useSpot } from "./shared";

export function Margin({ image }: { image: StaticImageData }) {
  const flow = useFlow(image);
  const spot = useSpot(flow.question?.spotlight ?? null);
  const svg = useRef<SVGSVGElement | null>(null);
  const seat = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [barHeight, setBarHeight] = useState(0);

  const measure = useCallback(
    (el: SVGSVGElement | null) => {
      svg.current = el;
      spot.measure(el);
    },
    [spot.measure], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Under 1024px the seat is a fixed bar; the page gets that much room at its foot.
  useLayoutEffect(() => {
    const el = seat.current;
    if (!el) {
      setBarHeight(0);
      return;
    }
    const ro = new ResizeObserver(() => setBarHeight(getComputedStyle(el).position === "fixed" ? el.offsetHeight : 0));
    ro.observe(el);
    const onResize = () => setBarHeight(getComputedStyle(el).position === "fixed" ? el.offsetHeight : 0);
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [flow.done]);

  // When a question opens, bring the region into view, above the bar when there is one.
  const q = flow.question;
  useLayoutEffect(() => {
    if (!q || !spot.size || !svg.current) return;
    const top = svg.current.getBoundingClientRect().top;
    const bottomLimit = seat.current && getComputedStyle(seat.current).position === "fixed" ? seat.current.getBoundingClientRect().top : window.innerHeight;
    revealBand(top + q.spotlight.y * spot.size.h - 12, top + (q.spotlight.y + q.spotlight.height) * spot.size.h + 12, reduced, bottomLimit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q?.id, spot.size !== null, barHeight > 0]);

  // The first note the last answer changed that has a mark on the chart.
  const last = flow.last;
  const pinned = last
    ? changedNoteIds(flow.screen, last.questionId).find((id) =>
        [...flow.screen.claims, ...flow.screen.limits].some((n) => n.id === id && n.mark),
      )
    : undefined;

  return (
    <Shell
      flow={flow}
      headlineEntrance="fade"
      reading="always"
      bottomSpace={barHeight}
      pairs={pinned ? <PinPair key={`${last!.questionId}-${pinned}`} id={pinned} /> : null}
      underMarks={<SpotSvg shape="brackets" rect={spot.rect} size={spot.size} measure={measure} />}
      besideChart={
        q ? (
          <div
            ref={seat}
            role="group"
            aria-labelledby={`prompt-${q.id}`}
            className="max-side:fixed max-side:inset-x-0 max-side:bottom-0 max-side:z-10 max-side:bg-page max-side:hairline-above side:mt-block"
          >
            <div className="flex flex-col gap-4 max-side:mx-auto max-side:max-w-page max-side:px-gutter max-side:pt-bar max-side:pb-bar-end">
              <div className="flex flex-col gap-1">
                <QuestionLabel flow={flow} />
                <p id={`prompt-${q.id}`} className="text-heading text-ink">
                  {q.prompt}
                </p>
              </div>
              <Choices question={q} onPick={flow.pick} onSkip={flow.skip} layout="row" markBestGuess="label" />
            </div>
          </div>
        ) : null
      }
    />
  );
}
