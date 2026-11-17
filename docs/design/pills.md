# Floating pills: FloatingPill, NavBar

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/surfaces.md](../decisions/surfaces.md).

Floating pills are the only elevated elements on the page. They float over content, so they need an edge; nothing else does.

## FloatingPill

The one elevated surface: `bg-surface`, a full pill (`rounded-nav`), `shadow-nav`, 44px tall (`h-nav-height`) around 32px controls inset 6px, so the corners stay concentric (22 − 6 = 16).

Use it for:
- the nav bar, always through `NavBar`, never as a bare `layout="bar"`
- a group of controls that only make sense together, such as the theme switch

Never use it for a single button, a status chip, a note, a toast, a card or a popover. Each pill adds an edge to a page that otherwise has none.

Layouts: `bar`, `group`. There's no default: `layout` is required.

- `bar`: the nav. Full width up to 545px (`max-w-nav`), the wordmark's 18px start inset (`nav-start`), items pushed to either end. Only NavBar uses it.
- `group`: as wide as its controls, with 6px (`nav-inset`) all round and 4px between controls.

| Prop | Values | Notes |
| --- | --- | --- |
| `layout` | `"bar"`, `"group"`, **required** | |
| `as` | `"div"` (default), `"nav"` | |
| `role`, `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-keyshortcuts`, `id` | | A group needs `role="group"` and an `aria-label`. |
| `children` | 32px controls only: Button, IconButton | Anything taller breaks the concentric corners. |

```tsx
// Correct
<FloatingPill layout="group" role="group" aria-label="Theme" aria-describedby={hint} aria-keyshortcuts="D">
  <IconButton icon={<SystemIcon />} label="System theme" pressed={theme === "system"} onClick={…} />
  <IconButton icon={<SunIcon />} label="Light theme" pressed={theme === "light"} onClick={…} />
  <IconButton icon={<MoonIcon />} label="Dark theme" pressed={theme === "dark"} onClick={…} />
</FloatingPill>

// Incorrect: a pill to make one button stand out, and a container for content
<FloatingPill layout="group"><Button>Copy reading as image</Button></FloatingPill>
<FloatingPill layout="group"><StatusChip kind="confirmed" /></FloatingPill>
```

## NavBar

The nav bar: a `FloatingPill` with `layout="bar"`, the "ChartReader" wordmark on the left (a link home) and the actions you pass as children on the right. One per page.

| Prop | Values | Notes |
| --- | --- | --- |
| `position` | `"fixed"` (default), `"static"` | Fixed sits 12px from the top of the window, centered inside the gutter, over scrolling content. `static` is for `/components` only. |
| `homeHref` | string, default `"/"` | where the wordmark goes |
| `aria-label` | string, default `"Main"` | |
| `children` | Buttons | at most one `text` and one `secondary` (Harbor 3: "Read another chart", "Copy reading as image"). Never `primary`. |

A fixed NavBar needs the page below it to start at `pt-page-top` (104px), which is the nav's top offset, its height and `block`.

On a narrow screen the actions scroll sideways inside the bar instead of widening the page. Which actions should show on a phone is an open decision ([gaps](gaps.md)).

```tsx
// Correct
<NavBar>
  <Button variant="text">Read another chart</Button>
  <Button variant="secondary">Copy reading as image</Button>
</NavBar>

// Incorrect: a primary in the nav, and a hand-made nav
<NavBar><Button>Copy reading as image</Button></NavBar>
<FloatingPill as="nav" layout="bar">…</FloatingPill>
```
