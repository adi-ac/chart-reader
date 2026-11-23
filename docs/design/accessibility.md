# Accessibility

Rules: [DESIGN.md](../../DESIGN.md). Every screen keeps all of these. The components already do; these rules are for what you put around them.

## Focus

- One focus ring for everything, set globally on `:focus-visible` in `globals.css`: `--focus-ring-width` (2px), `--focus-ring-offset` (2px), in `--color-focus` (sky). The outline follows each element's radius. Every element's `outline-color` is the focus color at rest too, so a control that transitions its colors has nothing to fade: the ring appears at once.
- Never remove or restyle it: no `outline-none`, `focus:outline-*`, `focus:ring-*` or `focus-visible:*` overrides. Anything focusable you add gets the ring for free.
- **The one exception: `focus-target`.** An element that only script focuses (`tabIndex={-1}`), so a screen reader lands on it, and that nothing can press: the question's heading on the questions page, the Loader, the reading's header after the handoff. It shows no ring, because focus followed a click and nothing there acts. Never put it on a control (2026-11-22).
- **Where focus goes when a page changes what it shows** (the questions page, 2026-11-22). On load, and after a click or tap, onto the new question's heading (`focus-target`): a screen reader reads the question, Tab goes on to the choices, and no ring appears. After the keyboard (Enter, Space, Escape), onto the new question's best guess, with its ring, so focus stays where the keys are. A click from Enter or Space has `detail` 0, a mouse click or a tap 1 or more. During the handoff, onto the Loader, then the reading's header. Chrome rings a script-focused element after a ringed one, so a ring on load would carry over: that's why the page opens on the heading.
- Marks sit further out so the ring clears their dark active edge: list markers use `--focus-ring-offset-mark` (3px), chart marks `--focus-ring-offset-chart-mark` (5px), with the gap filled with `mark` white so the ring reads over blue bars. ChartMark and NoteItem do this. Icon buttons in a floating pill sit closer, `--focus-ring-offset-pill` (0), so the ring stays inside the pill. Links round theirs (`rounded-link`).
- Keep focus visible. Nothing is fixed over the page (the NavBar scrolls with it), so a focused control can't scroll in under a bar. If you ever fix something to an edge, give the page matching scroll padding. Inside a scroller, pad 4px so rings aren't clipped.

## Hit areas

- Every target is at least 24 × 24px (WCAG 2.5.8). Buttons are 32px (`control`), or in the action bar 38px (`control-action`) and 48px under 640px (`control-action-phone`), icon buttons 28px (`pill-control`), marks 26px (`mark`), and the meta link pads itself to 24px.
- A Button `size="icon"` is 48px under 640px and 38px from 640px; on a touch screen its target is a 44px circle (`size-hit`, `pointer-coarse:`) from 640px too.
- On a touch screen a chart mark's target is a 44px circle (`size-hit`, `pointer-coarse:`), invisible around the 26px mark. That only works because marks sit at least 44px apart at 320px ([reading](reading.md), Where a mark goes); place them that way.
- A link inside a sentence is exempt. A standalone small link uses `Link variant="meta"`, never a bare caption-size `<a>`.
- Never shrink a control below its size token, and never make a non-interactive element (a Tag, a chip, a mark without its button) clickable. The one exception is built in: on touch, tapping a note's text pins its pair, as its list marker (the real button) does. The marker stays the keyboard's way in.
- Hover only enhances. Mark pairs take hover from a mouse or pen only, and Tailwind's `hover:` applies only where the device can hover, so nothing sticks after a tap.

## Names and states

- Every control has an accessible name. IconButton's `label`, ChartMark's and NoteItem's `description`, and a FloatingPill group's `aria-label` are required for that reason.
- Toggles report their state with `aria-pressed`: IconButton's `pressed`, and mark pins (built in). Never show selection by color alone, and never by `aria-pressed` alone: a pinned pair shows its pin with a 2px edge. A plain action leaves `pressed` out.
- A chart mark is named by its `description` and described by its note's text (`aria-describedby`, built in).

## Keyboard shortcuts

- No page-wide single-key shortcut (WCAG 2.1.4). A character key acts only while focus is on the control it belongs to: D cycles the theme only from the theme switch's buttons. Put `aria-keyshortcuts` on the focusable control that hears the key, and say so in its description.
- A status always has an icon and words (StatusChip). An error is an icon and words in `ink` (TextInput). Neither rests on color.
- A loading Button sets `aria-busy`. Change its words too ("Copying…").

## Structure

- One `h1` per page (ReadingHeader). Section headers are `h2` (SectionHeader), or `h3` when nested.
- `main` around the content. The NavBar is a `header` with a `nav` labelled "Main" around the home link. Give a second nav its own `aria-label`. The ActionBar is a `group` with a required `aria-label`.
- Each section is a `<section aria-labelledby>` pointing at its SectionHeader's id. The NoteList inside points at the same id.
- Charts need `alt` text that names the type, title, axes and ranges.

## Motion

- Interactive changes are color, opacity or a small scale, over 150ms with `ease-out`: `transition-colors duration-150 ease-out`. A pressed button that fits its words scales to 0.98, with its colors (Button transitions both); a full-width one and an IconButton don't scale. An active chart mark grows to 1.15; the other chart marks don't change (nothing fades, since 2026-11-18). Anything that scales does it only under `motion-safe:` or lets `motion-reduce:transition-none` stop the animation.
- Every transition carries `motion-reduce:transition-none`, and the loading spinner stops (`motion-reduce:animate-none`). Anything you animate does the same.
- The spotlight glides between questions over 320ms, ease-in-out; under reduced motion it moves at once (ChartSpotlight). The handoff's fades (210ms out, 300ms in, `ease-fade`) don't run under reduced motion; the Loader still shows for its 3.3s, with its bars still. SMIL ignores the media query, so the Loader pauses its own clock (2026-11-23).
- A status that appears needs words a screen reader hears: the Loader's line is in a `role="status"`, filled a frame after it mounts, and the questions page announces each answer and "Your reading is ready." in a polite live region.
- Don't animate layout (width, height, top, margin).

## Text size

- The floors in [type](type.md): body 16px, controls 14px, captions 13px, nothing under 12px.
- **Form fields are 16px on phones.** Under 768px, `globals.css` sets `input`, `select` and `textarea` to at least 16px, unlayered so it beats `text-ui`. That stops iOS zooming into a focused field. Never override it with an `!` utility or an inline `style`.

## Color and contrast

- Check new screens in light and dark: `/components?theme=dark`, or `data-theme` on a subtree.
- `npm run test:color` checks every token pair. It can't check a combination a token table doesn't list, which is why opacity modifiers and new pairings are off limits ([color](color.md)).
