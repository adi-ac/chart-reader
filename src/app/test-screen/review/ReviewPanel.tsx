"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill in the header row's empty middle,
// closed until opened, at the bottom on phones too. The headline's size and line height in two
// groups, desktop and tablet (640px and up) and phones (under 640px), with its lines and
// height for the ferry headline and a real one and the subheading's reach past it, measured
// (./measured.ts) and live for the window as it is; and the headline's words, to try real
// ones. The choices go into the URL; the inline script
// in page.tsx applies them before paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { dropFinalPeriod } from "@/components/ui/headline";
import { type Here, measure } from "./measure";
import { HEADLINE, WIDTHS } from "./measured";
import { DLH, DLHS, DSIZE, DSIZES, HEADLINE_TEXT, HEADLINE_TEXTS, KEYS, type Key, MLH, MLHS, MSIZE, MSIZES, type Option, sizeAt } from "./options";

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
const DESKTOP_TITLE = "Desktop and tablet, 640px and up";
// design-lint-allow: panel copy, not a style
const PHONE_TITLE = "Phones, under 640px";
// design-lint-allow: panel copy, not a style
const SIZE_NOTE = "The size runs from the phone size at a 360px window to the desktop size at 1280px, so either end moves the sizes in between.";

// The measured row for a width: under 640px the phone line height applies, from 640px the
// desktop one; both size ends apply everywhere.
const keyFor = (x: number, c: { msize: string; dsize: string; mlh: string; dlh: string }) =>
  `${c.msize}-${c.dsize}-${x < 640 ? c.mlh : c.dlh}`;
const fmt = (n: number) => `${Math.round(n * 10) / 10}`;
const reach = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `\u2212${-n}` : "0");

export function ReviewPanel() {
  const dsize = useChoice(DSIZE);
  const dlh = useChoice(DLH);
  const msize = useChoice(MSIZE);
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
  const choice = { msize, dsize, mlh, dlh };
  const sizes = [640, 768, 1024, 1264].map((x) => `${x}: ${fmt(sizeAt(x, Number(msize), Number(dsize)))}`);

  return (
    <details
      ref={details}
      aria-label="Review panel"
      className="review-panel fixed right-gutter z-10 max-md:left-gutter"
    >
      <summary className="px-3 py-2 text-label text-ink max-md:px-2 max-md:py-1">
        <span className="md:hidden">Review</span>
        <span className="max-md:hidden">
          Review: headline {dsize}px at {dlh} from 640, {msize}px at {mlh} under 640, {headline} headline
        </span>
      </summary>
      <div className="flex flex-col gap-4 px-3 pb-3 max-md:gap-1 max-md:pb-2">
        {here ? (
          <p className="text-label text-ink max-md:hidden">
            Here, {here.width}px, {here.side ? "side by side" : "stacked"}. Headline {here.headlinePx}px on a {here.lineHeightPx}px
            line, {here.headline.length} {here.headline.length === 1 ? "line" : "lines"}, {here.headlineHeight}px tall
            {here.side
              ? `; the subheading reaches ${reach(here.ledeWidest - Math.max(...here.headline.map((l) => l.width)))}px past it`
              : ""}
            .
          </p>
        ) : null}

        <Section title="Headline words">
          <Group label="Words" name="Headline words" k={HEADLINE_TEXT} options={HEADLINE_TEXTS} current={headline} />
        </Section>

        <Section title={DESKTOP_TITLE} className="max-sm:hidden">
          <Group label="Size" name="Desktop headline size" k={DSIZE} options={DSIZES} current={dsize} />
          <Group label="Line" name="Desktop headline line height" k={DLH} options={DLHS} current={dlh} />
        </Section>

        <Section title={PHONE_TITLE} className="sm:max-md:hidden">
          <Group label="Size" name="Phone headline size" k={MSIZE} options={MSIZES} current={msize} />
          <Group label="Line" name="Phone headline line height" k={MLH} options={MLHS} current={mlh} />
        </Section>

        {hasData ? (
          <Table
            caption="This combination: the headline's size, then lines and height for the ferry and median headlines, and how far the subheading reaches past the headline beside the chart, in px"
            head={
              <>
                <th scope="col" className={th}>
                  Width
                </th>
                <th scope="col" className={th}>
                  Size
                </th>
                <th scope="col" className={th}>
                  Ferry
                </th>
                <th scope="col" className={th}>
                  Median
                </th>
                <th scope="col" className={th}>
                  Reach
                </th>
              </>
            }
          >
            {WIDTHS.map((x) => {
              const f = HEADLINE.ferry?.[keyFor(x, choice)]?.[x];
              const m = HEADLINE.median?.[keyFor(x, choice)]?.[x];
              return (
                <tr key={x}>
                  <th scope="row" className={th}>
                    {x}
                  </th>
                  <td className={td(true)}>{fmt(sizeAt(x, Number(msize), Number(dsize)))}</td>
                  <td className={td(true)}>{f ? `${f.lines} · ${f.height}` : "–"}</td>
                  <td className={td(true)}>{m ? `${m.lines} · ${m.height}` : "–"}</td>
                  <td className={td(true)}>
                    {f?.reach != null && m?.reach != null ? `${reach(f.reach)} / ${reach(m.reach)}` : "stacked"}
                  </td>
                </tr>
              );
            })}
          </Table>
        ) : null}
        <Note>
          Sizes at {sizes.join(", ")}. {SIZE_NOTE}
        </Note>
      </div>
    </details>
  );
}
