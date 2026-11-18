"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill at the bottom, closed until opened.
// The header's two gaps, overline → headline and headline → subheading, each set apart for
// 640px and up and for phones, and whether the header's text is trimmed to its capitals.
// Next to each gap, the visible gap: from the baseline of one line to the top of the next
// line's capitals. From 768px a table measures the current combination live, in eight hidden
// copies of the page (390, 768, 1024 and 1440, the ferry's headline and the median one). The
// choices go into the URL; the inline script in page.tsx applies them before paint. Delete
// with the rest of ./review.
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { dropFinalPeriod } from "@/components/ui/headline";
import { type Here, measure } from "./measure";
import { GAPS, HEADLINE_TEXT, HEADLINE_TEXTS, HSD, HSM, KEYS, type Key, OHD, OHM, type Option, TRIM, TRIMS } from "./options";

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
const SUMMARY = "Review: the header's spacing, 640px and up and phones";
// design-lint-allow: panel copy, not a style
const DESKTOP = "From 640";
// design-lint-allow: panel copy, not a style
const N_OHD = "Overline to headline, 640px and up";
// design-lint-allow: panel copy, not a style
const N_OHM = "Overline to headline, under 640px";
// design-lint-allow: panel copy, not a style
const N_HSD = "Headline to subheading, 640px and up";
// design-lint-allow: panel copy, not a style
const N_HSM = "Headline to subheading, under 640px";
// design-lint-allow: panel copy, not a style
const NOTE = "Visible: from the baseline the browser laid one line on to the top of the next line's capitals (its baseline less the font's cap height), so it counts the space inside the two line boxes: the half-leading and descent under the one, the half-leading and the ascent over the capitals of the other. Line heights: the headline 1.40 under 640px and 1.30 from 640px, the subheading 1.75, the overline 1.40. Trimmed, the gap as set is the visible gap.";

const PROBES = [390, 768, 1024, 1440].flatMap((w) => [
  { w, words: "ferry" },
  { w, words: "median" },
]);
const probeKey = (p: { w: number; words: string }) => `${p.w}-${p.words}`;
// Which pick sets a gap at a width: the phone one under 640px.
const isPhone = (w: number) => w < 640;

// The readout: the page at four widths with two headlines, each in a hidden iframe of this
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

const px = (n: number) => `${Math.round(n * 10) / 10}`;

export function ReviewPanel() {
  const ohd = useChoice(OHD);
  const ohm = useChoice(OHM);
  const hsd = useChoice(HSD);
  const hsm = useChoice(HSM);
  const trim = useChoice(TRIM);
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
  const supportsTrim = useSyncExternalStore(
    () => () => {},
    () => CSS.supports("text-box", "trim-both cap alphabetic"),
    () => true,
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

  const version = [ohd, ohm, hsd, hsm, trim].join("|");
  const probe = useProbe(isTop && wide && open, version);
  const ferryAt = (w: number) => probe.rows[probeKey({ w, words: "ferry" })];

  // The visible gap for a pick: measured here when this width is in the pick's group, else
  // from the measuring copy at 1024 (640px and up) or 390 (phones).
  const visible = (phone: boolean, which: "oh" | "hs") => {
    const r = here && isPhone(here.width) === phone ? here : ferryAt(phone ? 390 : 1024);
    if (!r) return null;
    const v = px(which === "oh" ? r.ohVisible : r.hsVisible);
    return { full: `${v} visible${r === here ? " here" : ` at ${r.width}`}`, short: `${v} seen` };
  };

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
              Here, {here.width}px{here.side ? ", side by side" : ", stacked"}
              {here.trimmed ? ", trimmed" : ""}. Overline to headline {px(here.ohBox)} set, {px(here.ohVisible)} visible;
              headline to subheading {px(here.hsBox)} set, {px(here.hsVisible)} visible. Header {px(here.headerHeight)} tall
              ({here.headlineLines}-line headline), chart at {px(here.chartTop)}, notes at {px(here.notesTop)}.
            </p>
          ) : null}

          <Section title="Headline words">
            <Group label="Words" name="Headline words" k={HEADLINE_TEXT} options={HEADLINE_TEXTS} current={headline} />
          </Section>

          {/* On a phone-sized panel, only the group that applies at this width. */}
          <Section title="Overline to headline">
            <Group label={DESKTOP} short="O→H" name={N_OHD} k={OHD} options={GAPS} current={ohd} after={visible(false, "oh")} className="max-sm:hidden" />
            <Group label="Phones" short="O→H" name={N_OHM} k={OHM} options={GAPS} current={ohm} after={visible(true, "oh")} className="sm:max-md:hidden" />
          </Section>

          <Section title="Headline to subheading">
            <Group label={DESKTOP} short="H→S" name={N_HSD} k={HSD} options={GAPS} current={hsd} after={visible(false, "hs")} className="max-sm:hidden" />
            <Group label="Phones" short="H→S" name={N_HSM} k={HSM} options={GAPS} current={hsm} after={visible(true, "hs")} className="sm:max-md:hidden" />
          </Section>

          <Section title="Trim the line boxes, every width">
            <Group
              label="Trim"
              name="Trim the header's text to its capitals and baseline"
              k={TRIM}
              options={TRIMS}
              current={trim}
              after={supportsTrim ? null : { full: "not in this browser", short: "unsupported" }}
            />
          </Section>

          {isTop && wide ? (
            <>
              <Table
                caption={`Visible gap for each preset, measured with the ferry's headline${trim === "on" ? ", trimmed" : ""}, in px; the pick in ink`}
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
                {[390, 768, 1024, 1440].flatMap((w) => {
                  const r = ferryAt(w);
                  const picks = isPhone(w) ? { oh: ohm, hs: hsm } : { oh: ohd, hs: hsd };
                  return (["oh", "hs"] as const).map((which) => (
                    <tr key={`${w}-${which}`}>
                      <th scope="row" className={th}>
                        {which === "oh" ? w : ""}
                      </th>
                      <th scope="row" className={th}>
                        {which === "oh" ? "O→H" : "H→S"}
                      </th>
                      {GAPS.map((g) => (
                        <td key={g.id} className={td(g.id === picks[which])}>
                          {r ? px(Number(g.id) + (which === "oh" ? r.ohInner : r.hsInner)) : "…"}
                        </td>
                      ))}
                    </tr>
                  ));
                })}
              </Table>

              <Table
                caption="This combination, measured live: the header's height, where the chart starts and where the notes start, from the top of the page, in px, ferry / median"
                head={
                  <>
                    <th scope="col" className={th}>
                      Width
                    </th>
                    <th scope="col" className={th}>
                      Header
                    </th>
                    <th scope="col" className={th}>
                      Chart at
                    </th>
                    <th scope="col" className={th}>
                      Notes at
                    </th>
                  </>
                }
              >
                {[390, 768, 1024, 1440].map((w) => {
                  const f = probe.rows[probeKey({ w, words: "ferry" })];
                  const m = probe.rows[probeKey({ w, words: "median" })];
                  const pair = (get: (r: Here) => string) => (f && m ? `${get(f)} / ${get(m)}` : "…");
                  return (
                    <tr key={w}>
                      <th scope="row" className={th}>
                        {w}
                        {f?.side ? ", beside" : ""}
                      </th>
                      <td className={td(true)}>{pair((r) => `${px(r.headerHeight)} (${r.headlineLines})`)}</td>
                      <td className={td(true)}>{pair((r) => px(r.chartTop))}</td>
                      <td className={td(true)}>{pair((r) => px(r.notesTop))}</td>
                    </tr>
                  );
                })}
              </Table>
            </>
          ) : null}
          <Note>
            {NOTE} The header column gives the headline&apos;s lines in brackets. Beside the chart (from 1024px) the
            chart starts level with the header&apos;s top, so the gaps move only the header&apos;s bottom and, when the
            header is the taller of the two, the notes.
            {supportsTrim ? "" : " This browser doesn't support text-box trim, so Trimmed changes nothing here."}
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
