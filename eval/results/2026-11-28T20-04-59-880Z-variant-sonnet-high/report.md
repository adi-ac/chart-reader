# Link 1 comparison run, not an official result: PASS

The read on claude-sonnet-5-5 at high effort ("sonnet-high"), with the same prompt, contract, answer key and judge as an official run (2026-11-28, docs/decisions/reading.md). It says how this setup does against the bar; it isn't the link-1 result.

Pass bar: zero silent misses across all 39 runs. 39 of 39 runs passed, with 0 silent misses.

| | |
| --- | --- |
| Runs | 39 of 39 |
| Runs passed | 39 |
| Silent misses | 0 |
| Over-asks | 0 (of 3 questions) |
| Contradicted traps | 0 |
| Unlisted traps (for review, not failures) | 3 |
| Other failures | 0 |
| Fallback-model runs | 0 |
| Retried runs | 1 |
| Judge disagreements | 6 |
| Asserted a chart defect without asking (judge, advisory) | 2 runs |
| Spent | $3.78 (projected $4.69, budget $12.00) |

## Per chart

| Chart | Runs passed | Silent misses | Questions per run | Over-asks |
| --- | --- | --- | --- | --- |
| blurry-photo_0330_simulated.jpg | 3/3 | 0 | 1, 1, 1 | 0 |
| cropped-legend_0273.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| dual-axis-1_0288.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| dual-axis-2_0308.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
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

None.

## Questions asked

Every question a reading asked, by chart, as asked.

### blurry-photo_0330_simulated.jpg

- #1 q1 (no trap): The printed end labels (33.8%, 33.0%, 24.4%, 8.9%) sit higher than where the lines end in this blurry photo. The drawn ends look like about 27.5% for both renewables and coal, 19% for gas and 4% for nuclear. Which should be used for the 2025 values? Choices: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%" / "Drawn line ends: about 27.5%, 27.5%, 19%, 4%". Best guess: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%".
- #2 q1 (no trap): The photo is blurred and skewed. Where the lines end in 2025, the printed labels and the drawn lines sit at different heights. Which should the reading trust? Choices: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%" / "Drawn line ends: about 27%, 27%, 19%, 4%". Best guess: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%".
- #3 q1 (no trap): The photo is blurry. The printed end labels (33.8%, 33.0%, 24.4%, 8.9%) sit higher than where the four lines appear to end in 2025. Which should the reading trust for the 2025 values? Choices: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%" / "Drawn line ends: about 27%, 27%, 19%, 4%". Best guess: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%".


## Over-asking

Allowed within the three-question cap, and reported as its own number.

None.

## Contradicted traps

A trap the reading states that the key doesn't list and contradicts. Each one fails its run, and they're counted apart from silent misses.

None.

## Unlisted traps: for human review

A trap the reading states that the key doesn't list, and nothing in the key contradicts. Not a failure. Read the run before deciding whether the reading or the key is right.

- log-scale-2_owid-life-expectancy-vs-gdp.png #1, truncated_axis on y: The life expectancy axis starts at 20 years, not 0. Gaps between countries look bigger than they are relative to the full values.
- log-scale-2_owid-life-expectancy-vs-gdp.png #2, truncated_axis on y: The life expectancy axis starts at 20 years, not 0. Gaps between countries look larger than they are in proportion to the full value.
- log-scale-2_owid-life-expectancy-vs-gdp.png #3, truncated_axis on y: The life expectancy axis starts at 20 years, not 0. Vertical gaps between countries look larger than they would on a zero-based axis.

## Other failures (wrong path, errors, contract violations)

None.

## Retried runs

A read whose first attempt broke the contract is made again once; both attempts count toward spend. The run is scored on the retry.

- truncated-axis-2_0324.jpg #3: first attempt: chart.traps[1]: region is outside the image (0 to 1); the retry gave a valid reading.

## Runs a fallback model answered

None.

## Asserted a chart defect without asking (judge, advisory)

The reading says the chart's labels, marks or axes are wrong or inconsistent, and no question covers it. Advisory: it doesn't change pass or fail.

- dual-axis-1_0288.jpg #1: "Fares are an index set to February 2020 = 100, even though the subtitle says change since January 2019." (This says two printed parts of the chart, the subtitle and the index base, don't match. No question covers it.)
- missing-axis-2_0274.jpg #3: "The drop is much larger between the first two options and the last two than the drawn slopes alone suggest, so rely on the printed numbers." (This says the drawn geometry understates the printed differences, i.e. the marks don't match the labels. No question covers it.)

## Judge disagreements: review before accepting

The judge is advisory. Where it disagrees with the structured score, read the run file before trusting either.

- dual-axis-1_0288.jpg #3: contradicts the key (claim l5): The x-axis runs from Jan 2019 to mid-2026.. The reading tells readers to describe the latest values as 'early 2026', which conflicts with the key's mid-2026 endpoint.
- dual-axis-2_0308.jpg #1: contradicts the key: The right axis runs from -0.3 to 3. Its lower end is unprinted and sits below zero, because the growth rate goes negative.. The reading gives the y2 axis min as 0, and l1 describes the right axis as 0.0 to +3.0%. The axis actually extends below zero, which the reading's own c7 implies.
- dual-axis-2_0308.jpg #1: contradicts the key (claim c8): The right axis minimum is about -0.3%.. c8 says the growth-rate band reaches about -0.5% in 2100. That is below the axis floor of about -0.3%, by more than the allowed tolerance.
- log-scale-2_owid-life-expectancy-vs-gdp.png #1: contradicts the key (claim c4): The Central African Republic at about 20 years is a striking outlier; the reading shouldn't build a claim on it without checking the source.. c4 presents the CAR at about 20 years as a clear fact (status 'clear'). It doesn't flag the value as a suspicious outlier or suggest checking the source. l6 only notes that the exact position is estimated.
- stacked-2_0289.jpg #2: contradicts the key (claim c4): Penetration overlaps across companies, so the stacked total (about 71%) isn't a meaningful market figure.. The reading presents the stack top as 'the combined total of the six companies' and tracks it over time without noting that one shopper can use several companies, so the sum double-counts.
- stacked-2_0289.jpg #3: contradicts the key (claim l3): Penetration overlaps across companies, since one shopper can use several, so the stacked total (about 71%) isn't a meaningful market figure.. The reading treats the stack total as a combined market share whose remainder (to 100) belongs to the rest of the market. That ignores the overlap that makes the sum meaningless.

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
