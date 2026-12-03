# Failures

One chart for each failure path, for `/proto/paste`'s fourth picker entry, **Failures** (key 4).
Each reads through the same loader as a sample, then comes back to the paste screen with the drop
box's rejection: the path's fixed message (`../failure.ts`), in red under Choose file, and no image
(Adi, 2026-11-27, `docs/decisions/reading.md`). Delete this folder with `src/app/proto`.

| Tile | Path | Reading | Image |
| --- | --- | --- | --- |
| Legend missing | can't read reliably | Stored run, `eval/results/2026-11-15T20-22-15-324Z/runs/cropped-legend_0273.jpg__1.json`, text unchanged, regions measured on the stand-in | `legend-missing.svg`, a stand-in drawn by `draw.py` |
| Blurry photo | can't read reliably | Stored run, `eval/results/2026-11-15T20-22-15-324Z/runs/blurry-photo_0330_simulated.jpg__1.json`, text unchanged, regions measured on the stand-in | `blurry-photo.jpg`, a stand-in drawn and blurred by `draw.py` |
| Can't read at all | can't read reliably, no chart | **Hand-written** (no stored run reads a chart as unreadable throughout) | `unreadable-photo.jpg`, the blurry stand-in made far blurrier |
| Four charts | crop to a single chart | Stored run, `eval/results/2026-11-15T20-22-15-324Z/runs/multi-chart_0283.jpg__1.json`, unchanged | `test-set/multi-chart_0283.jpg` (Statista, CC BY-ND), unmodified |
| Polar area | not supported | Stored run, `eval/results/2026-11-15T17-09-29-608Z-holdout/runs/holdout__holdout-rose_34852.jpg__1.json`, unchanged | `test-set/holdout/holdout-rose_34852.jpg` (Statista 34852, YouGov; CC BY-ND), unmodified |
| Not a chart | not supported, not a chart | **Hand-written** (2026-12-02): the answer Adi got for a picture that isn't a chart, `detectedType` "abstract illustration" | `not-a-chart.png`, an illustration of our own drawn by `draw.py` |
| Daily limit | the live read refused: 5 reads used | None: the tile is marked `refusal: "daily_limit"` (`page.tsx`), so after the loader it comes back with the live read's daily-limit message (`liveMessage`, `src/lib/paste/live.ts`), its reset time four hours on (2026-12-03) | `samples/bls-productivity.png` (BLS), the Recreated sample's |

## Why stand-ins

The two stored "can't read reliably" runs were read from edited test charts that are for private
testing only and may not be published (`test-set/README.md`), and `/proto/paste` deploys publicly.
So each has a stand-in of our own (Adi's call, 2026-11-27): a chart that shows what the stored
reading describes, drawn from the values the reading names, with the reading's text kept exactly
and only its regions measured again on the stand-in. In the legend chart, the lines the reading
doesn't name have made-up values. The two Statista charts are CC BY-ND, so they're shown as they
are, with credit.

```
python3 src/app/proto/paste/failures/draw.py
```

It needs Pillow and numpy, and renders the photo stand-in with Chromium (`render.js`).
`readings.test.ts` checks each reading against the contract, the stand-ins' text against their
stored runs, and the crop and not-supported readings against theirs, unchanged.
