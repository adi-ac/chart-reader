# Recreated samples

The nine Real samples (`samples/`), redrawn as SVGs at the ferry's 560 × 400 in one frame, for the
"Recreated" entry in `/proto/paste`'s picker. No data point is changed. Each chart's data is in a
JSON beside its SVG, with an `exactness` note. `draw.py` draws all nine from those files and
writes the regions each stored reading points at (`<name>.regions.json`):

```
python3 src/samples/recreated/draw.py
```

It writes a dark version of each beside it (`<name>.dark.svg`, below).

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
- **Subtitle:** 12px, at most two lines, 15 apart, where the chart has one; its first baseline is
  20 under the title's last (Adi, 2026-11-27): 66 under a two-line title, 47 under Pew tax's
  one-line title, which sat at 66 until then, a title line lower than it needed.
- **Plot:** from y 92 to just above the footer. Each plot fills that space, except the five fitted
  plots below.
- **Footer:** the chart's own notes and source lines, where it has them, 10px, 12 apart, anchored
  at the bottom: the last line is always at baseline 390, and the others stack up from it (Pew tax,
  Pew watchdog, OWID's three). There's no "Redrawn from [source] for ChartReader." line (removed
  2026-11-26, Adi), except that OWID's three end on one changes line, "Chart redrawn for
  ChartReader.", in the footer's style at baseline 390 with their other lines above it: OWID's
  charts are CC BY, which asks that changes be indicated (Adi, the same day). The other six have
  none (Adi's call): BLS's and EIA's are public domain, and Pew's are used under Pew's terms of use
  (`samples/README.md`), not checked here for a changes notice.
- **Fitted plots (BLS's three, EIA, Pew tax; Adi, 2026-11-26):** these five have a short header
  (one or two title lines, at most one subtitle line), so a plot from y 92 left dead space above
  it. Their legend, if any, now sits 11px under the last title or subtitle line (the title-to-
  subtitle gap), and the plot grows (a taller y axis or taller rows, never stretched sideways) so
  its ink starts 13px under the header's last ink and ends 13px above the footer's first line or,
  with no footer, above baseline 390. 13px is the gap the other four already have above and below
  their plot. `draw.py` (`Chart.fit`) records the measures in `<name>.regions.json` ("frame"), and
  `frame.test.ts` holds them.

  | Chart | Header ends | Plot ink | Below it | Plot box, was → now |
  | --- | --- | --- | --- | --- |
  | BLS productivity | legend, y 67 | 80 to 377 | baseline 390 | 265 → 277.6px tall (y axis) |
  | BLS earnings and CPI | legend, y 93 | 106 to 377 | baseline 390 | 237 → 250px (y axis) |
  | BLS CPI categories | title, baseline 46 | 59 to 377 | baseline 390 | 282 → 304px (20 rows) |
  | EIA electricity losses | subtitle, baseline 66 | 79 to 377 | baseline 390 | 275 → 278.6px (y axes) |
  | Pew tax frustrations | legend, y 70 | 83 to 357.8 | footer, 370.8 | 249 → 276.6 → 294.8px (5 rows) |

  Each grew into the space and moved up with it; none was stretched sideways. EIA grew least: its
  header (a subtitle) already ended low, and the 13px gap it now keeps above 390 takes back most
  of what the higher top gave.

  Pew tax, 2026-11-27 (Adi): with its subtitle moved up to baseline 47, its legend and plot are
  one block with 13px above it, from the subtitle's baseline to the legend's top (was 11, under
  the subtitle at 66), 13px from the legend to the plot, and 13px below it to the footer (as
  before). The plot grew into the space: its ink 17px taller, its rows 55.3 → 59.0px and bars 36.5 → 38.9px (not stretched
  sideways).

- **Bottom:** on the other four, and on Pew tax, the last line of text is the footer's, on baseline
  390. On BLS's three and EIA, which have no footer, the plot's x-axis labels end 13px above 390.
- **Type:** Arial throughout; axis and category labels 11px; nothing smaller than 10px.

## Dark versions

Each chart also has a dark version, `<name>.dark.svg` (Adi, 2026-11-26), shown in dark mode
wherever the chart appears: the sample grid, the questions page and the reading. Light mode, Samples
and Real samples are unchanged. A theme switch swaps the chart on screen (the tiles hold both and
CSS shows one; the questions and reading screens pick one from the theme as it changes).

`draw.py` writes both from the same markup and maps only the colors, so the geometry is identical:
560 × 400, every element in the same place, every reading region, mark and note lined up.
`dark.test.ts` checks it: the same size and viewBox, and the same markup once color values are set
aside.

How the colors are worked out, and checked by `draw.py` on every run (it fails if one misses):

- **Background:** `#060606`, the surface token's dark value (the theme switcher's background), not
  the page's.
- **Text:** the dark ink tokens, at least 4.5:1 on the background.
- **Series and other marks:** each keeps its light version's OKLCH hue and chroma at a lightness
  that reads on the background (chroma trimmed only where it would leave sRGB), at least 3:1 for
  marks (WCAG's non-text floor) and 4.5:1 where the color also prints labels. Series in one chart
  stay at least 0.07 apart in OKLab, or as far apart as in light where the source drew them closer.
  The order of light and dark within a chart is kept, so the stored readings' "dark blue", "lighter
  teal" and the like stay true.
- **Gridlines, bands and shading:** quiet on purpose, as in light; no floor.
- **Text on a fill** (EIA's area labels, Pew's segment values): white on the darker fills, ink
  `#1f2328` on the lighter ones, 4.5:1 or more on its fill. These are roles of their own in
  `draw.py` so the dark version can map them apart from the page's text and background: in light
  they're `#fffffe` and `#1f2329`, one unit from white and ink, which no one can see.

### Every chart

| Role | Light | Dark | On `#060606` |
| --- | --- | --- | --- |
| Background (and what's drawn in it: Pew's segment separators, the watchdog's open endpoint circles) | `#ffffff` | `#060606` | |
| Title, values, labels (ink) | `#1f2328` | `#ededed` (ink, dark) | 17.3:1 |
| Subtitle, footer, tick labels (ink-muted) | `#57606a` | `#b8b8b8` (ink-muted, dark) | 10.2:1 |
| Gridlines | `#e1e3e6` | `#2e2e2e` (line, dark) | 1.5:1 |
| Axes and tick marks | `#8c959f` | `#737373` | 4.3:1 |
| Text on a dark fill | white | white | |
| Text on a light fill | `#1f2328` | `#1f2328` | |

### Each chart's own colors

| Chart | Element | Light | Dark | On `#060606` |
| --- | --- | --- | --- | --- |
| BLS productivity | Labor productivity bars | `#221F5B` | `#7479bd` | 5.0:1 |
| | Output line | `#59A9AC` | `#5eaeb1` | 7.9:1 |
| | Hours worked line | `#ED3434` | `#fc4541` | 5.9:1 |
| | Recession band (60% opacity) | `#d9d9d9` | `#4d4d4d` | |
| | Zero line | `#333333` | `#9a9a9a` | 7.2:1 |
| BLS earnings and CPI | Average hourly earnings | `rgb(15,5,165)` | `#3056e5` | 3.5:1 |
| | CPI-U | `rgb(120,139,255)` | `#91a3fe` | 8.6:1 |
| | Real average hourly earnings | `rgb(210,35,42)` | `#e13637` | 4.6:1 |
| | Dotted gridlines | `#c0c0c0` | `#444444` | |
| | Dashed zero line | `#000000` | `#d0d0d0` | 13.1:1 |
| BLS CPI categories | Bars that rose | `#07596b` | `#3a7f92` | 4.5:1 |
| | Bars that fell (the lighter teal) | `#59A9AC` | `#77c7ca` | 10.4:1 |
| | Gridlines | `#d9d9d9` | `#333333` | |
| | Zero line | `#666666` | `#9a9a9a` | 7.2:1 |
| EIA electricity losses | Sales area (dark blue, white label) | `#003953` | `#386986` | 3.4:1; white on it 5.9:1 |
| | Losses area (light blue, ink label) | `#C4EDFF` | `#a3cbdd` | 11.7:1; ink on it 9.1:1 |
| | Share-of-losses line and label | `#B0437F` | `#cf5f9a` | 5.6:1 |
| | Gridlines | `#D9D9D9` | `#333333` | |
| Pew tax frustrations | A lot, Some, Not much, Not at all | `#8c6d22`, `#c69825`, `#e7d49c`, `#d5d1bb` | unchanged | 4.2, 7.6, 13.8, 13.2:1 |
| | Values on them | white, then ink | unchanged | 4.5:1 or more on each fill |
| Pew news as watchdog | President bands | `#f1efe8` | `#1a1916` | |
| | Gridlines | `#cfcdc8` | `#3a3936` | |
| | All U.S. adults | `#818181` | `#a3a3a3` | 8.0:1 |
| | Rep/Lean Rep (line and labels) | `#bf3b27` | `#da543f` | 5.1:1 |
| | Dem/Lean Dem (line and labels) | `#456a83` | `#6b92ac` | 6.1:1 |
| OWID China income | Low income | `#974e94` | `#ab60a7` | 4.8:1 |
| | Lower-middle income | `#df9fdb` | unchanged | 9.8:1 |
| | Upper-middle income | `#a1cb81` | unchanged | 11.0:1 |
| | High income, and the threshold line and label | `#0d8553` | `#3aa26e` | 6.3:1 |
| | Gray text | `#6b6b6b` | `#b8b8b8` | 10.2:1 |
| | China's outline and the arrow | `#5b5b5b` | `#d0d0d0` | 13.1:1 |
| | Axis | `#999999` | `#737373` | 4.3:1 |
| | Gridlines | `#dddddd` | `#333333` | |
| OWID poverty lines | 2000 curve, dots and labels | `#970046` | `#de5480` | 5.5:1 |
| | 2024 curve, dots and labels | `#286bbb` | `#5194e7` | 6.5:1 |
| | Arrows between them | `#777777` | `#8f8f8f` | 6.3:1 |
| | Gray text, axis, gridlines | `#6b6b6b`, `#999999`, `#dddddd` | `#b8b8b8`, `#737373`, `#333333` | |
| OWID tobacco use | Dots' outline | `#c9a57b` | unchanged | 8.8:1 |
| | Dots' fill (38% opacity) | `#bd9061` | unchanged | |
| | Named-country labels and rings | `#996d39` | `#b68854` | 6.4:1 |
| | "More women" labels and rings | `#883039` | `#c4666b` | 5.3:1 |
| | Shading below the diagonal | `#f5f5f5` | `#161616` | |
| | Diagonal and axes | `#999999` | `#8a8a8a` | 5.9:1 |
| | Gray text, gridlines | `#6b6b6b`, `#dddddd` | `#b8b8b8`, `#2e2e2e` | |

### Logos

The logos stay in color at the top right. Where a logo's light-mode color would vanish on the dark
background, it's changed; nothing else in a logo is. The build environment couldn't check the
sources' brand pages for a published reversed or dark-background version, so none is used: each
change below is a lift, made by `draw.py`, and can be swapped for the brand's own file if Adi has
one.

An element with no fill of its own or from a parent renders black, the SVG default, so a color map
can't reach it. `draw.py` finds every such element in a logo and, in the dark version only, gives it
an explicit fill, the dark ink `#ededed` (as EIA's letters). Of the four logos, only BLS's ring
lettering is one; EIA, Pew and OWID set every fill. `dark.test.ts` holds it: no element of a dark
version's logo is left without a fill.

| Logo | Light | Dark | On `#060606` | |
| --- | --- | --- | --- | --- |
| Pew Research Center | black (one-color mark) | white | 20.3:1 | Reversed, the way a one-color mark reverses |
| EIA | `#333` letters | `#ededed` | 17.3:1 | Lifted (1.6:1 before); the blue swoosh `#019eda` kept (6.7:1) |
| BLS | `#11287a` navy | `#587bd4` | 5.0:1 | Lifted (1.6:1 before), same hue |
| | `#900` red | `#d54b3d` | 4.7:1 | Lifted (2.3:1 before), same hue |
| | ring lettering, "U.S. BUREAU OF LABOR STATISTICS": no fill in the file, so black | `#ededed`, an explicit fill | 17.3:1 | Added 2026-11-26: it was black on the dark background (1.04:1), invisible. Light still renders it black, with no fill, as the file has it |
| OWID | `#00234B` navy box (display-p3 in the file) | `#3b5f8c` | 3.1:1 | Lifted to 3:1 (1.3:1 before); white lettering on it 6.6:1, the red bar `#E80003` kept (4.3:1) |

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

## The charts' text, for mark placement

`draw.py` measures every text element it draws (each `<text>`, a rotated one by the box around it)
and writes the boxes into `<name>.regions.json` as `"text"`: the header as one band across the
chart, from the top to the lowest of the title, subtitle, logo and legend, and every other text
(axis and data labels, annotations, notes, the footer) as its own box. `readings.ts` hands them to
the reading screen as `avoid`, so the marks never sit on the header and sit on other text only
where no spot beside their region is clear (`docs/decisions/reading.md`, 2026-11-26).

## Kept so the stored readings stay true

The readings are the stored ones, text unchanged, with only the regions measured again, except
where `<name>.edits.json` records an edit, with the original and why (so far: BLS productivity's
l4, deleted; Pew tax's x axis title, reworded to the recreated subtitle's wording without the
blank, 2026-11-27). Nothing on the screen shows an axis title yet (the chart's description names
its kind, title, series and time range), so the Pew tax edit keeps the reading true rather than
changing what anyone sees or hears.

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

## Reworked headlines (for Adi to approve)

On 2026-11-30 Adi set rules for every reading's headline and subheading, with EIA's as the standard: both there, complete sentences that read like an editorial headline and standfirst, two to three lines each at 1440, the headline the main finding with its key numbers, the subheading the most important second fact or context landing with a point, and every fact already in the reading's claims or limits (estimates said to be estimates). The eight other charts' headlines are rewritten by hand to them: each `<name>.edits.json` has a `"field": "headline"` edit, with the original, the new text and why. `recreate()` applies it only with `headlines: true`, so the reading's `reworked` copy has it and the stored one doesn't: the workbench's "Headlines: Reworked" (`/proto/paste?headlines=reworked`) shows it, and "/" keeps the stored text until Adi approves. Real samples keep the stored text. `readings.test.ts` checks the rules it can: both parts present, two to three lines each at 1440 (wrapping the text with the faces' own widths, `headline-metrics.json` from `scripts/headline-metrics.mjs`), and every number already in the reading.

## What isn't exactly the original

- **The source's logo is on every chart.** BLS productivity's stored limit l4, "The chart names no
  data source", was deleted from the Recreated reading (Adi's call, 2026-11-26), recorded in
  `bls-productivity.edits.json` (its original text, and why). Its second sentence, that the chart
  doesn't say whether recent quarters are final, preliminary or projected, went with it. The stored
  reading, which Real samples uses, keeps l4. At the time two things named the source: BLS's colored
  seal and the "Redrawn from the U.S. Bureau of Labor Statistics for ChartReader." line. The line is
  gone (2026-11-26), so only the seal does: its ring lettering, "U.S. BUREAU OF LABOR STATISTICS",
  is there in light and dark, but at 24px tall it's about 3px high on the reading screen at its
  widest and under 2px in the grid, so it names BLS to someone who knows the seal, not in words a
  reader can make out. l4 stays deleted; whether it should come back is Adi's call.
- **The title is 15px**, not the ferry's 16px (above).
- **Layout moves, by design:** the Pew watchdog's 2026 endpoint labels (89, 80, 73) sit to the right
  of their circles, not the left, so they don't collide at 560 wide. EIA's "electricity sales to
  end-use sectors (left axis)" label is white inside the dark area. Pew's subtitles are set upright,
  not in italics. OWID's titles are Arial, not its serif.
- **Pew tax's subtitle has no blank** (Adi, 2026-11-27): Pew's reads "% who say each bothers them
  __ about the federal tax system", the blank standing for the answer scale in its legend; the
  Recreated chart reads "% who say each bothers them about the federal tax system". `draw.py`
  drops it when drawing; `pew-tax-frustrations.json` and the source CSV keep Pew's wording. The
  stored reading quotes it with the blank, as the x axis's title ("% who say each bothers them ___
  about the federal tax system", three underscores). The Recreated reading takes the new wording
  through `pew-tax-frustrations.edits.json` (Adi's call, the same day; below); the stored reading,
  which Real samples uses, keeps the blank.
- **BLS earnings' October real earnings bar** is 0 in the data; it's drawn as a 1.2 px sliver at
  zero, as the source draws it (the reading says it "is a thin sliver").
