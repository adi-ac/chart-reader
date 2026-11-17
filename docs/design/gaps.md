# Known gaps and open decisions

Rules: [DESIGN.md](../../DESIGN.md). Each item below is undecided or missing. Don't settle one by building it your way. Ask, and record the answer in `docs/decisions/`.

Code that contradicts a decision record is listed at the end of [DESIGN.md](../../DESIGN.md).

## Open decisions

1. **Which nav actions show on a phone.** Harbor 3 hid "Read another chart" under 640px and kept "Copy reading as image". NavBar shows every action and lets them scroll sideways inside the bar.
2. **FloatingPill reuses the nav's token names.** `nav-height`, `nav-inset`, `nav-start`, `radius-nav`, `shadow-nav`, `color-nav-edge` and `color-nav-shadow` all serve every floating pill, and the list-marker tokens "follow the nav". `surfaces.md` chose to reuse them rather than rename them. Renaming them (to `pill-*`, say) is still open.
3. **Icon buttons have no visible name.** The tooltip was removed in commit 3d49d1b, along with its contrast pair and its note in `color.md`. That's why IconButton is only for conventional icons in a group. A single icon-only action would need a tooltip decision first.
4. **Row 3's breakpoint.** Harbor 3 put the two explanation columns side by side from 900px. No breakpoint matches 900px (the defaults are 640, 768 and 1024px), and arbitrary breakpoints are off limits.
5. **The page top on phones.** Harbor 3 used 84px under 640px. `page-top` is 104px at every width.
6. **The selected icon button in dark mode.** Its sky wash is 1.29:1 against the pill, under WCAG's 3:1 for a selected state. The sky icon and `aria-pressed` carry it. This was accepted by choice (`color.md`, option B).
7. **"Read another chart" as a URL.** Adi confirmed it's a text Button while it starts over on the same page. If the flow moves to separate routes, it becomes a Link, and the nav has no Link that looks like its pill buttons.
8. **"Not right?" and a status on one note.** `/components` shows a note's meta row with either a StatusChip or the "Not right?" link, never both. Whether a confirmed or unconfirmed note can still be corrected, and where the link leads, are undecided.
9. **Hairlines under table rows.** The `/components` TableNumber example draws a hairline under each table row, as Harbor 3's values table did. The records allow hairlines only under section headers and list items, so whether tables get them is undecided.
10. **Phone hit areas.** Controls are 32px and marks 26px. That clears WCAG's 24px, but not the 44px that phone platforms recommend. No decision covers it.

## Missing pieces

11. **Pasted charts.** `ChartFigure` takes only a `StaticImageData` import. A pasted or dropped chart is a runtime image, so the reading screen needs ChartFigure to accept one, with its dimensions, before it can show a real chart.
12. **Not designed yet:** the paste screen, the reading stepper, the spotlight question and its popover, "Copy reading as image" (there's no way yet to render a reading as an image), a "copied" confirmation or any toast, pages that aren't readings (their header, layout and nav actions), and the three failure paths (not supported, can't read reliably, crop to a single chart). The spotlight's sky ring is the one place the accent is meant to touch the chart.
13. **No Table component.** Harbor 3 had a values table (14px cells, 7px row padding, which isn't a spacing step). Only TableNumber exists.
14. **No loading state off primary.** Only a primary Button can show `loading`. The nav's Copy is secondary, so it can't show progress yet.
15. **No chart title component.** `text-heading` exists for one, but nothing renders it, and `heading` and `lede` are both 18px (`type.md`, What to watch).
16. **`ink-subtle` has no user.** It's for large text and hints only.
17. **`Link` renders a plain `<a>`,** not `next/link`, so in-app links reload the page.
18. **What the design lint can't see.** `npm run lint` catches raw values and the banned utilities ([DESIGN.md](../../DESIGN.md), The layer rule). It doesn't catch a removed default that generates nothing (`p-5`), a `shadow-*` or `z-*`, a hairline or border added by hand, a status token used for decoration, or a wrapper that restyles a component. Review still has to.
19. **The open-question chip and the secondary button share a fill.** `question` and `secondary` are the same pale sky in both modes. The chip's icon and smaller size tell them apart.
20. **White marks on white chart areas** have no visible shape, only their numeral (`color.md`, Trade-offs). If that becomes a problem, the fix is a stronger edge on chart marks only.
21. **`/components` is the living reference,** but nothing links to it from the app, and it doesn't show TableNumber in a real column layout or a full reading screen.

## Found building `/test-screen` (2026-11-17)

The full reading screen, built only from the components and fed by `src/app/test-screen/ferry-reading.ts`. Each item is marked `GAP` or `OPEN DECISION` in `src/app/test-screen/`.

22. **The reading contract doesn't feed the screen.** `src/lib/reading/contract.ts` has no subheading, no range text for NoteRange, no Confirmed state (a claim is `clear`, `unconfirmed` or `unreadable`), no mapping from a limit's `kind` to a limit Tag, and evidence regions rather than one mark point. The fixture uses the screen's own shape, so the mapping is still undefined.
23. **No range mark on the chart.** Harbor 3 outlined the span a range claim covers (claim 4, a dashed box). ChartMark is a point only, so a claim about 2020 to 2024 gets a point in one gap between bars.
24. **Focus can hide under the fixed nav.** Shift+Tab to a list marker above the window scrolls it to the top edge, under the NavBar (WCAG 2.4.11). The fix is scroll padding on the page's scroller, which needs a decision: no token is the nav's clearance alone (56px), and `page-top` (104px) includes `block`.
25. **Taps don't behave like hover on touch.** MarkPairs keys its hover state on mouse enter, leave and focus. On a phone, tapping a pinned mark again unpins it, but the pair stays lit while its button keeps focus. Tapping a note's text while another mark has focus doesn't connect it, because the blur clears the hover that the tap just set.
26. **The nav overflows at 320px even with one action.** With "Read another chart" hidden, "Copy reading as image" still runs 19px past the bar and scrolls, cut off at its edge. It fits from about 340px.
27. **NavBar can't hide an action on phones.** It takes Buttons as children and Buttons take no className, so the screen hides "Read another chart" with a display-only wrapper (`contents max-sm:hidden`).
28. **The overline breaks at a hyphen.** At 320px, "2019 to mid-2025" wraps as "mid-" / "2025".
