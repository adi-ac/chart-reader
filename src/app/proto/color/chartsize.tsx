"use client";
// PROTOTYPE /proto/color — throwaway. Harness chrome per emil-prototype CONTROLS.md: the
// chart-size control for Harbor 3. It writes --h3-chart-w on the Harbor 3 root directly
// (no React re-render per slider tick), keeps the size in ?chart=, and reads the real page
// back for its readout.
import { useCallback, useEffect, useRef, useState } from "react";

const PRESETS = ["560", "640", "720", "800", "full"] as const;
const MIN = 480;
const STEP = 20;
export const DEFAULT_CHART = "640";

// "560"…"full" from the URL; anything else falls back to the default.
export function parseChart(raw: string | null): string {
  if (raw === "full") return "full";
  const n = Number(raw);
  if (!Number.isFinite(n) || n < MIN) return DEFAULT_CHART;
  return String(Math.round(n / STEP) * STEP);
}

function columnWidth() {
  const main = document.querySelector<HTMLElement>(".h3-main");
  if (!main) return 1252;
  const cs = getComputedStyle(main);
  return main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
}

export function ChartSizePanel({ initial }: { initial: string }) {
  const [size, setSize] = useState(initial);
  const [full, setFull] = useState(1252);
  const [readout, setReadout] = useState({ w: 0, h: 0, top: 0, above: false, first: false, vh: 0 });
  const slider = useRef<HTMLInputElement>(null);

  // The slider runs from 480 to the column width; its last stop is "Full". On a phone the
  // column is narrower than 480, the chart just fills it, and the slider is off.
  const narrow = full <= MIN;
  const sliderMax = narrow ? MIN : MIN + Math.ceil((full - MIN) / STEP) * STEP;

  const measure = useCallback(() => {
    const img = document.querySelector<HTMLElement>(".h3-img");
    const head = document.querySelector<HTMLElement>("#h3-shows")?.closest("header");
    const firstItem = document.querySelector<HTMLElement>(".h3-list > li");
    if (!img || !head) return;
    const r = img.getBoundingClientRect();
    const h = head.getBoundingClientRect();
    const top = Math.round(h.top + window.scrollY);
    const firstBottom = firstItem ? firstItem.getBoundingClientRect().bottom + window.scrollY : Infinity;
    setReadout({
      w: Math.round(r.width),
      h: Math.round(r.height),
      top,
      above: top + h.height <= window.innerHeight,
      first: firstBottom <= window.innerHeight,
      vh: window.innerHeight,
    });
  }, []);

  const apply = useCallback(
    (next: string) => {
      const root = document.querySelector<HTMLElement>(".h3");
      root?.style.setProperty("--h3-chart-w", next === "full" ? "100%" : `${next}px`);
      const url = new URL(window.location.href);
      url.searchParams.set("chart", next);
      window.history.replaceState(null, "", url);
      requestAnimationFrame(measure);
    },
    [measure],
  );

  useEffect(() => {
    const sync = () => {
      setFull(Math.round(columnWidth()));
      measure();
    };
    apply(size);
    sync();
    const img = document.querySelector(".h3-img");
    const ro = new ResizeObserver(measure);
    if (img) ro.observe(img);
    window.addEventListener("resize", sync);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", sync);
    };
    // Mount only: later changes go through apply().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = (next: string) => {
    setSize(next);
    if (slider.current) slider.current.value = next === "full" ? String(sliderMax) : next;
    apply(next);
  };

  const sliderValue = size === "full" ? sliderMax : Math.min(Number(size), sliderMax);

  return (
    <aside className="proto-panel" data-place="top-right" aria-label="Chart size">
      <fieldset>
        <legend>Chart width</legend>
        <div className="proto-panel-presets">
          {PRESETS.map((p) => (
            <label key={p} className="proto-panel-chip">
              <input type="radio" name="chart" value={p} checked={size === p} onChange={() => pick(p)} />
              {p === "full" ? "Full" : p}
            </label>
          ))}
        </div>
        <input
          ref={slider}
          type="range"
          min={MIN}
          max={sliderMax}
          step={STEP}
          defaultValue={sliderValue}
          disabled={narrow}
          aria-label="Chart width in pixels"
          aria-valuetext={size === "full" ? `Full, ${readout.w} pixels` : `${size} pixels`}
          onInput={(e) => {
            const v = Number(e.currentTarget.value);
            const next = v >= full ? "full" : String(v);
            setSize(next);
            apply(next);
          }}
        />
      </fieldset>
      <p className="proto-panel-readout" aria-live="polite">
        {readout.w} × {readout.h}px
        <br />
        What it shows: {readout.top}px, {readout.above ? "above" : "below"} the fold
        <br />
        First claim {readout.first ? "fully visible" : "not fully visible"} in a {readout.vh}px window
        {narrow ? (
          <>
            <br />
            The column is {full}px, so the chart fills it at any setting
          </>
        ) : null}
      </p>
    </aside>
  );
}
