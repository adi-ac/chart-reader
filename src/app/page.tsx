export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-3 px-6 py-16">
      <h1 className="font-heading text-4xl font-semibold">ChartReader</h1>
      <p className="font-body text-lg text-fg-muted">
        Reads charts you didn&apos;t make. It checks the numbers with you, then
        explains what the chart shows and what it can&apos;t.
      </p>
    </main>
  );
}
