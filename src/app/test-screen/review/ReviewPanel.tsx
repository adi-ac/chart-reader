"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill at the bottom, closed until opened.
// Tablet and desktop only (640px and up): the side-by-side breakpoint, the headline's
// tracking, size and line height, and the subheading's tracking, size and line height or the
// body's values; phones don't change. The readout measures the current combination live, in
// four hidden copies of the page at 768, 1024, 1264 and 1440. The choices go into the URL; the
// inline script in page.tsx applies them before paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { dropFinalPeriod } from "@/components/ui/headline";
import { type Here, measure } from "./measure";
import { SIDE_TABLE } from "./measured";
import {
  DLH,
  DLHS,
  DSIZE,
  DSIZES,
  DTRACK,
  DTRACKS,
  HEADLINE_TEXT,
  HEADLINE_TEXTS,
  KEYS,
  type Key,
  LBODY,
  LBODY_KEY,
  LLH,
  LLHS,
  LSIZE,
  LSIZES,
  LTRACK,
  LTRACKS,
  type Option,
  SIDE,
  SIDES,
  headlineSizeAt,
} from "./options";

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

function Group({ label, name, k, options, current, disabled = false }: { label: string; name: string; k: Key; options: readonly Option[]; current: string; disabled?: boolean }) {
  return (
    // On a phone: no row label, short words, and one row that scrolls sideways if it must.
    <div role="group" aria-label={name} className="flex flex-wrap items-center gap-1 max-md:shrink-0 max-md:flex-nowrap">
      <span aria-hidden="true" className="w-16 shrink-0 text-label text-ink-muted max-md:w-auto max-md:pe-1">
        {label}
      </span>
      {options.map((o) => {
        const on = o.id === current;
        return (
          <Button key={o.id} variant={on ? "secondary" : "text"} aria-pressed={on} disabled={disabled} onClick={() => choose(k, o.id)}>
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
const TITLE_SIDE = "Side by side from (now 1024px)";
// design-lint-allow: panel copy, not a style
const TITLE_HEAD = "Headline, 640px and up";
// design-lint-allow: panel copy, not a style
const TITLE_LEDE = "Subheading, 640px and up";
// design-lint-allow: panel copy, not a style
const NOTE = "Phones (under 640px) don't change. The headline's size runs from 27.35px at 640 (where the phone curve ends) to the picked size at 1280. Match body: the body role's 16px, 360, -0.0075em and 1.75. Measured live in hidden copies of the page.";

// design-lint-allow: panel copy, not a style
const N_DTRACK = "Headline letter spacing from 640px";
// design-lint-allow: panel copy, not a style
const N_DSIZE = "Headline size at 1280px";
// design-lint-allow: panel copy, not a style
const N_DLH = "Headline line height from 640px";
// design-lint-allow: panel copy, not a style
const N_LTRACK = "Subheading letter spacing from 640px";
// design-lint-allow: panel copy, not a style
const N_LSIZE = "Subheading size from 640px";
// design-lint-allow: panel copy, not a style
const N_LLH = "Subheading line height from 640px";

const PROBE_WIDTHS = [768, 1024, 1264, 1440];
const fmt = (n: number) => `${Math.round(n * 10) / 10}`;

// The readout: the page at four widths, each in a hidden iframe of the same URL, measured once
// it has loaded, its fonts are in and its own panel has applied the choices. Only the top page
// runs it, so a copy never opens copies of its own.
function useProbe(enabled: boolean, version: string) {
  const frames = useRef<(HTMLIFrameElement | null)[]>([]);
  // Keyed by the combination, so a new one starts empty without a reset.
  const [byVersion, setByVersion] = useState<Record<string, Record<number, Here>>>({});
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    PROBE_WIDTHS.forEach((w, i) => {
      const frame = frames.current[i];
      if (!frame) return;
      frame.onload = async () => {
        const win = frame.contentWindow as (Window & { __reviewMeasure?: typeof measure }) | null;
        if (!win) return;
        for (let tries = 0; tries < 50 && !win.__reviewMeasure; tries++) await new Promise((r) => setTimeout(r, 100));
        await win.document.fonts.ready;
        await new Promise((r) => setTimeout(r, 300));
        if (!cancelled && win.__reviewMeasure) {
          const m = win.__reviewMeasure();
          setByVersion((prev) => ({ ...prev, [version]: { ...prev[version], [w]: m } }));
        }
      };
      frame.src = window.location.href;
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, version]);
  return { frames, rows: byVersion[version] ?? {} };
}

export function ReviewPanel() {
  const side = useChoice(SIDE);
  const dtrack = useChoice(DTRACK);
  const dsize = useChoice(DSIZE);
  const dlh = useChoice(DLH);
  const lbody = useChoice(LBODY_KEY);
  const ltrack = useChoice(LTRACK);
  const lsize = useChoice(LSIZE);
  const llh = useChoice(LLH);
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

  const version = [side, dtrack, dsize, dlh, lbody, ltrack, lsize, llh, headline].join("|");
  const probe = useProbe(isTop && wide && open, version);
  const bodyOn = lbody === "on";

  return (
    <>
      <details ref={details} aria-label="Review panel" className="review-panel fixed right-gutter z-10 max-md:left-gutter">
        <summary className="px-3 py-2 text-label text-ink max-md:px-2 max-md:py-1">
          <span className="md:hidden">Review</span>
          <span className="max-md:hidden">Review, 640px and up: side by side from {side}, headline and subheading</span>
        </summary>
        <div className="flex flex-col gap-4 px-3 pb-3 max-md:gap-1 max-md:pb-2">
          {here ? (
            <p className="text-label text-ink max-md:hidden">
              Here, {here.width}px{here.width < 640 ? ", where these controls change nothing" : ""}
              {here.side ? ", side by side" : ", stacked"}. Headline {here.headlinePx}px, {here.headlineLines}{" "}
              {here.headlineLines === 1 ? "line" : "lines"}, {here.headlineHeight}px tall. Subheading {here.ledeChars.length}{" "}
              {here.ledeChars.length === 1 ? "line" : "lines"} ({here.ledeChars.join("/")} characters). Notes start at{" "}
              {here.notesTop}px.
            </p>
          ) : null}

          <Section title="Headline words">
            <Group label="Words" name="Headline words" k={HEADLINE_TEXT} options={HEADLINE_TEXTS} current={headline} />
          </Section>

          <Section title={TITLE_SIDE} className="max-sm:hidden">
            <Group label="From" name="Side by side from" k={SIDE} options={SIDES} current={side} />
          </Section>
          {Object.keys(SIDE_TABLE).length ? (
            <Table
              caption="At each breakpoint's own width, at today's type: the chart's width and the headline's lines, ferry / median"
              head={
                <>
                  <th scope="col" className={th}>
                    From
                  </th>
                  {SIDES.map((o) => (
                    <th key={o.id} scope="col" className={th}>
                      {o.id}
                    </th>
                  ))}
                </>
              }
            >
              <tr>
                <th scope="row" className={th}>
                  Chart
                </th>
                {SIDES.map((o) => (
                  <td key={o.id} className={td(o.id === side)}>
                    {SIDE_TABLE[o.id]?.chart}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className={th}>
                  Lines
                </th>
                {SIDES.map((o) => (
                  <td key={o.id} className={td(o.id === side)}>
                    {SIDE_TABLE[o.id] ? `${SIDE_TABLE[o.id].ferry} / ${SIDE_TABLE[o.id].median}` : "–"}
                  </td>
                ))}
              </tr>
            </Table>
          ) : null}

          <Section title={TITLE_HEAD} className="max-sm:hidden">
            <Group label="Track" name={N_DTRACK} k={DTRACK} options={DTRACKS} current={dtrack} />
            <Group label="Size" name={N_DSIZE} k={DSIZE} options={DSIZES} current={dsize} />
            <Group label="Line" name={N_DLH} k={DLH} options={DLHS} current={dlh} />
          </Section>

          <Section title={TITLE_LEDE} className="max-sm:hidden">
            <Group label="Body" name="Subheading takes the body's values" k={LBODY_KEY} options={LBODY} current={lbody} />
            <Group label="Track" name={N_LTRACK} k={LTRACK} options={LTRACKS} current={ltrack} disabled={bodyOn} />
            <Group label="Size" name={N_LSIZE} k={LSIZE} options={LSIZES} current={lsize} disabled={bodyOn} />
            <Group label="Line" name={N_LLH} k={LLH} options={LLHS} current={llh} disabled={bodyOn} />
          </Section>

          {isTop && wide ? (
            <Table
              caption="This combination, measured live: the headline's size, lines and height; the subheading's lines (characters on each); where the notes start, in px"
              head={
                <>
                  <th scope="col" className={th}>
                    Width
                  </th>
                  <th scope="col" className={th}>
                    Headline
                  </th>
                  <th scope="col" className={th}>
                    Subheading
                  </th>
                  <th scope="col" className={th}>
                    Notes at
                  </th>
                </>
              }
            >
              {PROBE_WIDTHS.map((w) => {
                const r = probe.rows[w];
                return (
                  <tr key={w}>
                    <th scope="row" className={th}>
                      {w}
                    </th>
                    <td className={td(true)}>{r ? `${r.headlinePx}px · ${r.headlineLines} · ${r.headlineHeight}` : "…"}</td>
                    <td className={td(true)}>{r ? `${r.ledeChars.length} (${r.ledeChars.join("/")})` : "…"}</td>
                    <td className={td(true)}>{r ? r.notesTop : "…"}</td>
                  </tr>
                );
              })}
            </Table>
          ) : null}
          <Note>
            Expected headline size at 768 / 1024 / 1264 / 1440:{" "}
            {[768, 1024, 1264, 1440].map((w) => fmt(headlineSizeAt(w, Number(dsize)))).join(" / ")}px. {NOTE}
          </Note>
        </div>
      </details>
      {isTop && wide && open
        ? PROBE_WIDTHS.map((w, i) => (
            <iframe
              key={w}
              ref={(el) => {
                probe.frames.current[i] = el;
              }}
              title={`Measuring copy at ${w}`}
              aria-hidden="true"
              tabIndex={-1}
              className="review-probe"
              style={{ width: w }}
            />
          ))
        : null}
    </>
  );
}
