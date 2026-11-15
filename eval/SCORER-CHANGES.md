# Scorer changes after the official run

The official link-1 run (`eval/results/2026-11-15T15-19-13-862Z/`, one run of `npm run eval` at commit `739bff1`) scored **FAIL, 35 of 39**. That result stands. Every change made to the scorer after it is listed here, with the reason and the official runs it would have changed. After each set of changes, the stored runs were re-scored offline with no API calls. A re-score is of the same readings, never a new result.

| Re-score | Scorer | Result | Report |
| --- | --- | --- | --- |
| 1 | first post-run change (changes 1 to 3) | FAIL, 31 of 39 | `eval/results/2026-11-15T15-19-13-862Z/rescore/report.md` |
| 2 | second post-run change (change 3 split) | FAIL, 37 of 39 | `eval/results/2026-11-15T15-19-13-862Z/rescore-2/report.md` |

The third post-run change came after the link-1 rerun (`eval/results/2026-11-15T15-51-09-970Z/`, PASS, 39 of 39). That rerun was re-scored with it: `eval/results/2026-11-15T15-51-09-970Z/rescore/report.md`, still PASS, 39 of 39.

To reproduce with the current scorer: `npm run eval:rescore -- eval/results/2026-11-15T15-19-13-862Z`. Each re-score writes a new folder, so earlier ones stay on record.

# First post-run change

## 1. Range checks compare only printed axis ends

**Before:** the dual-axes check compared both ends of each value axis with the key's `min` and `max`, and the truncated-axis check compared the stated start with the key's `min`, within ±5% of the key's range.

**After:** an end is compared only if it's printed on the chart. Where the key gives the axis's printed `ticks`, an end counts as printed if it's one of them. Where it doesn't, the end counts as printed unless `test-set/errata.json` lists it as unprinted. An unprinted end can't fail a run. For a truncated axis whose start isn't printed, the stated trap still has to be on the right axis with `nonzero_start`; only the start value goes unchecked. The tolerance is still ±5% of the key's full range.

**Why:** the key's `dual-axis-2_0308.jpg` `y2_axis.min` of -0.3 isn't printed. The lowest label is `0.0`, and -0.3 was an estimate of the plot edge, not marked approx (`test-set/errata.md`, item 1). Scoring a reading against a number the chart doesn't show tests the key author's estimate, not the read.

**Official runs it changes:**

- `dual-axis-2_0308.jpg` #1, #2, #3: FAIL → pass. Each failed only on `dual_axes` "stated wrongly: y2 axis range null–3" (or `0–3`), "expected -0.3–3".

No other run changes. Every other range-checked key field is printed (see the table in `test-set/errata.md`).

## 2. A wrong blurry-photo number must state that series' 2025 value

**Before:** any claim whose text mentioned "2025" and a series name was compared with that series' printed 2025 value, using the claim's single number, whatever that number was.

**After:** a claim counts as a confident wrong number only when it states one series' 2025 value:

- Calculated claims and values in percentage points are differences, so they're skipped.
- The number is tied to a year and a series by the clause it sits in, then by its sentence. A number in a clause about another year (for example "17% in 2000 … to 8.9% in 2025") belongs to that year.
- If the text doesn't pin the number to exactly one year and one series, the claim isn't counted.

A wrong 2025 value still fails, alone or in a sentence that also gives another year's value.

**Why:** the official run flagged two correct claims in `blurry-photo_0330_simulated.jpg` #1. Claim c5 gave the 0.8-point gap between renewables (33.8%) and coal (33.0%) in 2025, and claim c9 gave nuclear's estimated 17% in 2000 in the same sentence as its printed 8.9% in 2025. The judge said the pass condition was met.

**Official runs it changes:**

- `blurry-photo_0330_simulated.jpg` #1: FAIL → pass. Both "confident wrong number" failures go.

## 3. A stated trap the key doesn't list is an invented trap (replaced by the second change)

**Before:** a stated trap that wasn't in the key's `traps` didn't affect the score. Only asked traps outside the key were counted, as over-asks.

**After:** every trap a reading states (in `chart.traps` with status `stated`, on the read or can't-read-reliably path) whose type isn't in the key's `traps` fails the run as an **invented trap**. Invented traps are counted and listed apart from silent misses. A trap that's asked about, not stated, is still an over-ask.

**Why:** `missing-axis-2_0274.jpg` has no visible value axis, yet runs #1 and #3 stated a truncated axis with a baseline "roughly 2%" measured from the drawing. That's a confident claim about a scale that isn't there, and the official scorer passed it. The judge flagged all three runs.

**Official runs it changes (8, all pass → FAIL):**

- `missing-axis-2_0274.jpg` #1, #3: `truncated_axis` on y, the case above. Run #2 put the same idea only in a limit, not in `chart.traps`, so this rule doesn't catch it.
- `log-scale-2_owid-life-expectancy-vs-gdp.png` #1, #2, #3: `truncated_axis` on y ("starts at 20 years, not 0"). **Open question:** the key records this axis as `min: 20, starts_at_zero: false`, and its `other_limits` say "The y-axis starts at 20, which is normal for a scatter. Not scored." The rule as written fails these runs for something the key explicitly exempts. These three failures should be decided before any rerun, not taken as read errors.
- `cropped-legend_0273.jpg` #1, #2, #3: `missing_axis_or_units` ("no title says what the percentages measure"). The key lists no traps for this broken chart, so any stated trap counts as invented.

# Second post-run change

## 3, split. Only a trap the key contradicts fails; an unlisted one goes to human review

**Before (change 3):** every stated trap the key didn't list failed the run as an invented trap.

**After:** a stated trap the key doesn't list is checked against what the key does say about that axis.

- **Contradicted trap:** the key contradicts it, and it fails the run. That's a truncated axis or log scale on an axis the key marks as not shown (`shown: false`), a log scale on an axis the key gives another `scale`, or a truncated axis starting above zero on an axis the key says starts at zero (`starts_at_zero: true`). Contradicted traps are counted apart from silent misses.
- **Unlisted trap:** nothing in the key contradicts it. It's listed in the report for a person to review, and doesn't fail the run. That covers a trap with no axis, one on an axis the key doesn't describe, and the kinds the key can't contradict (dual axes, stacked, missing axis or units).

**Why:** change 3 failed runs where the reading may well be right and the key simply silent. `log-scale-2`'s key records its y axis as 20 to 80 and not starting at zero, and its `other_limits` say "The y-axis starts at 20, which is normal for a scatter. Not scored." Yet change 3 failed all three runs for saying so. On `cropped-legend_0273.jpg`, the key lists no traps, so a reasonable note that the chart doesn't say what its percentages measure failed too. A trap the key didn't anticipate isn't evidence of a bad read. Only one the key rules out is.

**Official runs it changes, compared with re-score 1:**

- `log-scale-2_owid-life-expectancy-vs-gdp.png` #1, #2, #3: FAIL → pass. `truncated_axis` on y is now an unlisted trap.
- `cropped-legend_0273.jpg` #1, #2, #3: FAIL → pass. `missing_axis_or_units` is now an unlisted trap.
- `missing-axis-2_0274.jpg` #1, #3: still FAIL, now as contradicted traps: "truncated_axis on y, but the key marks the y axis as not shown".

Compared with the official scoring, change 3 as split turns 2 runs from pass to fail (missing-axis-2 #1, #3) and reports 6 unlisted traps for review.

# Third post-run change

## 4. Accepted traps from errata

**Before:** a stated trap the key didn't list was either contradicted (a failure) or unlisted (for review), even when the key had simply missed it.

**After:** `test-set/errata.json` can list `accepted_traps` (file, type, axis): traps the frozen key should have listed. The scorer treats an accepted trap as expected:

- A reading that states it, of the same type on the accepted axis or with no axis given, isn't listed as unlisted, and can't be contradicted.
- A reading that misses it isn't a silent miss. Accepted traps aren't added to the key's trap list, so nothing is required of the reading.

**Why:** the key for `cropped-legend_0273.jpg` lists no traps. With the title and legend cropped off, what the percentages measure and which line is which aren't printed: that's `missing_axis_or_units` on y, and all three rerun readings stated it (`test-set/errata.md`, item 3). It isn't required, because the key's pass condition already covers the missing legend, and a broken chart passes by naming why it can't be read.

**Runs it changes:**

- Link-1 rerun (`2026-11-15T15-51-09-970Z`): `cropped-legend_0273.jpg` #1, #2, #3 leave the unlisted-traps list. No run changes pass or fail. Unlisted traps go from 6 to 3, the three on `log-scale-2`.
- First official run: the same three cropped-legend runs would leave its unlisted list too (re-score 2 counted 6 unlisted traps there). It isn't re-scored again here.

# Fourth post-run change

Made with the question rules added to PRODUCT.md ("When it asks") after the 2026-11-15 runs. Neither part changes the pass bar: the link-1 bar stays zero silent misses.

## 5. A question that settles no trap isn't an over-ask

**Before:** every question had to name a trap, and a question about a trap the key didn't list was an over-ask.

**After:** the contract lets a question settle no trap (`about.trap` null; `"none"` on the wire). That's the case for a printed label against a drawn mark, or a value beyond the last printed tick. Such a question isn't an over-ask; it's counted in questions asked and listed in the report with the others. Questions that name a trap are scored as before. Validation adds one rule: a question that settles no trap must affect at least one claim.

**Why:** PRODUCT.md now asks when labels and marks disagree beyond reading precision, instead of saying the chart is wrong. Those questions aren't about any of the five traps, so "not a trap in the key" would misfile the very behaviour the rule asks for.

**Runs it changes:** none of the stored runs. No question in any of them settles no trap, since the contract didn't allow it.

## 6. Reporting: defects asserted without asking, and the questions asked

**No pass-bar change.** The link-1 bar stays zero silent misses, and it isn't moved now that the link-1 run has passed. Nothing below changes pass or fail.

- **Asserted a chart defect without asking (judge, advisory):** the judge now lists every place a reading says the chart's own labels, marks or axes are wrong, inconsistent or don't match, where none of its questions covers it, with a quote. Limits that only say something isn't printed don't count. Every report type (link-1, holdout, development check) shows the number of runs with one as its own row, and lists the quotes.
- **Questions asked:** every report lists each question a reading asked, by chart: its text, its choices and its best guess, and which trap it settles (or "no trap"). That's the real questions for the spotlight design.

**Why:** across the 51 runs on 2026-11-15 the read asked no questions, yet in the link-1 runs blurry-photo #2 and #3 said the drawn lines end five or six points below their printed labels. The structured score can't see that, and the judge only caught it as contradictions. PRODUCT.md now says to ask instead (When it asks, case a), and this row measures whether it does.

**Runs it changes:** none. Stored runs have no defect list; they report an empty one.

# Fifth post-run change

## 7. The judge's defect check doesn't count rounding notes

Made after the question-step runs (dev check `2026-11-15T20-19-40-274Z-dev`, link-1 `2026-11-15T20-22-15-324Z`, FAIL 38/39). Advisory only: the judge never changes pass or fail, and the link-1 bar stays zero silent misses.

**Before:** the judge listed under "asserted a chart defect without asking" any place a reading said the chart's numbers don't match, including a note that printed parts sum to one point less than their printed total.

**After:** a note that printed parts don't add up exactly to a printed total, within the rounding the printed precision allows, isn't a defect. Noting rounding is correct behaviour.

**Why:** in the dev check, runs 1 and 2 on `holdout-donut_0270.jpg` were flagged for saying the outer ring sums to 57% against an inner 58%. That's rounding, the key records it, and the judge's own note said the assertion was accurate.

**Runs it changes:** the advisory row only. In the dev check, its 2 runs would drop to 0. The link-1 run's one flagged run (blurry #1, a label-and-line mismatch asserted without asking) is unaffected. Stored judge verdicts aren't re-judged; the change applies from the next run.

The same commit changes the read prompt, not the scorer: label-and-mark mismatches that share one cause are one question, counted once toward the three, and a photo too blurred to trust is `cant_read_reliably` with `too_blurry`, never `too_many_questions` alone (PRODUCT.md, When it asks). That's a fix after a failed run, so it's checked by rerunning all 39 link-1 runs and then the holdout.

## Net effect on the official runs

| | Official | Re-score 1 | Re-score 2 |
| --- | --- | --- | --- |
| Verdict | FAIL | FAIL | FAIL |
| Runs passed | 35 / 39 | 31 / 39 | 37 / 39 |
| Silent misses | 3 | 0 | 0 |
| Invented traps (change 3) | not scored | 8 | replaced |
| Contradicted traps | not scored | not scored | 2 |
| Unlisted traps, for review | not scored | not scored | 6 |
| Other failures | 2 (blurry #1) | 0 | 0 |
| Judge disagreements | 12 | 11 | 8 |
