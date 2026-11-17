export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-headline flex-1 flex-col justify-center gap-stack px-gutter py-section">
      <h1 className="text-display">ChartReader</h1>
      <p className="max-w-lede text-lede text-pretty text-ink-muted">
        Reads charts you didn&apos;t make. It checks the numbers with you, then
        explains what the chart shows and what it can&apos;t.
      </p>
    </main>
  );
}
