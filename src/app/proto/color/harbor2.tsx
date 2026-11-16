// PROTOTYPE /proto/color — throwaway. Harbor 2: Harbor's palette at an app-like density, with
// soft elevation, gradient controls and a choice of mark containers. Every size, radius and
// shadow here is prototype-only (proto.css, .h2-*); nothing touches the real tokens.
import Image from "next/image";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { TableNumber } from "@/components/ui/TableNumber";
import chart from "./chart.jpg";
import { type Answer, Icon, N, Status, Well, buildContent, pins, range, spot } from "./content";
import { type MarkOption, type Mode, type Spec, MARK_HUES, markEvidence, surface } from "./directions";
import { Mark, SpecPanel } from "./reading";

// One line per claim, for the tooltip on its chart mark.
const markTips: Record<number, string> = {
  1: "Read off chart · 2019 peak, about 2.55 million a day",
  2: "Read off chart · latest bar, about 2.7 million a day",
  3: "Calculated · fares up about 29% from the 2025 low",
  4: "Interpretation · 2025 to early 2026",
};

// A numbered mark in the active container style. `slot` picks the hue for multicolor (1–4).
function H2Mark({ n, slot = n, option, spec, place }: { n: number; slot?: number; option: MarkOption; spec: Spec; place: "chart" | "text" }) {
  if (option === "plain") return <Mark n={n} spec={spec} place={place} />;
  const i = ((slot - 1) % MARK_HUES.length) + 1;
  const style =
    option === "multi"
      ? ({ "--mt": `var(--h2-mark-${i}-top)`, "--mb": `var(--h2-mark-${i}-bottom)` } as CSSProperties)
      : ({ "--mt": "var(--h2-mark-accent-top)", "--mb": "var(--h2-mark-accent-bottom)" } as CSSProperties);
  return (
    <span className="h2-mark" data-place={place} style={style} aria-label={`Mark ${n}`}>
      {n}
    </span>
  );
}

function ChartPin({
  n,
  x,
  y,
  option,
  spec,
  active,
  onActive,
}: {
  n: number;
  x: number;
  y: number;
  option: MarkOption;
  spec: Spec;
  active: boolean;
  onActive: (n: number | null) => void;
}) {
  return (
    <button
      type="button"
      className="h2-pin"
      data-active={active ? "" : undefined}
      data-side={x > 0.6 ? "end" : x < 0.3 ? "start" : undefined}
      style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
      aria-describedby={`h2-tip-${n}`}
      onMouseEnter={() => onActive(n)}
      onMouseLeave={() => onActive(null)}
      onFocus={() => onActive(n)}
      onBlur={() => onActive(null)}
      onClick={() => document.getElementById(`h2-claim-${n}`)?.scrollIntoView({ block: "nearest" })}
    >
      <H2Mark n={n} option={option} spec={spec} place="chart" />
      <span role="tooltip" id={`h2-tip-${n}`} className="h2-tip text-caption">
        {markTips[n]}
      </span>
    </button>
  );
}

function Card({ title, aside, children, className = "", bodyClass = "p-4" }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string; bodyClass?: string }) {
  return (
    <section className={`h2-card ${className}`}>
      <header className="h2-card-head">
        <h2 className="h2-section">{title}</h2>
        {aside}
      </header>
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

function MoreMenu({ onStartOver }: { onStartOver: () => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div ref={root} className="relative">
      <button
        type="button"
        className="h2-btn h2-btn-secondary h2-btn-icon"
        aria-label="More actions"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
          <circle cx="3.5" cy="8" r="1.3" />
          <circle cx="8" cy="8" r="1.3" />
          <circle cx="12.5" cy="8" r="1.3" />
        </svg>
      </button>
      {open ? (
        <div role="menu" className="h2-menu">
          <button role="menuitem" type="button" className="h2-menu-item h2-ui" onClick={() => { onStartOver(); setOpen(false); }}>
            Ask the question again
          </button>
          <a role="menuitem" className="h2-menu-item h2-ui" href={chart.src} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            Open the chart image
          </a>
          <div className="h2-menu-rule" />
          <button role="menuitem" type="button" className="h2-menu-item h2-ui" onClick={() => setOpen(false)}>
            Read another chart
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function Reading2({
  spec,
  mode,
  answer,
  onAnswer,
  option,
}: {
  spec: Spec;
  mode: Mode;
  answer: Answer;
  onAnswer: (a: Answer) => void;
  option: MarkOption;
}) {
  const { axis, claims, limits, rows } = buildContent(answer);
  const [active, setActive] = useState<number | null>(null);
  const confirmed = 1 + (answer === "right" || answer === "left" ? 1 : 0);
  const unconfirmed = claims.filter((c) => c.status?.kind === "unconfirmed").length;

  return (
    <div className="h2">
      <header className="h2-topbar">
        <p className="h2-title">ChartReader</p>
        <div className="flex items-center gap-2">
          <button type="button" className="h2-btn h2-btn-secondary h2-hide-sm">
            <span className="h2-btn-dot" aria-hidden="true">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 1.5v7M1.5 5h7" strokeLinecap="round" />
              </svg>
            </span>
            Read another chart
          </button>
          <button type="button" className="h2-btn h2-btn-primary">
            Copy reading as image
          </button>
          <MoreMenu onStartOver={() => onAnswer("open")} />
        </div>
      </header>

      <main className="h2-main">
        <div className="h2-head">
        <div className="min-w-0">
          <p className="overline c-muted">Dual-axis bar chart · 2019 to early 2026</p>
          <h1 className="h2-display mt-2">
            U.S. airports handle about <N>2.4</N> to <N>2.7</N>&nbsp;million passengers a day, back above 2019 levels.
          </h1>
          <p className="h2-lede c-muted mt-2 text-pretty">
            The airline fare index has climbed to about <N>116</N> (Feb.&nbsp;2020&nbsp;=&nbsp;<N>100</N>), near its 2022
            peak of about <N>120</N>. All values are estimated from the drawing.
          </p>
        </div>
        {/* Stat tiles: gray fills inside a white card, the positive one pale green. */}
        <section className="h2-card h2-summary" aria-label="What was checked">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="h2-tile" data-tone="positive">
                      <p className="text-caption c-muted">Confirmed</p>
                      <p className="h2-stat">
                        {confirmed}
                        <span className="text-caption c-muted"> of 2</span>
                      </p>
                    </div>
                    <div className="h2-tile">
                      <p className="text-caption c-muted">Unconfirmed</p>
                      <p className="h2-stat">
                        {unconfirmed}
                        <span className="text-caption c-muted"> {unconfirmed === 1 ? "claim" : "claims"}</span>
                      </p>
                    </div>
                    <div className="h2-tile">
                      <p className="text-caption c-muted">Unreadable</p>
                      <p className="h2-stat">
                        1<span className="text-caption c-muted"> value</span>
                      </p>
                    </div>
                  </div>
        </section>
        </div>

        <div className="h2-grid mt-4">
          <Card title="The forwarded chart" aside={<span className="text-caption c-muted">Marks match the claims</span>} bodyClass="p-2">
            <div className="relative">
              <Image
                src={chart}
                alt="Bar chart titled U.S. Airports Remain Busy Despite Surging Prices: daily passenger volume as blue bars on the left axis, airline fare index as a red line on the right axis, 2019 to 2026."
                sizes="(min-width: 1024px) 440px, 100vw"
                className="h2-img block h-auto w-full"
                loading="eager"
              />
              {pins.map((p) => (
                <ChartPin key={p.mark} n={p.mark} x={p.x} y={p.y} option={option} spec={spec} active={active === p.mark} onActive={setActive} />
              ))}
              <span
                className="c-range"
                style={{ left: `${range.x * 100}%`, top: `${range.y * 100}%`, width: `${range.w * 100}%`, height: `${range.h * 100}%` }}
              />
              <ChartPin n={range.mark} x={range.x + range.w / 2} y={range.y + range.h * 0.75} option={option} spec={spec} active={active === range.mark} onActive={setActive} />
              {answer === "open" ? (
                <span
                  className="c-spot"
                  aria-hidden="true"
                  style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, width: `${spot.d * 100}%`, aspectRatio: "1" }}
                />
              ) : null}
            </div>
          </Card>

          <Card title="What it shows" bodyClass="px-4 py-3">
            <ol className="flex flex-col">
              {claims.map((c) => (
                <li
                  key={c.mark}
                  id={`h2-claim-${c.mark}`}
                  className="h2-claim"
                  data-active={active === c.mark ? "" : undefined}
                  onMouseEnter={() => setActive(c.mark)}
                  onMouseLeave={() => setActive(null)}
                >
                  <H2Mark n={c.mark} option={option} spec={spec} place="text" />
                  <div className="min-w-0">
                    <p className="text-label c-muted">{c.basis}</p>
                    <p className="h2-prose mt-0.5">{c.text}</p>
                    {c.status ? (
                      <p className="mt-1.5">
                        <Status kind={c.status.kind} spec={spec}>
                          {c.status.text}
                        </Status>
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <div className="flex min-w-0 flex-col gap-4">
            <section className="h2-group" aria-labelledby="h2-checked">
              <h2 id="h2-checked" className="h2-section px-2.5 pt-1.5 pb-2">
                Checked with you
              </h2>
              <div className="flex flex-col gap-1.5">
                {answer === "open" ? (
                  <div className="h2-inner p-3">
                    <p className="overline c-muted">Question 2 of 2</p>
                    <p className="h2-ui mt-1">Which axis does the red line use? The circle marks the right axis.</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button type="button" className="h2-btn h2-btn-secondary" onClick={() => onAnswer("right")}>
                        Right axis, 60 to 120
                      </button>
                      <button type="button" className="h2-btn h2-btn-secondary" onClick={() => onAnswer("left")}>
                        Left axis, 0.0 to 3.0
                      </button>
                      <button type="button" className="h2-btn h2-btn-text" onClick={() => onAnswer("skipped")}>
                        Skip
                      </button>
                    </div>
                  </div>
                ) : null}
                <div className="h2-inner p-3">
                  <ul className="flex flex-col gap-2.5">
                    <li className="flex gap-2.5">
                      <Well kind="confirmed" spec={spec} />
                      <div className="min-w-0">
                        <p className="h2-ui">Does the fare axis start at 60 or at 0?</p>
                        <p className="mt-1">
                          <Status kind="confirmed" spec={spec}>
                            Confirmed: starts at 60
                          </Status>
                        </p>
                      </div>
                    </li>
                    <li className="flex gap-2.5">
                      <Well kind={axis.kind} spec={spec} />
                      <div className="min-w-0">
                        <p className="h2-ui">Which axis does the red line use?</p>
                        <p className="mt-1">
                          <Status kind={axis.kind} spec={spec}>
                            {axis.text}
                          </Status>
                        </p>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            <Card title="Values read off the chart" bodyClass="px-4 pt-1 pb-3">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="h2-row">
                    <th scope="col" className="text-label c-muted py-1 pr-2 text-start align-bottom">When</th>
                    <th scope="col" className="text-label c-muted px-2 py-1 text-end align-bottom">Passengers, M/day</th>
                    <th scope="col" className="text-label c-muted py-1 pl-2 text-end align-bottom">Fare index</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.when} className="h2-row">
                      <th scope="row" className="h2-ui py-1 pr-2 text-start">
                        <span className="flex items-center gap-1.5 whitespace-nowrap">
                          {r.when}
                          {r.mark ? <H2Mark n={r.mark} option={option} spec={spec} place="text" /> : null}
                        </span>
                      </th>
                      <td className="h2-ui px-2 py-1 text-end">
                        {r.pax ? <TableNumber value={r.pax} decimals={r.paxPad ? 2 : undefined} /> : <span className="c-muted">–</span>}
                      </td>
                      <td className="h2-ui py-1 pl-2 text-end">
                        {r.fare === "unreadable" ? (
                          <Status kind="unreadable" spec={spec}>
                            Unreadable
                          </Status>
                        ) : r.fare ? (
                          <TableNumber value={r.fare} />
                        ) : (
                          <span className="c-muted">–</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-caption c-muted mt-1.5">Fare index: Feb.&nbsp;2020&nbsp;=&nbsp;<N>100</N>. A dash means no reading.</p>
            </Card>
          </div>
        </div>

        <Card title="What it can’t tell you" className="mt-4" bodyClass="h2-limits p-4">
          {limits.map((l) => (
            <div key={l.kind} className="min-w-0">
              <p className="text-label c-muted">{l.kind}</p>
              <p className="h2-prose mt-0.5">{l.text}</p>
              {l.status ? (
                <p className="mt-1.5">
                  <Status kind={l.status.kind} spec={spec}>
                    {l.status.text}
                  </Status>
                </p>
              ) : null}
            </div>
          ))}
        </Card>

        <SpecPanel
          spec={spec}
          mode={mode}
          renderMark={option === "plain" ? undefined : (n, slot) => <H2Mark n={n} slot={slot} option={option} spec={spec} place="chart" />}
        >
          <Harbor2Notes spec={spec} mode={mode} option={option} />
        </SpecPanel>
      </main>
    </div>
  );
}

// ---- Prototype notes for Harbor 2: sizes, the mark evidence, and a control sampler ----

const sizes: [string, string][] = [
  ["Top bar", "56px tall, white, hairline bottom border"],
  ["App title", "Stack Sans Headline 600, 16px / 1.25"],
  ["Headline (display)", "Stack Sans Headline 600, 24px at 360px wide to 28px at 1280px / 1.15, −0.015em"],
  ["Section and card headings", "Stack Sans Headline 600, 17px / 1.3, −0.01em"],
  ["Lede", "Stack Sans Text 360, 16px / 1.5, muted"],
  ["Reading prose (claims, limits)", "Stack Sans Text 360, 16px / 1.55: kept at the body floor"],
  ["UI text (rows, table cells, questions)", "Stack Sans Text 360, 14px / 1.45"],
  ["Button labels", "Stack Sans Text 460, 14px"],
  ["Labels and captions", "13px, unchanged (label 460, caption 360)"],
  ["Overline", "Chivo Mono, 12.26px, unchanged"],
  ["Stat values", "Stack Sans Text 460, 20px, tabular"],
  ["Buttons", "32px tall, 12px side padding, 8px radius; icon button 32 × 32"],
  ["Inputs", "36px tall, 10px side padding, 8px radius, 14px text (16px under 768px)"],
  ["Cards", "12px radius, header 44px with a hairline under it, body padding 16px, 16px gaps"],
  ["Grouped container", "14px radius, 6px padding, inner cards 8px (14 − 6)"],
  ["Floating menu, tooltip", "14px and 8px radius, larger shadow"],
  ["Chips", "6px radius, 13px label"],
];

function Harbor2Notes({ spec, mode, option }: { spec: Spec; mode: Mode; option: MarkOption }) {
  const ev = markEvidence(spec);
  const u = surface(spec, mode);
  return (
    <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-2">
      <div>
        <h3 className="text-label c-muted">Harbor 2 sizes (prototype only)</h3>
        <dl className="mt-3 grid grid-cols-[minmax(0,14rem)_1fr] gap-x-4 gap-y-1.5">
          {sizes.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-caption c-muted">{k}</dt>
              <dd className="text-caption m-0">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <h3 className="text-label c-muted">
          Mark containers, light mode (now showing: {option === "multi" ? "multicolor" : option === "accent" ? "one accent" : "Harbor's discs"})
        </h3>
        <ul className="mt-3 flex flex-col gap-2">
          {ev.rows.map((r) => (
            <li key={r.label} className="grid grid-cols-[28px_1fr] items-start gap-3">
              <span className="c-swatch" style={{ background: `linear-gradient(${r.top}, ${r.bottom})` }} />
              <span className="text-caption">
                <span className="text-label">{r.label}</span>:{" "}
                {r.nearStatus.gap === 180
                  ? "no hue, so it can’t match a status or a series by hue; it reads as Graphite-style neutral"
                  : `nearest status ${r.nearStatus.name} (${r.nearStatus.gap}° away, ΔE ${r.nearStatus.dE.toFixed(2)}); nearest series hue ${r.nearSeries.name} (${r.nearSeries.gap}° away)`}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-caption c-muted mt-3">
          The white ring and dark hairline around each gradient square keep at least {ev.edge.toFixed(2)}:1 against any
          backdrop, so a mark never disappears; but on a band of its own hue only the ring is left, and it stops reading as
          a color. Aboard’s own set (cyan, green, magenta, gray) would sit on Confirmed (green), Unreadable (pink) and the
          sky accent.
        </p>
      </div>
      <div className="lg:col-span-2">
        <h3 className="text-label c-muted">Control sampler: surfaces this reading doesn’t use yet</h3>
        <div className="mt-3 grid gap-6 md:grid-cols-3">
          <div className="h2-card p-4">
            <label className="h2-field-label" htmlFor="h2-sample-input">
              Axis starts at
            </label>
            <input id="h2-sample-input" className="h2-input mt-1.5" defaultValue="60" inputMode="decimal" />
            <p className="text-caption c-muted mt-1.5">Input edge is L {u.inputEdge.L}, so the field reads as a field (3:1).</p>
            <div className="h2-message h2-ui mt-3">A message box: light gray fill, no border.</div>
          </div>
          <div className="h2-card flex flex-col items-start gap-3 p-4">
            <button type="button" className="h2-btn h2-btn-primary">Primary</button>
            <button type="button" className="h2-btn h2-btn-secondary">
              <span className="h2-btn-dot" aria-hidden="true">
                <Icon kind="confirmed" />
              </span>
              Secondary with icon
            </button>
            <button type="button" className="h2-btn h2-btn-text">Cancel</button>
          </div>
          <div className="h2-card p-4">
            <div className="h2-menu h2-menu-static" role="presentation">
              <span className="h2-menu-item h2-ui">Floating menu item</span>
              <span className="h2-menu-item h2-ui">Another item</span>
            </div>
            <span className="h2-tip h2-tip-static text-caption mt-3">A tooltip: dark, rounded, white text</span>
          </div>
        </div>
      </div>
    </div>
  );
}
