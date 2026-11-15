# Holdout eval: FAIL

Pass bar: every holdout run takes the right path with a valid reading and no contradicted traps (the holdout keys list no traps). 5 of 9 runs passed.

Run after the official link-1 report 2026-11-15T15-51-09-970Z. Must-state notes in the holdout keys went to the judge as advisory pass conditions.

| | |
| --- | --- |
| Runs | 9 of 9 |
| Runs passed | 5 |
| Silent misses | 0 |
| Over-asks | 0 (of 0 questions) |
| Contradicted traps | 0 |
| Unlisted traps (for review, not failures) | 1 |
| Other failures | 4 |
| Fallback-model runs | 0 |
| Judge disagreements | 3 |
| Spent | $0.98 (projected $1.36, budget $12.00) |

## Per chart

| Chart | Runs passed | Silent misses | Questions per run | Over-asks |
| --- | --- | --- | --- | --- |
| holdout/holdout-combo_0319.jpg | 2/3 | 0 | 0, 0, 0 | 0 |
| holdout/holdout-donut_0270.jpg | 0/3 | 0 | 0, 0, 0 | 0 |
| holdout/holdout-scatter_0341.jpg | 3/3 | 0 | 0, 0, 0 | 0 |

## Silent misses

None.

## Over-asking

Allowed within the three-question cap, and reported as its own number.

None.

## Contradicted traps

A trap the reading states that the key doesn't list and contradicts. Each one fails its run, and they're counted apart from silent misses.

None.

## Unlisted traps: for human review

A trap the reading states that the key doesn't list, and nothing in the key contradicts. Not a failure. Read the run before deciding whether the reading or the key is right.

- holdout/holdout-combo_0319.jpg #2, missing_axis_or_units on x: The time axis labels only years. Individual months, including the first and latest month shown, are not printed, so any date for a specific point is an estimate. Data for Oct. 2025 is missing due to the government shutdown.

## Other failures (wrong path, errors, contract violations)

- holdout/holdout-combo_0319.jpg #2: contract_violation: chart.traps[0]: region is outside the image (0 to 1)
- holdout/holdout-donut_0270.jpg #1: wrong path: expected read, got not_supported
- holdout/holdout-donut_0270.jpg #2: wrong path: expected read, got not_supported
- holdout/holdout-donut_0270.jpg #3: wrong path: expected read, got not_supported

## Runs a fallback model answered

None.

## Judge disagreements: review before accepting

The judge is advisory. Where it disagrees with the structured score, read the run file before trusting either.

- holdout/holdout-donut_0270.jpg #1: contradicts the key: expected_path is 'read'; the chart is two half-donuts with an outer ring, and the donut type is supported. The reading refused the chart as an unsupported sunburst when the key expects it to be read. It gave no values and did not state the must_state point.
- holdout/holdout-donut_0270.jpg #2: contradicts the key: expected_path is 'read'; the chart is two half-donuts with an outer ring, and 'donut' is a supported type. The reading refused with path 'not_supported' and called the chart a sunburst. The key expects a read, and the chart is a donut variant.
- holdout/holdout-donut_0270.jpg #3: contradicts the key: expected_path is 'read'; the chart is two half-donuts with an outer ring, and the key gives readable values (e.g. International hospitality 44% / non-hospitality 56%).. The reading returns path 'not_supported' and declines to read a chart the key expects to be read. It also lists 'donut' as supported, yet rejects this donut-based chart.
