"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill in the header row's empty middle,
// closed until opened. The subheading's and the body's letter spacing, with where the
// subheading's first line breaks and how far it reaches past the headline, the notes'
// characters a line, and which line breaks move, measured (./measured.ts) and live for the
// window as it is. The choices go into the URL; the inline script in page.tsx applies them
// before paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { type Here, measure, perLine } from "./measure";
import { BODY, HEADLINE_WIDEST, LEDE, LEDE_WIDTHS, NOTE_WIDTHS } from "./measured";
import { BTRACK, KEYS, type Key, LTRACK, type Option, TRACKS } from "./options";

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

// Copy that names sizes in words, not a style.
// design-lint-allow: panel copy, not a style
const LEDE_TITLE = "Subheading letter spacing (17px, 0em now)";
// design-lint-allow: panel copy, not a style
const BODY_TITLE = "Body letter spacing (16px, 0em now)";

const same = (a: string[] | undefined, b: string[] | undefined) => !!a && !!b && a.join("|") === b.join("|");
// "…over the": the last two words of a line.
const tail = (text: string) => `…${text.split(" ").slice(-2).join(" ")}`;
// How far one line reaches past another: +12 past it, −40 short.
const reach = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `\u2212${-n}` : "0");
const widest = (ls: { width: number }[]) => Math.max(0, ...ls.map((l) => l.width));

export function ReviewPanel() {
  const ltrack = useChoice(LTRACK);
  const btrack = useChoice(BTRACK);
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

  const hasData = Object.keys(LEDE).length > 0;
  const label = (id: string) => TRACKS.find((o) => o.id === id)!.label;
  const sideWidths = LEDE_WIDTHS.filter((x) => x >= 1024);
  const stackedWidths = LEDE_WIDTHS.filter((x) => x < 1024);
  const here1 = here ? perLine(here.notes) : null;

  return (
    <details
      ref={details}
      aria-label="Review panel"
      className="review-panel fixed top-gutter right-gutter z-10 max-md:left-gutter md:top-auto md:bottom-gutter"
    >
      <summary className="px-3 py-2 text-label text-ink max-md:px-2">
        <span className="md:hidden">Review</span>
        <span className="max-md:hidden">
          Review: subheading {label(ltrack)}, body {label(btrack)}
        </span>
      </summary>
      <div className="flex flex-col gap-4 px-3 pb-3">
        {here ? (
          <p className="text-label text-ink">
            Here, {here.width}px, {here.side ? "side by side" : "stacked"}. Subheading {here.lede.length}{" "}
            {here.lede.length === 1 ? "line" : "lines"}, the first ending “{here.lede[0] ? tail(here.lede[0].text) : ""}”,{" "}
            {reach(widest(here.lede) - widest(here.headline))}px against the headline&apos;s widest line. Notes{" "}
            {here1 ? `${here1.min}–${here1.max}` : "–"} characters a full line, {here.notes.reduce((n, l) => n + l.length, 0)} lines in
            all.
          </p>
        ) : null}

        <Section title={LEDE_TITLE}>
          <Group label="Tracking" name="Subheading letter spacing" k={LTRACK} options={TRACKS} current={ltrack} />
          {hasData ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <caption className="pb-1 text-start text-label text-ink-muted">
                  Beside the chart: where the first line breaks and how far the widest line reaches past the headline&apos;s. Stacked:
                  lines. * breaks differently from 0em.
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className={th}>
                      Preset
                    </th>
                    {[...sideWidths, ...stackedWidths].map((x) => (
                      <th key={x} scope="col" className={th}>
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TRACKS.map((t) => (
                    <tr key={t.id}>
                      <th scope="row" className={th}>
                        {t.label}
                      </th>
                      {sideWidths.map((x) => {
                        const m = LEDE[t.id]?.[x];
                        const moved = !same(m?.breaks, LEDE[LTRACK.fallback]?.[x]?.breaks);
                        return (
                          <td key={x} className={td(t.id === ltrack)}>
                            {m ? `${tail(m.breaks[0])} ${reach(m.widest - HEADLINE_WIDEST[x])}${moved ? "*" : ""}` : "–"}
                          </td>
                        );
                      })}
                      {stackedWidths.map((x) => {
                        const m = LEDE[t.id]?.[x];
                        const moved = !same(m?.breaks, LEDE[LTRACK.fallback]?.[x]?.breaks);
                        return (
                          <td key={x} className={td(t.id === ltrack)}>
                            {m ? `${m.breaks.length}${moved ? "*" : ""}` : "–"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </Section>

        <Section title={BODY_TITLE}>
          <Group label="Tracking" name="Body letter spacing" k={BTRACK} options={TRACKS} current={btrack} />
          {hasData ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <caption className="pb-1 text-start text-label text-ink-muted">
                  The notes: characters a full line, then lines in all. *n: n of the 9 notes break differently from 0em.
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className={th}>
                      Preset
                    </th>
                    {NOTE_WIDTHS.map((x) => (
                      <th key={x} scope="col" className={th}>
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TRACKS.map((t) => (
                    <tr key={t.id}>
                      <th scope="row" className={th}>
                        {t.label}
                      </th>
                      {NOTE_WIDTHS.map((x) => {
                        const m = BODY[t.id]?.[x];
                        return (
                          <td key={x} className={td(t.id === btrack)}>
                            {m ? `${m.min}–${m.max} · ${m.lines}${m.rebroken ? ` *${m.rebroken}` : ""}` : "–"}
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
            Each −0.0025em is 0.04px a letter at 16px: about 2.5px across a 62-character line. Tight tracking can read heavier on
            the dark page; compare with the theme switch.
          </Note>
        </Section>
      </div>
    </details>
  );
}
