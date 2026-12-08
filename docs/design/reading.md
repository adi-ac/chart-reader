# The chart and its notes: ChartFigure, ChartMark, Mark, MarkPairs, the NoteList parts

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/color.md](../decisions/color.md) (marks), [docs/decisions/surfaces.md](../decisions/surfaces.md).

A reading ties each note to a spot on the chart through a mark pair: a mark on the chart and a marker beside the note, with the same id. Claims ("What it shows") are numbered circles, "1" to "9". Limits ("What it can't tell you") are lettered rounded squares, "A" to "E". Hovering (with a mouse or pen) or focusing either one lights up both. Clicking or tapping a mark, a list marker or anywhere on a note (or Enter or Space on a mark or marker) pins the pair; doing it again unpins it and clears it. **A pin holds:** while a pair is pinned, hovering or focusing another mark or note doesn't light its marks; click or tap it to move the pin there. A hovered note still gets its row's band, and the pinned note's band goes while it does (2026-12-08). A pinned pair's edge is 2px instead of 1px, so the pin shows.

**On touch** there's no hover: a tap is what connects. Tapping a mark, a list marker or a note's text pins and lights its pair, even while another mark has focus, and tapping it again unpins and clears it. A mouse click on a note's text pins too (2026-12-08), unless the drag selected some of its text. A tap looks exactly like a click: marks, list markers and note rows have no tap highlight (`tap-highlight-none`), and their focus ring is for keyboard focus only (`:focus-visible`), never after a tap. **A pinned mark looks the same as a hovered one, on every device:** the pastel, its gradient, the 1.15× disc and a **1.33px** edge (`--mark-edge-active`). A pin shows by lasting: the pair stays lit after the pointer leaves, or after the tap, until it's clicked or tapped again; `aria-pressed` reports it. A click no longer thickens the edge (2026-11-20; it was 2px on desktop, and 1px then 1.33px on touch, earlier that day). The rules are a tested reducer, `src/components/ui/pairState.ts` (`docs/decisions/reading.md`).

```tsx
<MarkPairs>
  <ChartFigure image={chart} alt="…" caption="Hover on a mark or note to connect them. Click to pin the pair.">
    <ChartMark id="1" kind="claim" x={0.157} y={0.255} description="Claim 1: 2019, about 24,000 riders a day" />
    <ChartMark id="A" kind="limit" x={0.5179} y={0.53} description="Limit A: two axes share one plot" />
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

Holds which pair is active. Wrap the ChartFigure and both NoteLists of one reading in exactly one `<MarkPairs>`. Without it, nothing connects and nothing warns you. While a pair is active, every other chart mark (and range) keeps its resting style: nothing fades. The active pair's pastel, dark edge and scale set it apart (`decisions/reading.md`, 2026-11-18).

Ids must be unique across one reading: "1"–"9" for claims, "A"–"E" for limits. The chart mark and its note share the id.

**Controlled (2026-12-02, the Walkthrough prototype).** `<MarkPairs active="2" onSelect={…}>` holds one pair active whatever is hovered or focused; a click or tap on a mark calls `onSelect(id)` instead of pinning it. Only the Walkthrough uses it.

`useMarkPair(id)` is exported for a new component that has to join a pair. It returns `active`, `pinned`, `textId` (the id NoteText gives the note, for `aria-describedby`), `hoverProps` (pointer enter and leave, ignored for touch), `focusProps` and `togglePin`. ChartMark and NoteItem are built on it. Don't re-implement pairing.

## ChartFigure and ChartMark

`ChartFigure` puts the chart image on the page: **560px stacked; the right column's width beside the header.** Up to 560px wide (`max-w-chart`), centered; with `layout="side"`, from 1024px (`side:`) it fills the right of the notes' two columns beside a ReadingHeader: (window − 96) ÷ 2, 464px at 1024 up to 602px from 1300. Its marks are placed by fractions of the image and stay 26px, so they keep their places at any width, and a range mark scales with the chart. It's `rounded-chart`, with a faint edge drawn inside it (`chart-edge`: `#181818` at 12%, the hairline's width, the same in both modes) and an optional caption below in `text-caption ink-muted`. The edge sits inside the image, so it changes neither the chart's size nor its marks' places. Use it for the one chart in a reading. Never put the image in a frame, a card or a shadow, or add a second edge.

Besides ChartMark, a ChartFigure takes one other child: **ChartSpotlight**, the spotlight question's wash and ring, on the questions page only ([questions](questions.md)). While it's up, the image's own edge is off and the spotlight draws one over its wash. Don't put marks and a spotlight on the same chart.

**ChartBand** (2026-12-02, a prototype, only in the Walkthrough) shows what the current mark is about: a soft band over each of its areas (`ScreenClaim.areas`, `ScreenLimit.areas` from `toReadingScreen`), in its pair's own hue, blended into the chart (multiplied on a light chart, screened on a dark one), and for a limit the limit's 45° lines over it; a limit with no area gets the lines over the whole chart. It draws in the figure's first layer, `"under"`, before every outline and mark. From one mark to the next (Clean overlap, Adi's pick): the old band fades out where it is (180ms) and the new one fades in where it belongs (200ms), both easeOutCubic; where they cover the same spot, the new band is there at full, starting in the old band's colour and turning to its own over the same time. Under reduced motion the same at 120ms. It has no token of its own yet ([gaps](gaps.md), item 48). Its corners are 4px (`radius-link`) and a 1.33px line in its own hue runs round it (`mark-edge-active`), Adi's picks (2026-12-02). The Walkthrough shows claims only since 2026-12-02, so its bands are claims'.

**MarkPager** (2026-12-02, the same prototype) steps through a reading's marks: Back at the left, Next at the right, and between them one list marker per mark, active on the current one (`aria-current="step"`), the claims in one row (and any limits in a second; the Walkthrough passes claims only). Back and Next are primary; disabled, they take the text variant's look, no fill and a muted label, at the same size, so nothing shifts. From 640px they have their words (`size="action"`); under 640px they're arrows only, 38px squares (`size="icon-compact"`) pulled 4px into the gutter. The markers are 28px, the 26px list marker scaled (`scale-108`), 12px apart at every width (`gap-3`); each is 36px tall on a phone and 44px on a touch screen from 640px. A row that doesn't fit scrolls sideways with no scrollbar, keeping the current marker and a neighbour each side in view, with a fade at an edge that hides markers (`pager-scroll`). All Adi's picks, 2026-12-02.

The caption is how to use the marks, so it renders as a paragraph, not a `figcaption`: a `figcaption` would become the figure's accessible name, and a screen reader would announce the figure as its instructions. Write it for each pointer when the words differ: the reading shows "Hover on a mark or note to connect them. Click to pin the pair." (2026-12-08) with `pointer-coarse:hidden`, and "Tap a mark or a note to connect them. Tap it again to let go." with `hidden pointer-coarse:inline`.

| ChartFigure prop | Type | Notes |
| --- | --- | --- |
| `image` | `StaticImageData`, required | a static import, for now ([gaps](gaps.md)) |
| `alt` | string, required | the chart's type, title, axes and ranges, as a sentence or two |
| `caption` | ReactNode | how to use the marks (a paragraph, not the figure's name) |
| `layout` | `"stacked"` (default), `"side"` | `side`: up to 560px below 1024px, the column's full width from 1024px. Each layout gives `next/image` its own `sizes`, so a raster chart is fetched at the size it's drawn: `(min-width: 600px) 560px, 100vw` stacked, and `(min-width: 1300px) 602px, (min-width: 1024px) calc((100vw - 96px) / 2), …` beside the header. |
| `children` | ChartMarks | |

`ChartMark` is one mark on the chart, positioned by fractions of the image. It must be inside a ChartFigure (it throws otherwise). It renders a Mark inside a button with the larger chart-mark focus ring. Its description is its name; its note's text, from the NoteText with the same id, is its `aria-describedby`, so a screen reader hears the claim after the mark. On a touch screen (`pointer-coarse:`) the button takes an invisible 44px circle around the 26px mark (`size-hit`); a mouse keeps the 26px target.

| ChartMark prop | Type | Notes |
| --- | --- | --- |
| `id` | string | the pair's id, the same as its NoteItem's |
| `kind` | `"claim"`, `"limit"` | |
| `x`, `y` | 0–1 | the mark's center, as a fraction of the image's width and height |
| `description` | string | the mark's name: "Claim 1: 2019, about 24,000 riders a day". The note's text follows as its description. |
| `range` | `{ x, y, width, height }`, 0–1, optional | the range variant: the span the note covers, from the image's top-left (like the reading contract's Region) |

**The range variant** outlines a span behind the mark, for a claim that covers several bars or a stretch of a line ("2020 to 2024"). It's a 1px dashed edge with a 1px white line either side, so it reads over bars and white alike, with square corners. At rest the edge is ink at 60% (`mark-edge`); while its pair is active it's `#181818` (`mark-edge-active`); while another pair is active it keeps its resting edge, like the marks. It's decorative and takes no pointer events. **Every mark sits above every outline,** at rest, hovered, focused, pinned and active: ChartFigure draws its children twice, every range's outline first, then every mark, so a mark's own fill covers any dash under it (2026-11-29, `decisions/reading.md`). Never give an outline or a mark a `z-*` to reorder them. Keep the mark itself clear of the outline's edges where you can. Use it only when the claim is about a span; a claim about one value gets a point mark.

**Where a mark goes.** Beside what it points at, never on it: next to the value, label, bar top or line it's about, not covering it. A bar's body, a gridline or empty plot are fine to sit on. Check at 320px, where the chart is drawn at about half size but a mark stays 26px, so it covers twice as much of the chart: on a 560-unit drawing a mark is 51 units across there. Keep marks **at least 44px apart, center to center, at 320px** (86 units of a 560-unit drawing), so their touch hit areas never overlap. The one exception is a tight cluster: claims whose regions are closer together than a mark is wide (the Pew watchdog's 2026 line ends). When 44px can't seat each of its marks beside its own region and nearer it than any other claim's, its marks may be **28px apart**. Their hit areas overlap there, and each claim in the list still pins its mark (2026-11-28, `docs/decisions/reading.md`). Marks aren't placed by hand: `toReadingScreen` (`src/lib/reading/screen.ts`) places every reading's marks, the ferry's included, just above (or below) the region each points at and at least 44px apart at 320px, and warns when it can't. It can't see what's drawn around a region, so check the result on the chart (gaps.md, "Marks can't see the chart"; `docs/decisions/reading.md`, 2026-11-18).

A limit that covers the whole chart (missing units, say) has no ChartMark. Its NoteItem takes `wholeChart` instead of `description`. Its marker is then striped plain text, never a button: no tab stop, no pin, no hover, no band and no pastel. It is hidden from screen readers, and the note starts with a hidden "Limit C." The stripes say "not on the chart" before anyone hovers (2026-11-19, `docs/decisions/reading.md`). Pass `wholeChart` for every limit whose screen note has `mark: null`, never by letter.

## Mark and pastelFor

`Mark` is the visual only: a 26px circle (claim) or rounded square (limit) with a 12px numeral. It's white with an edge of ink at 60% at rest (4.64:1 on the chart's white). When active it takes its pastel and an edge in its pair's hue (`mark-pair-N-edge`: L 0.45 in light, 0.82 in dark; "Tinted edge", 2026-11-30 in light), and a chart mark's disc grows to 1.15×. The numeral doesn't: the fill, edge, stripes, gradient and scale are on a layer behind it, and the numeral is never transformed, so it never moves or re-rasterizes (2026-11-20). In dark mode the pastel is shaded: a gradient from 0.02 lighter at the top to 0.02 darker at the bottom (`mark-pair-N-top` and `-bottom`), on a layer behind the numeral that fades in over the same 150 ms and switches instantly under reduced motion (2026-11-20). In light mode the same layer is flat: both stops are the pastel (2026-11-30). The dark gradient is the one deliberate exception to "nothing is elevated": only the active pair is shaded. Active, hovered, focused or pinned, the edge is 1.33px (`--mark-edge-active`) on every device; at rest it's 1px. The edge is an SVG stroke, not a `box-shadow` or `ring-*`. Mark draws a rect the disc's size and shape, `rx` from the radius tokens. Its stroke is twice the edge (`stroke-2` for the 1px resting edge, `--mark-edge-active-stroke` when active), centred on the disc's outline, and the fill covers its inner half. WebKit draws a fractional-width CSS ring (1.33px) squared off, thinner at the sides; an SVG stroke stays a true circle at any width (2026-11-20, `docs/decisions/reading.md`). Never give a mark a `ring-*` or `shadow-*`. Chart marks keep one value in both modes, because the chart image doesn't change. List markers follow the theme. A whole-chart limit's list marker (`wholeChart`) is never active. It keeps the resting look, plus 1px stripes every 4px at 45° in `mark-stripe` (the `mark-stripes` utility), clipped to its shape, under the letter.

**Don't render `<Mark>` in a screen.** ChartMark and NoteItem render it with the right placement, pastel and state. `/system` is the only place it's used bare.

| Mark prop | Values |
| --- | --- |
| `kind` | `"claim"`, `"limit"` |
| `placement` | `"chart"`, `"list"` |
| `label` | the numeral or letter |
| `pastel` | `1`–`4`, from `pastelFor` |
| `active` | boolean |
| `wholeChart` | boolean: a limit's list marker with no chart mark: striped, never active. NoteItem sets it; anything but a list limit throws |

`pastelFor(id)` picks the pastel for a pair. The four run aqua, coral, lavender, apricot (`mark-pair-1` … `-4`), so apricot and coral, the closest pair, are never neighbors (`decisions/color.md`, 2026-11-18). Claims take them in order (1 aqua, 2 coral, 3 lavender, 4 apricot, 5 aqua …). Limits start from the third (A lavender, B apricot, C aqua, D coral, E lavender), so claim 1 and limit A never match. Pastels are shared because only the active pair is ever colored. A pastel shows which pair you're on; it doesn't mean anything. Never choose one by meaning or by hand.

## NoteColumns

Lays out "What it shows" and "What it can't tell you": one column the full width of its parent below 900px (on the reading, the content column inside the gutter), two equal columns from 900px (`reading:grid-cols-2`), 48px apart either way (`gap-y-block`, `gap-x-column`). Give it the two `<section>`s as children; it takes no other props. Put the space above it on a wrapper (`mt-section`).

**The last note in each list has no line under it,** at every width, side by side or stacked. NoteItem does it (`last:border-b-transparent`): the line turns transparent rather than going away, so every note keeps the same height (`decisions/surfaces.md`, 2026-11-18). NoteColumns doesn't measure anything.

Don't lay the two lists out by hand, and don't hide a NoteItem's hairline yourself.

```tsx
<div className="mt-section">
  <NoteColumns>
    <section aria-labelledby="shows" className="min-w-0">…</section>
    <section aria-labelledby="cant" className="min-w-0">…</section>
  </NoteColumns>
</div>
```

## NoteList, NoteItem, NoteText, NoteMeta, NoteRange

One compound component, as separate named exports so server components can render them.

- `NoteList`: `kind="claim"` renders an `ol`, `kind="limit"` a `ul`. Point `aria-labelledby` at the SectionHeader's id.
- `NoteItem`: one note. It renders the list marker as a button (as striped plain text for a `wholeChart` limit, with none of the interaction below), the hairline under the note (transparent on the last note in its list), 16px above and below (`item`), 14px from marker to text (`marker`), and the `highlight` band behind it while its pair is active. Focus anywhere inside it, including its meta link, activates the pair. It must be inside a NoteList (it throws otherwise).
- `NoteText`: the note, in `text-body ink`. One per item. It takes the id its chart mark points `aria-describedby` at.
- `NoteMeta`: the row under the note, 10px below it, wrapping with 10px across and 8px down.
- `NoteRange`: the span of the chart the note covers ("2019 to 2020", "Fare axis $2.00–$3.50"), in `text-caption ink-muted`.

| NoteItem prop | Type | Notes |
| --- | --- | --- |
| `id` | string | the pair's id |
| `description` | string | the marker button's label: "Show claim 1 on the chart". Required unless `wholeChart`. |
| `wholeChart` | `true` | a limit with no chart mark, instead of `description`: its marker is striped plain text, not a button. A claim can't take it (NoteItem throws). |

**The meta row, in this order:** a Tag, then a NoteRange, then a StatusChip if the note has a state. Nothing else: "Not right?", a link after them on claims, was removed (Adi, 2026-11-30; it was never wired), so a note has no way to correct its value ([gaps](gaps.md), item 13). Every claim starts with a claim tag (Read off chart, Calculated or Interpretation). Every limit starts with a limit tag ([labels](labels.md)).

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
