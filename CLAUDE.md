# ChartReader

ChartReader is a web app that reads charts you didn't make. It checks the numbers with you, then explains what the chart shows and what it can't. The app is not scaffolded yet.

## Product

- Read `PRODUCT.md` before any product, scope or design decision. It defines who ChartReader is for (a hypothesis, unvalidated), the core job, what v1 reads, what's out of scope, and how link 1 is tested.
- Out of scope: dashboards, multi-chart reports, chat. Don't build toward them.

## Skills

- Project skills live in `.claude/skills/`. Invoke them by name, for example `/emil-typography`.
- Use one or two skills per run, not more. Pick the ones that fit the task.

## Design

- Read `DESIGN.md` before building any UI. It has the principles, every token and component with when to use each, and the open decisions. The reasons behind every rule are in `docs/decisions/`.
- Build from the components in `src/components/ui`. `/components` shows each one in every variant and state. If what you need isn't there, ask. Don't build a one-off.
- Use only the tokens in `src/app/globals.css`. Never write a raw color, font, size, line height, tracking, spacing, radius, shadow or width, and never an arbitrary `[…]` value. `npm run lint` fails on them.
- Colors are generated from `src/lib/color/palette.ts`. Change the palette, run `npm run color:tokens`, then `npm run test:color`. Never edit the generated block by hand.
- No containers: space separates sections. Nothing is elevated: floating pills have a 1px edge and no shadow. The status hues are reserved for statuses. Errors have their own red, `error`, never a status hue.
- When a design decision changes, update its record in `docs/decisions/` and `DESIGN.md` in the same commit.

## Git

- Commit as Adi so commits count on his GitHub profile. Before the first commit in a session, run `git config user.name "Adi Chakravarty"` and `git config user.email "36022551+adi-ac@users.noreply.github.com"`.
- Keep the `Co-Authored-By: Claude …` trailer on every commit, so Claude's part is credited.
