# Surfaces, radii, spacing and widths

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/surfaces.md](../decisions/surfaces.md).

Tailwind's default radii, shadows, spacing steps and container widths are cleared. `rounded-lg`, `shadow-md`, `p-5` and `max-w-2xl` generate nothing, silently. Only the tokens below exist.

## Surfaces

- **No containers.** No card fills, no borders around groups, no shadows. To group things, use a spacing role. If the group needs a name, give it a SectionHeader.
- **Elevation:** `shadow-nav` is the only shadow, used only by `FloatingPill`. Never write `shadow-*`, `drop-shadow-*` or `ring-*` to lift something.
- **Lines:** the `hairline` utility draws `--line-hairline` (1px, or 0.5px on dense screens) in `line`. It appears only under a SectionHeader and under each NoteItem, and both components draw it. Don't add it yourself. A Tag's outline and an input's edge belong to those components.
- **The chart image** sits on the page with `rounded-chart` and no border, outline or frame. ChartFigure does this.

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
| `rounded-nav` | full pill | floating pills |
| `rounded-chip` | full pill | status chips |
| `rounded-tag` | 6px | outlined tags |
| `rounded-input` | 10px | text inputs |
| `rounded-mark` | full pill | claim marks (circles) |
| `rounded-mark-limit` | 7px | limit marks (rounded squares) |
| `rounded-chart` | 8px | the chart image |
| `rounded-highlight` | 10px | the band behind an active note |

`rounded-full` still compiles. Don't use it: pick the role, so a change to a role reaches every use.

## Spacing

Steps use Tailwind's numbering (one unit is 4px), but only these exist: `0`, `1` (4px), `1.5` (6px), `2` (8px), `2.5` (10px), `3` (12px), `3.5` (14px), `4` (16px), `4.5` (18px), `6` (24px), `12` (48px), `16` (64px).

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
| `inline` | 8px | small inline items: nav actions, wrapped meta lines |
| `control-x` | 14px | a primary or secondary button's side padding (Button) |
| `nav-top` | 12px | the nav bar from the top of the window |
| `nav-inset` | 6px | a floating pill around its controls |
| `nav-start` | 18px | the wordmark's inset in the nav |
| `highlight` | 10px | how far the active note's band reaches past its text |
| `page-top` | 104px | `nav-top` + `nav-height` + `block`: the top of the page, clearing the fixed nav |

## Sizes

| Token | Value | For |
| --- | --- | --- |
| `nav-height` | 44px | a floating pill's height |
| `control` | 32px | buttons and icon buttons (`h-control`, `size-control`) |
| `input` | 36px | text inputs |
| `tag` | 24px | tags and status chips |
| `mark` | 26px | claim and limit marks |

## Widths

| Utility | Value | For |
| --- | --- | --- |
| `max-w-page` | 1300px | the content column (`main`) |
| `max-w-headline` | 900px | the headline |
| `max-w-lede` | 620px | the subheading, paragraphs, a form |
| `max-w-chart` | 560px | the chart (ChartFigure) |
| `max-w-nav` | 545px | the nav bar (FloatingPill `bar`) |

`max-w-*` reads spacing names before width names. That's why sizes are named `nav-height` and `control`, never the same as a width, and why `max-w-control` is 32px, not a width. Don't name a new size after a width.

Container-query variants (`@sm:`, `@md:`) don't exist, because the container names hold these widths.

## Breakpoints

Tailwind's default breakpoints are still on. The system uses two of them:

| Breakpoint | Width | What changes |
| --- | --- | --- |
| `sm` | 640px | `gutter` goes from 16px to 24px |
| `md` | 768px | form fields go from 16px to `text-ui` (14px) |

Don't write an arbitrary breakpoint (`min-[900px]:`). The reading screen's two-column split has no breakpoint yet ([layout](layout.md), [gaps](gaps.md)).

## Layers

The fixed NavBar uses `z-10`. Nothing else is layered. If something else seems to need a `z-*`, ask first.
