# Type

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/type.md](../decisions/type.md).

## Faces

| Utility | Face | For |
| --- | --- | --- |
| `font-body` | Stack Sans Text | everything not listed below, including every number. It's the page default, so you rarely write it. |
| `font-heading` | Stack Sans Headline | `h1`–`h3` (applied by default) and the wordmark in the header row |
| `overline` utility | Chivo Mono, uppercase | the overline above the headline and section headers. Mono appears nowhere else. |

- Never use `font-overline` directly. Use the `Overline` component, or the `overline` utility, which also sets the size, tracking and uppercase.
- Write overline copy in sentence case ("What it shows"). The utility uppercases it. Don't use `uppercase` anywhere else.
- No serif, and no other face. Tailwind's font stacks are cleared.
- Don't use italic. No italic files are loaded and `font-synthesis` is off, so `italic` draws upright text.
- Fonts are self-hosted variable woff2 in `src/app/fonts`, loaded with `next/font/local`.

## The role scale

Each `text-*` role sets size, line height, tracking and weight together. Tailwind's sizes are cleared (`text-sm` generates nothing). Never add `leading-*`, `tracking-*` or `font-bold`/`font-medium`/`font-[…]`: those defaults still compile and would break the role. Body and lede text carry −0.0075em on purpose, against the usual "no tracking on body text" (2026-11-18, `decisions/type.md`).

| Utility | Size / line height / weight | For | Never for |
| --- | --- | --- | --- |
| `text-display` | 22–28px fluid / 1.43 under 640px, 1.41 from 640px (2026-12-07) / 500 | the page headline: one `h1` per page, through ReadingHeader. On phones 22px at a 360px window to 24px at 640px, then 24px to 28px at 1280px; tracking −0.001em at every width (2026-12-09, was −0.005em); weight 500, lighter than the 600 every other headline-face role uses. Size and line height switch at `sm` through custom properties (2026-11-18) | any other heading |
| `text-heading` | 18px / 1.3 / 600 | headline-face titles inside the page, such as a chart's title. Use it on an `h2`/`h3`, or add `font-heading`: the role sets the weight, not the face. No component uses it yet. | section headers (those are overlines) |
| `text-lede` | 16px / 1.75 / 360, −0.0075em | the subheading under the headline, in `ink-muted`. Its values equal the body's at every width but are its own, so retuning the body doesn't move it (2026-11-18) | body copy |
| `text-body` | 16px / 1.75 / 360 | claims, limits, questions, running text. It's the page default. | — |
| `text-ui` | 14px / 1.4 / 360 | table cells, menus, input text | sentences someone reads as content |
| `text-failure` | 14px / 1.7 / 360 | every message in the drop box, a refused file's or a failed read's (can't read reliably, crop to a single chart, not supported), in `error`, centered, no icon, through `DropMessage` (2026-11-27, `decisions/type.md`, `decisions/reading.md`) | anything else |
| `text-field-label` | 14px / 1.4 / 460 | the label above an input (TextInput sets it) | anything else |
| `text-button` | 14px / 1.2 / 460 | button labels (Button sets it) | anything else |
| `text-caption` | 13px / 1.45 / 360 | a note's range, a figure caption, the hint or error under a field | claims, limits, questions |
| `text-tooltip` | 13px / 1.45 / 450, −0.010em | a Tooltip's label, in `text-page` on the inverted fill (Tooltip sets it; Adi, 2026-12-03): caption's size, a little heavier and tighter for a short light-on-dark label | anything else |
| `text-note` | 14.5px / 1.75 / 360, −0.001875em | the loader's words, in `ink-muted`, centered: every Loader's status line (Loader sets it), a real read's countdown under it with no gap, and the paragraph at the foot of a real read's loader ("Charts can mislead…"; `ReadProgress` sets both) (2026-11-29, `decisions/type.md`) | anything else |
| `text-label` | 12px / 1.4 / 460 | tags, status chips, table column headers, an upcoming step's label and every answer line in the Stepper | running text |
| `text-label-strong` | 12px / 1.4 / 525 | a done or current step's "Question N" in the Stepper (Stepper sets it; 2026-11-22, `decisions/type.md`) | anything else: emphasis in a label is a different role, not a heavier one |
| `text-numeral` | 12px / 1 / 600 | the numeral inside a mark (Mark sets it) | anything else |
| `text-wordmark` | 19px / 1.2 / 600, −0.005em (2026-11-19, was −0.0075em) | "ChartReader" in the header row (NavBar sets it, trimmed to its capitals with `text-box-cap`) | anything else |
| `text-overline` | 12.26px / 1.4 / 450, +0.06em (2026-11-18, was +0.08em) | only through the `overline` utility | directly |

`heading` (18px) and `lede` (16px) are 2px apart and differ mostly in face and weight. Don't put a chart title directly over a lede. If you need to, more size on `heading` is the fix, decided by Adi, not a new role.

## Floors

| Text | Floor |
| --- | --- |
| Body text, including claims, limits and questions | 16px, never smaller |
| Table cells, menus, input text, button labels, field labels | 14px |
| Captions | 13px |
| Tags, status chips, mark numerals, overlines | 12px: the floor for any text |
| Form fields on phones (under 768px) | 16px, set in `globals.css` (see [accessibility](accessibility.md)) |

## Which role?

```
Is it the page's main statement?                    → ReadingHeader (text-display)
Is it a section's heading?                          → SectionHeader (overline)
Is it a title inside the page, like a chart's?      → h2/h3 with text-heading
Is it the sentence under the headline?              → ReadingHeader's subheading (text-lede)
Is it a claim, limit, question or paragraph?        → text-body (the default)
Is it in a table cell, a menu or an input?          → text-ui
Is it a small note beside content (range, caption)? → text-caption
Is it a loader's words (status, countdown, note)?   → text-note (Loader and ReadProgress set it)
Is it a tag, chip or column header?                 → text-label
```

## Numbers

- Numbers use the body face, never mono.
- Running text uses proportional figures. That's the page default; `nums-prose` restores it inside something that changed it.
- Numbers in a table column go through `<TableNumber>` ([text](text.md)). It applies `nums-tabular`, keeps "." and "," narrow with `num-sep`, and pads shorter decimals so the column aligns. Don't write `tabular-nums` or `nums-tabular` yourself in prose.

## Line length and wrapping

- Headline: `max-w-headline` (900px). Subheading and paragraphs: `max-w-lede` (620px). ReadingHeader applies both.
- `h1`–`h3` get `text-wrap: balance` by default. The reading's headline (ReadingHeader) wraps `pretty` at every width (`text-pretty`), so its lines run to the column's edge (2026-11-18, `decisions/type.md`). The subheading uses `text-pretty`.
