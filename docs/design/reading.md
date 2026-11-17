# The chart and its notes: ChartFigure, ChartMark, Mark, MarkPairs, the NoteList parts

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/color.md](../decisions/color.md) (marks), [docs/decisions/surfaces.md](../decisions/surfaces.md).

A reading ties each note to a spot on the chart through a mark pair: a mark on the chart and a marker beside the note, with the same id. Claims ("What it shows") are numbered circles, "1" to "9". Limits ("What it can't tell you") are lettered rounded squares, "A" to "E". Hovering (with a mouse or pen) or focusing either one lights up both. Clicking or tapping a mark or a list marker pins the pair; clicking or tapping it again unpins it and clears it.

**On touch** there's no hover: a tap is what connects. Tapping a mark, a list marker or a note's text pins and lights its pair, even while another mark has focus, and tapping it again unpins and clears it. Tapping "Not right?" lights its note while it has focus and leaves the pin alone. A mouse click on a note's text doesn't pin (it may be selecting text). The rules are a tested reducer, `src/components/ui/pairState.ts` (`docs/decisions/reading.md`).

```tsx
<MarkPairs>
  <ChartFigure image={chart} alt="…" caption="Hover, focus or tap a mark or a note to connect them. Click or tap to pin.">
    <ChartMark id="1" kind="claim" x={0.157} y={0.295} description="Claim 1: 2019, about 24,000 riders a day" />
    <ChartMark id="A" kind="limit" x={0.557} y={0.417} description="Limit A: two axes share one plot" />
  </ChartFigure>
  <NoteList kind="claim" aria-labelledby="shows">
    <NoteItem id="1" description="Show claim 1 on the chart">…</NoteItem>
  </NoteList>
  <NoteList kind="limit" aria-labelledby="cant">
    <NoteItem id="A" description="Show limit A on the chart">…</NoteItem>
  </NoteList>
</MarkPairs>
```

## MarkPairs

Holds which pair is active. Wrap the ChartFigure and both NoteLists of one reading in exactly one `<MarkPairs>`. Without it, nothing connects and nothing warns you. While a pair is active, every other chart mark (and range) fades to 35% opacity.

Ids must be unique across one reading: "1"–"9" for claims, "A"–"E" for limits. The chart mark and its note share the id.

`useMarkPair(id)` is exported for a new component that has to join a pair. It returns `active`, `connecting` (some pair is active), `pinned`, `hoverProps` (pointer enter and leave, ignored for touch), `focusProps` and `togglePin`. ChartMark and NoteItem are built on it. Don't re-implement pairing.

## ChartFigure and ChartMark

`ChartFigure` puts the chart image on the page: up to 560px wide (`max-w-chart`), centered, `rounded-chart`, no border, with an optional caption below in `text-caption ink-muted`. Use it for the one chart in a reading. Never put the image in a frame, a card or a shadow.

| ChartFigure prop | Type | Notes |
| --- | --- | --- |
| `image` | `StaticImageData`, required | a static import, for now ([gaps](gaps.md)) |
| `alt` | string, required | the chart's type, title, axes and ranges, as a sentence or two |
| `caption` | ReactNode | how to use the marks |
| `children` | ChartMarks | |

`ChartMark` is one mark on the chart, positioned by fractions of the image. It must be inside a ChartFigure (it throws otherwise). It renders a Mark inside a button with the larger chart-mark focus ring.

| ChartMark prop | Type | Notes |
| --- | --- | --- |
| `id` | string | the pair's id, the same as its NoteItem's |
| `kind` | `"claim"`, `"limit"` | |
| `x`, `y` | 0–1 | the mark's center, as a fraction of the image's width and height |
| `description` | string | what a screen reader hears: "Claim 1: 2019, about 24,000 riders a day" |
| `range` | `{ x, y, width, height }`, 0–1, optional | the range variant: the span the note covers, from the image's top-left (like the reading contract's Region) |

**The range variant** outlines a span behind the mark, for a claim that covers several bars or a stretch of a line ("2020 to 2024"). It's a 1px dashed edge with a 1px white line either side, so it reads over bars and white alike, with square corners. At rest the edge is ink at 60% (`mark-edge`); while its pair is active it's `#181818` (`mark-edge-active`); while another pair is active it fades with the marks. It's decorative and takes no pointer events. Keep the mark itself clear of the outline's edges. Use it only when the claim is about a span; a claim about one value gets a point mark.

A limit that covers the whole chart (missing units, say) has no ChartMark. Its NoteItem says so instead.

## Mark and pastelFor

`Mark` is the visual only: a 26px circle (claim) or rounded square (limit) with a 12px numeral. It's white with an edge of ink at 60% at rest (4.64:1 on the chart's white, 3.83:1 from the active edge). When active it takes its pastel and a `#181818` edge, and a chart mark grows to 1.15×. Chart marks keep one value in both modes, because the chart image doesn't change. List markers follow the theme.

**Don't render `<Mark>` in a screen.** ChartMark and NoteItem render it with the right placement, pastel and state. `/components` is the only place it's used bare.

| Mark prop | Values |
| --- | --- |
| `kind` | `"claim"`, `"limit"` |
| `placement` | `"chart"`, `"list"` |
| `label` | the numeral or letter |
| `pastel` | `1`–`4`, from `pastelFor` |
| `active` | boolean |

`pastelFor(id)` picks the pastel for a pair. Claims take the four in order (1→1, 2→2, 3→3, 4→4, 5→1 …). Limits start from the third (A→3, B→4, C→1, D→2, E→3), so claim 1 and limit A never match. Pastels are shared because only the active pair is ever colored. A pastel shows which pair you're on; it doesn't mean anything. Never choose one by meaning or by hand.

## NoteList, NoteItem, NoteText, NoteMeta, NoteRange

One compound component, as separate named exports so server components can render them.

- `NoteList`: `kind="claim"` renders an `ol`, `kind="limit"` a `ul`. Point `aria-labelledby` at the SectionHeader's id.
- `NoteItem`: one note. It renders the list marker as a button, the hairline under the note, 16px above and below (`item`), 14px from marker to text (`marker`), and the `highlight` band behind it while its pair is active. Focus anywhere inside it, including its meta link, activates the pair. It must be inside a NoteList (it throws otherwise).
- `NoteText`: the note, in `text-body ink`. One per item.
- `NoteMeta`: the row under the note, 10px below it, wrapping with 10px across and 8px down.
- `NoteRange`: the span of the chart the note covers ("2019 to 2020", "Fare axis $2.00–$3.50"), in `text-caption ink-muted`.

| NoteItem prop | Type | Notes |
| --- | --- | --- |
| `id` | string | the pair's id |
| `description` | string | the marker's label: "Show claim 1 on the chart". For a limit with no chart mark: "Limit E covers the whole chart". |

**The meta row, in this order:** a Tag, then a NoteRange, then a StatusChip if the note has a state, and a `Link variant="meta"` ("Not right?") where the person can correct it. `/components` shows a note with one or the other, never both. Whether a note can have both, and where "Not right?" leads, are open ([gaps](gaps.md)). Every claim starts with a claim tag (Read off chart, Calculated or Interpretation). Every limit starts with a limit tag ([labels](labels.md)).

```tsx
// Correct
<NoteItem id="2" description="Show claim 2 on the chart">
  <NoteText>The 2025 bar is about 26,500 riders a day, above 2019’s 24,000. It covers only January to June.</NoteText>
  <NoteMeta>
    <Tag kind="read-off-chart" />
    <NoteRange>2025, first half</NoteRange>
    <StatusChip kind="unconfirmed">Unconfirmed: a half year against full years</StatusChip>
  </NoteMeta>
</NoteItem>

// Incorrect: a hand-made marker, a limit tag on a claim, the range in body text
<li className="flex gap-3"><Mark kind="claim" placement="list" label="2" pastel={2} />
  <p>…</p><Tag kind="gap-in-data" /><p>2025, first half</p></li>
```
