# ChartReader

ChartReader is a web app that reads charts you didn't make. It checks the numbers with you, then explains what the chart shows and what it can't. The app is not scaffolded yet.

## Product

- Read `PRODUCT.md` before any product, scope or design decision. It defines who ChartReader is for (a hypothesis, unvalidated), the core job, what v1 reads, what's out of scope, and how link 1 is tested.
- Out of scope: dashboards, multi-chart reports, chat. Don't build toward them.

## Skills

- Project skills live in `.claude/skills/`. Invoke them by name, for example `/emil-typography`.
- Use one or two skills per run, not more. Pick the ones that fit the task.

## Typography

- Decided 2026-11-16; the reasons and rejected options are in `docs/decisions/type.md`.
- Headings: Stack Sans Headline at weight 600 (`font-heading`). `h1`–`h3` get it by default.
- Body, lede, labels, captions and every number: Stack Sans Text at weight 360 (`font-body`, the page default).
- Overlines: Chivo Mono, through the `overline` utility only. Keep overline copy in sentence case in the source; the utility uppercases it. Mono is used nowhere else.
- Numbers use the body face, never mono. Running text uses proportional figures (the default, or `nums-prose`). Numbers in table columns go through `<TableNumber>` (`src/components/ui/TableNumber.tsx`), which applies `nums-tabular` and keeps "." and "," narrow with `num-sep`.
- No serif fonts, anywhere.
- Sizes come only from the role scale in `src/app/globals.css`: `text-display`, `text-heading`, `text-lede`, `text-body`, `text-label`, `text-caption`, `text-overline`. Each carries its own line height, tracking and weight. Tailwind's default sizes and font stacks are removed.
- Floors: body text 16px, nothing under 12px, form fields 16px on phones.
- Fonts are self-hosted variable woff2 in `src/app/fonts`, loaded with `next/font/local`. `font-synthesis` is off, so a missing weight shows instead of being faked.

## Design system

- Use only design-system tokens and components.
- Don't hard-code colors, spacing, radii, shadows, font families or font sizes.
- Don't build one-off components when the design system already has one.

## Git

- Commit as Adi so commits count on his GitHub profile. Before the first commit in a session, run `git config user.name "Adi Chakravarty"` and `git config user.email "36022551+adi-ac@users.noreply.github.com"`.
- Keep the `Co-Authored-By: Claude …` trailer on every commit, so Claude's part is credited.
