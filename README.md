# chartreader
Reads charts you didn't make: checks the numbers with you, then explains what the chart shows and what it can't.

## Running it

```bash
npm install
npm run dev
```

The app is at "/" (adi-chartreader.vercel.app): paste, drop or choose a chart, or try one of nine samples; answer any questions it asks; read what the chart shows and what it can't, and download the reading as an image. `CLAUDE.md` lists where the code lives.

Samples always work. A pasted, dropped or chosen chart is read for real (`POST /api/read`) only when the server has:

- `ANTHROPIC_API_KEY`: the live app's Anthropic key, server-side only;
- a store for the limits, Upstash Redis: `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or the `UPSTASH_REDIS_REST_*` pair).

Without them, `GET /api/read` says `{"enabled":false}` and a pasted chart gets "ChartReader can’t read charts right now." The limits are 5 reads per visitor a day and $25 of spend a month (`docs/decisions/reading.md`, "The read is real").

Review pages, noindex and unlinked: `/proto/paste` (Adi's workbench: the same screens with sample sets and a control panel), `/test-screen`, `/test-questions` and `/system` (the design system: tokens, type, spacing and every component in every state).

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

The reading contract is `src/lib/reading/contract.ts`, the read `src/lib/read/`, and the link-1 eval `eval/`, described in `PRODUCT.md` under "Testing link 1".

## The link-1 eval

The read and the eval call Claude with the key in `CHARTREADER_ANTHROPIC_KEY`.

1. Measure the cost of one read and one judge call on a chart drawn for this purpose, outside the test set. A read is two calls: the path, chart and traps first, then the headline, questions, claims and limits, with the system prompt and image cached between them. This writes `eval/cost-baseline.json`.

   ```bash
   npm run eval:baseline
   ```

2. Check the frozen answer key, list the 51 planned runs and project their cost. Only free token counts are made.

   ```bash
   npm run eval -- --dry-run
   ```

3. Run all 13 test charts 3 times (39 runs), plus the 4 not-supported charts 3 times (12 runs, reported separately). Each chart's 3 runs go back to back, so runs 2 and 3 read the cache run 1 wrote; different charts run at the same time. It refuses to start if the projected cost is over $12, and stops if actual spend passes $12. If it hits a billing, rate-limit or spend error mid-run, it stops and marks the report INCOMPLETE rather than scoring those runs as failures.

   ```bash
   npm run eval
   ```

4. After a fix follows a failed run, check the holdout charts too, 3 runs each. It refuses to run until an official link-1 report exists, and has the same budget guards and INCOMPLETE handling. Holdout keys list no traps, so a run passes on the right path, a valid reading and no contradicted traps; a key's must-state note goes to the judge as advisory. Retired holdout charts (`test-set/errata.json`) are skipped and named in the report. A replacement chart's key goes in `test-set/holdout-replacements.json`, frozen with `test-set/holdout-replacements.sha256` before any read sees the chart; the slot is empty for now.

   ```bash
   npm run eval:holdout -- --dry-run
   npm run eval:holdout
   ```

5. Retired holdout charts can still be run as a development check, 3 runs each, with the same budget guard. Only retired charts run, and the report says "Development check, not a holdout result".

   ```bash
   npm run eval:dev
   ```

Reports land in `eval/results/<timestamp>/report.md`, holdout reports in `eval/results/<timestamp>-holdout/report.md`, and development checks in `eval/results/<timestamp>-dev/report.md`. To score a finished run's stored readings again after a scorer change, offline and without API calls:

```bash
npm run eval:rescore -- eval/results/<timestamp>
```

That writes `rescore/report.md` next to the official report, labelled as a re-score, never a new result. Scorer changes made after the official run are listed in `eval/SCORER-CHANGES.md`, and key errata in `test-set/errata.md`. There's no way to run one chart on its own, and the `holdout/` charts are never loaded by `npm run eval`. Scorer and runner tests run offline:

```bash
npm run test:eval
```
