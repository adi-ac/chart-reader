// PROTOTYPE (2026-11-17, round 3): what the /test-screen review panel switches, with the
// numbers per option. Delete with the rest of ./review.
import type { ReactNode } from "react";
import { SectionHeader } from "@/components/ui";
import { ACTS } from "./options";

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

      <h3 className="text-heading">Action bar buttons</h3>
      <p className="max-w-lede text-body text-ink-muted">
        Both buttons take the same height. Side padding keeps today’s ratio (14px at 32px), rounded to the nearest
        spacing step; 44’s 20px isn’t a step. The label stays 14px.
      </p>
      <Table head={["Preset", "Height", "Exact padding", "Side padding", "Label"]}>
        {ACTS.map((a) => (
          <tr key={a.id}>
            <Td>{a.id === ACTS[0].id ? "Current" : a.id}</Td>
            <Td>{a.height}</Td>
            <Td>{a.exact}</Td>
            <Td>{a.padding}</Td>
            <Td>14</Td>
          </tr>
        ))}
      </Table>
    </section>
  );
}
