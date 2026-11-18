"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small card fixed at the
// bottom-right from 768px, and at the top-right on phones, where the bottom is the bar's
// full-width buttons. One choice: the action bar's padding above and below its buttons, with
// the bar's height at each preset, in a row and stacked. The choice goes into the URL
// (?bar=); the inline script in page.tsx applies it before paint. Delete with ./options.ts.
//
// The page gets no extra room at the bottom for the panel: the space under the bar's buttons
// is what's being judged, and padding under it would read as more of the bar.
import { useEffect, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { BARS, BAR_PARAM, rowHeight, stackHeight } from "./options";

const ATTR = "data-review-bar";
const FALLBACK = BARS[0].id;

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
    url.searchParams.delete(BAR_PARAM);
  } else {
    root.setAttribute(ATTR, v);
    url.searchParams.set(BAR_PARAM, v);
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
    const v = new URLSearchParams(window.location.search).get(BAR_PARAM);
    if (v && v !== FALLBACK && BARS.some((b) => b.id === v)) document.documentElement.setAttribute(ATTR, v);
    return () => document.documentElement.removeAttribute(ATTR);
  }, []);

  return (
    <div
      role="region"
      aria-label="Review panel"
      className="review-panel fixed top-gutter right-gutter z-10 md:top-auto md:bottom-gutter"
    >
      <table className="border-collapse">
        <caption className="pb-2 text-start text-label text-ink">
          Action bar padding, above and below
        </caption>
        <thead>
          <tr>
            <Th>Padding</Th>
            <Th>Bar, row</Th>
            <Th>Stacked</Th>
          </tr>
        </thead>
        <tbody>
          {BARS.map((b) => {
            const on = b.id === current;
            const label = `${b.px}px${b.step ? "" : " *"}`;
            return (
              <tr key={b.id}>
                <td className="pe-3">
                  <Button variant={on ? "secondary" : "text"} aria-pressed={on} onClick={() => choose(b.id)}>
                    {label}
                  </Button>
                </td>
                <td className="pe-3 text-ui nums-tabular text-ink">{rowHeight(b)}px</td>
                <td className="text-ui nums-tabular text-ink">{stackHeight(b)}px</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {/* As wide as the table, whatever its words. */}
      <p className="mt-2 w-0 min-w-full text-label text-ink-muted">
        * Not a spacing step yet. Heights include the 1px line (0.5px on dense screens); stacked is under 640px.
      </p>
    </div>
  );
}
