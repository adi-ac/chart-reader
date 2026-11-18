"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill in the header row's empty middle,
// closed until opened. Three
// sets of choices (the headline and body type, where the header goes side by side, the
// action buttons' height on phones), each with what it does to the page: measured tables
// from ./measured.ts and a live line for the window as it is. The choices go into the URL;
// the inline script in page.tsx applies them before paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { type Here, measure } from "./measure";
import { BAR, BODY, BODY_WIDTHS, CHART_SIDE, HEADLINE, SIDE_WIDTHS, STACKED_WIDTHS } from "./measured";
import {
  ACTION,
  ACTION_HEIGHTS,
  BODY_SIZES,
  BODY_WEIGHTS,
  BSIZE,
  BWEIGHT,
  HEADLINE_SIZES,
  HEADLINE_TEXT,
  HEADLINE_TEXTS,
  HEADLINE_WEIGHTS,
  HSIZE,
  HWEIGHT,
  KEYS,
  type Key,
  type Option,
  SIDE,
  SIDE_BREAKPOINTS,
} from "./options";

// Copy that names widths in words, not a style.
// design-lint-allow: panel copy, not a style
const PHONE_TITLE = "3. Phone action buttons, under 640px";
// design-lint-allow: panel copy, not a style
const BAR_CAPTION = "The action bar under 640px: 1px line, 20px, two buttons 8px apart, 20px";

// The stacked columns the panel shows: the widths under review below 1280px. measured.ts
// also has 1120 and 1200; each matches 1024 or 1264 for every combination measured.
const STACKED_SHOWN = STACKED_WIDTHS.filter((w) => w !== 1120 && w !== 1200);

// More lines than this beside the chart and the headline is cramped (Adi's line).
const CRAMPED = 4;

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

const th = "pe-2 text-start text-label text-ink-muted last:pe-0";
const td = (on: boolean) => `whitespace-nowrap pe-2 text-label nums-tabular last:pe-0 ${on ? "text-ink" : "text-ink-muted"}`;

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

// A note under a table, as wide as the table above it, whatever its words.
function Note({ children }: { children: ReactNode }) {
  return <p className="text-label text-ink-muted">{children}</p>;
}

export function ReviewPanel() {
  const hsize = useChoice(HSIZE);
  const hweight = useChoice(HWEIGHT);
  const bsize = useChoice(BSIZE);
  const bweight = useChoice(BWEIGHT);
  const side = useChoice(SIDE);
  const action = useChoice(ACTION);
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

  const sideFrom = Number(side);
  const sizeLabel = HEADLINE_SIZES.find((s) => s.id === hsize)!.label;
  const hasData = Object.keys(HEADLINE).length > 0;

  return (
    <details
      ref={details}
      aria-label="Review panel"
      className="review-panel fixed top-gutter right-gutter z-10 max-md:left-gutter md:top-auto md:bottom-gutter"
    >
      <summary className="px-3 py-2 text-label text-ink max-md:px-2">
        <span className="md:hidden">Review</span>
        <span className="max-md:hidden">
          Review: {headline} headline, {sizeLabel} at {hweight}, body {bsize}px at {bweight}, side from {side}, phone buttons {action}px
        </span>
      </summary>
      <div className="flex flex-col gap-4 px-3 pb-3">
        {here ? (
          <p className="text-label text-ink">
            Here, {here.width}px: {here.side ? "side by side" : "stacked"}. Headline {here.headlinePx}px, {here.headlineLines}{" "}
            {here.headlineLines === 1 ? "line" : "lines"}. Chart {here.chartWidth}px. Notes {here.noteWidth}px of text
            {here.perLine ? `, ${here.perLine.min}–${here.perLine.max} characters a full line` : ""}. Action bar {here.barHeight}px
            tall.
          </p>
        ) : null}

        <Section title="1. Headline and body">
          <Group label="Words" name="Headline words" k={HEADLINE_TEXT} options={HEADLINE_TEXTS} current={headline} />
          <Group label="Headline" name="Headline size" k={HSIZE} options={HEADLINE_SIZES} current={hsize} />
          <Group label="Weight" name="Headline weight" k={HWEIGHT} options={HEADLINE_WEIGHTS} current={hweight} />
          {hasData ? (
            <Table caption={`Headline lines (${HEADLINE_TEXTS.find((t) => t.id === headline)!.label} characters) at ${sizeLabel}, by weight and window width`}>
              <thead>
                <tr>
                  <td />
                  <th scope="colgroup" colSpan={STACKED_SHOWN.length} className={th}>
                    Stacked
                  </th>
                  <th scope="colgroup" colSpan={SIDE_WIDTHS.length} className={th}>
                    Side by side
                  </th>
                </tr>
                <tr>
                  <th scope="col" className={th}>
                    Weight
                  </th>
                  {[...STACKED_SHOWN, ...SIDE_WIDTHS].map((w, i) => (
                    <th key={i} scope="col" className={th}>
                      {w}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HEADLINE_WEIGHTS.map((w) => {
                  const m = HEADLINE[`${headline}-${hsize}-${w.id}`];
                  const row = w.id === hweight;
                  return (
                    <tr key={w.id}>
                      <th scope="row" className={th}>
                        {w.id}
                      </th>
                      {STACKED_SHOWN.map((x) => (
                        // A stacked width at or past the side breakpoint never shows stacked.
                        <td key={`s${x}`} className={td(row && x < sideFrom)}>
                          {x < sideFrom ? m?.stacked[x] : "·"}
                        </td>
                      ))}
                      {SIDE_WIDTHS.map((x) => (
                        <td key={`d${x}`} className={td(row && x >= sideFrom)}>
                          {x >= sideFrom ? `${m?.side[x]}${(m?.side[x] ?? 0) > CRAMPED ? "!" : ""}` : "·"}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          ) : null}
          <Note>· is a width this side breakpoint doesn&apos;t show in that layout. ! is more than {CRAMPED} lines beside the chart.</Note>

          <Group label="Body" name="Body size" k={BSIZE} options={BODY_SIZES} current={bsize} />
          <Group label="Weight" name="Body weight" k={BWEIGHT} options={BODY_WEIGHTS} current={bweight} />
          {hasData ? (
            <Table caption={`Characters a full line in the notes at ${bsize}px, by weight and window width`}>
              <thead>
                <tr>
                  <th scope="col" className={th}>
                    Weight
                  </th>
                  {BODY_WIDTHS.map((w) => (
                    <th key={w} scope="col" className={th}>
                      {w}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BODY_WEIGHTS.map((w) => {
                  const m = BODY[`${bsize}-${w.id}`];
                  return (
                    <tr key={w.id}>
                      <th scope="row" className={th}>
                        {w.id}
                      </th>
                      {BODY_WIDTHS.map((x) => (
                        <td key={x} className={td(w.id === bweight)}>
                          {m?.[x] ? `${m[x][0]}–${m[x][1]}` : "–"}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          ) : null}
          <Note>
            Weight changes no color: body ink is 16.97:1 and Lc 101.5 on the page in light mode, 15.87:1 and Lc 95.3 in dark, against
            4.5:1 and Lc 60 required. Thinner strokes do read lighter, so 340 is the faintest on screen. Both sizes meet the 16px floor;
            weight doesn&apos;t touch it. The subheading stays 17px at 360.
          </Note>
        </Section>

        <Section title="2. Side by side from">
          <Group label="Width" name="Side by side from" k={SIDE} options={SIDE_BREAKPOINTS} current={side} />
          {hasData ? (
            <Table caption={`At each breakpoint's own width: the chart, and the headline's lines (${HEADLINE_TEXTS.find((t) => t.id === headline)!.label} characters) at ${hweight}, by size`}>
              <thead>
                <tr>
                  <th scope="col" className={th}>
                    From
                  </th>
                  <th scope="col" className={th}>
                    Chart
                  </th>
                  {HEADLINE_SIZES.map((s) => (
                    <th key={s.id} scope="col" className={th}>
                      {s.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SIDE_BREAKPOINTS.map((b) => {
                  const x = Number(b.id);
                  return (
                    <tr key={b.id}>
                      <th scope="row" className={th}>
                        {b.id}
                      </th>
                      <td className={td(b.id === side)}>{CHART_SIDE[x]}</td>
                      {HEADLINE_SIZES.map((s) => {
                        const n = HEADLINE[`${headline}-${s.id}-${hweight}`]?.side[x] ?? 0;
                        return (
                          <td key={s.id} className={td(b.id === side && s.id === hsize)}>
                            {n}
                            {n > CRAMPED ? "!" : ""}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          ) : null}
          <Note>Stacked, the chart stays up to 560px. Side by side it fills the right column, (window − 96) ÷ 2.</Note>
        </Section>

        <Section title={PHONE_TITLE}>
          <Group label="Height" name="Phone button height" k={ACTION} options={ACTION_HEIGHTS} current={action} />
          {hasData ? (
            <Table caption={BAR_CAPTION}>
              <thead>
                <tr>
                  <th scope="col" className={th}>
                    Button
                  </th>
                  {ACTION_HEIGHTS.map((h) => (
                    <th key={h.id} scope="col" className={th}>
                      {h.id}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className={th}>
                    Bar
                  </th>
                  {ACTION_HEIGHTS.map((h) => (
                    <td key={h.id} className={td(h.id === action)}>
                      {BAR[h.id]}
                    </td>
                  ))}
                </tr>
              </tbody>
            </Table>
          ) : null}
          <Note>From 640px the buttons stay 38px in one row, and the bar 79px. The label stays 14px.</Note>
        </Section>
      </div>
    </details>
  );
}
