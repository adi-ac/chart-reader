# Layout: the reading screen

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/reading.md](../decisions/reading.md), [docs/decisions/surfaces.md](../decisions/surfaces.md).

The reading screen comes from Harbor 3 (`/proto/color?v=7`, deleted; in git at commit 89e32ab). `/test-screen` (`src/app/test-screen/`, noindex) builds the whole screen from the components, fed by a hand-written reading of the ferry sample chart, with what the system can't do yet marked `GAP` in the code. The `/components` page shows the parts one by one.

**What exists and what doesn't.** Every part of a finished reading exists: the header row, ReadingHeader, ChartFigure with point and range marks, the two note lists and the action bar. What doesn't: a chart pasted at runtime (ChartFigure takes only a static import), the spotlight question and its popover, rendering the reading as an image, any toast, and anything that maps the reading contract onto these components ([gaps](gaps.md)). Don't build those from this layout; ask.

## Rows

```
NavBar            the header row: in the content column, 12px from the top, 44px tall, scrolls with the page
                    ↓ page-start (48px; 24px under 640px)
main              max-w-page (1300px), centered, px-gutter, pt-page-start, pb-section (64px)
  Row 1           ReadingHeader: overline → headline → subheading, gap-stack (16px)
                    ↓ block (48px)
  Row 2           ChartFigure: up to 560px, centered; fills the column on a phone
                    ↓ section (64px)
  Row 3           "What it shows" and "What it can't tell you": two columns from 900px (reading:), gap-x-column (48px);
                  below 900px one column, max-w-lede (620px), gap-y-block (48px) between the two sections
                    ↓ section (64px)
  Row 4           ActionBar: Read another chart (text), then Copy (secondary), size="action"; max-w-lede below 900px
```

- **Rows 2 and 3 share one `<MarkPairs>`**, so a chart mark and its note light up together.
- **The chart is 560px** (`max-w-chart`), centered in the 1300px column, never wider. On a phone it fills the column, 358px at a 390px window.
- **Row 3 is two equal columns from 900px and one column below it**, at the `reading` breakpoint (`reading:grid-cols-2`), as Harbor 3 split it. At 900px each column is 402px.
- **Below 900px, rows 3 and 4 are held to 620px** (`max-w-lede reading:max-w-none`), at the column's left edge, so a note's line stays near 75 characters, the subheading's measure. Without it the single column ran to 851px, about 105 characters (`decisions/reading.md`). The action bar takes the same cap, so its buttons end where the notes end.
- **The overline sits 104px from the top** (12 + 44 + 48), and 80px under 640px (12 + 44 + 24). The headline follows 16px below it.
- **Each column is a `<section>`** labelled by its SectionHeader's id, with `min-w-0` so a long word can't widen the grid.
- **Max widths:** page 1300px, headline 900px, subheading 620px, chart 560px. ReadingHeader and ChartFigure apply their own; NavBar and `main` both use `max-w-page`, so the wordmark and the theme switch line up with the column's edges.

```tsx
<>
  <NavBar>
    <ThemeToggle />
  </NavBar>
  <main className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-section">
    <ReadingHeader overline="Dual-axis bar chart · 2019 to mid-2025" headline="…" subheading="…" />
    <MarkPairs>
      <div className="mt-block">
        <ChartFigure image={chart} alt="…" caption="Hover or focus a mark or a note to connect them. Click it to pin the pair.">
          <ChartMark id="1" kind="claim" x={0.157} y={0.255} description="Claim 1: 2019, about 24,000 riders a day" />
          <ChartMark id="2" kind="claim" x={0.3214} y={0.475} range={{ x: 0.225, y: 0.2975, width: 0.55, height: 0.565 }} description="Claim 2: 2020 to 2024, riders nearly tripled" />
        </ChartFigure>
      </div>
      <div className="mt-section grid max-w-lede items-start gap-x-column gap-y-block reading:max-w-none reading:grid-cols-2">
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
    <div className="mt-section max-w-lede reading:max-w-none">
      <ActionBar aria-label="Reading actions">
        <Button variant="text" size="action" width="full-on-phone">Read another chart</Button>
        <Button variant="secondary" size="action" width="full-on-phone">Copy reading as image</Button>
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
Header row → overline                    page-start (48px; 24px under 640px)
Chart → explanations                     section (64px)
Between the two explanation columns      column (48px), side by side; block (48px), stacked
Last content → page bottom               section (64px)
Explanations → action bar                section (64px)
Anything smaller, inside a group         a component sets it (item, marker, meta, inline)
```

Never close a gap with a border or a fill. If two sections run together, the spacing role is wrong.

## Other screens

The paste screen, the reading stepper, the spotlight question and its popover, and the three named failure paths (not supported, can't read reliably, crop to a single chart) aren't designed yet. Don't infer them from this layout. Ask.

The home page (`src/app/page.tsx`) is a placeholder: the headline and lede, centered in `max-w-headline`.
