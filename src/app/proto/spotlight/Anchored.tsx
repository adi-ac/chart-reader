"use client";
// PROTOTYPE (2026-11-22): variant 1, Anchored. The question travels with the spot.
// - Spotlight: a tight sky ring around the region, 4px out. Nothing else on the chart changes.
// - Popover: floats under the ring, centered on it and kept inside the chart's width. It
//   flips above only when ring and popover can't fit in the window together with it below,
//   decided as each question opens; then the page scrolls to show both. It glides with the
//   ring.
// - After an answer: the headline fades in on the first one; the chips on the changed notes
//   swap in place (a 200ms fade). The marks and notes are there from the start.
// Delete src/app/proto with the prototype.
import type { StaticImageData } from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Choices, QuestionLabel, Shell, SpotSvg, revealBand, useFlow, useReducedMotion, useSpot } from "./shared";

const RING_OUT = 4; // the ring's padding round the region
const GAP = 8; // ring → popover

export function Anchored({ image }: { image: StaticImageData }) {
  const flow = useFlow(image);
  const spot = useSpot(flow.question?.spotlight ?? null);
  const svg = useRef<SVGSVGElement | null>(null);
  const pop = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [side, setSide] = useState<"below" | "above">("below");
  const [popSize, setPopSize] = useState({ w: 0, h: 0 });

  const measure = useCallback(
    (el: SVGSVGElement | null) => {
      svg.current = el;
      spot.measure(el);
    },
    [spot.measure], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Placed once per question, as it opens, from the popover's measured height: below the
  // ring if ring and popover fit in the window together, else above if that fits, else
  // below. Then the page scrolls the least it can to show them (the headline may just have
  // pushed the chart down). Scrolling never re-flips it: it rides with the chart, so it
  // can't jump sides under a thumb. A resize places it again.
  const target = flow.question && spot.size ? flow.question.spotlight : null;
  const place = useCallback(
    (reveal: boolean) => {
      const el = pop.current;
      if (!target || !spot.size || !svg.current || !el) return;
      const h = el.offsetHeight;
      setPopSize({ w: el.offsetWidth, h });
      const top = svg.current.getBoundingClientRect().top;
      const ringTop = top + target.y * spot.size.h - RING_OUT;
      const ringBottom = top + (target.y + target.height) * spot.size.h + RING_OUT;
      const room = window.innerHeight - 2 * 16;
      const fitsBelow = ringBottom - ringTop + GAP + h <= room;
      const fitsAbove = ringTop + window.scrollY - GAP - h >= 0;
      const chosen = fitsBelow || !fitsAbove ? "below" : "above";
      setSide(chosen);
      if (reveal) {
        if (chosen === "below") revealBand(ringTop, ringBottom + GAP + h, reduced);
        else revealBand(ringTop - GAP - h, ringBottom, reduced);
      }
    },
    [target, spot.size, reduced],
  );

  useLayoutEffect(() => {
    place(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow.question?.id, spot.size !== null]);

  useEffect(() => {
    const el = pop.current;
    if (!el) return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(el);
    return () => ro.disconnect();
  }, [place, flow.question?.id]);

  let pos: { x: number; y: number } | null = null;
  if (spot.rect && spot.size) {
    const r = spot.rect;
    const x = Math.min(Math.max(r.x + r.w / 2 - popSize.w / 2, 0), Math.max(spot.size.w - popSize.w, 0));
    const y = side === "below" ? r.y + r.h + RING_OUT + GAP : r.y - RING_OUT - GAP - popSize.h;
    pos = { x, y };
  }

  const q = flow.question;
  return (
    <Shell
      flow={flow}
      headlineEntrance="fade"
      reading="always"
      underMarks={<SpotSvg shape="ring" rect={spot.rect} size={spot.size} measure={measure} />}
      overMarks={
        q ? (
          <div
            ref={pop}
            role="dialog"
            aria-labelledby={`prompt-${q.id}`}
            className="absolute top-0 left-0 z-10 flex w-(--proto-popover-w) max-w-full flex-col gap-3 rounded-(--proto-popover-radius) bg-surface p-4 ring-1 ring-nav-edge"
            style={{
              transform: pos ? `translate(${pos.x}px, ${pos.y}px)` : undefined,
              // Measured first, then shown; opacity, not visibility, so focus can land in it at once.
              opacity: pos && popSize.h ? undefined : 0,
            }}
          >
            <div className="flex flex-col gap-1">
              <QuestionLabel flow={flow} />
              <p id={`prompt-${q.id}`} className="text-body text-ink">
                {q.prompt}
              </p>
            </div>
            <Choices question={q} onPick={flow.pick} onSkip={flow.skip} layout="stack" markBestGuess="label" />
          </div>
        ) : null
      }
    />
  );
}
