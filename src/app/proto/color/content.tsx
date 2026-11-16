// PROTOTYPE /proto/color — throwaway. The reading's content and the small pieces every layout
// shares (status chips, icons, wells, mark positions), so Harbor 2's compact layout reads the
// same words as the other directions.
// Content: the 2026-11-15 link-1 read of test-set/dual-axis-1_0288.jpg (run 2), lightly trimmed.
// That run asked no questions. The two questions are staged so every status shows; the
// unconfirmed time range and the unreadable mid-2025 fares are real properties of the chart.
import type { ReactNode } from "react";
import type { Spec, StatusId } from "./directions";

export type Answer = "open" | "right" | "left" | "skipped";
export type StatusKind = StatusId | "asking";

export function N({ children }: { children: ReactNode }) {
  return <span className="nums-prose whitespace-nowrap">{children}</span>;
}

export function Icon({ kind, solid }: { kind: StatusKind; solid?: boolean }) {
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

export function Status({ kind, spec, children }: { kind: StatusKind; spec: Spec; children: ReactNode }) {
  return (
    <span className="c-status text-label" data-status={kind} data-style={spec.statusStyle}>
      <Icon kind={kind} solid={!!spec.solidCheck} />
      <span>{children}</span>
    </span>
  );
}

// A round pastel well holding the status icon (Harbor's checked list).
export function Well({ kind, spec }: { kind: StatusKind; spec: Spec }) {
  return (
    <span className="c-well" data-status={kind} aria-hidden="true">
      <Icon kind={kind} solid={!!spec.solidCheck} />
    </span>
  );
}

export const pins = [
  { mark: 1, x: 0.1235, y: 0.375 },
  { mark: 2, x: 0.918, y: 0.345 },
  { mark: 3, x: 0.788, y: 0.505 },
];
export const range = { mark: 4, x: 0.745, y: 0.33, w: 0.18, h: 0.417 };
// The spotlight for the open question: the right axis's 90–110 labels.
export const spot = { x: 0.955, y: 0.48, d: 0.09 };

export function axisStatus(a: Answer): { kind: StatusKind; text: string } {
  if (a === "open") return { kind: "asking", text: "Waiting on your answer" };
  if (a === "skipped") return { kind: "unconfirmed", text: "Unconfirmed: assumed the red line uses the right axis" };
  return { kind: "confirmed", text: `Confirmed: the red line uses the ${a} axis` };
}

export function buildContent(answer: Answer) {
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
  return { axis, claims, limits, rows };
}
