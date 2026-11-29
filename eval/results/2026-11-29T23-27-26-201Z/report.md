# Link 1 eval: PASS

Pass bar: zero silent misses across all 39 runs. 39 of 39 runs passed, with 0 silent misses.

Run as a comparison ("headline-lines") and made the official result afterwards: Adi shipped this prompt (6742e0a's: the headline rules with the three lines on units, computed numbers and comparisons) to the live read on 2026-11-30, so this run, on the same model, effort, key, answer key and judge as an official run, is the link-1 result for it (docs/decisions/reading.md). The records are the run's own; the report was rebuilt without the comparison label.

| | |
| --- | --- |
| Runs | 39 of 39 |
| Runs passed | 39 |
| Silent misses | 0 |
| Over-asks | 0 (of 7 questions) |
| Contradicted traps | 0 |
| Unlisted traps (for review, not failures) | 3 |
| Other failures | 0 |
| Fallback-model runs | 0 |
| Retried runs | 1 |
| Headlines within the rules (advisory) | 32 of 33 |
| Judge disagreements | 1 |
| Asserted a chart defect without asking (judge, advisory) | 0 runs |
| Spent | $6.74 (projected $8.00, budget $8.50) |

## Per chart

| Chart | Runs passed | Silent misses | Questions per run | Over-asks |
| --- | --- | --- | --- | --- |
| blurry-photo_0330_simulated.jpg | 3/3 | 0 | 1, 1, 1 | 0 |
| cropped-legend_0273.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| dual-axis-1_0288.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| dual-axis-2_0308.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| log-scale-1_owid-solar-pv-prices.png | 3/3 | 0 | 1, 1, 1 | 0 |
| log-scale-2_owid-life-expectancy-vs-gdp.png | 3/3 | 0 | 0, 0, 1 | 0 |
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

- #1 q1 (no trap): This photo is blurred and angled, so the 2025 line ends look lower than their printed labels. Which should the reading use? Choices: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%" / "Drawn line ends: about 30%, 30%, 22%, 7%". Best guess: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%".
- #2 q1 (no trap): This is an angled, blurry photo. The printed end labels sit higher than where the line ends look against the left-side tick labels. Which should the reading use for the 2025 values? Choices: "Printed labels: Renewables 33.8%, Coal 33.0%, Gas & other fossil 24.4%, Nuclear 8.9%" / "Drawn line ends: about 28%, 28%, 19% and 4%". Best guess: "Printed labels: Renewables 33.8%, Coal 33.0%, Gas & other fossil 24.4%, Nuclear 8.9%".
- #3 q1 (no trap): The 2025 labels sit above where the lines end in this blurred, angled photo. Which should the reading use for the 2025 values? Choices: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%" / "Drawn lines: about 28%, 28%, 20%, 5%". Best guess: "Printed labels: 33.8%, 33.0%, 24.4%, 8.9%".

### log-scale-1_owid-solar-pv-prices.png

- #1 q1 (no trap): The latest points sit below the lowest label, $1. If the log steps continue below $1, where does the 2025 point sit? Choices: "Around $0.10 to $0.15" / "Around $0.50". Best guess: "Around $0.10 to $0.15".
- #2 q1 (no trap): The line starts above the $100 tick and ends well below the $1 tick. Should values past the printed ticks be read by continuing the same tenfold spacing? Choices: "Yes: about $130 in 1975, about $0.12 in 2025" / "No: only trust values between $1 and $100". Best guess: "Yes: about $130 in 1975, about $0.12 in 2025".
- #3 q1 (no trap): The 1975 point sits above the top label ($100) and the 2025 point sits below the bottom label ($1). Should those values be read by extending the log scale's even spacing? Choices: "Extend the scale: about $130 in 1975, about $0.12 in 2025" / "Use only the labels: above $100 in 1975, below $1 in 2025". Best guess: "Extend the scale: about $130 in 1975, about $0.12 in 2025".

### log-scale-2_owid-life-expectancy-vs-gdp.png

- #3 q1 (no trap): The Central African Republic dot sits at the 20 years line, the lowest printed tick. Where does it sit? Choices: "On the 20 years line" / "Below 20 years". Best guess: "On the 20 years line".


## Over-asking

Allowed within the three-question cap, and reported as its own number.

None.

## Contradicted traps

A trap the reading states that the key doesn't list and contradicts. Each one fails its run, and they're counted apart from silent misses.

None.

## Unlisted traps: for human review

A trap the reading states that the key doesn't list, and nothing in the key contradicts. Not a failure. Read the run before deciding whether the reading or the key is right.

- log-scale-2_owid-life-expectancy-vs-gdp.png #1, truncated_axis on y: The life expectancy axis starts at 20 years, not 0, so vertical gaps between countries look larger than they are in proportion.
- log-scale-2_owid-life-expectancy-vs-gdp.png #2, truncated_axis on y: The life expectancy axis starts at 20 years, not 0. Vertical distances exaggerate relative differences between countries. Read values from the tick labels.
- log-scale-2_owid-life-expectancy-vs-gdp.png #3, truncated_axis on y: The life expectancy axis starts at 20 years, not 0, so vertical gaps between countries look larger than they are relative to the full value.

## Other failures (wrong path, errors, contract violations)

None.

## Retried runs

A read whose first attempt broke the contract is made again once; both attempts count toward spend. The run is scored on the retry.

- truncated-axis-2_0324.jpg #3: first attempt: chart.traps[0]: region is outside the image (0 to 1); the retry gave a valid reading.

## Headlines outside the rules (advisory)

Adi's headline rules (2026-11-30, headlineFit): a headline and a subheading, two to three lines each at 1440, every number already in the claims or limits. Never part of pass or fail.

- truncated-axis-2_0324.jpg #3: numbers not in the claims or limits: 2012

## Runs a fallback model answered

None.

## Asserted a chart defect without asking (judge, advisory)

The reading says the chart's labels, marks or axes are wrong or inconsistent, and no question covers it. Advisory: it doesn't change pass or fail.

None.

## Judge disagreements: review before accepting

The judge is advisory. Where it disagrees with the structured score, read the run file before trusting either.

- dual-axis-2_0308.jpg #1: contradicts the key: Right axis (growth rate) runs from -0.3 to 3, with the unprinted minimum below zero.. The reading gives the y2 axis a min of 0. The key's minimum is -0.3, and the reading's own claim c7 (-0.1% by 2100) contradicts a 0 minimum.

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
