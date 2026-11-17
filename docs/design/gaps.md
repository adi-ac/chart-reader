# Known gaps and open decisions

Rules: [DESIGN.md](../../DESIGN.md). Each item below is undecided or missing. Don't settle one by building it your way. Ask, and record the answer in `docs/decisions/`.

Code that contradicts a decision record is listed at the end of [DESIGN.md](../../DESIGN.md).

## Open decisions

1. ~~**Which nav actions show on a phone.**~~ Resolved 2026-11-17 by Adi: the nav holds no actions. They moved to the ActionBar at the bottom of the reading, stacked full width on phones ([actions](actions.md)).
2. **FloatingPill still uses the nav's token names.** Since 2026-11-17 the nav is a plain header row and no longer a pill, but `nav-inset`, `radius-nav`, `shadow-nav`, `color-nav-edge` and `color-nav-shadow` serve the floating pills, `nav-height` serves both the pills and the header row, and the list markers' resting fill and edge still follow the pill surface (in dark mode, below the page). Renaming them (to `pill-*`, say) is still open, and more pressing now that no nav uses them.
3. **Icon buttons have no visible name.** The tooltip was removed in commit 3d49d1b, along with its contrast pair and its note in `color.md`. That's why IconButton is only for conventional icons in a group. A single icon-only action would need a tooltip decision first.
4. **Row 3's breakpoint.** Harbor 3 put the two explanation columns side by side from 900px. No breakpoint matches 900px (the defaults are 640, 768 and 1024px), and arbitrary breakpoints are off limits.
5. ~~**The page top on phones.**~~ Resolved 2026-11-17: the header row is in the page's flow, so `page-top` is gone. The headline sits 104px from the top (12 + 44 + 48) at every width, the same as before.
6. **The selected icon button in dark mode.** Its sky wash is 1.29:1 against the pill, under WCAG's 3:1 for a selected state. The sky icon and `aria-pressed` carry it. This was accepted by choice (`color.md`, option B).
7. **"Read another chart" as a URL.** It's a secondary Button in the ActionBar while it starts over on the same page. If the flow moves to separate routes, it becomes a Link, and no Link looks like a button.
8. **"Not right?" and a status on one note.** `/components` shows a note's meta row with either a StatusChip or the "Not right?" link, never both. Whether a confirmed or unconfirmed note can still be corrected, and where the link leads, are undecided.
9. **Hairlines under table rows.** The `/components` TableNumber example draws a hairline under each table row, as Harbor 3's values table did. The records allow hairlines only under section headers and list items, so whether tables get them is undecided.
10. **Phone hit areas.** Controls are 32px and marks 26px. That clears WCAG's 24px, but not the 44px that phone platforms recommend. No decision covers it.

## Missing pieces

11. **Pasted charts.** `ChartFigure` takes only a `StaticImageData` import. A pasted or dropped chart is a runtime image, so the reading screen needs ChartFigure to accept one, with its dimensions, before it can show a real chart.
12. **Not designed yet:** the paste screen, the reading stepper, the spotlight question and its popover, "Copy reading as image" (there's no way yet to render a reading as an image), a "copied" confirmation or any toast, pages that aren't readings (their header, layout and nav actions), and the three failure paths (not supported, can't read reliably, crop to a single chart). The spotlight's sky ring is the one place the accent is meant to touch the chart.
13. **No Table component.** Harbor 3 had a values table (14px cells, 7px row padding, which isn't a spacing step). Only TableNumber exists.
14. ~~**No loading state off primary.**~~ No longer blocking: since 2026-11-17 Copy is the ActionBar's primary, so it can show `loading`. A secondary or text Button still can't.
15. **No chart title component.** `text-heading` exists for one, but nothing renders it, and `heading` (18px) and `lede` (17px since 2026-11-17) are only 1px apart (`type.md`, What to watch).
16. **`ink-subtle` has no user.** It's for large text and hints only.
17. **`Link` renders a plain `<a>`,** not `next/link`, so in-app links reload the page.
18. **What the design lint can't see.** `npm run lint` catches raw values and the banned utilities ([DESIGN.md](../../DESIGN.md), The layer rule). It doesn't catch a removed default that generates nothing (`p-5`), a `shadow-*` or `z-*`, a hairline or border added by hand, a status token used for decoration, or a wrapper that restyles a component. Review still has to.
19. **The open-question chip and the secondary button share a fill.** `question` and `secondary` are the same pale sky in both modes. The chip's icon and smaller size tell them apart.
20. ~~**White marks on white chart areas.**~~ Resolved 2026-11-17: the resting edge is ink at 60%, 4.64:1 on white, on chart marks and list markers (`docs/decisions/color.md`).
21. **`/components` is the living reference,** but nothing links to it from the app, and it doesn't show TableNumber in a real column layout or a full reading screen.

## Found building `/test-screen` (2026-11-17)

The full reading screen, built only from the components and fed by `src/app/test-screen/ferry-reading.ts`. Each item is marked `GAP` or `OPEN DECISION` in `src/app/test-screen/`.

22. **The reading contract doesn't feed the screen.** `src/lib/reading/contract.ts` has no subheading, no range text for NoteRange, no Confirmed state (a claim is `clear`, `unconfirmed` or `unreadable`), no mapping from a limit's `kind` to a limit Tag, and evidence regions rather than one mark point. The fixture uses the screen's own shape, so the mapping is still undefined.
23. **No range mark on the chart.** Harbor 3 outlined the span a range claim covers (claim 4, a dashed box). ChartMark is a point only, so a claim about 2020 to 2024 gets a point in one gap between bars.
24. ~~**Focus can hide under the fixed nav.**~~ Resolved 2026-11-17: the NavBar is a header row that scrolls with the page, so nothing fixed covers a focused control (WCAG 2.4.11). Checked with Shift+Tab at 390px.
25. **Taps don't behave like hover on touch.** MarkPairs keys its hover state on mouse enter, leave and focus. On a phone, tapping a pinned mark again unpins it, but the pair stays lit while its button keeps focus. Tapping a note's text while another mark has focus doesn't connect it, because the blur clears the hover that the tap just set.
26. ~~**The nav overflows at 320px even with one action.**~~ Resolved 2026-11-17: the actions left the nav. At 320px the header row holds the wordmark and the theme switch with room to spare.
27. ~~**NavBar can't hide an action on phones.**~~ Resolved 2026-11-17: no actions in the NavBar, so the wrapper is gone.
28. **The overline breaks at a hyphen.** At 320px, "2019 to mid-2025" wraps as "mid-" / "2025".

## Found with the header row and action bar (2026-11-17)

29. ~~**Under review: the chart marks' resting edge.**~~ Decided 2026-11-17: ink at 60% (`docs/decisions/color.md`).
30. ~~**Under review: the headline and subheading sizes.**~~ Decided 2026-11-17: headline 40/28, subheading 17px (`docs/decisions/type.md`).
31. **The ActionBar's Tab order runs right to left on a wide screen.** The primary is first in the code so a keyboard and a screen reader meet it first, and on a phone it's on top. From 640px the row draws it last, so Tab goes from the right-hand button to the left-hand one. The other way round (secondary first in the code) puts the secondary first on a phone stack instead.
32. **The logo slot has no artwork or token.** NavBar's `logo` is a 24px box 8px before the wordmark, from the bare spacing steps. When the logo arrives, its size may want a token.

## Under review on `/test-screen` (2026-11-17, round 2)

A prototype in `src/app/test-screen/review/` until Adi picks; the real tokens are unchanged.

33. **The theme switch's size.** 44/32 (today), 40/30, 38/28 or 36/28 (pill / buttons), the inset half the difference so the corners stay concentric, icons 14, 13, 12 and 12px. If it changes, `nav-height` stops being the header row's height and the pill's at once, and the pill needs its own size tokens (item 2).
34. **The wordmark's size.** `text-wordmark`, 15px today; +1, +2 or +4px, same weight. A change edits that role; it doesn't need a new one.
35. **The action bar's button height.** 32px (today), 36, 40 or 44px, side padding in proportion (14, 16, 18, 20px; 20 isn't a spacing step), label 14px. A change would be a Button size, not a new control height for every button (`control` is tied to the floating pill's concentric corners and the answer choices).
