"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill at the bottom, closed until opened.
// The header's two gaps from 1024px, where it sits beside the chart: overline → headline and
// headline → subheading. Tablets and phones keep 12px. From 768px it measures the current
// combination live, in six hidden copies of the page (1024, 1264 and 1440, the ferry's
// headline and the median one). The choices go into the URL; the inline script in page.tsx
// applies them before paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { dropFinalPeriod } from "@/components/ui/headline";
import { type Here, measure } from "./measure";
import { GAPS, HEADLINE_TEXT, HEADLINE_TEXTS, HSD, KEYS, type Key, OHD, type Option } from "./options";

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
}: {
  label: string;
  short?: string;
  name: string;
  k: Key;
  options: readonly Option[];
  current: string;
  after?: string | null;
}) {
  return (
    // On a phone: short words, and the row scrolls sideways if it's too long for the panel.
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
      {after ? <span className="whitespace-nowrap ps-1 text-label text-ink nums-tabular">{after}</span> : null}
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
const td = (on: boolean) => `whitespace-nowrap pe-3 text-label nums-tabular last:pe-0 ${on ? "text-ink" : "text-ink-muted"}`;

function Note({ children }: { children: ReactNode }) {
  return <p className="text-label text-ink-muted max-md:hidden">{children}</p>;
}

// The table scrolls sideways if it's wider than the panel; its caption, above it and outside
// the scroll, wraps to the panel's width.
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
const SUMMARY = "Review: the header's gaps from 1024px";
// design-lint-allow: panel copy, not a style
const TITLE = "Header gaps, 1024px and up";
// design-lint-allow: panel copy, not a style
const N_OHD = "Overline to headline, 1024px and up";
// design-lint-allow: panel copy, not a style
const N_HSD = "Headline to subheading, 1024px and up";
// design-lint-allow: panel copy, not a style
const NEW_STEP = "* 15px isn't a spacing step yet: picking it would add one, 3.75";
// design-lint-allow: panel copy, not a style
const ONLY_WIDE = "These gaps apply from 1024px, where the header sits beside the chart; under 1024px they stay 12px.";
// design-lint-allow: panel copy, not a style
const STACKED = ", stacked, where these gaps stay 12px";
// design-lint-allow: panel copy, not a style
const CAP_GAPS = "Visible gap for each preset, from the baseline to the top of the next line's capitals, measured with the ferry's headline, in px; the pick in ink. 15* isn't a spacing step yet: it would need a new one, 3.75";
// design-lint-allow: panel copy, not a style
const CAP_HEADER = "This combination, measured live: the header's height (headline lines), and where the notes start, in px, ferry / median";
// design-lint-allow: panel copy, not a style
const NOTE = "Beside the chart, the chart starts level with the header's top at every setting, and the notes start under whichever ends lower, the header or the chart (caption included), so a smaller gap moves the notes only when the header is the taller of the two. Line heights: the headline 1.38, the subheading 1.75, the overline 1.40.";

const WIDTHS = [1024, 1264, 1440];
const WORDS = ["ferry", "median"];
const probeKey = (w: number, words: string) => `${w}-${words}`;
const fmt = (n: number) => `${Math.round(n * 10) / 10}`;

// The readout: the page at three widths with two headlines, each in a hidden iframe of this
// URL with its words, measured once it has loaded, its fonts are in and its own panel has
// applied the choices. Only the top page runs it, so a copy never opens copies of its own.
function useProbe(enabled: boolean, version: string) {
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
        frame.src = url.toString();
      }
    return () => {
      cancelled = true;
    };
  }, [enabled, version]);
  return { frames, rows: byVersion[version] ?? {} };
}

export function ReviewPanel() {
  const ohd = useChoice(OHD);
  const hsd = useChoice(HSD);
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

  const version = [ohd, hsd].join("|");
  const probe = useProbe(isTop && wide && open, version);
  const at = (w: number, words = "ferry") => probe.rows[probeKey(w, words)];
  // The visible gap for the pick: here when this window is 1024px or wider, else at 1024.
  const visible = (which: "oh" | "hs") => {
    const r = here && here.width >= 1024 ? here : at(1024);
    if (!r) return null;
    return `${fmt(which === "oh" ? r.ohVisible : r.hsVisible)} visible${r === here ? " here" : " at 1024"}`;
  };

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
              Here, {here.width}px{here.side ? ", side by side" : STACKED}. Overline to
              headline {fmt(here.ohBox)} set, {fmt(here.ohVisible)} visible; headline to subheading {fmt(here.hsBox)} set,{" "}
              {fmt(here.hsVisible)} visible. Header {fmt(here.headerHeight)} tall ({here.headlineLines}-line headline); notes at{" "}
              {fmt(here.notesTop)}.
            </p>
          ) : null}

          <Section title="Headline words">
            <Group label="Words" name="Headline words" k={HEADLINE_TEXT} options={HEADLINE_TEXTS} current={headline} />
          </Section>

          {/* Under 1024px the gaps stay 12px, so a narrower window gets the note instead. */}
          <p className="text-label text-ink-muted side:hidden max-md:hidden">{ONLY_WIDE}</p>
          <div className="max-side:hidden">
            <Section title={TITLE}>
              <Group label="O → H" name={N_OHD} k={OHD} options={GAPS} current={ohd} after={visible("oh")} />
              <Group label="H → S" name={N_HSD} k={HSD} options={GAPS} current={hsd} after={visible("hs")} />
              <p className="text-label text-ink-muted">{NEW_STEP}</p>
            </Section>
          </div>

          {isTop && wide ? (
            <>
              <Table
                caption={CAP_GAPS}
                head={
                  <>
                    <th scope="col" className={th}>
                      Width
                    </th>
                    <th scope="col" className={th}>
                      Gap
                    </th>
                    {GAPS.map((g) => (
                      <th key={g.id} scope="col" className={th}>
                        {g.label}
                      </th>
                    ))}
                  </>
                }
              >
                {WIDTHS.flatMap((w) =>
                  (["oh", "hs"] as const).map((which) => {
                    const r = at(w);
                    const pick = which === "oh" ? ohd : hsd;
                    return (
                      <tr key={`${w}-${which}`}>
                        <th scope="row" className={th}>
                          {which === "oh" ? w : ""}
                        </th>
                        <th scope="row" className={th}>
                          {which === "oh" ? "O → H" : "H → S"}
                        </th>
                        {GAPS.map((g) => (
                          <td key={g.id} className={td(g.id === pick)}>
                            {r ? fmt(Number(g.id) + (which === "oh" ? r.ohInner : r.hsInner)) : "…"}
                          </td>
                        ))}
                      </tr>
                    );
                  }),
                )}
              </Table>

              <Table
                caption={CAP_HEADER}
                head={
                  <>
                    {["Width", "Header", "Notes at", "Header or chart lower"].map((h) => (
                      <th key={h} scope="col" className={th}>
                        {h}
                      </th>
                    ))}
                  </>
                }
              >
                {WIDTHS.map((w) => {
                  const [f, m] = WORDS.map((words) => at(w, words));
                  const lower = (r: Here) => (r.headerBottom > r.chartBottom ? "header" : "chart");
                  return (
                    <tr key={w}>
                      <th scope="row" className={th}>
                        {w}
                      </th>
                      <td className={td(true)}>{f && m ? `${fmt(f.headerHeight)} (${f.headlineLines}) / ${fmt(m.headerHeight)} (${m.headlineLines})` : "…"}</td>
                      <td className={td(true)}>{f && m ? `${fmt(f.notesTop)} / ${fmt(m.notesTop)}` : "…"}</td>
                      <td className={td(true)}>{f && m ? `${lower(f)} / ${lower(m)}` : "…"}</td>
                    </tr>
                  );
                })}
              </Table>
            </>
          ) : null}
          <Note>{NOTE}</Note>
        </div>
      </details>
      {isTop && wide && open
        ? WIDTHS.flatMap((w) =>
            WORDS.map((words) => (
              <iframe
                key={probeKey(w, words)}
                ref={(el) => {
                  probe.frames.current[probeKey(w, words)] = el;
                }}
                title={`Measuring copy at ${w}, ${words}`}
                aria-hidden="true"
                tabIndex={-1}
                className="review-probe"
                style={{ width: w }}
              />
            )),
          )
        : null}
    </>
  );
}
