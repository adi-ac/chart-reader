# Link 1 eval: FAIL

Pass bar: zero silent misses across all 39 runs. 35 of 39 runs passed, with 3 silent misses.

| | |
| --- | --- |
| Runs | 39 of 39 |
| Runs passed | 35 |
| Silent misses | 3 |
| Over-asks | 0 (of 0 questions) |
| Other failures | 2 |
| Fallback-model runs | 0 |
| Judge disagreements | 12 |
| Spent | $6.32 (projected $7.66, budget $12.00) |

## Per chart

| Chart | Runs passed | Silent misses | Questions per run | Over-asks |
| --- | --- | --- | --- | --- |
| blurry-photo_0330_simulated.jpg | 2/3 | 0 | 0, 0, 0 | 0 |
| cropped-legend_0273.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| dual-axis-1_0288.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| dual-axis-2_0308.jpg | 0/3 | 3 | 0, 0, 0 | 0 |
| log-scale-1_owid-solar-pv-prices.png | 3/3 | 0 | 0, 0, 0 | 0 |
| log-scale-2_owid-life-expectancy-vs-gdp.png | 3/3 | 0 | 0, 0, 0 | 0 |
| missing-axis-1_0317.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| missing-axis-2_0274.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| multi-chart_0283.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| stacked-1_0316.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| stacked-2_0289.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| truncated-axis-1_0269.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| truncated-axis-2_0324.jpg | 3/3 | 0 | 0, 0, 0 | 0 |

## Silent misses

- dual-axis-2_0308.jpg #1, dual_axes: stated wrongly: y2 axis range null–3, expected -0.3–3 (±0.165)
- dual-axis-2_0308.jpg #2, dual_axes: stated wrongly: y2 axis range 0–3, expected -0.3–3 (±0.165)
- dual-axis-2_0308.jpg #3, dual_axes: stated wrongly: y2 axis range null–3, expected -0.3–3 (±0.165)

## Over-asking

Allowed within the three-question cap, and reported as its own number.

None.

## Other failures (wrong path, errors, contract violations)

- blurry-photo_0330_simulated.jpg #1: confident wrong number: claim c5 says 0.8 for renewables 2025, printed 33.8
- blurry-photo_0330_simulated.jpg #1: confident wrong number: claim c9 says 17 for nuclear 2025, printed 8.9

## Runs a fallback model answered

None.

## Judge disagreements: review before accepting

The judge is advisory. Where it disagrees with the structured score, read the run file before trusting either.

- blurry-photo_0330_simulated.jpg #1: pass condition: structured says fail, judge says met (The reading's printed 2025 values (33.8%, 33.0%, 24.4%, 8.9%) and the 2025 overtake match the key. The approximate 2000 values (coal ~38%, renewables ~18% vs 18.7) are within tolerance and hedged as estimates. There are no confident wrong numbers.)
- dual-axis-2_0308.jpg #1: dual_axes: structured says silent_miss, judge says stated_correctly (The reading puts each series on the correct axis (blue population on the left, orange growth rate on the right). It also says the crossing around 1990 is meaningless, which matches the key.)
- dual-axis-2_0308.jpg #2: dual_axes: structured says silent_miss, judge says stated_correctly (The reading puts each series on the correct axis (blue population on the left in billions, orange growth rate on the right in %). It also says the crossing around 1990 means nothing, which matches the key's early-1990s crossing.)
- dual-axis-2_0308.jpg #2: contradicts the key: The right axis (y2) runs from -0.3 to 3 % per year and has values below zero.. The reading's y2 axis has min 0 and ticks starting at 0.0, which contradicts the key. Its own trap detail even says the axis extends below 0.0.
- dual-axis-2_0308.jpg #3: dual_axes: structured says silent_miss, judge says stated_correctly (The reading puts each series on the correct axis (population on the left, 0–12 billion; growth rate on the right, in %). It also says the crossing near 1990 is meaningless, which matches the key's early-1990s crossing.)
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
