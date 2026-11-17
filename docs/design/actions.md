# Actions: Button, IconButton, Link

Rules: [DESIGN.md](../../DESIGN.md). None of these takes `className` or `style`. Their props are the API.

```
Does it go to another URL or a spot on the page?     → Link
Does it do something on this page, with words?       → Button
Is it one of a set of options whose icons are
  conventions, shown together (System/Light/Dark)?   → IconButton, in a FloatingPill group
```

Never style a Link as a button or a Button as a link: a screen reader announces the element, not its look.

## Button

Use for any action that changes something on this page: answering a question, skipping, copying the reading. Navigation is a Link. An icon alone is an IconButton.

Variants: `primary`, `secondary`, `text`. Nothing else exists. There's one size, 32px tall (`h-control`), always a full pill.

**The default is `primary`.** Writing `<Button>` without a variant makes a primary button. So write `variant` on every Button except the screen's one primary action.

- `primary`: the one action the screen exists for. One per view. Two primary buttons mean the screen has no hierarchy.
- `secondary`: answer choices ("Starts at 60"), and the nav's main action ("Copy reading as image"). The header comment in `Button.tsx` shows Copy as `primary` only to illustrate the default. In the nav it's secondary, as in Harbor 3.
- `text`: ways out and quiet actions: "Skip", "Read another chart", "Start over". No fill at rest; `fill-hover` and `fill-pressed` on hover and press. Its side padding is 10px, not 14px, because widening it shifts the nav's buttons (`surfaces.md`).

```
Is it the one action this screen exists for?       → primary (and nothing else on the screen is)
Is it a choice the person answers with,
  or the main action in the nav?                   → variant="secondary"
Is it a way out, or something rarely needed?       → variant="text"
```

| Prop | Values | Notes |
| --- | --- | --- |
| `variant` | `"primary"` (default), `"secondary"`, `"text"` | |
| `loading` | boolean, **primary only** | TypeScript rejects it on the others. Shows a spinner, keeps the color, stays focusable, ignores clicks and sets `aria-busy`. Change the words too ("Copying…"). A secondary or text button that takes time has no loading state yet ([gaps](gaps.md)). |
| `type` | defaults to `"button"` | Set `type="submit"` in a form. |
| `disabled` | boolean | `disabled` fill, `on-disabled` label |
| native button props | all but `className`, `style` | |

```tsx
// Correct
<Button variant="secondary">Starts at 60</Button>
<Button variant="text">Skip</Button>
<Button loading>Copying…</Button>

// Incorrect: no ghost variant, no size prop, no className
<Button variant="ghost" size="sm" className="px-4">Skip</Button>
// Incorrect: a second primary on the screen, by leaving out the variant
<Button>Skip</Button>
```

## IconButton

A 32px round button that shows only an icon. Use it only inside a group of options whose icons are conventions, shown together, such as the `/components` theme switch. Any single action gets a Button with words. The tooltip was removed (commit 3d49d1b), so a sighted user sees only the icon, and an icon alone doesn't name an action.

| Prop | Values | Notes |
| --- | --- | --- |
| `icon` | an element from `icons.tsx`: `SystemIcon`, `SunIcon`, `MoonIcon` | 14px, decorative, takes `currentColor` |
| `label` | string, **required** | the accessible name ("Light theme") |
| `pressed` | boolean, or leave it out | Pass a boolean for a toggle: `true` fills it with the sky wash and sets `aria-pressed`. Leave it out for a plain action. `pressed={false}` still announces a toggle. |
| native button props | all but `className`, `style`, `children`, `title`, `aria-label`, `aria-pressed` | |

A new icon goes in `icons.tsx`, drawn like the others: a 16-unit grid, 1.75 stroke, round caps, `size-3.5`, `aria-hidden`. Export it from `index.ts`. `StatusIcon`, `AlertIcon` and `Spinner` are internal to StatusChip, TextInput and Button.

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

Variants: `inline` (default), `meta`. Nothing else exists.

- `inline`: a link inside running text. It takes the size of the text around it.
- `meta`: the small link in a note's meta row, such as "Not right?". It's caption size, with an invisible box that makes its hit area at least 24px tall.

| Prop | Values |
| --- | --- |
| `href` | string, required |
| `variant` | `"inline"` (default), `"meta"` |
| native anchor props | all but `className`, `style` |

```tsx
// Correct
<p className="max-w-lede text-body">Every value here is <Link href="#estimated">estimated from the gridlines</Link>.</p>
<NoteMeta><Tag kind="read-off-chart" /><Link href="#question-2" variant="meta">Not right?</Link></NoteMeta>

// Incorrect: a Link doing a button's job
<Link href="#" onClick={copyReading}>Copy reading as image</Link>
```

`Link` renders a plain `<a>`, not `next/link` ([gaps](gaps.md)).
