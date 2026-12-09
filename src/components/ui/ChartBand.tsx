"use client";
// ChartBand: what the current mark is about, on the chart (2026-12-02, the Walkthrough prototype).
// Inside a ChartFigure, in its "under" layer, so every outline and mark draws over it.
//
//   <ChartFigure image={chart} alt="…">
//     <ChartBand id="2" kind="claim" areas={claim.areas} />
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
//   corners are 4px (radius-link) and a line in its own hue runs round it, an active mark's edge
//   (Adi, 2026-12-02; 1.5px in light mode, 1.33px in dark from 2026-12-09).
// - From one mark to the next, "Clean overlap" (Adi, 2026-12-02): the old band fades out where it
//   is and the new one fades in where it belongs, with no travel. Where they cover the same spot,
//   the new band is there at full strength, starting in the old band's colour and changing to its
//   own over the same time, so the two hues never mix into a muddy patch (LayerBand, below).
// - Entering, the band is simply there, in the first frame (the Walkthrough, where a band is always
//   on). With fade (the reading, 2026-12-03, where a band shows only while a pair is active), it
//   fades in from nothing and back out to nothing, at the same timings as a step.
//
// Decorative (aria-hidden): the mark's words below the chart say what it's about.
import { type CSSProperties, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInChartFigure } from "./ChartFigure";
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
  // Fade in from nothing and out to nothing (the reading, where id goes null whenever no pair is
  // active). Left out, the first band is there at once and null clears it (the Walkthrough).
  fade?: boolean;
};


// The band's corners and edge (Adi, 2026-12-02, picked on the workbench): a link focus ring's 4px
// radius (radius-link), and a line round it in its own hue, an active mark's edge (mark-edge-active:
// 1.5px in light mode, 1.33px in dark, 2026-12-09), so a band on a bar or a thin line can be seen.
const CORNERS = "var(--radius-link)";
const EDGE = "var(--mark-edge-active)";

const PAD = 4;
const MIN = 20;
// mark-stripes' lines: 1px every 4px (--mark-stripe-width, --mark-stripe-period).
const STRIPE = 1;
const PERIOD = 4;

const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduced, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);

type Rect = { x: number; y: number; w: number; h: number };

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

// A band's rects: one per area, or the whole chart for a limit with no area.
function rectsOf(areas: BandArea[], w: number, h: number): Rect[] {
  return areas.length > 0 ? areas.map((a) => toRect(a, w, h)) : [{ x: 0, y: 0, w, h }];
}
// Drawn once, in the figure's "under" layer (ChartFigure draws its children once per layer).
export function ChartBand(props: ChartBandProps) {
  return useInChartFigure("ChartBand") === "under" ? <LayerBand {...props} /> : null;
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

const rx = (whole: boolean) => ({ rx: whole ? "0" : CORNERS }) as CSSProperties;

// A band's fill: each area in the pair's hue, a limit's lines over it.
function Fills({ rects, kind, whole, hatchId }: { rects: Rect[]; kind: MarkKind; whole: boolean; hatchId: string }) {
  return rects.map((r, i) => (
    <g key={i}>
      <rect x={r.x} y={r.y} width={r.w} height={r.h} style={rx(whole)} className={kind === "claim" || !whole ? "chart-band-fill" : "chart-band-fill opacity-0"} />
      {kind === "limit" ? <rect x={r.x} y={r.y} width={r.w} height={r.h} style={rx(whole)} fill={`url(#${CSS.escape(hatchId)})`} /> : null}
    </g>
  ));
}

// A band's edge in its own hue, an active mark's (mark-edge-active).
function Edges({ rects, whole }: { rects: Rect[]; whole: boolean }) {
  if (whole) return null;
  return rects.map((r, i) => (
    <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} style={{ ...rx(whole), strokeWidth: EDGE } as CSSProperties} className="chart-band-edge" />
  ));
}

// Clean overlap (Adi's pick, 2026-12-02): each claim's band is its own layer, drawn where it belongs
// in its own hue. Stepping, the old band fades out where it is and the new one fades in where it
// belongs. Where the two cover the same spot, the old band's fill is masked out and the new band is
// there at full strength, its colour changing from the old band's to its own over the same time as
// the fades, so the shared spot reads as one band changing colour, never two hues mixing into a
// muddy patch; outlines fade like the rest. Every part of a step starts on the same frame and eases
// out (easeOutCubic), so the old band starts leaving at once: with an ease-in it held at full for
// about five frames and then dropped, and a new band entirely inside the old one (Pew watchdog,
// claim 8 → 7) popped in at full: a stutter (2026-12-02).
//
// Quick steps: Web Animations, so each part starts from where it is. On a step the most visible
// band before it fades out as usual; the next most visible fades fast (60ms), and the new band waits
// those 60ms, so at most two bands show at once and nothing showing vanishes in a frame; any fainter
// band is dropped. Reduced motion: the same, at 120ms.
const EASE_OUT = "cubic-bezier(0.33, 1, 0.68, 1)";
export const BAND_TIMING = { out: 180, in: 200, quick: 60, reduced: 120 } as const;

type Layer = {
  key: number;
  claim: string;
  id: string;
  kind: MarkKind;
  areas: BandArea[];
  first: boolean;
  // Fading out with nothing after it (fade, when id goes null).
  leaving?: boolean;
  // A band that's leaving, but not the most visible of those before the new one: it fades fast.
  quick?: boolean;
  // The band it replaced: its areas (where this one shows at full at once) and its key (whose
  // colour that spot starts in).
  hold?: { areas: BandArea[]; from: number };
};

// The band that's showing or coming: the newest, unless it's leaving (fade, nothing active).
const newestOf = (layers: Layer[]) => {
  const last = layers[layers.length - 1];
  return last && !last.leaving ? last : undefined;
};

// How much of a layer shows: its own opacity times its entrance's.
function visibility(g: SVGGElement) {
  const enter = g.querySelector<SVGGElement>("[data-enter]");
  return (parseFloat(getComputedStyle(g).opacity) || 0) * (enter ? parseFloat(getComputedStyle(enter).opacity) || 0 : 1);
}

function LayerBand({ id, kind, areas, fade = false }: ChartBandProps) {
  const reduced = useReducedMotion();
  const hatchId = useId();
  const defsId = useId();
  const { size, svgRef } = useChartSize();
  const [layers, setLayers] = useState<Layer[]>([]);
  const next = useRef(0);
  const groups = useRef(new Map<number, SVGGElement>());
  const started = useRef(new Set<string>());

  // A new claim: a new layer. The first one (entering the Walkthrough) is simply there.
  const claimKey = `${id}|${JSON.stringify(areas)}`;
  useLayoutEffect(() => {
    if (!id) {
      // With fade, every band fades out from where it is; without, they go at once.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- before the paint, so a band is never a frame late
      setLayers((prev) => (fade ? prev.map((l) => (l.leaving ? l : { ...l, leaving: true })) : []));
      return;
    }
    const key = ++next.current;
    const seen = new Map([...groups.current].map(([k, g]) => [k, visibility(g)]));
    setLayers((prev) => {
      // Already the newest (an effect run twice, as React's development mode does on mount).
      const last = prev[prev.length - 1];
      if (last?.claim === claimKey && !last.leaving) return prev;
      const old = [...prev].sort((a, b) => (seen.get(b.key) ?? 0) - (seen.get(a.key) ?? 0)).slice(0, 2);
      const kept = prev.filter((l) => old.includes(l)).map((l) => (l === old[1] ? { ...l, quick: true } : l));
      const hold = old[0] ? { areas: old[0].areas, from: old[0].key } : undefined;
      // With fade, a band after none fades in rather than being there at once.
      return [...kept, { key, claim: claimKey, id, kind, areas, first: prev.length === 0 && !fade, hold }];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claimKey]);

  // Start each layer's animations once, all on the same frame: the current one in, those before
  // it out.
  useLayoutEffect(() => {
    const out = reduced ? BAND_TIMING.reduced : BAND_TIMING.out;
    const into = reduced ? BAND_TIMING.reduced : BAND_TIMING.in;
    const now = document.timeline.currentTime;
    const begin = (a: Animation) => {
      a.startTime = now;
      return a;
    };
    const current = newestOf(layers);
    let wait = 0;
    for (const layer of layers) {
      const g = groups.current.get(layer.key);
      if (!g) continue;
      const exit = `${layer.quick ? "quick" : "out"}${layer.key}`;
      if (layer === current || started.current.has(exit)) continue;
      started.current.add(exit);
      // From where it is: keep its entrance (opacity, colour) as it is now, then fade out, in the
      // share of the fade it has left.
      const from = visibility(g);
      g.getAnimations({ subtree: true }).forEach((a) => {
        a.commitStyles();
        a.cancel();
      });
      const outer = parseFloat(getComputedStyle(g).opacity) || 0;
      const ms = (layer.quick ? Math.min(BAND_TIMING.quick, out) : out) * from;
      if (layer.quick) wait = Math.max(wait, ms);
      const fade = begin(g.animate([{ opacity: outer }, { opacity: 0 }], { duration: ms, easing: EASE_OUT, fill: "forwards" }));
      fade.onfinish = () => setLayers((ls) => ls.filter((l) => l.key !== layer.key));
    }
    if (!current || current.first || started.current.has(`in${current.key}`)) return;
    started.current.add(`in${current.key}`);
    const g = groups.current.get(current.key);
    if (!g) return;
    // When a second old band is fading fast, the new one waits for it: never three showing.
    const timing = { duration: into, delay: wait, easing: EASE_OUT, fill: "backwards" } as const;
    g.querySelectorAll("[data-enter]").forEach((el) => begin(el.animate([{ opacity: 0 }, { opacity: 1 }], timing)));
    // The shared spot: at full at once, in the old band's colour, changing to its own.
    const source = current.hold ? groups.current.get(current.hold.from)?.querySelector(".chart-band-fill") : null;
    const was = source ? getComputedStyle(source).fill : null;
    const held = g.querySelector("[data-hold]");
    held?.querySelectorAll<SVGRectElement>(".chart-band-fill").forEach((rect) => {
      const to = getComputedStyle(rect).fill;
      if (was && was !== to) begin(rect.animate([{ fill: was }, { fill: to }], { ...timing, delay: 0 }));
    });
  }, [layers, reduced]);

  const current = newestOf(layers);
  const newest = current && size ? rectsOf(current.areas, size.w, size.h) : [];
  const ref = (key: number) => `${defsId}${key}`;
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
          <defs>
            {/* The newest band's area, masked out of the older bands' fills. */}
            <mask id={ref(0)} maskUnits="userSpaceOnUse" x={0} y={0} width={size.w} height={size.h}>
              <rect width={size.w} height={size.h} fill="white" />
              {newest.map((r, i) => (
                <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} style={rx(false)} fill="black" />
              ))}
            </mask>
            {/* Per band with a band before it: where that band was (the shared spot, held at full)
                and everywhere else (where it fades in). */}
            {layers.map((layer) =>
              layer.hold && !layer.first ? (
                <g key={layer.key}>
                  <clipPath id={`${ref(layer.key)}c`}>
                    {rectsOf(layer.hold.areas, size.w, size.h).map((r, i) => (
                      <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} style={rx(false)} />
                    ))}
                  </clipPath>
                  <mask id={`${ref(layer.key)}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={size.w} height={size.h}>
                    <rect width={size.w} height={size.h} fill="white" />
                    {rectsOf(layer.hold.areas, size.w, size.h).map((r, i) => (
                      <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} style={rx(false)} fill="black" />
                    ))}
                  </mask>
                </g>
              ) : null,
            )}
          </defs>
          {layers.map((layer) => {
            const whole = layer.areas.length === 0;
            const rects = rectsOf(layer.areas, size.w, size.h);
            const held = layer.hold && !layer.first;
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
              >
                {/* The fills: an older band's are masked out where the newest band is. */}
                <g mask={layer !== current ? `url(#${CSS.escape(ref(0))})` : undefined}>
                  <g data-enter="" mask={held ? `url(#${CSS.escape(`${ref(layer.key)}m`)})` : undefined}>
                    <Fills rects={rects} kind={layer.kind} whole={whole} hatchId={hatchId} />
                  </g>
                  {held ? (
                    <g data-hold="" clipPath={`url(#${CSS.escape(`${ref(layer.key)}c`)})`}>
                      <Fills rects={rects} kind={layer.kind} whole={whole} hatchId={hatchId} />
                    </g>
                  ) : null}
                </g>
                {/* The outlines fade with the band, never masked. */}
                <g data-enter="">
                  <Edges rects={rects} whole={whole} />
                </g>
              </g>
            );
          })}
        </>
      ) : null}
    </svg>
  );
}
