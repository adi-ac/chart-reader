// PROTOTYPE /proto/color — throwaway. The reading screen from /proto/type (round 5), set in the
// final type system, with the active color direction applied.
// Content: the 2026-11-15 link-1 read of test-set/dual-axis-1_0288.jpg (run 2), lightly trimmed.
// That run asked no questions. The two questions here are staged so every status shows; the
// unconfirmed time range and the unreadable mid-2025 fares are real properties of the chart.
import Image from "next/image";
import type { ReactNode } from "react";
import { TableNumber } from "@/components/ui/TableNumber";
import chart from "./chart.jpg";
import { type Mode, type Spec, type StatusId, checks, markChecks, marks, remapAnchors, seriesChecks, tokens } from "./directions";
import plain from "./plain.jpg";
import stacked from "./stacked.jpg";

export type Answer = "open" | "right" | "left" | "skipped";
type StatusKind = StatusId | "asking";

function N({ children }: { children: ReactNode }) {
  return <span className="nums-prose whitespace-nowrap">{children}</span>;
}

function Icon({ kind, solid }: { kind: StatusKind; solid?: boolean }) {
  const common = {
    width: 14,
    height: 14,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    "aria-hidden": true,
  } as const;
  // Harbor: a solid green circle with the check knocked out of it.
  if (kind === "confirmed" && solid)
    return (
      <svg {...common} stroke="none">
        <circle cx="8" cy="8" r="7.5" fill="var(--c-check-solid)" />
        <path d="M4.8 8.3l2.2 2.2 4.2-4.4" fill="none" stroke="var(--c-check-mark)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (kind === "confirmed")
    return (
      <svg {...common}>
        <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (kind === "unconfirmed")
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="6" />
        <path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" stroke="none" />
      </svg>
    );
  if (kind === "unreadable")
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="6" />
        <path d="M3.8 12.2l8.4-8.4" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="8" cy="8" r="6" />
      <path d="M6.2 6.3a1.9 1.9 0 1 1 2.6 1.8c-.5.2-.8.6-.8 1.1v.4" strokeLinecap="round" />
      <circle cx="8" cy="11.6" r=".4" fill="currentColor" />
    </svg>
  );
}

function Status({ kind, spec, children }: { kind: StatusKind; spec: Spec; children: ReactNode }) {
  return (
    <span className="c-status text-label" data-status={kind} data-style={spec.statusStyle}>
      <Icon kind={kind} solid={!!spec.solidCheck} />
      <span>{children}</span>
    </span>
  );
}

// A round pastel well holding the status icon (Harbor's checked list).
function Well({ kind, spec }: { kind: StatusKind; spec: Spec }) {
  return (
    <span className="c-well" data-status={kind} aria-hidden="true">
      <Icon kind={kind} solid={!!spec.solidCheck} />
    </span>
  );
}

function Mark({ n, spec, place }: { n: number; spec: Spec; place: "chart" | "text" }) {
  const halo = spec.marks.style === "halo" && place === "chart";
  return (
    <span
      className={`c-mark ${halo ? "text-body" : "text-label"}`}
      data-style={spec.marks.style}
      data-place={place}
      aria-label={`Mark ${n}`}
    >
      {n}
    </span>
  );
}

function Pin({ x, y, n, spec }: { x: number; y: number; n: number; spec: Spec }) {
  return (
    <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x * 100}%`, top: `${y * 100}%` }}>
      <Mark n={n} spec={spec} place="chart" />
    </span>
  );
}

const pins = [
  { mark: 1, x: 0.1235, y: 0.375 },
  { mark: 2, x: 0.918, y: 0.345 },
  { mark: 3, x: 0.788, y: 0.505 },
];
const range = { mark: 4, x: 0.745, y: 0.33, w: 0.18, h: 0.417 };
// The spotlight for the open question: the right axis's 90–110 labels.
const spot = { x: 0.955, y: 0.48, d: 0.09 };

function axisStatus(a: Answer): { kind: StatusKind; text: string } {
  if (a === "open") return { kind: "asking", text: "Waiting on your answer" };
  if (a === "skipped") return { kind: "unconfirmed", text: "Unconfirmed: assumed the red line uses the right axis" };
  return { kind: "confirmed", text: `Confirmed: the red line uses the ${a} axis` };
}

export function Reading({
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
  const axis = axisStatus(answer);

  const claims: { mark: number; basis: string; text: ReactNode; status?: { kind: StatusKind; text: string } }[] = [
    {
      mark: 1,
      basis: "Read off chart",
      text: (
        <>
          In 2019, average daily passenger volume peaked at about <N>2.55</N>&nbsp;million in mid-year.
        </>
      ),
    },
    {
      mark: 2,
      basis: "Read off chart",
      text: (
        <>
          The most recent bar, in early 2026, is about <N>2.7</N>&nbsp;million passengers a day. That is above the 2019
          peak of about <N>2.55</N>&nbsp;million.
        </>
      ),
      status: { kind: "unconfirmed", text: "Unconfirmed: the last month shown isn’t printed" },
    },
    {
      mark: 3,
      basis: "Calculated",
      text: (
        <>
          Fares rose about <N>29%</N> from their 2025 low. The index went from about <N>90</N> to about <N>116</N> in
          early 2026. Both values are estimated.
        </>
      ),
      status: axis,
    },
    {
      mark: 4,
      basis: "Interpretation",
      text: (
        <>
          Passenger volume stayed around <N>2.4</N> to <N>2.7</N>&nbsp;million a day through 2025 and early 2026 while
          fares rose. The chart shows the two moving at the same time. It doesn’t show that one affects the other.
        </>
      ),
    },
  ];

  const limits: { kind: string; text: ReactNode; status?: { kind: StatusKind; text: string } }[] = [
    {
      kind: "Trap: dual axes",
      text: (
        <>
          Two different scales share one plot. Bars use the left axis (millions of passengers per day). The red line uses
          the right axis (fare index). Don’t compare the line’s height with the bars. Where the line crosses the bars
          means nothing.
        </>
      ),
      status: axis,
    },
    {
      kind: "Trap: truncated axis",
      text: (
        <>
          The fare axis starts at <N>60</N>, not <N>0</N>, so fare swings look bigger than they are. A move from{" "}
          <N>90</N> to <N>116</N> is about a <N>29%</N> rise, not a near-doubling.
        </>
      ),
      status: { kind: "confirmed", text: "Confirmed: the fare axis starts at 60" },
    },
    {
      kind: "Fares in mid-2025",
      text: <>The red line breaks off for a few months in 2025. Nothing was read there, and nothing is guessed.</>,
      status: { kind: "unreadable", text: "Unreadable: no line drawn" },
    },
    {
      kind: "Missing time range",
      text: (
        <>
          Months aren’t labelled, only years. The last month shown in 2026 isn’t printed, so “latest” means the last bar
          and point drawn.
        </>
      ),
    },
    {
      kind: "Estimated",
      text: (
        <>
          No values are printed on the bars or the line. Every number here is estimated from the gridlines and may be off
          by a few hundredths of a million or one to two index points.
        </>
      ),
    },
  ];

  const rows: { mark?: number; when: string; pax?: string; paxPad?: number; fare?: string | "unreadable" }[] = [
    { mark: 1, when: "Mid-2019", pax: "2.55" },
    { when: "Spring 2020", pax: "0.13" },
    { when: "Mid-2020", fare: "69" },
    { when: "2022", fare: "120" },
    { when: "Mid-2024", pax: "2.74" },
    { mark: 3, when: "2025 low", fare: "90" },
    { when: "Mid-2025", fare: "unreadable" },
    { mark: 2, when: "Early 2026", pax: "2.7", paxPad: 1, fare: "116" },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pt-10 pb-36 sm:px-8 sm:pt-16">
      <header className="max-w-3xl">
        <p className="overline c-muted">Dual-axis bar chart · 2019 to early 2026</p>
        <h1 className="text-display mt-3">
          U.S. airports handle about <N>2.4</N> to <N>2.7</N>&nbsp;million passengers a day, back above 2019 levels.
        </h1>
        <p className="text-lede c-muted mt-4 max-w-prose text-pretty">
          The airline fare index has climbed to about <N>116</N> (Feb.&nbsp;2020&nbsp;=&nbsp;<N>100</N>), near its 2022
          peak of about <N>120</N>. All values are estimated from the drawing.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="c-btn c-btn-primary text-body">
            Copy reading as image
          </button>
          <button type="button" className="c-btn c-btn-secondary text-body">
            Read another chart
          </button>
        </div>
      </header>

      <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <figure className="m-0">
            <div className="relative overflow-hidden rounded-md">
              <Image
                src={chart}
                alt="Bar chart titled U.S. Airports Remain Busy Despite Surging Prices: daily passenger volume as blue bars on the left axis, airline fare index as a red line on the right axis, 2019 to 2026."
                sizes="(min-width: 1024px) 560px, 100vw"
                className="block h-auto w-full"
                loading="eager"
              />
              {pins.map((p) => (
                <Pin key={p.mark} x={p.x} y={p.y} n={p.mark} spec={spec} />
              ))}
              <span
                className="c-range"
                style={{
                  left: `${range.x * 100}%`,
                  top: `${range.y * 100}%`,
                  width: `${range.w * 100}%`,
                  height: `${range.h * 100}%`,
                }}
              >
                <span className="absolute top-3/4 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <Mark n={range.mark} spec={spec} place="chart" />
                </span>
              </span>
              {answer === "open" ? (
                <span
                  className="c-spot"
                  aria-hidden="true"
                  style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, width: `${spot.d * 100}%`, aspectRatio: "1" }}
                />
              ) : null}
            </div>
            <figcaption className="text-caption c-muted mt-3">
              The forwarded chart. Numbered marks match the claims.
            </figcaption>
          </figure>

          {answer === "open" ? (
            <section aria-labelledby="q" className="c-raised rounded-md p-5">
              <p className="overline c-muted">Question 2 of 2</p>
              <h2 id="q" className="text-body mt-2 font-body">
                Which axis does the red line use? The circle marks the right axis.
              </h2>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button type="button" className="c-btn c-btn-choice text-body" onClick={() => onAnswer("right")}>
                  Right axis, 60 to 120
                </button>
                <button type="button" className="c-btn c-btn-choice text-body" onClick={() => onAnswer("left")}>
                  Left axis, 0.0 to 3.0
                </button>
                <button type="button" className="c-link c-skip text-body ml-1" onClick={() => onAnswer("skipped")}>
                  Skip
                </button>
              </div>
            </section>
          ) : null}

          <section aria-labelledby="checked" className="c-raised rounded-md p-5">
            <h2 id="checked" className="text-heading">
              Checked with you
            </h2>
            <ul className="mt-4 flex flex-col">
              <li className="c-rule flex gap-3 border-b pb-3">
                {spec.wells ? <Well kind="confirmed" spec={spec} /> : null}
                <div>
                  <p className="text-body">Does the fare axis start at 60 or at 0?</p>
                  <p className="mt-1">
                    <Status kind="confirmed" spec={spec}>
                      Confirmed: starts at 60
                    </Status>
                  </p>
                </div>
              </li>
              <li className="flex gap-3 pt-3">
                {spec.wells ? <Well kind={axis.kind} spec={spec} /> : null}
                <div>
                  <p className="text-body">Which axis does the red line use?</p>
                  <p className="mt-1">
                    <Status kind={axis.kind} spec={spec}>
                      {answer === "open" ? "Waiting on your answer" : axis.text}
                    </Status>
                  </p>
                </div>
              </li>
            </ul>
            {answer !== "open" ? (
              <button type="button" className="c-link text-body mt-4" onClick={() => onAnswer("open")}>
                Change this answer
              </button>
            ) : null}
          </section>
        </div>

        <section aria-labelledby="shows">
          <h2 id="shows" className="text-heading">
            What it shows
          </h2>
          <ol className="mt-5 flex flex-col gap-5">
            {claims.map((c) => (
              <li key={c.mark} className="flex gap-3">
                <Mark n={c.mark} spec={spec} place="text" />
                <div className="max-w-prose">
                  <p className="text-label c-muted">{c.basis}</p>
                  <p className="text-body mt-1">{c.text}</p>
                  {c.status ? (
                    <p className="mt-2">
                      <Status kind={c.status.kind} spec={spec}>
                        {c.status.text}
                      </Status>
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="cant">
          <h2 id="cant" className="text-heading">
            What it can’t tell you
          </h2>
          <ul className="mt-5 flex flex-col">
            {limits.map((l) => (
              <li key={l.kind} className="c-rule max-w-prose border-t py-4 first:border-t-0 first:pt-0">
                <p className="text-label c-muted">{l.kind}</p>
                <p className="text-body mt-1">{l.text}</p>
                {l.status ? (
                  <p className="mt-2">
                    <Status kind={l.status.kind} spec={spec}>
                      {l.status.text}
                    </Status>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="values">
          <h2 id="values" className="text-heading">
            Values read off the chart
          </h2>
          <table className="mt-5 w-full border-collapse">
            <thead>
              <tr className="c-rule border-b">
                <th scope="col" className="text-label c-muted pr-3 pb-2 text-start align-bottom">
                  When
                </th>
                <th scope="col" className="text-label c-muted px-3 pb-2 text-end align-bottom">
                  Passengers, millions a day
                </th>
                <th scope="col" className="text-label c-muted pb-2 pl-3 text-end align-bottom">
                  Fare index, Feb.&nbsp;2020&nbsp;=&nbsp;<N>100</N>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.when} className="c-rule border-b">
                  <th scope="row" className="text-body py-2 pr-3 text-start font-[inherit]">
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      {r.when}
                      {r.mark ? <Mark n={r.mark} spec={spec} place="text" /> : null}
                    </span>
                  </th>
                  <td className="text-body px-3 py-2 text-end">
                    {r.pax ? <TableNumber value={r.pax} decimals={r.paxPad ? 2 : undefined} /> : <span className="c-muted">–</span>}
                  </td>
                  <td className="text-body py-2 pl-3 text-end">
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
          <p className="text-caption c-muted mt-3">
            Estimated from the gridlines. A dash means that series has no reading at that point.
          </p>
        </section>
      </div>

      <SpecPanel spec={spec} mode={mode} />
    </main>
  );
}

// ---- Prototype panel: what this direction is, and its numbers ----

const stackedPins = [
  { n: 1, x: 0.88, y: 0.47, where: "navy band" },
  { n: 2, x: 0.25, y: 0.53, where: "yellow band" },
  { n: 3, x: 0.36, y: 0.74, where: "blue band" },
  { n: 4, x: 0.9, y: 0.6, where: "orange band" },
  { n: 5, x: 0.36, y: 0.6, where: "red band" },
  { n: 6, x: 0.6, y: 0.38, where: "white plot" },
];
const plainPins = [
  { n: 1, x: 0.3, y: 0.33 },
  { n: 2, x: 0.86, y: 0.7 },
];

// Backdrops a mark has to survive: the black-to-white sweep plus common series colors.
const backdrops = [
  { label: "black", css: "oklch(0 0 0)" },
  { label: "mid gray", css: "oklch(0.58 0 0)" },
  { label: "white", css: "oklch(1 0 0)" },
  { label: "series blue", css: "oklch(0.56 0.08 252)" },
  { label: "series orange", css: "oklch(0.74 0.16 60)" },
  { label: "series red", css: "oklch(0.64 0.17 22)" },
  { label: "series green", css: "oklch(0.65 0.14 142)" },
  { label: "series yellow", css: "oklch(0.84 0.14 92)" },
  { label: "series navy", css: "oklch(0.3 0.08 265)" },
];

function Swatch({ css, label, value }: { css: string; label: string; value: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className="c-swatch" style={{ background: css }} />
      <span className="text-label">{label}</span>
      <span className="text-caption c-muted ml-auto text-end">{value}</span>
    </li>
  );
}

function SpecPanel({ spec, mode }: { spec: Spec; mode: Mode }) {
  const t = tokens(spec, mode);
  const k = marks(spec);
  const rows = [...checks(spec, mode), ...markChecks(spec)];
  const sw: [string, { css: string }][] = [
    ["Page", t.bg],
    ["Raised surface", t.raised],
    ["Text", t.text],
    ["Muted text", t.muted],
    ["Border", t.border],
    ["Accent", t.accent],
    ["Text on accent", t.onAccent],
    ["Asking tint", t.accentTint],
    ["Confirmed", t.status.confirmed.fg],
    ["Unconfirmed", t.status.unconfirmed.fg],
    ["Unreadable", t.status.unreadable.fg],
    ...(spec.solidCheck ? ([["Check circle", t.checkSolid]] as [string, { css: string }][]) : []),
    ["Mark fill", k.fill],
    ["Mark numeral", spec.marks.style === "disc-ink" ? k.halo : k.ink],
    ["Mark ring / halo", spec.marks.style === "disc-ink" || spec.marks.style === "halo" ? k.halo : k.ink],
  ];
  return (
    <section aria-labelledby="spec" className="c-rule mt-20 border-t pt-8">
      <p className="overline c-muted">Prototype: this direction, {mode} mode</p>
      <h2 id="spec" className="text-heading mt-2">
        {spec.name}
      </h2>
      <p className="text-lede mt-2 max-w-prose">{spec.character}.</p>
      <dl className="text-body mt-4 grid max-w-3xl grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        <dt className="c-muted">Axis</dt>
        <dd className="m-0">{spec.axis}</dd>
        <dt className="c-muted">Hues</dt>
        <dd className="m-0">
          Neutrals {spec.neutral.label} at {Math.round(spec.neutral.share * 100)}% of ceiling · accent{" "}
          {spec.accent ? `${spec.accent.label} at ${Math.round(spec.accent.share * 100)}%` : "ink, no hue"} · Confirmed{" "}
          {spec.status.confirmed?.label ?? "ink"} · Unconfirmed {spec.status.unconfirmed?.label ?? "ink"} · Unreadable{" "}
          {spec.status.unreadable?.label ?? "muted gray"}
        </dd>
        <dt className="c-muted">Status</dt>
        <dd className="m-0">{spec.statusNote}</dd>
        <dt className="c-muted">Marks</dt>
        <dd className="m-0">{spec.markNote}</dd>
        <dt className="c-muted">Cost</dt>
        <dd className="m-0">{spec.cost}</dd>
        {spec.surfaceNote ? (
          <>
            <dt className="c-muted">Surfaces</dt>
            <dd className="m-0">{spec.surfaceNote}</dd>
          </>
        ) : null}
      </dl>

      <h3 className="text-label c-muted mt-10">Accent against blue series (light mode, ΔE in oklab; about 0.02 is just noticeable)</h3>
      <ul className="mt-3 grid max-w-3xl gap-2 sm:grid-cols-2">
        {seriesChecks(spec).map((b) => (
          <li key={b.hex} className="flex items-center gap-3">
            <span className="c-swatch" style={{ background: t.accent.css }} />
            <span className="c-swatch" style={{ background: b.oklch }} />
            <span className="text-label">{b.name}</span>
            <span className="text-caption c-muted ml-auto text-end whitespace-nowrap">
              ΔE {b.dE.toFixed(2)}, {b.verdict}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-2">
        <div>
          <h3 className="text-label c-muted">Tokens, {mode} mode (sRGB value; P3 screens get the same share of the P3 ceiling)</h3>
          <ul className="mt-3 flex flex-col gap-2">
            {sw.map(([label, c]) => (
              <Swatch key={label} label={label} css={c.css} value={c.css} />
            ))}
          </ul>
          <p className="text-caption c-muted mt-4 max-w-prose">
            Dark mode runs every light-mode L through one curve ({remapAnchors.map(([a, b]) => `${a}→${b}`).join(", ")}),
            keeping hue and share. Raised surfaces lift off the dark page instead of sinking. Marks and the spotlight keep
            their light-mode values, because the chart under them doesn’t change.
          </p>
        </div>
        <div>
          <h3 className="text-label c-muted">Contrast, {mode} mode. APCA |Lc| and WCAG 2 ratio, sRGB values</h3>
          <table className="mt-3 w-full border-collapse">
            <thead>
              <tr className="c-rule border-b">
                <th scope="col" className="text-label c-muted pr-3 pb-2 text-start">
                  Pair
                </th>
                <th scope="col" className="text-label c-muted px-3 pb-2 text-end">
                  Lc
                </th>
                <th scope="col" className="text-label c-muted px-3 pb-2 text-end">
                  Ratio
                </th>
                <th scope="col" className="text-label c-muted pb-2 pl-3 text-end">
                  Needs
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.pair} className="c-rule border-b">
                  <th scope="row" className="text-caption py-1.5 pr-3 text-start font-[inherit]">
                    {r.pair}
                  </th>
                  <td className="text-caption px-3 py-1.5 text-end">
                    <TableNumber value={r.lc.toFixed(1)} />
                  </td>
                  <td className="text-caption px-3 py-1.5 text-end">
                    <TableNumber value={r.ratio.toFixed(2)} />
                  </td>
                  <td className="text-caption py-1.5 pl-3 text-end whitespace-nowrap">
                    {r.pass === null ? (
                      <span className="c-muted">{r.need}</span>
                    ) : r.pass ? (
                      <span>{r.need} ✓</span>
                    ) : (
                      <Status kind="unreadable" spec={spec}>
                        Fails {r.need}
                      </Status>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-caption c-muted mt-3 max-w-prose">
            The border is a divider, exempt from the 3:1 rule; nothing in this screen relies on it to show a control’s
            edge. APCA reads 0 for pairs below its clip, which happens for dark-mode borders. The last row is the worst
            case of the mark’s two edges against any backdrop from black to white.
          </p>
        </div>
      </div>

      <h3 className="text-heading mt-14">Marks over other charts</h3>
      <p className="text-body c-muted mt-2 max-w-prose">
        The test set has no dark-themed chart, so the strip under these two stands in for one: every gray from black to
        white, and common series colors.
      </p>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <figure className="m-0">
          <div className="relative overflow-hidden rounded-md">
            <Image src={stacked} alt="Statista stacked area chart of cross-border e-commerce penetration by company, 2018 to 2025, in saturated blue, orange, red, navy, yellow and teal bands." sizes="(min-width: 768px) 560px, 100vw" className="block h-auto w-full" />
            {stackedPins.map((p) => (
              <Pin key={p.n} x={p.x} y={p.y} n={p.n} spec={spec} />
            ))}
          </div>
          <figcaption className="text-caption c-muted mt-2">
            Busy and saturated: {stackedPins.map((p) => `${p.n} ${p.where}`).join(", ")}.
          </figcaption>
        </figure>
        <figure className="m-0">
          <div className="relative overflow-hidden rounded-md">
            <Image src={plain} alt="Our World in Data line chart of solar PV module prices on a log scale, thin line on a white background." sizes="(min-width: 768px) 560px, 100vw" className="block h-auto w-full" />
            {plainPins.map((p) => (
              <Pin key={p.n} x={p.x} y={p.y} n={p.n} spec={spec} />
            ))}
          </div>
          <figcaption className="text-caption c-muted mt-2">Plain and white: a thin line, lots of empty plot.</figcaption>
        </figure>
      </div>
      <div className="relative mt-8 h-14 overflow-hidden rounded-md c-sweep">
        {[0.02, 0.25, 0.5, 0.58, 0.75, 0.98].map((x, i) => (
          <span key={x} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${x * 100}%` }}>
            <Mark n={i + 1} spec={spec} place="chart" />
          </span>
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-9">
        {backdrops.map((b, i) => (
          <li key={b.label} className="flex flex-col items-center gap-1">
            <span className="grid h-14 w-full place-items-center rounded-md" style={{ background: b.css }}>
              <Mark n={i + 1} spec={spec} place="chart" />
            </span>
            <span className="text-caption c-muted text-center">{b.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
