# Layout: the reading screen

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/surfaces.md](../decisions/surfaces.md).

The reading screen comes from Harbor 3 (`/proto/color?v=7`, deleted; in git at commit 89e32ab). Every component it needs exists. `/test-screen` (`src/app/test-screen/`, noindex) builds the whole screen from them, fed by a hand-written reading of the ferry sample chart, with its open decisions and gaps marked in the code ([gaps](gaps.md), items 22–28). The `/components` page shows the parts one by one.

## Rows

```
NavBar            the header row: in the content column, 12px from the top, 44px tall, scrolls with the page
                    ↓ block (48px)
main              max-w-page (1300px), centered, px-gutter, pt-block (48px), pb-section (64px)
  Row 1           ReadingHeader: overline → headline → subheading, gap-stack (16px)
                    ↓ block (48px)
  Row 2           ChartFigure: up to 560px, centered; fills the column on a phone
                    ↓ section (64px)
  Row 3           "What it shows" and "What it can't tell you", gap-column (48px)
                    ↓ section (64px)
  Row 4           ActionBar: a hairline, then Copy (primary) and Read another chart (secondary)
```

- **Rows 2 and 3 share one `<MarkPairs>`**, so a chart mark and its note light up together.
- **The chart is 560px** (`max-w-chart`), centered in the 1300px column, never wider. On a phone it fills the column, 358px at a 390px window.
- **Row 3 is two equal columns on a wide screen and one column on a narrow one.** Harbor 3 split at 900px, which has no breakpoint here (the defaults are 640, 768 and 1024px). The breakpoint is an open decision, so ask before building the split. Until then, use one column, as `/components` does.
- **Each column is a `<section>`** labelled by its SectionHeader's id, with `min-w-0` so a long word can't widen the grid.
- **Max widths:** page 1300px, headline 900px, subheading 620px, chart 560px. ReadingHeader and ChartFigure apply their own; NavBar and `main` both use `max-w-page`, so the wordmark and the theme switch line up with the column's edges.

```tsx
<>
  <NavBar>
    <ThemeToggle />
  </NavBar>
  <main className="mx-auto flex w-full max-w-page flex-col px-gutter pt-block pb-section">
    <ReadingHeader overline="Dual-axis bar chart · 2019 to mid-2025" headline="…" subheading="…" />
    <MarkPairs>
      <div className="mt-block">
        <ChartFigure image={chart} alt="…" caption="Hover, focus or tap a mark or a note to connect them. Click or tap to pin.">
          <ChartMark id="1" kind="claim" x={0.157} y={0.295} description="Claim 1: 2019, about 24,000 riders a day" />
        </ChartFigure>
      </div>
      <div className="mt-section grid gap-column">
        <section aria-labelledby="shows" className="min-w-0">
          <SectionHeader id="shows" title="What it shows" count="2 claims" />
          <NoteList kind="claim" aria-labelledby="shows">…</NoteList>
        </section>
        <section aria-labelledby="cant" className="min-w-0">
          <SectionHeader id="cant" title="What it can’t tell you" count="2 limits" />
          <NoteList kind="limit" aria-labelledby="cant">…</NoteList>
        </section>
      </div>
    </MarkPairs>
    <div className="mt-section">
      <ActionBar aria-label="Reading actions">
        <Button width="full-on-phone">Copy reading as image</Button>
        <Button variant="secondary" width="full-on-phone">Read another chart</Button>
      </ActionBar>
    </div>
  </main>
</>
```

`ChartFigure` takes a static image import today, and a pasted chart arrives at runtime, so the real screen needs a change there first ([gaps](gaps.md)).

## Rules for the gaps between things

```
Overline → headline → subheading         gap-stack (16px)
Headline block → chart                   block (48px)
Chart → explanations                     section (64px)
Between the two explanation columns      column (48px)
Last content → page bottom               section (64px)
Explanations → action bar                section (64px)
Anything smaller, inside a group         a component sets it (item, marker, meta, inline)
```

Never close a gap with a border or a fill. If two sections run together, the spacing role is wrong.

## Other screens

The paste screen, the reading stepper, the spotlight question and its popover, and the three named failure paths (not supported, can't read reliably, crop to a single chart) aren't designed yet. Don't infer them from this layout. Ask.

The home page (`src/app/page.tsx`) is a placeholder: the headline and lede, centered in `max-w-headline`.
