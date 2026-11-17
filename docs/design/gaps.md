# Known gaps and open decisions

Rules: [DESIGN.md](../../DESIGN.md). Each item below is undecided or missing. Don't settle one by building it your way. Ask, and record the answer in `docs/decisions/`.

Code that contradicts a decision record is listed at the end of [DESIGN.md](../../DESIGN.md).

## Open decisions

1. **Which nav actions show on a phone.** Harbor 3 hid "Read another chart" under 640px and kept "Copy reading as image". NavBar shows every action and lets them scroll sideways inside the bar.
2. **The text button's padding.** The text Button has 10px side padding (`px-2.5`, from Harbor 3). The records say every button has 14px (`control-x`). There's no spacing role for 10px on a button, so whichever is chosen needs a token.
3. **FloatingPill reuses the nav's token names.** `nav-height`, `nav-inset`, `nav-start`, `radius-nav`, `shadow-nav`, `color-nav-edge` and `color-nav-shadow` all serve every floating pill, and the list-marker tokens "follow the nav". `surfaces.md` chose to reuse them rather than rename them. Renaming them (to `pill-*`, say) is still open.
4. **Icon buttons have no visible name.** The tooltip was removed in commit 3d49d1b, along with its contrast pair and its note in `color.md`. That's why IconButton is only for conventional icons in a group. A single icon-only action would need a tooltip decision first.
5. **Row 3's breakpoint.** Harbor 3 put the two explanation columns side by side from 900px. No breakpoint matches 900px (the defaults are 640, 768 and 1024px), and arbitrary breakpoints are off limits.
6. **The page top on phones.** Harbor 3 used 84px under 640px. `page-top` is 104px at every width.
7. **The selected icon button in dark mode.** Its sky wash is 1.29:1 against the pill, under WCAG's 3:1 for a selected state. The sky icon and `aria-pressed` carry it. This was accepted by choice (`color.md`, option B).
8. **Phone hit areas.** Controls are 32px and marks 26px. That clears WCAG's 24px, but not the 44px that phone platforms recommend. No decision covers it.

## Missing pieces

9. **Pasted charts.** `ChartFigure` takes only a `StaticImageData` import. A pasted or dropped chart is a runtime image, so the reading screen needs ChartFigure to accept one, with its dimensions, before it can show a real chart.
10. **Not designed yet:** the paste screen, the reading stepper, the spotlight question and its popover, "Copy reading as image", and the three failure paths (not supported, can't read reliably, crop to a single chart). The spotlight's sky ring is the one place the accent is meant to touch the chart.
11. **No Table component.** Harbor 3 had a values table (14px cells, 7px row padding, which isn't a spacing step). Only TableNumber exists.
12. **No chart title component.** `text-heading` exists for one, but nothing renders it, and `heading` and `lede` are both 18px (`type.md`, What to watch).
13. **`ink-subtle` has no user.** It's for large text and hints only.
14. **`Link` renders a plain `<a>`,** not `next/link`, so in-app links reload the page.
15. **No lint rule enforces the token rules.** Tailwind still compiles `rounded-full`, `font-bold`, `leading-*`, `tracking-*`, `border-2`, `italic`, `z-*`, opacity modifiers, `dark:` and every arbitrary value. Only these docs and review keep them out.
16. **The open-question chip and the secondary button share a fill.** `question` and `secondary` are the same pale sky in both modes. The chip's icon and smaller size tell them apart.
17. **White marks on white chart areas** have no visible shape, only their numeral (`color.md`, Trade-offs). If that becomes a problem, the fix is a stronger edge on chart marks only.
18. **`/components` is the living reference,** but nothing links to it from the app, and it doesn't show TableNumber in a real column layout or a full reading screen.
