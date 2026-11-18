"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill at the bottom, closed until opened.
// One toggle: the subheading on phones (under 640px), as it is or with the body's type
// settings, with its lines and height at 320 and 390, how far the chart moves and the
// headline-to-subheading size ratio, measured (./measured.ts). The choice goes into the URL;
// the inline script in page.tsx applies it before paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { type Here, measure } from "./measure";
import { LEDE, WIDTHS } from "./measured";
import { KEYS, type Key, LEDES, MLEDE, type Option } from "./options";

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
    <div role="group" aria-label={name} className="flex flex-wrap items-center gap-1 max-md:shrink-0 max-md:flex-nowrap">
      <span aria-hidden="true" className="w-16 shrink-0 text-label text-ink-muted max-md:w-auto max-md:pe-1">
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

// On a phone a section's groups share one row, which scrolls sideways if they don't fit.
function Section({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={`flex flex-col gap-2 ${className}`}>
      <h2 className="text-label text-ink max-md:hidden">{title}</h2>
      <div className="flex flex-col gap-2 max-md:flex-row max-md:gap-3 max-md:overflow-x-auto">{children}</div>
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

// Copy that names widths in words, not a style.
// design-lint-allow: panel copy, not a style
const TITLE = "Subheading on phones, under 640px (tablet and desktop unchanged)";
// design-lint-allow: panel copy, not a style
const NOTE = "Match body: the body role's 16px and 1.75 line height; weight 360 and tracking -0.0075em are the same in both. Ratio: the headline's size over the subheading's.";

const fmt = (n: number) => `${Math.round(n * 10) / 10}`;
const signed = (n: number) => (Math.abs(n) < 0.05 ? "0" : n > 0 ? `+${fmt(n)}` : `\u2212${fmt(-n)}`);

export function ReviewPanel() {
  const mlede = useChoice(MLEDE);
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

  const hasData = Object.keys(LEDE).length > 0;

  return (
    <details ref={details} aria-label="Review panel" className="review-panel fixed right-gutter z-10 max-md:left-gutter">
      <summary className="px-3 py-2 text-label text-ink max-md:px-2 max-md:py-1">
        <span className="md:hidden">Review</span>
        <span className="max-md:hidden">Review, phones only: subheading {LEDES.find((o) => o.id === mlede)!.label}</span>
      </summary>
      <div className="flex flex-col gap-4 px-3 pb-3 max-md:gap-1 max-md:pb-2">
        {here ? (
          <p className="text-label text-ink max-md:hidden">
            Here, {here.width}px{here.width >= 640 ? ", where this toggle changes nothing" : ""}. Subheading {here.ledePx}px,{" "}
            {here.ledeLines} {here.ledeLines === 1 ? "line" : "lines"}, {here.ledeHeight}px tall; the headline is{" "}
            {(here.headlinePx / here.ledePx).toFixed(2)} times its size.
          </p>
        ) : null}

        <Section title={TITLE}>
          <Group label="Lede" name="Phone subheading" k={MLEDE} options={LEDES} current={mlede} />
        </Section>

        {hasData ? (
          <Table
            caption="Both options at 320 and 390: the subheading's lines and height, how far the chart moves against today, and the headline-to-subheading size ratio"
            head={
              <>
                <th scope="col" className={th}>
                  Option
                </th>
                {WIDTHS.map((x) => (
                  <th key={x} scope="col" className={th}>
                    {x}
                  </th>
                ))}
              </>
            }
          >
            {LEDES.map((o) => (
              <tr key={o.id}>
                <th scope="row" className={th}>
                  {o.short}
                </th>
                {WIDTHS.map((x) => {
                  const m = LEDE[o.id]?.[x];
                  const base = LEDE[MLEDE.fallback]?.[x];
                  return (
                    <td key={x} className={td(o.id === mlede)}>
                      {m && base
                        ? `${m.lines} lines · ${m.height} · chart ${signed(m.chartTop - base.chartTop)} · ratio ${(m.headlinePx / m.px).toFixed(2)}`
                        : "–"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </Table>
        ) : null}
        <Note>{NOTE}</Note>
      </div>
    </details>
  );
}
