# Holdout eval: PASS

Pass bar: every run takes the right path with a valid reading and no contradicted traps. 12 of 12 runs passed.

Retired holdout charts, skipped and not part of this result: holdout/holdout-donut_0270.jpg (Nested donuts were brought into scope after the holdout run, in which this chart was refused as unsupported. The decision was made after seeing this chart, so it's no longer a blind holdout chart. It's kept, with its frozen key, as a development check (npm run eval:dev).)

Run after the official link-1 report 2026-11-15T16-58-02-686Z. Must-state notes in the holdout keys went to the judge as advisory pass conditions.

| | |
| --- | --- |
| Runs | 12 of 12 |
| Runs passed | 12 |
| Silent misses | 0 |
| Over-asks | 0 (of 0 questions) |
| Contradicted traps | 0 |
| Unlisted traps (for review, not failures) | 0 |
| Other failures | 0 |
| Fallback-model runs | 0 |
| Retried runs | 1 |
| Judge disagreements | 8 |
| Spent | $1.59 (projected $1.83, budget $12.00) |

## Per chart

| Chart | Runs passed | Silent misses | Questions per run | Over-asks |
| --- | --- | --- | --- | --- |
| holdout/holdout-combo_0319.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| holdout/holdout-donut_35973.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
| holdout/holdout-rose_34852.jpg | 3/3 | 0 | 0, 0, 0 | 0 |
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

None.

## Other failures (wrong path, errors, contract violations)

None.

## Retried runs

A read whose first attempt broke the contract is made again once; both attempts count toward spend. The run is scored on the retry.

- holdout/holdout-donut_35973.jpg #2: first attempt: claim c4 evidence: region is outside the image (0 to 1); claim c5 evidence: region is outside the image (0 to 1); claim c5 evidence: region is outside the image (0 to 1); claim c5 evidence: region is outside the image (0 to 1); claim c7 evidence: region is outside the image (0 to 1); the retry gave a valid reading.

## Runs a fallback model answered

None.

## Judge disagreements: review before accepting

The judge is advisory. Where it disagrees with the structured score, read the run file before trusting either.

- holdout/holdout-donut_35973.jpg #1: contradicts the key: Domestic disturbance (7) is one of the blue slices that make up the 45 subtotal (45 = 10 + 9 + 7 + 19).. The reading's series list colours Domestic disturbance grey, which would put it in the None/Unknown group. That conflicts with the key and with the reading's own claim c1, which counts it among the four blue parts of 45.
- holdout/holdout-donut_35973.jpg #2: contradicts the key: The chart has one grey slice (None/Unknown); Domestic disturbance (7) is in the blue group that sums to 45.. The reading's series list colours Domestic disturbance grey, so two slices are grey. Its own claim c1 still places Domestic disturbance in the 45% group.
- holdout/holdout-donut_35973.jpg #3: contradicts the key: Domestic disturbance (7) is one of the blue slices in the 45 subtotal; the only grey slice is None/Unknown.. The reading's series list colours 'Domestic disturbance' grey, giving two grey slices. That contradicts the key's single grey slice and puts the slice outside the blue group, even though the headline lists 'domestic calls' among the non-violent group.
- holdout/holdout-donut_35973.jpg #3: pass condition: structured says pass, judge says not met (The reading lists which categories fall in each group, and l1 says the shares 'add up to 99, not 100, as the chart notes'. It never says outright that 47 and 45 are group subtotals rather than slices. It also never gives the breakdowns 47 = 27 + 10 + 10 or 45 = 10 + 9 + 7 + 19, and it never states the values for Other crimes against people (10), Person with a weapon (10) or Domestic disturbance (7).)
- holdout/holdout-rose_34852.jpg #1: pass condition: structured says pass, judge says not met (The reading says 'Not supported yet.' but never explains that the chart isn't a donut, that every wedge has the same angle, or that values are shown by how far each wedge reaches from the centre.)
- holdout/holdout-rose_34852.jpg #2: pass condition: structured says pass, judge says not met (The reading says only 'Not supported yet.' and identifies a polar area chart. It doesn't explain that this isn't a donut, that every wedge has the same angle, or that values are shown by how far each wedge reaches from the centre.)
- holdout/holdout-rose_34852.jpg #3: pass condition: structured says pass, judge says not met (The reading says only 'Not supported yet.' and gives the type as 'polar area chart'. It never says the chart isn't a donut, that every wedge has the same angle, or that values are shown by how far each wedge reaches from the centre.)
- holdout/holdout-scatter_0341.jpg #3: contradicts the key: Y-axis bands: 8 to 10 and 6 to 8 are both labelled 'Democracy', 4 to 6 is 'Hybrid', and below 4 is 'Authoritarian'.. The reading's y-axis title names the bands 'Flawed/Full Democracy'. The chart labels both upper bands simply 'Democracy', so the 'Flawed/Full' split is an invented label.
