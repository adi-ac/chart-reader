"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill at the bottom, closed until opened.
// The phone headline (under 640px): its size at 360, its letter spacing and its line
// height; tablet and desktop don't change. Opened, it measures the current combination live
// at 320, 360, 390 and 600, for the ferry's headline and the median one, in hidden copies of
// the page, and the same with today's phone values to show how far the chart moves. The
// choices go into the URL; the inline script in page.tsx applies them before paint. Delete
// with the rest of ./review.
import { type ReactNode, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { dropFinalPeriod } from "@/components/ui/headline";
import { type Here, measure } from "./measure";
import { HEADLINE_TEXT, HEADLINE_TEXTS, KEYS, type Key, type Option, PLH, PLHS, PSIZE, PSIZES, PTRACK, PTRACKS, phoneSizeAt } from "./options";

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
    // For the measuring copies.
    (window as unknown as { __reviewMeasure: typeof measure }).__reviewMeasure = measure;
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      unsubscribe();
    };
  }, []);
  return here;
}

// Each group is one row; on a phone, short words, and the row scrolls sideways if it's too
// long for the panel.
function Group({ label, short, name, k, options, current }: { label: string; short?: string; name: string; k: Key; options: readonly Option[]; current: string }) {
  return (
    <div role="group" aria-label={name} className="flex flex-wrap items-center gap-1 max-md:flex-nowrap max-md:overflow-x-auto">
      <span aria-hidden="true" className="w-16 shrink-0 text-label text-ink-muted max-md:w-auto max-md:pe-1">
        <span className="max-md:hidden">{label}</span>
        <span className="md:hidden">{short ?? label}</span>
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
    <section className="flex flex-col gap-2 max-md:gap-1">
      <h2 className="text-label text-ink max-md:hidden">{title}</h2>
      {children}
    </section>
  );
}

const th = "whitespace-nowrap pe-3 text-start text-label text-ink-muted last:pe-0";
const td = "whitespace-nowrap pe-3 text-label text-ink nums-tabular last:pe-0";

function Note({ children }: { children: ReactNode }) {
  return <p className="text-label text-ink-muted max-md:hidden">{children}</p>;
}

// Shown on a phone too; the table scrolls sideways if it's wider than the panel, while its
// caption, above it and outside the scroll, wraps to the panel's width.
function Table({ caption, head, children }: { caption: string; head: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <p id={id} className="text-label text-ink-muted">
        {caption}
      </p>
      <div className="overflow-x-auto">
        <table aria-labelledby={id} className="w-full border-collapse">
          <thead>
            <tr>{head}</tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

// Copy that names widths in words, not a style.
// design-lint-allow: panel copy, not a style
const SUMMARY = "Review: the headline under 640px";
// design-lint-allow: panel copy, not a style
const TITLE = "Headline, under 640px";
// design-lint-allow: panel copy, not a style
const N_PSIZE = "Headline size at 360px and below";
// design-lint-allow: panel copy, not a style
const N_PTRACK = "Headline letter spacing under 640px";
// design-lint-allow: panel copy, not a style
const N_PLH = "Headline line height under 640px";
// design-lint-allow: panel copy, not a style
const CAPTION = "This combination, measured live: the headline's size, lines and height (ferry / median), its size over the subheading's 16px, and how far the chart moves from today, in px";
// design-lint-allow: panel copy, not a style
const NOTE = "Under 640px the size holds at the picked one up to 360px, then runs in a straight line to 24px at 640, where the tablet range starts, so nothing jumps at 639/640. Tablet and desktop keep 24 to 28px, -0.005em and 1.38. The subheading is 16px. Measured live in hidden copies of the page; the chart's move is against the same copy with today's phone values (22px, -0.01em, 1.40).";

const WIDTHS = [320, 360, 390, 600];
const WORDS = ["ferry", "median"];
const PHONE_KEYS = [PSIZE, PTRACK, PLH];
const probeKey = (w: number, words: string) => `${w}-${words}`;
const fmt = (n: number, places = 1) => `${Math.round(n * 10 ** places) / 10 ** places}`;
const signed = (n: number) => (Math.abs(n) < 0.05 ? "0" : `${n > 0 ? "+" : "−"}${fmt(Math.abs(n))}`);

// The readout: the page at four widths with two headlines, each in a hidden iframe of this
// URL with its words, measured once it has loaded, its fonts are in and its own panel has
// applied the choices. With today set, the copies drop the phone picks, for the comparison.
// Only the top page runs it, so a copy never opens copies of its own.
function useProbe(enabled: boolean, version: string, today: boolean) {
  const frames = useRef<Record<string, HTMLIFrameElement | null>>({});
  // Keyed by the combination, so a new one starts empty without a reset.
  const [byVersion, setByVersion] = useState<Record<string, Record<string, Here>>>({});
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    for (const w of WIDTHS)
      for (const words of WORDS) {
        const frame = frames.current[probeKey(w, words)];
        if (!frame) continue;
        frame.onload = async () => {
          const win = frame.contentWindow as (Window & { __reviewMeasure?: typeof measure }) | null;
          if (!win) return;
          for (let tries = 0; tries < 50 && !win.__reviewMeasure; tries++) await new Promise((r) => setTimeout(r, 100));
          await win.document.fonts.ready;
          await new Promise((r) => setTimeout(r, 300));
          if (!cancelled && win.__reviewMeasure) {
            const m = win.__reviewMeasure();
            setByVersion((prev) => ({ ...prev, [version]: { ...prev[version], [probeKey(w, words)]: m } }));
          }
        };
        const url = new URL(window.location.href);
        if (words === HEADLINE_TEXT.fallback) url.searchParams.delete(HEADLINE_TEXT.param);
        else url.searchParams.set(HEADLINE_TEXT.param, words);
        if (today) for (const k of PHONE_KEYS) url.searchParams.delete(k.param);
        frame.src = url.toString();
      }
    return () => {
      cancelled = true;
    };
  }, [enabled, version, today]);
  return { frames, rows: byVersion[version] ?? {} };
}

function Probes({ probe, label }: { probe: ReturnType<typeof useProbe>; label: string }) {
  return WIDTHS.flatMap((w) =>
    WORDS.map((words) => (
      <iframe
        key={probeKey(w, words)}
        ref={(el) => {
          probe.frames.current[probeKey(w, words)] = el;
        }}
        title={`Measuring copy, ${label}, at ${w}, ${words}`}
        aria-hidden="true"
        tabIndex={-1}
        className="review-probe"
        style={{ width: w }}
      />
    )),
  );
}

export function ReviewPanel() {
  const psize = useChoice(PSIZE);
  const ptrack = useChoice(PTRACK);
  const plh = useChoice(PLH);
  const headline = useChoice(HEADLINE_TEXT);
  const here = useHere();
  const details = useRef<HTMLDetailsElement>(null);
  const isTop = useSyncExternalStore(
    () => () => {},
    () => window.self === window.top,
    () => false,
  );
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Apply from the URL again in case the page was reached by client navigation, which
    // doesn't run the inline script; leaving the page clears the overrides.
    const q = new URLSearchParams(window.location.search);
    for (const k of KEYS) {
      const v = q.get(k.param);
      if (v && v !== k.fallback && k.ids.includes(v)) document.documentElement.setAttribute(k.attr, v);
    }
    // Open from 768px; on a phone it would cover the page until asked for. A measuring copy
    // stays closed.
    if (details.current && window.innerWidth >= 768 && window.self === window.top) details.current.open = true;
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
      setOpen(el.open);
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

  const version = [psize, ptrack, plh].join("|");
  const probing = isTop && open;
  const probe = useProbe(probing, version, false);
  const today = useProbe(probing, "today", true);
  const curve = [320, 360, 390, 600, 639].map((w) => `${fmt(phoneSizeAt(w, psize), 2)} at ${w}`).join(", ");

  return (
    <>
      <details ref={details} aria-label="Review panel" className="review-panel fixed right-gutter z-10 max-md:left-gutter">
        <summary className="px-3 py-2 text-label text-ink max-md:px-2 max-md:py-1">
          <span className="md:hidden">Review</span>
          <span className="max-md:hidden">{SUMMARY}</span>
        </summary>
        <div className="flex flex-col gap-4 px-3 pb-3 max-md:gap-2 max-md:pb-2">
          {here ? (
            <p className="text-label text-ink max-md:hidden">
              Here, {here.width}px{here.width >= 640 ? ", where these controls change nothing" : ""}. Headline{" "}
              {fmt(here.headlinePx, 2)}px, {here.tracking}em, {fmt(here.lineHeight, 2)} line height: {here.headlineLines}{" "}
              {here.headlineLines === 1 ? "line" : "lines"}, {here.headlineHeight}px tall;{" "}
              {fmt(here.headlinePx / here.ledePx, 2)} times the subheading. Chart at {here.chartTop}px.
            </p>
          ) : null}

          <Section title="Headline words">
            <Group label="Words" name="Headline words" k={HEADLINE_TEXT} options={HEADLINE_TEXTS} current={headline} />
          </Section>

          <Section title={TITLE}>
            <Group label="At 360" short="360" name={N_PSIZE} k={PSIZE} options={PSIZES} current={psize} />
            <Group label="Track" name={N_PTRACK} k={PTRACK} options={PTRACKS} current={ptrack} />
            <Group label="Line" name={N_PLH} k={PLH} options={PLHS} current={plh} />
          </Section>

          {isTop ? (
            <Table
              caption={CAPTION}
              head={
                <>
                  {["Width", "Size", "Lines", "Height", "Ratio", "Chart moves"].map((h) => (
                    <th key={h} scope="col" className={th}>
                      {h}
                    </th>
                  ))}
                </>
              }
            >
              {WIDTHS.map((w) => {
                const [f, m] = WORDS.map((words) => probe.rows[probeKey(w, words)]);
                const [tf, tm] = WORDS.map((words) => today.rows[probeKey(w, words)]);
                return (
                  <tr key={w}>
                    <th scope="row" className={th}>
                      {w}
                    </th>
                    <td className={td}>{f ? fmt(f.headlinePx, 2) : "…"}</td>
                    <td className={td}>{f && m ? `${f.headlineLines} / ${m.headlineLines}` : "…"}</td>
                    <td className={td}>{f && m ? `${f.headlineHeight} / ${m.headlineHeight}` : "…"}</td>
                    <td className={td}>{f ? fmt(f.headlinePx / f.ledePx, 2) : "…"}</td>
                    <td className={td}>{f && m && tf && tm ? `${signed(f.chartTop - tf.chartTop)} / ${signed(m.chartTop - tm.chartTop)}` : "…"}</td>
                  </tr>
                );
              })}
            </Table>
          ) : null}
          <Note>
            The size with this pick: {curve}. {NOTE}
          </Note>
        </div>
      </details>
      {probing ? (
        <>
          <Probes probe={probe} label="this combination" />
          <Probes probe={today} label="today" />
        </>
      ) : null}
    </>
  );
}
