# Surfaces, radii, spacing and widths

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/surfaces.md](../decisions/surfaces.md).

Tailwind's default radii, shadows, spacing steps and container widths are cleared. `rounded-lg`, `shadow-md`, `p-5` and `max-w-2xl` generate nothing, silently. Only the tokens below exist.

## Surfaces

- **No containers.** No card fills, no borders around groups, no shadows. To group things, use a spacing role. If the group needs a name, give it a SectionHeader. The one exception is the paste screen's drop box: a functional drop target with a dashed `line` edge and no fill, not a card (2026-11-23, [decisions/surfaces.md](../decisions/surfaces.md)). It's still a prototype on `/proto/paste`; don't draw another.
- **Elevation:** none. No shadow token exists (since 2026-11-18), so `shadow-*` generates nothing. `FloatingPill` is defined by its 1px edge alone (`ring-1 ring-nav-edge`). Never write `drop-shadow-*` or `ring-*` to lift something. The one exception is the active mark's shading, which `Mark` draws (2026-11-20).
- **Lines:** the `hairline` utility draws `--line-hairline` (1px, or 0.5px on dense screens) in `line` under an element, and `hairline-above` draws it on top (as a drawn line over a transparent border since 2026-12-14, so iOS Safari can't drop it). They appear only under a SectionHeader, under each NoteItem but the last in its list (NoteItem turns that one transparent) and on top of the ActionBar, the full width of the window. Those components draw them. Don't add one yourself. A Tag's outline and an input's edge belong to those components.
- **The page** is `#FCFCFD` in light mode (2026-12-13; `#FCFCFC` from 2026-11-20, `#FAFAFA` before). The white surfaces on it are only 1.03:1 from it, so each is carried by its edge: the chart image by `chart-edge`, the theme pill by its 1px ring, the list markers by their 60% edge. Never take one of those edges away.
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
| `rounded-chip` | full pill | status chips, and the Stepper's lines (borrowed: the stepper has no radius of its own) |
| `rounded-tag` | 6px | outlined tags |
| `rounded-input` | 10px | text inputs |
| `rounded-mark` | full pill | claim marks (circles) |
| `rounded-mark-limit` | 7px | limit marks (rounded squares) |
| `rounded-chart` | 8px | the chart image |
| `rounded-highlight` | 10px | the band behind an active note |
| `rounded-link` | 4px | a link's focus ring (Link) |

`rounded-full` still compiles. Don't use it: pick the role, so a change to a role reaches every use.

## Spacing

Steps use Tailwind's numbering (one unit is 4px), but only these exist: `0`, `1` (4px), `1.5` (6px), `2` (8px), `2.5` (10px), `3` (12px), `3.5` (14px), `4` (16px), `4.5` (18px), `5` (20px), `6` (24px), `8` (32px), `9` (36px, since 2026-12-03, for `paste-start`), `12` (48px), `16` (64px).

In a screen, use the roles. Bare steps are for small gaps inside a group, such as between an icon and its words.

| Role | Value | For |
| --- | --- | --- |
| `gutter` | 24px, 16px under 640px | the page's side padding |
| `stack` | 16px | a stack of headings and text off the reading: the paste screen, `/system`'s header |
| `header` | 12px, 16px from 1024px | overline → headline → subheading, in ReadingHeader (`gap-header`). It switches at `side`, with the layout (2026-11-18, `decisions/surfaces.md`) |
| `block` | 48px | the headline block → the chart |
| `section` | 64px | the chart → the explanations, and the page bottom |
| `column` | 48px | between "What it shows" and "What it can't tell you" |
| `item` | 16px | a list item's top and bottom padding (NoteItem) |
| `marker` | 14px | a mark → its note (NoteItem) |
| `meta` | 10px | a note → its meta row, between meta items, under a section header |
| `inline` | 8px | small inline items: wrapped meta lines, the ActionBar's buttons |
| `bar` | 20px | the ActionBar's padding above its buttons, inside its top line (ActionBar) |
| `pager-end` | 12px, plus `env(safe-area-inset-bottom)` | under the Walkthrough's pager in its phone bar (a prototype, 2026-12-02). The safe area is 0 until the page sets `viewport-fit=cover` |
| `bar-end` | 32px, plus `env(safe-area-inset-bottom)` under 640px | the ActionBar's padding under its buttons (ActionBar). The safe area is 0 until the page sets `viewport-fit=cover`, which it doesn't (2026-11-18) |
| `control-x` | 14px | a primary button's side padding at the default size (Button) |
| `control-action-x` | 16px | an action-size button's side padding, every variant (Button `size="action"`) |
| `page-start` | 24px, 48px from 1024px | the header row → the page's first content (`pt-page-start` on `main`). It switches at `side` (2026-11-18; 48px from 640px before) |
| `paste-start` | 32px (`spacing-8`) on phones, 24px (`page-start`) on tablets, 36px (`spacing-9`) from 1024px | the header row → the paste screen's illustration (`pt-paste-start`), a little higher than the other screens from 1024px (Adi, 2026-12-03), and a little lower on phones (Adi, 2026-12-04). Only the paste screen uses it; every other screen keeps `page-start` |
| `samples-start` | 48px (`block`), 43px on phones | the drop box → "Try a sample" on the paste screen (`mt-samples-start`). On a phone "Try a sample"'s capitals start 48px under the box, as the lede ends 48px above it (Adi, 2026-12-04). Tablets and desktops keep `block` |
| `drop-start` | 48px (`block`), 39px on phones | the paste screen's lede → the drop box (`mt-drop-start`): on a phone the lede's last line ends 48px above the box, as "Try a sample" starts 48px under it (Adi, 2026-12-04) |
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
| `control-action` | 38px | buttons at the action size, the action bar, from 640px (`sm:h-control-action`, inside Button) |
| `control-action-phone` | 48px | buttons at the action size under 640px, where the action bar stacks them full width (`h-control-action-phone`, inside Button; 2026-11-18) |
| `input` | 36px | text inputs |
| `tag` | 24px | tags and status chips |
| `mark` | 26px | claim and limit marks |
| `hit` | 44px | the invisible hit area on a touch screen of a chart mark (ChartMark) and of a 38px icon Button (`size="icon"`) |
| `loader` | 96px | the Loader's height (`h-loader`), as tall as the pen it comes from (2026-11-23) |

## Widths

| Utility | Value | For |
| --- | --- | --- |
| `max-w-page` | 1300px | the content column (`main`) |
| `max-w-headline` | 900px | the headline |
| `max-w-lede` | 620px | the subheading off the reading (ReadingHeader `stacked`), paragraphs, a form. Not the reading's header, which spans the content width under 1024px and fills the left column beside the chart (2026-11-18), nor its notes: below 900px they run the full width (2026-11-18) |
| `max-w-question` | 618px | the questions page's column from 1024px: the stepper, the chart and the question (`side:max-w-question`; 560px, `max-w-chart`, below). 620px scrolled by 1px at 1280 × 800 with the question block's 18px gaps (2026-11-22, `decisions/surfaces.md`) |
| `max-w-failure` | 448px | a failed read's message in the drop box (`DropMessage` `kind="read"`), from 640px (`sm:max-w-failure`; phones keep `max-w-lede`). A refused file's message (`kind="file"`) is `max-w-lede` at every width (Adi, 2026-11-27). Adi's pick from 620px (`lede`), 560px (`chart`) and 448px, 2026-11-27 (`decisions/reading.md`): the long can't-read message runs three lines of about 69, 63 and 37 characters, against two of 93 and 76 at 620px and a one-word third line at 560px |
| `max-w-chart` | 560px | the chart (ChartFigure), stacked; beside the header from 1024px it fills the right column instead, 464px at 1024 up to 602px from 1300 (`layout="side"`, `side:max-w-none`) |

`max-w-*` reads spacing names before width names. That's why sizes are named `nav-height` and `control`, never the same as a width, and why `max-w-control` is 32px, not a width. Don't name a new size after a width.

Container-query variants (`@sm:`, `@md:`) don't exist, because the container names hold these widths.

## Breakpoints

Tailwind's default breakpoints are still on. The system uses two of them and adds two:

| Breakpoint | Width | What changes |
| --- | --- | --- |
| `sm` | 640px | `gutter` goes from 16px to 24px, the ActionBar goes from a full-width stack to a row, and action-size buttons from 48px to 38px |
| `md` | 768px | form fields go from 16px to `text-ui` (14px) |
| `reading` | 900px | "What it shows" and "What it can't tell you" go side by side (`reading:grid-cols-2`, in NoteColumns), and below it they run the full width as one column (the 620px cap went on 2026-11-18). A token, `--breakpoint-reading`, added 2026-11-17 (`decisions/reading.md`). |
| `side` | 1024px | the reading's header and chart go side by side, in the notes' two columns: the chart fills the right column, and the header's text fills the left one (`layout="side"` on ChartFigure and ReadingHeader), the header's gaps go from 12px to 16px (`header`), and `page-start` from 24px to 48px. A token, `--breakpoint-side`, added 2026-11-18 in place of Tailwind's `xl` (1280px) (`decisions/reading.md`). |

Don't write an arbitrary breakpoint (`min-[900px]:`). Use `reading:` for the reading's two columns and `side:` for the header beside the chart, and ask before adding another.

## Layers

Nothing is layered: the NavBar scrolls with the page, so nothing is fixed. (A prototype review panel may use `z-10` while it exists; none does now.) If something seems to need a `z-*`, ask first.
