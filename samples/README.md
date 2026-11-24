# Samples

Charts for the paste screen's "or try a sample" grid (`/proto/paste`, the Samples direction). They are **not part of the test set**: link 1 never reads or scores them, and nothing in `test-set/` changes because of them.

## Where they came from

Unmodified Statista charts from Adi's folder, added on 2026-11-24. Statista charts are CC BY-ND (statista.com): shown unmodified, with credit, as `test-set/README.md` sets out for the test set's Statista charts. The grid's "Charts by Statista" credit and each tile's accessible name cover them.

- `heat-records_0323.jpg`: "Earth Experiences Steady Stream of Heat Records", a two-line chart (source: NOAA's National Centers for Environmental Information).
- `food-recalls_0322.jpg`: "320 Food Recalls Issued in the U.S. in 2025", a donut (source: U.S. Public Interest Research Group).

## Their readings

Each was read once with `npm run read`, approved by Adi (two paid reads, no reruns), and stored beside its image as `*.reading.json`: the read's outcome as printed (`ok`, `reading`, `meta`). The grid reads each tile from that file, as it reads the test-set tiles from their eval runs.

- `food-recalls_0322.reading.json`: as it came back. Checked against the chart: every share, sum and note figure is right.
- `heat-records_0323.reading.json`: **edited by hand**, Adi's call, in one sentence. Claim c6's first sentence, marked "clear, read off chart", was wrong. The read said:

  > The heat record share was above the cold record share in every month shown.

  Around late 2020 the cold-record line (about 1.4%) rises above the heat-record line (about 0.8%). The sentence now reads:

  > The heat record share was above the cold record share in almost every month shown; in late 2020 the cold record share briefly topped it, about 1.4% against 0.8%.

  Nothing else changed, including c6's second sentence. The file's `edits` field records the same. The misread itself is logged in `docs/design/gaps.md` (item 32): a wrong claim on a chart with no trap, which link 1 doesn't count.
