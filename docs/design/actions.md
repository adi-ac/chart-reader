# Actions: Button, ActionBar, IconButton, Link

Rules: [DESIGN.md](../../DESIGN.md). None of these takes `className` or `style`. Their props are the API.

```
Does it go to another URL or a spot on the page?     → Link
Does it do something on this page, with words?       → Button
Is it one action whose icon is a convention in its
  place (Back's arrow beside the Stepper)?           → Button size="icon", with an aria-label
Is it one of a set of options whose icons are
  conventions, shown together (System/Light/Dark)?   → IconButton, in a FloatingPill group
```

Never style a Link as a button or a Button as a link: a screen reader announces the element, not its look.

## Button

Use for any action that changes something on this page: answering a question, skipping, downloading the reading as an image. Navigation is a Link. An icon alone is an IconButton.

Variants: `primary`, `text`. Nothing else exists. Three sizes, `default` (32px), `action` (48px under 640px, 38px from 640px) and `icon` (square at the action size's heights), always a full pill. Its width is `auto` unless you ask for `full` or `full-on-phone` (below).

**The default is `primary`.** Writing `<Button>` without a variant makes a primary button, the pale blue fill (`primary`) with a sky label (`on-primary`). Write `variant="text"` for the quiet one.

**Renamed 2026-11-29.** `primary` was called `secondary` until then. The old `primary`, a deep sky fill with a white label, was used on no screen (only on the review page), so it was removed, and the pale-blue button every screen uses took its name, its tokens and its loading state. Its look didn't change. No button on any screen is a loud, solid fill: the chart is the only color (`decisions/surfaces.md`, "One filled button").

- `primary`: answer choices ("Starts at 60"), Choose file on the paste screen, and the reading's main action, "Download reading as image", first in the ActionBar. Several can sit together, as the questions page's choices do; it's the only filled button. It saves the image through the system's Save dialog where the browser has one, else as a plain download, and its label never changes: the system's dialog or download indicator is the feedback, with a visually hidden status for screen readers; a press while the image renders is ignored (`decisions/reading.md`, "Copy reading as image").
- `text`: ways out and quiet actions: "Read another chart", "Skip", "Start over". No fill at rest; `fill-hover` and `fill-pressed` on hover and press. At the default size its side padding is 10px, not 14px, as in Harbor 3 (`surfaces.md`).

**Pressed.** Every variant takes its pressed fill. A button that fits its words also scales to 0.98, and the scale and the colors move together, 150ms `ease-out`. A full-width button doesn't scale (`full`, and `full-on-phone` under 640px): at 358px, 0.98 is a 7px jump, and the fill already confirms the press. Under reduced motion nothing transitions and nothing scales. Decided 2026-11-17 (`decisions/reading.md`).

```
Is it a choice the person answers with, Choose file,
  or the reading's Download?                       → primary (the default: write no variant)
Is it a way out (Read another chart, Skip)?        → variant="text"
```

| Prop | Values | Notes |
| --- | --- | --- |
| `variant` | `"primary"` (default), `"text"` | |
| `size` | `"default"` (default), `"action"`, `"icon"`, `"icon-compact"` | `default`: 32px (`control`), 14px side padding (10px on text). `action`: 48px under 640px (`control-action-phone`), where the ActionBar stacks its buttons full width, and 38px from 640px (`control-action`), with 16px side padding on every variant (`control-action-x`), for the ActionBar and the questions page's choices and Skip. The height change is part of the size: don't set it per page. The label is 14px at both. `icon`: square, 48px under 640px and 38px from 640px, one icon from `icons.tsx` as its only child and an `aria-label`, which Button throws without; on a touch screen an invisible 44px circle (`size-hit`) takes the tap where it's 38px. Only for one action whose icon is a convention in its place: Back on the questions page, `variant="text"` (2026-11-22, `decisions/reading.md`). It has no tooltip ([gaps](gaps.md), item 2). `icon-compact` (2026-12-02): the same, 38px at every width (`control-action`), with the 44px touch circle; only for the Walkthrough's Back and Next on phones, where nine claim markers need the row's width. |
| `width` | `"auto"` (default), `"full"`, `"full-on-phone"` | `auto` fits the words. `full` fills the parent. `full-on-phone` fills the parent under 640px (`sm`) and fits the words from there up: the ActionBar's buttons take it. Nothing else exists; never widen a button with a wrapper or a class. The width also sets the press scale (Pressed, above). |
| `loading` | boolean, **primary only** | TypeScript rejects it on the others. Shows a spinner, keeps the color, stays focusable, ignores clicks and sets `aria-busy`. Change the words too ("Saving…"). It was the old primary's until 2026-11-29 and moved with the name, so Download and the choices can now take it; nothing on a screen uses it yet. A text button that takes time has no loading state ([gaps](gaps.md), item 15). |
| `type` | defaults to `"button"` | Set `type="submit"` in a form. |
| `disabled` | boolean | primary: the `disabled` fill and an `on-disabled` label. text: no fill, and its label (or icon) in `on-disabled-quiet`, fainter, since without a fill only the color says it's off (2026-11-22, `decisions/color.md`) |
| native button props | all but `className`, `style` | |

```tsx
// Correct
<Button>Starts at 60</Button>
<Button variant="text">Skip</Button>
<Button loading>Saving…</Button>
<Button variant="text" size="icon" aria-label="Previous question" disabled={first} onClick={back}>
  <ArrowLeftIcon />
</Button>

// Incorrect: no ghost or secondary variant, no size "sm", no className
<Button variant="ghost" size="sm" className="px-4">Skip</Button>
<Button variant="secondary">Starts at 60</Button>
// Incorrect: a way out drawn filled, by leaving out the variant
<Button>Skip</Button>
// Incorrect: an icon with no name (Button throws), and an icon for an action that isn't a convention
<Button variant="text" size="icon"><ArrowLeftIcon /></Button>
<Button variant="text" size="icon" aria-label="Download reading as image"><SystemIcon /></Button>
```

## ActionBar

The bar of actions at the bottom of a reading, under "What it shows" and "What it can't tell you": "Download reading as image" (primary, the pale blue fill; called secondary until 2026-11-29) and "Read another chart" (text), as the old nav had them. Decided by Adi on 2026-11-17; the line, spacing and order on 2026-11-18 (`decisions/reading.md`, `decisions/surfaces.md`).

- **A hairline on top, the full width of the window**, edge to edge (`hairline-above`). No fill and no box.
- **It sets its own column.** Inside the line, the buttons sit in the content column (`max-w-page`, `px-gutter`), as NavBar's do. So place it **outside** the content column, as the last thing in a full-width `main`. Never wrap it in `max-w-*` or a gutter.
- **20px (`bar`) above the buttons and 32px (`bar-end`) under them**, inside the line; on a phone the safe area goes on top of the 32px once the page sets `viewport-fit=cover` (2026-11-18). The space between the notes and the line is the page's: `pb-block` (48px) on the content column.
- Both buttons take `size="action"` (48px under 640px, 38px from 640px) and `width="full-on-phone"`.
- It draws its buttons in code order at every width, so Tab, a screen reader and the eye agree: **Download, then Read another chart**.
- From 640px: one row at the content column's left edge, Download first and Read another chart to its right, 8px apart (`inline`).
- Under 640px: a full-width stack of 48px buttons in the same order, Download on top, 8px apart; the bar is 157px tall (91px from 640px). The text button's hover and pressed fills span the row, and neither button scales while pressed (Button, `width`).

| Prop | Type | Notes |
| --- | --- | --- |
| `aria-label` | string, **required** | names the group: "Reading actions" |
| `children` | Buttons | at most two, the main action first |

```tsx
// Correct: the last thing in a full-width main, outside the content column
<main className="flex w-full flex-col">
  <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-block">…the reading…</div>
  <ActionBar aria-label="Reading actions">
    <Button size="action" width="full-on-phone">Download reading as image</Button>
    <Button variant="text" size="action" width="full-on-phone">Read another chart</Button>
  </ActionBar>
</main>

// Incorrect: inside the content column (the line stops at the gutter and the buttons are
// inset twice), Read another chart first, the default size, a boxed row
<div className="max-w-page px-gutter"><ActionBar aria-label="Reading actions"><Button variant="text">Read another chart</Button><Button>Download reading as image</Button></ActionBar></div>
<div className="flex justify-end gap-2 border-t border-line bg-surface p-4">…</div>
```

## IconButton

A 28px round button (`size-pill-control`) that shows only an icon, made for a FloatingPill group. Use it only inside a group of options whose icons are conventions, shown together, such as the theme switch in the header row. Any single action gets a Button with words. The tooltip was removed (commit 3d49d1b), so a sighted user sees only the icon, and an icon alone doesn't name an action.

It doesn't scale while pressed (at 28px, 0.98 is half a pixel): its fill changes instead. Disabled, its icon goes to `on-disabled-quiet`, as a text Button's label does: it has no fill to say so. Its focus ring sits flush with it (`--focus-ring-offset-pill`, 0), inside the pill's 4px inset.

| Prop | Values | Notes |
| --- | --- | --- |
| `icon` | an element from `icons.tsx`: `SystemIcon`, `SunIcon`, `MoonIcon` | 12px, decorative, takes `currentColor`. (`ArrowLeftIcon` is 14px, for Button `size="icon"`.) |
| `label` | string, **required** | the accessible name ("Light theme") |
| `pressed` | boolean, or leave it out | Pass a boolean for a toggle: `true` fills it with the sky wash and sets `aria-pressed`. Leave it out for a plain action. `pressed={false}` still announces a toggle. |
| native button props | all but `className`, `style`, `children`, `title`, `aria-label`, `aria-pressed` | |

**`show`** (2026-12-02, the view switch, a workbench option): from 640px an IconButton can show its label beside its icon (`"icon-label"`) or alone (`"label"`), in `text-label`, the type of status chips and tags; the button keeps its 28px height and widens 10px each side. Under 640px it's the icon alone. Default `"icon"`; the theme switch stays icon only.

A new icon goes in `icons.tsx`, drawn like the others: a 16-unit grid, 1.75 stroke, round caps, `aria-hidden`, at `size-3` (12px) for an IconButton or `size-3.5` (14px) beside words or alone in a Button `size="icon"` (`ArrowLeftIcon`, 2026-11-22). Export it from `index.ts`. `StatusIcon`, `AlertIcon` and `Spinner` are internal to StatusChip, TextInput and Button.

```tsx
// Correct: a toggle group in a pill
<FloatingPill layout="group" role="group" aria-label="Theme">
  <IconButton icon={<SunIcon />} label="Light theme" pressed={theme === "light"} onClick={() => choose("light")} />
</FloatingPill>

// Incorrect: a lone action named only by an icon
<IconButton icon={<SystemIcon />} label="Read another chart" onClick={reset} />
```

## Link

Use for navigation: another page, an anchor on this page, a source. An action on this page is a Button.

One kind: a link inside running text. It takes the size of the text around it. (The `meta` variant, the small "Not right?" link in a note's meta row, was removed with it: Adi, 2026-11-30, it was never wired.)

It rounds its focus ring a little (`rounded-link`, 4px), so a link's ring isn't the one square ring on the page.

| Prop | Values |
| --- | --- |
| `href` | string, required |
| native anchor props | all but `className`, `style` |

```tsx
// Correct
<p className="max-w-lede text-body">Every value here is <Link href="#estimated">estimated from the gridlines</Link>.</p>

// Incorrect: a Link doing a button's job
<Link href="#" onClick={downloadReading}>Download reading as image</Link>
```

`Link` renders a plain `<a>`, not `next/link` ([gaps](gaps.md)).
