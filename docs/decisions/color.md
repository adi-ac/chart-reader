# Color system

Decided 2026-11-17 by Adi, after seven directions on `/proto/color`. The prototype was deleted once the type and surface steps had taken what they needed from Harbor 3 (`docs/decisions/type.md`, `docs/decisions/surfaces.md`). Every round is in git history (commits listed at the end).

## What we chose: Harbor 3

- **A flat, near-neutral page.** The page is `#FCFCFD` in light mode (`oklch(0.991 0.001 286)`, 2026-12-13; before that `#FCFCFC`, `oklch(0.99 0 0)`, from 2026-11-20, and `#FAFAFA` until then, then briefly `#FDFDFD`) with near-black ink and no visible elevation: no card fills, borders or shadows around sections. Space and a hairline under each section header do the separating. In Adi's words, Harbor was "clean, because nothing has visible elevation", and Harbor 3 keeps that.
- **One accent hue, sky 249°.** It comes from the marketing site's `#0099FF` and is used for primary and secondary buttons, links, focus and the open question. Nothing else in the interface is blue.
- **States are pastel pills.** Each has near-black words and an icon in the state's hue:
  - **Confirmed:** mint 155°, with a solid mint check circle (lime 129° until 2026-11-17; see below).
  - **Unconfirmed:** butter 98°.
  - **Unreadable:** pink 344°.
  - **The open question:** sky 249°.
- **Marks are white at rest.** They have a `#181818` numeral and, since 2026-11-17, an edge of ink at 60% (it was the nav's faint 6% ring). Only the active pair (a chart mark and its list marker) takes a pastel and a solid `#181818` edge.

**Why:** people bring charts in every palette, so the interface has to step back. Harbor 3 puts almost all of its color into small pills and into the one pair you're looking at, and none into surfaces.

## How the tokens are built

All tokens are generated: `src/lib/color/palette.ts` is the source, and `npm run color:tokens` writes them into `src/app/globals.css` between the BEGIN and END markers. Don't edit that block by hand; the contrast test fails if it differs from the palette.

**Ramps.** Each token is a tone on one fixed hue, with chroma as a share of that hue's sRGB ceiling at the token's lightness. That makes sibling hues look equally vivid without sharing one absolute chroma.

| Ramp | Hue | Share of ceiling | Used for |
| --- | --- | --- | --- |
| neutral | — | 0 | page, surface, ink, lines, mark fill and ink |
| sky | 249° | 0.95 | primary, secondary, link, focus, open question |
| mint | 155° | 0.80 | Confirmed |
| butter | 90° (98°, then 95°, until 2026-11-20) | 0.90 | Unconfirmed |
| pink | 344° | 0.80 | Unreadable |
| aqua, lavender, apricot, coral | 200°, 292°, 60°, 30° | 0.55, 0.95, 0.95, 0.85 | active mark pairs |

Status and secondary fills are washes: 0.8 of their hue's share, at L 0.94 in light mode, with the secondary hover at 0.915 and pressed at 0.87 (2026-11-19; they were 0.93 and 0.90, below). In light mode the Confirmed fill takes 0.5 of its hue's share instead (2026-11-19, below), and the Unconfirmed fill sits at L 0.944 with 0.65 of its share, on hue 90 (2026-11-20, below).

**Dark mode** follows the system setting (`prefers-color-scheme`). Every light-mode lightness runs through one remap curve, keeping hue and share. The curve is steeper in the text range than a straight mirror, because light text on a dark page needs a bigger lightness gap to reach the same APCA score. There are four deliberate exceptions:
- **Raised surfaces** (floating pills and the list markers) don't follow the curve. They lifted 0.07 above the dark page until 2026-11-17; they now sit below it at L 0.12, with a stronger ring (see below).
- **Chart marks and the four pastels** keep one value in both modes, because the chart image under them doesn't change with the theme.
- **The page** keeps the dark value the curve gave its old light lightness, L 0.185 from 0.985. Light mode moved to 0.99 on 2026-11-20 (by way of 0.993), and `palette.ts` pins the dark value (`pageDark`).
- **The washes** (secondary and the four status fills, and the secondary hover) keep the dark values the curve gave their old light lightness: L 0.255 at rest and 0.30 hovered. Their light lightness changed on 2026-11-19, in light mode only, so `palette.ts` pins those dark values. Confirmed and Unconfirmed also keep the washes' 0.8 share in dark mode, while light mode moved to 0.5 (a dark override can carry its own share multiplier, `k`). Their icons keep the dark value the curve gave L 0.45 (L 0.83), while light mode moved to 0.475. Unconfirmed's dark fill sits at L 0.27 rather than 0.255 (2026-11-20).

**Wide gamut.** On P3 screens each chromatic token takes the same share of the P3 ceiling, behind `@media (color-gamut: p3)`. The source is oklch. Next's CSS step also writes a hex fallback for every token and restores the full color inside `@supports (color: lab(…))`, which keeps the P3 values.

**Tailwind's default palette is cleared** (`--color-*: initial`), so only these tokens exist as utilities: `bg-page`, `text-ink`, `text-ink-muted`, `border-line`, `bg-primary` and so on.

## The tokens

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--color-page` | `oklch(0.99 0 0)` | `oklch(0.185 0 0)` | page background (#FCFCFC; #FAFAFA until 2026-11-20) |
| `--color-surface` | `oklch(1 0 0)` | `oklch(0.12 0 0)` | raised surface: floating pills (the nav bar, grouped controls) |
| `--color-ink` | `oklch(0.21 0 0)` | `oklch(0.945 0 0)` | text |
| `--color-ink-muted` | `oklch(0.52 0 0)` | `oklch(0.784 0 0)` | secondary text: the subheading and overline |
| `--color-ink-subtle` | `oklch(0.62 0 0)` | `oklch(0.69 0 0)` | large text and hints only, never body text |
| `--color-line` | `oklch(0.9 0 0)` | `oklch(0.3 0 0)` | hairline divider (decorative) |
| `--color-link` | `oklch(0.5 0.131 249)` | `oklch(0.8 0.1 249)` | link text |
| `--color-focus` | `oklch(0.5 0.131 249)` | `oklch(0.8 0.1 249)` | focus ring |
| `--color-nav-edge` | `oklch(0 0 0 / 0.05)` | `oklch(1 0 0 / 0.1)` | a floating pill's 1px ring, its only edge (dark was `0.16` until 2026-11-20, then `0.12` that day; light was `0.06` until 2026-11-18, [surfaces](surfaces.md); `--color-nav-shadow` was removed then) |
| `--color-primary` | `oklch(0.56 0.146 249)` | `oklch(0.752 0.126 249)` | primary button fill: deeper than the site's #0099FF so a white label passes |
| `--color-primary-hover` | `oklch(0.52 0.136 249)` | `oklch(0.784 0.108 249)` | primary button, hovered |
| `--color-primary-active` | `oklch(0.48 0.125 249)` | `oklch(0.812 0.093 249)` | primary button, pressed |
| `--color-on-primary` | `oklch(1 0 0)` | `oklch(0.17 0.044 249)` | primary button label |
| `--color-secondary` | `oklch(0.94 0.022 249)` | `oklch(0.255 0.053 249)` | secondary button fill (pale blue) |
| `--color-secondary-hover` | `oklch(0.915 0.032 249)` | `oklch(0.3 0.062 249)` | secondary button, hovered |
| `--color-secondary-active` | `oklch(0.87 0.05 249)` | `oklch(0.33 0.069 249)` | secondary button, pressed |
| `--color-on-secondary` | `oklch(0.45 0.117 249)` | `oklch(0.83 0.084 249)` | secondary button label |
| `--color-confirmed` | `oklch(0.94 0.038 155)` | `oklch(0.255 0.04 155)` | Confirmed: chip fill |
| `--color-on-confirmed` | `oklch(0.21 0 0)` | `oklch(0.945 0 0)` | Confirmed: chip text |
| `--color-confirmed-icon` | `oklch(0.475 0.093 155)` | `oklch(0.83 0.164 155)` | Confirmed: the solid check circle; the check is cut out in `confirmed` |
| `--color-unconfirmed` | `oklch(0.944 0.041 90)` | `oklch(0.27 0.039 90)` | Unconfirmed: chip fill |
| `--color-on-unconfirmed` | `oklch(0.21 0 0)` | `oklch(0.945 0 0)` | Unconfirmed: chip text |
| `--color-unconfirmed-icon` | `oklch(0.45 0.082 90)` | `oklch(0.83 0.152 90)` | Unconfirmed: icon |
| `--color-unreadable` | `oklch(0.94 0.024 344)` | `oklch(0.255 0.069 344)` | Unreadable: chip fill |
| `--color-on-unreadable` | `oklch(0.21 0 0)` | `oklch(0.945 0 0)` | Unreadable: chip text |
| `--color-unreadable-icon` | `oklch(0.45 0.153 344)` | `oklch(0.83 0.096 344)` | Unreadable: icon |
| `--color-question` | `oklch(0.94 0.022 249)` | `oklch(0.255 0.053 249)` | Open question: chip fill |
| `--color-on-question` | `oklch(0.21 0 0)` | `oklch(0.945 0 0)` | Open question: chip text |
| `--color-question-icon` | `oklch(0.45 0.117 249)` | `oklch(0.83 0.084 249)` | Open question: icon |
| `--color-mark` | `oklch(1 0 0)` | same | mark fill at rest (white) |
| `--color-mark-edge` | `oklch(0.21 0 0 / 0.6)` | same | chart mark edge at rest: ink at 60% (was `oklch(0 0 0 / 0.06)` until 2026-11-17) |
| `--color-mark-ink` | `oklch(0.209 0 0)` | same | mark numeral (#181818) |
| `--color-mark-edge-active` | `oklch(0.209 0 0)` | same | mark edge when active (#181818) |
| `--color-chart-edge` | `oklch(0.209 0 0 / 0.12)` | same | the chart image's 1px edge, inside it: #181818 at 12% (2026-11-18, [surfaces](surfaces.md)) |
| `--color-mark-pair-1` | `oklch(0.91 0.062 200)` | same | active mark pair: aqua 200° |
| `--color-mark-pair-2` | `oklch(0.9 0.044 30)` | same | active mark pair: coral 30° (lavender until 2026-11-18) |
| `--color-mark-pair-3` | `oklch(0.9 0.05 292)` | same | active mark pair: lavender 292° (apricot until 2026-11-18) |
| `--color-mark-pair-4` | `oklch(0.91 0.054 60)` | same | active mark pair: apricot 60° (coral until 2026-11-18) |
| `--color-mark-pair-1-top`, `-bottom` | `oklch(0.93 0.048 200)`, `oklch(0.89 0.076 200)` | same | aqua's gradient stops (2026-11-20) |
| `--color-mark-pair-2-top`, `-bottom` | `oklch(0.92 0.034 30)`, `oklch(0.88 0.054 30)` | same | coral's gradient stops |
| `--color-mark-pair-3-top`, `-bottom` | `oklch(0.92 0.039 292)`, `oklch(0.88 0.06 292)` | same | lavender's gradient stops |
| `--color-mark-pair-4-top`, `-bottom` | `oklch(0.93 0.042 60)`, `oklch(0.89 0.068 60)` | same | apricot's gradient stops |
| `--color-mark-list` | `oklch(1 0 0)` | `oklch(0.12 0 0)` | list marker fill at rest (follows the nav) |
| `--color-mark-list-ink` | `oklch(0.209 0 0)` | `oklch(0.946 0 0)` | list marker numeral at rest |
| `--color-mark-list-edge` | `oklch(0.21 0 0 / 0.6)` | `oklch(0.945 0 0 / 0.6)` | list marker edge at rest: ink at 60%, following the theme (was the pill's ring until 2026-11-17) |

## Contrast

The rules, checked in both modes by `npm run test:color` (`src/lib/color/palette.test.ts`) with APCA and WCAG 2:

| Kind | APCA | WCAG 2 |
| --- | --- | --- |
| Body text, button labels, chip words, mark numerals | Lc 60 | 4.5:1 |
| Large text (18px+, or 14px+ bold) | Lc 45 | 3:1 |
| UI: focus ring, icons, the active mark edge, the primary button's shape | Lc 30 | 3:1 |

**Results at decision time:** all 36 required pairs pass in light mode and all 39 in dark.

The closest calls:
- **Light mode:**
  - `on-secondary` on `secondary-active` (a pressed pale-blue button), Lc 60.5 and 5.03:1.
  - `on-primary` on `primary`, 4.64:1 and Lc 77.2.
- **Dark mode:**
  - `ink-subtle` on `surface`, Lc 45.8, which is large-text only.
  - `on-primary` on `primary`, Lc 60.3.

`#181818` on the four pastels is 12.98:1 to 13.89:1.

**Reported, not required.** These are separations that a label, a shape or a shadow already carries:
- the hairline `line` (1.31:1 on the `#FCFCFC` page; 1.29:1 on `#FAFAFA`)
- the floating pill's edge (1.12:1 on the page). The resting mark edges were reported here at 1.14:1 too, until 2026-11-17, when they became ink at 60% and a required pair (below).
- the secondary button's shape against the page (1.16:1 on `#FCFCFC`, 2026-11-20); its label carries it

The test also checks four more things:
- every mark pastel stays at least 30° from every status hue
- each status's fill, icon and text share one hue, within 1° (the text is near-black with no chroma, so it has none to drift)
- every token sits inside sRGB
- `globals.css` matches the palette

## Trade-offs

**The primary button's label.** A white label on the site's `#0099FF` is 3.00:1, which fails WCAG for normal text. We darkened the fill instead of changing the label:

| Option | WCAG 2 | APCA | Result |
| --- | --- | --- | --- |
| Deeper sky `oklch(0.56 0.146 249)`, white label (chosen) | 4.64:1 | Lc 77 | Passes both at any size |
| `#0099FF`, near-black label | 6.03:1 | Lc 47 | Passes WCAG, fails APCA |
| `#0099FF`, white large bold label | 3.00:1 | Lc 61 | Passes WCAG only as large text (18.66px bold), and only just |

The cost: the primary blue is a step deeper than the site's. Hover (L 0.52) and pressed (L 0.48) go deeper still in light mode and lighter in dark.

**No third grey for body text.** Under the dark-mode curve, anything lighter than `ink-muted` (L 0.52) drops under Lc 60 on the nav surface. So `ink-subtle` (L 0.62) is for large text and hints only, and is checked against the large-text floor.

**Pastels stay clear of the states.** Keeping every pastel 30° from the five status hues leaves only 14–68°, 185–219° and 279–314°. Those gaps hold four pastels you can tell apart: aqua 200°, lavender 292°, apricot 60° and coral 30°.
- Apricot is the closest to a state, 38° from Unconfirmed's butter.
- Coral and apricot are 30° apart, the tightest pair, so they're never neighbors in the order pairs take the pastels (2026-11-18, below).
- A reading has more marks than pastels (the test reading has nine), so marks share them. That stays unambiguous because only the active pair is ever colored; every other mark is white. A pastel shows which pair you're on; it doesn't name a mark.

**White marks on white chart areas.** With the nav's faint edge, a white mark had no visible shape on a white part of a chart. Only its numeral showed (17.8:1), and it could look like one of the chart's own labels. Fixed on 2026-11-17 with a stronger resting edge, ink at 60% (below).

**The accent is a blue.** Sky is the most common data-series hue. The accent stays out of the chart except for the open question's spotlight ring, and the primary fill is deeper than typical series blues. Next to a blue chart it can still read as part of the same family.

## 2026-11-17: tokens added with the components

Building the reading-screen components turned up five roles the palette didn't have. Adi chose each one; nothing was hard-coded in the meantime.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--color-link-hover` | `oklch(0.44 0.115 249)` | `oklch(0.835 0.081 249)` | link text, hovered: one step further from the page than `link` |
| `--color-control-edge` | `oklch(0.62 0 0)` | `oklch(0.69 0 0)` | a text input's edge |
| `--color-disabled` | `oklch(0.93 0 0)` | `oklch(0.255 0 0)` | a disabled control's fill |
| `--color-on-disabled` | `oklch(0.62 0 0)` | `oklch(0.69 0 0)` | a disabled control's label |
| `--color-highlight` | `oklch(0.965 0 0)` | `oklch(0.209 0 0)` | the band behind a list note while its mark pair is active |

- **Input edge, not a filled field.** An input is the one place a visible edge does work: WCAG 1.4.11 needs a field's boundary at 3:1. `control-edge` reaches 3.49:1 on the page (Lc 61) and 6.72:1 in dark mode. Fields have no fill, so they stay inside the no-container rule.
- **Errors are ink, with an icon.** *Superseded 2026-11-26: errors have their own red (`error`), below.* There is no error hue. Pink belongs to Unreadable and red would be a sixth color fighting the chart. An invalid field's edge darkens to `ink`, and the message is ink text after an alert icon, so the error never rests on color.
- **Disabled is neutral and exempt.** Disabled controls are exempt from contrast rules (WCAG 1.4.3). `on-disabled` on `disabled` is still about 3:1 (2.96:1 light, 5.68:1 dark), so the label stays legible.
- **The highlight band is a faint neutral.** It's a background, not an edge, so the rule against boxes isn't broken: it appears only around the active note, and the active pair's pastel marks do the real work. Ink, ink-muted, link and link-hover all pass as text on it in both modes (ink-muted is the lowest at 4.98:1 light).

**Dark mode: floating pills sink below the page (option B).** In dark mode the selected icon button's sky wash (`secondary`, `oklch(0.255 0.053 249)`) had the same lightness as the pill surface (`oklch(0.255 0 0)`): 1.00:1, so the selected setting blended into its pill. Three fixes were compared on `/components` with a review panel:

| Option | Selected fill | Pill surface | Fill on surface | Icon on fill |
| --- | --- | --- | --- | --- |
| A: lighter selected fill | `oklch(0.545 0.142 249)`, white icon | `oklch(0.255 0 0)` | 3.19:1 | 4.95:1 |
| **B: darker pill (chosen)** | `oklch(0.255 0.053 249)` (unchanged) | `oklch(0.12 0 0)` | **1.29:1** | 9.38:1 |
| C: both, split | `oklch(0.52 0.136 249)`, white icon | `oklch(0.215 0 0)` | 3.19:1 | 5.5:1 |

Adi chose B after comparing all three. It keeps `secondary` a quiet wash, so the secondary button doesn't turn into a mid-blue that competes with the primary, and it changes only the surface.

**What B doesn't reach.** The selected fill is about **1.29:1** against the pill, well under the 3:1 that WCAG 1.4.11 asks of a selected state's indicator. 3:1 isn't reachable this way: the wash is so close to black that even a black surface gives 1.33:1. The selected state is still carried by other means: the icon is sky (`on-secondary`, 9.38:1 on the fill) where the others are muted gray, the fill itself is a visible hue shift, and `aria-pressed` reports it to assistive technology. This is a known gap, accepted by choice.

**The ring carries the pill.** The surface (L 0.12) now sits below the dark page (L 0.185), only 1.09:1 apart, so the pill reads by its 1px ring, which is drawn outside it, over the page. The dark ring rises from 8% to **16% white**: **1.60:1 against the page** (was 1.22:1) and 1.74:1 against the pill. The test now holds it at 1.5:1 or more. List markers at rest follow the nav: the same surface and ring.

Everything on the darker surface still passes, and most gained: ink 17.28:1, ink-muted 10.28:1 (Lc 64.2), link 10.94:1, focus 10.94:1, ink on the hover and pressed fills 14.09:1 and 11.63:1, list marker numerals 17.33:1. Light mode is unchanged.

**Hover and pressed fills for quiet controls.** Text buttons and unselected icon buttons used to change only their text or icon color on hover, which was too subtle. They now take a neutral fill. No existing token worked: in dark mode `highlight` is darker than the pill surface, and `disabled` and `secondary` match it (1:1). The fills are translucent, like `nav-edge`, so one value works on the page and on a floating pill. Adi chose the stronger of two proposals.

| Token | Light | Dark | Against page / pill surface |
| --- | --- | --- | --- |
| `--color-fill-hover` | `oklch(0 0 0 / 0.06)` | `oklch(1 0 0 / 0.1)` | 1.14 / 1.14:1 light, 1.30 / 1.36:1 dark |
| `--color-fill-pressed` | `oklch(0 0 0 / 0.1)` | `oklch(1 0 0 / 0.16)` | 1.25 / 1.25:1 light, 1.60 / 1.67:1 dark |

On hover and press the text or icon turns `ink`, which stays at 8.04:1 or better on either fill over either surface (the test checks all eight, compositing the fill first). A hovered unselected icon button stays distinct from the selected one: gray against the sky wash, and ink against the sky icon. The selected button keeps its own `secondary-hover` and `secondary-active`.

**Confirmed's icon moves to mint.** The check circle was built on its own `lime` ramp (129°, L 0.84), 26° from the chip's mint, so on `/components` it read as a different green from its chip. It was also light, 1.3:1 against the light chip and 1.5:1 against the dark one, so only the dark check drawn on it carried the shape. It is now built like the other three icons: the status's hue at full share and L 0.45, remapped in dark mode.

| | Light | Dark | Against the chip fill |
| --- | --- | --- | --- |
| Before | `oklch(0.84 0.207 129)` | `oklch(0.365 0.09 129)` | 1.3:1 (Lc 13) light, 1.5:1 (Lc 0) dark |
| After | `oklch(0.45 0.089 155)` | `oklch(0.83 0.164 155)` | 5.95:1 (Lc 72) light, 9.8:1 (Lc 74) dark |

The circle stays solid, and the check on it now takes the chip fill's color (`confirmed`), so it cuts through to the chip at the same contrast in both modes. The dark `on-confirmed` check would have failed on the darker circle. The `lime` ramp is gone, and a test now holds each status's fill, icon and text to one hue.

**Theme scoping.** The generator now also writes `[data-theme="light"]` and `[data-theme="dark"]` blocks, so a subtree can force a mode. The `/components` review page sets it on `<html>` from a System / Light / Dark switch. With no attribute, the page still follows `prefers-color-scheme`. The nav shadow moved to `@theme inline` so it reads the nearest subtree's colors.

## 2026-11-17: the marks' resting edge darkens to ink at 60%

Decided by Adi from the `/test-screen` review panel, on the ferry sample chart.

**Why.** At rest a mark's edge was the floating pill's ring, black at 6%: 1.14:1 on the chart's white. On a white part of a chart the mark had no shape, only a numeral that could pass for one of the chart's own labels. The review compared five resting edges, measured where the edge is drawn (on the chart's white, and over its blue bars, `#3d6fb4` and the half-year `#7f9fcf`), and against the active edge, `#181818`:

| Resting edge | On white | Over a bar | Over the 2025 bar | Against the active edge |
| --- | --- | --- | --- | --- |
| Black at 6% (was) | 1.14:1 | 1.10:1 | 1.12:1 | 15.54:1 |
| Ink at 24% | 1.68:1 | 1.37:1 | 1.52:1 | 10.57:1 |
| Ink at 40% | 2.53:1 | 1.71:1 | 2.06:1 | 7.01:1 |
| **Ink at 60% (chosen)** | **4.64:1** | 2.24:1 | 3.11:1 | **3.83:1** |
| Solid `#181818` | 17.76:1 | 3.49:1 | 6.56:1 | 1.00:1 |

- **Chosen: ink at 60%.** It clears 3:1 on white, so the mark reads as a shape and not as a stray label, and it stays 3.83:1 from the active edge, so rest and active never differ by the pastel alone.
- **Rejected: solid `#181818`.** Resting and active marks would share one edge and differ only by the pastel, the active mark's 1.15× size and the other marks fading.
- **Rejected: 24% and 40%.** Both stay under 3:1 on white.
- Over a bar the edge matters less: the white fill already draws the mark at 5.08:1 against the blue.

**Tokens.** Both are ink (L 0.21) at 60%:

| Token | Light | Dark | Where it's drawn | Against it | Against the active edge |
| --- | --- | --- | --- | --- | --- |
| `mark-edge` (chart marks, fixed) | `oklch(0.21 0 0 / 0.6)` | same | the chart's white | 4.64:1, Lc 72 | 3.83:1 |
| `mark-list-edge` (list markers) | `oklch(0.21 0 0 / 0.6)` | `oklch(0.945 0 0 / 0.6)` | the page | 4.57:1, Lc 70 (dark: 6.26:1, Lc 45) | 3.72:1 (dark: 5.96:1) |

**List markers too.** They take the same edge, ink at 60%, in their own theme: dark ink on the light page, light ink on the dark one. Nothing broke: the active list marker keeps its pastel and `#181818` edge, the focus ring's 3px offset still clears it, and the list marker's fill still follows the floating pills' surface. The cost: nine ringed markers make the note lists a little heavier than the faint rings did.

**Tests.** The contrast test now requires both edges as UI pairs (3:1 and Lc 30): `mark-edge` on `mark`, `mark-list-edge` on `page`, in both modes. A new test holds each resting edge at least 3:1 from the active edge, in both modes. Before this, both edges were only reported.

## 2026-11-17: a pinned pair's edge doubles to 2px

Decided by Adi, from the Phase 1 review of `/test-screen` (`reading.md`). A pin used to change nothing you could see: the active look is the same whether the pair is hovered, focused or pinned, so Enter on a focused mark, or a click on a mark already under the pointer, showed no change at all.

- **While a pair is active and pinned, both of its marks take a 2px edge** in `mark-edge-active` (`#181818`), instead of 1px. The width is a token, `--mark-edge-pinned` (2px, in `globals.css` beside the focus tokens), applied by `Mark` as `ring-(length:--mark-edge-pinned)` when `active` and `pinned` are both set.
- **No new color.** The edge keeps `mark-edge-active` on the same pastels, so every contrast pair holds as tested. The pin shows by weight, and `aria-pressed` carries it for a screen reader.
- **Not the color of the pastel, and not a second ring.** A deeper pastel would have meant four new fills to test against the numeral; a ring outside the edge would have crowded the 3px focus offset on list markers.
- **What holds.** A chart mark's 2px edge grows with it to 2.3px at 1.15×, and still clears the 5px focus-ring offset. A list marker's 2px edge leaves 1px of page before its 3px-offset ring.

## 2026-11-18: the pastel order keeps apricot and coral apart

Decided by Adi. Only the order changes; the four colors keep their values.

- **Pairs take the pastels in the order aqua, coral, lavender, apricot.** The `mark-pair-1` … `mark-pair-4` tokens are numbered in that order (`palette.ts`, regenerated into `globals.css`), so `pastelFor` is unchanged: claims take them from the first (1 aqua, 2 coral, 3 lavender, 4 apricot, 5 aqua …), limits from the third (A lavender, B apricot, C aqua, D coral, E lavender), and claim 1 and limit A still never match.
- **Why:** apricot (60°) and coral (30°) are the closest pair, 30° apart, and the old order (aqua, lavender, apricot, coral) put them next to each other: claim 3 → 4 and limit A → B went apricot → coral, two orange-pinks a reader moving down the notes could take for one. Now the cycle's neighbors are 98° to 170° apart (aqua–coral 170°, coral–lavender 98°, lavender–apricot 128°, apricot–aqua 140°), wrap-around included.
- **What holds:** every contrast pair, since the same four fills are tested against the same numeral and edge; each pastel stays 30° or more from every status hue. `npm run test:color` also checks now that the tokens follow `PASTELS` and that no two neighbors in the cycle are the closest pair.
- `/components` labels each active mark with its pastel and draws the limits' row with the pastels limits actually take (it had drawn A to D with pastels 1 to 4).
- `pastelFor` moved from `Mark.tsx`, a client module, to `src/components/ui/pastel.ts`, so the `/components` page, a server component, can call it; `pastel.test.ts` (`npm run test:ui`) checks the claims' and limits' sequences.

## 2026-11-19: `mark-stripe`, the stripes in a whole-chart limit's marker

Decided by Adi on `/proto/offchart` with the "Striped" version (`docs/decisions/reading.md`, 2026-11-19). A limit with no chart mark has a list marker with faint 45° stripes, at all times.

| Token | Light | Dark | For |
| --- | --- | --- | --- |
| `--color-mark-stripe` | `oklch(0.21 0 0 / 0.09)` (ink at 9%) | `oklch(0.945 0 0 / 0.15)` (dark mode's ink at 15%; 21% since 2026-11-20, below) | the stripes in the list marker of a limit with no chart mark |

- **Built like the other edges in `palette.ts`:** neutral, at ink's lightness, with an explicit dark value. Dark mode's ink is `remap(0.21)` = 0.945. The alphas are `STRIPE_ALPHA` (0.09 light, 0.15 dark). The marker under the stripes is `mark-list`, white in light mode and the pills' 0.12 surface in dark.
- **Contrast:** the stripes are 1.2:1 on the marker in light mode (Lc 9.8) and 1.38:1 in dark. They're reported as a **decorative** pair, `mark-stripe` on `mark-list`, so they aren't held to a floor.
- **A new text pair** checks the marker's letter where it crosses a stripe: `mark-list-ink` on `mark-stripe@mark-list` reaches 14.79:1 and Lc 92.3 in light mode, and 12.53:1 and Lc 92.6 in dark. Without stripes the figures are 17.76:1 and 17.33:1.
- **A new test** holds the values: ink at 9% in light mode, dark mode's ink at 15% in dark, and the decorative pair present in both modes.
- **Compared:** ink at 6, 9, 12 and 15% in both modes.

## 2026-11-19: the washes lighten to 0.94, the secondary hover to 0.915

Decided by Adi in two rounds on a `/proto/fills` picker (in git at commits c1a6f5a and 844eeb4, deleted after). The picker showed `/test-screen` and `/components`, in light mode.

| Token | Light mode, was | Light mode, now | Dark mode |
| --- | --- | --- | --- |
| `secondary` (secondary buttons, the theme switch's selected button) | L 0.93 | **L 0.94** | unchanged, L 0.255 |
| `confirmed`, `unconfirmed`, `unreadable`, `question` (status chips) | L 0.93 | **L 0.94** | unchanged, L 0.255 |
| `secondary-hover` | L 0.90 | **L 0.915** | unchanged, L 0.30 |
| `secondary-active` (pressed) | L 0.87 | L 0.87, unchanged | unchanged |

- **Hue and tint share stay.** Every value comes from the same `tone()` at each token's hue and 0.8 of its share. Chroma falls a little with the lightness, because the share is of a smaller ceiling: mint goes from 0.073 to 0.061, butter from 0.094 to 0.081, sky from 0.026 to 0.022 and pink from 0.028 to 0.024 in sRGB.
- **In `palette.ts`:** `WASH_L` (0.94) and `WASH_HOVER_L` (0.915). Dark mode is pinned to the old remap (`washDark`, `washHoverDark`), so every dark value is byte-for-byte what it was.

**Round 1: the rest fill, all five washes together.** Compared at L 0.93 (today), 0.935, 0.94, 0.945 and 0.95, with the hover at 0.90.

| Rest | Fill against the page / the white pill | Rest → hover (0.90) |
| --- | --- | --- |
| 0.93 (was) | 1.15–1.19:1 / 1.20–1.24:1 | 0.030, 1.10:1 |
| **0.94 (chosen)** | **1.12–1.15:1 / 1.17–1.20:1** | 0.040, 1.13:1 |
| 0.95 | 1.09–1.12:1 / 1.14–1.17:1 | 0.050, 1.16:1 |

The ranges run from mint (lowest) to pink (highest). At 0.945 and 0.95 the hover became 1.5 to 1.7 times the press step, so hovering read as a bigger change than pressing. Chips on an active note's band (L 0.965) fall to 1.05–1.09:1 at 0.94, from 1.08–1.12:1.

**Round 2: the hover, with the rest fixed at 0.94.** Compared at 0.90 (today), 0.905, 0.91 and 0.915, with pressed at 0.87.

| Hover | Rest → hover | Hover → pressed | `on-secondary` on the hover |
| --- | --- | --- | --- |
| 0.90 (was) | 0.040, 1.13:1 | 0.030, 1.10:1 | 5.53:1, Lc 66.0 |
| 0.905 | 0.035, 1.11:1 | 0.035, 1.12:1 | 5.61:1, Lc 67.0 |
| 0.91 | 0.030, 1.09:1 | 0.040, 1.13:1 | 5.70:1, Lc 67.9 |
| **0.915 (chosen)** | **0.025, 1.08:1** | **0.045, 1.15:1** | **5.79:1, Lc 68.8** |

**Contrast now, in light mode:**
- **Labels on the rest fills:** `on-secondary` on `secondary` is 6.24:1 (Lc 73.6). Chip text reaches 14.72 to 15.19:1.
- **Pressed:** 5.03:1 (Lc 60.5), unchanged.
- **The tests:** every required pair still passes. The secondary button's shape against the page, reported only, is 1.14:1.

**Not chosen:**
- **Rest:** 0.93 (the old one), 0.935, 0.945 and 0.95.
- **Hover:** 0.90 (the old one), 0.905 and 0.91.

**Why:** Adi picked them and gave no reason. Inferred by Claude, not stated by Adi:
- **Rest at 0.94:** it's the lightest rest at which the step to hover stays close to the press step.
- **Hover at 0.915:** it makes hover the quietest step and press the clearest one. Moving the pointer over a button barely changes it; pressing it does.

## 2026-11-19: Confirmed and Unconfirmed fills at half their share

Decided by Adi on a `/proto/chips` control panel (in git at commit 3d7ab56, deleted after). The panel showed `/test-screen` with Confirmed, Unconfirmed and Waiting side by side, and `/components`, in light mode.

**Why (Adi):** Confirmed (mint) and Unconfirmed (butter) looked too intense next to the Waiting chip (sky), in both the fill and the icon.

**Why they did:** each wash takes the same fraction of its own hue's gamut ceiling (0.8 of the share). Near white, mint's and butter's ceilings are far higher than sky's, so the same fraction gave them 3 to 4 times Waiting's chroma: 0.061 and 0.081 against 0.022.

**Chosen:** both fills at **0.5 of their hue's share**, in light mode only. Lightness (0.94) and hue don't change. The icons stay at their full share, as they were.

| Token | Light mode, was | Light mode, now | Dark mode |
| --- | --- | --- | --- |
| `confirmed` (mint 155°) | `oklch(0.94 0.061 155)`, share ×0.8 | **`oklch(0.94 0.038 155)`, ×0.5** | unchanged, `oklch(0.255 0.04 155)` |
| `unconfirmed` (butter 98°) | `oklch(0.94 0.081 98)`, ×0.8 | **`oklch(0.94 0.05 98)`, ×0.5** | unchanged, `oklch(0.255 0.037 98)` |

In P3 they're `oklch(0.94 0.043 155)` and `oklch(0.94 0.059 98)`. Waiting's fill is 0.022, unchanged.

**In `palette.ts`:**
- The two fills take `CHIP_FILL_K` (0.5).
- Their dark override, `chipFillDark`, keeps the washes' 0.8. A dark override can now carry its own share multiplier (`k`), so dark mode is byte-for-byte what it was.
- Six light-mode lines changed in `globals.css` and nothing else.

**Contrast, light mode** (before → after):

| Pair | Before | After |
| --- | --- | --- |
| Chip text on Confirmed | 15.19:1 | 15.06:1 (Lc 93.6) |
| Chip text on Unconfirmed | 14.94:1 | 14.91:1 (Lc 92.9) |
| Confirmed's icon on its fill, and the check on the icon | 6.10:1 | 6.05:1 |
| Unconfirmed's icon on its fill | 6.25:1 | 6.24:1 |

Every icon-and-fill combination the panel offered stayed between 6.02 and 6.26:1, far above the 3:1 floor. Lightness sets the contrast here, and share barely moves it.

**Compared, as share multipliers.** The fills ran 0.8 (today), 0.7, 0.6, 0.5, 0.45, 0.4, 0.35 and 0.3. The icons ran 1.0 (today), 0.9, 0.8, 0.7, 0.6, 0.5 and 0.4.

| Multiplier | 0.8 | 0.7 | 0.6 | **0.5** | 0.45 | 0.4 | 0.35 | 0.3 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Confirmed fill chroma | 0.061 | 0.054 | 0.046 | **0.038** | 0.034 | 0.030 | 0.027 | 0.023 |
| Unconfirmed fill chroma | 0.081 | 0.070 | 0.060 | **0.050** | 0.045 | 0.040 | 0.035 | 0.030 |

| Multiplier | 1.0 | 0.9 | 0.8 | 0.7 | 0.6 | 0.5 | 0.4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Confirmed icon chroma | 0.089 | 0.080 | 0.071 | 0.062 | 0.053 | 0.044 | 0.035 |
| Unconfirmed icon chroma | 0.083 | 0.075 | 0.066 | 0.058 | 0.050 | 0.041 | 0.033 |

**Where the hue stops reading as green or yellow.** These were judged by eye from rendered chips beside Waiting (Chromium, sRGB), not by a formula:
- **Confirmed fill:** borderline at 0.35 (barely mint), lost at 0.3 (pale gray).
- **Unconfirmed fill:** borderline at 0.4 (cream-yellow), lost at 0.35 (cream) and 0.3 (beige).
- **Confirmed icon:** borderline at 0.5 (gray-green), lost at 0.4 (slate).
- **Unconfirmed icon:** borderline at 0.6 (olive-brown), lost at 0.5 (taupe) and 0.4 (gray-brown). Butter at L 0.45 is already olive at full share, so it's the first to go.

The chosen 0.5 for both fills sits clear of every flag. Blue holds its hue at much lower chroma than green or yellow, which is why Waiting reads as blue at 0.022.

**Not chosen:**
- **Fills:** 0.8 (the old value), 0.7, 0.6, 0.45, 0.4, 0.35 and 0.3.
- **Icons:** every value below 1.0. The icons stay as they were.

## 2026-11-19: Confirmed and Unconfirmed icons at L 0.475

Decided by Adi on a `/proto/icons` control panel (in git at commit 0212af1, deleted after). The panel showed `/test-screen` with Confirmed, Unconfirmed and Waiting side by side, and `/components`, in light mode.

**Why (Adi):** both icons looked darker than the Waiting icon.

**Chosen:** `confirmed-icon` and `unconfirmed-icon` at **L 0.475** in light mode, from 0.45. Hue and share (the full share) don't change, so chroma follows each hue's ceiling at the new lightness. The other two icons, `unreadable-icon` and `question-icon`, stay at L 0.45.

| Token | Light mode, was | Light mode, now | Dark mode |
| --- | --- | --- | --- |
| `confirmed-icon` (mint 155°) | `oklch(0.45 0.089 155)` | **`oklch(0.475 0.093 155)`** | unchanged, `oklch(0.83 0.164 155)` |
| `unconfirmed-icon` (butter 98°) | `oklch(0.45 0.083 98)` | **`oklch(0.475 0.088 98)`** | unchanged, `oklch(0.83 0.154 98)` |

In P3 they're `oklch(0.475 0.13 155)` and `oklch(0.475 0.102 98)`. The Waiting icon is `oklch(0.45 0.117 249)`, unchanged.

**In `palette.ts`:**
- Both icons take `CHIP_ICON_L` (0.475).
- Their dark override, `chipIconDark`, is `remap(0.45)` (L 0.83), so dark mode is byte-for-byte what it was.
- Six light-mode lines changed in `globals.css`, all for these two tokens.

**Contrast, light mode:**

| Pair | Was (L 0.45) | Now (L 0.475) |
| --- | --- | --- |
| Confirmed's icon on its fill | 6.05:1, Lc 73.5 | **5.42:1, Lc 70.5** |
| The check (in the fill color) on the circle | 6.05:1, Lc 77.3 | **5.42:1, Lc 74.5** |
| Unconfirmed's icon on its fill | 6.24:1, Lc 74.0 | **5.60:1, Lc 71.1** |

All three are UI pairs held to 3:1 and Lc 30, and all pass.

**Compared:** lightness 0.40 to 0.60 in steps of 0.025, each icon on its own slider, with hue and share fixed.

| Lightness | 0.40 | 0.425 | 0.45 | **0.475** | 0.50 | 0.525 | 0.55 | 0.575 | 0.60 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Confirmed icon chroma | 0.079 | 0.084 | 0.089 | **0.093** | 0.098 | 0.103 | 0.108 | 0.113 | 0.118 |
| Confirmed on its fill | 7.53:1 | 6.76:1 | 6.05:1 | **5.42:1** | 4.86:1 | 4.36:1 | 3.92:1 | 3.52:1 | 3.18:1 |
| Unconfirmed icon chroma | 0.074 | 0.079 | 0.083 | **0.088** | 0.093 | 0.097 | 0.102 | 0.106 | 0.111 |
| Unconfirmed on its fill | 7.73:1 | 6.95:1 | 6.24:1 | **5.60:1** | 5.03:1 | 4.52:1 | 4.07:1 | 3.66:1 | 3.31:1 |

Every value stayed at 3:1 or more. The tightest was Confirmed at 0.60: 3.18:1, Lc 53.7, and Lc 58.1 for the check.

**What the panel showed:**
- **Chroma.** At L 0.45 sky's gamut ceiling is higher than mint's or butter's, so at full share Waiting gets more chroma (0.117) than either. Mint only reaches it at about L 0.60, and butter peaks at 0.111 in this range.
- **The solid-disc finding.** Shape matters as much as color. Confirmed is a solid disc and Unconfirmed is half filled, while Waiting is a thin outline. At the same lightness a solid shape carries far more ink, so it reads darker and heavier. Matching Waiting's weight takes much less than matching its chroma, which is why a small step was enough.

**Not chosen:** 0.40, 0.425, 0.45 (the old value), 0.50, 0.525, 0.55, 0.575 and 0.60, for each icon.

## 2026-11-20: Unconfirmed is hue 95 in light mode

Decided by Adi on a `/proto/butter` control panel (in git at commit 0eb2b2c, deleted after), with Confirmed, Unconfirmed and Waiting side by side on `/test-screen` and every chip on `/components`, in light mode.

**Why (Adi):** the Unconfirmed fill looked like urine. Hue 98 leans green. He wanted a warmer yellow, leaning a little toward orange.

**Chosen:** the butter ramp moves to **hue 95** in light mode. The fill stays at share ×0.5 and the icon at L 0.475 with the full share. In dark mode Unconfirmed stayed on 98, on its own ramp, `butterDark`. *Dark mode moved to 95 too, later the same day ("Unconfirmed is hue 95 in dark mode too", below), and `butterDark` is gone.*

| Token | Light mode, was | Light mode, now | Dark mode |
| --- | --- | --- | --- |
| `unconfirmed` (fill) | `oklch(0.94 0.05 98)` | **`oklch(0.94 0.042 95)`** | hue 98, see the next entry for its new L |
| `unconfirmed-icon` | `oklch(0.475 0.088 98)` | **`oklch(0.475 0.087 95)`** | unchanged, `oklch(0.83 0.154 98)` |

In P3 they're `oklch(0.94 0.051 95)` and `oklch(0.475 0.101 95)`.

**Contrast, light mode:** chip text on the fill is 14.89:1 (Lc 92.8), and the icon on the fill is 5.61:1 (Lc 71.1).

**Hue spacing:** butter at 95 is **35° from apricot** (60°), above the 30° every status hue keeps from every mark pastel. A new test checks that gap on the generated values of every status fill and icon, in both modes. It also checks Unconfirmed's hue directly: 95 in light mode, 98 in dark, with fill and icon matching in each.

**Compared:** hue 98 (today), 95, 92, 90, 87, 85, 82 and 80. The fill's share multiplier was ×0.5 (today), 0.6, 0.7 and 0.8. The icon followed the hue at L 0.475 and full share.

| Hue | Icon chroma | Fill chroma at ×0.5 / 0.6 / 0.7 / 0.8 | Distance from apricot |
| --- | --- | --- | --- |
| 98 (was) | 0.088 | 0.050 / 0.060 / 0.070 / 0.081 | 38° |
| **95 (chosen)** | 0.087 | **0.042** / 0.051 / 0.060 / 0.068 | 35° |
| 92 | 0.087 | 0.037 / 0.044 / 0.052 / 0.059 | 32° |
| 90 | 0.087 | 0.034 / 0.041 / 0.048 / 0.054 | 30° |
| 87 | 0.087 | 0.030 / 0.036 / 0.043 / 0.049 | 27° |
| 85 | 0.087 | 0.028 / 0.034 / 0.040 / 0.045 | 25° |
| 82 | 0.088 | 0.026 / 0.031 / 0.036 / 0.041 | 22° |
| 80 | 0.088 | 0.024 / 0.029 / 0.034 / 0.039 | 20° |

**Findings:**
- **Contrast:** icon on fill was 5.60 to 5.66:1 at every pair.
- **Chroma:** warmer hues lose chroma at the same share, because the gamut's ceiling near white is lower there. Today's 0.050 came back at about ×0.6 on 95, ×0.7 on 92 or ×0.8 on 90. The chosen ×0.5 on 95 is a little quieter, at 0.042.
- **Looks** (judged by eye from renders, not by a formula): 95 to 90 read as a warmer yellow with the green gone. From 87 down they shaded toward peach. 80 at ×0.8 read as peach-cream, close to the apricot and coral marks.
- **Hues below 90 come within 30° of apricot.** Apricot would have had to move to hue − 30, which narrows the apricot–coral gap from 30° to 27° (at 87), 25° (85), 22° (82) or 20° (80). Coral could have moved down with it, as far as 14°, 30° from pink. Apricot didn't move.

**Not chosen:**
- **Hue:** 98 (the old value), 92, 90, 87, 85, 82 and 80.
- **Share:** ×0.6, 0.7 and 0.8.

## 2026-11-20: Unconfirmed's dark fill at L 0.27

Decided by Adi on a `/proto/dark-chips` control panel (in git at commit 0eb2b2c, deleted after), in dark mode.

**Why (Adi):** in dark mode the Confirmed and Unconfirmed fills were less visible than Waiting's. At L 0.255 Waiting's chroma is 0.053, Confirmed's 0.040 and Unconfirmed's 0.037.

**Chosen:** Unconfirmed's dark fill at **L 0.27**, share ×0.8 as before, on hue 98: `oklch(0.27 0.04 98)` (P3 `oklch(0.27 0.046 98)`). Confirmed is unchanged. Light mode doesn't change. *The hue moved to 95 later the same day (below); the L holds.*

**Contrast, dark mode:** chip text on the fill is 12.80:1 (Lc 92.7), and the icon on the fill is 8.96:1 (Lc 70.1). Both were 13.40:1 and 9.38:1 at L 0.255.

**Compared, per chip:** lightness 0.255 (today), 0.27, 0.285, 0.30, 0.315 and 0.33, and share ×0.8 (today), 0.9 and 1.0.

| Lightness | Confirmed chroma ×0.8 / 0.9 / 1.0 | Unconfirmed chroma ×0.8 / 0.9 / 1.0 | Chip text, Confirmed / Unconfirmed |
| --- | --- | --- | --- |
| 0.255 (was) | 0.040 / 0.045 / 0.050 | 0.037 / 0.042 / 0.047 | 13.24 / 13.40:1 |
| **0.27** | 0.042 / 0.048 / 0.053 | **0.040** / 0.045 / 0.050 | 12.63 / **12.80:1** |
| 0.285 | 0.045 / 0.050 / 0.056 | 0.042 / 0.047 / 0.053 | 12.01 / 12.20:1 |
| 0.30 | 0.047 / 0.053 / 0.059 | 0.044 / 0.050 / 0.055 | 11.39 / 11.58:1 |
| 0.315 | 0.049 / 0.056 / 0.062 | 0.046 / 0.052 / 0.058 | 10.77 / 10.97:1 |
| 0.33 | 0.052 / 0.058 / 0.065 | 0.049 / 0.055 / 0.061 | 10.16 / 10.37:1 |

**Findings:**
- **Contrast:** share barely moved the text contrast; lightness set it. Every step kept chip text above 10:1 and icons above 7.2:1 on their fills.
- **Matching Waiting's 0.053:** Confirmed would have reached it at L 0.27 ×1.0 or L 0.30 ×0.9, and Unconfirmed at L 0.285 ×1.0. The chosen Unconfirmed reaches 0.040: brighter by lightness, not by chroma.

**Not chosen:**
- **Unconfirmed:** L 0.285 to 0.33, and share ×0.9 or 1.0.
- **Confirmed:** every change (it stays at L 0.255, ×0.8).

## 2026-11-20: active mark pastels are a soft gradient

Decided by Adi on a `/proto/mark-gradient` control panel (in git at commit 0eb2b2c, deleted after), on chart marks and list markers, in both modes.

**Why:** Adi chose it.

**Chosen:** each active pastel runs top to bottom from **0.02 lighter** to **0.02 darker** in L, centered on the flat pastel, with the same hue and share. It applies to chart marks and list markers alike, in both modes, since the pastels sit on the chart image and don't change with the theme.

**The stops are tokens:** `mark-pair-1-top` … `mark-pair-4-bottom` (eight, fixed in both modes), generated from `MARK_GRADIENT` (0.02) in `palette.ts`.

| Pastel | Top | Flat (unchanged) | Bottom |
| --- | --- | --- | --- |
| aqua 200° | `oklch(0.93 0.048 200)` | `oklch(0.91 0.062 200)` | `oklch(0.89 0.076 200)` |
| coral 30° | `oklch(0.92 0.034 30)` | `oklch(0.9 0.044 30)` | `oklch(0.88 0.054 30)` |
| lavender 292° | `oklch(0.92 0.039 292)` | `oklch(0.9 0.05 292)` | `oklch(0.88 0.06 292)` |
| apricot 60° | `oklch(0.93 0.042 60)` | `oklch(0.91 0.054 60)` | `oklch(0.89 0.068 60)` |

Chroma rises toward the bottom: the same share of a larger ceiling at lower L.

**How it fades:**
- `Mark` keeps the flat pastel as its background, fading over 150 ms as before.
- It adds a `::before` layer with the gradient (`bg-linear-to-b`, interpolated in oklab). The layer is clipped to the mark's shape by `overflow-hidden`, and sits behind the numeral (`isolate`, `-z-10`).
- The layer's opacity goes from 0 to 1 when the pair lights up, over the same 150 ms ease-out. It fades back out the same way.
- Under reduced motion it switches instantly, like the rest of the mark.
- A gradient set straight as a background image would have snapped on, because background images can't be faded that way.
- A whole-chart limit's striped marker is never active, so it never shows the gradient.

**Contrast:**
- **The numeral** (`mark-ink`) on each darkest stop: aqua 13.12:1 (Lc 84.9), coral 12.15:1 (80.3), lavender 12.21:1 (80.6), apricot 12.61:1 (82.5). The flat pastels give 12.98 to 13.89:1.
- **The active edge** (`mark-edge-active`) on each darkest stop shows the same figures.
- **The tests** now require both pairs on every `-bottom` stop, and check that each stop is its pastel's L ± 0.02 on the same hue, identical in both modes.

**Compared:** spreads of none (today, flat), ±0.01, ±0.015, ±0.02 and ±0.03. The numeral on the darkest stop ran from 13.89:1 at flat to 11.74:1 at coral ±0.03.

**Findings:**
- ±0.01 was barely visible.
- ±0.02 reads as soft shading: lit from above, starting to read as raised.
- ±0.03 reads clearly as a bead, especially in light mode, where the dark edge outlines it.

**The exception to "nothing is elevated."** This is the one deliberate exception, and it's Adi's choice.
- **What changes:** only an active mark is shaded, so the pair you're on stands slightly forward from the chart and the list.
- **What still holds:**
  - No shadow token exists, and nothing else is shaded or lifted.
  - Resting marks stay flat white.
  - The floating pill still has only its 1px edge.
  - Every other surface stays flat.

See `docs/decisions/surfaces.md`, 2026-11-20.

**Not chosen:** flat (the old look), ±0.01, ±0.015 and ±0.03.

## 2026-11-20: Unconfirmed is hue 95 in dark mode too

Decided by Adi, after the light-mode move to 95 (above), on Claude's recommendation.

**Why:**
- **The green lean shows most in dark mode.** It's strongest in bright, light yellows, and in dark mode Unconfirmed's icon is exactly that: L 0.83 at chroma 0.154.
- **One hue in both themes.** A status should read as the same hue in either theme.
- **It costs almost nothing.** The dark-mode figures barely move (table below).

**Chosen:** the `butterDark` ramp is gone. Unconfirmed's dark fill and icon take the butter ramp, hue 95, so the status is one hue in both modes. The fill keeps L 0.27 at share ×0.8, and the icon keeps L 0.83 (the remap of 0.45) at full share.

| Token, dark mode | Was (hue 98) | Now (hue 95) |
| --- | --- | --- |
| `unconfirmed` | `oklch(0.27 0.04 98)` | `oklch(0.27 0.039 95)` (P3 `oklch(0.27 0.046 95)`) |
| `unconfirmed-icon` | `oklch(0.83 0.154 98)` | `oklch(0.83 0.153 95)` (P3 `oklch(0.83 0.177 95)`) |

**Contrast, dark mode:** chip text on the fill is 12.82:1 (Lc 92.7), was 12.80:1. The icon on the fill is 8.93:1 (Lc 69.9), was 8.96:1.

**What changed:**
- **`globals.css`:** only these two dark-mode tokens changed, and light mode is identical.
- **The tests:** the hue test now holds Unconfirmed's fill and icon at 95 in both modes. Every status fill and icon still keeps 30° or more from every mark pastel; butter is 35° from apricot.

## 2026-11-20: a lighter Unconfirmed, shipped opaque

Decided by Adi on a `/proto/butter-opacity` control panel (in git at commit b8a76ce, deleted after), in light mode. The `/test-screen` copy showed Confirmed, Unconfirmed and Waiting side by side on the page and again on an active note's highlight band, with every chip on `/components`.

**Why (Adi):** a lighter Unconfirmed.

**Chosen:** the color the Unconfirmed fill gives **at 90% opacity on the page**, shipped as an **opaque** color: `oklch(0.944 0.038 95)`. That's L 0.944 at 0.475 of butter's share (`UNCONFIRMED_L`, `UNCONFIRMED_K` in `palette.ts`). It was `oklch(0.94 0.042 95)`, at L 0.94 and ×0.5. In P3 it's `oklch(0.944 0.045 95)`, the same share of the P3 ceiling, as for every token. The hue stays 95. The icon and dark mode don't change.

**Why it ships opaque:**
- **The contrast test checks it.** As an opaque color, the token is exactly what's on screen.
- **The rule holds.** DESIGN.md forbids opacity on a token, because it makes a color the contrast test never checked.
- **It looks the same everywhere.** A translucent fill shows what's under it: on an active note's band it mixed in the band's gray and went duller than on the page. The opaque color matches the 90% look on the page exactly, and stays that color on the band.

**Contrast, light mode:**
- **Chip text on the fill:** 15.07:1 (Lc 93.6). It was 14.89:1.
- **The icon on the fill:** 5.67:1 (Lc 71.9). It was 5.61:1.
- **The fill against what it sits on:** 1.13:1 against the page and 1.06:1 against the band. These are now reported as decorative pairs (`unconfirmed` on `page` and on `highlight`).
- **A new test** pins the exact opaque value, with no alpha.

**Compared:** the fill at 100% (today), 95, 90, 85, 80, 75, 70, 65 and 60% opacity, over the page (L 0.985) and the band (L 0.965), composited in gamma-encoded sRGB as browsers blend. The values were measured from the 8-bit result, so the last digit can wobble.

| Opacity | On the page | Text / icon there | Against the page | On the band | Against the band |
| --- | --- | --- | --- | --- | --- |
| 100% (was) | `oklch(0.94 0.042 95)` | 14.89 / 5.61:1 | 1.14:1 | same | 1.07:1 |
| 95% | `oklch(0.942 0.039 94)` | 14.99 / 5.64:1 | 1.13:1 | `oklch(0.942 0.04 95)` | 1.07:1 |
| **90% (chosen)** | **`oklch(0.944 0.038 95)`** | 15.09 / 5.68:1 | 1.12:1 | `oklch(0.942 0.038 94)` | 1.07:1 |
| 85% | `oklch(0.948 0.036 95)` | 15.19 / 5.72:1 | 1.12:1 | `oklch(0.945 0.036 95)` | 1.06:1 |
| 80% | `oklch(0.948 0.034 94)` | 15.29 / 5.76:1 | 1.11:1 | `oklch(0.945 0.034 94)` | 1.06:1 |
| 75% | `oklch(0.951 0.031 95)` | 15.39 / 5.79:1 | 1.10:1 | `oklch(0.946 0.031 93)` | 1.06:1 |
| 70% | `oklch(0.954 0.03 94)` | 15.49 / 5.83:1 | 1.10:1 | `oklch(0.948 0.03 94)` | 1.05:1 |
| 65% | `oklch(0.956 0.028 96)` | 15.59 / 5.87:1 | 1.09:1 | `oklch(0.948 0.027 93)` | 1.05:1 |
| 60% | `oklch(0.957 0.024 94)` | 15.70 / 5.91:1 | 1.08:1 | `oklch(0.951 0.026 95)` | 1.04:1 |

The shipped opaque color's own figures (15.07:1 and 5.67:1) differ from the 90% row in the second decimal: they're computed from the exact token rather than the 8-bit composite.

**Findings:**
- **Contrast:** lowering the opacity only ever raised text and icon contrast. What it reduced was how much the chip stands apart from what's under it, down to 1.04:1 on the band at 60%.
- **Background shift:** the same opacity looked different on the page and on the band.

**Not chosen:**
- **Opacities:** 100% (the old fill), 95, 85, 80, 75, 70, 65 and 60%.
- **A translucent fill at any value:** ruled out by the opacity rule.

## 2026-11-20: Unconfirmed's icon at L 0.45

Decided by Adi on a `/proto/light-tweaks` control panel (in git at commit 8db4a15, deleted after), in light mode.

**Why (Adi):** a slightly darker Unconfirmed icon.

**Chosen:** `unconfirmed-icon` at **L 0.45** in light mode, `oklch(0.45 0.083 95)` (P3 `oklch(0.45 0.096 95)`). It was L 0.475. Hue 95 and the full share stay. Confirmed's icon stays at 0.475. Dark mode doesn't change: the icon's dark value is the remap of 0.45 (L 0.83), as it already was.

**Contrast:** the icon on its fill is **6.32:1** (Lc 74.8). It was 5.67:1.

**Compared:** L 0.475 (the old value), 0.47, 0.465, 0.46, 0.455, 0.45, 0.445 and 0.44.

| L | 0.475 | 0.47 | 0.465 | 0.46 | 0.455 | **0.45** | 0.445 | 0.44 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Chroma | 0.087 | 0.086 | 0.085 | 0.085 | 0.084 | **0.083** | 0.082 | 0.081 |
| Icon on fill | 5.67:1 | 5.80 | 5.92 | 6.05 | 6.18 | **6.32** | 6.46 | 6.60 |

Darker only added contrast.

**Not chosen:** 0.475 (the old value), 0.47, 0.465, 0.46, 0.455, 0.445 and 0.44.

## 2026-11-20: the page brightens to #FDFDFD

*Superseded later the same day: the page went one step back, to `#FCFCFC` ("the page settles on #FCFCFC", below).*

Decided by Adi on the same `/proto/light-tweaks` panel, in light mode.

**Why (Adi):** a brighter page.

**Chosen:** the page at **L 0.993, `#FDFDFD`**. It was L 0.985, `#FAFAFA`.
- **Why 0.993 and not 0.9925:** it was picked as 0.9925, but the palette writes three decimals, so that rendered as 0.993. 0.993 is the `#FDFDFD` on screen and in `palette.ts`; 0.9925 exactly would be `#FCFCFC`.
- **Dark mode doesn't change:** `pageDark` pins the remap of 0.985, L 0.185.
- **Nothing else needed updating:** no other code hard-codes the page color. There's no `theme-color` meta tag, and `/components` has no page swatch. The "#FAFAFA" in the design lint's test is an example hex, not the page.

**What changed against the page.** All figures are against the page, as ratios to 1:

| Page | Chips | Secondary | Band | Chart white | Chart edge | Pill white | Pill ring | Marker white | Marker edge | Stripes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.985, #FAFAFA (was) | 1.13–1.15 | 1.14 | 1.06 | 1.04 | 1.23 | 1.04 | 1.12 | 1.04 | 4.57 | 1.15 |
| 0.9875 | 1.14–1.16 | 1.15 | 1.07 | 1.04 | 1.24 | 1.04 | 1.12 | 1.04 | 4.59 | 1.16 |
| 0.99 | 1.14–1.17 | 1.16 | 1.08 | 1.03 | 1.24 | 1.03 | 1.12 | 1.03 | 4.60 | 1.17 |
| **0.993, #FDFDFD** | **1.15–1.18** | **1.17** | **1.08** | **1.02** | **1.25** | **1.02** | **1.12** | **1.02** | **4.61** | **1.18** |
| 0.9975 | 1.17–1.20 | 1.18 | 1.10 | 1.01 | 1.27 | 1.01 | 1.12 | 1.01 | 4.63 | 1.19 |
| 1.0, #FFFFFF | 1.18–1.20 | 1.19 | 1.11 | 1.00 | 1.28 | 1.00 | 1.12 | 1.00 | 4.64 | 1.20 |

Text gains a little too: ink is 17.37:1 (was 16.97) and ink-muted 5.40:1 (was 5.28).

**The edge-only flags near white.** Three white surfaces sit on the page: the chart image, the theme pill and the list markers.
- **At 0.9975 and 1.0** their white became the same as the page (1.01:1, then 1.00:1). Only their edges set them apart: the chart's 12% edge, the pill's 5% ring and the markers' 60% edge.
- **At #FFFFFF the chart changes character.** It read as a hairline frame drawn straight on the page rather than a white sheet, and the pill as an outline only.
- **At the chosen 0.993** the whites are 1.02:1 from the page, so the chart still reads, barely, as a sheet. The edges hold: chart edge 1.25:1, pill ring 1.12:1, marker edge 4.61:1.

**The tests:**
- Every pair on the page now checks against `#FDFDFD`, and all pass.
- The pill ring's dark floor (1.5:1) and the chart edge's 1.28:1 on its white still hold.
- A new test pins the page at `#FDFDFD`, checks that the three whites sit within 1.03:1 of it, and holds their edges against it: the ring at 1.1:1 or more, the chart edge at 1.2:1 or more, the marker edge at 3:1 or more.

**Not chosen:** 0.985 (`#FAFAFA`, the old value), 0.9875, 0.99, 0.9975 and 1.0 (`#FFFFFF`).

## 2026-11-20: the page settles on #FCFCFC

Decided by Adi on a `/proto/page-butter` control panel (in git at commit 0f7d099, deleted after), in light mode.

**Why (Adi):** one step back from `#FDFDFD`.

**Chosen:** the page at **L 0.99, `#FCFCFC`**. It was L 0.993, `#FDFDFD`, which had replaced `#FAFAFA` earlier the same day. Dark mode doesn't change: `pageDark` pins L 0.185.

**Against the page now:**

| Pair | Ratio |
| --- | --- |
| Chips (Confirmed, Unconfirmed, Unreadable, Waiting) | 1.14, 1.14, 1.17 and 1.16:1 |
| Secondary button | 1.16:1 |
| Band | 1.08:1 |
| Hairline | 1.31:1 |
| Text | ink 17.22:1, ink-muted 5.35:1 |
| The chart image's, the pill's and the list markers' white | 1.03:1 |
| Their edges | chart edge 1.24:1, pill ring 1.12:1, marker edge 4.60:1 |

The page test now pins `#FCFCFC`. It also holds the three whites within 1.03:1 of the page (they're at 1.029) and their edges to the same floors as before: the ring at 1.1:1 or more, the chart edge at 1.2:1 or more, the marker edge at 3:1 or more.

**Compared:** 0.985 (`#FAFAFA`), 0.9875 (`#FBFBFB`), 0.99 (`#FCFCFC`), 0.993 (`#FDFDFD`, the old value), 0.9975 (`#FEFEFE`) and 1.0 (`#FFFFFF`). The figures for each are in "the page brightens to #FDFDFD" (above).

**Edge-only near white:** at `#FEFEFE` and `#FFFFFF` the whites became the same as the page (1.01 and 1.00:1), and only their edges carried them. At `#FCFCFC` they're 1.03:1, so the chart still reads as a white sheet.

**Nothing else to update:** there's no `theme-color` meta tag and no page swatch on `/components`, so nothing outside the tokens and these docs names the page color.

**Not chosen:** `#FAFAFA`, `#FBFBFB`, `#FDFDFD` (the old value), `#FEFEFE` and `#FFFFFF`.

## 2026-11-20: Unconfirmed at hue 90, a richer fill, in both modes

Decided by Adi on the same `/proto/page-butter` panel.

**Why (Adi):** a warmer, slightly richer yellow.

**Chosen:**
- **The butter ramp moves to hue 90**, from 95, in both modes. Unconfirmed is one hue in both themes, as it has been since earlier today.
- **The light fill** stays at L 0.944, with its share multiplier raised to **×0.65** (from ×0.475).
- **The icon** follows hue 90 at L 0.45 and full share.
- **Dark mode** keeps the fill's lightness (0.27) and share (×0.8), and the icon's L 0.83 and full share. Only the hue shifts there.

**Light mode:**

| Token | Was | Now |
| --- | --- | --- |
| `unconfirmed` (fill) | `oklch(0.944 0.038 95)` | **`oklch(0.944 0.041 90)`** (P3 `oklch(0.944 0.05 90)`) |
| `unconfirmed-icon` | `oklch(0.45 0.083 95)` | **`oklch(0.45 0.082 90)`** (P3 `oklch(0.45 0.095 90)`) |

Chip text on the fill is 15.05:1 (Lc 93.5), and the icon on the fill 6.34:1 (Lc 74.8). Against the page the fill is 1.14:1, and against an active note's band 1.06:1.

**Dark mode, before and after (only the hue changes):**

| Token | Before (hue 95) | After (hue 90) |
| --- | --- | --- |
| `unconfirmed` (fill) | `oklch(0.27 0.039 95)` | `oklch(0.27 0.039 90)` (P3 0.046 → 0.045) |
| `unconfirmed-icon` | `oklch(0.83 0.153 95)` | `oklch(0.83 0.152 90)` (P3 0.177 → 0.176) |
| Chip text on the fill | 12.82:1 | 12.83:1 (Lc 92.7) |
| Icon on the fill | 8.93:1 | 8.90:1 (Lc 69.6) |

**Hue spacing:** hue 90 is **exactly 30° from apricot** (60°), the minimum every status hue keeps from every mark pastel. The gap test passes at that minimum, and the hue test now holds Unconfirmed at 90 in both modes. Apricot and coral don't move.

**Compared:** hue 95 (the old value), 92, 90, 87, 85, 82, 80, 75, 70 and 65. The fill's share multiplier was ×0.475 (the old value), 0.55, 0.65, 0.75 and 0.85, at L 0.944. The icon followed the hue at L 0.45, full share.

| Hue | Fill chroma ×0.475 / 0.55 / 0.65 / 0.75 / 0.85 | Icon chroma | From apricot |
| --- | --- | --- | --- |
| 95 (was) | 0.038 / 0.044 / 0.052 / 0.060 / 0.068 | 0.083 | 35° |
| 92 | 0.033 / 0.038 / 0.045 / 0.052 / 0.059 | 0.082 | 32° |
| **90** | 0.030 / 0.035 / **0.041** / 0.048 / 0.054 | 0.082 | 30° |
| 87 | 0.027 / 0.031 / 0.037 / 0.042 / 0.048 | 0.082 | 27° |
| 85 | 0.025 / 0.029 / 0.034 / 0.040 / 0.045 | 0.083 | 25° |
| 82 | 0.023 / 0.026 / 0.031 / 0.036 / 0.041 | 0.083 | 22° |
| 80 | 0.021 / 0.025 / 0.030 / 0.034 / 0.039 | 0.083 | 20° |
| 75 | 0.019 / 0.022 / 0.026 / 0.030 / 0.034 | 0.085 | 15° |
| 70 | 0.017 / 0.020 / 0.024 / 0.027 / 0.031 | 0.087 | 10° |
| 65 | 0.016 / 0.018 / 0.022 / 0.025 / 0.028 | 0.090 | 5° |

Contrast was flat across every pair: chip text 14.98 to 15.09:1, and the icon on the fill 6.32 to 6.45:1.

**Findings:**
- **Orange can't be both light and saturated.** Near white, the gamut has little room for it. Matching 0.038 took about ×0.55 at 92, ×0.65 at 87, ×0.75 at 82 and ×0.85 at 80, and couldn't be reached below 80 in the range.
- **How the hues looked:** 90 read as a warm yellow-cream, 85 apricot-cream, 80 peach, and 75 to 65 pale salmon.
- **The icon turned brown, not orange.** A dark orange at L 0.45 is brown.

**Apricot and coral limits below hue 90.** Every pastel keeps 30° from every status hue, so a butter hue under 90 would have moved apricot (60°) to hue − 30.

| Butter | Apricot | Coral, to stay 30° from apricot | Problem |
| --- | --- | --- | --- |
| 87 | 57° | 27° | Works. |
| 85 | 55° | 25° | Works. |
| 82 | 52° | 22° | Works. |
| 80 | 50° | 20° | Works. |
| 75 | 45° | 15° | Works, but coral is 31° from pink (344°), at the edge. |
| 70 | 40° | can't | Coral can go no lower than 14° (30° from pink), which is 26° from apricot. |
| 65 | 35° | can't | Coral stuck at 14°, 21° from apricot. Butter is 5° from apricot itself, so an Unconfirmed chip could read as an active apricot mark. |

Hue 90 is the warmest hue that needs no pastel to move.

**Not chosen:**
- **Hue:** 95 (the old value), 92, 87, 85, 82, 80, 75, 70 and 65.
- **Share:** ×0.475 (the old value), 0.55, 0.75 and 0.85.

## 2026-11-20: a quieter pill ring and stronger stripes in dark mode

Decided by Adi on a `/proto/dark-tweaks` control panel (in git at commit 7ff6467, deleted after), in dark mode, with the ferry on `/test-screen` at 390 and 1440 and on `/components`. Light mode doesn't change.

**Why (Adi):** a quieter pill ring, and more visible stripes in dark mode.

| Token, dark mode | Was | Now |
| --- | --- | --- |
| `nav-edge` (the theme pill's 1px ring) | `oklch(1 0 0 / 0.16)`, white at 16% | **`oklch(1 0 0 / 0.12)`, white at 12%** (`PILL_EDGE_DARK`) |
| `mark-stripe` (a whole-chart limit's marker stripes) | `oklch(0.945 0 0 / 0.15)`, dark mode's ink at 15% | **`oklch(0.945 0 0 / 0.21)`, at 21%** (`STRIPE_ALPHA.dark`) |

**The ring:**
- It's drawn over the page, just outside the pill. At 12% it's **1.39:1 against the page** (was 1.60:1) and 1.52:1 against the pill's fill (was 1.74:1).
- **The test's floor drops from 1.5:1 to 1.2:1 against the page.** Every value below 16% failed 1.5:1. 1.2:1 is the floor Claude proposed, and why it's enough:
  - **The ring isn't what identifies the control.** The pill groups three icon buttons, and the selected one has its own filled background, so WCAG's 3:1 rule for non-text controls doesn't apply to the ring.
  - **But the ring still has to carry the pill.** The pill's fill alone is only 1.09:1 from the page.
  - **1.2:1 sits with the page's other faint edges.** It's about the light-mode chart edge (1.24:1), the faintest edge the page already relies on to define a surface, and above the light-mode ring's 1.12:1.
- At 12% the ring clears the new floor with room to spare.

**The stripes:**
- At 21% they're **1.68:1 against the marker** (was 1.38:1), still reported as decorative.
- The letter on a stripe is **10.29:1** (Lc 89.3), was 12.53:1. It's still checked as body text and still passes.
- The test pins the new value: ink at 9% in light mode, dark mode's ink at 21% in dark.

**Compared:**

| Ring (white) | Against the page | Against the pill | Against the old 1.5:1 floor | Against the new 1.2:1 floor |
| --- | --- | --- | --- | --- |
| 16% (was) | 1.60:1 | 1.74:1 | passes | passes |
| 14% | 1.49 | 1.62 | fails | passes |
| **12% (chosen)** | **1.39** | **1.52** | fails | **passes** |
| 10% | 1.30 | 1.42 | fails | passes |
| 8% | 1.22 | 1.33 | fails | passes |
| 6% | 1.15 | 1.26 | fails | fails |

| Stripes | Against the marker | Letter on a stripe |
| --- | --- | --- |
| 15% (was) | 1.38:1 | 12.53:1 (Lc 92.6) |
| 18% | 1.52 | 11.39 (91.1) |
| **21% (chosen)** | **1.68** | **10.29 (89.3)** |
| 24% | 1.87 | 9.26 (87.2) |
| 27% | 2.09 | 8.31 (85.0) |
| 30% | 2.33 | 7.45 (82.6) |

**By eye:** the ring still outlined the pill even at 6%, though faintly. The stripes grew clearly stronger toward 30%, and the letter stayed crisp throughout.

**Not chosen:**
- **Ring:** 16% (the old value), 14%, 10%, 8% and 6%.
- **Stripes:** 15% (the old value), 18%, 24%, 27% and 30%.

## What we rejected, and why

| Direction | What it was | Why not |
| --- | --- | --- |
| Graphite | Achromatic neutrals, an ink accent, one status hue (amber) | Not chosen. The prototype's costs: links and buttons can't lean on color, the single amber status shouts, and it reads as austere and unbranded. |
| Ledger | Warm paper, a deep teal-ink accent, statuses as colored text with a dot | Not chosen. Costs: a white chart reads as a pasted-in card on warm paper, teal sits near a common series hue, and there are three status hues to keep apart. |
| Slate | Cool blue-gray, a violet accent, tinted status chips, highlighter-yellow marks | Not chosen. Costs: the most color in the interface of the first four, a clinical feel next to warm charts, and the loudest marks, which land on yellow series. |
| Gallery | A gray mat page with white panels, plum doubling as accent and Confirmed, halo numerals | Not chosen. Costs: the mat dims the page and forces panels, a confirmed value looks clickable, and halo numerals are hard to find on busy charts. |
| Harbor | Cool gray page, white bordered cards, a sky accent, pastel status chips | Adi's favorite of the first five, and the base Harbor 3 grew from. Harbor 3 kept its lack of elevation and its pastel states, and replaced its bordered cards, cooler page and accent with the marketing site's flat page, pill controls and palette. Harbor's accent (L 0.52) was also near-identical to matplotlib's default blue (ΔE 0.03). |
| Harbor 2 | Harbor, compact, with raised cards, soft shadows and gradient buttons | In Adi's words: "Harbor 2 felt cluttered because of the explicit surface elevations." Its smaller type scale was liked, but the layout was unbalanced. |

### Multicolor marks

Two rounds tried coloring every mark:

- **Harbor 2: gradient squares.** One hue per claim, or one accent gradient for all. The hues that clear the statuses (teal, violet, orange) still sat only 40–55° from them, and teal and orange were within 11° and 4° of series in the test charts. A colored claim list also read as a legend for the chart.
- **Harbor 3, first version: flat saturated marks.** Teal, violet, orange and orchid, taken from the site's saturated colors minus the ones the statuses own. Adi found them "too saturated and dark". Each hue had to move in lightness before its numeral passed, and orange sat 1° from the stacked chart's orange band.

They were replaced by white marks that take a pastel only when active: no color at rest, and one pastel pair at a time.

## Where it lives

- `src/lib/color/palette.ts`: ramps, roles, the dark-mode curve, the contrast pairs and the CSS generator
- `src/lib/color/oklch.ts`: the oklch, gamut, APCA and WCAG math
- `src/lib/color/palette.test.ts`: the contrast guard (`npm run test:color`, also part of `npm test`)
- `scripts/color-tokens.ts`: writes the tokens into `src/app/globals.css` (`npm run color:tokens`)
- `DESIGN.md` and `docs/design/color.md`: the rules for agents

## Prototype history

On branch `claude/charming-johnson-8qe5vq`:

| Commit | Round |
| --- | --- |
| 0e0fdf4 | Graphite, Ledger, Slate, Gallery |
| 530c3ba | Harbor |
| 6c1863d | Harbor 2 |
| c7cf919 | Harbor 3 with flat multicolor marks |
| 622e7c8 | Harbor 3: one centered chart, white marks with hover pastels |
| ac868d0 | Harbor 3: dark edge on the active pair |
| 89e32ab | Harbor 3: the chart fixed at 560px |

## 2026-11-20: the dark pill ring at 10%

Adi's call, later the same day as the 12% ring above. Light mode doesn't change.

**Why (Adi):** a still quieter ring.

| Token, dark mode | Was | Now |
| --- | --- | --- |
| `nav-edge` (the theme pill's 1px ring) | `oklch(1 0 0 / 0.12)`, white at 12% | **`oklch(1 0 0 / 0.1)`, white at 10%** (`PILL_EDGE_DARK`) |

- **Against the page:** 1.30:1 (was 1.39:1), above the 1.2:1 floor the test holds. The floor and its reasons are unchanged (above).
- **Against the pill's fill:** 1.42:1 (was 1.52:1).
- 10% was one of the values compared on `/proto/dark-tweaks` (the table above).


## 2026-11-22: the spotlight's colors, and a fainter disabled color

Decided by Adi on `/proto/spotlight` and `/proto/questions` (both deleted); the questions page is in [reading](reading.md). Four tokens, in `palette.ts`, each with its contrast pair in the test:

- **`spotlight`: sky at L 0.5, the same in both modes.** The ring round the region a question is about, the one place the accent touches the chart. It's on the chart image, which doesn't change with the theme, so it's fixed like the marks: 5.99:1 on the chart's white (`ui`, both modes). Dark mode's focus sky (L 0.8) would be 1.9:1 there.
- **`spotlight-wash`: white at 60%, the same in both modes.** The rest of the chart under the wash. 75% made the chart too faint to answer from.
- **`chart-edge-washed`: `#181818` at 10%, the same in both modes.** The chart's edge redrawn over the wash, because under it the image's 12% edge fell to 1.07:1 against the light page. Adi first took 16% ("too intense"), then picked 10% from 6, 8, 10, 12, 14 and 16% once the image's own edge was switched off under it (it had stacked with the new one: 12% sampled 217 instead of 227). Over the chart's white, 10% is `#E7E7E7`: 1.19:1 against the light page, 15.2:1 against the dark; 1.23:1 on the chart's white (`decorative`). The reading's `chart-edge` stays 12%.
- **`on-disabled-quiet`: L 0.80 light, 0.42 dark.** A disabled control with no fill: a text Button (Back's arrow, Skip) and an IconButton. Back's disabled arrow "looked clickable": `on-disabled` (0.62, 0.69) sits close to `ink-muted` (0.52, 0.784), the color those controls have when enabled. 1.82:1 on the light page and 2.20:1 on the dark (`decorative`; disabled controls are exempt, WCAG 1.4.3); `on-disabled` is 3.54:1 and 6.72:1. Filled controls keep `on-disabled`: their gray fill already says "disabled". Adi chose a token for every control with no fill over fading Back alone.

One pair is new for an existing token: `on-secondary` on `page` (`text`, 7.22:1 light, 11.11:1 dark), for the Stepper's current label.

Not chosen: `control-edge` (3:1) for the Stepper's upcoming line, where `line` (decorative, 1.29:1) was kept, since the label carries the state.

## 2026-11-23: the paste screen's illustration and the Statista logo, recolored

Decided by Adi on `/proto/paste`'s Samples direction (still a prototype; gaps.md item 12). None of these colors is a token yet beyond the ones named.

- **Adi's illustration in `on-secondary`** (2026-11-24), the secondary button's label color, the same color as the Choose file button's words now that it's secondary; its white parts in `page` so they stay the page in both modes (in dark mode it reads as line art, not as holes). As line art it's 7.22:1 on the light page and 11.11:1 on the dark (`ui`: graphics need 3:1; the pair is already in the contrast test as text). Decorative (aria-hidden). On 2026-11-23 it went from `on-secondary` to `primary` (4.51:1 and 8.49:1) to `primary-hover` (5.34:1 and 9.51:1); Adi brought it back to `on-secondary`.
- **The drop box's edge** is `line` for now, with three steps darker on the panel (L 0.88, 0.86 and 0.84 in light; 0.32, 0.34 and 0.365 in dark, through `remap()`, as `line`'s own dark value is made): 1.39, 1.49 and 1.59:1 on the light page, 1.47, 1.59 and 1.75:1 on the dark, against `line`'s 1.31 and 1.37:1. Adi's pick becomes a token.
- **The upload icon** stays `ink-muted`, at a 1.25 stroke on its 16 grid (1.88px at 24px), lighter than the other icons' 1.75.
- **The Statista logo recolored, Adi's call.** The credit over the samples reads "Charts by" and Statista's wordmark, drawn in `ink-muted`, the gray of "Charts by" (picked over `on-secondary` and `ink`). The logo is a trademark, and brand rules usually allow a logo only in its own color or in a single neutral; a single gray is a single neutral, but check Statista's guidelines before this ships.
- **Our World in Data's logo is out,** with its charts: the samples are all Statista now (Adi). It had been recolored the same day (its navy box in `ink-muted`, its lettering knocked out to `page`, its red bar a darker gray), which was arguably neither its own colors nor one neutral.

## 2026-11-24: a lighter secondary button in light mode

Decided by Adi on `/proto/paste`'s panel, from fills of L 0.94 (then today's), 0.945, 0.95, 0.954, 0.96 and 0.965, and hovers of 0.915 (then today's) to 0.945 in steps of 0.005. Light mode only; pressed and every dark-mode value are unchanged.

| | Was | Now | `on-secondary` on it |
|---|---|---|---|
| `secondary` (rest) | L 0.94, C 0.022 (P3 0.025) | **L 0.96, C 0.019 (P3 0.021)** | 6.24:1 → **6.62:1** |
| `secondary-hover` | L 0.915, C 0.032 (P3 0.035) | **L 0.945, C 0.027 (P3 0.030)** | 5.79:1 → **6.34:1** |
| `secondary-active` (pressed) | L 0.87 | L 0.87, unchanged | 5.03:1 |

- **Hue 249.** At these lightnesses the washes' chroma (0.76 of the sky ceiling) won't reach the picked values, and today's chroma is out of gamut past L 0.954, so both take the ceiling itself, a share of 1 (`SECONDARY_K` in `palette.ts`): the lightest the hue can be at that chroma.
- **The hover is deliberately subtle.** It's only 0.015 under the fill (it was 0.025), under the 0.02 the panel flagged as barely showing. Adi chose it knowingly: the pointer and the press (0.87, now 0.09 under the fill) carry the feedback.
- **Against what it sits on:** the fill is 1.09:1 on the light page (was 1.16:1) and 1.12:1 on the drop box's white `surface` (was 1.19:1), so a secondary button is carried by its label, as before. `secondary` on `surface` is now in the contrast test (decorative).
- **Where it shows:** every secondary Button (the questions page's answer choices, Copy reading as image, Choose file, `/components`), the Loader's four tracks and the drop box's drag-over fill, which use the same token.
- **Not changed:** `question`, the open-question chip ("Waiting on your answer"), stays at L 0.94, so it no longer matches `secondary` exactly in light mode (`gaps.md` item 21).

**Reverted by Adi, 2026-11-24.** `secondary` and `secondary-hover` are back as they were: L 0.94, C 0.022 (P3 0.025) and L 0.915, C 0.032 (P3 0.035), hue 249, the washes' share again (`SECONDARY_K` and the dark-mode pin are gone). `palette.ts` and `globals.css` are byte for byte as before the experiment, and so are the label's 6.24:1 and 5.79:1. The `secondary` on `surface` test pair went with it, since Choose file no longer sits on a white box. `question` matches `secondary` again (`gaps.md` item 21). Reason: _(none given)_.

## 2026-11-25: four source logos, recolored to one gray

Decided by Adi for the credit row over `/proto/paste`'s samples, when the Statista samples gave way to charts from Our World in Data, Pew Research Center, the U.S. Energy Information Administration and the U.S. Bureau of Labor Statistics (`samples/README.md`). "Charts by" and Statista's wordmark (above) are gone.

- **The row:** the four logos, in that order, all in `ink-muted`, the gray "Charts by" used (5.35:1 on the light page, 9.44:1 on the dark). 2.5rem (40px) tall, 16px apart. To a screen reader the row is one image named "Charts from Our World in Data, Pew Research Center, the U.S. Energy Information Administration and the U.S. Bureau of Labor Statistics".
- **The recolor, Adi's call:** `SourceLogos.tsx` is generated from the sources' own SVGs with every fill attribute and inline style stripped (Our World in Data's display-p3 `color()` fills included), so the gray comes from one token through `currentColor`. Our World in Data's navy box, the counters in its letters and its red bar take the gray; its white lettering is knocked out to `page`, as on 2026-11-23. EIA's blue arc and gray letters, Pew's black mark and wordmark, and BLS's blue and red seal and its ring text all take the one gray.
- **The caution, on record:** all four are trademarks. Brand rules usually allow a logo only in its own colors or in a single neutral. One gray is a single neutral for Pew, EIA and BLS; Our World in Data's box with its lettering knocked out to the page is arguably neither its own colors nor one neutral. Check each brand's guidelines before this ships, or show the logos in their own colors.
- **Legibility:** at 40px Pew's wordmark reads (its capitals 10.6px, 0.265 of the logo's height) and Our World in Data's lettering as well (10.5px, 0.262), and EIA's letters easily; the BLS seal's ring text is about 2.7px tall, unreadable at any height this row can take.
- **Later the same day (Adi):** the order is EIA, BLS, Pew Research Center, Our World in Data, and the accessible name follows it ("Charts from the U.S. Energy Information Administration, the U.S. Bureau of Labor Statistics, Pew Research Center and Our World in Data"). The height is on `/proto/paste`'s panel, from 40px down to 36, 32, 28 and 24px, the gap staying 16px; not decided yet.
- **Later still (Adi): 24px.** The row is 1.5rem (24px) tall, fixed; the panel's height control is gone. The gap stays 16px (`gap-4`). The logos are 33 (EIA), 27.4 (BLS), 60.7 (Pew) and 42px (Our World in Data) wide, 211px with the gaps. At 24px the gap is two-thirds of the logo height, so the row reads as four separate marks spaced a little wide rather than one band; 12px (`gap-3`) would tighten it if that matters. Pew's capitals are about 6.4px and Our World in Data's about 6.3px: readable, just. The tiles below now run BLS, EIA, Pew, Our World in Data, the logos' order.
- **EIA read darker than Our World in Data's gray (Adi).** It isn't a different color. Measured in the browser at 24px, EIA's letters and swoosh and Our World in Data's box render the same pixels: RGB 105, 105, 105 in light (`ink-muted`, L 0.52) and 184, 184, 184 in dark (L 0.784), both from `currentColor`. EIA looks darker because it's solid gray strokes, while about 13% of Our World in Data's box is its white lettering, knocked out to the page, which lightens the box as a whole. Nothing changed: EIA already matches the token. If EIA should look lighter, the only token-only option is `ink-subtle` for EIA alone (L 0.62 light, 0.69 dark; 3.54:1 and 6.72:1 on the page), which would make it a different gray from the other three. Not applied; Adi's call.
  - **Then options (Adi):** EIA's gray is on `/proto/paste`'s panel ("EIA logo gray"): today's `ink-muted` and four paired steps that look a little lighter, L only, neutral. Light raises L: 0.55, 0.58, 0.61, 0.64 (4.72, 4.16, 3.68 and 3.27:1 on the page, all above the 3:1 graphics floor). Dark lowers it, since less bright reads as lighter on the dark page: 0.76, 0.735, 0.71, 0.685 (8.68, 7.94, 7.24 and 6.59:1). Measured from the render, OWID's box, averaged in linear light with its knocked-out lettering (12.8% of the box in light, 15.2% in dark), looks like L 0.628 in light and 0.741 in dark. So step 4 comes closest in light (0.012 lighter) and step 2 in dark (0.006 dimmer); no single step matches both. Later the same day Adi added three steps between 1 and 2, paired the same way: 1.25 (light 0.5575, dark 0.754; 4.57 and 8.50:1), 1.5 (0.565, 0.7475; 4.43 and 8.30:1) and 1.75 (0.5725, 0.741; 4.29 and 8.11:1). Against OWID's look they're 0.0705, 0.063 and 0.0555 darker in light, and 0.013 brighter, 0.0065 brighter and level in dark: 1.75 is now the closest in dark. BLS, Pew and OWID stay `ink-muted`. Computed values for now (`eia-gray.css`); the pick becomes a token.
  - **The pick, Adi's call: `logo-soft`, a new token.** EIA's logo draws in `logo-soft`: L 0.565 in light (step 1.5) and 0.754 in dark (step 1.25), neutral like `ink-muted`, L only. Why: EIA is solid gray strokes, so in `ink-muted` it looked darker than Our World in Data's box, whose cut-out lettering lightens it. On the page it's 4.43:1 in light and 8.50:1 in dark (APCA Lc 69.7 and 58.4), above the 3:1 graphics floor, and tested as a `ui` pair. Against `ink-muted` it's 1.21:1 in light and 1.11:1 in dark. Against OWID's look it's 0.063 darker in light and 0.013 brighter in dark. The remap would give 0.748 in dark, so dark is set by hand, as for `logo-shade`. Named for what it does in both modes: softer against the page (lighter in light, dimmer in dark), so not "logo-light". BLS, Pew and OWID stay `ink-muted`. The panel control and `eia-gray.css` are gone.
- **On phones too, one line (Adi, 2026-11-25).** Under 640px the logos had stacked under "Try a sample". Now they sit on its line at every width, right-aligned to the content edge and centered on it, as on desktop. They fit at full size: 24px tall, 16px apart, 211px wide. The gap to the overline is at least 12px on phones (`gap-3`; 24px, `gap-6`, from 640px). Between the overline's words and EIA there's 19.8px at 360, 34.8px at 375 and 49.8px at 390, so 7.8, 22.8 and 37.8px to spare. Below 360, at 320, the logos still fit but "Try a sample" wraps to two lines, centered on the row; that width wasn't asked for.
- **Smaller, options (Adi, later still).** The height is back on the panel ("Source logos height (px)") at every width, all four together, starting on 24px, with 22, 20, 18 and 16. The gap is a separate control ("Source logos gap (px)"): 16px (`gap-4`, today), 12 (`gap-3`) or 8 (`gap-2`). Measured in the browser, in the order EIA, BLS, Pew, OWID; Pew's and OWID's capitals scaled from their measured share of the height (0.265 and 0.262):
  - 24px: 33, 27.4, 60.7, 42px wide, row 211px with 16px gaps; capitals 6.4 and 6.3px. The gap is 0.67 of the height, a little wide.
  - 22px: 30.3, 25.1, 55.7, 38.5px, row 197.5px; capitals 5.8 and 5.8px. Gap 0.73 of the height, a little wide.
  - 20px: 27.5, 22.8, 50.6, 35px, row 184px; capitals 5.3 and 5.2px. Gap 0.8, wide: 12px fits better.
  - 18px: 24.8, 20.5, 45.5, 31.5px, row 170px; capitals 4.8 and 4.7px. Gap 0.89, too wide: the logos read as four separate marks.
  - 16px: 22, 18.3, 40.5, 28px, row 157px; capitals 4.2px, hard to read. Gap as tall as the logos, too wide: 8 to 12px fits better.
  - A 12px gap takes 12px off the row; 8px takes 24px. At every height and gap the row stays right-aligned and centered on "Try a sample", phones included; at 360px the space to the overline grows from 19.8px (24px) to 74.2px (16px).
- **18px, Adi's pick.** The logos are 18px tall at every width: EIA 24.8, BLS 20.5, Pew 45.5 and OWID 31.5px wide, 170px with 16px gaps; Pew's and OWID's capitals about 4.8 and 4.7px. The height control is gone. The gap control stays on the panel, starting on 16px: Adi hasn't picked a gap.
- **Pew to OWID reads wider (Adi), measured.** At 18px with 16px gaps, between each pair's closest ink: EIA–BLS 16.25px, BLS–Pew 16.5, Pew–OWID 17. So the boxes aren't the cause. Pew's SVG has no empty space on its right (its ink reaches the edge), and the side bearings are all under 1.3px. Measured row by row across the logos' height, the space between each pair's ink has a median of 20.5px (EIA–BLS), 20.75 (BLS–Pew) and 29 (Pew–OWID): about 8px wider. The cause is the shapes. Pew's wordmark reaches its right edge only on "Research"; "Pew" and "Center" stop short, leaving a ragged edge with space behind it. OWID's box is flat and solid, so nothing on its side fills that space. EIA's and BLS's edges are rounder and fuller.
  - **A "Pew–OWID gap" control** tightens only that gap: Today, −2, −4 and −6px. It's a negative margin on OWID built from spacing tokens (−2 is `spacing-1` minus `spacing-1.5`; −4 and −6 are `spacing-1` and `spacing-1.5`), in `logo-gap.css`, starting on Today. It works on top of any gap. Pew–OWID's median at 16px gaps: 29, 27, 25 and 23px (closest 17, 15, 13, 11px), with EIA–BLS at 20.5 and BLS–Pew at 20.75 throughout. At 12px gaps every pair is 4px closer, and at 8px 8px closer: Pew–OWID 25/23/21/19 and 21/19/17/15. −6 leaves it about 2px wider by median and within 1px of BLS–Pew by mean (22.6 against 21.7). Matching the medians would take −8, where "Research" comes within 9px of OWID's box at 16px gaps, and 1px at 8px gaps. The same at 360, 390, 768 and 1440, light and dark, within half a pixel.
- **Corrected (Adi): 18px was for phones only.** Phones (under 640px), Adi's picks: the logos are 18px tall and Pew to OWID is 4px tighter (a negative margin on OWID, `spacing-1`). The medians are EIA–BLS 20.5px, BLS–Pew 20.75 to 21.25 and Pew–OWID 25 (closest 13px). Tablet and desktop (from 640px) are back to 24px, as before, with two panel controls for those widths only. "Logo height (tablet + desktop)" offers 24 (start), 22 and 20px: `spacing-6`, `spacing-4` plus `spacing-1.5` (no 22px token) and `spacing-5`. "Pew–OWID gap (tablet + desktop)" offers today's, −2, −4 and −6px, starting on today's. The old every-width "Pew–OWID gap" control is gone. The general gap control stays at 16px and still applies at every width, phones included. Everything is in `logo-row.css`. Medians at 1440 with 16px gaps (the same at 768 within half a pixel):
  - 24px: EIA–BLS 23, BLS–Pew 22.5; Pew–OWID 32.75, 30.75, 28.75 and 26.75 (today, −2, −4, −6).
  - 22px: EIA–BLS 22.75, BLS–Pew 21.75; Pew–OWID 31.5, 29.5, 27.5 and 25.5.
  - 20px: EIA–BLS 22, BLS–Pew 20.25; Pew–OWID 30.25, 28.25, 26.25 and 24.25.
  - None evens them out: at −6, Pew–OWID is still about 4px wider at 24px and about 3px at 22 and 20. Matching would take about −10px at 24 and −9px at 22 and 20.
- **Tablet and desktop, Adi's picks:** from 640px the logos are 20px tall (`spacing-5`): EIA 27.5, BLS 22.8, Pew 50.6 and OWID 35px wide, 184px with 16px gaps. Pew to OWID is 4px tighter (`spacing-1`), as on phones. Medians at 16px gaps: EIA–BLS 22px, BLS–Pew 20.25, Pew–OWID 26.25, about 4px wider than EIA–BLS where it had been about 8. Both "(tablet + desktop)" controls are gone. So the row is 18px tall on phones and 20px from 640px, with Pew to OWID 4px tighter at every width (`logo-row.css`). The general gap control stays on the panel at 16px, at every width: Adi hasn't picked a gap.
- **The gap, Adi's pick: 14px** at every width, phones included, for EIA–BLS and BLS–Pew. It's `gap-3.5`: 14px is a spacing token already (`spacing-3.5`, the one under `control-x` and `marker`), so nothing new. The Pew–OWID pull stays −4px on top of the gap, so that box gap is 10px (−3px and 11px since 2026-11-26, below). The gap control is gone from the panel. Rows: 160.3px on phones (18px logos) and 173.9px from 640px (20px). Measured at 360, 390, 768 and 1440, light and dark, between each pair's ink (median across the logos' height, closest point in brackets):
  - Phones (18px): EIA–BLS 18.5 (14.25), BLS–Pew 18.75 to 19.25 (14.5), Pew–OWID 23 (11).
  - Tablet and desktop (20px): EIA–BLS 19.75 to 20 (15.25), BLS–Pew 18.25 (14.25), Pew–OWID 24.25 (10.5).
  - Pew–OWID still reads about 4px wider than the others by median on phones and about 4 to 6px on tablet and desktop: the same differences as at 16px, since the gap moves all three pairs alike.
- **Pew to OWID, Adi's pick: 11px (2026-11-26).** The pull on OWID is −3px, replacing −4px, at every width, phones included, on top of the 14px gap, so that box gap is 11px (10px before). EIA–BLS and BLS–Pew stay 14px. No spacing token is an odd number of pixels, and the 1px hairline drops to 0.5px on dense screens, so the 3px is three quarters of `spacing-1`: `calc(var(--spacing-1) * -0.75)` in `logo-row.css`. It was on the panel against 10 (13 was asked for, then dropped before it was shown); the control is gone. Ink to ink, median across the logos' height (closest point):
  - Phones (18px): EIA–BLS 18.5 (14.25), BLS–Pew 18.75 to 19.25 (14.5), Pew–OWID 24 (12).
  - Tablet and desktop (20px): EIA–BLS 19.75 to 20 (15.25), BLS–Pew 18.25 (14.25), Pew–OWID 25.25 (11.5).
  - Pew–OWID reads about 5px wider than the others by median on phones and 5 to 7px on tablet and desktop, 1px more than at 10.
- **Our World in Data's bar, a step darker (Adi): `logo-shade`, a new token.** Its bar, red in the original, took the box's gray and vanished into it. No existing token is a small step darker than `ink-muted` in light mode: the next darker neutral is `ink` (L 0.21), and `ink-subtle` is darker only in dark mode. So `logo-shade` is new, neutral: L 0.45 in light, 0.70 in dark, set by hand there (the remap made it lighter than the box). Bar against box: 1.35:1 in both modes; bar against the page: 7.23:1 light, 6.98:1 dark. Decorative, recorded as a pair in `palette.ts`. The candidates measured: light 0.48 (1.19:1), 0.46 (1.29), 0.45 (1.35), 0.44 (1.41), 0.42 (1.54); dark 0.75 (1.13), 0.74 (1.17), 0.72 (1.26), 0.70 (1.35), 0.69 (1.41). 0.45 and 0.70 are the middle of those: a bar you can see without it reading as a second color. Adi can move it a step either way in `palette.ts`. The lettering stays knocked out to `page`.


**The Recreated charts' dark versions (Adi, 2026-11-26, `/proto/paste`).** In dark mode each Recreated chart shows a dark version, the same 560 × 400 markup with only its colors mapped, so every reading region and mark still lines up. Its background is `surface`'s dark value (`#060606`, the theme switcher's background), not `page`, so a chart reads as the same object on the questions page and the reading as in the grid. Text takes the dark ink tokens (4.5:1 or more); each series keeps its OKLCH hue and chroma at a lightness that clears 3:1 for marks (WCAG's non-text floor) and 4.5:1 where it prints labels, and keeps its light-to-dark order within the chart, so a reading's "dark blue" stays dark blue. Logos stay in color, with only what would vanish on the dark background changed: Pew's black mark reversed to white, EIA's gray letters lifted, BLS's navy and red and OWID's navy box lifted in their own hues; the build couldn't reach the brands' pages to check for a published reversed version, so each is a lift Adi can swap for the brand's own file. `draw.py` writes both versions and checks every floor on each run; `dark.test.ts` holds the layout the same. Every mapping and ratio is in `src/samples/recreated/README.md`. Light mode, Samples and Real samples are unchanged.

**Dark mode marks and Pew tax: Adi's picks (2026-11-26).** Three dark-mode choices were on `/proto/paste`'s panel the same day, each with the look of the time first. Light mode is unchanged by all three (pixel-identical at 390 and 1440).

- **Pew tax's dark version stays "Dark to light":** the segments keep Pew's own browns and creams, darkest for A lot (`recreated/README.md`). The candidate, "Yellow to gray" (a light yellow for A lot down to a darker gray for Not at all, `pew-tax-frustrations.dark-ramp.svg`), is deleted with its `draw.py` path, test and panel control. It would have made the reading's series colors "brown", "orange" and "yellow" false in the chart's description.
- **Chart marks at rest on a dark chart take the dark fill ("Dark fill"):** a chart's dark version shows in dark mode, and its marks rest on `mark-list` (surface's dark value, the chart's own background) with `mark-list-ink` (17:1 on it) and `mark-list-edge` (6.4:1 on it), instead of white. `ChartFigure imageTone="dark"` sets the `marks-on-dark` utility (globals.css), which points `mark`, `mark-edge`, `mark-ink` and a range outline's `mark-edge-active` at the list markers' tokens. On a light chart (any chart without a dark version, in either mode) marks stay white: a light edge can't read on a white chart. Against the chart under them the light edge can't reach 3:1 where the chart is light (Pew's yellows, EIA's light blue, white labels); there the dark fill does. Measured on all 75 resting marks of the nine Recreated charts: the edge is 3:1 all the way round on 35, and no point of any mark's outline misses 3:1 on both edge and fill.
- **Active marks in dark mode: "Tinted edge".** Each pastel keeps its hue (200, 30, 292, 60, still 30°+ from every status hue) at L 0.36, with the same ±0.02 gradient (0.38 top, 0.34 bottom), chroma capped at 0.08 (aqua 0.061, its ceiling at that lightness); a light numeral (`mark-ink-active`, 0.946: 8.3–8.9:1 on the top stop); and an edge in the pair's own hue at L 0.82 (`mark-pair-N-edge`: 5.7–5.8:1 on the top stop, 10–11:1 on the page). Before, dark mode kept the light pastels with the `#181818` numeral and edge, where a pinned list marker's edge was 1.05:1 on the page (gaps.md item 10, now closed). Rest and active differ by about 1.7:1 in fill and in edge, by hue, by the thicker edge, the chart mark's 1.15× disc and the note's band; light mode keeps its 3:1 between the resting and active edge, which `palette.test.ts` holds per mode. The other candidates (light pastel in dark, Deep at L 0.46, Deeper's neutral edge) and their tokens are deleted.

`mark-pair-N`, `-top`, `-bottom`, `mark-pair-N-edge` and `mark-ink-active` now have dark values of their own in `palette.ts` (`MARK_ACTIVE_DARK_L`, `MARK_ACTIVE_DARK_C`, `MARK_EDGE_DARK_L`); their light values are as before. `mark-options.css` and the panel's three controls are gone.

**A dark chart's edge in dark mode: options on `/proto/paste`'s panel (Adi, 2026-11-26).** A Recreated chart's dark version sits on the dark page with its own `#060606` background, and its edge (`chart-edge`, `#181818` at 12%) doesn't show there. The panel's **"Chart edge, dark mode"** repoints that edge, the inset 1px outline the image already has (so the image keeps its size, the marks their places, and the frame its 8px radius), on a dark chart only: the grid tiles' dark versions and any ChartFigure with `imageTone="dark"`. A white chart keeps its faint dark edge, since a light line inside a white image can't show; `/test-screen` shows only the light ferry chart, so it's unchanged. Light mode is unchanged (pixel-identical at 390 and 1440).

| Option | Token | Color | Drawn on the chart's `#060606` | Against the page (`#131313`) | Against the chart's background |
| --- | --- | --- | --- | --- | --- |
| None (today) | `chart-edge` | `#181818` at 12% | `#080808` | 1.08:1 (darker than the page) | 1.01:1 |
| Faint | `chart-edge-faint` (new) | white at 6% | `#151515` | 1.02:1 | 1.11:1 |
| Switcher | `nav-edge` (the theme switcher's edge) | white at 10% | `#1f1f1f` | 1.13:1 | 1.23:1 |
| Firm | `line` (the hairline) | `oklch(0.3 0 0)`, `#2e2e2e` | `#2e2e2e` | 1.37:1 | 1.49:1 |
| Strong | `chart-edge-strong` (new) | white at 24% | `#424242` | 1.84:1 | 2.00:1 |

All are decorative: the chart's own content carries it, like `nav-edge` on the pills. Faint is all but the page's color, so it reads as the chart ending a pixel early rather than as a line. The two new tokens are candidates, held by `@source inline` in globals.css so Tailwind emits their variables (it emits only the ones a utility uses); remove the unpicked ones with that line.

**Phones show all nine samples (Adi, 2026-11-26).** The sample grid is a single column of nine under 640px; tobacco (the ninth) was hidden there. Tablets (640 to 1023px, two columns) still hide it, for a clean 2 × 4; from 1024px it's 3 × 3.

**A dark chart's edge is `line` (Adi's pick, "Firm", 2026-11-26).** Of the panel's five (None, Faint, Switcher, Firm, Strong; table above), a dark chart's inset 1px edge takes `line`, the hairline gray: `#2e2e2e` in dark mode, 1.37:1 against the page and 1.49:1 against the chart's own `#060606`. Decorative, like the pills' edge. It's real now: the utility ChartFigure sets for `imageTone="dark"`, renamed from `marks-on-dark` to `dark-chart` since it now covers the chart's edge as well as its marks, points `chart-edge` at `line`; the prototype's grid sets it on each tile's dark version. It's the same inset outline, so the image keeps its size, the marks their places and the frame its 8px radius. White charts keep their faint dark edge in either mode, and light mode is unchanged. The panel control, the two candidate tokens (`chart-edge-faint`, `chart-edge-strong`), the `@source inline` line that kept them and `chart-edge.css` are deleted.

**BLS's ring lettering in the dark charts (2026-11-26).** "U.S. BUREAU OF LABOR STATISTICS" in BLS's seal has no fill in `art/bls-logo.svg`, so it renders black, the SVG default, which the dark versions' color map couldn't reach: 1.04:1 on the dark background, invisible. `draw.py` now gives every logo element with no fill of its own or from a parent an explicit fill in the dark version only, the dark ink `#ededed` (17.3:1, as EIA's letters); light still renders it black as the file has it. Of the four logos only that lettering needed it. `dark.test.ts` checks that no element of a dark version's logo is left without a fill (`recreated/README.md`, Logos).

**An error color, red (Adi, 2026-11-26).** This reverses "Errors are ink, with an icon" (above) and CLAUDE.md's "there's no error color". The drop box's rejection ("That’s a PDF, not an image. …") is now red, its text and its alert icon, so a refused file reads as refused at a glance. It's a token of its own, `error`, on a ramp of its own, `red`, not a status hue borrowed:

- **Hue 25°, share 0.9.** 41° from Unreadable's pink (344°), 65° from Unconfirmed's butter (90°), 130° from Confirmed's mint and 136° from the sky; a test holds it 30°+ from every status hue. It's 5° from the coral mark pastel (30°), which is fine: pastels are pale fills on the active mark pair, never text, and the error is never on the chart.
- **Light: L 0.5, `oklch(0.5 0.182 25)`** (P3 `oklch(0.5 0.205 25)`). 6.41:1 (Lc 78.9) on the page, 5.55:1 (Lc 69.2) on the drop box's drag fill (`secondary`).
- **Dark: L 0.8 through the remap, `oklch(0.8 0.102 25)`** (P3 `oklch(0.8 0.132 25)`). 9.59:1 (Lc 64.6) on the page, 8.10:1 (Lc 62.6) on the drag fill.
- Text and icon are one color, so both clear body text (4.5:1, Lc 60) and the icon's 3:1 with room; `palette.test.ts` checks all four pairs in both modes.
- **Where:** only the drop box's message so far (since 2026-11-27 text only, no icon, for every message: `decisions/reading.md`, "one message in the drop box"): a refused file and, since 2026-11-27, a read that gives no reading (the three failure paths, Adi's call; `decisions/reading.md`, "failures come back to the drop box"). TextInput's errors stay `ink` with an icon and an `ink` edge until that's decided (DESIGN.md). Never on a chip, a mark or the chart.

## 2026-11-27: the copied image follows the page's theme

"Copy reading as image" (`decisions/reading.md`) makes the image in the page's theme (Adi's pick on `/proto/paste`, over Light-only, the prototype's default): its colors are the theme's own tokens, read off the page when Copy is pressed. On a dark page the image is dark: the dark page fill, ink and lines, the dark list markers, and the chart's dark version where there is one, with its chart marks on the dark fill and its faint edge in `line` (`dark-chart`), as on the screen. The status chips keep their dark-mode colors. A one-device-pixel edge in `line` frames the image in either theme, so it holds on a background close to its own.

**Later the same day (Adi): always light.** The image is light whatever the page's theme, with the light chart, reversing the pick above. A downloaded file is attached or dropped into decks, documents and threads that are mostly light, and it outlives the theme it was made in. The dark tokens still draw it if that's ever wanted (`render.ts` takes a theme); `/proto/paste` always passes light.

## 2026-11-27: Our World in Data's box a little less light in dark mode

The credit row's Our World in Data logo: its box, the layer the lettering is knocked out of, drew in the row's gray, `ink-muted` (dark L 0.784), and read a little light beside the other three logos in dark mode. Adi picked dark L 0.754, EIA's dark value (`logo-soft`), from four steps on `/proto/paste`'s panel (0.784, 0.765, 0.745, 0.725; candidate tokens since deleted).

- **A token of its own, `logo-box`:** L 0.52 in light, `ink-muted`'s, so light mode is unchanged, and 0.754 in dark. `logo-soft` has 0.754 in dark too, but 0.565 in light, so reusing it would have lightened the box in light mode.
- **The lettering** (the page, knocked out) against the box: 8.50:1 in dark (was 9.44:1), 5.35:1 in light (unchanged).
- **The bar** (`logo-shade`, dark L 0.70) stays darker than the box: 1.22:1 against it in dark (was 1.35:1), 1.35:1 in light. No change to the bar.
- The row's other logos are unchanged: EIA in `logo-soft` (0.754 dark), BLS and Pew in `ink-muted` (0.784 dark).

## 2026-11-29: the button tokens: `secondary` is now `primary`, the old `primary` is gone

Asked for by Adi, with the Button change (`surfaces.md`, "One filled button, named primary").

- **Removed:** `primary` (sky L 0.56, "deeper than the site's #0099FF so a white label passes"), `primary-hover` (0.52), `primary-active` (0.48) and `on-primary` (white). Only the old primary Button used them, and no screen used that button: it appeared only on the `/components` review page. Their test pairs went with them: the label on the three fills, and the fill on the page (ui).
- **Renamed, values unchanged:** `secondary` → `primary`, `secondary-hover` → `primary-hover`, `secondary-active` → `primary-active`, `on-secondary` → `on-primary`. They were named for the button's role, so they follow it. The generated `globals.css` values are identical in every block (light, dark, both forced themes, P3); only the names changed. So are the ratios: the label is 6.24:1 at rest, 5.79:1 hovered and 5.03:1 pressed in light mode, as before.
- **Every use follows:** the Button, a pressed IconButton, the Stepper's lines and current label, the Loader's tracks and bars, the drop box's drag-over fill, the paste screen's illustration (`on-primary`), and the test pairs (`on-primary` on the page, `error` on `primary`, `primary` on `page` decorative).
- The entries above keep the old names: they record what was true on their day.

## 2026-11-30: light mode's "Tinted edge", for Adi to compare (candidates)

Adi asked to see light-mode active marks styled like dark mode's "Tinted edge" (2026-11-26): there, an active mark has a deep fill in its pair's hue (L 0.38 to 0.34, one chroma), a light numeral, and an edge in the pair's own hue at L 0.82. He reads it as having no gradient. A "Marks, light mode" row on `/proto/paste`'s panel (`?markslight=pastel`, `flat` or `nearflat`) sets `data-marks-light` on `<html>`, and `panel.css` points the mark tokens at CANDIDATE ones, in light mode only (the explicit light theme, or the system theme when it's light). Every candidate's dark value is today's, and dark mode draws the same active mark under all three options (checked).

- **Pastel** (today): the pastel gradient, L ±0.02 with chroma rising toward the bottom (aqua: L 0.93 / C 0.048 at the top, 0.89 / 0.076 at the bottom), the `#181818` numeral and edge.
- **Tinted edge, flat:** the flat pastel (`mark-pair-N`: aqua `oklch(0.91 0.062 200)`, coral `0.9 0.044 30`, lavender `0.9 0.05 292`, apricot `0.91 0.054 60`), the `#181818` numeral, and an edge in the pair's hue, `mark-pair-N-tint-edge`: L 0.45 (dark's edge sits 0.46 above its fill, so the mirror sits about that far below the light pastel; the status icons' lightness), at dark's edge's chroma, capped at what the hue reaches at 0.45: aqua `oklch(0.45 0.076 200)`, coral `0.45 0.086 30`, lavender `0.45 0.093 292`, apricot `0.45 0.105 60`. At full share they ran from 0.042 (aqua, nearly gray) to 0.238 (lavender, loud).
- **Tinted edge, near-flat:** as flat, on `mark-pair-N-tint-top` and `-bottom`: the flat pastel's L ±0.02, as dark's, holding the flat pastel's chroma (aqua `0.93 0.062 200` to `0.89 0.062 200`), so it moves only in lightness, as dark's does. Today's light gradient also moves chroma, which is most of why it shows and dark's doesn't.
- **Contrast** (`npm run test:color`, all pass): the numeral on the fill 12.2–14.8:1; the tinted edge on its fill 5.3–6.2:1, on the chart's white 7.2–7.8:1 and on the page 7.0–7.5:1.
- **Rest vs active:** the tinted edge is 1.55–1.67:1 from the resting edge (ink at 60% on white), plus its hue, against 3.83:1 for today's `#181818`. That's dark mode's arrangement (about 1.7:1 and hue, its test says), with the pastel fill (1.28–1.37:1 from white), the 1.33px edge and the chart mark's 1.15× disc carrying the rest. Picking a tinted edge means light mode's rule ("a resting mark's edge stays 3:1 from the active edge", `palette.test.ts`) changes to dark's.
- **Marks at rest stay as they are** (no fourth option). Dark mode's rest isn't tinted: a resting mark there is neutral, white on a light chart or the dark fill with a light neutral edge on a dark chart. Tinting light's rest would show each pair's hue before anyone picks it, and blur rest and active, which only the hue would then tell apart.

**The active numeral in the tinted color, for Adi to compare (2026-11-30, candidates).** A "Mark number" row on `/proto/paste`'s panel (`?marknumber=ink` or `tinted`) sets `data-mark-number` on `<html>`; with Tinted, `panel.css` points each active mark's numeral color (`mark-ink-active`, read on the mark, which now carries `data-pastel`) at its pair's CANDIDATE `mark-pair-N-number`, in both modes. Rest is unchanged (near-black in light, the theme's at rest in dark), and list markers follow their chart marks.

- **Light:** the tint edge's color, L 0.45 at dark's edge's chroma: aqua `oklch(0.45 0.076 200)`, coral `0.45 0.086 30`, lavender `0.45 0.093 292`, apricot `0.45 0.105 60`. It works with any "Marks, light mode", Pastel included: the number takes its own token, not the edge's, so with Pastel the numeral is tinted inside today's `#181818` edge.
- **Dark:** today's edge, the pair's hue at L 0.82, for aqua; coral, lavender and apricot at **L 0.83, 0.01 lighter than their edge**: at 0.82 they reached 4.5:1 on the pastel's lighter top stop (about 5.7:1) but not APCA Lc 60, the text rule (59.2 to 59.7). 0.825 just passed; 0.83 clears it (Lc 61.2 to 61.6).
- **Contrast** on every fill it can sit on (`npm run test:color`, all pass): light 5.27–6.21:1 (Lc 62–72), the lowest on the pastels' darker bottom stops; dark 5.73–6.76:1 for aqua and 5.9–6.9:1 for the other three (Lc 61–65). At the mark's 12px numeral (weight 600) every pair reads clearly at 390 and 1440, light and dark.

## 2026-11-30: light mode's active marks take the Tinted edge, flat

Adi's picks from the comparison above: **"Tinted edge, flat"** for light mode's active marks, and **"Ink"** for the mark numeral in both modes (unchanged). Dark mode is unchanged.

- **The edge:** `mark-pair-N-edge`'s light value is now the pair's own hue at L 0.45, at dark's edge's chroma capped at the hue's reach: aqua `oklch(0.45 0.076 200)`, coral `0.45 0.086 30`, lavender `0.45 0.093 292`, apricot `0.45 0.105 60` (it was `#181818`). The candidate `mark-pair-N-tint-edge` tokens became this value rather than a name of their own: dark already used `mark-pair-N-edge` for its pair-hue edge, so one token now means "the active edge, in the pair's hue" in both modes, and Mark is unchanged.
- **The fill is flat:** `mark-pair-N-top` and `-bottom` are the pastel itself in light mode (aqua `oklch(0.91 0.062 200)`, coral `0.9 0.044 30`, lavender `0.9 0.05 292`, apricot `0.91 0.054 60`); dark keeps its ±0.02 gradient. The layer Mark fades in is drawn as before, now flat in light.
- **The numeral stays `#181818`** (`mark-ink-active`): 13.0–13.9:1 on the pastels.
- **Contrast:** the edge is 5.6–5.8:1 on its fill, 7.2–7.8:1 on the chart's white and 7.0–7.5:1 on the page.
- **A rule relaxed, as dark's already was:** light mode no longer holds a resting mark's edge 3:1 from the active edge (it was 3.83:1 against `#181818`). The active edge is about 1.55–1.67:1 from the resting one and in the pair's hue; the fill is 1.28–1.37:1 from white and in that hue; with the 1.33px edge and the chart mark's 1.15× disc, active still reads apart from rest. `palette.test.ts` now holds that in light as it does in dark (fill at least 1.25:1 from the resting fill, edge at least 1.5:1 from the resting edge, edge chroma at least 0.07), and that light's fill is flat; the ±0.02 stops test now covers dark only.
- **Deleted:** the near-flat candidates (`mark-pair-N-tint-top`, `-tint-bottom`), the number candidates (`mark-pair-N-number`, with dark's lifted 0.83 numerals), Mark's `data-pastel` attribute (it only served the number switch), and both panel rows, "Marks, light mode" and "Mark number", with `?markslight=` and `?marknumber=`.


## 2026-12-05: Option: a darker page in dark mode (workbench)

Adi noticed that in dark mode the theme switch and the chart stand out from the page much more than in light mode, and asked for a few options that darken the page a little, leaving the switch and the chart as they are. In light mode the page is L 0.99 and the pills and the charts are white (L 1.0), 0.01 apart (1.03:1). In dark mode the pills (`surface`) and the charts' dark versions are L 0.12 (#060606) and the page L 0.185 (#131313), 0.065 apart (1.09:1).

"Page in dark mode (L)" on /proto/paste (`pagedark=`): 0.185 (today's, #131313), 0.175 (#101010), 0.165 (#0E0E0E), 0.155 (#0C0C0C) and 0.145 (#0A0A0A), set by `data-page-dark` on the root and hand-written rules after the generated block in globals.css. Only `page` changes, so everything drawn on the page darkens with it, the browser bar color (layout.tsx's #131313) follows once one is picked, and the pick then moves into palette.ts (`pageDark`).

**Decided: 0.145, #0A0A0A** (Adi, 2026-12-05). `pageDark` in palette.ts is L 0.145, regenerated into globals.css; the workbench control and its hand-written rules are gone. The browser bar's dark color (layout.tsx) is #0a0a0a to match. The pills and the charts' dark versions keep L 0.12, now 0.025 below the page instead of 0.065. Every contrast pair in the color tests still passes, and the ones on the page rise a little (dark mode's text is light, so a darker page only widens the gap): the pill's ring stays above its 1.2:1 floor, the tooltip's text (the page color on its light gray) is 12.9:1, and EIA's logo 8.50:1 → 9.02:1. Older contrast figures in these records that name the dark page were measured on #131313.

## 2026-12-13: the light page takes a faint cool tint, #FCFCFD

**Chosen:** the light page is **`#FCFCFD`**, `oklch(0.991 0.001 286)`. It was `#FCFCFC`, `oklch(0.99 0 0)`, with no hue. Dark mode doesn't change: `oklch(0.145 0 0)`.

**Compared** on `/proto/paste` (Adi): the chart's own background as the page in both modes (white in light, L 0.12 in dark), and in light mode only `#F8FAFC`, `#F9FAFB`, `#FCFCFD`, `#FDFCFD` and `#F9FBFB`. `#FCFCFC` was the page then.

**How it's made:** a new ramp, `paper` (hue 286, a quarter of the ceiling, which is 0.001 at L 0.991), used only by `page` in light mode; dark mode's page names the `neutral` ramp. Everything drawn in the page color follows it: the body, the illustration's white parts and the source logos' cut-outs (`var(--color-page)`), the tooltip's text, "Download reading as image", and the browser's bar color in light mode (`#fcfcfd`, `layout.tsx`). The white surfaces on it (the chart, the theme pill, the list markers) are still within 1.03:1 of it, and their edges still hold (the page test).

**The note's hover band follows (Adi, the same day).** `highlight`, the band behind a note while its pair is hovered, focused or pinned, takes the page's tint in light mode: **`#F3F3F4`**, `oklch(0.965 0.001 286)`. It was `#F3F3F3`, `oklch(0.965 0 0)`. Same lightness, the page's hue and its 0.001 of chroma (the `paper` ramp at 0.3 of its share, since a quarter at L 0.965 would be 0.004, visibly bluer than the page). Dark mode stays neutral at 0.209. The text on it keeps its contrast (the contrast test).

## 2026-12-14: a lighter primary fill in light mode

**Chosen:** the primary button's fill is **L 0.96** at rest in light mode (was 0.94), with hover 0.935 and pressed 0.89, the same steps apart as before. Adi compared it on two sliders on `/proto/paste`: one for the primary on the page (Download, Choose file, the question buttons) and one on a white surface (the pressed button in the theme and view switches), and picked L 0.96 for both, so one value serves both. Chroma holds near the old values: the rest sits at the sky hue's sRGB ceiling, 0.019 (0.021 in Display P3), against 0.022 before; hover 0.032 and pressed 0.05 as before. The label (`on-primary`, L 0.45) keeps its contrast (the contrast test). Dark mode doesn't change. The status chips' washes stay at L 0.94.

**The loader keeps the old fill (Adi, the same day).** The loading chart's tracks were the primary fill, so the lighter button paled them. They now have their own token, `loader-track`: in light mode the primary fill as it was, `oklch(0.94 0.022 249)`; in dark mode the primary fill, unchanged. The bars stay `on-primary`.
