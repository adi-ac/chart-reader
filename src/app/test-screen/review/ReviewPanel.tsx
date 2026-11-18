"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill in the header row's empty middle,
// closed until opened. The headline's, the wordmark's and the overline's letter spacing,
// with the headline's line breaks, the wordmark's width, and whether the page overline or a
// section header wraps or crowds its count, measured (./measured.ts) and live for the window
// as it is. The choices go into the URL; the inline script in page.tsx applies them before
// paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { type Here, measure } from "./measure";
import { HEADLINE, OVERLINE, OVERLINE_WIDTHS, WIDTHS, WORDMARK } from "./measured";
import { HEADLINE_TRACKS, HTRACK, KEYS, type Key, OTRACK, OVERLINE_TRACKS, type Option, WORDMARK_TRACKS, WTRACK } from "./options";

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

function Table({ caption, head, children }: { caption: string; head: ReactNode; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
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

const cols = (first: string, widths: number[]) => (
  <>
    <th scope="col" className={th}>
      {first}
    </th>
    {widths.map((x) => (
      <th key={x} scope="col" className={th}>
        {x}
      </th>
    ))}
  </>
);

export function ReviewPanel() {
  const htrack = useChoice(HTRACK);
  const wtrack = useChoice(WTRACK);
  const otrack = useChoice(OTRACK);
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
          Review: headline {label(HEADLINE_TRACKS, htrack)}, wordmark {label(WORDMARK_TRACKS, wtrack)}, overline{" "}
          {label(OVERLINE_TRACKS, otrack)}
        </span>
      </summary>
      <div className="flex flex-col gap-4 px-3 pb-3">
        {here ? (
          <p className="text-label text-ink">
            Here, {here.width}px, {here.side ? "side by side" : "stacked"}. Headline {here.headline.length} lines, widest{" "}
            {Math.max(...here.headline.map((l) => l.width))}px. Wordmark {here.wordmark}px. Overline {here.overline.length}{" "}
            {here.overline.length === 1 ? "line" : "lines"}. Section headers:{" "}
            {here.sections
              .map((s) => `${s.title.length > 1 ? `title on ${s.title.length} lines, ` : ""}${s.gap}px to the count`)
              .join("; ")}
            .
          </p>
        ) : null}

        <Section title="Headline letter spacing">
          <Group label="Tracking" name="Headline letter spacing" k={HTRACK} options={HEADLINE_TRACKS} current={htrack} />
          {hasData ? (
            <Table caption="The ferry headline's lines and widest line, by window width. * breaks differently from now." head={cols("Preset", WIDTHS)}>
              {HEADLINE_TRACKS.map((t) => (
                <tr key={t.id}>
                  <th scope="row" className={th}>
                    {t.label}
                  </th>
                  {WIDTHS.map((x) => {
                    const m = HEADLINE[t.id]?.[x];
                    return (
                      <td key={x} className={td(t.id === htrack)}>
                        {m ? `${m.breaks.length}${same(m.breaks, HEADLINE[HTRACK.fallback]?.[x]?.breaks) ? "" : "*"} ${m.widest}` : "–"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </Table>
          ) : null}
        </Section>

        <Section title="Wordmark letter spacing">
          <Group label="Tracking" name="Wordmark letter spacing" k={WTRACK} options={WORDMARK_TRACKS} current={wtrack} />
          {hasData ? (
            <Table caption="The wordmark's width, the same at every window width" head={WORDMARK_TRACKS.map((t) => (
              <th key={t.id} scope="col" className={th}>
                {t.label}
              </th>
            ))}>
              <tr>
                {WORDMARK_TRACKS.map((t) => (
                  <td key={t.id} className={td(t.id === wtrack)}>
                    {WORDMARK[t.id]}
                  </td>
                ))}
              </tr>
            </Table>
          ) : null}
        </Section>

        <Section title="Overline letter spacing">
          <Group label="Tracking" name="Overline letter spacing" k={OTRACK} options={OVERLINE_TRACKS} current={otrack} />
          {hasData ? (
            <Table
              caption="The page overline's lines, then the space from each section header's title to its count, in px. ! a title or count wraps."
              head={cols("Preset", OVERLINE_WIDTHS)}
            >
              {OVERLINE_TRACKS.map((t) => (
                <tr key={t.id}>
                  <th scope="row" className={th}>
                    {t.label}
                  </th>
                  {OVERLINE_WIDTHS.map((x) => {
                    const m = OVERLINE[t.id]?.[x];
                    const wraps = m?.sections.some((s) => s.title > 1 || s.count > 1);
                    return (
                      <td key={x} className={td(t.id === otrack)}>
                        {m ? `${m.page} · ${m.sections.map((s) => s.gap).join("/")}${wraps ? "!" : ""}` : "–"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </Table>
          ) : null}
          <Note>
            The overline role sets the line above the headline and both section headers (&quot;What it shows&quot;, &quot;What it
            can&apos;t tell you&quot;), so a preset changes all three. The header keeps at least 12px between a title and its count.
          </Note>
        </Section>
      </div>
    </details>
  );
}
