# Known gaps and open decisions

Rules: [DESIGN.md](../../DESIGN.md). Each item below is undecided or missing. Don't settle one by building it your way. Ask, and record the answer in `docs/decisions/`. Once an item is decided or built, its record goes in `docs/decisions/` and the item leaves this list; the reading screen's decisions are in [decisions/reading.md](../decisions/reading.md).

Code that contradicts a decision record is listed at the end of [DESIGN.md](../../DESIGN.md).

## Open decisions

1. **FloatingPill still uses some of the nav's token names.** Its sizes are its own (`pill-height`, `pill-control`, `pill-inset`), but `radius-nav`, `shadow-nav`, `color-nav-edge` and `color-nav-shadow` still carry the nav's name, though no nav uses them, and the list markers' resting fill still follows the pill surface (in dark mode, below the page). Renaming those (to `pill-*`, say) is open. The pill now holds only the theme switch.
2. **Icon buttons have no visible name.** The tooltip was removed in commit 3d49d1b, along with its contrast pair and its note in `color.md`. That's why IconButton is only for conventional icons in a group. A single icon-only action would need a tooltip decision first.
3. **The selected icon button in dark mode.** Its sky wash is 1.29:1 against the pill, under WCAG's 3:1 for a selected state. The sky icon and `aria-pressed` carry it. This was accepted by choice (`color.md`, option B).
4. **"Read another chart" as a URL.** It's a text Button in the ActionBar while it starts over on the same page. If the flow moves to separate routes, it becomes a Link, and no Link looks like a button.
5. **Hairlines under table rows.** The `/components` TableNumber example draws a hairline under each table row, as Harbor 3's values table did. The records allow hairlines only under section headers and under list items, so whether tables get them is undecided.
6. **Phone hit areas, off the chart.** Chart marks take a 44px hit area on touch screens (decided 2026-11-17, `decisions/reading.md`), and on touch a note's whole text pins its pair. Everything else stays at its size: buttons 32px (38px in the action bar), icon buttons 28px. That clears WCAG's 24px, but not the 44px that phone platforms recommend. No decision covers those.
7. **On a phone, a mark pair lights up a chart that's off screen.** The chart sits above the notes, so at 390 × 844 only claims 1 and 2 can share the screen with it. Tapping a later note (limit B, say) pins its pair while the chart mark is about 1,000px above the viewport: the connection the pair exists for can't be seen. Options: a chart that sticks to the top while the notes scroll (it would take about a third of the screen), scrolling the chart mark into view when a note is pinned (a jump the person didn't ask for), or a smaller chart beside or above each note. Logged by Adi on 2026-11-17, not built: `PRODUCT.md` leaves mobile beyond "it works" for later.

## Missing pieces

8. **Pasted charts.** `ChartFigure` takes only a `StaticImageData` import. A pasted or dropped chart is a runtime image, so the reading screen needs ChartFigure to accept one, with its dimensions, before it can show a real chart.
9. **Not designed yet:** the paste screen, the reading stepper, the spotlight question and its popover, "Copy reading as image" (there's no way yet to render a reading as an image), a "copied" confirmation or any toast, pages that aren't readings (their header and layout), and the three failure paths (not supported, can't read reliably, crop to a single chart). The spotlight's sky ring is the one place the accent is meant to touch the chart.
10. **Where "Not right?" leads.** It points at no target on `/test-screen`: whether it opens the spotlight question, a correction of its own, or something else is undecided, and if it acts on the page it's a Button, not a Link.
11. **The action bar's buttons aren't wired.** On `/test-screen`, "Read another chart" and "Copy reading as image" look live, take focus and press, and do nothing: Read another chart waits on the paste screen, and Copy on a way to render the reading as an image and a "copied" confirmation (item 9). Don't demo the screen as finished while they're inert, and don't disable them as a stand-in: a disabled Copy says the reading can't be copied.
12. **No loading state off primary.** Only a primary Button can show `loading`, and the reading has no primary: Copy is secondary, so it can't show progress while it renders the image.
13. **No Table component.** Harbor 3 had a values table (14px cells, 7px row padding, which isn't a spacing step). Only TableNumber exists.
14. **No chart title component.** `text-heading` exists for one, but nothing renders it, and `heading` (18px) and `lede` (17px) are only 1px apart (`type.md`, What to watch).
15. **`ink-subtle` has no user.** It's for large text and hints only.
16. **`Link` renders a plain `<a>`,** not `next/link`, so in-app links reload the page.
17. **What the design lint can't see.** `npm run lint` catches raw values and the banned utilities ([DESIGN.md](../../DESIGN.md), The layer rule). It doesn't catch a removed default that generates nothing (`p-5`), a `shadow-*` or `z-*`, a hairline or border added by hand, a status token used for decoration, or a wrapper that restyles a component. Review still has to.
18. **The open-question chip and the secondary button share a fill.** `question` and `secondary` are the same pale sky in both modes. The chip's icon and smaller size tell them apart.
19. **`/components` isn't linked from the app,** and it shows the parts one by one; `/test-screen` is the only full reading screen.
20. **The reading contract doesn't feed the screen.** `src/lib/reading/contract.ts` has no subheading, no range text for NoteRange, no Confirmed state (a claim is `clear`, `unconfirmed` or `unreadable`), no mapping from a limit's `kind` to a limit Tag, and evidence regions rather than one mark point and one range. `src/app/test-screen/ferry-reading.ts` uses the screen's own shape, so the mapping is still undefined.
21. **The chart's own text is tiny on phones.** The chart scales down to the column: the 560px sample is drawn at 288px on a 320px phone (0.51×) and 358px at 390px (0.64×). Its 11px axis labels become about 5.7px and 7.0px, and its 16px title 8.2px and 10.2px. Nothing on the page enlarges or zooms the chart yet.
22. **The logo slot has no artwork or token.** NavBar's `logo` is a 24px box 8px before the wordmark, from the bare spacing steps. When the logo arrives, its size may want a token.
