# ChartReader design system

People bring charts in every palette, so the interface steps back: a flat neutral page, one sky accent, and color only in small status pills and in the one mark pair you're looking at. Nothing is boxed. Space does the grouping.

Read this file before building any UI. Then read the topic file for what you're building. Every rule below traces to `src/app/globals.css`, `src/lib/color/palette.ts` or `src/components/ui/`; the reasons are in the decision records.

## Principles

1. **The chart is the only color.** The page is neutral, and the sky accent is for actions, links and focus. A tinted panel or a colored icon competes with the chart's own series. The one place the accent touches the chart is the spotlight question's ring (`spotlight`, ChartSpotlight), and the rest of the chart washes toward white around it while a question is open.
2. **No containers.** No card fills, no borders around groups, no shadows. Space separates sections, and a hairline sits only under a section header, under each list item but the last in its list, and on top of the action bar, edge to edge. Every box drawn around a note adds an edge that competes with the chart's lines. **One deliberate exception:** the paste screen's drop box, a functional drop target with a dashed edge and no fill, not a card (Adi, 2026-11-23; [surfaces](docs/decisions/surfaces.md)). Nothing else gets a box. The chart image has one faint edge of its own, drawn inside it (`chart-edge`), so it doesn't dissolve into the near-white page (`#FCFCFD` in light mode, 2026-12-13, against which the chart's white is only 1.03:1).
3. **Nothing is elevated.** Floating pills are the only surfaces with an edge, besides the paste screen's drop box (principle 2), and they have no shadow: a 1px ring (`nav-edge`) defines them, black at 5% in light mode and white at 10% in dark (2026-11-18; dark 10% since 2026-11-20). A pill is only for a group of icon buttons that belong together, such as the theme switch, through `FloatingPill` (36px, on its own `pill-*` size tokens). The nav is a plain header row with no fill or edge. The chart image has one faint edge of its own (principle 2). Nothing else gets an edge. **One deliberate exception:** an active mark's pastel is softly shaded, lighter at the top and darker at the bottom, so the pair you're on stands slightly forward (Adi, 2026-11-20). Resting marks stay flat, and nothing else is shaded or lifted. **One more, the tooltip (Adi, 2026-12-03):** the only floating element with a shadow, and only in light mode. It floats over whatever is under it, so a soft shadow (`shadow-tooltip`: ink at 10%, 2px down, 10px blur) lifts its dark label off it; in dark mode the shadow's color is transparent and the light gray fill stands out alone. No other element gets a shadow ([pills](docs/design/pills.md), "Tooltip").
4. **Marks are white at rest,** with an ink edge at 60% so they keep their shape on a white chart. On a dark chart (a chart's dark version, in dark mode) they rest on the dark fill instead, with a light numeral and edge (`ChartFigure imageTone="dark"`, 2026-11-26). The chart area takes the chart's theme, not the page's (2026-12-05): a light chart's marks, pastels and band are light-mode in either mode, a dark chart's are dark-mode, and the notes' list markers keep the page's theme. A pasted image's tone is measured from its edges (`measureTone`). Only the active pair, a chart mark and its list marker together, takes a pastel and an edge in the pair's own hue ("Tinted edge"): in light mode a flat light pastel with a `#181818` numeral and the edge at L 0.45 (2026-11-30); in dark mode the same hue, dark and softly shaded top to bottom, with a light numeral and the edge at L 0.82 (2026-11-26). Active differs from rest by the fill, the hue, the thicker edge and the chart mark's 1.15× size; in neither mode is the active edge held 3:1 from the resting one. The other marks keep their resting style and never fade. Coloring every mark turns the claim list into a second legend for the chart. A limit with no chart mark ("Whole chart") has a striped list marker that's plain text, not a button: no pastel, band, pin or tab stop (`NoteItem wholeChart`, 2026-11-19).
5. **The status hues are reserved.** Mint is Confirmed, butter is Unconfirmed, pink is Unreadable, sky is the open question. A mint panel elsewhere would read as "confirmed".

## The layer rule

- **Components first.** Build from `@/components/ui` (`src/components/ui/index.ts`). If what you need isn't there, stop and ask. Don't build a one-off.
- **A reading reaches the screen through `toReadingScreen`** (`src/lib/reading/screen.ts`, 2026-11-18). It turns a contract reading and the person's answers into what the reading screen renders: the subheading, each note's tag, range, status and mark. Don't map contract fields onto components by hand on a page. A rule it follows changes there, with its record in [the reading screen](docs/decisions/reading.md).
- **A reading's questions reach the page through `toQuestionScreens`** (`src/lib/reading/screen.ts`, 2026-11-23): the contract's order, "Question N" labels, the best guess first. The questions page and its handoff into the reading are in [questions](docs/design/questions.md).
- **Undesigned means unbuilt.** Some screens and features have no design yet: the paste screen, toasts, and pages that aren't readings ([gaps](docs/design/gaps.md)). Don't design them in code. Ask, or, if you can't ask, leave them out and say so.
- **Tokens only, as utilities.** Colors, type roles, radii, spacing and widths come from `globals.css`. Never write a raw value: no hex, `rgb()`, `oklch()`, `px`, and no arbitrary value in brackets (`p-[20px]`, `min-[900px]:`, `text-[15px]`). Arbitrary values compile, but `npm run lint` fails on them (below).
- **Components take no `className` or `style`.** Their props are the whole API, and TypeScript rejects anything else. Never restyle a component from outside (`[&_button]:px-4`, a wrapper that recolors its children). A variant that isn't in the union doesn't exist.
- **`npm run lint` enforces this.** After ESLint it runs `scripts/design-lint.ts` over `src/`. That script fails on bracketed arbitrary values and variants, `dark:`, `rounded-full`, font-weight utilities, `leading-*`, `tracking-*`, border widths, `italic`, `uppercase`, opacity-modified colors (`bg-ink/10`), and any hex, color function or raw `px` in a string or a CSS declaration. Token definitions in `globals.css`, the generated color block and `src/lib/color/` are exempt. `data-[…]` and `aria-[…]` state variants are allowed, because they select a state and set no value. A line that truly needs a raw value carries `design-lint-allow: <reason>` in a comment on it or the line above. Four lines do now: the 16px iOS input floor, `next/image`'s pixel `sizes`, and the lists of properties Mark and Button transition.
- **Removed defaults fail silently.** `p-5`, `gap-8`, `rounded-lg`, `shadow-md`, `text-sm` and `max-w-2xl` generate no CSS at all, so the element just looks unstyled. If a class does nothing, it isn't a token.

## Choosing between look-alikes

```
Does it go to another URL or a spot on the page?     → Link (inline, or variant="meta" in a note's meta row)
Does it do something on this page?                   → Button
  Is it an answer choice, Choose file, or Download?  →   primary, the default (pale blue; "secondary" until 2026-11-29)
  Is it a way out (Read another chart, Skip)?        →   variant="text"
```

- **The reading's actions are in the ActionBar at the bottom, not the nav** (Adi, 2026-11-17): "Download reading as image" is primary and "Read another chart" a text button, as the old nav had them, both at `size="action"` (38px, and 48px under 640px, where they stack full width; 2026-11-18), drawn in code order: Download, then Read another chart, from the content column's left edge (2026-11-18). The bar has a hairline on top, the full width of the window, and sits outside the content column. It has 20px above its buttons (`bar`) and 32px under them (`bar-end`, 2026-11-18); on a phone the device's safe area adds to the 32px, which takes effect only once the page sets `viewport-fit=cover` (it doesn't yet). No button on the reading is a solid fill. Download saves the Full reading card as a light PNG, whatever the page's theme; the system's own Save dialog or download indicator is the feedback, so the button's label never changes (Adi, 2026-11-27, `docs/decisions/reading.md`, "Copy reading as image"; prototyped on `/proto/paste`). "Read another chart" stays a Button while it starts the flow over on the same page (paste, read, questions, reading: `PRODUCT.md`, The flow). If it ever goes to another URL, it becomes a Link, and that needs a decision, because no Link looks like a button ([gaps](docs/design/gaps.md)).
- **IconButton, an icon Button, or a Button with words?** An icon gets no visible name, except the view switch's two options: on desktop they show their names in a Tooltip under the switch, on hover and keyboard focus (2026-12-03; inverted against the page, 6px corners, no edge; [pills](docs/design/pills.md)). The old tooltip was removed in commit 3d49d1b, and the theme switch has none. Use IconButton only inside a group of options whose icons are conventions, like the theme switch (monitor, sun, moon); a Tooltip names an option, it doesn't make an unconventional icon acceptable. A single action gets words, with two exceptions: Back on the questions page, a left arrow beside the stepper, is a Button `size="icon"` with an `aria-label` (2026-11-22); and the Walkthrough's Back and Next on phones (under 640px) are filled arrow-only buttons, primary 38px squares (`size="icon-compact"`) named "Back" and "Next", so nine claim markers fit the row (Adi signed off by approving the merge into main, 2026-12-02; from 640px they have their words). Any other single icon action needs a decision first.
- **StatusChip or Tag?** StatusChip says where a value stands with the person (Confirmed, Unconfirmed, Unreadable, waiting on an answer), and it changes when they answer. Tag says what kind of note it is (Read off chart, Calculated, Misleading axis), fixed when the chart is read. A chip is filled; a tag is an outline.
- **Overline or SectionHeader?** SectionHeader is a whole section's heading: the overline in ink, its count on the right, the hairline under it. Overline alone is the muted line above the headline, which ReadingHeader already renders. Don't stack an Overline over a section yourself.

## Don'ts

- Don't hard-code a value, and don't use Tailwind defaults that still compile: `rounded-full`, `font-bold`, `leading-*`, `tracking-*`, `border-2`, `italic`, `uppercase`. The role utilities carry size, line height, tracking and weight. Italic is never drawn, because no italic files are loaded and synthesis is off.
- Don't add a container: no `bg-surface` panel, no `border` around a group, no `shadow-*` (no shadow tokens exist).
- Don't widen the chart past 560px except beside the header: it's 560px stacked, and the right column's width beside the header from 1024px (464px at 1024, up to 602px from 1300; `ChartFigure layout="side"`, with `ReadingHeader layout="side"`; [layout](docs/design/layout.md)).
- Don't use a status token (`bg-confirmed`, `text-unreadable-icon`, `bg-question` …) outside StatusChip. Not for decoration, a success toast or a highlight.
- Don't draw on the chart yourself. Marks go through ChartMark, the spotlight through ChartSpotlight, the band (the Walkthrough's current claim, the reading's active pair) through ChartBand; `spotlight`, `spotlight-wash` and `chart-edge-washed` are theirs alone.
- Don't remove a focus ring to hide one. The only element without a ring is a `focus-target`: something script focuses that nothing can press (a heading, the Loader), never a control.
- An error is `error` text, red (Adi, 2026-11-26): the one error color, its own hue, never a status hue. The drop box's message uses it, one treatment for a refused file and for a read that gives no reading (can't read reliably, crop to a single chart, not supported): red text, no icon, `text-failure` (14px at 1.7), centered, all drawn by one piece, `DropMessage`, whose `kind` sets only the width: a refused file's (`"file"`) is `max-w-lede` at every width, a failed read's (`"read"`) is 448px from 640px (`max-w-failure`, `max-w-lede` below) (Adi, 2026-11-27, `docs/decisions/reading.md`). TextInput still shows its errors in `ink` with an icon and an `ink` edge; moving it to `error` is open. Don't add any other red.
- Don't add an opacity modifier to a token (`bg-ink/10`, `text-primary/70`). It makes a color the contrast test never checked.
- Don't write `dark:`. Tokens remap themselves, and `dark:` ignores a forced `data-theme`.
- Don't render `<Mark>` directly or choose a pastel by hand. Use ChartMark and NoteItem inside `<MarkPairs>`.
- Don't put a Button in the header row: actions go in the ActionBar. Don't put more than one primary in a view.
- Don't remove or restyle the focus ring (`outline-none`, `focus:ring-*`).
- Don't set `cursor-pointer` on a button: every enabled `button` and `role="button"` gets the hand from the base layer (globals.css, 2026-12-06). A disabled one shows `not-allowed`, a loading Button `progress`.
- Don't add a hairline anywhere except where SectionHeader, NoteItem and ActionBar already draw it. Lay out the two note lists with NoteColumns, which decides which note ends without one.
- Don't put a mark on what it points at: place it beside the value, label or line, at least 44px from the next mark at 320px ([reading](docs/design/reading.md)), or 28px inside a tight cluster (claims whose points are closer together than a mark is wide) when 44px can't seat each beside its own point (2026-11-28). Never put it on another claim's region (stacked rows are closer together than a mark is wide: "just below" one row is the next row); on its own bar's body is fine when nothing beside it is clear (2026-11-28). In a stacked bar chart a segment's mark sits inside its own segment, since beside it is the next segment (2026-11-28).
- Don't add a page-wide single-key shortcut. A character key acts only while focus is on its control ([accessibility](docs/design/accessibility.md)).

## The mark

ChartReader's mark is Adi's "Even rise" (2026-12-03, `design/brand/`): a circle and two bars rising on one baseline, on a blue tile. It's the site's icon (`src/app/icon.svg`, the same file as `chartreader-mark.svg`) and favicon. The touch icon is his lit 1024px app icon (`app-icon.png`, 2026-12-21), its transparent corners filled with the tile's own gradient, since iOS rounds it itself. `chartreader-mark-square.svg` is the flat mark, full bleed, for a platform that rounds a vector. One version for light and dark: it doesn't switch by color scheme (Adi's choice).

- **Geometry, on an 80 grid:** each shape is 13.6 wide; the heights rise 13.6 (the circle), 20.4 and 30.6; the bars are 3.4 apart; the circle sits 2.8 from the middle bar, optically matched, and overshoots by 2% (r 6.94); the group is centered on the tile.
- **Colors** (2026-12-03), all the primary's hue, 249:
  - **The tile:** ChartReader's blue as a top-to-bottom gradient, the light end on top: `#3b7bb7` (oklch 0.569 0.114 249, L 0.57) to `#195e98` (oklch 0.471 0.115 249).
  - **The circle and the middle bar:** `#7ba9d8` (oklch 0.720 0.085 250).
  - **The tall bar:** `#e5f2ff` (oklch 0.955 0.022 248).
  - **Why this light:** the first tile was `#09426f` (L 0.370), and Safari put a white plate behind that favicon in a dark tab bar, since it was too dark against it (1.59:1 against #1f1f1f). This tile averages 2.99:1. Don't take it back toward that dark.
- **Corners:** 60% corner smoothing (squircle-like), the tile at r 15 and the bars at r 3.4.
- Don't redraw it, recolor it or put it on another tile: use the files in `design/brand/`. `scripts/icons.mjs` makes `favicon.ico` and `apple-icon.png` from them. The reasons are in `docs/decisions/reading.md`, "ChartReader's mark".

## Topic files

| File | What's in it |
| --- | --- |
| [color](docs/design/color.md) | every color token, what it's for, where it must not go |
| [type](docs/design/type.md) | faces, the role scale, floors, numbers |
| [space](docs/design/space.md) | surfaces, radii, spacing roles (the paste screen starts at `paste-start`, the other screens at `page-start`), sizes, widths, breakpoints |
| [layout](docs/design/layout.md) | the reading screen from Harbor 3 |
| [actions](docs/design/actions.md) | Button (its sizes, including the square icon size, and width), ActionBar, IconButton, Link |
| [pills](docs/design/pills.md) | NavBar (the header row), FloatingPill |
| [text](docs/design/text.md) | ReadingHeader, Overline, SectionHeader, TableNumber |
| [reading](docs/design/reading.md) | ChartFigure, ChartMark, Mark, MarkPairs, pastelFor, NoteColumns, the NoteList parts |
| [questions](docs/design/questions.md) | the questions page: Stepper, ChartSpotlight, Loader (the read's progress, a real read's countdown and its note in `text-note`, and the handoff), the handoff into the reading |
| [labels](docs/design/labels.md) | StatusChip, Tag |
| [forms](docs/design/forms.md) | TextInput |
| [accessibility](docs/design/accessibility.md) | focus, hit areas, toggles, motion, input floor |
| [gaps](docs/design/gaps.md) | known gaps and open decisions |

**Living reference:** `/system` (`src/app/system/`, noindex, unlinked; it replaced `/components` on 2026-11-29) is the design system on one page: the principles, every color token light and dark with every contrast pair, the type roles, spacing, radii and edges (read from `globals.css`, `palette.ts` and this file at build time), the statuses and marks, and every component in every variant and state. Switch System, Light and Dark with the switch in the header row, or add `?theme=dark` to any page (the root layout applies it). Check every new screen in both modes.

**Why each rule exists:** [type](docs/decisions/type.md), [color](docs/decisions/color.md), [surfaces and spacing](docs/decisions/surfaces.md), [the reading screen](docs/decisions/reading.md).

## Code that contradicts a decision record

None open. When you find one, list it here instead of fixing it silently.

The four found while writing these docs were resolved on 2026-11-17 by updating the records to match the code: the text button's 10px padding, the removed "Trap · dual axes" tag example, the hairline under the last list item ([surfaces.md](docs/decisions/surfaces.md)), and the weight of numbers, which follows the role table ([type.md](docs/decisions/type.md)).
