# Surfaces and spacing

Decided 2026-11-17 by Adi, from Harbor 3 on `/proto/color` (`?v=7`). This is the last token step after type (`docs/decisions/type.md`) and color (`docs/decisions/color.md`). The prototype is deleted; it's in git history at commit 89e32ab.

## What we chose: nothing is boxed

- **No containers.** There are no card fills, no borders around groups and no shadows. Space separates the sections: 48px from the headline block to the chart, 64px from the chart to the explanations, and 48px between the two explanation columns.
- **One hairline**, `--line-hairline`, in the `line` color. It sits only under a section header ("What it shows", with its count), under each list item but the last in its list, and on top of the action bar, the full width of the window. It's 1px, or 0.5px on dense screens, and draws through the `hairline` and `hairline-above` utilities. (On 2026-11-17 every list item kept it, the last included, and the line above the action bar came and went. On 2026-11-18 the note that ended lowest on the page lost it; later that day, the last note of each list, below.)
- **Every button is a full pill.** Primary, secondary and text buttons all use `rounded-button` and are 32px tall at the default size. Primary and secondary buttons have 14px side padding (`control-x`); the text button has 10px (see below). The action bar's buttons take a second size, 38px with 16px padding (`size="action"`, since 2026-11-17, `reading.md`).
- **The chart image sits straight on the page** with an 8px radius (`rounded-chart`) and, since 2026-11-18, a faint edge drawn inside it (`chart-edge`, below). No frame, padding or shadow. (Until 2026-11-18: no border, outline or frame.)
- **One exception since 2026-12-03: the tooltip** has a soft shadow in light mode, the only floating element with one (`decisions/reading.md`, "The tooltip, decided").
- **Floating pills are the only elevated elements.** Until 2026-11-17 the nav bar was one (a white, fully rounded bar, 545 × 44px, fixed 12px from the top of the window). Since then the nav is a plain header row, and the theme switch's pill is the only elevated element (below). *Since 2026-11-18 nothing is elevated: the pill has a 1px edge and no shadow (below, "the pill is defined by its edge").*

**Why.** In Adi's words: "Harbor 2 felt cluttered because of the explicit surface elevations; Harbor and the reading layout breathe because nothing is boxed." A reading is a chart plus its notes. Every box drawn around a note adds an edge that competes with the chart's own lines, so the page uses space instead.

## The nav bar's exception (until 2026-11-17)

Superseded: see "2026-11-17: the nav becomes a header row" below. The nav floated over scrolling content, so without some edge it would vanish into whatever passes under it. It gets the least that keeps it readable. That's `--shadow-nav`, the only shadow token:

| Mode | `--shadow-nav` |
| --- | --- |
| Light | a 1px ring at 6% black (`--color-nav-edge`) and a `0 1px 2px` shadow at 4% black (`--color-nav-shadow`) |
| Dark | a 1px ring at 16% white (8% until 2026-11-17; 12% on 2026-11-20, then 10% the same day, below); the shadow's color is fully transparent, because a shadow doesn't show on a dark page |

The nav is a full pill, 44px tall, with 32px pill buttons inset 6px. Its 22px corners and the buttons' 16px corners stay concentric (22 − 6 = 16).

### 2026-11-17: floating pills, not just the nav bar

The `/components` theme switch groups three icon buttons. Loose on the page, three quiet round buttons read as stray icons; held in a pill they read as one control with three settings, and the selected one reads against the group. So the exception widens from "the nav bar" to **floating pills**: the nav bar and grouped controls like the theme switch. Both are the same component, `FloatingPill` (`src/components/ui/FloatingPill.tsx`), so they can't drift apart:

- the surface color, a full pill and `shadow-nav`
- 44px tall around 32px controls, inset 6px, so the corners stay concentric
- layout `bar` (the nav: full width up to 545px, the wordmark's 18px start inset) or `group` (as wide as its controls, 6px all round)

It reuses the nav's tokens (`nav-height`, `nav-inset`, `radius-nav`, `shadow-nav`) rather than renaming them.

**Dark mode, 2026-11-17.** Floating pills now sit *below* the dark page (surface L 0.12 against 0.185) so the selected sky wash reads against them, and their ring rose to 16% white so they still separate from the page at 1.60:1. The reasons and numbers are in `docs/decisions/color.md`. Anything else that wants a pill — a single button, a status chip, a note — is still not a floating pill, and still has no shadow.

## Tokens

All of these are in `src/app/globals.css`. Tailwind's default radii, shadows, spacing steps and container widths are cleared, so only these exist: `rounded-lg`, `shadow-md`, `p-5` and `max-w-2xl` generate nothing.

### Radius

| Token | Value | For |
| --- | --- | --- |
| `--radius-button` | full pill | every button |
| `--radius-nav` | full pill | floating pills (the nav bar until 2026-11-17) |
| `--radius-chip` | full pill | status chips |
| `--radius-tag` | 6px | outlined tags ("Read off chart", "Misleading axis") |
| `--radius-input` | 10px | inputs |
| `--radius-mark` | full pill | claim marks (circles) |
| `--radius-mark-limit` | 7px | limit marks (rounded squares) |
| `--radius-chart` | 8px | the chart image |
| `--radius-highlight` | 10px | the band behind a list note while its mark is active |
| `--radius-link` | 4px | a link's focus ring (2026-11-17, `reading.md`) |

Focus rings follow each shape: `outline` takes the element's radius plus its offset. The only real nesting is the floating pill around its icon buttons, which is concentric as shown below.

### Elevation

There is only `--shadow-nav` (above), used through `FloatingPill`. Nothing else gets a shadow, inset shadow or drop shadow. *Superseded 2026-11-18: there is no shadow token; the pill's edge is `ring-1 ring-nav-edge` (below).*

### Lines

There is only `--line-hairline`, applied with `hairline` (`border-block-end`) under section headers and under each list item but the last in its list (2026-11-18, below), and with `hairline-above` (`border-block-start`) on top of the action bar. The list item that ends lowest on the page draws its line transparent (2026-11-18, below).

### Focus

One treatment, set globally on `:focus-visible`:

| Token | Value |
| --- | --- |
| `--focus-ring-width` | 2px |
| `--focus-ring-offset` | 2px |
| `--focus-ring-offset-mark` | 3px: list markers, so the ring clears their #181818 active edge |
| `--focus-ring-offset-pill` | 0: icon buttons in a floating pill, so the ring stays inside the pill's 4px inset (2026-11-17) |
| `--focus-ring-offset-chart-mark` | 5px: chart marks, which grow 1.15× when active. Fill the gap with `--color-mark` so the ring still reads over blue bars. |
| Color | `--color-focus` (sky, L 0.5 in light mode). Set as every element's `outline-color` at rest too, so a control that transitions its colors never fades its ring in (2026-11-17). |

### Spacing

The steps use Tailwind's own numbering (one unit is 4px, so `p-4` is 16px), but only the values Harbor 3 used exist:

| Step | 0 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 5 | 6 | 8 | 12 | 16 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| px | 0 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 18 | 20 | 24 | 32 | 48 | 64 |

Step `5` (20px) was added on 2026-11-18 for the action bar's padding (below), and step `8` (32px) the same day for the space under its buttons (below, "the action bar's bottom and the space under the header row"). (A 15px step, `3.75`, was added and removed again the same day: below, "the header's gaps beside the chart".)

Roles, to prefer over bare steps:

| Role | Value | For |
| --- | --- | --- |
| `gutter` | 24px, 16px under 640px | page side padding |
| `stack` | 16px | overline → headline → subheading. *Since 2026-11-18 the reading's header has its own role, `header` (below); `stack` keeps 16px for the home page and `/components`' header.* |
| `block` | 48px | the headline block → the chart |
| `section` | 64px | the chart → the explanations, and the page bottom |
| `column` | 48px | between the two explanation columns |
| `item` | 16px | a list item's top and bottom padding |
| `marker` | 14px | a mark → its note |
| `meta` | 10px | a note → its meta row, between meta items, under a section header |
| `inline` | 8px | small inline items: the action bar's buttons, wrapped meta lines |
| `control-x` | 14px | a primary or secondary button's side padding |
| `nav-top` | 12px | the header row from the top of the page |
| `pill-inset` | 4px | a floating pill around its icon buttons (was `nav-inset`, 6px, until 2026-11-17) |
| `highlight` | 10px | how far an active note's band bleeds past its text |
| `bar` | 20px | the action bar's padding above its buttons (2026-11-18, below; 16px until the same day, and under the buttons too until later that day) |
| `bar-end` | 32px, plus the safe area under 640px | the action bar's padding under its buttons (2026-11-18, below) |
| `control-action-x` | 16px | an action-size button's side padding (2026-11-17, `reading.md`) |
| `page-start` | 24px, 48px from 1024px | the header row → the page's first content (2026-11-17, `reading.md`; 48px from 640px until 2026-11-18, below) |

Sizes and widths:

| Token | Value |
| --- | --- |
| `nav-height` | 44px (the header row) |
| `pill-height` | 36px (a floating pill, since 2026-11-17) |
| `pill-control` | 28px (an icon button in a floating pill, since 2026-11-17) |
| `control` | 32px (buttons) |
| `control-action` | 38px (action-size buttons, the action bar; 2026-11-17, `reading.md`). From 640px only since 2026-11-18 |
| `control-action-phone` | 48px (action-size buttons under 640px; 2026-11-18, `reading.md`; first 44px the same day) |
| `input` | 36px |
| `tag` | 24px (tags and status chips) |
| `mark` | 26px |
| `hit` | 44px (a chart mark's invisible hit area on a touch screen; 2026-11-17, `reading.md`) |
| `max-w-page` | 1300px content column |
| `max-w-headline` | 900px |
| `max-w-lede` | 620px |
| `max-w-chart` | 560px |

## What was rounded or adjusted

- **Status chip padding.** Harbor 3 used 10px after the label and 7px before its icon. That isn't a step, so chips should use `meta` (10px) and `2` (8px) next to the icon.
- **Tag padding.** Harbor 3 used 9px; tags should use `meta` (10px).
- **Page bottom.** Harbor 3 had 160px, but only to clear the prototype's picker. The page bottom is `section` (64px).
- **Size names.** Sizes like the nav's height are named `nav-height`, `control` and so on, never the same as a width. Tailwind's `max-w-*` reads spacing names before container names, so a spacing token called `nav` made `max-w-nav` 44px wide.

## 2026-11-17: the record follows the code in three places

Writing `DESIGN.md` turned up three places where this record and the code disagreed. Adi chose the code each time, so the record above now says what the code does.

| What | The record said | The code does, and now the record too |
| --- | --- | --- |
| The text button's side padding | 14px, like every button | **10px** (`px-2.5`), as in Harbor 3 |
| The tag example | "Trap · dual axes" | **"Misleading axis"** |
| Where hairlines go | under section headers and between list items | under section headers and **under each list item, the last one included** |

- **The text button stays at 10px.** Widening it to 14px makes it 8px wider and shifts the nav's buttons. It uses the bare `2.5` step: there's no spacing role for it.
- **There's no "Trap · dual axes" tag.** Dual axes is covered by the `misleading-axis` limit tag. `Tag` has no trap kinds.
- **The last list item keeps its hairline**, as in the reading layout (Harbor 3 drew a line under every item). The list ends on a line, the same as every item in it. *Superseded 2026-11-18: the note that ends lowest on the page has no line (below).*

## 2026-11-17: the nav becomes a header row, the actions move to the bottom

Decided by Adi.

- **The nav is a plain header row.** No fill, no border, no shadow, no pill. The "ChartReader" wordmark sits at the content column's left edge and the theme switch (its three IconButtons in their pill) at the right. It lives in the content column (`max-w-page`, the gutter), 12px from the top (`nav-top`), 44px tall (`nav-height`), and scrolls with the page instead of staying fixed.
- **Why it scrolls:** a fixed bar covered focused controls when someone tabbed back up the page (WCAG 2.4.11; it was a gap in `docs/design/gaps.md` until then). In the page's flow, nothing covers them.
- **A logo slot** sits before the wordmark: a 24px box, 8px from it, empty until a logo exists. The row's height doesn't depend on it, so adding a logo moves only the wordmark.
- **The theme switch's pill is now the only elevated element.** FloatingPill's `bar` layout, its `layout` prop and `as="nav"` are deleted; it has one layout, a group.
- **The reading's actions moved to an action bar at the bottom** (`ActionBar`), under "What it shows" and "What it can't tell you". *As first built: "Copy reading as image" primary, "Read another chart" secondary. Superseded the same day: Copy is secondary and Read another chart a text button, with no primary on the reading (`reading.md`, "the action bar's buttons"), the code order matches the drawn order, and the line above the bar is gone (below).* No fill or box: 64px (`section`) of space, one hairline above it (`hairline-above`), 16px to the buttons. From 640px it's one row at the right edge, the secondary first and the primary last. Under 640px it's a full-width stack with the primary on top. Button gained `width` ("auto", "full", "full-on-phone") for it.
- **Tokens removed:** `nav-start` (the wordmark's inset in the pill), `max-w-nav` (545px) and `page-top` (104px). `main` started `pt-block` under the header row, which lands the headline at the same 104px (12 + 44 + 48). *Later the same day that became the `page-start` role, `pt-page-start`: 48px from 640px, 24px under it (`reading.md`, "the page top on phones").*
- **Kept, under their old names:** `nav-height`, `nav-inset`, `radius-nav`, `shadow-nav`, `nav-edge` and `nav-shadow` now serve the floating pills (and `nav-height` the header row). Renaming them is still open (`gaps.md`, the first open decision). (Later the same day the pill took its own size tokens; see below.)

What it costs: the header has no edge, so as the page scrolls, it scrolls away with it, and the reading's actions are only at the bottom. A person who wants to copy the reading scrolls past the notes to reach it. That's the order the reading asks them to go in anyway.

## 2026-11-17: a smaller theme switch, on its own size tokens

Decided by Adi from the `/test-screen` review panel, beside the larger 19px wordmark.

| | Was | Now |
| --- | --- | --- |
| Pill height | 44px (`nav-height`, shared with the header row) | **36px** (`pill-height`) |
| Icon buttons | 32px (`control`, shared with Button) | **28px** (`pill-control`) |
| Inset | 6px (`nav-inset`) | **4px** (`pill-inset`): (36 − 28) / 2 |
| Corners | 22 − 6 = 16 | **18 − 4 = 14**: still concentric |
| Icons | 14px | **12px** (`size-3`) |
| The switch's width | 116px | **100px** |

**Why** (as recorded; Adi to correct): at 44px the switch was as tall as the header row and outweighed the wordmark beside it. At 36px it reads as a control that sits in the row, not a second bar. The header row stays 44px (`nav-height`), with the pill centered in it.

**What holds.** Each button is still a 28px target, above WCAG's 24px. The icons are exactly centered in their buttons, and the gap between buttons stays 4px. FloatingPill now takes only IconButtons: a 32px Button doesn't fit a 36px pill with a 4px inset. `nav-inset` is gone. `radius-nav`, `shadow-nav`, `nav-edge` and `nav-shadow` still carry the nav's name (`gaps.md`, the first open decision).

**Not chosen:** 40/30 (inset 5, 13px icons), the smallest step down, and 38/28 (inset 5), the same buttons as the pick in a taller pill with more padding around them.

## Costs

- **The chart shows as a white block.** The Statista image has its own white background, so on the `#FAFAFA` page it reads as a white rectangle, and as a bright slab in dark mode. It's content, not a container, so it gets no frame to soften it. *Since 2026-11-18 a faint edge inside the image defines it against the near-white page (below).*
- **Fewer cues for grouping.** Without boxes, a group is only as clear as its spacing and its header's hairline. A dense screen (many claims, a long values table) will need the spacing roles held exactly, or sections run together.
- **A pale secondary button has almost no shape.** The pale-blue secondary pill is 1.17:1 against the page, so its label identifies it.
- **Floating pills are the exception.** They're the only controls with an edge (since 2026-11-18 the chart image has a faint one too, and the pill has no shadow). Each grouped control that earns a pill adds one more edge to a page that otherwise has none, so it's kept for controls that only make sense as a group. (Until 2026-11-17, content also scrolled under the fixed nav.)
- ~~**A white mark on a white chart area has no visible shape.**~~ Fixed 2026-11-17: the resting edge is ink at 60% (`docs/decisions/color.md`).

## 2026-11-17: no line above the action bar

Decided by Adi, from the Phase 1 review of `/test-screen` (`reading.md`). The last note already ends on its hairline, so the action bar's `hairline-above` drew a second rule 64px under it with nothing between: on a phone, two parallel lines; at 1440px, three rules at three heights (each column's last note, then the bar's full-width line). The bar now has no line and no padding above its buttons; `section` space alone separates it from the notes. The `hairline-above` utility is gone, and the hairline appears in only two places: under a section header and under each list item.

The cost: at 1440px the bar's buttons float at the right edge with no rule to sit on, 64px under the longer column.

*Superseded 2026-11-18: the bar has its line again, the full width of the window, and the double rule is avoided from the other side: the note that ends lowest loses its line (below).*

## 2026-11-18: where the notes end, and the action bar's line

Decided by Adi on `/test-screen`. The rest of that pass (the bar's button order, no fading marks) is in [reading](reading.md).

### The note that ends lowest has no line

Replaces "the last list item keeps its hairline" (2026-11-17, above): every list ended on a line.

*Superseded later the same day: the last note in each list has no line, at every width, and NoteColumns no longer measures (below, "no line under the last note in each list").*

- **Side by side** (from 900px), the last note of whichever column is taller has no line under it. The shorter column keeps its own: its line marks where it ends while the other column goes on. On the ferry reading that's limit E, "Riders and fares rose over the same years…", which ends 96px lower than claim 4 at 1440px.
- **If the columns end level** (within 1px), both last notes lose it.
- **Stacked** (below 900px), the last note of the last list loses it. The last note of the first list keeps its line: the next section's header follows it.
- **`NoteColumns`** does this (`src/components/ui/NoteColumns.tsx`). It owns the two-column grid that `/test-screen` used to write by hand (`max-w-lede`, `reading:grid-cols-2`, `gap-x-column`, `gap-y-block`) and measures where each column ends with a ResizeObserver, so a resize, a reflow or the fonts arriving re-measures it. Before it measures (the server's HTML), the last column's note is the one without a line, which is right whenever the columns are stacked, and on the ferry reading.
- **The line turns transparent; it isn't removed** (`in-data-open-end:last:border-b-transparent` on NoteItem). The note keeps its height, so nothing moves when the line changes columns.

Why (inferred by Claude; Adi gave no reason): with the action bar's line back (below), the lowest note's line would sit 48px above it with nothing between, a double rule.

### The action bar's line, edge to edge

Replaces "no line above the action bar" (2026-11-17, above).

- **A hairline on top of the action bar, the full width of the window**, outside the content column: `hairline-above`, the same `--line-hairline` in `line`. The utility is back, used only by ActionBar.
- **ActionBar now sets its own column.** Its outer box carries the line across the window; inside it the buttons sit in `max-w-page` with the gutter, as NavBar does. So it goes outside the content column, as the last thing in `main`, which now runs the full width with the content column inside it.

### The action bar's spacing

Replaces the 64px (`section`) above the bar and the 64px page bottom under it (`pb-section`).

| | Was | Now |
| --- | --- | --- |
| The notes → the bar's line | 64px (`section`), and no line | **48px** (`block`), on the content column's `pb-block` |
| The line → the buttons | (no line) | **16px** (`bar`) |
| The buttons → the page's end | 64px (`section`) | **16px** (`bar`) |
| The bar's height | | 71px: 1px line, 16 + 38 + 16 |

- **Why (Adi):** the bar had too much vertical space; it should look like a normal button bar, with modest, equal padding above and below the buttons.
- **A new spacing role, `bar`** (16px, step `4`), for the padding above and below the buttons, so it changes in one place.
- **48px to the line.** The lowest note ends with its own 16px of padding (`item`), so from the last line of text to the bar's line is 64px, the `section` space the bar had before. The shorter column's line sits higher, with its own note's space.
- On a phone the stack is 16px, Copy (38px), 8px, Read another chart (38px), 16px: 116px under the line.

*The padding became 20px later the same day (below, "The action bar's padding is 20px").*

## 2026-11-18: the action bar's padding is 20px

Decided by Adi from the `/test-screen` review panel (`?bar=`). Replaces 16px (`bar` on step `4`), set earlier the same day (above).

- **20px above and below the buttons**, inside the bar's full-width line. The `bar` role now points at a new spacing step, **`5` (20px)**.
- **Why:** more breathing room than 16px. 18px (step `4.5`) was compared beside it and 20px was picked over it.
- **The bar's height:** 79px from 640px (1px line, 20 + 38 + 20) and 125px stacked under 640px (1 + 20 + 38 + 8 + 38 + 20). The line is 0.5px on dense screens. *Under 640px the buttons became 44px on 2026-11-18 and 48px later that day, so the stack is 145px (1 + 20 + 48 + 8 + 48 + 20; `reading.md`).*
- **Unchanged:** the 48px (`block`) from the notes to the line, the buttons and their order.

| Preset | Step | Height, one row | Height, stacked |
| --- | --- | --- | --- |
| 16px (was) | `4` | 71px | 117px |
| 18px | `4.5` | 75px | 121px |
| **20px (chosen)** | **`5`, new** | **79px** | **125px** |
| 24px | `6` | 87px | 133px |
| 32px | none | 103px | 149px |
| 40px | none | 119px | 165px |

Not chosen: 16px, 18px, and 24, 32 and 40px. Only the 16 and 18 comparison is Adi's; nothing was recorded about the larger three, which (32 and 40) would also have needed new steps.

## 2026-11-18: a faint edge on the chart

Decided by Adi from the `/test-screen` review panel (`?stroke=`). Replaces "the chart image sits straight on the page with … no border, outline or frame" (above).

- **The chart image gets a 1px edge, drawn inside it:** `#181818` at 12%, a new color token, `chart-edge` (`oklch(0.209 0 0 / 0.12)`). It's an outline at the hairline's width (`--line-hairline`: 1px, 0.5px on dense screens), pulled inside the image's edge (`outline-offset` of minus that width) and following its 8px radius. ChartFigure draws it through the `chart-edge` utility, in the stacked layout and beside the header (`?hero=side`) alike.
- **Nothing moves.** Inside the image, it changes neither the chart's size nor the marks' places, and the marks draw over it.
- **The same in both modes,** like the chart marks: it's drawn on the chart image, which doesn't change with the theme. Following the theme would have turned ink near-white in dark mode (1.01 to 1.04:1, invisible on the chart) and the `line` token near-black (13.6:1, a hard rim).
- **Contrast:** 1.28:1 on the chart's white, 1.23:1 against the light page and 14.56:1 against the dark one (where it reads as the chart's own edge). Without it, the chart's white was 1.04:1 against the light page. The contrast test reports `chart-edge` on the chart's white and holds it at 1.28:1 in both modes.
- **Why:** a faint edge defines the chart against the near-white page.

| Preset | On the chart's white | Against the light page | Against the dark page |
| --- | --- | --- | --- |
| None (was) | – | – | – |
| The light-mode `line` | 1.35:1 | 1.29:1 | 13.83:1 |
| Ink 8% | 1.18:1 | 1.13:1 | 15.85:1 |
| **Ink 12% (chosen)** | **1.28:1** | **1.23:1** | **14.56:1** |
| Ink 16% | 1.40:1 | 1.34:1 | 13.34:1 |
| Ink 24% | 1.68:1 | 1.61:1 | 11.09:1 |

Not chosen: none, the `line` token, and ink at 8, 16 and 24%. No reasons were recorded for them.

## 2026-11-18: the pill is defined by its edge

Decided by Adi from the `/test-screen` review panel (`?edge=`, `?shadow=`). Replaces the floating pill's `shadow-nav`: a 1px ring (black at 6%, white at 16% in dark mode) and a `0 1px 2px` shadow at 4% (transparent in dark mode).

- **The ring is black at 5% in light mode** (`nav-edge`, `oklch(0 0 0 / 0.05)`): 1.12:1 against the page, computed and measured alike.
- **Dark mode keeps white at 16%:** 1.60:1 against the page computed, 1.61:1 measured. That keeps the contrast test's floor for the pill's dark ring, 1.5:1, which a proportional cut to 13% (1.45:1) would have broken.
- **No shadow, in either mode.** With no shadow the pill isn't elevated, so **nothing on the page is elevated now.** The pill is defined by its edge alone, drawn with `ring-1 ring-nav-edge` in FloatingPill.
- **Tokens removed:** `--shadow-nav` (nothing else used it, so no shadow token exists and `shadow-*` generates nothing) and `--color-nav-shadow`.
- **Why (Adi):** a softer, lighter edge than today's; dark mode stays at 16% to keep the 1.5:1 floor.

Each combination's outline against the page, light / dark: the strongest pixel of the edge or shadow, measured from the rendered page at 1×. The pill's fill alone is 1.04:1 in light mode and 1.09:1 in dark.

| Edge (dark) | No shadow | 0 1px 2px at 4% (was) | 0 1px 4px at 3% | 0 4px 16px at 5% |
| --- | --- | --- | --- | --- |
| 6% (16%), was | 1.14 / 1.61 | **1.22 / 1.61 (was)** | 1.19 / 1.61 | 1.23 / 1.61 |
| **5% (16%), chosen** | **1.12 / 1.61** | 1.20 / 1.61 | 1.16 / 1.61 | 1.21 / 1.61 |
| 4% (11%) | 1.09 / 1.35 | 1.16 / 1.35 | 1.13 / 1.35 | 1.17 / 1.35 |
| 3% (8%) | 1.07 / 1.23 | 1.14 / 1.23 | 1.11 / 1.23 | 1.15 / 1.23 |
| None | 1.00 / 1.00 | 1.06 / 1.00 | 1.03 / 1.00 | 1.07 / 1.00 |

In review, 5% was paired with white at 13% in dark mode (1.45:1); the decision keeps 16%, so the chosen row's dark values are the 16% edge's, measured with the 6% row (shadows were transparent in dark mode).

Not chosen: 6%, 4%, 3% and no edge; the 4% shadow, a softer `0 1px 4px` at 3% and a lifted `0 4px 16px` at 5%. Under about 1.1:1 the pill all but disappeared (no edge in either mode, and 4% or 3% with no shadow in light mode). A shadow drawn in black on the dark page would have reached 1.01:1 at most.

## 2026-11-18: the header's gaps, 12px and 14px

Decided by Adi from the `/test-screen` review panel (`?ohd=`, `?ohm=`, `?hsd=`, `?hsm=`, `?trim=`; in git at commit 0acbf80, removed after). Replaces the 16px (`stack`) between the overline, headline and subheading.

- **Overline → headline and headline → subheading: 12px each under 1024px** (phones and tablets, while the header stacks over the chart), **14px each from 1024px** (beside the chart). *Superseded later the same day: back to 16px from 1024px (below, "the header's gaps on desktop back to 16px"). Under 1024px stays 12px.*
- **The split is at `side`,** so the gaps change at the same width as the layout. The panel split each gap at 640px instead; the decision moved it to 1024px.
- **A new role, `header`:** `--spacing-header` is step `3` (12px) and switches to `3.5` (14px; *step `4`, 16px, since the change below*) at `side` (`@variant side` in the base layer, like `gutter` at `sm`). ReadingHeader uses `gap-header`. `stack` couldn't take the switch because the home page and `/components`' header also use it; they keep 16px.
- **Text-box trim stays off.** The header's lines keep their full line boxes.

**Visible gaps.** Measured from the baseline the browser laid one line on to the top of the next line's capitals (the baseline less the font's cap height), so each includes the space inside the two line boxes. That space is the half-leading and descent under one line, and the half-leading and the ascent over the next line's capitals. Line heights: the headline 1.40 under 640px and 1.30 from 640px, the subheading 1.75, the overline 1.40. The space is 10.7–13.0px overline → headline and 16.3–18.0px headline → subheading under 1024px (most at 639, where the headline is largest at 1.40), and 11.8–12.2 and 16.6–17.4px from 1024. The same at every preset and for any headline; light and dark identical.

| Gap as set | Under 1024: overline → headline | Under 1024: headline → subheading | From 1024: overline → headline | From 1024: headline → subheading |
| --- | --- | --- | --- | --- |
| 16px (was) | 26.7–29.0 | 32.3–34.0 | 27.8–28.2 | 32.6–33.4 |
| 14px | 24.7–27.0 | 30.3–32.0 | **25.8–26.2 (chosen)** | **30.6–31.4 (chosen)** |
| **12px** | **22.7–25.0 (chosen)** | **28.3–30.0 (chosen)** | 23.8–24.2 | 28.6–29.4 |
| 10px | 20.7–23.0 | 26.3–28.0 | 21.8–22.2 | 26.6–27.4 |
| 8px | 18.7–21.0 | 24.3–26.0 | 19.8–20.2 | 24.6–25.4 |
| 6px | 16.7–19.0 | 22.3–24.0 | 17.8–18.2 | 22.6–23.4 |

**What moves.**
- **Under 1024px the header is 8px shorter, and the chart and everything under it move up 8px,** at every width and for any headline.
- **From 1024px the header is 4px shorter.** The chart doesn't move: it starts level with the header's top (104px). The notes don't move either, because the chart stays taller than the header for both the ferry's headline and the median one.

Header height / where the chart starts, in px from the top of the page, was → now:

| Width | Ferry headline | Median headline (187 characters) |
| --- | --- | --- |
| 320 | 270.7 → 262.7 / 398.7 → 390.7 | 393.9 → 385.9 / 521.9 → 513.9 |
| 390 | 228 → 220 / 356 → 348 | 322.8 → 314.8 / 450.8 → 442.8 |
| 639 | 181.7 → 173.7 / 309.7 → 301.7 | 258.2 → 250.2 / 386.2 → 378.2 |
| 640 | 176.3 → 168.3 / 328.3 → 320.3 | 247.4 → 239.4 / 399.4 → 391.4 |
| 768 | 177.1 → 169.1 / 329.1 → 321.1 | 249 → 241 / 401 → 393 |
| 1023 | 114 → 106 / 266 → 258 | 187.7 → 179.7 / 339.7 → 331.7 |
| 1024, beside | 215.7 → 211.7 / 104 | 326.2 → 322.2 / 104 |
| 1264, beside | 180.4 → 176.4 / 104 | 293.3 → 289.3 / 104 |
| 1440, beside | 180.5 → 176.5 / 104 | 293.6 → 289.6 / 104 |

The headline's lines don't change at any width.

**Trimming was offered and not chosen.** The panel could trim the overline, headline and subheading to their capitals and baseline (`text-box: trim-both cap alphabetic`, as the wordmark is). Trimmed, the gap as set is the visible gap at every width (16 measured 15.9–16). The header would have been 41–43px shorter at 16px each, because it also loses about 4px above the overline and about 9px under the subheading. Under 1024 the chart would have moved up by the same amount, and from 1024 the overline's capitals would have started level with the chart's top edge. Not chosen because Firefox didn't support text-box trim at the time of the review: it ignores the rule and keeps the full line boxes, so its gaps would have run about 11–17px wider than in Chrome, Edge and Safari, and the header would differ by browser.

Not chosen: 16px (the old value), 14px under 1024px, 12px from 1024px, and 10, 8 and 6px; a split at 640px; trimming. No reasons were recorded beyond the trim's.

Why: Adi picked the values and gave no reason. Inferred by Claude, not stated by Adi: at 16px the visible gaps were 27–34px, nearly twice the token. 12px tightens the header into one block while it stacks over the chart. Beside the chart, 14px keeps a little more air in a header that runs up to six lines.

## 2026-11-18: the header's gaps on desktop back to 16px

Decided by Adi. Replaces the 14px from 1024px set earlier the same day (above).

- **From 1024px (beside the chart), overline → headline and headline → subheading are 16px each again.** That was the value before this morning's change, in place of the 14px that was tried.
- **Under 1024px they stay 12px.** Phones and tablets don't change.
- **In the tokens:** `--spacing-header` stays 12px (step `3`) and now switches to step `4` (16px) at `side`, in place of `3.5`. It's still its own role, apart from `stack`, because it's 12px under 1024px.
- **Visible gaps from 1024px:** 27.8–28.2px overline → headline and 32.6–33.4px headline → subheading, from the baseline to the top of the next line's capitals (were 25.8–26.2 and 30.6–31.4 at 14px).
- **What moves:** from 1024px the header is 4px taller than at 14px, the same height it was at 16px before. The chart still starts at 104px, level with the header's top, and the notes don't move, because the chart is still taller than the header for both the ferry's headline and the median one. Nothing under 1024px moves.

Header height in px, 14px → 16px (the chart at 104px throughout):

| Width | Ferry headline | Median headline (187 characters) |
| --- | --- | --- |
| 1023 (12px, unchanged) | 106 | 179.7 |
| 1024 | 211.7 → 215.7 | 322.2 → 326.2 |
| 1264 | 176.4 → 180.4 | 289.3 → 293.3 |
| 1440 | 176.5 → 180.5 | 289.6 → 293.6 |

Measured in light and dark, with the same results. The headline's lines don't change.

Not chosen: 14px from 1024px, which was tried earlier the same day. Why: Adi set it back and gave no reason.

## 2026-11-18: the header's gaps beside the chart: 15 and 16px

Decided by Adi from the `/test-screen` review panel (`?ohd=`, `?hsd=`; in git at commits 7d29670 and f61089d, removed after). Replaces the 16px from 1024px for overline → headline (above, "the header's gaps on desktop back to 16px").

*Superseded later the same day: overline → headline is back to 16px from 1024px, step `3.75` and the `overline` role are gone, and the header is one gap again (below, "the header's gaps beside the chart back to 16px").*

- **From 1024px (beside the chart): overline → headline 15px, headline → subheading 16px** (unchanged).
- **Under 1024px both stay 12px.** Tablets and phones don't change.
- **A new spacing step, `3.75` (15px).** The panel showed 15px as a preset that would need it; it's the first step off the 2px grid between 12 and 16.
- **Two roles now, not one:** `--spacing-overline` (overline → headline: step `3`, 12px, and `3.75`, 15px, from `side`) and `--spacing-header` (headline → subheading: step `3`, 12px, and `4`, 16px, from `side`). Both switch at `side` in the base layer. ReadingHeader drops `gap-header` for `mt-overline` on the headline and `mt-header` on the subheading. `stack` keeps 16px for the home page and `/components`' header.
- **Visible gaps from 1024px,** from one line's baseline to the top of the next line's capitals: **about 28px above the headline** (27.6 at 1024, 28.6 at 1264, 28.5 at 1440) and **about 33px below it** (33.2, 33.3, 33.4).
- **What moves:** from 1024px the header is 1px shorter (the ferry's 178 → 177px at 1024, the median headline's 323.8 → 322.8). The chart still starts level with the header's top (104px), and the notes don't move: the chart ends lower than the header at every preset, for the ferry's, the median and the 235-character headline. Nothing under 1024px moves.

**Presets compared,** each gap on its own, from 1024px only: 16 (then current), 15 (needing the new step), 14, 12, 10 and 8px. The visible gap at each, with the ferry's headline (px, at 1024 / 1264 / 1440):

| Gap as set | Overline → headline | Headline → subheading |
| --- | --- | --- |
| 16px | 28.6 / 29.6 / 29.5 | **33.2 / 33.3 / 33.4 (chosen)** |
| **15px** | **27.6 / 28.6 / 28.5 (chosen)** | 32.2 / 32.3 / 32.4 |
| 14px | 26.6 / 27.6 / 27.5 | 31.2 / 31.3 / 31.4 |
| 12px | 24.6 / 25.6 / 25.5 | 29.2 / 29.3 / 29.4 |
| 10px | 22.6 / 23.6 / 23.5 | 27.2 / 27.3 / 27.4 |
| 8px | 20.6 / 21.6 / 21.5 | 25.2 / 25.3 / 25.4 |

Not chosen: 16, 14, 12, 10 and 8px above the headline; 15, 14, 12, 10 and 8px below it. No reasons were recorded.

Why: Adi picked them and gave no reason. Inferred by Claude, not stated by Adi: a slightly tighter gap above the headline ties the overline to it, while the subheading keeps the larger gap under it.

## 2026-11-18: no line under the last note in each list

Decided by Adi. Replaces "the note that ends lowest has no line" (above).

- **The last note in each list has no hairline under it**, in "What it shows" and "What it can't tell you", at every width, side by side or stacked. Before, only the last note of the taller column lost its line (both, if level), and stacked only the last note of the last list.
- **A plain rule now:** `last:border-b-transparent` on NoteItem. The line still turns transparent rather than going away, so every note keeps the same height and nothing moves.
- **NoteColumns no longer measures.** Its ResizeObserver and the `data-open-end` it set existed only for the old rule, so they're gone. NoteColumns is the grid alone, and no longer a client component.
- **On the ferry reading:** claim 4, the last of "What it shows", loses its line at every width (it kept it before: "What it can't tell you" is the taller column side by side, and stacked it came first). Limit E had none and still has none. Nothing moves: each note, the notes' start and the action bar are where they were, at all nine widths checked (320 to 1440), in light and dark.
- **Stacked** (below 900px), "What it shows" now ends without a line; 48px below it comes the "What it can't tell you" header with its own line.

Why: Adi decided it and gave no reason. Inferred by Claude, not stated by Adi: one rule for every list is simpler than one that depends on which column ends lower, and a list doesn't need to end on a line when the next section's header or the action bar's line follows.

## 2026-11-18: the header's gaps beside the chart back to 16px

Decided by Adi. Replaces "the header's gaps beside the chart: 15 and 16px" (above): 15px above the headline was tried on desktop, and it's back to 16.

- **From 1024px: overline → headline 16px again,** and headline → subheading 16px, as before. **Under 1024px both stay 12px.**
- **Step `3.75` (15px) is removed.** A search of `src` found nothing else using it.
- **One gap role again.** With both gaps equal at every width, `--spacing-overline` is gone and `--spacing-header` covers overline → headline → subheading: 12px (step `3`), 16px (step `4`) from `side`. ReadingHeader is back to a single `gap-header` on its `header`, in place of `mt-overline` and `mt-header`. Nothing else needed the split.
- **The header renders as it did before the 15px change.** Measured at 1024, 1264 and 1440 against commit f61089d (the last commit before it, with today's type), the overline, headline and subheading sit at exactly the same positions, at every width from 320 to 1440, for the ferry's headline and the median one, in light and dark. Against commit ed408d0 (before the headline's type changed that day), the overline and both gaps match; the headline's height, and with it the subheading's position, differ only by those type changes (`type.md`). At 640 and 1023, tablets and phones are unchanged.
- **Visible gaps from 1024px,** baseline to the top of the next line's capitals: 28.6–29.6px above the headline and 33.2–33.4px below it, as before.

Not chosen: 15px above the headline, which was tried earlier the same day. Why: Adi set it back and gave no reason.

## 2026-11-18: the action bar's bottom and the space under the header row

Decided by Adi from the `/test-screen` review panel (`?barb=`, `?navm=`, `?navt=`, `?cover=`; in git at commit d1f1fa1, removed after).

### More space under the action bar's buttons

Replaces the 20px under the buttons ("the action bar's padding is 20px", above); the 20px above them stays.

- **32px under the buttons at every width**, 20px above. A new spacing step, **`8` (32px)**, and a new role, **`bar-end`**, which ActionBar uses as `pb-bar-end` (with `pt-bar` above); `bar` now means only the space above the buttons.
- **The bar is 91px tall from 640px** (1 + 20 + 38 + 32; was 79) **and 157px stacked under 640px** (1 + 20 + 48 + 8 + 48 + 32; was 145). The page is 12px longer at every width, before the change below.
- **On phones the device's safe area goes on top:** under 640px `bar-end` is `calc(32px + env(safe-area-inset-bottom))`, so on an iPhone the buttons keep their 32px above the home indicator (34px more in portrait). It only takes effect with `viewport-fit=cover`, which the page doesn't set: **cover stays off for now**, so `env()` is 0 and the bar is 157px on every phone. The rule is in place for when cover is turned on; that will also need the side insets in landscape.

| Under the buttons | Step | From 640px | Stacked under 640px | Stacked, + 34px inset (cover on) |
| --- | --- | --- | --- | --- |
| 20px (was) | `5` | 79 | 145 | 179 |
| 24px | `6` | 83 | 149 | 183 |
| **32px (chosen)** | **`8`, new** | **91** | **157** | **191** |
| 40px | none (would be `10`) | 99 | 165 | 199 |
| 48px | `12` | 107 | 173 | 207 |
| 64px | `16` | 123 | 189 | 223 |

Not chosen: 20px (the old one), 24, 40, 48 and 64px. No reasons were recorded.

### The header row → the overline: 24px on tablets

Replaces `page-start`'s 48px from 640px (2026-11-17, `reading.md`).

- **`page-start` is 24px on phones and tablets and 48px from 1024px.** It now switches at `side` (1024px), where the header goes beside the chart, instead of at `sm` (640px). Phones keep 24px; desktop keeps 48px.
- **From 640 to 1023px the overline moves up 24px**, from 104px to 80px from the top, the same as on a phone, and the headline, the chart and the notes move up with it. The visible gap from the bottom of the theme switch to the top of the overline's capitals is 32.6px (was 56.6), and 44px from the wordmark's baseline (was 68).
- With the bar's extra 12px, the tablet page ends 12px higher than before (`pb-block` and the bar sit under the notes); phones and desktop end 12px lower.

Measured at 640, 768 and 1023, in light and dark (px from the top, was → now):

| Width | Overline | Headline | Chart | Notes |
| --- | --- | --- | --- | --- |
| 640 | 104 → 80 | 133.2 → 109.2 | 315.4 → 291.4 | 810.2 → 786.2 |
| 768 | 104 → 80 | 133.2 → 109.2 | 317.6 → 293.6 | 812.5 → 788.5 |
| 1023 | 104 → 80 | 133.2 → 109.2 | 257.6 → 233.6 | 752.4 → 728.4 |

At 320, 390 and 639 (24px) and at 1024 and 1440 (48px) nothing in the header or above the notes moves.

**Presets compared:** under 640px 24 (then current), 20, 16, 12 and 8px; from 640 to 1023px 48 (then current), 40 and 32 (neither a spacing step), 24 and 16px. The visible gap from the theme switch is the setting plus 8.6px, and from the wordmark's baseline the setting plus 20px.

Not chosen: 20, 16, 12 and 8px on phones (24 stays); 48 (the old one), 40, 32 and 16px on tablets. No reasons were recorded.

Why: Adi picked them and gave no reason beyond the brief: on phones and tablets the space under the header row felt too big, and the bar's buttons sat close to the bottom of the page. Inferred by Claude, not stated by Adi: 24px on tablets matches phones, so the header starts at the same place under 1024px, and 48px stays only where the header sits beside the chart and shares its top with it.

## 2026-11-20: active marks are shaded, the one exception to "nothing is elevated"

Decided by Adi on `/proto/mark-gradient` (`docs/decisions/color.md`, 2026-11-20). An active mark's pastel is a soft top-to-bottom gradient, 0.02 lighter at the top and 0.02 darker at the bottom, which reads as lit from above.

**What it means for the rule:**
- **The exception:** only the active pair's two marks are shaded, so the pair you're on stands slightly forward. It's a deliberate exception, and Adi's choice.
- **What still holds:**
  - Nothing has a shadow; no shadow token exists.
  - Resting marks stay flat white.
  - The floating pill is still defined by its 1px edge alone.
  - Nothing else on the page is shaded or lifted.

## 2026-11-20: the dark pill ring at 12%, held to 1.2:1

Decided by Adi on `/proto/dark-tweaks` (`docs/decisions/color.md`, 2026-11-20). Light mode doesn't change.

**Why (Adi):** a quieter pill ring in dark mode.

**Chosen:** the floating pill's 1px ring (`nav-edge`) in dark mode is **white at 12%** (was 16%): 1.39:1 against the page, 1.52:1 against the pill's fill. The same review raised the whole-chart marker's dark stripes from 15% to 21% (`docs/decisions/color.md`).

**The floor drops from 1.5:1 to 1.2:1 against the page.** Every value below 16% failed 1.5:1.
- **The ring isn't what identifies the control.** The pill holds three icon buttons, and the selected one has its own filled background, so the 3:1 non-text rule doesn't apply to it.
- **But the ring still carries the pill.** The pill's fill alone is only 1.09:1 from the dark page.
- **1.2:1 matches the page's other faint edges.** It's about the light-mode chart edge (1.24:1), the faintest edge the page relies on to define a surface, and above the light-mode ring's 1.12:1.

**Compared:** 16% (1.60:1, was), 14% (1.49), 12% (1.39, chosen), 10% (1.30), 8% (1.22) and 6% (1.15). Only 6% fails the new floor.

**Not chosen:** 16%, 14%, 10%, 8% and 6%.

## 2026-11-20: the dark pill ring at 10%

**Why (Adi):** a still quieter ring, later the same day as the 12% above.

**Chosen:** the floating pill's ring (`nav-edge`) in dark mode is **white at 10%** (was 12%): **1.30:1 against the page**, 1.42:1 against the pill's fill. It stays above the 1.2:1 floor, for the reasons above. Light mode stays black at 5%. The values compared are in the 12% entry above; the color record is in `docs/decisions/color.md`.


## 2026-11-22: the questions page's spaces, the spotlight and the Loader

Decided by Adi on `/proto/spotlight` and `/proto/questions` (both deleted); the page is in [reading](reading.md).

- **The spotlight is drawn on the chart, not over the page.** A wash (white at 60%) over the rest of the chart and a 2px sky ring 6px outside the region with 8px corners, a white line either side, clipped to the chart's 8px corners. No popover, so nothing floats: the question sits in the page under the chart (the Stage direction; Anchored's floating popover would have been a new elevated surface).
- **The chart's edge goes over the wash** while a spotlight is up (`chart-edge-washed`, 10%), and the image's own edge is off, so the two don't stack ([color](color.md)).
- **Spacing.** The header row → the Back / stepper row: nothing on phones (Back's own 48px box gives the room), 24px from 640px; 65 to 177px when the group was centered in the window, which Adi replaced with top alignment. Stepper → chart 32px; chart → question 32px from 640px and 30px on phones, set so the visible gaps, measured from ink, are equal (35.6 and 36.1px; 34.3 and 35.0px). Heading → choices → best-guess sentence: 18px (`spacing-4.5`), picked from 16 to 28. Label → answer line in the Stepper: 4px (`spacing-1`).
- **`max-w-question`: 618px from 1024px** for the stepper, the chart and the question together, so their edges line up. 560px (`max-w-chart`) left room on a laptop; 620px (`max-w-lede`) scrolled by 1px at 1280 × 800 once the question's gaps were 18px.
- **`h-loader`: 96px**, the Loader's height, as tall as the pen it comes from; its width follows its viewBox (about 249px). Centered in the window under the header row while it shows.
- **The Stepper's lines borrow `rounded-chip`**, the full pill; there's no stepper radius.

## 2026-11-23: the drop box, a deliberate exception to "no containers"

Decided by Adi for the paste screen's Samples direction on `/proto/paste` (gaps.md item 12), from a reference he likes. Still a prototype: no component yet.

- **What it is:** the paste screen's file target, a large rounded area with a dashed edge holding an upload icon, "Drop a chart image here", the accepted formats and size, and the primary Choose file button. It's the one box on the page.
- **Why it's allowed:** it's a functional drop target, not a card. The edge tells you where a file goes and that the area takes one. It groups nothing and decorates nothing, so the rule's reason (an edge around a note competes with the chart's lines) doesn't apply: there's no chart on the screen yet.
- **Its look, as built:** a 1px dashed edge in `line`, the hairline gray (Adi, later on 2026-11-23: `control-edge`, the input's 3:1 gray it started with, was too strong; picked from `control-edge` at 3.54:1 on the light page and 6.72:1 on the dark, `on-disabled-quiet` at 1.82:1 and 2.20:1, `line` at 1.31:1 and 1.37:1, and the 10% chart edge at 1.23:1 and 1.00:1, invisible in dark mode; there's no `line-strong` token). The text, the icon and the button say what the box is for, so the edge only has to show where it is. No fill at rest (`surface` was tried on 2026-11-24 and reverted: below), and corners borrowed from `rounded-input` (10px). While an image is dragged over the window, the edge turns solid `focus` and the area takes `secondary`, the pale sky. A drop anywhere in the window lands in it.
- **What it isn't:** a pattern for anything else. No other group gets a box, dashed or not. A drop box elsewhere needs a decision of its own.
- **Open:** it borrows the input's radius and the secondary button's fill; a component (`DropBox`, say) would need its own radius token and a check of the drag-over fill against the page. The fill sits under ink text and the primary button.

## 2026-11-24: the drop box takes the `surface` fill

Decided by Adi on `/proto/paste`'s Samples direction, the day after the box itself (above).

- **The fill:** `surface`, the theme switch's background, at rest: white (L 1) on the light page (L 0.99), 1.03:1 from it, and L 0.12 in dark, a little under the page (L 0.185), 1.09:1. Same token, nothing new. While an image is dragged over the window it still takes `secondary` and a solid `focus` edge (5.82:1 on the light page, 10.04:1 on the dark), so the drag-over state reads by its edge, not by the change of fill.
- **The edge stays `line`** (1.35:1 on the light fill, 1.49:1 on the dark; it was 1.31 and 1.37:1 on the page). Three darker steps (L 0.88, 0.86, 0.84) were offered on the panel and not taken. The dash, 1px width and 10px corners are unchanged.
- **What's on it:** the upload icon and the formats line in `ink-muted` (5.51:1 light, 10.28:1 dark), the line in `ink` (17.72, 17.28:1), and Choose file, now a secondary Button, whose fill is 1.19:1 against the box (1.29:1 dark) and whose label is 6.24:1 on it (9.38:1 dark), so the button is carried by its words, as it was on the page. The illustration sits above the heading, on the page, not on the box.
- **`surface` has a second use.** It was the floating pills' surface only; the drop box is the second, recorded in `palette.ts`'s note (and so in `globals.css`), DESIGN.md and `design/color.md`. The pair `surface` on `page` and `line` on `surface` are in the contrast test (decorative).
- **It bends "no containers" further.** On 2026-11-23 the exception was an edge with no fill, a target drawn on the page. With a fill as well, the box looks like a card: a white panel in light, a slightly sunken well in dark. It's still the only box, it still groups nothing (it holds the one action the screen is for), and there's no chart on the screen for it to compete with, which is the rule's reason. Nothing is elevated: no shadow, and in dark mode it sits below the page, not above it.

**Reverted by Adi, 2026-11-24.** The drop box has no fill again: its dashed `line` edge on the page, as on 2026-11-23, so the exception is back to an edge with no fill, and it no longer looks like a card. `surface` is the floating pills' surface only again (`palette.ts`'s note, and so `globals.css`), and the `surface` on `page` and `line` on `surface` test pairs are gone. Drag-over is unchanged: the `secondary` fill and a solid `focus` edge. Reason: _(none given)_.

**Choose file on phones, options (Adi, 2026-11-25).** Its height under 640px is on the panel ("Choose file height, phone"), starting on today's 48px (Button's action size on phones). The steps are 44px (`hit`), 38px (`control-action`, the action size from 640px), 36px (`input`) and 32px (`control`, Button's default size). Later, 40px between 44 and 38 (Adi). No spacing token is 40px, so it's built from two, `spacing-8` plus `spacing-2` (32 + 8); picked, it would need a token of its own. The label stays 14px. 44, 40, 38 and 36 keep the action size's 16px side padding; 32 takes the default size's 14px. Under 44px, an invisible box the button's width and 44px tall takes the tap. From 640px it stays 38px. Computed in `choose-height.css` for now; the pick becomes a Button size.

**Choose file on phones: 38px, Adi's pick (2026-11-25).** Picked from the panel's 48, 44, 40, 38, 36 and 32px; the control is gone. 38px is the action size's height from 640px (`control-action`), so Choose file is 38px at every width. On phones an invisible box, the button's width and 44px tall (`hit`), takes the tap. The label stays 14px and the side padding 16px. It's set in the prototype only (`choose-height.css`, on the button inside a marked wrapper); Button is unchanged.

If the action size's phone height (`control-action-phone`, 48px, set on 2026-11-18) became 38px everywhere, these would change on phones:

- **The reading's action bar** (`ReadingView`, through `ActionBar`): Copy reading as image (secondary) and Read another chart (text), stacked full width.
- **The questions page** (`/test-questions`, `QuestionsFlow`): every answer choice (secondary, full width) and Skip (text, full width).
- **Back's arrow** (`size="icon"`, the same heights, square): 48 to 38px on phones. Its row is pulled left 18px so the arrow's tip lines up with "ChartReader", a number worked out for the 48px button, so the pull would need redoing. On a touch screen it already has a 44px hit circle.
- **`/components`**: the action and icon size cells and the action bar demo.
- **The prototype's copies** (`/proto/paste`): its questions page (choices, Skip, Back), Statement's Paste button, Slot's held Back arrow, and Choose file.

Each full-width action button would also need the 44px hit area Choose file has, since Button's action size has none. Not decided: Choose file alone is 38px for now.

## 2026-11-29: one filled button, named primary

Asked for by Adi. Button had three variants: `primary` (a deep sky fill with a white label), `secondary` (the pale blue fill with a sky label) and `text`. Every Button on every screen was secondary or text: the reading's Download, the questions page's choices, Choose file on the paste screen, Back, Skip and Read another chart. The old primary appeared only on the `/components` review page (each Button use, by variant, is listed in the commit's report). So:

- **The old primary is gone,** its classes and its four color tokens (`color.md`, same day).
- **`secondary` is now `primary`, the default.** Its look doesn't change; every `variant="secondary"` dropped its variant. The variants are `primary` and `text`.
- **What moved onto it from the old primary:** the `loading` state (the Spinner, `aria-busy`, clicks ignored, `cursor-progress`), still primary only. So Download and the choices can now take it, which closes the "loading only on a button no screen uses" half of gaps 15 and 38; nothing uses it yet. The default variant, the padding (14px, 16px at the action size), the disabled fill and the pressed scale were the same for both and are unchanged.
- **The rule changes with it.** "At most one primary per view; the reading has none" was about the deep-sky button. The pale primary was always allowed several to a view (the questions page's choices), so the rule now says which actions take it (choices, Choose file, Download) and which are text (ways out). No button on any screen is a solid fill: the chart is the only color (principle 1).

## 2026-11-29: `/system` replaces `/components`

Asked for by Adi, modeled on Triage Desk's `/system` (adi-ac/triage-desk, `app/system`): one page for the design system, a header with a row of section links, then one section each with its source files named under its title.

- **Its sections:** Principles (DESIGN.md), Color (every token, light and dark side by side, in four groups, and every contrast pair from `palette.ts` with its WCAG ratio and APCA Lc), Type (every role with its size, line height, tracking, weight and note), Space (the 4px scale, the named roles, the widths), Surfaces (radii and the four edges), Statuses and marks (Mark, ChartFigure with NoteList, StatusChip, Tag: where Triage Desk has its trust signals) and Components (everything else in `src/components/ui`, in every variant and state, as `/components` had them).
- **Read from the source.** The type, spacing, radius and width tokens and their comments are parsed from `globals.css`, the principles from DESIGN.md and the colors from `palette.ts`, at build time (`src/app/system/source.ts`), so the page can't drift from them. The page is static.
- **Built from the app's own parts:** NavBar, ThemeToggle, Overline, SectionHeader, Link and the tokens. No new component and no CSS module (Triage Desk has one); source file names are in the caption face, not mono (mono is for overlines only).
- **`/components` is removed,** with no redirect: it was noindex and unlinked, so no visitor reaches it by a link. Its sample chart moved to `src/app/test-screen/sample-chart.svg`. `/system` is noindex and unlinked too.

### 2026-12-06: The hand cursor on every button

Adi asked for the hand pointer on buttons with a mouse or trackpad. Tailwind's base resets a `button` to the arrow, so until now only a few controls had the hand, each by its own `cursor-pointer` (chart marks, note markers, the mark pager, the drop box, the sample tiles); the header's theme switch, the action bar's buttons, Back and Next, and the view toggle showed the arrow. Now one rule in the base layer gives every enabled `button` and `role="button"` the hand. A disabled button keeps `not-allowed` (Button, IconButton) and a loading Button keeps `progress`: they're utilities, which win over the base layer. Links already had the hand. A touch screen has no cursor, so phones and tablets are unchanged. Checked at 1280px: all 13 buttons on the paste screen and all 23 on a reading show the hand.

### 2026-12-14: The action bar's hairline is drawn, not a border

On iOS Safari, the line on top of the reading's action bar was missing on one reading (BLS productivity), in light mode, while it showed on the others (Adi's screenshots). Chrome at the same size drew it everywhere, and nothing covered it, so the likely cause is Safari dropping a half-pixel border whose top falls between screen pixels, which depends on the height of the content above. `hairline-above` now keeps its border, transparent, so the layout doesn't move, and draws the line over it: a 1px line scaled to the hairline's width (`--line-hairline-scale`), which the browser blends across the pixels it straddles rather than dropping. The walkthrough's pager bar uses the same utility; from 640px it's still sticky. The notes' hairlines (`hairline`) are unchanged.
