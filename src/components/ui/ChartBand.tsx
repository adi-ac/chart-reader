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
// - Each area is padded 4px, and a point is drawn at least 20px across, so it can be seen. Its
//   corners are 4px (radius-link) and a 1.33px line in its own hue runs round it (Adi, 2026-12-02).
// - The glide: from one mark to the next, each band moves from where the last one was over 320ms,
//   ease-in-out, as the spotlight does (something on screen moving); a claim's hue and a limit's
//   lines cross-fade over 150ms. Under reduced motion it moves at once.
//
// Decorative (aria-hidden): the mark's words below the chart say what it's about.
import { type CSSProperties, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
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
  // How the band goes from one mark to the next (a workbench option, 2026-12-02): "glide" (today's),
  // or one of the crossfade family (below). Entering, the band is always just there.
  transition?: BandTransition;
  // The step's direction, for "drift": 1 forward (it settles from the left), -1 back.
  direction?: 1 | -1;
};

export type BandTransition = "glide" | "crossfade" | "crossfade-clean" | "soft-scale" | "drift" | "blur" | "slow-crossfade";

// The band's corners and edge (Adi, 2026-12-02, picked on the workbench): a link focus ring's 4px
// radius (radius-link), and a 1.33px line round it in its own hue, an active mark's edge
// (mark-edge-active), so a band on a bar or a thin line can be seen.
const CORNERS = "var(--radius-link)";
const EDGE = "var(--mark-edge-active)";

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
  if (useInChartFigure("ChartBand") !== "under") return null;
  return (props.transition ?? "glide") === "glide" ? <SlotBand {...props} /> : <LayerBand {...props} />;
}

// The chart's drawn size, so padding and corners are true pixels at any width. Measured before the
// first paint (a layout effect), not from the ResizeObserver's first report, which comes a frame
// after the chart is on screen: entering the Walkthrough, the band showed two frames late, after
// the chart and its active mark (2026-12-02). The observer then follows resizes.
function useChartSize() {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const set = (w: number, h: number) => setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    const r = el.getBoundingClientRect();
    set(r.width, r.height);
    const observer = new ResizeObserver(([entry]) => set(entry.contentRect.width, entry.contentRect.height));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { size, svgRef };
}

const hueVars = (id: string | null) => {
  const pastel = id ? pastelFor(id) : 1;
  // The pair's hues, for the chart-band-hues rules in globals.css.
  return { "--band": `var(--color-mark-pair-${pastel})`, "--band-edge": `var(--color-mark-pair-${pastel}-edge)` } as CSSProperties;
};

// The 45° lines of a limit's band.
function Hatch({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} patternUnits="userSpaceOnUse" width={PERIOD} height={PERIOD} patternTransform="rotate(45)">
        <rect width={STRIPE} height={PERIOD} className="chart-band-hatch" />
      </pattern>
    </defs>
  );
}

const fade = "transition-opacity duration-150 ease-out motion-reduce:transition-none";
// A claim's hue fades from the last pair's as the band glides.
// design-lint-allow: a list of properties to transition, not a design value
const fadeFill = "transition-[opacity,fill] duration-150 ease-out motion-reduce:transition-none";

// One area's band: its fill in the pair's hue, a limit's lines over it, and its 1.33px edge.
function Shapes({ r, kind, whole, hatchId, glide }: { r: Rect; kind: MarkKind; whole: boolean; hatchId: string; glide: boolean }) {
  const rx = { rx: whole ? "0" : CORNERS } as CSSProperties;
  return (
    <>
      <rect x={r.x} y={r.y} width={r.w} height={r.h} style={rx} className={cx("chart-band-fill", glide && fadeFill, kind === "claim" || !whole ? "opacity-100" : "opacity-0")} />
      <rect x={r.x} y={r.y} width={r.w} height={r.h} style={rx} fill={`url(#${CSS.escape(hatchId)})`} className={cx(glide && fade, kind === "limit" ? "opacity-100" : "opacity-0")} />
      {!whole ? <rect x={r.x} y={r.y} width={r.w} height={r.h} style={{ ...rx, strokeWidth: EDGE } as CSSProperties} className={cx("chart-band-edge", glide && fadeFill)} /> : null}
    </>
  );
}

// Glide (today's): one band whose slots move from one claim's areas to the next.
function SlotBand({ id, kind, areas, slots }: ChartBandProps) {
  const reduced = useReducedMotion();
  const hatchId = useId();
  const { size, svgRef } = useChartSize();

  // The slots on screen: gliding toward the targets, or at them.
  const [drawn, setDrawn] = useState<Slot[] | null>(null);
  const shown = useRef<Slot[] | null>(null);
  const sizeWas = useRef("");
  const key = `${id}|${JSON.stringify(areas)}|${slots}|${size?.w}x${size?.h}`;
  useLayoutEffect(() => {
    // Placing the band, with no glide (the first band, a resize, reduced motion), happens
    // before the paint, so it's never a frame behind the chart; only the glide runs on frames.
    let raf = 0;
    const at = (slots: Slot[] | null) => {
      shown.current = slots;
      setDrawn(slots);
    };
    if (!size || !id) return at(null);
    const to = targets(areas, slots, size.w, size.h);
    const from = shown.current;
    const resized = sizeWas.current !== `${size.w}x${size.h}`;
    sizeWas.current = `${size.w}x${size.h}`;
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

  const whole = areas.length === 0;
  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      data-chart-band={drawn ? "" : undefined}
      className="chart-band chart-band-hues clip-chart pointer-events-none absolute inset-0 size-full"
      style={hueVars(id)}
      viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}
    >
      <Hatch id={hatchId} />
      {drawn?.map((r, i) => (
        <g key={i} className={cx(fade, !r.shown && "opacity-0")}>
          <Shapes r={r} kind={kind} whole={whole} hatchId={hatchId} glide />
        </g>
      ))}
    </svg>
  );
}

// The crossfade family: each claim's band is its own layer, drawn where it belongs in its own hue;
// stepping, the old layer fades out where it is and the new one fades in where it belongs, with no
// travel across the chart. Each layer has two groups: the outer one fades it out when it leaves; the
// inner one plays its entrance (a fade, and for some options a small scale, drift or blur). They're
// Web Animations, so a fast second step starts each from where it is, not from the beginning.
// On a step, the most visible band before it fades out as usual; the next most visible fades fast
// (60ms), and the new band waits those 60ms before it fades in, so at most two bands show at once and
// nothing showing vanishes in a frame; any fainter band is dropped.
const EASE_OUT = "cubic-bezier(0.32, 0.72, 0, 1)";
const EASE_IN = "cubic-bezier(0.4, 0, 1, 1)";
const EASE = "cubic-bezier(0.25, 0.1, 0.25, 1)";
type Entrance = { opacity: true; scale?: number; drift?: number; blur?: number };
export const BAND_TIMING: Record<Exclude<BandTransition, "glide"> | "reduced", { out: number; outEase: string; in: number; inEase: string; enter: Entrance }> = {
  crossfade: { out: 140, outEase: EASE_IN, in: 200, inEase: EASE_OUT, enter: { opacity: true } },
  // The same timing; where the old and new bands overlap, the new one shows there at once (below).
  "crossfade-clean": { out: 140, outEase: EASE_IN, in: 200, inEase: EASE_OUT, enter: { opacity: true } },
  "soft-scale": { out: 140, outEase: EASE_IN, in: 220, inEase: EASE_OUT, enter: { opacity: true, scale: 0.97 } },
  drift: { out: 140, outEase: EASE_IN, in: 220, inEase: EASE_OUT, enter: { opacity: true, drift: 5 } },
  blur: { out: 140, outEase: EASE_IN, in: 220, inEase: EASE_OUT, enter: { opacity: true, blur: 3 } },
  "slow-crossfade": { out: 240, outEase: EASE, in: 300, inEase: EASE, enter: { opacity: true } },
  // Reduced motion: every option is a plain short crossfade.
  reduced: { out: 120, outEase: EASE_IN, in: 120, inEase: EASE_OUT, enter: { opacity: true } },
};

type Layer = {
  key: number;
  claim: string;
  id: string;
  kind: MarkKind;
  areas: BandArea[];
  direction: 1 | -1;
  first: boolean;
  // A band that's leaving, but not the most visible of those before the new one: it fades fast.
  quick?: boolean;
  // Clean overlap: the areas of the band it replaced, where it shows at full strength at once.
  hold?: BandArea[];
};
const QUICK_OUT = 60;

// How much of a layer shows: its own opacity times its entrance's.
function visibility(g: SVGGElement) {
  const inner = g.firstElementChild as SVGGElement | null;
  return (parseFloat(getComputedStyle(g).opacity) || 0) * (inner ? parseFloat(getComputedStyle(inner).opacity) || 0 : 1);
}

function LayerBand({ id, kind, areas, transition = "crossfade", direction = 1 }: ChartBandProps) {
  const reduced = useReducedMotion();
  const hatchId = useId();
  const maskId = useId();
  const { size, svgRef } = useChartSize();
  const [layers, setLayers] = useState<Layer[]>([]);
  const next = useRef(0);
  const groups = useRef(new Map<number, SVGGElement>());
  const started = useRef(new Set<string>());
  const clean = transition === "crossfade-clean" && !reduced;

  // A new claim: a new layer. The first one (entering the Walkthrough) is simply there.
  const claimKey = `${id}|${JSON.stringify(areas)}`;
  useLayoutEffect(() => {
    if (!id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- before the paint, so a band is never a frame late
      setLayers([]);
      return;
    }
    const key = ++next.current;
    const seen = new Map([...groups.current].map(([k, g]) => [k, visibility(g)]));
    setLayers((prev) => {
      // Already the newest (an effect run twice, as React's development mode does on mount).
      if (prev[prev.length - 1]?.claim === claimKey) return prev;
      // The most visible band before the new one fades out as usual; the next most visible fades
      // fast from where it is, so nothing still showing vanishes in a frame; any fainter one is
      // dropped.
      const old = [...prev].sort((a, b) => (seen.get(b.key) ?? 0) - (seen.get(a.key) ?? 0)).slice(0, 2);
      const kept = prev.filter((l) => old.includes(l)).map((l) => (l === old[1] ? { ...l, quick: true } : l));
      return [...kept, { key, claim: claimKey, id, kind, areas, direction, first: prev.length === 0, hold: old[0]?.areas }];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claimKey]);

  // Start each layer's animation once: the current one in, the ones before it out.
  useLayoutEffect(() => {
    const timing = reduced ? BAND_TIMING.reduced : BAND_TIMING[transition as Exclude<BandTransition, "glide">];
    const current = layers[layers.length - 1];
    let quickMs = 0;
    for (const layer of layers) {
      const g = groups.current.get(layer.key);
      if (!g) continue;
      const exit = `${layer.quick ? "quick" : "out"}${layer.key}`;
      if (layer !== current && !started.current.has(exit)) {
        started.current.add(exit);
        // From where it is: keep its entrance as it is now (opacity, scale, drift, blur), then fade
        // out, in the share of the fade it has left.
        const from = visibility(g);
        g.getAnimations({ subtree: true }).forEach((a) => {
          a.commitStyles();
          a.cancel();
        });
        const outer = parseFloat(getComputedStyle(g).opacity) || 0;
        const ms = (layer.quick ? Math.min(QUICK_OUT, timing.out) : timing.out) * from;
        if (layer.quick) quickMs = Math.max(quickMs, ms);
        const out = g.animate([{ opacity: outer }, { opacity: 0 }], { duration: ms, easing: timing.outEase, fill: "forwards" });
        out.onfinish = () => setLayers((ls) => ls.filter((l) => l.key !== layer.key));
      }
    }
    if (current && !started.current.has(`in${current.key}`)) {
      started.current.add(`in${current.key}`);
      const inner = groups.current.get(current.key)?.firstElementChild as SVGGElement | null;
      if (inner && !current.first) {
        const e = timing.enter;
        const from: Keyframe = { opacity: 0 };
        const to: Keyframe = { opacity: 1 };
        // design-lint-allow: a Web Animation's keyframes (a light blur), not a design value
        if (e.blur) [from.filter, to.filter] = [`blur(${e.blur}px)`, "blur(0px)"];
        // When a second old band is fading fast, the new one waits for it: never three showing.
        const options = { duration: timing.in, delay: quickMs, easing: timing.inEase, fill: "backwards" } as const;
        inner.animate([from, to], options);
        // Scale and drift move each area about its own box, so a claim's far-apart areas don't
        // travel toward each other.
        const move: [string, string] | null = e.scale
          ? [`scale(${e.scale})`, "scale(1)"]
          : e.drift
            ? // design-lint-allow: a Web Animation's keyframes (a few pixels of motion), not a design value
              [`translateX(${-e.drift * current.direction}px)`, "translateX(0px)"]
            : null;
        if (move) inner.querySelectorAll<SVGGElement>("[data-band-area]").forEach((a) => a.animate([{ transform: move[0] }, { transform: move[1] }], options));
      }
    }
  }, [layers, reduced, transition]);

  const current = layers[layers.length - 1];
  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      data-chart-band={layers.length ? "" : undefined}
      className="chart-band clip-chart pointer-events-none absolute inset-0 size-full"
      viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}
    >
      <Hatch id={hatchId} />
      {size ? (
        <>
          {clean && current ? (
            <defs>
              {/* Clean overlap: the old bands are masked out where the new one is, and the new one
                  shows at full strength where the band it replaced was. */}
              <mask id={`${maskId}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={size.w} height={size.h}>
                <rect width={size.w} height={size.h} fill="white" />
                {targets(current.areas, current.areas.length, size.w, size.h).map((r, i) => (
                  <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} style={{ rx: CORNERS } as CSSProperties} fill="black" />
                ))}
              </mask>
              <clipPath id={`${maskId}c`}>
                {targets(current.hold ?? [], (current.hold ?? []).length, size.w, size.h).map((r, i) => (
                  <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} />
                ))}
              </clipPath>
            </defs>
          ) : null}
          {layers.map((layer) => {
            const whole = layer.areas.length === 0;
            const shapes = targets(layer.areas, layer.areas.length, size.w, size.h).map((r, i) => (
              <g key={i} data-band-area="" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
                <Shapes r={r} kind={layer.kind} whole={whole} hatchId={hatchId} glide={false} />
              </g>
            ));
            return (
              <g
                key={layer.key}
                data-band-layer={layer.id}
                ref={(el) => {
                  if (el) groups.current.set(layer.key, el);
                  else groups.current.delete(layer.key);
                }}
                className="chart-band-hues"
                style={hueVars(layer.id)}
                mask={clean && layer !== current ? `url(#${CSS.escape(`${maskId}m`)})` : undefined}
              >
                {/* The entrance: its fade and blur here, its scale or drift on each area. */}
                <g>{shapes}</g>
                {clean && layer === current && !layer.first && layer.hold?.length ? (
                  <g clipPath={`url(#${CSS.escape(`${maskId}c`)})`}>{shapes}</g>
                ) : null}
              </g>
            );
          })}
        </>
      ) : null}
    </svg>
  );
}
