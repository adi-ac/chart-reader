# The header row and floating pills: NavBar, FloatingPill

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/surfaces.md](../decisions/surfaces.md).

The nav is a plain header row on the page. Nothing on the page is elevated. Floating pills, a group of controls that only make sense together such as the theme switch, are the only controls with an edge: a pill needs one to read as one control, and since 2026-11-18 that 1px edge is all that defines it, with no shadow.

## NavBar

The header row at the top of every page: the "ChartReader" wordmark at the content column's left edge (a link home), and the theme switch at its right edge. It's plain: no fill, no border, no shadow, no pill. It sits in the content column (`max-w-page`, `px-gutter`), 12px from the top (`nav-top`), 44px tall (`nav-height`), and it scrolls with the page. One per page.

**The wordmark** is `text-wordmark`, 19px (Adi, 2026-11-17; it was 15px), in the headline face at 600, tracked −0.005em (Adi, 2026-11-19; it was −0.0075em), the same as the headline. Its text is trimmed to its capitals (`text-box-cap`), so the row centers the capitals, not the font's taller ascent: they sit within 0.4px of the theme switch's center. The 36px switch is centered in the 44px row.

Decided by Adi on 2026-11-17, replacing the floating pill nav. Because nothing is fixed at the top, nothing covers a focused control as the page scrolls.

| Prop | Values | Notes |
| --- | --- | --- |
| `logo` | ReactNode, optional | A mark before the wordmark, drawn to fit 24px. Renders nothing when left out. Decorative: the link is named by the wordmark. |
| `homeHref` | string, default `"/"` | where the wordmark goes |
| `aria-label` | string, default `"Main"` | names the `nav` around the wordmark |
| `children` | the theme switch (`ThemeToggle`); on the reading, the view switch (`ViewToggle`) before it | the end of the row, 8px apart (`gap-2`) |

**The logo slot.** Left out, the wordmark starts at the column's edge. A logo goes in a 24px box (`size-6`), 8px (`gap-2`) before the wordmark, inside the home link. The row stays 44px tall whatever the slot holds, so adding a logo moves only the wordmark, 32px to the right. Nothing else on the page shifts.

**Two pills on the reading (2026-12-02, the Walkthrough prototype).** While a reading is on screen the view switch, Reading and Walkthrough (`src/components/app/ViewToggle.tsx`), sits immediately left of the theme switch: the same `FloatingPill` and `IconButton`s, 8px apart. With the wordmark that row needs 346px, so narrower than that (a 320px phone) the row wraps and the two pills go to a second 44px row, 8px under the first, at its end. From 346px, and on every other page, it's one row as before.

**The page below it** starts `page-start` under the row: `main` takes `pt-page-start`, 24px under 1024px and 48px from 1024px. The overline lands 80px from the top on phones and tablets, and 104px from 1024px.

**Actions don't go here.** "Download reading as image" and "Read another chart" are in the `ActionBar` at the bottom of the reading ([actions](actions.md)).

```tsx
// Correct
<NavBar>
  <ThemeToggle />
</NavBar>
<main className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-section">…</main>

// Incorrect: actions in the header row, and a hand-made header
<NavBar><Button>Download reading as image</Button></NavBar>
<header className="flex justify-between px-gutter">…</header>
```

`ThemeToggle` lives in `src/components/theme/`. It's the System / Light / Dark switch: three IconButtons in a FloatingPill. While one of them has focus, D cycles the themes; anywhere else D does nothing (WCAG 2.1.4, character key shortcuts). Each button carries `aria-keyshortcuts="D"`, and the group's description says "While one of these has focus, press D to cycle System, Light and Dark." Don't add a page-wide single-key shortcut. The root layout applies the choice (`?theme=`, then the stored one) before the first paint on every page.

## FloatingPill

The one control with an edge: `bg-surface`, a full pill (`rounded-nav`) and a 1px ring (`ring-1 ring-nav-edge`: black at 5% in light mode, 1.12:1 against the page; white at 10% in dark, 1.30:1, held to 1.2:1 since 2026-11-20) and no shadow, 36px tall (`h-pill-height`) around 28px IconButtons (`size-pill-control`) inset 4px (`pill-inset`), so the corners stay concentric (18 − 4 = 14), with 4px between buttons. A focused button's ring sits flush with it (`--focus-ring-offset-pill`, 0), so the 2px ring stays inside the 4px inset, clear of the pill's edge and its neighbors. As wide as its buttons: 100px for the theme switch. Its own size tokens since 2026-11-17; it no longer shares the header row's height.

**It holds only the theme switch.** That's its one use today: three IconButtons in the header row. Its sizes are made for 28px icon buttons, so a group of Buttons (32px or 38px) doesn't fit, and a new group of icon buttons needs a decision before it gets a pill. Never use it for a single button, a status chip, a note, a toast, a card, a popover, the nav or the action bar. Each pill adds an edge to a page that otherwise has none.

It has one layout. The nav's `bar` layout, its `layout` prop and its `as="nav"` were removed on 2026-11-17, when the nav became a header row.

| Prop | Values | Notes |
| --- | --- | --- |
| `role`, `aria-label`, `aria-labelledby`, `aria-describedby`, `id` | | A group needs `role="group"` and an `aria-label`. A key shortcut goes on the IconButtons that hear it (`aria-keyshortcuts`), not on the pill. |
| `children` | IconButtons only (28px) | A 32px Button doesn't fit: it breaks the concentric corners. |

```tsx
// Correct
<FloatingPill role="group" aria-label="Theme" aria-describedby={hint}>
  <IconButton icon={<SystemIcon />} label="System theme" pressed={theme === "system"} aria-keyshortcuts="D" onClick={…} />
  <IconButton icon={<SunIcon />} label="Light theme" pressed={theme === "light"} aria-keyshortcuts="D" onClick={…} />
  <IconButton icon={<MoonIcon />} label="Dark theme" pressed={theme === "dark"} aria-keyshortcuts="D" onClick={…} />
</FloatingPill>

// Incorrect: a pill to make one button stand out, and a container for content
<FloatingPill><Button>Download reading as image</Button></FloatingPill>
<FloatingPill><StatusChip kind="confirmed" /></FloatingPill>
```

## Tooltip

`Tooltip` (and `TooltipGroup`) shows an icon button's name under it, on desktop: on hover with a fine pointer that can hover, and on keyboard focus. Escape, leaving, or pressing the control hides it. Touch devices get none. Since 2026-12-03 only the view switch's Reading and Walkthrough use it (the theme switch has none); the workbench's "Switch tooltips" turns them off to compare.

- **Look:** a floating pill's: `bg-surface`, a 1px `ring-nav-edge`, `rounded-nav`, no shadow; `text-caption` in `text-ink`, `px-2.5 py-1`. It sits `mt-2` under the control (4px under a FloatingPill), centered on it, so it never covers the control beside it, and it's shifted back inside the viewport, 8px (`spacing-2`) from an edge it would cross.
- **Timing:** the first opens after 450ms; while one in a `TooltipGroup` is open, or for 300ms after it closes, the next opens at once with no fade. It fades in over 150ms (ease-out) and closes at once. Reduced motion: no fade.
- **A second style, Soft** (`variant="soft"`, a candidate since 2026-12-03, on the workbench's "Tooltip style"; not decided, and against "nothing is elevated" if picked): `rounded-tag` (6px), no edge; `bg-surface-soft` (white in light mode, L 0.27 in dark, a step above the page) and `shadow-tooltip-soft` (ink at 10%, 2px down, 10px blur; transparent in dark mode). The same type, spacing, placement and timing.
- **A third style, Inverted** (`variant="inverted"`, a candidate since 2026-12-03, on the workbench's "Tooltip style"; not decided): Soft's `rounded-tag` corners and `shadow-tooltip-soft`, no edge, with the colors turned around. `bg-tooltip-inverted` is ink in light mode (`oklch(0.21 0 0)`, #181818) and a soft light gray in dark mode (`oklch(0.86 0 0)`, #d1d1d1, a little dimmer than dark mode's ink); the text is `text-page`. No shadow in dark mode (its color is transparent there).
- **The view switch uses Inverted** by default since 2026-12-03 (Adi's pick; the workbench's "Tooltip style" still offers Pill and Soft to compare).
- **Weight and tracking** are being chosen on the workbench (2026-12-03): the text is `text-caption-450` for now, caption at weight 450, with "Tooltip tracking" trying it tighter (`text-caption-450-track-*`, candidates). They'll be recorded with the style once decided.
- **Screen readers:** the label is `aria-hidden`; the control's own accessible name (IconButton's `label`) is the same words, so it's heard once.
- Wrap the controls of one group in one `TooltipGroup`, so the delay is shared. Give it the same label as the control.

```tsx
<FloatingPill role="group" aria-label="View">
  <TooltipGroup>
    <Tooltip label="Reading"><IconButton icon={<ReadingIcon />} label="Reading" … /></Tooltip>
    <Tooltip label="Walkthrough"><IconButton icon={<PlayIcon />} label="Walkthrough" … /></Tooltip>
  </TooltipGroup>
</FloatingPill>
```

