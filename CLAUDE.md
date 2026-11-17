# ChartReader

ChartReader is a web app that reads charts you didn't make. It checks the numbers with you, then explains what the chart shows and what it can't. The app is not scaffolded yet.

## Product

- Read `PRODUCT.md` before any product, scope or design decision. It defines who ChartReader is for (a hypothesis, unvalidated), the core job, what v1 reads, what's out of scope, and how link 1 is tested.
- Out of scope: dashboards, multi-chart reports, chat. Don't build toward them.

## Skills

- Project skills live in `.claude/skills/`. Invoke them by name, for example `/emil-typography`.
- Use one or two skills per run, not more. Pick the ones that fit the task.

## Typography

- Decided 2026-11-16, sizes updated 2026-11-17; the reasons and rejected options are in `docs/decisions/type.md`.
- Headings: Stack Sans Headline at weight 600 (`font-heading`). `h1`–`h3` get it by default.
- Body, lede, labels, captions and every number: Stack Sans Text at weight 360 (`font-body`, the page default).
- Overlines: Chivo Mono, through the `overline` utility only. Keep overline copy in sentence case in the source; the utility uppercases it. Section headers ("What it shows") are overlines too. Mono is used nowhere else.
- Numbers use the body face, never mono. Running text uses proportional figures (the default, or `nums-prose`). Numbers in table columns go through `<TableNumber>` (`src/components/ui/TableNumber.tsx`), which applies `nums-tabular` and keeps "." and "," narrow with `num-sep`.
- No serif fonts, anywhere.
- Sizes come only from the role scale in `src/app/globals.css`, set to Harbor 3's sizes on 2026-11-17: `text-display` (30–44px), `text-heading` (18px), `text-lede` (18px), `text-body` (16px), `text-ui` (14px: table cells, menus, inputs), `text-button` (14px), `text-field-label` (14px: the label above an input), `text-caption` (13px), `text-label` (12px: tags, chips), `text-numeral` (12px: inside marks), `text-wordmark` (15px), `text-overline` (12.26px). Each carries its own line height, tracking and weight. Tailwind's default sizes and font stacks are removed. Never write a font size, line height or letter spacing outside the scale.
- Floors: body text, including claims, limits and questions, never goes under 16px. Table cells, menus, input text, button labels and field labels (`text-ui`, `text-button`, `text-field-label`) never go under 14px. Captions are 13px. Tags, status chips, mark numerals and overlines are 12px, which is the floor for any text. Form fields are 16px on phones.
- Fonts are self-hosted variable woff2 in `src/app/fonts`, loaded with `next/font/local`. `font-synthesis` is off, so a missing weight shows instead of being faked.

## Color

- Decided 2026-11-17; the reasons and rejected options are in `docs/decisions/color.md`.
- Use only the color tokens in `src/app/globals.css` (`bg-page`, `text-ink`, `text-ink-muted`, `border-line`, `bg-primary` …). Tailwind's default palette is removed. Never write a hex, `rgb()`, `hsl()` or `oklch()` value in a component.
- The tokens are generated from `src/lib/color/palette.ts`. Change the palette, then run `npm run color:tokens` and `npm run test:color`; the test checks every pair with APCA and WCAG 2 in both modes.
- The status hues are reserved for statuses: mint for Confirmed, butter for Unconfirmed, pink for Unreadable, sky for the open question (sky is also the accent for buttons, links and focus). Don't use them for anything else.
- Body text is `ink` or `ink-muted`. `ink-subtle` is for large text and hints only.
- Marks are white at rest (`mark`, `mark-edge`, `mark-ink`). Only the active pair, a chart mark and its list marker together, takes a pastel (`mark-pair-1`–`4`) and the `mark-edge-active` edge.
- Quiet controls (text buttons, unselected icon buttons) take `fill-hover` on hover and `fill-pressed` while pressed. They're translucent, so they work on the page and on a floating pill.
- There is no error color. Errors are `ink` text with an icon, and an invalid input's edge goes from `control-edge` to `ink`. Disabled controls use `disabled` and `on-disabled`.
- Dark mode follows the system. To force a mode on a subtree, set `data-theme="light"` or `data-theme="dark"` on it.

## Design system

- Use only design-system tokens and components.
- Don't hard-code colors, spacing, radii, shadows, border widths, font families or font sizes.
- Don't build one-off components when the design system already has one. The components are in `src/components/ui` (exported from `index.ts`), and `/components` shows every variant and state, with a System / Light / Dark switch (`?theme=`).
- Surfaces and spacing were decided 2026-11-17; the reasons are in `docs/decisions/surfaces.md`.
- No containers: no card fills, no borders around groups, no shadows. Space separates sections (`block`, `section`, `column` spacing).
- Floating pills are the only elevated elements: the nav bar and grouped controls like the /components theme switch, both through `FloatingPill` (`shadow-nav`). Decided 2026-11-17: a group of quiet buttons reads as one control only when held together. Nothing else gets a shadow.
- Hairlines (`hairline`) appear only under section headers and between list items.
- Every button is fully rounded (`rounded-button`).
- The chart image sits directly on the page with a small radius (`rounded-chart`) and no border.
- Radii, spacing and widths come only from the tokens in `src/app/globals.css`. Tailwind's default radii, shadows, spacing steps and container widths are removed; the spacing steps that remain are Tailwind's numbers for Harbor 3's values only (0, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 6, 12, 16). Prefer the role names (`gutter`, `stack`, `block`, `section`, `column`, `item`, `marker`, `meta`, `inline`).
- Focus is global: every control gets `--focus-ring-width`, `--focus-ring-offset` and `--color-focus`. Marks use the larger mark offsets.

## Git

- Commit as Adi so commits count on his GitHub profile. Before the first commit in a session, run `git config user.name "Adi Chakravarty"` and `git config user.email "36022551+adi-ac@users.noreply.github.com"`.
- Keep the `Co-Authored-By: Claude …` trailer on every commit, so Claude's part is credited.
