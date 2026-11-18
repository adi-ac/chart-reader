"use client";
// PROTOTYPE (2026-11-18): the /test-screen review panel. A small panel fixed at the
// bottom-right from 768px; under 768px a "Review" pill at the bottom, closed until opened.
// The action bar's padding under its buttons (every width), the space from the header row
// to the overline on phones and on tablets, and viewport-fit=cover for the iPhone's safe
// area. Opened, it measures the page live at 320, 390, 640 and 768 in hidden copies, with
// these picks and with today's values. The choices go into the URL; the inline script in
// page.tsx applies them before paint. Delete with the rest of ./review.
import { type ReactNode, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { type Here, measure } from "./measure";
import { BARB, BARBS, COVER, COVERS, KEYS, type Key, NAVM, NAVMS, NAVT, NAVTS, type Option } from "./options";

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
  after?: string | null;
  className?: string;
}) {
  return (
    // On a phone: short words, and the row scrolls sideways if it's too long for the panel.
    <div role="group" aria-label={name} className={`flex flex-wrap items-center gap-1 max-md:flex-nowrap max-md:overflow-x-auto ${className}`}>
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
function Table({ caption, head, children }: { caption: string; head: string[]; children: ReactNode }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <p id={id} className="text-label text-ink-muted">
        {caption}
      </p>
      <div className="overflow-x-auto">
        <table aria-labelledby={id} className="w-full border-collapse">
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col" className={th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

// Copy that names sizes in words, not a style.
// design-lint-allow: panel copy, not a style
const SUMMARY = "Review: the action bar's bottom and the space under the header row";
// design-lint-allow: panel copy, not a style
const T_BAR = "Action bar: space under the buttons, every width (20px above stays)";
// design-lint-allow: panel copy, not a style
const T_NAV = "Header row → overline (page-start); 1024px and up stays 48px";
// design-lint-allow: panel copy, not a style
const T_COVER = "Safe area: viewport-fit=cover, so the iPhone's home-indicator inset counts";
// design-lint-allow: panel copy, not a style
const N_BARB = "Action bar padding under the buttons";
// design-lint-allow: panel copy, not a style
const N_NAVM = "Header row to overline, under 640px";
// design-lint-allow: panel copy, not a style
const N_NAVT = "Header row to overline, 640 to 1023px";
// design-lint-allow: panel copy, not a style
const CAP_BAR = "The bar's height for each preset: its 1px line, 20px above, the buttons, the picked space under them. Stacked under 640px, the safe area adds to it (34px on an iPhone with a home indicator, in portrait, with cover on). Measured here and in the copies with cover off, so the inset is 0";
// design-lint-allow: panel copy, not a style
const CAP_NAV = "This combination, measured live: page-start, the visible gap from the theme switch's bottom and from the wordmark's baseline to the top of the overline's capitals, and where the headline and chart start (how far they move from today), in px";
// design-lint-allow: panel copy, not a style
const NOTE = "* 32 and 40px aren't spacing steps yet: picking one would add step 8 or 10. Under 640px the bar's padding under the buttons is the pick plus env(safe-area-inset-bottom); with cover off (today) the inset is 0 everywhere, so only an iPhone with Cover on shows the difference. Cover also adds the side insets in landscape.";
// design-lint-allow: panel copy, not a style
const STACKED = "Under 640px";
// design-lint-allow: panel copy, not a style
const ROW = "From 640px";

const WIDTHS = [320, 390, 640, 768];
const NAV_KEYS = [NAVM, NAVT, BARB];
const probeKey = (w: number) => `${w}`;
const fmt = (n: number) => `${Math.round(n * 10) / 10}`;
const signed = (n: number) => (Math.abs(n) < 0.05 ? "0" : `${n > 0 ? "+" : "−"}${fmt(Math.abs(n))}`);

// The bar's height for a pick: line + 20 above + the buttons + the pick under them.
const barRow = (pick: number) => 1 + 20 + 38 + pick;
const barStack = (pick: number) => 1 + 20 + 48 + 8 + 48 + pick;

function setCover(on: boolean) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (!meta) return;
  const base = meta.content.replace(/,\s*viewport-fit=cover/, "");
  meta.content = on ? `${base}, viewport-fit=cover` : base;
}

// The readout: the page at four widths, each in a hidden iframe of this URL, measured once
// it has loaded, its fonts are in and its own panel has applied the choices. With today
// set, the copies drop the picks, for the comparison. Only the top page runs it, so a copy
// never opens copies of its own.
function useProbe(enabled: boolean, version: string, today: boolean) {
  const frames = useRef<Record<string, HTMLIFrameElement | null>>({});
  // Keyed by the combination, so a new one starts empty without a reset.
  const [byVersion, setByVersion] = useState<Record<string, Record<string, Here>>>({});
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    for (const w of WIDTHS) {
      const frame = frames.current[probeKey(w)];
      if (!frame) continue;
      frame.onload = async () => {
        const win = frame.contentWindow as (Window & { __reviewMeasure?: typeof measure }) | null;
        if (!win) return;
        for (let tries = 0; tries < 50 && !win.__reviewMeasure; tries++) await new Promise((r) => setTimeout(r, 100));
        await win.document.fonts.ready;
        await new Promise((r) => setTimeout(r, 300));
        if (!cancelled && win.__reviewMeasure) {
          const m = win.__reviewMeasure();
          setByVersion((prev) => ({ ...prev, [version]: { ...prev[version], [probeKey(w)]: m } }));
        }
      };
      const url = new URL(window.location.href);
      if (today) for (const k of NAV_KEYS) url.searchParams.delete(k.param);
      frame.src = url.toString();
    }
    return () => {
      cancelled = true;
    };
  }, [enabled, version, today]);
  return { frames, rows: byVersion[version] ?? {} };
}

function Probes({ probe, label }: { probe: ReturnType<typeof useProbe>; label: string }) {
  return WIDTHS.map((w) => (
    <iframe
      key={w}
      ref={(el) => {
        probe.frames.current[probeKey(w)] = el;
      }}
      title={`Measuring copy, ${label}, at ${w}`}
      aria-hidden="true"
      tabIndex={-1}
      className="review-probe"
      style={{ width: w }}
    />
  ));
}

export function ReviewPanel() {
  const barb = useChoice(BARB);
  const navm = useChoice(NAVM);
  const navt = useChoice(NAVT);
  const cover = useChoice(COVER);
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

  // viewport-fit=cover follows the pick (the inline script sets it before paint on a load).
  useEffect(() => {
    setCover(cover === "on");
  }, [cover]);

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

  const version = [barb, navm, navt].join("|");
  const probing = isTop && open;
  const probe = useProbe(probing, version, false);
  const today = useProbe(probing, "today", true);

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
              Here, {here.width}px. Action bar {fmt(here.barHeight)} tall, {fmt(here.barAbove)} above the buttons and{" "}
              {fmt(here.barBelow)} under them. Overline at {fmt(here.overlineTop)}, {fmt(here.overlineCap - here.switchBottom)}{" "}
              under the theme switch and {fmt(here.overlineCap - here.wordmarkBottom)} under the wordmark&apos;s baseline, to its
              capitals; headline at {fmt(here.headlineTop)}, chart at {fmt(here.chartTop)}.
            </p>
          ) : null}

          <Section title={T_BAR}>
            <Group label="Under" short="Bar" name={N_BARB} k={BARB} options={BARBS} current={barb} />
          </Section>

          {/* On a phone-sized panel, only the group that applies at this width. */}
          <Section title={T_NAV}>
            <Group label="Phones" short="Nav" name={N_NAVM} k={NAVM} options={NAVMS} current={navm} className="sm:max-md:hidden" />
            <Group label="640–1023" short="Nav" name={N_NAVT} k={NAVT} options={NAVTS} current={navt} className="max-sm:hidden" />
          </Section>

          <Section title={T_COVER}>
            <Group label="Cover" name="viewport-fit=cover" k={COVER} options={COVERS} current={cover} />
          </Section>

          <Table caption={CAP_BAR} head={["Under the buttons", ROW, STACKED, "Stacked, + 34 inset"]}>
            {BARBS.map((o) => {
              const p = Number(o.id);
              const on = o.id === barb;
              return (
                <tr key={o.id}>
                  <th scope="row" className={th}>
                    {o.label}
                  </th>
                  <td className={td(on)}>{barRow(p)}</td>
                  <td className={td(on)}>{barStack(p)}</td>
                  <td className={td(on)}>{barStack(p) + 34}</td>
                </tr>
              );
            })}
          </Table>

          {isTop ? (
            <Table caption={CAP_NAV} head={["Width", "Page-start", "Gap, switch", "Gap, wordmark", "Headline at", "Chart at"]}>
              {WIDTHS.map((w) => {
                const r = probe.rows[probeKey(w)];
                const t = today.rows[probeKey(w)];
                const both = r && t;
                return (
                  <tr key={w}>
                    <th scope="row" className={th}>
                      {w}
                    </th>
                    <td className={td(true)}>{r ? fmt(r.overlineTop - r.navBottom) : "…"}</td>
                    <td className={td(true)}>{r ? fmt(r.overlineCap - r.switchBottom) : "…"}</td>
                    <td className={td(true)}>{r ? fmt(r.overlineCap - r.wordmarkBottom) : "…"}</td>
                    <td className={td(true)}>{both ? `${fmt(r.headlineTop)} (${signed(r.headlineTop - t.headlineTop)})` : "…"}</td>
                    <td className={td(true)}>{both ? `${fmt(r.chartTop)} (${signed(r.chartTop - t.chartTop)})` : "…"}</td>
                  </tr>
                );
              })}
            </Table>
          ) : null}
          <Note>{NOTE}</Note>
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
