import type { Metadata } from "next";
import { Num } from "@/components/ui/Num";

export const metadata: Metadata = { title: "Type · ChartReader" };

const roles = [
  { name: "display", className: "font-heading text-display", sample: "Renewables overtook coal in 2025" },
  { name: "title", className: "font-heading text-title", sample: "What it shows" },
  { name: "heading", className: "font-heading text-heading", sample: "What it can't tell you" },
  { name: "body-lg", className: "text-body-lg", sample: "Renewables ended the period just ahead of coal." },
  { name: "body", className: "text-body", sample: "Both 2025 values come from the printed labels, which you can confirm." },
  { name: "ui", className: "text-ui", sample: "Skip, use printed labels" },
  { name: "caption", className: "text-caption", sample: "Source: test chart 0330" },
  { name: "overline", className: "text-overline uppercase", sample: "Reading · Line chart" },
] as const;

const rows = [
  ["Renewables", "19.0%", "33.8%", "+14.8"],
  ["Coal", "38.0%", "33.0%", "−5.0"],
  ["Gas & other fossil", "21.1%", "24.4%", "+3.3"],
  ["Nuclear", "11.7%", "8.9%", "−2.8"],
  ["People (count)", "1,201", "11,372", "+10,171"],
] as const;

export default function TypeSpecimen() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-6 py-16">
      <header className="flex flex-col gap-2">
        <p className="text-overline uppercase text-fg-muted">Design system</p>
        <h1 className="text-title">Type</h1>
        <p className="max-w-prose text-body text-pretty text-fg-muted">
          Special Gothic at 475 for headings, Schibsted Grotesk for everything else. Every size comes from these roles.
        </p>
      </header>

      <section className="flex flex-col gap-5">
        {roles.map((role) => (
          <div key={role.name} className="flex flex-col gap-1">
            <span className="text-caption text-fg-muted">{role.name}</span>
            <span className={role.className}>{role.sample}</span>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-heading">Numbers</h2>
        <p className="max-w-prose text-body">
          In a sentence, numbers use proportional figures: renewables reached <Num value="33.8%" align="prose" /> against
          coal&apos;s <Num value="33.0%" align="prose" />, a gap of <Num value="0.8" align="prose" /> points.
        </p>
        <table className="text-body">
          <thead>
            <tr className="text-ui text-fg-muted">
              <th className="py-1 pe-6 text-start font-medium">Source</th>
              <th className="py-1 pe-6 text-end font-medium">2000</th>
              <th className="py-1 pe-6 text-end font-medium">2025</th>
              <th className="py-1 text-end font-medium">Change</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, ...values]) => (
              <tr key={label}>
                <td className="py-1 pe-6">{label}</td>
                {values.map((v, i) => (
                  <td key={i} className="py-1 pe-6 text-end last:pe-0">
                    <Num value={v} align="column" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
