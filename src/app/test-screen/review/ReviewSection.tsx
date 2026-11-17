// PROTOTYPE (2026-11-17, round 2): what the /test-screen review panel switches, with the
// numbers per option. Delete with the rest of ./review.
import type { ReactNode } from "react";
import { SectionHeader } from "@/components/ui";
import { ACTS, SWITCHES, WORDS, inset } from "./options";

const rem = (px: number) => `${px / 16}rem`;

function Th({ children }: { children: string }) {
  return (
    <th scope="col" className="py-2 pe-6 text-start align-bottom text-label text-ink-muted">
      {children}
    </th>
  );
}

function Td({ children }: { children: ReactNode }) {
  return <td className="py-2 pe-6 text-ui">{children}</td>;
}

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-max border-collapse text-ui">
        <thead>
          <tr>
            {head.map((h) => (
              <Th key={h}>{h}</Th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function ReviewSection() {
  return (
    <section aria-labelledby="review" className="mt-section flex min-w-0 flex-col gap-4">
      <SectionHeader id="review" title="Under review" count="panel at the bottom-right" />

      <h3 className="text-heading">Theme switch</h3>
      <p className="max-w-lede text-body text-ink-muted">
        The inset is half the difference between pill and button, so the pill’s radius minus the inset is the button’s
        radius and the corners stay concentric. Every button stays above the 24px minimum hit area.
      </p>
      <Table head={["Preset", "Pill", "Buttons", "Inset", "Radii", "Icon"]}>
        {SWITCHES.map((s) => (
          <tr key={s.id}>
            <Td>{s.id === SWITCHES[0].id ? "Current" : `${s.pill}/${s.button}`}</Td>
            <Td>{s.pill}</Td>
            <Td>{s.button}</Td>
            <Td>{inset(s)}</Td>
            <Td>
              {s.pill / 2} − {inset(s)} = {s.button / 2}
            </Td>
            <Td>{s.icon}</Td>
          </tr>
        ))}
      </Table>

      <h3 className="mt-6 text-heading">Wordmark</h3>
      <p className="max-w-lede text-body text-ink-muted">
        The wordmark has its own role, text-wordmark: 15px, line height 1.2, weight 600, tracking −0.01em, in the headline
        face. A larger preset changes that role’s size; it doesn’t need a new role.
      </p>
      <ul className="flex flex-col gap-2">
        {WORDS.map((w, i) => (
          <li key={w} className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <span className="text-ui text-ink-muted">{i ? `+${w - WORDS[0]}, ${w}` : `Current, ${w}`}</span>
            <span className="font-heading text-wordmark text-ink" style={{ fontSize: rem(w) }}>
              ChartReader
            </span>
          </li>
        ))}
      </ul>

      <h3 className="mt-6 text-heading">Action bar buttons</h3>
      <p className="max-w-lede text-body text-ink-muted">
        Both buttons take the same height. Side padding keeps today’s ratio (14px at 32px); the label stays 14px.
      </p>
      <Table head={["Preset", "Height", "Side padding", "Label"]}>
        {ACTS.map((a) => (
          <tr key={a.id}>
            <Td>{a.id === ACTS[0].id ? "Current" : a.id}</Td>
            <Td>{a.height}</Td>
            <Td>{a.padding}</Td>
            <Td>14</Td>
          </tr>
        ))}
      </Table>
    </section>
  );
}
