# Layout: the reading screen

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/reading.md](../decisions/reading.md), [docs/decisions/surfaces.md](../decisions/surfaces.md).

The reading screen comes from Harbor 3 (`/proto/color?v=7`, deleted; in git at commit 89e32ab). `/test-screen` (`src/app/test-screen/`, noindex) builds the whole screen from the components, fed by a hand-written contract reading of the ferry sample chart through `toReadingScreen` (`src/lib/reading/screen.ts`), the path any reading takes, with what the system can't do yet marked `GAP` in the code. The `/components` page shows the parts one by one.

**What exists and what doesn't.** Every part of a finished reading exists: the header row, ReadingHeader, ChartFigure with point and range marks, the two note lists and the action bar. What doesn't: a chart pasted at runtime (ChartFigure takes only a static import), the spotlight question and its popover, rendering the reading as an image, any toast, and a screen for any path but `read` ([gaps](gaps.md)). A reading reaches these components only through `toReadingScreen`. Don't build those from this layout; ask.

## Rows

```
NavBar            the header row: in the content column, 12px from the top, 44px tall, scrolls with the page
main              the full width; holds the content column, then the action bar
  column          max-w-page (1300px), centered, px-gutter, pt-page-start (24px; 48px from 1024px), pb-block (48px)
    Rows 1–2      From 1024px (side:), side by side in the notes' two columns, gap-x-column (48px), top-aligned:
                    left   ReadingHeader layout="side": overline → headline → subheading, the column's width, gap-header (16px)
                    right  ChartFigure layout="side": the column's full width (464px at 1024, 602px from 1300)
                  Below 1024px, stacked:
                    Row 1  ReadingHeader, the content width, edge to edge inside the gutter
                             ↓ block (48px)
                    Row 2  ChartFigure: up to 560px, centered; fills the column on a phone
                    ↓ section (64px)
    Row 3         NoteColumns: "What it shows" and "What it can't tell you": two columns from 900px (reading:),
                  gap-x-column (48px); below 900px one column the full width inside the gutter, gap-y-block (48px) between them.
                  The last note in each list has no line under it.
                    ↓ block (48px, the column's pb-block)
  Row 4           ActionBar, outside the column: a hairline the full width of the window, then 20px (bar),
                  Copy (secondary) and Read another chart (text) at the column's left edge, size="action", 20px (bar)
```

- **Rows 1 to 3 share one `<MarkPairs>`**, so a chart mark and its note light up together. (MarkPairs draws nothing, so wrapping the header too costs nothing.)
- **The chart is 560px stacked; the right column's width beside the header.** Below 1024px it's up to 560px (`max-w-chart`), centered in the column; on a phone it fills the column, 358px at a 390px window. From 1024px it fills the right column, its edges on "What it can't tell you" below: (window − 96) ÷ 2, so **464px at 1024**, 512 at 1120, 552 at 1200, 592 at 1280 and 602 from 1300. It's under its stacked 560px until 1216px (2026-11-18, `decisions/reading.md`).
- **The header's text spans the content width under 1024px and fills the left column beside the chart** (2026-11-18, `decisions/reading.md`): 592px at 640, 851px at 899, 975px at 1023; then 464px at 1024 and 602px from 1300, as wide as "What it shows". The headline and subheading set no width of their own (ReadingHeader `layout="side"`), and the headline wraps `pretty` at every width. The subheading runs long on tablets: 83 characters a line at 768, 98 at 900, one 111-character line at 1023. On the ferry reading the headline is 3 lines beside the chart at 1024 and 2 from about 1264; real headlines wrap much longer there (6 lines at 1024 for the median one), and that's accepted (2026-11-18, `decisions/reading.md`).
- **Row 3 is two equal columns from 900px and one column below it**, at the `reading` breakpoint, as Harbor 3 split it. At 900px each column is 402px. NoteColumns lays it out; don't write the grid yourself.
- **Below 900px, row 3 runs the full width of the content column,** edge to edge inside the gutter (2026-11-18, replacing the 620px cap). A note's line runs long between 768 and 899px: 82–91 characters at 768, 100–107 at 899 (`decisions/reading.md`).
- **Where the notes end** (`decisions/surfaces.md`, 2026-11-18): the last note in each list has no line under it, side by side and stacked. The bar's line is the reading's last rule.
- **Row 4 runs the full width.** The action bar's line goes edge to edge; its buttons start at the content column's left edge, the same edge as the notes. It's 91px tall from 640px (1 + 20 + 38 + 32), 157px stacked under 640px (1 + 20 + 48 + 8 + 48 + 32), and ends the page. On a phone the safe area adds to the 32px once the page sets `viewport-fit=cover` (it doesn't yet).
- **The overline sits 80px from the top** (12 + 44 + 24) under 1024px, and 104px from 1024px (12 + 44 + 48). The headline follows 12px below it, 16px from 1024px.
- **Each column is a `<section>`** labelled by its SectionHeader's id, with `min-w-0` so a long word can't widen the grid.
- **Max widths:** page 1300px, chart 560px (the right column beside the header). The reading's headline and subheading take the width of the column they sit in; ReadingHeader's default `stacked` layout, used off the reading, holds the headline to 900px and the subheading to 620px. ReadingHeader and ChartFigure apply their own; NavBar, the content column and ActionBar's inner row all use `max-w-page`, so the wordmark, the notes and the buttons share the column's left edge.

```tsx
<>
  <NavBar>
    <ThemeToggle />
  </NavBar>
  <main className="flex w-full flex-col">
    <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-block">
      <MarkPairs>
        <div className="flex flex-col gap-block side:grid side:grid-cols-2 side:items-start side:gap-x-column">
          <div className="min-w-0">
            <ReadingHeader layout="side" overline="Dual-axis bar chart · 2019 to mid-2025" headline="…" subheading="…" />
          </div>
          <div className="min-w-0">
            <ChartFigure layout="side" image={chart} alt="…" caption="Hover or focus a mark or a note to connect them. Click it to pin the pair.">
              <ChartMark id="1" kind="claim" x={0.157} y={0.255} description="Claim 1: 2019, about 24,000 riders a day" />
              <ChartMark id="2" kind="claim" x={0.3214} y={0.475} range={{ x: 0.225, y: 0.2975, width: 0.55, height: 0.565 }} description="Claim 2: 2020 to 2024, riders nearly tripled" />
            </ChartFigure>
          </div>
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
      <Button variant="secondary" size="action" width="full-on-phone">Download reading as image</Button>
      <Button variant="text" size="action" width="full-on-phone">Read another chart</Button>
    </ActionBar>
  </main>
</>
```

**The grid is the notes' grid.** From 1024px rows 1–2 use the same two equal columns and the same 48px gap as NoteColumns (`side:grid-cols-2 side:gap-x-column`), in the same content column, so the header's text is exactly as wide as "What it shows" and the chart's edges land exactly on "What it can't tell you". Keep the two in step: changing one grid's gap or columns means changing the other.

`ChartFigure` takes a static image import today, and a pasted chart arrives at runtime, so the real screen needs a change there first ([gaps](gaps.md)).

## Rules for the gaps between things

```
Overline → headline → subheading         gap-header: 12px under 1024px, 16px from 1024px (side)
Headline block → chart                   block (48px), stacked; column (48px) across, side by side from 1024px
Header row → overline                    page-start (24px; 48px from 1024px)
Chart → explanations                     section (64px)
Between the two explanation columns      column (48px), side by side; block (48px), stacked
Explanations → the action bar's line     block (48px; 64px from the last line of text, with the note's 16px)
The bar's line → its buttons → its end   bar (20px) each side
Anything smaller, inside a group         a component sets it (item, marker, meta, inline)
```

Never close a gap with a border or a fill. If two sections run together, the spacing role is wrong.

## Other screens

The questions page, before the reading, and the handoff into it are designed: [questions](questions.md) (2026-11-22 and 23). The paste screen and the reading stepper (the read's progress under the image, not the questions' Stepper) aren't designed yet. The three failure paths have no layout of their own: each comes back to the paste screen's drop box as its rejection (`decisions/reading.md`, 2026-11-27). Don't infer them from this layout. Ask.

The home page (`src/app/page.tsx`) is a placeholder: the headline and lede, centered in `max-w-headline`.
