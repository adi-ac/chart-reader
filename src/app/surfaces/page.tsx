import type { Metadata } from "next";

export const metadata: Metadata = { title: "Surfaces · ChartReader" };

const swatches = [
  ["bg", "bg-bg"],
  ["surface", "bg-surface"],
  ["surface-sunken", "bg-surface-sunken"],
  ["border", "bg-border"],
  ["fg", "bg-fg"],
  ["fg-muted", "bg-fg-muted"],
  ["primary", "bg-primary"],
  ["accent", "bg-accent"],
  ["accent-tint", "bg-accent-tint"],
  ["accent-tint-strong", "bg-accent-tint-strong"],
  ["accent-ink", "bg-accent-ink"],
  ["limit", "bg-limit"],
] as const;

const tags = [
  ["Read off chart", "bg-tag-read-bg text-tag-read-fg"],
  ["Calculated", "bg-accent-tint-strong text-accent-ink"],
  ["Interpretation", "bg-tag-interpretation-bg text-tag-interpretation-fg"],
  ["Depends on question 1", "bg-tag-unconfirmed-bg text-tag-unconfirmed-fg"],
  ["Missing context", "bg-limit-bg text-limit-fg"],
] as const;

/** Token preview only. Real Button, Tag and Card components come next and replace this markup. */
export default function SurfacesSpecimen() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-6 py-16">
      <header className="flex flex-col gap-2">
        <p className="text-overline uppercase text-fg-muted">Design system</p>
        <h1 className="text-title">Surfaces and color</h1>
        <p className="max-w-prose text-body text-pretty text-fg-muted">
          After Aboard: a near-white page, white cards, untinted grays and a short crisp shadow. Cobalt carries actions and
          evidence.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {swatches.map(([name, cls]) => (
          <div key={name} className="flex flex-col gap-1.5">
            <span className={`h-12 rounded-inner border border-border ${cls}`} />
            <span className="text-caption text-fg-muted">{name}</span>
          </div>
        ))}
      </section>

      <section className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="rounded-pill bg-linear-to-b from-primary-top to-primary px-4.5 py-2.75 text-ui font-semibold text-on-primary shadow-primary"
        >
          Copy reading as image
        </button>
        <button
          type="button"
          className="rounded-pill border border-border-control bg-surface px-4.5 py-2.75 text-ui font-semibold shadow-control active:translate-y-px active:shadow-control-pressed"
        >
          Read another chart
        </button>
        <button type="button" className="px-1.5 py-2 text-ui font-medium text-fg-muted">
          Skip
        </button>
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <div className="flex items-center gap-3.5 border-b border-divider bg-surface-header px-4.5 py-3.5">
            <span className="size-11 rounded-pill bg-chip-claims" aria-hidden="true" />
            <div>
              <p className="text-body font-semibold">What it shows</p>
              <p className="text-ui text-fg-muted">4 claims</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 px-4.5 py-4">
            {tags.map(([label, cls]) => (
              <span key={label} className={`rounded-tag px-2 py-0.5 text-caption font-semibold ${cls}`}>
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-halo border border-accent-tint-border bg-accent-tint p-3">
          <div className="rounded-inner border border-border bg-surface p-4">
            <p className="text-overline uppercase text-accent-ink">Question 1 of 1</p>
            <p className="mt-1.5 text-body font-semibold">Which should the 2025 values come from?</p>
          </div>
        </div>
      </section>
    </main>
  );
}
