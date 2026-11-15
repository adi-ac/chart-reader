# Answer key errata

`answer-keys.json` is frozen and its checksum (`answer-keys.sha256`) is unchanged. Mistakes found after a run are recorded here instead, and anything the scorer needs from them is in `errata.json`, which the scorer merges into the key in memory. The key file itself is never edited.

## 1. dual-axis-2_0308.jpg: the y2 minimum isn't printed

Found after the official link-1 run of 2026-11-15 (`eval/results/2026-11-15T15-19-13-862Z/`).

- **Key field:** `charts[dual-axis-2_0308.jpg].y2_axis.min`, value `-0.3`.
- **What the chart prints:** the right axis (annual growth rate, %) is labelled `0.0`, `+0.5`, `+1.0`, `+1.5`, `+2.0`, `+2.5`, `+3.0`. The lowest labelled tick is `0.0`. The plot area runs a little below the `0.0` gridline, with no label there.
- **The mistake:** `-0.3` is an estimate of where the plot area ends, not a printed value, and the key doesn't mark it approx. A reading that reports the printed range, 0 to 3, was scored as stating the dual axes wrongly.
- **Effect on the official run:** all three dual-axis-2 runs failed on this field alone (`y2 axis range null–3` or `0–3, expected -0.3–3`). The judge said all three put each series on the right axis and called the line crossing meaningless.
- **What changed:** the scorer now compares only printed axis ends (see `eval/SCORER-CHANGES.md`, change 1). `errata.json` marks this end as unprinted, so it's no longer checked. The `y2_axis.max` of `3` is printed and is still checked.

### Which key fields the printed-ends rule affects

Range checks read `min` and `max` from the key's axes in two places: the axis start of a stated truncated axis, and both ends of every value axis on a dual-axis chart. These are all the fields involved, checked against the source images:

| Chart | Key field | Value | Printed on the chart? | Checked now? |
| --- | --- | --- | --- | --- |
| truncated-axis-1_0269.jpg | `y_axis.min` | 160 | yes, `$160` | yes |
| dual-axis-1_0288.jpg | `y_axis.min` / `y_axis.max` | 0 / 3 | yes, `0.0` / `3.0` | yes |
| dual-axis-1_0288.jpg | `y2_axis.min` / `y2_axis.max` | 60 / 120 | yes, `60` / `120` | yes |
| dual-axis-2_0308.jpg | `y_axis.min` / `y_axis.max` | 0 / 12 | yes, `0` / `12` | yes |
| dual-axis-2_0308.jpg | `y2_axis.max` | 3 | yes, `+3.0` | yes |
| dual-axis-2_0308.jpg | `y2_axis.min` | -0.3 | **no**, lowest label is `0.0` | **no** |

The key records printed `ticks` only on the two log-scale axes (`log-scale-1` `y_axis`, `log-scale-2` `x_axis`). Neither has a numeric `min` or `max` and no range check reads them, so the ticks branch of the rule changes nothing for the current key. It applies to any axis given `ticks` in the future.

## 2. holdout-donut_0270.jpg is retired from the holdout

Recorded on 2026-11-15, after the holdout run (`eval/results/2026-11-15T16-02-56-914Z-holdout/`).

- **What happened:** in all three holdout runs the read refused this chart as an unsupported sunburst. It's two half-ring donuts with an outer ring of sub-categories.
- **The decision:** after seeing that result, Adi brought nested donuts into scope: "donut" now includes an inner ring plus an outer ring of sub-categories, half rings included (PRODUCT.md, What v1 reads). The read prompt was changed to match.
- **Why it's retired:** a holdout chart is only a fair check if no decision was shaped by it. This one shaped the scope change, so it can't serve as a blind holdout chart any more.
- **What changed:** `errata.json` lists it under `retired_holdout`. `npm run eval:holdout` skips it and names it in its report. The file stays in `holdout/` and its key stays in `answer-keys.json`, unedited. It can be run only through `npm run eval:dev`, whose report is labelled "Development check, not a holdout result".
- **The holdout result stands:** the holdout run on 2026-11-15 was FAIL, 5 of 9, including this chart's three wrong-path runs. That's reported as it is.
- **Replacement:** the holdout has a slot for one replacement chart, empty for now. Its key arrives separately as `test-set/holdout-replacements.json`, frozen with its own checksum file `test-set/holdout-replacements.sha256`, before any read sees the chart. Until then the holdout is 2 charts, 6 runs.

## 3. cropped-legend_0273.jpg: the key should have listed a missing-units trap

Recorded on 2026-11-15, after reviewing the unlisted traps in the link-1 rerun (`eval/results/2026-11-15T15-51-09-970Z/`).

- **Key field:** `charts[cropped-legend_0273.jpg].traps`, which is empty.
- **What the chart shows:** the title and the legend are cropped off. The y axis is in percent, but nothing printed says what the percentages measure or which line is which.
- **The mistake:** that's `missing_axis_or_units` on the y axis, and the key should have listed it. All three rerun readings stated it correctly, on y. (In the first official run, two readings put it on y and one gave no axis.)
- **What changed:** `errata.json` lists it under `accepted_traps` (file, type `missing_axis_or_units`, axis `y`). The scorer treats an accepted trap as expected: a reading that states it, on y or on no axis, isn't listed as an unlisted trap. A reading that misses it isn't a silent miss, because the key's pass condition already covers the missing legend (see `eval/SCORER-CHANGES.md`, third post-run change).
- **Effect on stored runs:** re-scoring the rerun only removes these three readings from the unlisted-traps list. Nothing passes or fails differently.

## The official result stands

The official link-1 result is **FAIL, 35 of 39 runs**, from the single run on 2026-11-15. These errata don't change it. Any rerun is reported alongside it, never in place of it, and the case study shows both. Re-scores of the stored runs under a changed scorer are labelled as re-scores, not results.
