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

## The official result stands

The official link-1 result is **FAIL, 35 of 39 runs**, from the single run on 2026-11-15. These errata don't change it. Any rerun is reported alongside it, never in place of it, and the case study shows both. Re-scores of the stored runs under a changed scorer are labelled as re-scores, not results.
