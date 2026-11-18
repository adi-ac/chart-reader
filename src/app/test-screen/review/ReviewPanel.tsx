"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill in the header row's empty middle,
// closed until opened. The headline's and the wordmark's letter spacing, with what each does
// to the headline's line breaks and the wordmark's width, measured (./measured.ts) and live
// for the window as it is. The choices go into the URL; the inline script in page.tsx
// applies them before paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { type Here, measure } from "./measure";
import { HEADLINE, WIDTHS, WORDMARK } from "./measured";
import { HEADLINE_TRACKS, HTRACK, KEYS, type Key, type Option, WORDMARK_TRACKS, WTRACK } from "./options";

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

// What the page measures right now, again on every resize, choice and font load.
function useHere() {
  const [here, setHere] = useState<Here | null>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setHere(measure()));
    };
    update();
    document.fonts.ready.then(update);
    window.addEventListener("resize", update);
    const unsubscribe = subscribe(update);
    // For the script that filled ./measured.ts.
    (window as unknown as { __reviewMeasure: typeof measure }).__reviewMeasure = measure;
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      unsubscribe();
    };
  }, []);
  return here;
}

function Group({ label, name, k, options, current }: { label: string; name: string; k: Key; options: readonly Option[]; current: string }) {
  return (
    <div role="group" aria-label={name} className="flex flex-wrap items-center gap-1">
      <span aria-hidden="true" className="w-16 text-label text-ink-muted">
        {label}
      </span>
      {options.map((o) => {
        const on = o.id === current;
        return (
          <Button key={o.id} variant={on ? "secondary" : "text"} aria-pressed={on} onClick={() => choose(k, o.id)}>
            {o.id === k.fallback ? `${o.label} now` : o.label}
          </Button>
        );
      })}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-label text-ink">{title}</h2>
      {children}
    </section>
  );
}

const th = "pe-3 text-start text-label text-ink-muted last:pe-0";
const td = (on: boolean) => `whitespace-nowrap pe-3 text-label nums-tabular last:pe-0 ${on ? "text-ink" : "text-ink-muted"}`;

function Note({ children }: { children: ReactNode }) {
  return <p className="text-label text-ink-muted">{children}</p>;
}

const same = (a: string[] | undefined, b: string[] | undefined) => !!a && !!b && a.join("|") === b.join("|");

export function ReviewPanel() {
  const htrack = useChoice(HTRACK);
  const wtrack = useChoice(WTRACK);
  const here = useHere();
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    // Apply from the URL again in case the page was reached by client navigation, which
    // doesn't run the inline script; leaving the page clears the overrides.
    const q = new URLSearchParams(window.location.search);
    for (const k of KEYS) {
      const v = q.get(k.param);
      if (v && v !== k.fallback && k.ids.includes(v)) document.documentElement.setAttribute(k.attr, v);
    }
    // Open from 768px; on a phone it would cover the page until asked for.
    if (details.current && window.innerWidth >= 768) details.current.open = true;
    return () => {
      for (const k of KEYS) document.documentElement.removeAttribute(k.attr);
    };
  }, []);

  const hasData = Object.keys(HEADLINE).length > 0;
  const now = HEADLINE[HTRACK.fallback];
  const label = (opts: readonly Option[], id: string) => opts.find((o) => o.id === id)!.label;

  return (
    <details
      ref={details}
      aria-label="Review panel"
      className="review-panel fixed top-gutter right-gutter z-10 max-md:left-gutter md:top-auto md:bottom-gutter"
    >
      <summary className="px-3 py-2 text-label text-ink max-md:px-2">
        <span className="md:hidden">Review</span>
        <span className="max-md:hidden">
          Review: headline {label(HEADLINE_TRACKS, htrack)}, wordmark {label(WORDMARK_TRACKS, wtrack)}
        </span>
      </summary>
      <div className="flex flex-col gap-4 px-3 pb-3">
        {here ? (
          <p className="text-label text-ink">
            Here, {here.width}px, {here.side ? "side by side" : "stacked"}. Headline {here.headlinePx}px, {here.headline.length}{" "}
            {here.headline.length === 1 ? "line" : "lines"}: {here.headline.map((l) => l.width).join(" · ")}px. Wordmark{" "}
            {here.wordmark}px wide.
          </p>
        ) : null}

        <Section title="Headline letter spacing">
          <Group label="Tracking" name="Headline letter spacing" k={HTRACK} options={HEADLINE_TRACKS} current={htrack} />
          {hasData ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <caption className="pb-1 text-start text-label text-ink-muted">
                  The ferry headline&apos;s lines and widest line, by window width. * breaks differently from now.
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className={th}>
                      Preset
                    </th>
                    {WIDTHS.map((x) => (
                      <th key={x} scope="col" className={th}>
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {HEADLINE_TRACKS.map((t) => (
                    <tr key={t.id}>
                      <th scope="row" className={th}>
                        {t.label}
                      </th>
                      {WIDTHS.map((x) => {
                        const m = HEADLINE[t.id]?.[x];
                        return (
                          <td key={x} className={td(t.id === htrack)}>
                            {m ? `${m.breaks.length}${same(m.breaks, now?.[x]?.breaks) ? "" : "*"} ${m.widest}` : "–"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          <Note>
            Stacked under 1024, side by side from 1024. Under 640 the headline wraps pretty, from 640 it balances, so looser tracking
            can move a balanced line&apos;s break even when the line count stays.
          </Note>
        </Section>

        <Section title="Wordmark letter spacing">
          <Group label="Tracking" name="Wordmark letter spacing" k={WTRACK} options={WORDMARK_TRACKS} current={wtrack} />
          {hasData ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <caption className="pb-1 text-start text-label text-ink-muted">
                  The wordmark&apos;s width (19px, the same at every window width)
                </caption>
                <thead>
                  <tr>
                    {WORDMARK_TRACKS.map((t) => (
                      <th key={t.id} scope="col" className={th}>
                        {t.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {WORDMARK_TRACKS.map((t) => (
                      <td key={t.id} className={td(t.id === wtrack)}>
                        {WORDMARK[t.id]}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          ) : null}
          <Note>Each 0.005em is about 0.1px a letter at 19px: 1px across &quot;ChartReader&quot;&apos;s 11 letters.</Note>
        </Section>
      </div>
    </details>
  );
}
