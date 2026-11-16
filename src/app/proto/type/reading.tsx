// PROTOTYPE /proto/type — throwaway. The same real reading, set in whichever direction is active.
// Content: the 2026-11-15 link-1 read of test-set/dual-axis-1_0288.jpg (run 2), lightly trimmed.
import Image from "next/image";
import type { ReactNode } from "react";
import chart from "./chart.jpg";
import { type Direction, describe, roleNames, rolesFor, scaleLabel } from "./variants";

// Numbers in running text: the surrounding face, proportional figures.
function N({ children }: { children: ReactNode }) {
  return <span className="r-num">{children}</span>;
}


// A column value: separators get their own span so a direction can set them
// narrow while the digits stay tabular. `pad` holds space for missing trailing
// digits with an invisible tabular zero, so decimals stay aligned.
function Col({ v, pad = 0 }: { v?: string; pad?: number }) {
  if (!v) return <span className="text-fg-muted">–</span>;
  return (
    <>
      {v.split(/([.,])/).map((part, i) =>
        part === "." || part === "," ? (
          <span key={i} className="r-sep">
            {part}
          </span>
        ) : (
          part
        ),
      )}
      {pad > 0 ? (
        <span aria-hidden="true" className="invisible select-none">
          {"0".repeat(pad)}
        </span>
      ) : null}
    </>
  );
}

const claims = [
  {
    mark: 1,
    basis: "Read off chart",
    text: (
      <>
        In 2019, average daily passenger volume peaked at about <N>2.55</N>&nbsp;million in
        mid-year.
      </>
    ),
  },
  {
    mark: 2,
    basis: "Read off chart",
    text: (
      <>
        The most recent bar, in early 2026, is about <N>2.7</N>&nbsp;million passengers a day.
        That is above the 2019 peak of about <N>2.55</N>&nbsp;million.
      </>
    ),
  },
  {
    mark: 3,
    basis: "Calculated",
    text: (
      <>
        Fares rose about <N>29%</N> from their 2025 low. The index went from about <N>90</N> to
        about <N>116</N> in early 2026. Both values are estimated.
      </>
    ),
  },
  {
    mark: 4,
    basis: "Interpretation",
    text: (
      <>
        Passenger volume stayed around <N>2.4</N> to <N>2.7</N>&nbsp;million a day through 2025
        and early 2026 while fares rose. The chart shows the two moving at the same time. It
        doesn’t show that one affects the other.
      </>
    ),
  },
];

const limits = [
  {
    kind: "Trap: dual axes",
    text: (
      <>
        Two different scales share one plot. Bars use the left axis (millions of passengers per
        day). The red line uses the right axis (fare index). Don’t compare the line’s height with
        the bars. Where the line crosses the bars means nothing.
      </>
    ),
  },
  {
    kind: "Trap: truncated axis",
    text: (
      <>
        The fare axis starts at <N>60</N>, not <N>0</N>, so fare swings look bigger than they
        are. A move from <N>90</N> to <N>116</N> is about a <N>29%</N> rise, not a near-doubling.
      </>
    ),
  },
  {
    kind: "Missing time range",
    text: (
      <>
        Months aren’t labelled, only years. The last month shown in 2026 isn’t printed, so
        “latest” means the last bar and point drawn.
      </>
    ),
  },
  {
    kind: "Estimated",
    text: (
      <>
        No values are printed on the bars or the line. Every number here is estimated from the
        gridlines and may be off by a few hundredths of a million or one to two index points.
      </>
    ),
  },
];

const rows: { mark?: number; when: string; pax?: string; paxPad?: number; fare?: string }[] = [
  { mark: 1, when: "Mid-2019", pax: "2.55" },
  { when: "Spring 2020", pax: "0.13" },
  { when: "Mid-2020", fare: "69" },
  { when: "2022", fare: "120" },
  { when: "Mid-2024", pax: "2.74" },
  { mark: 3, when: "2025 low", fare: "90" },
  { mark: 2, when: "Early 2026", pax: "2.7", paxPad: 1, fare: "116" },
];

// Mark positions as fractions of the image, from the read's evidence regions.
const pins = [
  { mark: 1, x: 0.1235, y: 0.375 },
  { mark: 2, x: 0.918, y: 0.345 },
  { mark: 3, x: 0.788, y: 0.505 },
];
const range = { mark: 4, x: 0.745, y: 0.33, w: 0.18, h: 0.417 };

function Mark({ n, solid }: { n: number; solid?: boolean }) {
  return (
    <span
      className={`r-mark inline-grid size-[calc(var(--label-size)*1.9)] shrink-0 place-items-center rounded-full ${
        solid ? "bg-fg text-bg" : "border border-fg/40 text-fg"
      }`}
      aria-label={`Mark ${n}`}
    >
      {n}
    </span>
  );
}

export function Reading({ d }: { d: Direction }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pt-10 pb-36 sm:px-8 sm:pt-16">
      <header className="max-w-3xl">
        <p className="r-overline text-fg-muted">Dual-axis bar chart · 2019 to early 2026</p>
        <h1 className="r-headline mt-3">
          U.S. airports handle about <N>2.4</N> to <N>2.7</N>&nbsp;million passengers a day, back
          above 2019 levels.
        </h1>
        <p
          className={`r-lede mt-4 max-w-prose ${rolesFor(d).lede.muted ? "text-fg-muted" : "text-fg"}`}
        >
          The airline fare index has climbed to about <N>116</N> (Feb.&nbsp;2020&nbsp;=&nbsp;
          <N>100</N>), near its 2022 peak of about <N>120</N>. All values are estimated from the
          drawing.
        </p>
      </header>

      <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2">
        <figure className="m-0">
          <div className="relative overflow-hidden rounded-md border border-fg/10">
            <Image
              src={chart}
              alt="Bar chart titled U.S. Airports Remain Busy Despite Surging Prices: daily passenger volume as blue bars on the left axis, airline fare index as a red line on the right axis, 2019 to 2026."
              sizes="(min-width: 1024px) 560px, 100vw"
              className="block h-auto w-full"
              loading="eager"
            />
            {pins.map((p) => (
              <span
                key={p.mark}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
              >
                <Mark n={p.mark} solid />
              </span>
            ))}
            <span
              className="absolute rounded-sm border-2 border-dashed border-fg/70"
              style={{
                left: `${range.x * 100}%`,
                top: `${range.y * 100}%`,
                width: `${range.w * 100}%`,
                height: `${range.h * 100}%`,
              }}
            >
              <span className="absolute top-3/4 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <Mark n={range.mark} solid />
              </span>
            </span>
          </div>
          <figcaption className="r-caption mt-3 text-fg-muted">
            The forwarded chart. Numbered marks match the claims.
          </figcaption>
        </figure>

        <section aria-labelledby="shows">
          <h2 id="shows" className="r-section">
            What it shows
          </h2>
          <ol className="mt-5 flex flex-col gap-5">
            {claims.map((c) => (
              <li key={c.mark} className="flex gap-3">
                <Mark n={c.mark} />
                <div className="max-w-prose">
                  <p className="r-label text-fg-muted">{c.basis}</p>
                  <p className="r-body mt-1">{c.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="cant">
          <h2 id="cant" className="r-section">
            What it can’t tell you
          </h2>
          <ul className="mt-5 flex flex-col">
            {limits.map((l) => (
              <li key={l.kind} className="max-w-prose border-t border-fg/10 py-4 first:border-t-0 first:pt-0">
                <p className="r-label text-fg-muted">{l.kind}</p>
                <p className="r-body mt-1">{l.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="values">
          <h2 id="values" className="r-section">
            Values read off the chart
          </h2>
          <table className="mt-5 w-full border-collapse">
            <thead>
              <tr className="border-b border-fg/20">
                <th scope="col" className="r-label pr-3 pb-2 text-start align-bottom text-fg-muted">
                  When
                </th>
                <th scope="col" className="r-label px-3 pb-2 text-end align-bottom text-fg-muted">
                  Passengers, millions a day
                </th>
                <th scope="col" className="r-label pb-2 pl-3 text-end align-bottom text-fg-muted">
                  Fare index, Feb.&nbsp;2020&nbsp;=&nbsp;<N>100</N>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.when} className="border-b border-fg/10">
                  <th scope="row" className="r-body py-2 pr-3 text-start">
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      {r.when}
                      {r.mark ? <Mark n={r.mark} /> : null}
                    </span>
                  </th>
                  <td className="r-col px-3 py-2">
                    <Col v={r.pax} pad={r.paxPad} />
                  </td>
                  <td className="r-col py-2 pl-3">
                    <Col v={r.fare} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="r-caption mt-3 text-fg-muted">
            Estimated from the gridlines. A dash means that series has no reading at that point.
          </p>
        </section>
      </div>

      <section aria-labelledby="spec" className="mt-20 border-t border-fg/20 pt-8">
        <p className="r-overline text-fg-muted">Prototype: this direction</p>
        <h2 id="spec" className="r-section mt-2">
          {d.name}
        </h2>
        <p className="r-body mt-2 max-w-prose">{d.character}.</p>
        <dl className="r-body mt-4 grid max-w-3xl grid-cols-[auto_1fr] gap-x-6 gap-y-1">
          <dt className="text-fg-muted">Headings</dt>
          <dd className="m-0">
            {d.heading.label}, weight {d.heading.wt}
          </dd>
          <dt className="text-fg-muted">Text and numbers</dt>
          <dd className="m-0">
            {d.body.label}, {+(16 * d.body.scale).toFixed(2)}px
            {d.body.wt ? `, weight ${d.body.wt}` : ""}
          </dd>
          <dt className="text-fg-muted">Overlines only</dt>
          <dd className="m-0">{d.mono.label}</dd>
          <dt className="text-fg-muted">Figures</dt>
          <dd className="m-0">
            {d.body.tabularOnly
              ? "Tabular everywhere (this face has no proportional figures); narrow “.” and “,” in tables"
              : "Proportional in prose; tabular in tables, with narrow “.” and “,”"}
          </dd>
          <dt className="text-fg-muted">Scale</dt>
          <dd className="m-0">{scaleLabel}</dd>
        </dl>
        <ul className="mt-6 flex flex-col">
          {roleNames.map((name) => (
            <li
              key={name}
              className="grid gap-x-6 gap-y-1 border-t border-fg/10 py-3 sm:grid-cols-[minmax(0,1fr)_18rem] sm:items-baseline"
            >
              <span className={`r-${name}`}>
                {name[0].toUpperCase() + name.slice(1)} 2.74
              </span>
              <span className="r-caption text-fg-muted">{describe(rolesFor(d)[name], d)}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
