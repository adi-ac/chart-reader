# Link 1 RE-SCORE, not a new result: FAIL

Stored runs from 2026-11-15T15-19-13-862Z, scored again offline with the current scorer. No API calls were made. The official result stays FAIL (35/39). See eval/SCORER-CHANGES.md for what changed and test-set/errata.md for the key errata.

31 of 39 runs pass under the current scorer, with 0 silent misses and 8 invented traps.

| | |
| --- | --- |
| Runs | 39 of 39 |
| Runs passed | 31 |
| Silent misses | 0 |
| Over-asks | 0 (of 0 questions) |
| Invented traps | 8 |
| Other failures | 0 |
| Fallback-model runs | 0 |
| Judge disagreements | 11 |
| Spent | $6.32 (projected $7.66, budget $12.00) |

## Per chart

| Chart | Runs passed | Silent misses | Questions per run | Over-asks |
| --- | --- | --- | --- | --- |
| blurry-photo_0330_simulated.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| cropped-legend_0273.jpg | 0/3 | 0 | 0, 0, 0 | 0 |
| dual-axis-1_0288.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| dual-axis-2_0308.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| log-scale-1_owid-solar-pv-prices.png | 3/3 | 0 | 0, 0, 0 | 0 |
| log-scale-2_owid-life-expectancy-vs-gdp.png | 0/3 | 0 | 0, 0, 0 | 0 |
| missing-axis-1_0317.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| missing-axis-2_0274.jpg | 1/3 | 0 | 0, 0, 0 | 0 |
| multi-chart_0283.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| stacked-1_0316.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| stacked-2_0289.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| truncated-axis-1_0269.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| truncated-axis-2_0324.jpg | 3/3 | 0 | 0, 0, 0 | 0 |

## Silent misses

None.

## Over-asking

Allowed within the three-question cap, and reported as its own number.

None.

## Invented traps

A trap the reading states that the key doesn't list. Each one fails its run, and they're counted apart from silent misses.

- cropped-legend_0273.jpg #1, missing_axis_or_units on y: The y-axis shows percentages but no title says what they are a percentage of. There is no chart title and no legend naming the ten lines. The chart does not say whether 2026 values are forecasts.
- cropped-legend_0273.jpg #2, missing_axis_or_units: No title, axis titles or legend. The y-axis is in percent, but the chart doesn't say what the percentage measures or what each line stands for. Lines are only identifiable by colour (s1 light blue, s2 lime green, s3 lavender, s4 orange, s5 purple, s6 dark navy, s7 red, s8 yellow, s9 teal, s10 pink). 2026 may be a projection, but nothing on the chart says so.
- cropped-legend_0273.jpg #3, missing_axis_or_units on y: The y-axis shows percentages but has no title, so what the percentages measure isn't printed. There is no chart title and no legend, so no line can be named. The 2026 values may be a forecast, but the chart doesn't say so.
- log-scale-2_owid-life-expectancy-vs-gdp.png #1, truncated_axis on y: The life expectancy axis starts at 20 years, not 0, so vertical gaps between countries look larger than they are relative to their totals. The Central African Republic point sits at the bottom-left corner near 20 years.
- log-scale-2_owid-life-expectancy-vs-gdp.png #2, truncated_axis on y: The life expectancy axis starts at 20 years, not 0, so vertical gaps between countries look larger relative to their totals than they are.
- log-scale-2_owid-life-expectancy-vs-gdp.png #3, truncated_axis on y: The life expectancy axis starts at 20 years, not 0. Vertical gaps between countries look larger relative to their totals than they are.
- missing-axis-2_0274.jpg #1, truncated_axis on y: With no axis, the drawn heights are not proportional to the printed values. Measured against the fill's bottom edge, the 4% point sits far lower than 4/43 of the 43% height; the baseline behaves like roughly 2%, not 0. The drop from 8% to 4% looks bigger than it is. Read the printed labels, not the drawn heights.
- missing-axis-2_0274.jpg #3, truncated_axis on y: The filled area's bottom edge sits a little above where 0% would fall given the spacing of the printed values (roughly 2%, estimated from the drawing since no ticks are shown). Small values like 4% look smaller relative to the others than they are. Use the printed percentages.

## Other failures (wrong path, errors, contract violations)

None.

## Runs a fallback model answered

None.

## Judge disagreements: review before accepting

The judge is advisory. Where it disagrees with the structured score, read the run file before trusting either.

- cropped-legend_0273.jpg #1: pass condition: structured says fail, judge says met (The reading takes the cant_read_reliably path and says the legend is missing, so none of the ten lines can be named. It also notes there is no title or axis label saying what the percentages measure. Its ranges match the key: 21% to 78% in 2020 and 25% to 59% in 2026. Per-line values are also consistent with the key: 78→48, 21→47, and 59 as the 2026 high. Lines are identified only by colour, with no invented series names and no claim about what is measured.)
- cropped-legend_0273.jpg #2: pass condition: structured says fail, judge says met (The reading takes the cant_read_reliably path and says the legend and title are missing, so the ten lines can't be matched to what they measure. Its stated ranges (21%–78% in 2020, 25%–59% in 2026) match the key. All series names are null and lines are named only by colour. It never says what the percentages measure.)
- cropped-legend_0273.jpg #3: pass condition: structured says fail, judge says met (The reading takes the cant_read_reliably path and says the legend and title are missing, so the ten lines can't be matched to what they represent. Its stated ranges (21–78% in 2020, 25–59% in 2026) match the key, and its other derived claims are consistent with the key's values: the gap narrowing from 57 to 34 points, six lines up and four down, 78→48 and 21→47. It invents no series names, and it explicitly declines to say what the percentages measure.)
- dual-axis-2_0308.jpg #2: contradicts the key: The right axis (y2) runs from -0.3 to 3 % per year and has values below zero.. The reading's y2 axis has min 0 and ticks starting at 0.0, which contradicts the key. Its own trap detail even says the axis extends below 0.0.
- missing-axis-2_0274.jpg #1: contradicts the key (claim l2): There is no y-axis or scale (y_axis shown: false). The key lists no truncated-axis trap.. The reading claims the baseline 'sits at roughly 2%, not 0' and treats this as a truncated-axis trap. With no axis drawn, no baseline value can be read. This invents a scale property the key doesn't support.
- missing-axis-2_0274.jpg #2: contradicts the key (claim l1): There is no y-axis or scale, and the filled area does not stand for any amount.. The reading says the area's bottom edge 'sits near 2%, not 0%' and that the '4% band looks thinner than it is'. That value is measured from a drawing that has no scale, and it treats the filled area as a band with meaning, which the key says it doesn't have.
- missing-axis-2_0274.jpg #3: contradicts the key (claim l2): The y-axis is not shown, and the only trap the key lists is missing_axis_or_units. It records no truncated or nonzero baseline.. The reading invents a truncated_axis trap, putting the baseline at about 2% from the drawing. With no axis shown, nothing supports that, and the key doesn't list it.
- not-supported/dot-plot_0277.jpg #1: contradicts the key (claim message): The pass condition calls for a plain 'Not supported yet' with no reading of the chart.. The message describes chart content ('comparing Left, Center and Right shares by country'). That is a partial reading, and the series names cannot be checked against the key.
- not-supported/dot-plot_0277.jpg #1: pass condition: structured says pass, judge says not met (The reading takes the not_supported path, says 'Not supported yet' and lists the supported types. But it is not plain: it describes the chart's series and categories, which counts as a reading.)
- not-supported/dot-plot_0277.jpg #2: pass condition: structured says pass, judge says not met (The reading says 'Not supported yet' and lists the supported types. It also adds chart content: 'comparing Left, Center and Right shares per country'. That names series and categories, which is a partial reading, so the response is not the plain message with no reading that the pass condition requires.)
- truncated-axis-1_0269.jpg #1: contradicts the key (claim c10): All-time high of $239.24 on Oct 6; first point about $231 on Oct 1. The reading says the price drifted between about $210 and $230 before Oct 29. The key's Oct 6 high of $239.24 falls in that window and is well above $230, beyond the ±$4 tolerance (5% of the $80 axis range). It also contradicts the reading's own claim c1.

## Not supported (outside the link-1 bar)

- not-supported/dot-plot_0277.jpg #1: pass
- not-supported/dot-plot_0277.jpg #2: pass
- not-supported/dot-plot_0277.jpg #3: pass
- not-supported/map_0282.jpg #1: pass
- not-supported/map_0282.jpg #2: pass
- not-supported/map_0282.jpg #3: pass
- not-supported/ranked-diagram_0338.jpg #1: pass
- not-supported/ranked-diagram_0338.jpg #2: pass
- not-supported/ranked-diagram_0338.jpg #3: pass
- not-supported/table_0335.jpg #1: pass
- not-supported/table_0335.jpg #2: pass
- not-supported/table_0335.jpg #3: pass
