# Surfaces, radii, spacing and widths

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/surfaces.md](../decisions/surfaces.md).

Tailwind's default radii, shadows, spacing steps and container widths are cleared. `rounded-lg`, `shadow-md`, `p-5` and `max-w-2xl` generate nothing, silently. Only the tokens below exist.

## Surfaces

- **No containers.** No card fills, no borders around groups, no shadows. To group things, use a spacing role. If the group needs a name, give it a SectionHeader.
- **Elevation:** `shadow-nav` is the only shadow, used only by `FloatingPill`. Never write `shadow-*`, `drop-shadow-*` or `ring-*` to lift something.
- **Lines:** the `hairline` utility draws `--line-hairline` (1px, or 0.5px on dense screens) in `line` under an element, and `hairline-above` draws it on top. They appear only under a SectionHeader, under each NoteItem (but the one that ends lowest on the page, which NoteColumns turns transparent) and on top of the ActionBar, the full width of the window. Those components draw them. Don't add one yourself. A Tag's outline and an input's edge belong to those components.
- **The chart image** sits on the page with `rounded-chart` and a faint edge drawn inside it (`chart-edge`, `#181818` at 12%), and no frame, padding or shadow. ChartFigure does this.

```tsx
// Correct: space and a header separate the sections
<section aria-labelledby="shows" className="min-w-0">
  <SectionHeader id="shows" title="What it shows" count="4 claims" />
  <NoteList kind="claim" aria-labelledby="shows">…</NoteList>
</section>

// Incorrect: a card around a section
<section className="rounded-input border border-line bg-surface p-6">…</section>
```

## Radii

All are applied inside components. A screen rarely needs one.

| Utility | Value | For |
| --- | --- | --- |
| `rounded-button` | full pill | every button (Button, IconButton) |
| `rounded-nav` | full pill | floating pills (the name predates the header row) |
| `rounded-chip` | full pill | status chips |
| `rounded-tag` | 6px | outlined tags |
| `rounded-input` | 10px | text inputs |
| `rounded-mark` | full pill | claim marks (circles) |
| `rounded-mark-limit` | 7px | limit marks (rounded squares) |
| `rounded-chart` | 8px | the chart image |
| `rounded-highlight` | 10px | the band behind an active note |
| `rounded-link` | 4px | a link's focus ring (Link) |

`rounded-full` still compiles. Don't use it: pick the role, so a change to a role reaches every use.

## Spacing

Steps use Tailwind's numbering (one unit is 4px), but only these exist: `0`, `1` (4px), `1.5` (6px), `2` (8px), `2.5` (10px), `3` (12px), `3.5` (14px), `4` (16px), `4.5` (18px), `5` (20px), `6` (24px), `12` (48px), `16` (64px).

In a screen, use the roles. Bare steps are for small gaps inside a group, such as between an icon and its words.

| Role | Value | For |
| --- | --- | --- |
| `gutter` | 24px, 16px under 640px | the page's side padding |
| `stack` | 16px | overline → headline → subheading |
| `block` | 48px | the headline block → the chart |
| `section` | 64px | the chart → the explanations, and the page bottom |
| `column` | 48px | between "What it shows" and "What it can't tell you" |
| `item` | 16px | a list item's top and bottom padding (NoteItem) |
| `marker` | 14px | a mark → its note (NoteItem) |
| `meta` | 10px | a note → its meta row, between meta items, under a section header |
| `inline` | 8px | small inline items: wrapped meta lines, the ActionBar's buttons |
| `bar` | 20px | the ActionBar's padding above and below its buttons, inside its top line (ActionBar) |
| `control-x` | 14px | a primary or secondary button's side padding at the default size (Button) |
| `control-action-x` | 16px | an action-size button's side padding, every variant (Button `size="action"`) |
| `page-start` | 48px, 24px under 640px | the header row → the page's first content (`pt-page-start` on `main`) |
| `nav-top` | 12px | the header row (NavBar) from the top of the page |
| `pill-inset` | 4px | a floating pill around its icon buttons |
| `highlight` | 10px | how far the active note's band reaches past its text |

## Sizes

| Token | Value | For |
| --- | --- | --- |
| `nav-height` | 44px | the header row's height (NavBar) |
| `pill-height` | 36px | a floating pill's height |
| `pill-control` | 28px | an icon button in a floating pill (`size-pill-control`) |
| `control` | 32px | buttons at the default size (`h-control`) |
| `control-action` | 38px | buttons at the action size, the action bar (`h-control-action`) |
| `input` | 36px | text inputs |
| `tag` | 24px | tags and status chips |
| `mark` | 26px | claim and limit marks |
| `hit` | 44px | a chart mark's invisible hit area on a touch screen (ChartMark) |

## Widths

| Utility | Value | For |
| --- | --- | --- |
| `max-w-page` | 1300px | the content column (`main`) |
| `max-w-headline` | 900px | the headline |
| `max-w-lede` | 620px | the subheading, paragraphs, a form; the reading's notes and action bar below 900px |
| `max-w-chart` | 560px | the chart (ChartFigure) |
| `max-w-lede-side` | 480px | only the `/test-screen?hero=side` option, under review: the subheading beside the chart ([gaps](gaps.md)). Declared `@theme static`, so its variable exists before any utility uses it. |

`max-w-*` reads spacing names before width names. That's why sizes are named `nav-height` and `control`, never the same as a width, and why `max-w-control` is 32px, not a width. Don't name a new size after a width.

Container-query variants (`@sm:`, `@md:`) don't exist, because the container names hold these widths.

## Breakpoints

Tailwind's default breakpoints are still on. The system uses two of them and adds one; a third, `xl`, is used only by an option under review:

| Breakpoint | Width | What changes |
| --- | --- | --- |
| `sm` | 640px | `gutter` goes from 16px to 24px, `page-start` from 24px to 48px, and the ActionBar goes from a full-width stack to a row |
| `md` | 768px | form fields go from 16px to `text-ui` (14px) |
| `reading` | 900px | "What it shows" and "What it can't tell you" go side by side (`reading:grid-cols-2`, in NoteColumns), and the notes lose their 620px cap (`max-w-lede reading:max-w-none`). A token, `--breakpoint-reading`, added 2026-11-17 (`decisions/reading.md`). |
| `xl` | 1280px | Only on `/test-screen?hero=side`, an option under review: the header and the chart go side by side ([gaps](gaps.md)). Nothing decided uses it. |

Don't write an arbitrary breakpoint (`min-[900px]:`). Use `reading:` for the reading's two columns, and ask before adding another.

## Layers

Nothing is layered: the NavBar scrolls with the page, so nothing is fixed. (A prototype review panel may use `z-10` while it exists.) If something seems to need a `z-*`, ask first.
