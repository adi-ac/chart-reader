# Text components: ReadingHeader, Overline, SectionHeader, TableNumber

Rules: [DESIGN.md](../../DESIGN.md), [type](type.md).

## ReadingHeader

The top of a reading: the muted overline, the headline (the page's only `h1`, `text-display`, up to 900px) and an optional subheading (`text-lede`, `ink-muted`, up to 620px), 12px apart, 16px from 1024px, where the reading's header goes beside the chart (`gap-header`, 2026-11-18). With `layout="side"`, on the reading, the headline and subheading have no width of their own and fill the space the page gives them: the content width under 1024px, and beside the chart the left column, the width of "What it shows". The headline wraps `pretty` at every width, so its lines run to the column's edge without ending on one word. Use it once per reading, at the top of `main`. For a section further down, use SectionHeader.

A page that isn't a reading has no header component. Its design is open, so don't reuse ReadingHeader for it. The only page that does it is `/system`, which writes an `h1` in `text-display` and a `p` in `max-w-lede text-lede text-ink-muted` by hand, with no overline: the `h1` starts the page, `page-start` under the header row (24px, 48px from 1024px), like the app's screens (2026-11-29).

| Prop | Type | Notes |
| --- | --- | --- |
| `overline` | ReactNode, required | the chart type and time range, in sentence case |
| `headline` | ReactNode, required | the reading's main claim, as one sentence. Pass a string: a one-sentence headline loses its final period (`dropFinalPeriod`, `src/components/ui/headline.ts`), so "…before its 2020 drop." shows as "…before its 2020 drop". A headline of two or more sentences keeps its punctuation, and "?" and "!" always stay. Other nodes render as given. |
| `subheading` | ReactNode | the next most important point, plus any caveat about the whole reading |
| `layout` | `"stacked"` (default), `"side"` | `stacked` holds the headline to 900px and the subheading to 620px. `side` is for the reading's header: the headline and subheading set no width and fill the space they're in, the content width under 1024px and, beside the chart from 1024px, the left of the notes' two columns, as wide as "What it shows". The type never changes. Pair it with ChartFigure's `layout="side"` ([layout](layout.md)). |
| `trim` | boolean \| `"phone"` \| `"not-tablet"` | Ends the header at its last line's baseline (`text-box-end`), so the space set under it is the space you see: the subheading's line height adds 9px of leading under its letters. The Walkthrough uses it (2026-12-02); Firefox ignores it. `"phone"` trims only under 640px: the reading uses it, so its subheading → chart gap on phones is the Walkthrough's 48px (2026-12-02). `"not-tablet"` trims on phones and from 1024px but not from 640 to 1023px: the Walkthrough uses it, so on tablets its header is laid out as the reading's (2026-12-03). |

```tsx
// Correct
<ReadingHeader
  layout="side"
  overline="Dual-axis bar chart · 2019 to mid-2025"
  headline="The ferry carries about 26,500 riders a day, more than before its 2020 drop."
  subheading="The average fare rose from $2.50 to about $3.40 over the same years. All values are estimated from the drawing."
/>

// Incorrect: a hand-built header with its own sizes, and the overline in capitals
<header><p className="overline">DUAL-AXIS BAR CHART</p><h1 className="text-heading">…</h1></header>
```

## Overline

Uppercase Chivo Mono through the `overline` utility. Write the copy in sentence case; CSS uppercases it.

Tones: `muted` (default), `ink`. Nothing else exists.

- `muted`: the line above a headline. ReadingHeader already renders it, so you rarely write this yourself.
- `ink`: a section label. SectionHeader already renders it, with its count and hairline.

Use a bare Overline only for a label that sits above a headline-like element outside a reading, such as a chart's type and dates. No page uses one now: `/system`'s "Review page" line was removed on 2026-11-29. For a section, use SectionHeader.

| Prop | Values |
| --- | --- |
| `as` | `"p"` (default), `"span"`, `"h2"`, `"h3"` |
| `tone` | `"muted"` (default), `"ink"` |
| `id` | string |

```tsx
// Correct
<Overline>Dual-axis bar chart · 2019 to mid-2025</Overline>

// Incorrect: a section heading built from an Overline, missing its hairline and count
<Overline as="h2" tone="ink">What it shows</Overline>
```

## SectionHeader

A section's heading: the title as an `ink` overline, an optional count on the right in `muted`, and the hairline under it, with 10px (`meta`) below the text. Use it at the top of every section of notes. It's one of only two places a hairline appears.

| Prop | Type | Notes |
| --- | --- | --- |
| `title` | string, required | sentence case: "What it shows", "What it can’t tell you" |
| `count` | string | "4 claims", "2 limits" |
| `id` | string | point the section's and the list's `aria-labelledby` at it |
| `as` | `"h2"` (default), `"h3"` | `h3` only when nested under another `h2` |
| `trim` | boolean \| `"not-tablet"` | Starts the header at the overlines' capitals (`Overline trim="start"`, `text-box-start`), so the space set above it is the space you see (4.6px of the line box sits above the capitals). The Walkthrough uses it (2026-12-02), as `"not-tablet"` since 2026-12-03: untrimmed from 640 to 1023px, as the reading's is; Firefox ignores it. |

```tsx
// Correct
<section aria-labelledby="cant" className="min-w-0">
  <SectionHeader id="cant" title="What it can’t tell you" count="2 limits" />
  <NoteList kind="limit" aria-labelledby="cant">…</NoteList>
</section>

// Incorrect: a heading in the headline face, with a border drawn by hand
<h2 className="hairline text-heading">What it shows</h2>
```

## TableNumber

A number in a table column, in the body face: tabular digits so the column lines up, "." and "," kept narrow, and invisible zeros so a value with fewer decimals still aligns on the decimal point. The cell sets the alignment (`text-end`). Use it for every number in a table column. Numbers in sentences stay plain text.

| Prop | Type | Notes |
| --- | --- | --- |
| `value` | string, required | the number as it should read, "2.7" or "26,500" |
| `decimals` | number | the column's decimal places; shorter values are padded |

```tsx
// Correct
<td className="text-end"><TableNumber value="2.7" decimals={2} /></td>

// Incorrect: mono for numbers, and tabular figures in a sentence
<td className="font-overline">2.70</td>
<p className="nums-tabular">The fare rose 36%.</p>
```

There's no Table component. The only table so far is the `/system` example, cells in `text-ui` with `py-2`.
