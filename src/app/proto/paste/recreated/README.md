# Recreated samples

The nine Real samples (`samples/`), redrawn as SVGs at the ferry's 560 × 400 in one frame, for the
"Recreated" entry in `/proto/paste`'s picker. No data point is changed. Each chart's data is in a
JSON beside its SVG, with an `exactness` note. `draw.py` draws all nine from those files and
writes the regions each stored reading points at (`<name>.regions.json`):

```
python3 src/app/proto/paste/recreated/draw.py
```

It needs Pillow, and measures text with Liberation Sans (metric-compatible with Arial). The source
files it was traced and derived from are in `sources/`. Delete this folder with `src/app/proto`.

## The frame

The same on all nine, in SVG pixels:

- **Margins:** 20 left and right.
- **Logo:** the source's own logo in its own colors (`../art/`, the originals Adi gave), 24 tall at
  the top right, 10 from the top.
- **Title:** bold, 15px, at most two lines (baselines 27 and 46), wrapping beside the logo on its
  first line. The ferry's title is 16px; at 16px BLS's earnings title can't fit two lines at any
  margin (its last word, "Index", runs over), so all nine are 15px.
- **Subtitle:** 12px, at most two lines (baselines 66 and 81), where the chart has one.
- **Plot:** from y 92 to just above the footer. Each plot fills that space.
- **Footer:** 10px, 12 apart, anchored at the bottom: its last line, "Redrawn from [source] for
  ChartReader.", is always at baseline 390, and the chart's own notes and source lines stack up
  from it.
- **Type:** Arial throughout; axis and category labels 11px; nothing smaller than 10px.

## What each chart is drawn from

| Chart | Data | Exact? |
| --- | --- | --- |
| BLS productivity | The BLS SVG's aria-labels | Every value exact |
| BLS earnings and CPI | The BLS SVG's aria-labels | Every value exact |
| BLS CPI categories | The BLS SVG's aria-labels | Every value exact |
| EIA electricity losses | The EIA SVG's path coordinates, against its own axis labels | Derived: to within about 0.07 quads and 0.1 percentage point |
| Pew tax frustrations | Pew's CSV | Every value exact |
| Pew news as watchdog | Pew's CSV | Every value exact (1985, 1989 and 1998 have no party values) |
| OWID China income | Traced from the 1620px PNG | China's $14,230 and the $14,375 threshold exact; 51 bars traced to within about $60 |
| OWID poverty lines | Traced from the 1620px PNG | The 16 printed values exact; the curves traced to within about 0.3 points |
| OWID tobacco use | Traced from the 1620px PNG | 167 points traced, most to within 0.05 points (women) and 0.1 (men) |

OWID's own data (the grapher CSVs) and the sources it cites (World Bank WDI and PIP, WHO GHO)
couldn't be reached from the build environment (its network policy denied
`ourworldindata.org`, `api.worldbank.org` and `ghoapi.azureedge.net`), so OWID's three are traced.

### How the traced values were measured

- **EIA:** the sales area, the stacked top edge and the share line are paths with one point a year,
  1950 to 2025. Each y is converted on the SVG's own scale: 0 at y 1181.04, 76 px per 5 quads on the
  left, the same gridlines for 0 to 80% on the right. Coordinates are snapped to about a pixel. The
  values match the stored reading: 72.9% in 1950, 58.7% in 2025, a 38.42-quad peak in 2007, 66.1%
  to 68.3% from 1960 to 2008.
- **China income:** 52 bars. Each bar's top edge is measured to a fraction of a pixel from its
  anti-aliased top pixel, against the gridlines ($0 at y 1200, 110.7 dollars a pixel). The income
  group is the bar's color. The 11 named countries are the chart's tick labels, matched to their
  bars by the tick marks under the axis; the other 41 bars are unnamed on the chart and stay
  unnamed. China's outlined bar is drawn at its printed $14,230. Japan traces to $38,339 and the US
  to $88,747.
- **Poverty lines:** the eight marked incomes fit a log axis ($1 at x 265.5, 689 px a decade, within
  2.6 px at every mark), and the y axis is 9.87 px a point. Each curve is traced column by column,
  following its color and skipping the same-colored labels, smoothed over seven columns, and kept
  at every 0.025 decade from $0.75 to $78. At each marked income the data keeps both the printed
  value (exact) and where the curve and its dot sit (traced); every traced value rounds to the
  printed one except 2000 at $3: traced 36.8, printed 36, within the trace's error. The dots are
  drawn where the original draws them; the labels print the printed values.
- **Tobacco use:** dots found by circle detection, then refined by fitting each dot's outline
  (34.4 px a point of women's share, 11.08 px a point of men's; 0 at x 144 and y 1351.3). The 11
  ringed dots are placed by their dark centers and named by their labels. Points that needed more
  than that are marked with a `note` in the JSON:
  - three dots partly hidden behind the Chile and Denmark labels, fitted from their visible outline
    (to within about 0.1 points of women's share and 0.2 of men's);
  - one almost wholly behind the Denmark label, placed from its visible top arc (about 0.1 and 0.3);
  - two stacked on other dots in the dense cluster at 1–5% of women: one sits exactly on another
    (its fill is the double-fill color: 40% opacity drawn twice), one 2.5 px beside another (two
    rings). Two detections 5 px apart in that cluster were one dot; the one the outline supports
    less was dropped.

  That gives 167 points, the chart's own count: 164 with more men, 3 with more women (Serbia,
  Andorra, Nauru). Positions in the densest cluster are the least certain, to within about 3 px
  (0.1 points of women's share, 0.3 of men's).

## Kept so the stored readings stay true

The readings are the stored ones, text unchanged, with only the regions measured again, except
where `<name>.edits.json` records an edit (so far: BLS productivity's l4, deleted; below).

Every encoding a reading depends on is kept: the axis ranges and tick labels (BLS earnings'
rounded -0.5% / -0.3% / 0.0% / 0.3% / 0.5% / 0.8% on gridlines 0.25 apart; the Pew watchdog's
labels from 25 on a plot that runs to 0; tobacco's 10%, 30%, 50%, 70%), poverty's log income axis,
EIA's dual axes and stacking, Pew's stacked bars with printed values and no value axis, the
productivity recession band (Q1 and Q2 2020) with no label, the China threshold as a dotted line
with its label and the annotation's arrow to China's outlined bar, the watchdog's president bands,
endpoint labels and dashed survey-mode segment, the legends and every series color.

Notes are kept where a reading quotes them (Pew's notes and source lines, China's note on
Argentina and Turkey, OWID's data source lines) and left out where a reading says the chart lacks
them, though the source file has them:

- **BLS productivity:** the BLS SVG explains the band ("Shaded area represents a recession as
  determined by the National Bureau of Economic Research") and names a source. The stored reading,
  made from the PNG, says the band "has no label" (l2) and that the chart "names no data source"
  (l4), so neither is drawn.
- **BLS earnings:** the footnote's text ("[1] The Consumer Price Index for All Urban Consumers
  (CPI-U) is used to deflate the earnings series...") isn't drawn: the reading says it "isn't
  shown" (l4). The legend keeps "[1]".

## What isn't exactly the original

- **The source is named on every chart.** The colored logo and "Redrawn from [source] for
  ChartReader." name the source, so BLS productivity's stored limit l4, "The chart names no data
  source", wasn't true of the recreated chart. Adi's call (2026-11-26): l4 is deleted from the
  Recreated reading, recorded in `bls-productivity.edits.json` (its original text, and why). Its
  second sentence, that the chart doesn't say whether recent quarters are final, preliminary or
  projected, went with it. The stored reading, which Real samples uses, keeps l4.
- **The title is 15px**, not the ferry's 16px (above).
- **Layout moves, by design:** the Pew watchdog's 2026 endpoint labels (89, 80, 73) sit to the right
  of their circles, not the left, so they don't collide at 560 wide. EIA's "electricity sales to
  end-use sectors (left axis)" label is white inside the dark area. Pew's subtitles are set upright,
  not in italics. OWID's titles are Arial, not its serif.
- **BLS earnings' October real earnings bar** is 0 in the data; it's drawn as a 1.2 px sliver at
  zero, as the source draws it (the reading says it "is a thin sliver").
