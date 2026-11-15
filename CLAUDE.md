# ChartReader

ChartReader is a web app that reads charts you didn't make. It checks the numbers with you, then explains what the chart shows and what it can't. The app is not scaffolded yet.

## Product

- Read `PRODUCT.md` before any product, scope or design decision. It defines who ChartReader is for (a hypothesis, unvalidated), the core job, what v1 reads, what's out of scope, and how link 1 is tested.
- Out of scope: dashboards, multi-chart reports, chat. Don't build toward them.

## Skills

- Project skills live in `.claude/skills/`. Invoke them by name, for example `/emil-typography`.
- Use one or two skills per run, not more. Pick the ones that fit the task.

## Typography

- No serif fonts, anywhere.
- Headings: a grotesk or display face.
- Body text: sans.
- Overlines and numbers: mono.

## Design system

- Use only design-system tokens and components.
- Don't hard-code colors, spacing, radii, shadows, font families or font sizes.
- Don't build one-off components when the design system already has one.

## Git

- Commit as Adi so commits count on his GitHub profile. Before the first commit in a session, run `git config user.name "Adi Chakravarty"` and `git config user.email "36022551+adi-ac@users.noreply.github.com"`.
- Keep the `Co-Authored-By: Claude …` trailer on every commit, so Claude's part is credited.
