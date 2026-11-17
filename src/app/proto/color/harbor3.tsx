// PROTOTYPE /proto/color — throwaway. Harbor 3: Harbor with the marketing site's flat language,
// laid out like the reading layout. Nothing is boxed: no card fills, borders or shadows around
// sections, only a hairline under each section header and between list items. The floating
// pill nav is the one surface with an edge. Every size, radius and color here is
// prototype-only (proto.css, .h3-*); nothing touches the real tokens.
import Image from "next/image";
import { type CSSProperties, type ReactNode, useState } from "react";
import { TableNumber } from "@/components/ui/TableNumber";
import chart from "./chart.jpg";
import { type Answer, Icon, N, Status, Well, buildContent, pins, range, spot } from "./content";
import { type Mode, type Spec, H3_MARKS, h3ButtonOptions, h3MarkEvidence } from "./directions";
import { SpecPanel } from "./reading";

type MarkId = string; // "1"–"4" for claims, "A"–"E" for limits

// Hue per mark: claims take the four hues in order, limits cycle from the third so the
// first claim and the first limit never share a color.
const hueOf = (id: MarkId) => {
  const n = /\d/.test(id) ? Number(id) - 1 : id.charCodeAt(0) - 65 + 2;
  return n % H3_MARKS.length;
};

// Where each limit points on the chart (fractions of the image). Estimated covers the
// whole chart, so it has no pin.
const limitPins: Record<string, { x: number; y: number } | null> = {
  A: { x: 0.6, y: 0.31 }, // the legend: which series goes with which axis
  B: { x: 0.905, y: 0.745 }, // the fare axis's lowest label, 60
  C: { x: 0.832, y: 0.47 }, // the gap in the red line, mid-2025
  D: { x: 0.845, y: 0.765 }, // between the 2025 and '26 labels: no months printed
  E: null,
};
const limitMeta: Record<string, string> = {
  A: "Bars: left axis · line: right axis",
  B: "Fare axis 60–120",
  C: "Mid-2025",
  D: "Years only, 2019–2026",
  E: "Whole chart",
};
const claimMeta: Record<string, string> = {
  "1": "Mid-2019",
  "2": "Early 2026",
  "3": "2025 low → early 2026",
  "4": "2025 → early 2026",
};

function H3Mark({ id, place, slot }: { id: MarkId; place: "chart" | "list"; slot?: number }) {
  const i = (slot ?? hueOf(id)) + 1;
  const style = { "--mf": `var(--h3-mark-${i})`, "--mi": `var(--h3-mark-${i}-ink)` } as CSSProperties;
  return (
    <span className="h3-mark" data-shape={/\d/.test(id) ? "circle" : "square"} data-place={place} style={style}>
      {id}
    </span>
  );
}

function SectionHead({ id, title, count }: { id: string; title: string; count: string }) {
  return (
    <header className="h3-section-head">
      <h2 id={id} className="h3-section">
        {title}
      </h2>
      <span className="h3-section h3-count">{count}</span>
    </header>
  );
}

function Tag({ children, dashed }: { children: ReactNode; dashed?: boolean }) {
  return (
    <span className="h3-tag" data-dashed={dashed ? "" : undefined}>
      {children}
    </span>
  );
}

export function Reading3({
  spec,
  mode,
  answer,
  onAnswer,
}: {
  spec: Spec;
  mode: Mode;
  answer: Answer;
  onAnswer: (a: Answer) => void;
}) {
  const { axis, claims, limits, rows } = buildContent(answer);
  const [hover, setHover] = useState<MarkId | null>(null);
  const [pinned, setPinned] = useState<MarkId | null>(null);
  const active = hover ?? pinned;
  const letters = limits.map((_, i) => String.fromCharCode(65 + i));
  const connect = (id: MarkId) => ({
    onMouseEnter: () => setHover(id),
    onMouseLeave: () => setHover(null),
    onFocus: () => setHover(id),
    onBlur: () => setHover(null),
    onClick: () => setPinned((p) => (p === id ? null : id)),
    "aria-pressed": pinned === id,
  });

  const chartPins: { id: MarkId; x: number; y: number }[] = [
    ...pins.map((p) => ({ id: String(p.mark), x: p.x, y: p.y })),
    { id: String(range.mark), x: range.x + range.w / 2, y: range.y + range.h * 0.75 },
    ...letters.flatMap((l) => (limitPins[l] ? [{ id: l, ...limitPins[l]! }] : [])),
  ];

  return (
    <div className="h3" data-connecting={active ? "" : undefined}>
      <nav className="h3-nav" aria-label="Reading">
        <span className="h3-wordmark">ChartReader</span>
        <div className="flex items-center gap-1">
          <button type="button" className="h3-btn h3-btn-text h3-hide-sm">
            Read another chart
          </button>
          <button type="button" className="h3-btn h3-btn-secondary">
            Copy reading as image
          </button>
        </div>
      </nav>

      <main className="h3-main">
        <header>
          <p className="h3-overline">Dual-axis bar chart · 2019 to early 2026</p>
          <h1 className="h3-display mt-4">
            U.S. airports handle about <N>2.4</N> to <N>2.7</N>&nbsp;million passengers a day, back above 2019 levels.
          </h1>
          <p className="h3-sub c-muted mt-4">
            The airline fare index has climbed to about <N>116</N> (Feb.&nbsp;2020&nbsp;=&nbsp;<N>100</N>), near its 2022
            peak of about <N>120</N>. All values are estimated from the drawing.
          </p>
        </header>

        <div className="h3-row2">
          <figure className="m-0 min-w-0">
            <figcaption>
              <p className="h3-chart-title">U.S. Airports Remain Busy Despite Surging Prices</p>
              <p className="h3-chart-sub c-muted">As forwarded · Statista · 2019 to early 2026 · marks match the notes below</p>
            </figcaption>
            <div className="relative mt-4">
              <Image
                src={chart}
                alt="Bar chart titled U.S. Airports Remain Busy Despite Surging Prices: daily passenger volume as blue bars on the left axis, airline fare index as a red line on the right axis, 2019 to 2026."
                sizes="(min-width: 1024px) 640px, 100vw"
                className="h3-img block h-auto w-full"
                loading="eager"
              />
              <span
                className="c-range"
                style={{ left: `${range.x * 100}%`, top: `${range.y * 100}%`, width: `${range.w * 100}%`, height: `${range.h * 100}%` }}
              />
              {answer === "open" ? (
                <span
                  className="c-spot"
                  aria-hidden="true"
                  style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, width: `${spot.d * 100}%`, aspectRatio: "1" }}
                />
              ) : null}
              {chartPins.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="h3-pin"
                  data-active={active === p.id ? "" : undefined}
                  style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
                  aria-label={/\d/.test(p.id) ? `Claim ${p.id}` : `Limit ${p.id}`}
                  {...connect(p.id)}
                >
                  <H3Mark id={p.id} place="chart" />
                </button>
              ))}
            </div>
            <p className="h3-meta c-muted mt-3">Hover a mark or a note to connect them. Click to pin.</p>
          </figure>

          <section aria-labelledby="h3-values" className="min-w-0">
            <SectionHead id="h3-values" title="Values read off the chart" count={`${rows.length} rows`} />
            <table className="h3-table w-full border-collapse">
              <thead>
                <tr>
                  <th scope="col" className="h3-meta c-muted pr-2 text-start">When</th>
                  <th scope="col" className="h3-meta c-muted px-2 text-end">Passengers, M/day</th>
                  <th scope="col" className="h3-meta c-muted pl-2 text-end">Fare index</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.when}>
                    <th scope="row" className="pr-2 text-start font-[inherit]">
                      <span className="flex items-center gap-2 whitespace-nowrap">
                        {r.when}
                        {r.mark ? <H3Mark id={String(r.mark)} place="list" /> : null}
                      </span>
                    </th>
                    <td className="px-2 text-end">
                      {r.pax ? <TableNumber value={r.pax} decimals={r.paxPad ? 2 : undefined} /> : <span className="c-muted">–</span>}
                    </td>
                    <td className="pl-2 text-end">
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
            <p className="h3-meta c-muted mt-3">
              Fare index: Feb.&nbsp;2020&nbsp;=&nbsp;<N>100</N>. Estimated from the gridlines; a dash means no reading.
            </p>
          </section>

          <section aria-labelledby="h3-checked" className="min-w-0">
            <SectionHead id="h3-checked" title="Checked with you" count="2 questions" />
            <ul className="h3-list">
              <li className="flex gap-3">
                <Well kind="confirmed" spec={spec} />
                <div className="min-w-0">
                  <p className="h3-question">Does the fare axis start at 60 or at 0?</p>
                  <p className="mt-2">
                    <Status kind="confirmed" spec={spec}>
                      Confirmed: starts at 60
                    </Status>
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <Well kind={axis.kind} spec={spec} />
                <div className="min-w-0">
                  <p className="h3-question">
                    Which axis does the red line use?
                    {answer === "open" ? <span className="c-muted"> The circle on the chart marks the right axis.</span> : null}
                  </p>
                  {answer === "open" ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button type="button" className="h3-btn h3-btn-secondary" onClick={() => onAnswer("right")}>
                        Right axis, 60 to 120
                      </button>
                      <button type="button" className="h3-btn h3-btn-secondary" onClick={() => onAnswer("left")}>
                        Left axis, 0.0 to 3.0
                      </button>
                      <button type="button" className="h3-btn h3-btn-text" onClick={() => onAnswer("skipped")}>
                        Skip
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="mt-2">
                        <Status kind={axis.kind} spec={spec}>
                          {axis.text}
                        </Status>
                      </p>
                      <button type="button" className="c-link h3-meta mt-2" onClick={() => onAnswer("open")}>
                        Change this answer
                      </button>
                    </>
                  )}
                </div>
              </li>
            </ul>
          </section>
        </div>

        <div className="h3-row3">
          <section aria-labelledby="h3-shows" className="min-w-0">
            <SectionHead id="h3-shows" title="What it shows" count={`${claims.length} claims`} />
            <ol className="h3-list">
              {claims.map((c) => {
                const id = String(c.mark);
                return (
                  <li key={id} className="h3-note" data-active={active === id ? "" : undefined} onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)}>
                    <button type="button" className="h3-note-mark" aria-label={`Show claim ${id} on the chart`} {...connect(id)}>
                      <H3Mark id={id} place="list" />
                    </button>
                    <div className="min-w-0">
                      <p className="h3-prose">{c.text}</p>
                      <p className="h3-note-meta">
                        <Tag dashed={c.basis === "Interpretation"}>{c.basis}</Tag>
                        <span className="h3-meta c-muted">{claimMeta[id]}</span>
                        {c.status ? (
                          <Status kind={c.status.kind} spec={spec}>
                            {c.status.text}
                          </Status>
                        ) : null}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-labelledby="h3-cant" className="min-w-0">
            <SectionHead id="h3-cant" title="What it can’t tell you" count={`${limits.length} limits`} />
            <ul className="h3-list">
              {limits.map((l, i) => {
                const id = letters[i];
                return (
                  <li key={id} className="h3-note" data-active={active === id ? "" : undefined} onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)}>
                    <button
                      type="button"
                      className="h3-note-mark"
                      aria-label={limitPins[id] ? `Show limit ${id} on the chart` : `Limit ${id} covers the whole chart`}
                      {...connect(id)}
                    >
                      <H3Mark id={id} place="list" />
                    </button>
                    <div className="min-w-0">
                      <p className="h3-prose">{l.text}</p>
                      <p className="h3-note-meta">
                        <Tag>{l.kind.replace(/^Trap: /, "Trap · ")}</Tag>
                        <span className="h3-meta c-muted">{limitMeta[id]}</span>
                        {l.status ? (
                          <Status kind={l.status.kind} spec={spec}>
                            {l.status.text}
                          </Status>
                        ) : null}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <SpecPanel spec={spec} mode={mode} renderMark={(n, slot) => <H3Mark id={String(n)} slot={(slot - 1) % H3_MARKS.length} place="chart" />}>
          <Harbor3Notes spec={spec} />
        </SpecPanel>
      </main>
    </div>
  );
}

// ---- Prototype notes: sizes against the reading layout, the button decision, the marks ----

const sizes: [string, string, string][] = [
  ["Overline", "12px mono, uppercase, 0.08em", "Chivo Mono 12.26px, uppercase, 0.08em, colored teal (L 0.5)"],
  ["Headline", "44px / 1.08, −0.03em, ~900px", "Stack Sans Headline 600, 44px / 1.08, −0.025em, 900px; 30px on a phone"],
  ["Subheading", "~18px / 1.55, ~620px", "18px / 1.55, 620px, muted"],
  ["Chart title / subtitle", "18px / 13px", "Headline 600 18px / Text 13px"],
  ["Section headers", "12px mono uppercase, count right, hairline", "Chivo Mono 12.26px uppercase, 0.08em, count right, hairline"],
  ["Claim and limit text", "16.5px / 1.55", "16px / 1.55: Stack Sans Text's x-height (0.563em) makes 16px read like 16.5px in the source face"],
  ["Metadata / tags", "13px and 12px; tags 24px tall", "13px body face (mono stays overline-only) / 12px tags, 24px tall"],
  ["Mark numbers", "26px circles, 12px numeral", "26px circles (claims), 26px rounded squares (limits), 12px numeral 600"],
  ["Values table / question", "~14–15px, tabular", "14px tabular table, 15px questions"],
  ["Buttons", "—", "Full pills, 32px tall, 14px labels at 460; nav pills 32px"],
  ["Nav", "—", "545 × 44px pill, 12px from the top, wordmark 15px Headline 600"],
];

function Harbor3Notes({ spec }: { spec: Spec }) {
  const ev = h3MarkEvidence(spec);
  const opts = h3ButtonOptions();
  return (
    <div className="mt-10 flex flex-col gap-10">
      <div>
        <h3 className="text-label c-muted">Type sizes: the reading layout’s source next to Harbor 3 (prototype only)</h3>
        <table className="h3-table mt-2 w-full border-collapse">
          <thead>
            <tr>
              <th scope="col" className="h3-meta c-muted pr-3 text-start">Role</th>
              <th scope="col" className="h3-meta c-muted px-3 text-start">Reading layout</th>
              <th scope="col" className="h3-meta c-muted pl-3 text-start">Harbor 3</th>
            </tr>
          </thead>
          <tbody>
            {sizes.map(([r, a, b]) => (
              <tr key={r}>
                <th scope="row" className="pr-3 text-start font-[inherit]">{r}</th>
                <td className="c-muted px-3">{a}</td>
                <td className="pl-3">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h3 className="text-label c-muted">The primary button: three ways to label the site’s blue</h3>
        <ul className="mt-3 grid gap-6 md:grid-cols-3">
          {opts.map((o, i) => (
            <li key={o.name} className="flex flex-col items-start gap-2">
              <span className="h3-btn h3-btn-sample" data-large={i === 2 ? "" : undefined} style={{ background: o.bg, color: o.fg }}>
                Copy reading as image
              </span>
              <span className="h3-meta">{o.name}</span>
              <span className="h3-meta c-muted">
                {o.ratio.toFixed(2)}:1 · Lc {o.lc.toFixed(1)}. {o.note}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-label c-muted">Marks and states: why a mark doesn’t read as a status</h3>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {ev.map((r, i) => (
            <li key={r.label} className="flex items-start gap-3">
              <H3Mark id={String(i + 1)} place="list" />
              <span className="h3-meta">
                {r.label} ({r.site} → {r.css}): nearest state {r.near.name}, {r.near.gap}° away; nearest series hue {r.series.name},{" "}
                {r.series.gap}° away
              </span>
            </li>
          ))}
        </ul>
        <p className="h3-meta c-muted mt-3 max-w-[80ch]">
          Three rules keep them apart. A pastel pill with an icon and words is a state; a solid saturated shape with a number
          or letter is a mark; an outline is a label. Marks never use the state hues (sky, saffron, lime, pink). And no mark
          ever carries a word. What can’t be avoided: with four state hues out of the site’s palette, only four mark hues
          remain, so nine marks share them and color alone can’t name a mark.
        </p>
      </div>

      <div>
        <h3 className="text-label c-muted">Control sampler: flat, pills, no shadows</h3>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" className="h3-btn h3-btn-primary">Primary</button>
          <button type="button" className="h3-btn h3-btn-secondary">Secondary</button>
          <button type="button" className="h3-btn h3-btn-text">Cancel</button>
          {/* Only lavender: a mint "Learn more" would wear Confirmed's color, and a pastel fill
              is how this direction says "state". */}
          <span className="h3-pill" data-tone="lavender">Learn more</span>
          <Status kind="confirmed" spec={spec}>Confirmed</Status>
          <Status kind="unconfirmed" spec={spec}>Unconfirmed</Status>
          <Status kind="unreadable" spec={spec}>Unreadable</Status>
          <Status kind="asking" spec={spec}>Waiting on your answer</Status>
        </div>
        <div className="mt-4 grid max-w-xl gap-3">
          <label className="h3-meta font-[460]" htmlFor="h3-sample">
            Axis starts at
          </label>
          <input id="h3-sample" className="h3-input" defaultValue="60" inputMode="decimal" />
          <p className="h3-message h3-question">A message: a pale fill, no border.</p>
          <p className="h3-meta c-muted flex items-center gap-2">
            <Icon kind="confirmed" solid /> The lime check circle, with a dark check.
          </p>
        </div>
      </div>
    </div>
  );
}
