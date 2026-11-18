"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small card fixed at the
// bottom-right from 768px, and at the top-right on phones. One choice: a faint stroke around
// the chart, with its contrast against the chart's white and against the page in each mode.
// The choice goes into the URL (?stroke=); the inline script in page.tsx applies it before
// paint. Delete with ./options.ts.
import { useEffect, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { STROKES, STROKE_PARAM, chartOnPage, onChart, onPage } from "./options";

const ATTR = "data-review-stroke";
const FALLBACK = STROKES[0].id;
const PARAM = STROKE_PARAM;

const ratio = (n: number) => `${n.toFixed(2)}:1`;

function subscribe(onChange: () => void) {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: [ATTR] });
  return () => o.disconnect();
}

const read = () => document.documentElement.getAttribute(ATTR) ?? FALLBACK;

function choose(v: string) {
  const root = document.documentElement;
  const url = new URL(window.location.href);
  if (v === FALLBACK) {
    root.removeAttribute(ATTR);
    url.searchParams.delete(PARAM);
  } else {
    root.setAttribute(ATTR, v);
    url.searchParams.set(PARAM, v);
  }
  window.history.replaceState(window.history.state, "", url);
}

function Th({ children }: { children: string }) {
  return (
    <th scope="col" className="pe-3 pb-1 text-start align-bottom text-label text-ink-muted last:pe-0">
      {children}
    </th>
  );
}

export function ReviewPanel() {
  const current = useSyncExternalStore(subscribe, read, () => FALLBACK);

  useEffect(() => {
    // Apply from the URL again in case the page was reached by client navigation, which
    // doesn't run the inline script; leaving the page clears the override.
    const v = new URLSearchParams(window.location.search).get(PARAM);
    if (v && v !== FALLBACK && STROKES.some((s) => s.id === v)) document.documentElement.setAttribute(ATTR, v);
    return () => document.documentElement.removeAttribute(ATTR);
  }, []);

  return (
    <div
      role="region"
      aria-label="Review panel"
      className="review-panel fixed top-gutter right-gutter z-10 md:top-auto md:bottom-gutter"
    >
      <table className="border-collapse">
        <caption className="pb-2 text-start text-label text-ink">Chart stroke, contrast</caption>
        <thead>
          <tr>
            <Th>Stroke</Th>
            <Th>On chart</Th>
            <Th>Page, light</Th>
            <Th>Page, dark</Th>
          </tr>
        </thead>
        <tbody>
          {STROKES.map((s) => {
            const on = s.id === current;
            const none = s.id === "none";
            return (
              <tr key={s.id}>
                <td className="pe-3">
                  <Button variant={on ? "secondary" : "text"} aria-pressed={on} onClick={() => choose(s.id)}>
                    {s.label}
                  </Button>
                </td>
                <td className="pe-3 text-ui nums-tabular text-ink">{none ? "–" : ratio(onChart(s))}</td>
                <td className="pe-3 text-ui nums-tabular text-ink">{none ? "–" : ratio(onPage(s, "light"))}</td>
                <td className="text-ui nums-tabular text-ink">{none ? "–" : ratio(onPage(s, "dark"))}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {/* As wide as the table, whatever its words. */}
      <p className="mt-2 w-0 min-w-full text-label text-ink-muted">
        The stroke as drawn, over the chart&apos;s white. The same in both modes, like the chart marks. Without one, the
        chart&apos;s white is {ratio(chartOnPage("light"))} against the light page and {ratio(chartOnPage("dark"))} against the dark
        one.
      </p>
    </div>
  );
}
