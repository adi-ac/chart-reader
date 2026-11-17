// PROTOTYPE /proto/color — throwaway. Harbor 3: Harbor with the marketing site's flat language,
// laid out like the reading layout. Nothing is boxed: no card fills, borders or shadows around
// sections, only a hairline under each section header and between list items. The floating
// pill nav is the one surface with an edge. Every size, radius and color here is
// prototype-only (proto.css, .h3-*); nothing touches the real tokens.
import Image from "next/image";
import { type CSSProperties, type ReactNode, useState } from "react";
import chart from "./chart.jpg";
import { type Answer, Icon, N, Status, buildContent, pins, range, spot } from "./content";
import { type Mode, type Spec, H3_PASTELS, H3_STATE_HUES, h3ButtonOptions, h3PastelEvidence } from "./directions";
import { SpecPanel } from "./reading";

type MarkId = string; // "1"–"4" for claims, "A"–"E" for limits

// Pastel per mark. Nine marks, four pastels: claims take them in order, limits cycle from
// the third. Only the active pair is ever colored, so a shared pastel never shows twice.
const pastelOf = (id: MarkId) => {
  const n = /\d/.test(id) ? Number(id) - 1 : id.charCodeAt(0) - 65 + 2;
  return n % H3_PASTELS.length;
};

// Where each limit points on the chart (fractions of the image). Estimated covers the
// whole chart, so it has no pin.
const limitPins: Record<string, { x: number; y: number } | null> = {
  A: { x: 0.6, y: 0.31 }, // the legend: which series goes with which axis
  B: { x: 0.905, y: 0.745 }, // the fare axis's lowest label, 60
  C: { x: 0.835, y: 0.43 }, // just above the gap in the red line, mid-2025, clear of mark 3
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

// A mark: white with #181818 at rest, its pastel when it (or its partner) is active.
function H3Mark({ id, place, on }: { id: MarkId; place: "chart" | "list"; on?: boolean }) {
  const style = { "--mp": `var(--h3-pastel-${pastelOf(id) + 1})` } as CSSProperties;
  return (
    <span className="h3-mark" data-shape={/\d/.test(id) ? "circle" : "square"} data-place={place} data-on={on ? "" : undefined} style={style}>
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

export function Reading3({ spec, mode, answer }: { spec: Spec; mode: Mode; answer: Answer }) {
  const { claims, limits } = buildContent(answer);
  const [hover, setHover] = useState<MarkId | null>(null);
  const [pinned, setPinned] = useState<MarkId | null>(null);
  const active = hover ?? pinned;
  const letters = limits.map((_, i) => String.fromCharCode(65 + i));
  // Hover, keyboard focus and tap all connect a pair; a click or tap also pins it.
  const connect = (id: MarkId) => ({
    onMouseEnter: () => setHover(id),
    onMouseLeave: () => setHover(null),
    onFocus: () => setHover(id),
    onBlur: () => setHover(null),
    onClick: () => setPinned((p) => (p === id ? null : id)),
    "aria-pressed": pinned === id,
  });
  const shape = (id: MarkId) => (/\d/.test(id) ? "circle" : "square");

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

        <figure className="h3-chart">
          <div className="relative">
            <Image
              src={chart}
              alt="Bar chart titled U.S. Airports Remain Busy Despite Surging Prices: daily passenger volume as blue bars on the left axis, airline fare index as a red line on the right axis, 2019 to 2026."
              sizes="(min-width: 800px) 720px, 100vw"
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
                data-shape={shape(p.id)}
                data-active={active === p.id ? "" : undefined}
                style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
                aria-label={shape(p.id) === "circle" ? `Claim ${p.id}` : `Limit ${p.id}`}
                {...connect(p.id)}
              >
                <H3Mark id={p.id} place="chart" on={active === p.id} />
              </button>
            ))}
          </div>
          <figcaption className="h3-meta c-muted mt-3">Hover, focus or tap a mark or a note to connect them. Click or tap to pin.</figcaption>
        </figure>

        <div className="h3-row3">
          <section aria-labelledby="h3-shows" className="min-w-0">
            <SectionHead id="h3-shows" title="What it shows" count={`${claims.length} claims`} />
            <ol className="h3-list">
              {claims.map((c) => {
                const id = String(c.mark);
                return (
                  <li key={id} className="h3-note" data-active={active === id ? "" : undefined} onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)}>
                    <button type="button" className="h3-note-mark" data-shape="circle" aria-label={`Show claim ${id} on the chart`} {...connect(id)}>
                      <H3Mark id={id} place="list" on={active === id} />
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
                      data-shape="square"
                      aria-label={limitPins[id] ? `Show limit ${id} on the chart` : `Limit ${id} covers the whole chart`}
                      {...connect(id)}
                    >
                      <H3Mark id={id} place="list" on={active === id} />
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

        <SpecPanel spec={spec} mode={mode} renderMark={(n) => <H3Mark id={String(n)} place="chart" />}>
          <Harbor3Notes spec={spec} />
        </SpecPanel>
      </main>
    </div>
  );
}

// ---- Prototype notes: sizes against the reading layout, the button decision, the marks ----

const sizes: [string, string, string][] = [
  ["Overline", "12px mono, uppercase, 0.08em", "Chivo Mono 12.26px, uppercase, 0.08em, muted like the subheading"],
  ["Headline", "44px / 1.08, −0.03em, ~900px", "Stack Sans Headline 600, 44px / 1.08, −0.025em, 900px; 30px on a phone"],
  ["Subheading", "~18px / 1.55, ~620px", "18px / 1.55, 620px, muted"],
  ["Chart title / subtitle", "18px / 13px", "Headline 600 18px / Text 13px"],
  ["Section headers", "12px mono uppercase, count right, hairline", "Chivo Mono 12.26px uppercase, 0.08em, count right, hairline"],
  ["Claim and limit text", "16.5px / 1.55", "16px / 1.55: Stack Sans Text's x-height (0.563em) makes 16px read like 16.5px in the source face"],
  ["Metadata / tags", "13px and 12px; tags 24px tall", "13px body face (mono stays overline-only) / 12px tags, 24px tall"],
  ["Mark numbers", "26px circles, 12px numeral", "26px white circles (claims) and rounded squares (limits), 12px #181818 numeral 600"],
  ["Values table / question", "~14–15px, tabular", "14px tabular table, 15px questions"],
  ["Buttons", "—", "Full pills, 32px tall, 14px labels at 460; nav pills 32px"],
  ["Nav", "—", "545 × 44px pill, 12px from the top, wordmark 15px Headline 600"],
];

function Harbor3Notes({ spec }: { spec: Spec }) {
  const ev = h3PastelEvidence(spec);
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
        <h3 className="text-label c-muted">Hover pastels: hue, distance from each state hue, and #181818 on each</h3>
        <div className="mt-2 overflow-x-auto">
        <table className="h3-table w-full min-w-[640px] border-collapse">
          <thead>
            <tr>
              <th scope="col" className="h3-meta c-muted pr-3 text-start">Pastel</th>
              {H3_STATE_HUES.map((st) => (
                <th key={st.name} scope="col" className="h3-meta c-muted px-2 text-end">
                  {st.name} {st.H}°
                </th>
              ))}
              <th scope="col" className="h3-meta c-muted pl-3 text-end">#181818</th>
            </tr>
          </thead>
          <tbody>
            {ev.map((r) => (
              <tr key={r.label}>
                <th scope="row" className="pr-3 text-start font-[inherit]">
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <span className="h3-mark" data-shape="circle" data-on="" style={{ "--mp": r.css } as CSSProperties}>
                      A
                    </span>
                    {r.label} {r.H}°
                  </span>
                </th>
                {r.gaps.map((g) => (
                  <td key={g.name} className="px-2 text-end">
                    {g.gap}°
                  </td>
                ))}
                <td className="pl-3 text-end whitespace-nowrap">
                  {r.ratio.toFixed(2)}:1 · Lc {r.lc.toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <p className="h3-meta c-muted mt-3 max-w-[80ch]">
          Nine marks (four claims, five limits), four pastels. With every state hue kept 30° clear, only 14–68°, 185–219° and
          279–314° are left, and they hold four pastels you can tell apart: coral and apricot share the warm gap, 30° apart,
          the tightest pair. Reuse stays unambiguous because only the active pair is ever colored; every other mark is
          white, so two marks with the same pastel never show at once. The cost: a pastel is a highlight, not a name.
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
