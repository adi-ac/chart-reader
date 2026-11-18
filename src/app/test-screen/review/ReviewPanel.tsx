"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill in the header row's empty middle,
// closed until opened. The headline's line height under 640px, with the gap between its
// lines, its height and how far it moves the chart down at 320 and 390, measured
// (./measured.ts) for the ferry headline and a real one, and live for the window as it is;
// and the headline's words, to try real ones. The choices go into the URL; the inline script
// in page.tsx applies them before paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { dropFinalPeriod } from "@/components/ui/headline";
import { type Here, measure } from "./measure";
import { HEADLINE, WIDTHS } from "./measured";
import { HEADLINE_TEXT, HEADLINE_TEXTS, KEYS, type Key, LINE_HEIGHTS, MLH, type Option } from "./options";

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
    // On a phone: no row label, short words, and one row that scrolls sideways if it must.
    <div role="group" aria-label={name} className="flex flex-wrap items-center gap-1 max-md:flex-nowrap max-md:overflow-x-auto">
      <span aria-hidden="true" className="w-16 text-label text-ink-muted max-md:hidden">
        {label}
      </span>
      {options.map((o) => {
        const on = o.id === current;
        return (
          <Button key={o.id} variant={on ? "secondary" : "text"} aria-pressed={on} onClick={() => choose(k, o.id)}>
            <span className="max-md:hidden">{o.id === k.fallback ? `${o.label} now` : o.label}</span>
            <span className="md:hidden">{o.short ?? o.label}</span>
          </Button>
        );
      })}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-label text-ink max-md:hidden">{title}</h2>
      {children}
    </section>
  );
}

const th = "pe-3 text-start text-label text-ink-muted last:pe-0";
const td = (on: boolean) => `whitespace-nowrap pe-3 text-label nums-tabular last:pe-0 ${on ? "text-ink" : "text-ink-muted"}`;

function Note({ children }: { children: ReactNode }) {
  return <p className="text-label text-ink-muted max-md:hidden">{children}</p>;
}

function Table({ caption, head, children }: { caption: string; head: ReactNode; children: ReactNode }) {
  return (
    <div className="overflow-x-auto max-md:hidden">
      <table className="w-full border-collapse">
        <caption className="pb-1 text-start text-label text-ink-muted">{caption}</caption>
        <thead>
          <tr>{head}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

// Copy that names sizes in words, not a style.
// design-lint-allow: panel copy, not a style
const LH_TITLE = "Headline line height under 640px (27px there)";
// design-lint-allow: panel copy, not a style
const LH_NOTE = "Gap: the line box less the 27px type, (line height − 1) × 27. Height: the headline's box. Chart: how much further down the chart starts than at 1.26. From 640px the headline keeps 1.26, and pretty wrapping means line height never changes the line count.";

const BASE = MLH.fallback;
const gap = (lh: string) => `${((Number(lh) - 1) * 27).toFixed(1)}`;
const COLUMNS = [
  { words: "ferry", width: 320, label: "Ferry 320" },
  { words: "ferry", width: 390, label: "Ferry 390" },
  { words: "median", width: 320, label: "Median 320" },
  { words: "median", width: 390, label: "Median 390" },
] as const;

export function ReviewPanel() {
  const mlh = useChoice(MLH);
  const headline = useChoice(HEADLINE_TEXT);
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

  // The headline's words. The page renders the ferry's on the server; swapping the text
  // node's words here leaves the rest of the h1 to React, so the swap applies ReadingHeader's
  // period rule itself.
  useEffect(() => {
    const h1 = document.querySelector("h1");
    if (!h1) return;
    const ferry = h1.dataset.reviewFerry ?? h1.textContent ?? "";
    h1.dataset.reviewFerry = ferry;
    const text = HEADLINE_TEXTS.find((t) => t.id === headline)?.text;
    h1.textContent = text ? dropFinalPeriod(text) : ferry;
    window.dispatchEvent(new Event("resize"));
  }, [headline]);

  // Under 768px the page gets bottom padding as tall as the panel plus a gutter, open or
  // closed, so the action bar can scroll clear of it (options.ts reads --review-panel-space).
  useEffect(() => {
    const el = details.current;
    if (!el) return;
    const root = document.documentElement;
    const update = () => {
      const space = window.innerHeight - el.getBoundingClientRect().top;
      root.style.setProperty("--review-panel-space", `${Math.ceil(space)}px`);
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    el.addEventListener("toggle", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      el.removeEventListener("toggle", update);
      root.style.removeProperty("--review-panel-space");
    };
  }, []);

  const hasData = Object.keys(HEADLINE).length > 0;
  const label = (opts: readonly Option[], id: string) => opts.find((o) => o.id === id)!.label;

  return (
    <details
      ref={details}
      aria-label="Review panel"
      className="review-panel fixed right-gutter z-10 max-md:left-gutter"
    >
      <summary className="px-3 py-2 text-label text-ink max-md:px-2 max-md:py-1.5">
        <span className="md:hidden">Review</span>
        <span className="max-md:hidden">
          Review: headline line height {label(LINE_HEIGHTS, mlh)} on phones, {headline} headline
        </span>
      </summary>
      <div className="flex flex-col gap-4 px-3 pb-3 max-md:gap-2 max-md:pb-2">
        {here ? (
          <p className="text-label text-ink max-md:hidden">
            Here, {here.width}px. Headline {here.headlinePx}px on a {here.lineHeightPx}px line, {here.headline.length}{" "}
            {here.headline.length === 1 ? "line" : "lines"}, {here.headlineHeight}px tall. The chart starts {here.chartTop}px from
            the top of the page.
          </p>
        ) : null}

        <Section title="Headline words">
          <Group label="Words" name="Headline words" k={HEADLINE_TEXT} options={HEADLINE_TEXTS} current={headline} />
        </Section>

        <Section title={LH_TITLE}>
          <Group label="Height" name={LH_TITLE} k={MLH} options={LINE_HEIGHTS} current={mlh} />
          {hasData ? (
            <Table
              caption="Gap between lines, then the headline's height and how much further down the chart starts, in px"
              head={
                <>
                  <th scope="col" className={th}>
                    Preset
                  </th>
                  <th scope="col" className={th}>
                    Gap
                  </th>
                  {COLUMNS.map((c) => (
                    <th key={c.label} scope="col" className={th}>
                      {c.label}
                    </th>
                  ))}
                </>
              }
            >
              {LINE_HEIGHTS.map((l) => (
                <tr key={l.id}>
                  <th scope="row" className={th}>
                    {l.label}
                  </th>
                  <td className={td(l.id === mlh)}>{gap(l.id)}</td>
                  {COLUMNS.map((c) => {
                    const m = HEADLINE[c.words]?.[l.id]?.[c.width];
                    const base = HEADLINE[c.words]?.[BASE]?.[c.width];
                    const push = m && base ? Math.round((m.chartTop - base.chartTop) * 10) / 10 : 0;
                    return (
                      <td key={c.label} className={td(l.id === mlh)}>
                        {m ? `${m.lines} lines · ${m.height} · +${push}` : "–"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </Table>
          ) : null}
          <Note>{LH_NOTE}</Note>
        </Section>
      </div>
    </details>
  );
}
