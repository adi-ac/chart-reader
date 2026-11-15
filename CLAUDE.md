# ChartReader

ChartReader is a web app that reads charts you didn't make. It checks the numbers with you, then explains what the chart shows and what it can't. The app is not scaffolded yet.

## Product

- Read `PRODUCT.md` before any product, scope or design decision. It defines who ChartReader is for (a hypothesis, unvalidated), the core job, what v1 reads, what's out of scope, and how link 1 is tested.
- Out of scope: dashboards, multi-chart reports, chat. Don't build toward them.

## Skills

- Project skills live in `.claude/skills/`. Invoke them by name, for example `/emil-typography`.
- Use one or two skills per run, not more. Pick the ones that fit the task.

## Typography

- Headings: Special Gothic (variable) at weight 475. Use `font-heading` with the `text-display`, `text-title` or `text-heading` role; `h1`–`h3` get it by default.
- Everything else, including body, labels, overlines and numbers: Schibsted Grotesk (variable), the default `font-body`.
- No mono fonts and no serif fonts, anywhere. Numbers don't use mono.
- Sizes come only from the role scale in `src/app/globals.css`: `display`, `title`, `heading`, `body-lg`, `body`, `ui`, `caption`, `overline`.
- Numbers go through `<Num>` (`src/components/ui/Num.tsx`): `align="prose"` inside sentences, `align="column"` wherever numbers line up. Never put `tabular-nums` on a whole number string: Schibsted's tabular figures widen "." and "," to a full digit.
- `/type` is the live type specimen.

## Design system

- Look and feel: after Aboard. Near-white page (`bg-bg`), white cards (`bg-surface`), untinted grays, a 1px hairline (`border-border`) and the short crisp `shadow-card` (a 2px ring plus a 2px drop), never a blurred shadow. Controls are pills (`rounded-pill`, `shadow-control`).
- One accent: cobalt. `primary` (with `primary-top` for the button gradient) is for actions; `accent` is for evidence (marks, spotlight, focus); `accent-tint` with `accent-ink` text for highlighted states. Claim tags and limits use their own role tokens. Every color is a role in `src/app/globals.css`, with light and dark values; there are no raw palette utilities.
- `/surfaces` previews the color and surface tokens.
- Use only design-system tokens and components.
- Don't hard-code colors, spacing, radii, shadows, font families or font sizes.
- Don't build one-off components when the design system already has one.

## Git

- Commit as Adi so commits count on his GitHub profile. Before the first commit in a session, run `git config user.name "Adi Chakravarty"` and `git config user.email "36022551+adi-ac@users.noreply.github.com"`.
- Keep the `Co-Authored-By: Claude …` trailer on every commit, so Claude's part is credited.
