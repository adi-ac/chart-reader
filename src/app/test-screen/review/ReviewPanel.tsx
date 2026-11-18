"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill in the header row's empty middle,
// closed until opened. The subheading's size and weight, with where its first line breaks
// and how far it reaches against the headline (38/27 at 500) in both layouts, measured
// (./measured.ts) and live for the window as it is; and the headline's words, to try real
// headlines. The choices go into the URL; the inline script in page.tsx applies them before
// paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { type Here, measure } from "./measure";
import { HEADLINE, LEDE, SIDE_WIDTHS, STACKED_WIDTHS } from "./measured";
import { HEADLINE_TEXT, HEADLINE_TEXTS, KEYS, type Key, LEDE_SIZES, LEDE_WEIGHTS, LSIZE, LWEIGHT, type Option } from "./options";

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

function Table({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <caption className="pb-1 text-start text-label text-ink-muted">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="text-label text-ink-muted">{children}</p>;
}

// The stacked widths the panel shows. measured.ts also has 640, which reads like 768.
const STACKED_SHOWN = STACKED_WIDTHS.filter((w) => w !== 640);

// "…over the": the last two words of a line.
const tail = (text: string) => `…${text.split(" ").slice(-2).join(" ")}`;
// How far the subheading's widest line reaches past the headline's: +12 past it, −40 short.
const reach = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");

export function ReviewPanel() {
  const lsize = useChoice(LSIZE);
  const lweight = useChoice(LWEIGHT);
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
  // node's words here leaves the rest of the h1 to React.
  useEffect(() => {
    const h1 = document.querySelector("h1");
    if (!h1) return;
    const ferry = h1.dataset.reviewFerry ?? h1.textContent ?? "";
    h1.dataset.reviewFerry = ferry;
    h1.textContent = HEADLINE_TEXTS.find((t) => t.id === headline)?.text ?? ferry;
    window.dispatchEvent(new Event("resize"));
  }, [headline]);

  const words = HEADLINE_TEXTS.find((t) => t.id === headline)!.label;
  const hasData = Object.keys(LEDE).length > 0;
  const widest = (ls: { width: number }[]) => Math.max(0, ...ls.map((l) => l.width));

  const rows = (widths: number[], cell: (x: number, m: { first: string; lines: number; widest: number }) => string) =>
    LEDE_WEIGHTS.map((w) => {
      const m = LEDE[`${lsize}-${w.id}`];
      return (
        <tr key={w.id}>
          <th scope="row" className={th}>
            {w.id}
          </th>
          {widths.map((x) => (
            <td key={x} className={td(w.id === lweight)}>
              {m?.[x] ? cell(x, m[x]) : "–"}
            </td>
          ))}
        </tr>
      );
    });

  const head = (first: string, widths: number[]) => (
    <thead>
      <tr>
        <th scope="col" className={th}>
          {first}
        </th>
        {widths.map((x) => (
          <th key={x} scope="col" className={th}>
            {x}
          </th>
        ))}
      </tr>
    </thead>
  );

  return (
    <details
      ref={details}
      aria-label="Review panel"
      className="review-panel fixed top-gutter right-gutter z-10 max-md:left-gutter md:top-auto md:bottom-gutter"
    >
      <summary className="px-3 py-2 text-label text-ink max-md:px-2">
        <span className="md:hidden">Review</span>
        <span className="max-md:hidden">
          Review: subheading {lsize}px at {lweight}, {headline} headline
        </span>
      </summary>
      <div className="flex flex-col gap-4 px-3 pb-3">
        {here ? (
          <p className="text-label text-ink">
            Here, {here.width}px, {here.side ? "side by side" : "stacked"}. Headline {here.headlinePx}px at 500,{" "}
            {here.headline.length} {here.headline.length === 1 ? "line" : "lines"}, widest {widest(here.headline)}px. Subheading{" "}
            {here.ledePx}px at {lweight}, {here.lede.length} {here.lede.length === 1 ? "line" : "lines"}, the first ending “
            {here.lede[0] ? tail(here.lede[0].text) : ""}”, widest {widest(here.lede)}px:{" "}
            {reach(widest(here.lede) - widest(here.headline))}px against the headline.
          </p>
        ) : null}

        <Section title="Headline words">
          <Group label="Words" name="Headline words" k={HEADLINE_TEXT} options={HEADLINE_TEXTS} current={headline} />
          <Note>Real headlines, from the eval runs, wrap far longer than the ferry&apos;s (gaps.md).</Note>
        </Section>

        <Section title="Subheading">
          <Group label="Size" name="Subheading size" k={LSIZE} options={LEDE_SIZES} current={lsize} />
          <Group label="Weight" name="Subheading weight" k={LWEIGHT} options={LEDE_WEIGHTS} current={lweight} />
          {hasData ? (
            <>
              <Table caption={`Beside the chart, at ${lsize}px: where the first line breaks, and the widest line against the headline's (${words} characters)`}>
                {head("Weight", SIDE_WIDTHS)}
                <tbody>
                  {rows(SIDE_WIDTHS, (x, m) => `${tail(m.first)} ${reach(m.widest - (HEADLINE[headline]?.[x]?.widest ?? 0))}`)}
                </tbody>
              </Table>
              <Table caption={`Stacked, at ${lsize}px: lines, where the first breaks, and the widest line against the headline's`}>
                {head("Weight", STACKED_SHOWN)}
                <tbody>
                  {rows(STACKED_SHOWN, (x, m) => `${m.lines} ${tail(m.first)} ${reach(m.widest - (HEADLINE[headline]?.[x]?.widest ?? 0))}`)}
                </tbody>
              </Table>
            </>
          ) : null}
          <Note>
            + is how far past the headline&apos;s widest line the subheading&apos;s widest reaches, in px; − is how far short. Stacked,
            on a phone both fill the column, so the two read as one block; from 768px the subheading holds to 620px and the
            headline to 900px.
          </Note>
          <Note>
            Against the headline (38px at 1280 and up, 27px at 360; weight 500, in Stack Sans Headline): at 16px the headline is
            2.38 times the subheading on a desktop and 1.69 on a phone; at 17px 2.24 and 1.59; at 18px 2.11 and 1.50. At 16px the
            subheading is the body&apos;s size, so only its color and measure set it apart (type.md). Weight changes no color: the
            subheading&apos;s ink-muted is 5.28:1 and Lc 74.5 on the page in light mode, 9.44:1 and Lc 63.7 in dark, against 4.5:1
            and Lc 60. Thinner strokes read lighter, so 340 in dark mode is the faintest. 16px meets the floor.
          </Note>
        </Section>
      </div>
    </details>
  );
}
