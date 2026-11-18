"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small card fixed at the
// bottom-right from 768px, and at the top-right on phones. Two choices for the theme switch's
// floating pill: its edge and its shadow, with each combination's contrast against the page
// in both modes. The choices go into the URL (?edge=, ?shadow=); the inline script in
// page.tsx applies them before paint. Delete with ./options.ts and ./measured.ts.
import { useEffect, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { DARK_BLACK_SHADOW, FILL, MEASURED } from "./measured";
import { EDGES, EDGE_FALLBACK, EDGE_PARAM, SHADOWS, SHADOW_FALLBACK, SHADOW_PARAM, shadowText } from "./options";

type Key = { param: string; attr: string; fallback: string; ids: readonly string[] };
const EDGE: Key = { param: EDGE_PARAM, attr: "data-review-edge", fallback: EDGE_FALLBACK, ids: EDGES.map((e) => e.id) };
const SHADOW: Key = { param: SHADOW_PARAM, attr: "data-review-shadow", fallback: SHADOW_FALLBACK, ids: SHADOWS.map((s) => s.id) };
const KEYS = [EDGE, SHADOW];

// Under this, the pill's outline is too faint to find against the page, and the pill is left
// to its fill: 1.04:1 in light mode, 1.09:1 in dark. A judgment line, not a standard.
const FAINT = 1.1;

function subscribe(onChange: () => void) {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: KEYS.map((k) => k.attr) });
  return () => o.disconnect();
}

function choose(k: Key, v: string) {
  const root = document.documentElement;
  const url = new URL(window.location.href);
  if (v === k.fallback) {
    root.removeAttribute(k.attr);
    url.searchParams.delete(k.param);
  } else {
    root.setAttribute(k.attr, v);
    url.searchParams.set(k.param, v);
  }
  window.history.replaceState(window.history.state, "", url);
}

function useChoice(k: Key) {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.getAttribute(k.attr) ?? k.fallback,
    () => k.fallback,
  );
}

const ratio = (n: number) => n.toFixed(2);

function Group({ label, k, options, current }: { label: string; k: Key; options: { id: string; label: string }[]; current: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1">
      <span aria-hidden="true" className="w-12 text-label text-ink-muted">
        {label}
      </span>
      {options.map((o) => {
        const on = o.id === current;
        return (
          <Button key={o.id} variant={on ? "secondary" : "text"} aria-pressed={on} onClick={() => choose(k, o.id)}>
            {o.label}
          </Button>
        );
      })}
    </div>
  );
}

export function ReviewPanel() {
  const edge = useChoice(EDGE);
  const shadow = useChoice(SHADOW);

  useEffect(() => {
    // Apply from the URL again in case the page was reached by client navigation, which
    // doesn't run the inline script; leaving the page clears the overrides.
    const q = new URLSearchParams(window.location.search);
    for (const k of KEYS) {
      const v = q.get(k.param);
      if (v && v !== k.fallback && k.ids.includes(v)) document.documentElement.setAttribute(k.attr, v);
    }
    return () => {
      for (const k of KEYS) document.documentElement.removeAttribute(k.attr);
    };
  }, []);

  const m = MEASURED[`${edge}-${shadow}`];
  const faintModes = m ? (["light", "dark"] as const).filter((mode) => m[mode] < FAINT) : [];

  return (
    <div
      role="region"
      aria-label="Review panel"
      className="review-panel fixed top-gutter right-gutter z-10 flex flex-col gap-2 max-md:left-gutter md:bottom-gutter md:top-auto"
    >
      <p className="text-label text-ink">Theme switch pill</p>
      <Group label="Edge" k={EDGE} options={EDGES.map((e) => ({ id: e.id, label: e.label }))} current={edge} />
      <Group label="Shadow" k={SHADOW} options={SHADOWS.map((s) => ({ id: s.id, label: s.label }))} current={shadow} />
      <div className="overflow-x-auto">
        <table className="border-collapse">
          <caption className="pb-1 text-start text-label text-ink-muted">
            The pill&apos;s outline against the page, light / dark
          </caption>
          <thead>
            <tr>
              <th scope="col" className="pe-3 text-start text-label text-ink-muted">
                Edge
              </th>
              {SHADOWS.map((s) => (
                <th key={s.id} scope="col" className="pe-3 text-start text-label text-ink-muted last:pe-0">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {EDGES.map((e) => (
              <tr key={e.id}>
                <th scope="row" className="pe-3 text-start text-label text-ink-muted">
                  {e.label}
                </th>
                {SHADOWS.map((s) => {
                  const c = MEASURED[`${e.id}-${s.id}`];
                  const on = e.id === edge && s.id === shadow;
                  return (
                    <td
                      key={s.id}
                      aria-current={on || undefined}
                      className={`pe-3 text-ui nums-tabular last:pe-0 ${on ? "text-ink" : "text-ink-muted"}`}
                    >
                      {c ? `${c.light < FAINT ? "!" : ""}${ratio(c.light)} / ${c.dark < FAINT ? "!" : ""}${ratio(c.dark)}` : "–"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {m && faintModes.length ? (
        <p role="status" className="w-0 min-w-full text-label text-ink">
          ! This pill all but disappears in{" "}
          {faintModes.map((mode) => `${mode} mode (outline ${ratio(m[mode])}:1, fill ${ratio(FILL[mode])}:1)`).join(" and ")}.
        </p>
      ) : null}
      {/* As wide as the table, whatever its words. */}
      <p className="w-0 min-w-full text-label text-ink-muted">
        Measured from the rendered page: the strongest pixel of the edge or shadow against the page. The fill alone is{" "}
        {ratio(FILL.light)}:1 light, {ratio(FILL.dark)}:1 dark. Dark edges: 16, 13, 11, 8% white. Shadows (light only;
        transparent in dark, as now): {SHADOWS.slice(1).map((s) => `${s.label.toLowerCase()} ${shadowText(s)}`).join(", ")}. Drawn
        in black on the dark page they&apos;d reach{" "}
        {Object.keys(DARK_BLACK_SHADOW).length ? Math.max(...Object.values(DARK_BLACK_SHADOW)).toFixed(2) : "–"}:1 at most.
        ! marks under {FAINT}:1.
      </p>
    </div>
  );
}
