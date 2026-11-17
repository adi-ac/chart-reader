// PROTOTYPE (2026-11-17): what the /test-screen review panel switches, with the numbers per
// option. Delete with the rest of ./review.
import { SectionHeader, TableNumber } from "@/components/ui";
import { EDGE_ROWS, HEADS, MARK_ON_BAR, SUBS, subSize } from "./options";

const ratio = (n: number) => (
  <>
    <TableNumber value={n.toFixed(2)} decimals={2} />:1
  </>
);

const times = (n: number) => `${(Math.round(n * 100) / 100).toFixed(2)}×`;
const rem = (px: number) => `${px / 16}rem`;

function Th({ children }: { children: string }) {
  return (
    <th scope="col" className="py-2 pe-6 text-start align-bottom text-label text-ink-muted">
      {children}
    </th>
  );
}

export function ReviewSection() {
  return (
    <section aria-labelledby="review" className="mt-section flex min-w-0 flex-col gap-4">
      <SectionHeader id="review" title="Under review" count="panel at the bottom-right" />

      <h3 className="text-heading">Mark edge at rest</h3>
      <p className="max-w-lede text-body text-ink-muted">
        The 1px edge around a chart mark at rest, measured where it’s drawn: on the chart’s white plot, and over its blue
        bars. On a bar the white fill already draws the mark ({ratio(MARK_ON_BAR)} against the bar), so the edge matters
        most on white. The last column is the resting edge against the active edge (#181818), on white: 1.00:1 means the
        same line.
      </p>
      <div className="overflow-x-auto">
        <table className="w-max border-collapse text-ui">
          <thead>
            <tr>
              <Th>Preset</Th>
              <Th>Value</Th>
              <Th>On white</Th>
              <Th>Over a bar</Th>
              <Th>Over the 2025 bar</Th>
              <Th>Against active</Th>
            </tr>
          </thead>
          <tbody>
            {EDGE_ROWS.map((r) => (
              <tr key={r.id}>
                <th scope="row" className="py-2 pe-6 text-start text-ui">
                  {r.name}
                </th>
                <td className="py-2 pe-6 text-ink-muted">{r.value}</td>
                <td className="py-2 pe-6 text-end">{ratio(r.onWhite)}</td>
                <td className="py-2 pe-6 text-end">{ratio(r.onBar)}</td>
                <td className="py-2 pe-6 text-end">{ratio(r.onPartBar)}</td>
                <td className="py-2 pe-6 text-end">{ratio(r.toActive)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="max-w-lede text-body text-ink-muted">
        At Solid, a resting mark and an active one share the same #181818 edge. They differ only by the pastel fill, the
        active mark’s 1.15× size, and the other marks fading to 35%.
      </p>

      <h3 className="mt-6 text-heading">Headline and subheading sizes</h3>
      <p className="max-w-lede text-body text-ink-muted">
        Each size beside the body text’s 16px. Line heights stay 1.26 and 1.70; the headline stays within 900px and the
        subheading within 620px.
      </p>
      <ul className="flex flex-col gap-4">
        {HEADS.map(([d, p]) => (
          <li key={d} className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <span className="text-ui text-ink-muted">
              Headline {d}/{p}
            </span>
            <span className="font-heading text-display" style={{ fontSize: rem(d) }}>
              Riders {d}
            </span>
            <span className="font-heading text-display" style={{ fontSize: rem(p) }}>
              Riders {p}
            </span>
            <span className="text-body">Body 16</span>
            <span className="text-caption text-ink-muted">
              {times(d / 16)} body on desktop, {times(p / 16)} on a phone
            </span>
          </li>
        ))}
        {SUBS.map((s) => (
          <li key={s} className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <span className="text-ui text-ink-muted">Subheading {s}</span>
            <span className="text-lede text-ink-muted" style={{ fontSize: subSize(s) }}>
              The average fare rose
            </span>
            <span className="text-body">Body 16</span>
            <span className="text-caption text-ink-muted">{times(s / 16)} body</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
