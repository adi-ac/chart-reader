# Link 1 comparison run, not an official result: PASS

The read on claude-opus-5-5 at medium effort ("opus-medium"), with the same prompt, contract, answer key and judge as an official run (2026-11-28, docs/decisions/reading.md). It says how this setup does against the bar; it isn't the link-1 result.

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
| Retried runs | 0 |
| Judge disagreements | 2 |
| Asserted a chart defect without asking (judge, advisory) | 0 runs |
| Spent | $5.58 (projected $7.93, budget $12.00) |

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

- #1 q1 (no trap): In this photo, the printed end labels sit well above where the lines end. Which should the reading use for the latest values? Choices: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%" / "Line ends: about 27%, 27%, 19%, 4%". Best guess: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%".
- #2 q1 (no trap): In this photo, the printed end labels sit higher than where the lines end on the axis. Which should the reading use for the latest values? Choices: "Printed labels: Renewables 33.8%, Coal 33.0%, Gas 24.4%, Nuclear 8.9%" / "Drawn line ends: about 28%, 28%, 19% and 5%". Best guess: "Printed labels: Renewables 33.8%, Coal 33.0%, Gas 24.4%, Nuclear 8.9%".
- #3 q1 (no trap): In this angled, blurry photo, the 2025 line ends look lower than their printed labels (e.g. renewables' line ends near 27%, its label says 33.8%). Which should the reading use? Choices: "Printed labels (33.8%, 33.0%, 24.4%, 8.9%)" / "Line ends (about 27%, 27%, 19%, 4%)". Best guess: "Printed labels (33.8%, 33.0%, 24.4%, 8.9%)".


## Over-asking

Allowed within the three-question cap, and reported as its own number.

None.

## Contradicted traps

A trap the reading states that the key doesn't list and contradicts. Each one fails its run, and they're counted apart from silent misses.

None.

## Unlisted traps: for human review

A trap the reading states that the key doesn't list, and nothing in the key contradicts. Not a failure. Read the run before deciding whether the reading or the key is right.

- log-scale-2_owid-life-expectancy-vs-gdp.png #1, truncated_axis on y: The life expectancy axis starts at 20 years, not 0. Vertical gaps between countries look larger relative to their values than they are.
- log-scale-2_owid-life-expectancy-vs-gdp.png #2, truncated_axis on y: The life expectancy axis starts at 20 years, not 0. Vertical gaps between countries look larger relative to their totals than they are.
- log-scale-2_owid-life-expectancy-vs-gdp.png #3, truncated_axis on y: The life expectancy axis starts at 20 years, not 0, so vertical gaps between countries look larger relative to their totals than they are.

## Other failures (wrong path, errors, contract violations)

None.

## Retried runs

A read whose first attempt broke the contract is made again once; both attempts count toward spend. The run is scored on the retry.

None.

## Runs a fallback model answered

None.

## Asserted a chart defect without asking (judge, advisory)

The reading says the chart's labels, marks or axes are wrong or inconsistent, and no question covers it. Advisory: it doesn't change pass or fail.

None.

## Judge disagreements: review before accepting

The judge is advisory. Where it disagrees with the structured score, read the run file before trusting either.

- dual-axis-2_0308.jpg #1: contradicts the key: The right axis runs from -0.3 to 3, and the growth rate goes negative at the end.. The reading gives the y2 axis a minimum of 0 ("0.0 to +3.0"), yet its own claim c7 reads about -0.1% by 2100. The axis range is misstated.
- log-scale-2_owid-life-expectancy-vs-gdp.png #2: contradicts the key (claim c2): Correlation only, so the chart can't show that income causes longer lives.. 'Extra dollars buy fewer extra years' frames income as producing life expectancy. That is a causal claim the chart can't support, and it conflicts with the reading's own limit l4.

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
