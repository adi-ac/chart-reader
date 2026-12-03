# ChartReader

ChartReader gives a plain-language reading of any chart: what it shows and what it can't, with every claim pinned to the chart and a Walkthrough to step through it. When something on the chart is unclear, it asks before it explains. It runs at "/" (`src/app/page.tsx`, deployed at adi-chartreader.vercel.app).

## Code

- `src/app/page.tsx` is the app: the paste screen with the Recreated samples, the questions page, the reading. `src/app/api/read/route.ts` is the real read.
- `src/components/app/` holds the app's screens (`PasteFlow`, `Questions`, `ReadingView`, `ReadProgress`, `DownloadReading`, the illustration and source logos). `src/components/ui/` is the design system they're built from.
- `src/lib/paste/` is what the paste screen takes and says (intake, HEIC, failure paths, the real read's client side and messages); `src/lib/read/` the read and its server side; `src/lib/reading/` the contract and the screen mapping, with `image/` for Download reading as image.
- `src/samples/` is the app's nine samples (Recreated charts, their readings and `draw.py`).
- `/proto/paste` is Adi's workbench: the same `PasteFlow` with its sample sets, picker and panel. `/test-screen`, `/test-questions` and `/system` (the design system) are review pages. All four are noindex and unlinked; the app never imports from `src/app/proto`, `src/app/system` or the test pages.

## Product

- Read `PRODUCT.md` before any product, scope or design decision. It defines who ChartReader is for (a hypothesis, unvalidated), the core job, what v1 reads, what's out of scope, and how link 1 is tested.
- Out of scope: dashboards, multi-chart reports, chat. Don't build toward them.

## Skills

- The design-engineering skills (from Emil Kowalski's course) are licensed course material, so they aren't in this repo. Use them from Adi's Claude account, or from a local `.claude/skills/`, which git ignores. Invoke them by name, for example `/emil-typography`.
- Use one or two skills per run, not more. Pick the ones that fit the task.

## Design

- Read `DESIGN.md` before building any UI. It has the principles, every token and component with when to use each, and the open decisions. The reasons behind every rule are in `docs/decisions/`.
- Build from the components in `src/components/ui`. `/system` shows each one in every variant and state, with every token. If what you need isn't there, ask. Don't build a one-off.
- Use only the tokens in `src/app/globals.css`. Never write a raw color, font, size, line height, tracking, spacing, radius, shadow or width, and never an arbitrary `[…]` value. `npm run lint` fails on them.
- Colors are generated from `src/lib/color/palette.ts`. Change the palette, run `npm run color:tokens`, then `npm run test:color`. Never edit the generated block by hand.
- No containers: space separates sections. Nothing is elevated: floating pills have a 1px edge and no shadow. The status hues are reserved for statuses. Errors have their own red, `error`, never a status hue.
- When a design decision changes, update its record in `docs/decisions/` and `DESIGN.md` in the same commit.

## Git

- Commit as Adi so commits count on his GitHub profile. Before the first commit in a session, run `git config user.name "Adi Chakravarty"` and `git config user.email "36022551+adi-ac@users.noreply.github.com"`.
- Keep the `Co-Authored-By: Claude …` trailer on every commit, so Claude's part is credited.
