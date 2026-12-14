# Color

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [docs/decisions/color.md](../decisions/color.md).

## The layer rule

- Use the role tokens as utilities: `bg-page`, `text-ink`, `border-line`, `bg-primary` and the rest. Tailwind's palette is cleared (`--color-*: initial`), so `bg-gray-100` and `text-blue-600` generate nothing.
- Never write a color value in a component or screen. The values live in one place, `src/lib/color/palette.ts`. They aren't repeated here because they would drift.
- To change a color: edit `palette.ts`, run `npm run color:tokens` (it rewrites the block between the BEGIN and END markers in `globals.css`), then `npm run test:color`. The test checks every pair with APCA and WCAG 2 in both modes and fails if `globals.css` differs from the palette. Never edit the generated block by hand.
- To add a token: Adi chooses it, it gets a contrast pair in `pairs` in `palette.ts`, and its reason goes into `docs/decisions/color.md`. Every token added with the components came in that way, and nothing was hard-coded in the meantime.
- No opacity modifiers (`bg-ink/10`). The two translucent tokens that exist, `fill-hover` and `fill-pressed`, are tested over both the page and a pill. A modifier makes an untested color.
- No `dark:` variants. Each token remaps itself in dark mode, and `data-theme="light"` or `data-theme="dark"` on any element forces a mode for its subtree. `dark:` reads only the system setting, so it breaks under a forced theme.

## Tokens

Most of these are used only inside the components listed. A screen normally needs only the text tokens and nothing else.

### Text

| Token | For | Never for |
| --- | --- | --- |
| `ink` | all main text: headlines, notes, labels, chip words, TextInput's error messages | — |
| `ink-muted` | secondary text: the subheading, the overline above the headline, captions, counts, a note's range, hints, placeholders, quiet controls at rest | the main text of a note or claim |
| `ink-subtle` | large text (18px+, or 14px+ bold) and hints only. No component uses it yet. | body text, captions, labels: it fails the body-text floor on a pill in dark mode |
| `logo-soft` | the EIA logo in the paste screen's credit row, Adi's call: its solid strokes looked darker in `ink-muted` than Our World in Data's box, whose cut-out lettering lightens it. L 0.565 light (4.43:1 on the page), 0.754 dark (8.50:1), set by hand; a graphic, 3:1 floor (2026-11-25, `decisions/color.md`) | text of any kind; the other logos, which stay `ink-muted` |
| `logo-shade` | the darker part of a source logo in the paste screen's credit row: Our World in Data's bar, under its box in `logo-box`. L 0.45 light, 0.70 dark; 1.35:1 against the box in light, 1.22:1 in dark (2026-11-25, `decisions/color.md`). Decorative | text of any kind; anything outside the credit row |
| `logo-box` | Our World in Data's box in the paste screen's credit row, the layer its lettering is knocked out of: `ink-muted`'s L 0.52 in light, so light is unchanged, and 0.754 in dark, EIA's dark value, marginally less light than `ink-muted`'s 0.784 (Adi, 2026-11-27, `decisions/color.md`). The lettering (the page) against it: 5.35:1 light, 8.50:1 dark. Decorative | text of any kind; anything outside the credit row |
| `link`, `link-hover` | link text, through `Link` | anything that isn't a link |

### Surfaces and lines

| Token | For | Never for |
| --- | --- | --- |
| `page` | the page background, `#FCFCFD` in light mode (`oklch(0.991 0.001 286)`, a faint cool tint, since 2026-12-13; `#FCFCFC`, L 0.99, from 2026-11-20; `#FAFAFA` before), already set on `body`. The white surfaces on it (the chart image, the theme pill, the list markers) are only 1.03:1 from it, so their edges carry them | setting again on a section |
| `surface` | floating pills, through `FloatingPill`. In dark mode it sits below the page. | cards, panels, popovers, a "raised" section |
| `highlight` | the band behind a note while its mark pair is active, through `NoteItem`. `#F3F3F4` in light mode, with the page's faint cool tint (`oklch(0.965 0.001 286)`, 2026-12-13; `#F3F3F3` before), neutral L 0.209 in dark | a container or a selected-row fill |
| `line` | the hairline (through the `hairline` utility) and a Tag's outline | the only edge of a control: it's 1.29:1, decorative |
| `control-edge` | a text input's edge (3:1), through `TextInput` | dividers, outlines around groups |
| `nav-edge` | a floating pill's 1px ring (`ring-1 ring-nav-edge` in FloatingPill), its only edge: black at 5%, white at 10% in dark mode (16%, then 12%, until 2026-11-20), at least 1.2:1 against the dark page | anything else |
| `focus` | the global focus ring | anything else |
| `tooltip-inverted` | a Tooltip's fill, with `page` as its text (Tooltip sets both): the ink in light mode (#181818), a soft light gray in dark mode (`oklch(0.86 0 0)`, #d1d1d1). Inverted against the page, so it reads over anything (2026-12-03) | anything else |
| `tooltip-shadow` | the color of a Tooltip's shadow (`shadow-tooltip`): ink at 10% in light mode, transparent in dark mode (2026-12-03) | any other shadow: nothing else is elevated |

### Controls

| Token | For | Never for |
| --- | --- | --- |
| `primary`, `primary-hover`, `primary-active`, `on-primary` | the primary Button, a pressed IconButton, the Stepper's lines, the Loader's bars (`on-primary`) and the drop box's drag-over fill. Named `secondary*` until 2026-11-29; the old deep-sky `primary*` went with the old primary Button (`decisions/color.md`) | backgrounds, tinted sections |
| `loader-track` | the Loader's four tracks: in light mode the primary fill as it was until 2026-12-14 (L 0.94, `oklch(0.94 0.022 249)`), in dark mode the primary fill (2026-12-14) | anything but the Loader |
| `fill-hover`, `fill-pressed` | quiet controls (text Button, unpressed IconButton) while hovered and pressed | a resting fill, a row or panel background |
| `disabled`, `on-disabled` | disabled filled controls only (a primary Button, a TextInput): they're exempt from contrast | "muted" text: use `ink-muted` |
| `on-disabled-quiet` | a disabled control with no fill: a text Button (Skip, Back's arrow) and an IconButton. Light L 0.80 (1.82:1 on the page), dark L 0.42 (2.20:1). Fainter than `on-disabled` (0.62, 0.69), which sat too close to `ink-muted` (0.52, 0.784), the color those controls have when enabled, so a disabled arrow read as clickable (2026-11-22, `decisions/color.md`). Button and IconButton set it | a filled control's label: its gray fill already says "disabled" |

In light mode the primary wash is L 0.96 at rest, 0.935 hovered and 0.89 pressed (2026-12-14; 0.94, 0.915 and 0.87 before), so hovering is the smallest step and pressing the clearest. Dark mode keeps 0.255, 0.30 and 0.33 (2026-11-19, `decisions/color.md`).

### Statuses (reserved)

| Tokens | Status |
| --- | --- |
| `confirmed`, `on-confirmed`, `confirmed-icon` | Confirmed (mint 155°) |
| `unconfirmed`, `on-unconfirmed`, `unconfirmed-icon` | Unconfirmed (butter 98°) |
| `unreadable`, `on-unreadable`, `unreadable-icon` | Unreadable (pink 344°) |
| `question`, `on-question`, `question-icon` | the open question (sky 249°) |
| `error` | an error's text (and TextInput's alert icon, if its errors move to red): red 25°, L 0.5 in light (`oklch(0.5 0.182 25)`), L 0.8 in dark (`oklch(0.8 0.102 25)`), 41° from Unreadable's pink. The drop box's message, a refused file's or a failed read's, text only (2026-11-26; one treatment since 2026-11-27, `decisions/reading.md`). Not a status: never on a chip, a mark or the chart |

The four chip fills are washes at L 0.94 in light mode (0.93 until 2026-11-19) and 0.255 in dark, with the same hue as their icon. Unconfirmed is butter at hue 90 in both modes (98 until 2026-11-20, which leaned green, then 95: now a warmer yellow), exactly 30° from apricot, the minimum. In dark mode its fill is L 0.27, so it reads as clearly as Waiting's. In light mode Confirmed takes half its hue's share (chroma 0.038) and Unconfirmed sits a little lighter but richer, at L 0.944 with 0.65 of its share, chroma 0.041 (2026-11-20), so both sit closer to Waiting's quiet sky (0.022) instead of outshouting it. No chip fill carries an opacity: Unconfirmed's lightness came from an opacity trial but ships as an opaque color. Their icons keep the full share. Confirmed's is a solid disc and Unconfirmed's half filled, so at the other icons' L 0.45 they read darker than Waiting's thin outline: both moved to 0.475 (2026-11-19), and Unconfirmed's came back to 0.45, a touch darker at Adi's request (2026-11-20). In light mode Confirmed's icon is L 0.475 and Unconfirmed's 0.45. Dark mode keeps all four icons at L 0.83. Only `StatusChip` and its icons use these. Never use them for decoration, success messages, highlights or charts. Sky is also the accent, but only through the `primary`, `link` and `focus` tokens, never `question`.

### Marks

| Token | For |
| --- | --- |
| `mark`, `mark-edge`, `mark-ink` | a chart mark at rest: white, an edge of ink at 60%, a `#181818` numeral. On a dark chart (`ChartFigure imageTone="dark"`) the `dark-chart` utility points them at `mark-list`, `mark-list-edge` and `mark-list-ink`: the dark fill, light edge and light numeral (2026-11-26) |
| `mark-edge-active` | the active edge of a range outline (ChartMark's `range`): `#181818`, light on a dark chart (`dark-chart`). A mark's own active edge is its pair's `mark-pair-N-edge` (below) |
| `mark-pair-1-edge` … `mark-pair-4-edge` | the edge of either mark in the active pair, in the pair's own hue ("Tinted edge"): L 0.45 in light mode (2026-11-30: aqua `oklch(0.45 0.076 200)`, coral `0.45 0.086 30`, lavender `0.45 0.093 292`, apricot `0.45 0.105 60`; it was `#181818`), L 0.82 in dark mode (2026-11-26), so it outlines the pastel. 1.5px in light mode and 1.33px in dark (`--mark-edge-active`; 2026-12-09, 1.33px in both before), hovered, focused or pinned, on every device (2026-11-20, `docs/decisions/reading.md`). Drawn as an SVG stroke, never a `ring-*` |
| `mark-ink-active` | the numeral of either mark in the active pair: `#181818` in light mode, light (0.946) in dark (2026-11-26) |
| `mark-pair-1` … `mark-pair-4` | the active pair's pastel, in the order pairs take them: aqua, coral, lavender, apricot. Apricot and coral, the closest pair, are never neighbors (`decisions/color.md`, 2026-11-18). Light in light mode; in dark mode the same hue at L 0.36, chroma at most 0.08 ("Tinted edge", 2026-11-26) |
| `mark-pair-1-top` … `mark-pair-4-bottom` | each pastel's gradient stops: in dark mode 0.02 above and below it in L; in light mode the pastel itself, so the fill is flat (2026-11-30; it was ±0.02 there too). Only `Mark` uses them, on the layer it fades in while a pair is active (2026-11-20) |
| `chart-edge` | the chart image's faint edge, drawn inside it: `#181818` at 12%, the same in both modes. Only ChartFigure uses it, through the `chart-edge` utility. While a spotlight is up it's off, and `chart-edge-washed` takes its place. On a dark chart (`ChartFigure imageTone="dark"`) the `dark-chart` utility points it at `line`, the hairline gray (`#2e2e2e` in dark: 1.37:1 on the page, 1.49:1 on the chart's `#060606`), so the chart reads against the page (Adi's "Firm", 2026-11-26) |
| `spotlight` | the spotlight's ring on the chart: sky at L 0.5, the light-mode focus sky, the same in both modes (5.99:1 on the chart's white; dark mode's focus sky would be 1.9:1). The one place the accent touches the chart. Only ChartSpotlight uses it (2026-11-22) |
| `spotlight-wash` | the wash over the rest of the chart around the spotlight: white at 60%, the same in both modes. Only ChartSpotlight |
| `chart-edge-washed` | the chart's edge drawn over the spotlight's wash: `#181818` at 10%, the same in both modes (1.23:1 on the chart's white). Only ChartSpotlight, through the `chart-edge-washed` utility (2026-11-22) |
| `mark-list`, `mark-list-ink`, `mark-list-edge` | a list marker at rest: the floating pills' surface, the theme's ink, and an edge of the theme's ink at 60% |
| `mark-stripe` | the stripes in the list marker of a limit with no chart mark: ink at 9%, and dark mode's ink at 21% (15% until 2026-11-20). Only through Mark's `wholeChart` (the `mark-stripes` utility). Decorative: the letter and the hidden "Limit C." carry the meaning |

Chart marks at rest and the spotlight's ring, wash and edge keep one value in both modes, because they sit on the chart image, which doesn't change with the theme; a chart that has a dark version switches its resting marks with it (`dark-chart`). The active pair follows the theme: light pastels in light mode, dark ones with a tinted edge in dark (2026-11-26). All of them are applied only by `Mark`, through ChartMark and NoteItem.

## Which text color?

```
Is it a link?                                    → <Link> (it applies link and link-hover)
Is it on a button, chip, tag or mark?            → the component sets it
Is it the main text (headline, note, label)?     → text-ink
Is it secondary (subheading, caption, count,
  a note's range, a hint)?                       → text-ink-muted
Is it an error?                                  → text-error, no icon, through DropMessage (the drop box); TextInput still uses ink
Is it 18px+ and only a hint?                     → text-ink-subtle is allowed; text-ink-muted is safer
```

## Which background?

```
Is it a floating pill (grouped controls)?        → <FloatingPill>
Is it a button, chip or mark?                    → the component sets it
Is it the active note?                           → NoteItem sets the highlight band
Anything else                                    → none. The page shows through.
```

## Contrast floors

`npm run test:color` holds these in both modes:

| Kind | APCA | WCAG 2 |
| --- | --- | --- |
| Body text, button labels, chip words, mark numerals | Lc 60 | 4.5:1 |
| Large text (18px+, or 14px+ bold) | Lc 45 | 3:1 |
| Focus ring, icons, the active and resting mark edges | Lc 30 | 3:1 |

Lines, the pill's edge, the primary button's shape and the hover fills are reported, not required: a label or a shape already carries them. A mark's resting edge is required (3:1). Since 2026-11-30 it's no longer held 3:1 from the active edge in light mode either (it never was in dark): the active edge is in the pair's hue, about 1.5:1 from the resting edge, and active differs from rest by the fill, the hue, the thicker edge and the chart mark's 1.15× size (`palette.test.ts` holds those).
