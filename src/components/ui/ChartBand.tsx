"use client";
// ChartBand: what the current mark is about, on the chart (2026-12-02, the Walkthrough prototype).
// Inside a ChartFigure, in its "under" layer, so every outline and mark draws over it.
//
//   <ChartFigure image={chart} alt="…">
//     <ChartBand id="2" areas={claim.areas} slots={3} />
//     …ChartMarks…
//   </ChartFigure>
//
// - A claim: a soft band over each of its areas, in its pair's own hue (mark-pair-N, the active
//   mark's pastel), blended into the chart rather than laid on it, so the bars and lines under it
//   stay as they are: multiplied on a light chart (on the chart's white it is exactly the pastel),
//   screened on a dark one. In dark mode on a light chart (a real read has no dark version) the dark
//   pastel would darken it, so it takes the pair's edge hue (mark-pair-N-edge, L 0.82) instead.
//   No band has its own token yet: globals.css, "chart-band", and docs/decisions/reading.md.
// - A limit: the same band in its pair's hue, under the limit's treatment, the 45° lines of a
//   whole-chart limit's marker (1px every 4px), in chart-edge (the chart's own faint edge: #181818
//   at 12% on a light chart, the hairline gray on a dark one). A limit with no area covers the
//   whole chart: only its lines do, since a hue over the whole chart would recolor every series.
// - Each area is padded 4px, and a point is drawn at least 20px across, so it can be seen.
// - The glide: from one mark to the next, each band moves from where the last one was over 320ms,
//   ease-in-out, as the spotlight does (something on screen moving); a claim's hue and a limit's
//   lines cross-fade over 150ms. Under reduced motion it moves at once.
//
// Decorative (aria-hidden): the mark's words below the chart say what it's about.
import { type CSSProperties, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useInChartFigure } from "./ChartFigure";
import { cx } from "./cx";
import type { MarkKind } from "./Mark";
import { pastelFor } from "./pastel";

// A box on the image, as fractions of its width and height, like the reading contract's Region.
export type BandArea = { x: number; y: number; width: number; height: number };

export type ChartBandProps = {
  // The current mark's id ("1", "A"): the pair whose hue the band takes. Null: no band.
  id: string | null;
  kind: MarkKind;
  // What it's about on the chart. Empty: the whole chart (a limit with no chart mark).
  areas: BandArea[];
  // The most areas any mark on this chart has, so a band always has one to glide from.
  slots: number;
  // The workbench's options (2026-12-02, /proto/paste), to compare; the defaults are the design.
  corners?: BandCorners;
  edge?: BandEdge;
};

// The band's corners, from the radius tokens: "limit" (default), a limit mark's 7px; "tag", 6px;
// "link", 4px; "square", none.
export type BandCorners = "limit" | "tag" | "link" | "square";
const cornerRadius: Record<BandCorners, string> = {
  limit: "var(--radius-mark-limit)",
  tag: "var(--radius-tag)",
  link: "var(--radius-link)",
  square: "0",
};

// A faint line round the band, in its own hue, so it's easier to see (chart-band-edge in
// globals.css picks the hue for the chart's tone): "none" (default); "hairline", the hairline's
// width (1px, 0.5px on a 2x screen); "mark", 1.33px, an active mark's edge; "soft", the hairline at
// half strength, which has no token (an opacity on the hue, for the comparison only).
export type BandEdge = "none" | "hairline" | "mark" | "soft";
const edgeWidth: Record<Exclude<BandEdge, "none">, string> = {
  hairline: "var(--line-hairline)",
  mark: "var(--mark-edge-active)",
  soft: "var(--line-hairline)",
};

const GLIDE_MS = 320;
const PAD = 4;
const MIN = 20;
// mark-stripes' lines: 1px every 4px (--mark-stripe-width, --mark-stripe-period).
const STRIPE = 1;
const PERIOD = 4;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduced, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);

type Rect = { x: number; y: number; w: number; h: number };
type Slot = Rect & { shown: boolean };

// An area in pixels: padded, at least MIN across, and kept on the chart.
function toRect(a: BandArea, w: number, h: number): Rect {
  const cx = (a.x + a.width / 2) * w;
  const cy = (a.y + a.height / 2) * h;
  const hw = Math.max((a.width * w) / 2, MIN / 2) + PAD;
  const hh = Math.max((a.height * h) / 2, MIN / 2) + PAD;
  const x0 = Math.max(0, cx - hw);
  const y0 = Math.max(0, cy - hh);
  return { x: x0, y: y0, w: Math.min(w, cx + hw) - x0, h: Math.min(h, cy + hh) - y0 };
}

// Every slot's target: one per area; a slot with no area of its own sits on the last one, hidden,
// so it fades where it is and the next mark's band can grow from there.
function targets(areas: BandArea[], slots: number, w: number, h: number): Slot[] {
  const rects = areas.length > 0 ? areas.map((a) => toRect(a, w, h)) : [{ x: 0, y: 0, w, h }];
  return Array.from({ length: Math.max(slots, rects.length, 1) }, (_, i) => ({
    ...rects[Math.min(i, rects.length - 1)],
    shown: i < rects.length,
  }));
}

const mix = (a: number, b: number, e: number) => a + (b - a) * e;

// Drawn once, in the figure's "under" layer (ChartFigure draws its children once per layer).
export function ChartBand(props: ChartBandProps) {
  return useInChartFigure("ChartBand") === "under" ? <Band {...props} /> : null;
}

function Band({ id, kind, areas, slots, corners = "limit", edge = "none" }: ChartBandProps) {
  const reduced = useReducedMotion();
  const hatchId = useId();

  // The chart's drawn size, so padding and corners are true pixels at any width.
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const measure = useCallback((el: SVGSVGElement | null) => {
    observer.current?.disconnect();
    if (!el) return;
    observer.current = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.current.observe(el);
  }, []);

  // The slots on screen: gliding toward the targets, or at them.
  const [drawn, setDrawn] = useState<Slot[] | null>(null);
  const shown = useRef<Slot[] | null>(null);
  const sizeWas = useRef("");
  const key = `${id}|${JSON.stringify(areas)}|${slots}|${size?.w}x${size?.h}`;
  useEffect(() => {
    // Every change lands on the next frame, so nothing is set while the effect runs.
    let raf = 0;
    const at = (slots: Slot[] | null) => {
      raf = requestAnimationFrame(() => {
        shown.current = slots;
        setDrawn(slots);
      });
      return () => cancelAnimationFrame(raf);
    };
    if (!size || !id) return at(null);
    const to = targets(areas, slots, size.w, size.h);
    const from = shown.current;
    const resized = sizeWas.current !== `${size.w}x${size.h}`;
    sizeWas.current = `${size.w}x${size.h}`;
    // The first band, a resize (or the chart coming back into view) or reduced motion: straight
    // to the target.
    if (!from || from.length !== to.length || resized || reduced) return at(to);
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / GLIDE_MS);
      const e = easeInOutCubic(t);
      const next = to.map((r, i) => ({
        x: mix(from[i].x, r.x, e),
        y: mix(from[i].y, r.y, e),
        w: mix(from[i].w, r.w, e),
        h: mix(from[i].h, r.h, e),
        shown: r.shown,
      }));
      shown.current = next;
      setDrawn(next);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // Interrupted by the next mark: the next glide starts from where this one got to.
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduced]);

  const pastel = id ? pastelFor(id) : 1;
  // The pair's hues, for the chart-band rules in globals.css.
  const hues = { "--band": `var(--color-mark-pair-${pastel})`, "--band-edge": `var(--color-mark-pair-${pastel}-edge)` } as CSSProperties;
  const fade = "transition-opacity duration-150 ease-out motion-reduce:transition-none";
  // A claim's hue fades from the last pair's as the band glides.
  // design-lint-allow: a list of properties to transition, not a design value
  const fadeFill = "transition-[opacity,fill] duration-150 ease-out motion-reduce:transition-none";
  const whole = areas.length === 0;
  const rx = { rx: whole ? "0" : cornerRadius[corners] } as CSSProperties;

  return (
    <svg
      ref={measure}
      aria-hidden="true"
      data-chart-band={drawn ? "" : undefined}
      className="chart-band clip-chart pointer-events-none absolute inset-0 size-full"
      style={hues}
      viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}
    >
      <defs>
        <pattern id={hatchId} patternUnits="userSpaceOnUse" width={PERIOD} height={PERIOD} patternTransform="rotate(45)">
          <rect width={STRIPE} height={PERIOD} className="chart-band-hatch" />
        </pattern>
      </defs>
      {drawn?.map((r, i) => (
        <g key={i} className={cx(fade, !r.shown && "opacity-0")}>
          <rect
            x={r.x}
            y={r.y}
            width={r.w}
            height={r.h}
            style={rx}
            className={cx("chart-band-fill", fadeFill, kind === "claim" || !whole ? "opacity-100" : "opacity-0")}
          />
          <rect
            x={r.x}
            y={r.y}
            width={r.w}
            height={r.h}
            style={rx}
            fill={`url(#${CSS.escape(hatchId)})`}
            className={cx(fade, kind === "limit" ? "opacity-100" : "opacity-0")}
          />
          {edge !== "none" && !whole ? (
            <rect
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              style={{ ...rx, strokeWidth: edgeWidth[edge] } as CSSProperties}
              strokeOpacity={edge === "soft" ? 0.5 : undefined}
              className={cx("chart-band-edge", fadeFill)}
            />
          ) : null}
        </g>
      ))}
    </svg>
  );
}
