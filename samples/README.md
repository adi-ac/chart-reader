# Samples

Charts for the paste screen's "Try a sample" grid (`/proto/paste`, the Samples direction). They are **not part of the test set**: link 1 never reads or scores them, and nothing in `test-set/` changes because of them.

## Where they came from

Adi's picks, added on 2026-11-25. The table follows the grid's order; the ninth, Our World in Data's tobacco use, is hidden under 1024px. Each is the source's own chart, unmodified apart from resizing to 2000 × 1430 PNG. Seven were 2000 × 1429 and were stretched 1px vertically: the three Our World in Data charts, the three BLS charts and the EIA chart. Both Pew charts were already 2000 × 1430.

| File | Chart | Source | Licence |
|---|---|---|---|
| `bls-productivity.png` | Percent change in productivity measures from same quarter in previous year, nonfarm business sector | U.S. Bureau of Labor Statistics | Public domain |
| `bls-earnings-cpi.png` | 1-month percent change in average and real average hourly earnings of all private sector employees, and the Consumer Price Index | U.S. Bureau of Labor Statistics | Public domain |
| `bls-cpi-categories.png` | 5-year percentage change in the Consumer Price Index for selected categories, October 2026, not seasonally adjusted | U.S. Bureau of Labor Statistics | Public domain |
| `eia-electricity-losses.png` | Annual electricity sales to end users and electrical system energy losses (1950–2025) | U.S. Energy Information Administration | Public domain |
| `pew-tax-frustrations.png` | Americans' frustrations with the federal tax system | Pew Research Center | Pew's terms of use |
| `pew-news-watchdog.png` | 80% of Americans say criticism from news organizations keeps political leaders from doing things they shouldn't | Pew Research Center | Pew's terms of use |
| `owid-china-income.png` | China only just missed the income cutoff to become a high-income country | Our World in Data | CC BY |
| `owid-poverty-lines.png` | No matter what poverty line you choose, the share below it has declined globally | Our World in Data | CC BY |
| `owid-tobacco-use.png` | Men are more likely to use tobacco than women in almost every country | Our World in Data | CC BY |

Each tile's accessible name carries its source (and licence where it has an open one). The row above the grid shows the four sources' logos (below).

The Statista samples used until 2026-11-25 (heat records and food recalls here, and seven test-set charts with the multi-chart image) were replaced. `heat-records_0323.*` and `food-recalls_0322.*` are deleted; git history keeps them, including heat records' hand-corrected reading.

## Their readings

Each was read once with `npm run read`, nine approved paid reads on 2026-11-25, no reruns, and stored beside its image as `*.reading.json`: the read's outcome as printed (`ok`, `reading`, `meta`). The grid reads each tile from that file. All nine came back as path "read", and each was checked against its chart. Three were **edited by hand**, Adi's call; each file's `edits` field records the same, quoting the original. Nothing else in any reading changed.

- **`pew-news-watchdog.reading.json`**: four edits.
  - The headline and c2 put the first point, 67%, in 1986. It sits half a year before the '86 tick, in mid-1985, and the note names a 1985 survey. The original c2:

    > The share among all U.S. adults rose from 67% in 1986 to 80% in 2026, a 13-point increase.

    Now "in 1985". The headline's "That is up from 67% in 1986." is now "in 1985". The chart's `timeRange` was "1986–2026"; later the same day it was corrected to "1985–2026" to match (a fourth edit).
  - c8 said the partisan gap "tends to flip with the party in the White House" and left out Biden's term. The original:

    > The partisan gap tends to flip with the party in the White House. Republicans were lower than Democrats during the W. Bush years and far lower during Trump's first term. They were similar to or above Democrats in the 1990s and during Obama's term. This is a pattern in the lines, not a proven cause.

    Now:

    > The partisan gap flipped with the party in the White House under Clinton, W. Bush and Trump: Republicans were above Democrats in the 1990s, below them in the W. Bush years and far below them in Trump's first term. It didn't flip under Biden, when Democrats stayed well above Republicans. This is a pattern in the lines, not a proven cause.
- **`bls-productivity.reading.json`**: two edits. The headline and c1 said labor productivity grew roughly 2–3.5% "from 2023"; the bars measure +0.2% in Q1 2023 and +1.7% in Q2 2023, and the range holds from Q3 2023 (2.1–3.4%). The original c1:

  > From 2023 through Q3 2026, labor productivity grew roughly 2% to 3.5% over the same quarter a year earlier, estimated from the bars. There are no printed values.

  Now:

  > From Q3 2023 through Q3 2026, labor productivity grew roughly 2% to 3.5% over the same quarter a year earlier, estimated from the bars. Early 2023 was lower: about +0.2% in Q1 and +1.7% in Q2. There are no printed values.

  The headline's "from 2023 to 2026" is now "from Q3 2023 to Q3 2026".
- **`owid-tobacco-use.reading.json`**: one edit, not a claim. The y-axis ("Share of men") was recorded as starting at 10%; the plot runs to 0%, where the equal-share diagonal starts, and 10% is only the lowest label. `min` is now 0; its ticks (10% to 70%) are unchanged.

The other six are as they came back. The two misreads are in `docs/design/gaps.md` (items 33 and 34, beside item 32): wrong claims on charts with no trap, which link 1 doesn't count.

## The source logos

`src/app/proto/paste/art/`: `owid-logo.svg`, `pew-logo.svg`, `eia-logo.svg` and `bls-logo.svg`, the sources' own SVGs, added with the charts. The credit row draws them from `SourceLogos.tsx`, generated from these files, **recolored to one gray, Adi's call**: every fill attribute and inline style is stripped and each draws in `ink-muted`, except Our World in Data's lettering, knocked out to the page color, and its bar, a step darker in `logo-shade` so it doesn't vanish into the box. EIA's logo is a little softer, in `logo-soft`: its solid strokes looked darker than Our World in Data's box. The row is 24px tall. All four are trademarks, and brand rules usually allow a logo only in its own colors or in a single neutral; **check each brand's guidelines before this ships** (Our World in Data's knocked-out box in particular).
