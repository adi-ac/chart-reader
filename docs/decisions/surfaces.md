# Surfaces and spacing

Decided 2026-11-17 by Adi, from Harbor 3 on `/proto/color` (`?v=7`). This is the last token step after type (`docs/decisions/type.md`) and color (`docs/decisions/color.md`). The prototype is deleted; it's in git history at commit 89e32ab.

## What we chose: nothing is boxed

- **No containers.** There are no card fills, no borders around groups and no shadows. Space separates the sections: 48px from the headline block to the chart, 64px from the chart to the explanations, and 48px between the two explanation columns.
- **One hairline**, `--line-hairline`, in the `line` color. It sits only under a section header ("What it shows", with its count) and under each list item, the last one included, as in the reading layout. It's 1px, or 0.5px on dense screens, and draws through the `hairline` utility.
- **Every button is a full pill.** Primary, secondary and text buttons all use `rounded-button` and are 32px tall. Primary and secondary buttons have 14px side padding (`control-x`); the text button has 10px (see below).
- **The chart image sits straight on the page** with an 8px radius (`rounded-chart`) and no border, outline or frame.
- **Floating pills are the only elevated elements.** The nav bar is one: a white, fully rounded bar, 545 × 44px, 12px from the top of the window, staying put as the page scrolls. Since 2026-11-17, grouped controls such as the theme switch are the other (below).

**Why.** In Adi's words: "Harbor 2 felt cluttered because of the explicit surface elevations; Harbor and the reading layout breathe because nothing is boxed." A reading is a chart plus its notes. Every box drawn around a note adds an edge that competes with the chart's own lines, so the page uses space instead.

## The nav bar's exception

The nav floats over scrolling content, so without some edge it would vanish into whatever passes under it. It gets the least that keeps it readable. That's `--shadow-nav`, the only shadow token:

| Mode | `--shadow-nav` |
| --- | --- |
| Light | a 1px ring at 6% black (`--color-nav-edge`) and a `0 1px 2px` shadow at 4% black (`--color-nav-shadow`) |
| Dark | a 1px ring at 16% white (8% until 2026-11-17); the shadow's color is fully transparent, because a shadow doesn't show on a dark page |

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
| `--radius-nav` | full pill | the nav bar |
| `--radius-chip` | full pill | status chips |
| `--radius-tag` | 6px | outlined tags ("Read off chart", "Misleading axis") |
| `--radius-input` | 10px | inputs |
| `--radius-mark` | full pill | claim marks (circles) |
| `--radius-mark-limit` | 7px | limit marks (rounded squares) |
| `--radius-chart` | 8px | the chart image |
| `--radius-highlight` | 10px | the band behind a list note while its mark is active |

Focus rings follow each shape: `outline` takes the element's radius plus its offset. The only real nesting is the nav around its buttons, which is concentric as shown above.

### Elevation

There is only `--shadow-nav` (above), used through `FloatingPill`. Nothing else gets a shadow, inset shadow or drop shadow.

### Lines

There is only `--line-hairline`, applied with `hairline` (`border-block-end`), and only under section headers and under each list item, the last one included.

### Focus

One treatment, set globally on `:focus-visible`:

| Token | Value |
| --- | --- |
| `--focus-ring-width` | 2px |
| `--focus-ring-offset` | 2px |
| `--focus-ring-offset-mark` | 3px: list markers, so the ring clears their #181818 active edge |
| `--focus-ring-offset-chart-mark` | 5px: chart marks, which grow 1.15× when active. Fill the gap with `--color-mark` so the ring still reads over blue bars. |
| Color | `--color-focus` (sky, L 0.5 in light mode) |

### Spacing

The steps use Tailwind's own numbering (one unit is 4px, so `p-4` is 16px), but only the values Harbor 3 used exist:

| Step | 0 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 4.5 | 6 | 12 | 16 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| px | 0 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 18 | 24 | 48 | 64 |

Roles, to prefer over bare steps:

| Role | Value | For |
| --- | --- | --- |
| `gutter` | 24px, 16px under 640px | page side padding |
| `stack` | 16px | overline → headline → subheading |
| `block` | 48px | the headline block → the chart |
| `section` | 64px | the chart → the explanations, and the page bottom |
| `column` | 48px | between the two explanation columns |
| `item` | 16px | a list item's top and bottom padding |
| `marker` | 14px | a mark → its note |
| `meta` | 10px | a note → its meta row, between meta items, under a section header |
| `inline` | 8px | small inline items: nav actions, wrapped meta lines |
| `control-x` | 14px | a primary or secondary button's side padding |
| `nav-top` | 12px | the nav bar from the top of the window |
| `nav-inset` | 6px | the nav around its buttons |
| `nav-start` | 18px | the wordmark's inset |
| `highlight` | 10px | how far an active note's band bleeds past its text |
| `page-top` | 104px | `nav-top` + the nav's height + `block` |

Sizes and widths:

| Token | Value |
| --- | --- |
| `nav-height` | 44px |
| `control` | 32px (buttons) |
| `input` | 36px |
| `tag` | 24px (tags and status chips) |
| `mark` | 26px |
| `max-w-page` | 1300px content column |
| `max-w-headline` | 900px |
| `max-w-lede` | 620px |
| `max-w-chart` | 560px |
| `max-w-nav` | 545px |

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
- **The last list item keeps its hairline**, as in the reading layout (Harbor 3 drew a line under every item). The list ends on a line, the same as every item in it.

## Costs

- **The chart shows as a white block.** The Statista image has its own white background, so on the `#FAFAFA` page it reads as a white rectangle, and as a bright slab in dark mode. It's content, not a container, so it gets no frame to soften it.
- **Fewer cues for grouping.** Without boxes, a group is only as clear as its spacing and its header's hairline. A dense screen (many claims, a long values table) will need the spacing roles held exactly, or sections run together.
- **A pale secondary button has almost no shape.** The pale-blue secondary pill is 1.17:1 against the page, so its label identifies it.
- **Floating pills are the exception.** They're the only things with an edge. Content scrolls under the nav, which costs a little clarity at the top of the page, and each grouped control that earns a pill adds one more edge to a page that otherwise has none, so it's kept for controls that only make sense as a group.
- **A white mark on a white chart area has no visible shape**, only its numeral (`docs/decisions/color.md`).
