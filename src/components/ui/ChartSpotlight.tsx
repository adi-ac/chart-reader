"use client";
// ChartSpotlight: the spotlight question's mark on the chart (2026-11-22, /proto/spotlight's
// Stage direction, then /proto/questions; docs/decisions/reading.md). Inside a ChartFigure.
//
//   <ChartFigure image={chart} alt="…">
//     <ChartSpotlight region={question.spotlight} />
//   </ChartFigure>
//
// - The wash: the rest of the chart under spotlight-wash (white at 60%), so the region is the
//   one clear spot. Clipped to the chart's 8px corners.
// - The ring: a spotlight sky line, 2px, 6px outside the region with 8px corners, with a white
//   line either side (mark, 6px under it) so it reads over blue bars and white alike, as a
//   chart mark's focus ring does. spotlight is the same in both modes: it's on the chart.
// - The edge: while a spotlight is up, the chart's edge is drawn over the wash, in
//   chart-edge-washed (#181818 at 10%), and the image's own 12% edge (chart-edge) is off
//   (globals.css), so the two don't stack.
// - The glide: a new region glides from the old one over 320ms, ease-in-out (something already
//   on screen moving). Under reduced motion it moves at once. region={null} takes it all away.
//
// Decorative (aria-hidden): the question's words say what it's about.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInChartFigure } from "./ChartFigure";

// A box on the image, as fractions of its width and height, like the reading contract's Region.
export type SpotlightRegion = { x: number; y: number; width: number; height: number };

export type ChartSpotlightProps = {
  region: SpotlightRegion | null;
};

const GLIDE_MS = 320;
const RING_OUT = 6;
const RING_RADIUS = 8;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduced, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);

type Rect = { x: number; y: number; w: number; h: number };

function roundedRect({ x, y, w, h }: Rect, radius: number) {
  const r = Math.min(radius, w / 2, h / 2);
  return `M${x + r},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x + r} A${r},${r} 0 0 1 ${x},${y + h - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
}

// Drawn once, in the figure's "marks" layer (ChartFigure draws its children once per layer).
export function ChartSpotlight(props: ChartSpotlightProps) {
  return useInChartFigure("ChartSpotlight") === "marks" ? <Spotlight {...props} /> : null;
}

function Spotlight({ region: target }: ChartSpotlightProps) {
  const reduced = useReducedMotion();

  // The chart's drawn size, so the ring's width and corners are true pixels at any width.
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const measure = useCallback((el: SVGSVGElement | null) => {
    observer.current?.disconnect();
    if (!el) return;
    observer.current = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.current.observe(el);
  }, []);

  // The region on screen: gliding toward the target, or at it.
  const [region, setRegion] = useState<SpotlightRegion | null>(target);
  const shown = useRef<SpotlightRegion | null>(target);
  const key = target ? `${target.x},${target.y},${target.width},${target.height}` : "none";
  useEffect(() => {
    const from = shown.current;
    if (!target || !from || reduced) {
      shown.current = target;
      setRegion(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / GLIDE_MS);
      const e = easeInOutCubic(t);
      const r = {
        x: from.x + (target.x - from.x) * e,
        y: from.y + (target.y - from.y) * e,
        width: from.width + (target.width - from.width) * e,
        height: from.height + (target.height - from.height) * e,
      };
      shown.current = r;
      setRegion(r);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // Interrupted by a quick second answer: the next glide starts from where this one got to.
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduced]);

  const ring =
    size && region
      ? roundedRect(
          {
            x: region.x * size.w - RING_OUT,
            y: region.y * size.h - RING_OUT,
            w: region.width * size.w + 2 * RING_OUT,
            h: region.height * size.h + 2 * RING_OUT,
          },
          RING_RADIUS,
        )
      : null;

  return (
    <>
      <svg
        ref={measure}
        aria-hidden="true"
        data-chart-spotlight={ring ? "" : undefined}
        className="clip-chart pointer-events-none absolute inset-0 size-full"
        viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}
      >
        {ring && size ? (
          <>
            <path d={`M0,0 H${size.w} V${size.h} H0 Z ${ring}`} fillRule="evenodd" className="fill-spotlight-wash" />
            <path d={ring} className="fill-none stroke-mark stroke-6" />
            <path d={ring} className="fill-none stroke-spotlight stroke-2" />
          </>
        ) : null}
      </svg>
      {ring ? <span aria-hidden="true" className="chart-edge-washed pointer-events-none absolute inset-0 rounded-chart" /> : null}
    </>
  );
}
