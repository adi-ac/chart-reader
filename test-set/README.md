# Test set

Real charts for testing link 1 in PRODUCT.md: does the read catch the traps?

- `*.jpg`, `*.png`: 13 test charts, named by the trap or failure they test.
- `holdout/`: charts kept back. Run them only after a fix follows a failed run. `holdout-donut_0270.jpg` is retired from the holdout (`errata.md`, section 2) and runs only as a development check. Its replacement, `holdout-donut_35973.jpg` (Statista 35973, Mapping Police Violence), is keyed in `holdout-replacements.json`, frozen with `holdout-replacements.sha256` on 2026-11-15 before any read saw it. The same file adds a guard chart, `holdout-rose_34852.jpg` (Statista 34852, YouGov), a polar-area chart whose expected path is not supported.
- `not-supported/`: 4 charts that should get "Not supported yet".
- `answer-keys.json`: the expected reading for every chart. It's frozen, so don't edit it after a run. Record mistakes in a separate errata note instead. `answer-keys.sha256` detects edits (`shasum -a 256 -c answer-keys.sha256`).
- `errata.md`: mistakes in the frozen key found after a run, and what the scorer does about them. `errata.json` holds the machine-readable part, which the scorer merges into the key in memory.

## Sources and licences

- Statista charts are CC BY-ND (statista.com). They can be shown unmodified with credit.
- `cropped-legend_0273.jpg` and `blurry-photo_0330_simulated.jpg` are edited copies, for private testing only, so they aren't in this public repo. Statista's licence doesn't allow sharing edited versions. Their originals are the `*-source_*` files, and the edits are described in `answer-keys.json`. A full eval run needs the two files back in this folder; the stored runs in `eval/results/` include them.
- `log-scale-*` charts are from Our World in Data, CC BY.
