"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill at the bottom, closed until opened.
// The headline from 640px: its size at 1280 and at 640, its letter spacing and its line
// height. Phones keep their values, but for the top of their size curve when the 640 size
// drops below 27.35px. From 768px a table measures the current combination live, in ten
// hidden copies of the page (640, 768, 1024, 1264 and 1440, the ferry's headline and the
// median one). The choices go into the URL; the inline script in page.tsx applies them before
// paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { dropFinalPeriod } from "@/components/ui/headline";
import { type Here, measure } from "./measure";
import { DLH, DLHS, DSIZE, DSIZES, DSTART, DSTARTS, DTRACK, DTRACKS, HEADLINE_TEXT, HEADLINE_TEXTS, KEYS, type Key, type Option, sizeAt } from "./options";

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

function Group({
  label,
  short,
  name,
  k,
  options,
  current,
  after,
  className = "",
}: {
  label: string;
  short?: string;
  name: string;
  k: Key;
  options: readonly Option[];
  current: string;
  after?: { full: string; short: string } | null;
  className?: string;
}) {
  return (
    // On a phone: short words, and one row that scrolls sideways if it must.
    <div role="group" aria-label={name} className={`flex flex-wrap items-center gap-1 max-md:shrink-0 max-md:flex-nowrap ${className}`}>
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
      {after ? (
        <span className="whitespace-nowrap ps-1 text-label text-ink nums-tabular">
          <span className="max-md:hidden">{after.full}</span>
          <span className="md:hidden">{after.short}</span>
        </span>
      ) : null}
    </div>
  );
}

// On a phone a section's groups share one row, which scrolls sideways if they don't fit.
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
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
const SUMMARY = "Review: the headline, 640px and up";
// design-lint-allow: panel copy, not a style
const TITLE = "Headline, 640px and up";
// design-lint-allow: panel copy, not a style
const N_DSIZE = "Headline size at 1280px and up";
// design-lint-allow: panel copy, not a style
const N_DSTART = "Headline size at 640px";
// design-lint-allow: panel copy, not a style
const N_DTRACK = "Headline letter spacing from 640px";
// design-lint-allow: panel copy, not a style
const N_DLH = "Headline line height from 640px";
// design-lint-allow: panel copy, not a style
const CAPTION = "This combination, measured live: the headline's size and line height, its lines and height (ferry / median), and its size over the subheading's 16px";
// design-lint-allow: panel copy, not a style
const NOTE = "From 640px the size runs in a straight line from the 640 size to the 1280 size, and holds from 1280. Phones keep 22px at 360, their -0.01em and their 1.40; only the top of their curve follows the 640 size, so nothing jumps at 639/640. The subheading is 16px at every width. Measured live in hidden copies of the page.";

const WIDTHS = [640, 768, 1024, 1264, 1440];
const PROBES = WIDTHS.flatMap((w) => [
  { w, words: "ferry" },
  { w, words: "median" },
]);
const probeKey = (p: { w: number; words: string }) => `${p.w}-${p.words}`;
const fmt = (n: number, places = 1) => `${Math.round(n * 10 ** places) / 10 ** places}`;

// The readout: the page at five widths with two headlines, each in a hidden iframe of this
// URL with its words, measured once it has loaded, its fonts are in and its own panel has
// applied the choices. Only the top page runs it, so a copy never opens copies of its own.
function useProbe(enabled: boolean, version: string) {
  const frames = useRef<Record<string, HTMLIFrameElement | null>>({});
  // Keyed by the combination, so a new one starts empty without a reset.
  const [byVersion, setByVersion] = useState<Record<string, Record<string, Here>>>({});
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    for (const p of PROBES) {
      const frame = frames.current[probeKey(p)];
      if (!frame) continue;
      frame.onload = async () => {
        const win = frame.contentWindow as (Window & { __reviewMeasure?: typeof measure }) | null;
        if (!win) return;
        for (let tries = 0; tries < 50 && !win.__reviewMeasure; tries++) await new Promise((r) => setTimeout(r, 100));
        await win.document.fonts.ready;
        await new Promise((r) => setTimeout(r, 300));
        if (!cancelled && win.__reviewMeasure) {
          const m = win.__reviewMeasure();
          setByVersion((prev) => ({ ...prev, [version]: { ...prev[version], [probeKey(p)]: m } }));
        }
      };
      const url = new URL(window.location.href);
      if (p.words === HEADLINE_TEXT.fallback) url.searchParams.delete(HEADLINE_TEXT.param);
      else url.searchParams.set(HEADLINE_TEXT.param, p.words);
      frame.src = url.toString();
    }
    return () => {
      cancelled = true;
    };
  }, [enabled, version]);
  return { frames, rows: byVersion[version] ?? {} };
}

export function ReviewPanel() {
  const dsize = useChoice(DSIZE);
  const dstart = useChoice(DSTART);
  const dtrack = useChoice(DTRACK);
  const dlh = useChoice(DLH);
  const headline = useChoice(HEADLINE_TEXT);
  const here = useHere();
  const details = useRef<HTMLDetailsElement>(null);
  const isTop = useSyncExternalStore(
    () => () => {},
    () => window.self === window.top,
    () => false,
  );
  const wide = useSyncExternalStore(
    (onChange) => {
      window.addEventListener("resize", onChange);
      return () => window.removeEventListener("resize", onChange);
    },
    () => window.innerWidth >= 768,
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

  const version = [dsize, dstart, dtrack, dlh].join("|");
  const probe = useProbe(isTop && wide && open, version);
  const phones = [360, 390, 600, 639].map((w) => `${fmt(sizeAt(w, dstart, dsize), 2)} at ${w}`).join(", ");
  const phonesNow = [390, 600].map((w) => fmt(sizeAt(w, "27.35", "29"), 2)).join(" and ");

  return (
    <>
      <details ref={details} aria-label="Review panel" className="review-panel fixed right-gutter z-10 max-md:left-gutter">
        <summary className="px-3 py-2 text-label text-ink max-md:px-2 max-md:py-1">
          <span className="md:hidden">Review</span>
          <span className="max-md:hidden">{SUMMARY}</span>
        </summary>
        <div className="flex flex-col gap-4 px-3 pb-3 max-md:gap-1 max-md:pb-2">
          {here ? (
            <p className="text-label text-ink max-md:hidden">
              Here, {here.width}px{here.width < 640 ? ", where these controls change only the top of the phone curve" : ""}
              {here.side ? ", side by side" : ", stacked"}. Headline {fmt(here.headlinePx, 2)}px, {here.tracking}em,{" "}
              {fmt(here.lineHeight, 2)} line height: {here.headlineLines} {here.headlineLines === 1 ? "line" : "lines"},{" "}
              {here.headlineHeight}px tall; {fmt(here.headlinePx / here.ledePx, 2)} times the subheading. Notes at{" "}
              {here.notesTop}px.
            </p>
          ) : null}

          <Section title="Headline words">
            <Group label="Words" name="Headline words" k={HEADLINE_TEXT} options={HEADLINE_TEXTS} current={headline} />
          </Section>

          {/* Under 640px these change only the phone curve's top, so a phone-sized panel leaves them out. */}
          <div className="max-sm:hidden">
            <Section title={TITLE}>
              <Group label="At 1280" short="1280" name={N_DSIZE} k={DSIZE} options={DSIZES} current={dsize} />
              <Group label="At 640" short="640" name={N_DSTART} k={DSTART} options={DSTARTS} current={dstart} />
              <Group label="Track" name={N_DTRACK} k={DTRACK} options={DTRACKS} current={dtrack} />
              <Group label="Line" name={N_DLH} k={DLH} options={DLHS} current={dlh} />
            </Section>
          </div>

          {isTop && wide ? (
            <Table
              caption={CAPTION}
              head={
                <>
                  <th scope="col" className={th}>
                    Width
                  </th>
                  <th scope="col" className={th}>
                    Size
                  </th>
                  <th scope="col" className={th}>
                    Line height
                  </th>
                  <th scope="col" className={th}>
                    Lines
                  </th>
                  <th scope="col" className={th}>
                    Height
                  </th>
                  <th scope="col" className={th}>
                    Ratio
                  </th>
                </>
              }
            >
              {WIDTHS.map((w) => {
                const f = probe.rows[probeKey({ w, words: "ferry" })];
                const m = probe.rows[probeKey({ w, words: "median" })];
                return (
                  <tr key={w}>
                    <th scope="row" className={th}>
                      {w}
                      {f?.side ? ", beside" : ""}
                    </th>
                    <td className={td(true)}>{f ? fmt(f.headlinePx, 2) : "…"}</td>
                    <td className={td(true)}>{f ? fmt(f.lineHeight, 2) : "…"}</td>
                    <td className={td(true)}>{f && m ? `${f.headlineLines} / ${m.headlineLines}` : "…"}</td>
                    <td className={td(true)}>{f && m ? `${f.headlineHeight} / ${m.headlineHeight}` : "…"}</td>
                    <td className={td(true)}>{f ? fmt(f.headlinePx / f.ledePx, 2) : "…"}</td>
                  </tr>
                );
              })}
            </Table>
          ) : null}
          <Note>
            Phones with this 640 size: {phones} (today {phonesNow} at 390 and 600). {NOTE}
          </Note>
        </div>
      </details>
      {isTop && wide && open
        ? PROBES.map((p) => (
            <iframe
              key={probeKey(p)}
              ref={(el) => {
                probe.frames.current[probeKey(p)] = el;
              }}
              title={`Measuring copy at ${p.w}, ${p.words}`}
              aria-hidden="true"
              tabIndex={-1}
              className="review-probe"
              style={{ width: p.w }}
            />
          ))
        : null}
    </>
  );
}
