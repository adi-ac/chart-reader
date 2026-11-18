# Layout: the reading screen

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/reading.md](../decisions/reading.md), [docs/decisions/surfaces.md](../decisions/surfaces.md).

The reading screen comes from Harbor 3 (`/proto/color?v=7`, deleted; in git at commit 89e32ab). `/test-screen` (`src/app/test-screen/`, noindex) builds the whole screen from the components, fed by a hand-written reading of the ferry sample chart, with what the system can't do yet marked `GAP` in the code. The `/components` page shows the parts one by one.

**What exists and what doesn't.** Every part of a finished reading exists: the header row, ReadingHeader, ChartFigure with point and range marks, the two note lists and the action bar. What doesn't: a chart pasted at runtime (ChartFigure takes only a static import), the spotlight question and its popover, rendering the reading as an image, any toast, and anything that maps the reading contract onto these components ([gaps](gaps.md)). Don't build those from this layout; ask.

## Rows

```
NavBar            the header row: in the content column, 12px from the top, 44px tall, scrolls with the page
main              the full width; holds the content column, then the action bar
  column          max-w-page (1300px), centered, px-gutter, pt-page-start (48px; 24px under 640px), pb-block (48px)
    Row 1         ReadingHeader: overline → headline → subheading, gap-stack (16px)
                    ↓ block (48px)
    Row 2         ChartFigure: up to 560px, centered; fills the column on a phone
                    ↓ section (64px)
    Row 3         NoteColumns: "What it shows" and "What it can't tell you": two columns from 900px (reading:),
                  gap-x-column (48px); below 900px one column, max-w-lede (620px), gap-y-block (48px) between them.
                  The note that ends lowest has no line under it.
                    ↓ block (48px, the column's pb-block)
  Row 4           ActionBar, outside the column: a hairline the full width of the window, then 20px (bar),
                  Copy (secondary) and Read another chart (text) at the column's left edge, size="action", 20px (bar)
```

- **Rows 1 to 3 share one `<MarkPairs>`**, so a chart mark and its note light up together. (MarkPairs draws nothing, so wrapping the header too costs nothing, and the `?hero=side` option needs it.)
- **The chart is 560px** (`max-w-chart`), centered in the 1300px column, never wider. On a phone it fills the column, 358px at a 390px window.
- **Row 3 is two equal columns from 900px and one column below it**, at the `reading` breakpoint, as Harbor 3 split it. At 900px each column is 402px. NoteColumns lays it out; don't write the grid yourself.
- **Below 900px, row 3 is held to 620px** (`max-w-lede reading:max-w-none`, inside NoteColumns), at the column's left edge, so a note's line stays near 75 characters, the subheading's measure (`decisions/reading.md`).
- **Where the notes end** (`decisions/surfaces.md`, 2026-11-18): side by side, the taller column's last note has no line and the shorter one keeps its own; stacked, the last note of the last list has none. The bar's line is the reading's last rule.
- **Row 4 runs the full width.** The action bar's line goes edge to edge; its buttons start at the content column's left edge, the same edge as the notes. It's 79px tall from 640px (1 + 20 + 38 + 20), 125px stacked under 640px, and ends the page.
- **The overline sits 104px from the top** (12 + 44 + 48), and 80px under 640px (12 + 44 + 24). The headline follows 16px below it.
- **Each column is a `<section>`** labelled by its SectionHeader's id, with `min-w-0` so a long word can't widen the grid.
- **Max widths:** page 1300px, headline 900px, subheading 620px, chart 560px. ReadingHeader and ChartFigure apply their own; NavBar, the content column and ActionBar's inner row all use `max-w-page`, so the wordmark, the notes and the buttons share the column's left edge.

```tsx
<>
  <NavBar>
    <ThemeToggle />
  </NavBar>
  <main className="flex w-full flex-col">
    <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-block">
      <MarkPairs>
        <div className="flex flex-col gap-block">
          <ReadingHeader overline="Dual-axis bar chart · 2019 to mid-2025" headline="…" subheading="…" />
          <ChartFigure image={chart} alt="…" caption="Hover or focus a mark or a note to connect them. Click it to pin the pair.">
            <ChartMark id="1" kind="claim" x={0.157} y={0.255} description="Claim 1: 2019, about 24,000 riders a day" />
            <ChartMark id="2" kind="claim" x={0.3214} y={0.475} range={{ x: 0.225, y: 0.2975, width: 0.55, height: 0.565 }} description="Claim 2: 2020 to 2024, riders nearly tripled" />
          </ChartFigure>
        </div>
        <div className="mt-section">
          <NoteColumns>
            <section aria-labelledby="shows" className="min-w-0">
              <SectionHeader id="shows" title="What it shows" count="2 claims" />
              <NoteList kind="claim" aria-labelledby="shows">…</NoteList>
            </section>
            <section aria-labelledby="cant" className="min-w-0">
              <SectionHeader id="cant" title="What it can’t tell you" count="2 limits" />
              <NoteList kind="limit" aria-labelledby="cant">…</NoteList>
            </section>
          </NoteColumns>
        </div>
      </MarkPairs>
    </div>
    <ActionBar aria-label="Reading actions">
      <Button variant="secondary" size="action" width="full-on-phone">Copy reading as image</Button>
      <Button variant="text" size="action" width="full-on-phone">Read another chart</Button>
    </ActionBar>
  </main>
</>
```

**An option under review: `?hero=side`.** On `/test-screen` only, from 1280px (`xl`) the header and the chart take the notes' two columns, 48px apart (`gap-x-column`), top-aligned: the header in the left one with its subheading held to 480px (`max-w-lede-side`), the chart filling the right one, 592px at 1280 and 602px at 1440, with its edges on "What it can't tell you". Below 1280px it stacks as above, with the 560px chart and the 620px subheading. It isn't decided ([gaps](gaps.md)); don't build it elsewhere.

`ChartFigure` takes a static image import today, and a pasted chart arrives at runtime, so the real screen needs a change there first ([gaps](gaps.md)).

## Rules for the gaps between things

```
Overline → headline → subheading         gap-stack (16px)
Headline block → chart                   block (48px)
Header row → overline                    page-start (48px; 24px under 640px)
Chart → explanations                     section (64px)
Between the two explanation columns      column (48px), side by side; block (48px), stacked
Explanations → the action bar's line     block (48px; 64px from the last line of text, with the note's 16px)
The bar's line → its buttons → its end   bar (20px) each side
Anything smaller, inside a group         a component sets it (item, marker, meta, inline)
```

Never close a gap with a border or a fill. If two sections run together, the spacing role is wrong.

## Other screens

The paste screen, the reading stepper, the spotlight question and its popover, and the three named failure paths (not supported, can't read reliably, crop to a single chart) aren't designed yet. Don't infer them from this layout. Ask.

The home page (`src/app/page.tsx`) is a placeholder: the headline and lede, centered in `max-w-headline`.
