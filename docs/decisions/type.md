# Type system

Decided 2026-11-16 by Adi, after five rounds of prototypes on `/proto/type`. The prototype is deleted; every round is in git history (commits listed at the end). DESIGN.md will draw on this record.

The faces and number rules below still hold. The sizes were replaced on 2026-11-17: see [2026-11-17: the scale moves to Harbor 3's sizes](#2026-11-17-the-scale-moves-to-harbor-3s-sizes). The headline changed again on 2026-11-18: see [2026-11-18: the headline at 38/27, weight 500](#2026-11-18-the-headline-at-3827-weight-500), then [the headline at 24–35px, and 1.40 on phones](#2026-11-18-the-headline-at-2435px-and-140-on-phones), then [the headline on phones: 22px and −0.01em](#2026-11-18-the-headline-on-phones-22px-and-001em), then [the header on tablet and desktop](#2026-11-18-the-header-on-tablet-and-desktop-a-29px-headline-and-the-bodys-subheading), then [the headline on tablet and desktop: 24 to 28px](#2026-11-18-the-headline-on-tablet-and-desktop-24-to-28px), then [the headline's tracking is −0.005em on phones too](#2026-11-18-the-headlines-tracking-is-0005em-on-phones-too).

## What we chose

| Role | Face | Size | Line height | Tracking | Weight |
| --- | --- | --- | --- | --- | --- |
| `display` | Stack Sans Headline | 30–38px, fluid from 360px to 1280px wide | 1.08 | −0.02em | 600 |
| `heading` | Stack Sans Headline | 24px | 1.2 | −0.015em | 600 |
| `lede` | Stack Sans Text | 20px | 1.5 | −0.005em | 360 |
| `body` | Stack Sans Text | 16px | 1.6 | 0 | 360 |
| `label` | Stack Sans Text | 13px | 1.4 | +0.005em | 460 |
| `caption` | Stack Sans Text | 13px | 1.45 | +0.005em | 360 |
| `overline` | Chivo Mono, uppercase | 12.26px | 1.4 | +0.04em | 450 |

- **Headings:** Stack Sans Headline at 600.
- **Everything else, including every number:** Stack Sans Text, at the weight its role sets: 360 for reading text (`lede`, `body`, `ui`, `caption`), 460 for `label`, `button` and `field-label`, and 600 for `numeral`, the number inside a mark. Reading text sits at 360 because at 400 it reads darker than the rest of the page. (Corrected 2026-11-17: this line used to say every number was at 360, which the role table never did.)
- **Overlines:** Chivo Mono, and nothing else is set in mono. The copy stays in sentence case; the `overline` utility uppercases it.
- **Numbers:** always the body face, never mono. Proportional figures in running text; tabular figures in table columns, with "." and "," kept narrow so decimals stay tight.
- **No serif anywhere.**

All three faces are self-hosted as variable woff2 (Fontsource 5.3, latin subset, OFL) and loaded with `next/font/local`. `font-synthesis` is off.

### Why the scale is sized this way

- **Body size:** Stack Sans Text has a large x-height: 0.563em, against 0.531em for Schibsted, which the earlier rounds were sized on. At 16px its lowercase already reads about 6% larger than Schibsted did. So body stays at the 16px floor rather than going up, and gets slightly more leading (1.6 instead of 1.55).
- **Steps:** they follow a rough 1.25 ratio: 13, 16, 20, 24 and 30–38px.
- **Overline size:** 12.26px, so Chivo Mono's capitals (0.688em) match Stack Sans Text's capitals (0.703em) at 12px.
- **Floors:** body 16px, nothing under 12px, form fields 16px on phones.

### What the faces give the number rules

- **Separate figure sets:** Stack Sans Text has working proportional and tabular figures.
- **Narrow period:** its tabular period is already narrow (0.21em), so decimals stay tight without a special glyph. `<TableNumber>` still wraps separators in `num-sep` and pads shorter values with invisible tabular zeros, so a column of "2.55" and "2.7" aligns on the decimal point.

## 2026-11-17: the scale moves to Harbor 3's sizes

Adi chose Harbor 3 on `/proto/color` (`?v=7`, since deleted; commit 89e32ab) as the visual direction; see `docs/decisions/color.md`. Its sizes come from the earlier ChartReader reading layout that Adi liked. They balance the page better than this record's first scale (24px section headings, a 20px lede) and better than Harbor 2's compact sizes. Of Harbor 2, Adi said: "I like its smaller type scale but it's unbalanced." Harbor 3 is the source of truth for every size below.

The faces, the weights, the number rules and the uppercase Chivo Mono overline are unchanged, and so are the floors: body 16px, nothing under 12px, inputs 16px on phones.

### Old and new, role by role

| Role | Before (2026-11-16) | After (2026-11-17) | Used for |
| --- | --- | --- | --- |
| `display` | 30–38px fluid / 1.08 / −0.02em / 600 | **30–44px** fluid / 1.08 / **−0.025em** / 600 | the page headline |
| `heading` | 24px / 1.2 / −0.015em / 600 | **18px / 1.3 / −0.01em** / 600 | headline-face titles, such as a chart title |
| `lede` | 20px / 1.5 / −0.005em / 360 | **18px / 1.55 / 0** / 360 | the subheading under the headline |
| `body` | 16px / 1.6 / 0 / 360 | 16px / **1.55** / 0 / 360 | claims, limits, questions, running text |
| `ui` (new) | — | 14px / 1.4 / 0 / 360 | table cells, menus, input text |
| `button` (new) | — | 14px / 1.2 / 0 / 460 | button labels |
| `caption` | 13px / 1.45 / +0.005em / 360 | unchanged | metadata beside a claim, notes |
| `label` | 13px / 1.4 / +0.005em / 460 | **12px** / 1.4 / +0.005em / 460 | tags and status chips, column headers |
| `numeral` (new) | — | 12px / 1 / 0 / 600 | the number or letter inside a mark |
| `wordmark` (new) | — | 15px / 1.2 / −0.01em / 600 | "ChartReader" in the nav |
| `overline` | 12.26px / 1.4 / +0.04em / 450 | 12.26px / 1.4 / **+0.08em** / 450 | the page overline and the section headers |

The headline is fluid from 360px to 1280px wide: 30px on a phone, 44px on a desktop. It's the only role whose size changes on a phone. Input text goes to 16px under 768px, as before.

### What was rounded or adjusted

- **Headline tracking:** −0.025em, not the layout's −0.03em. Stack Sans Headline is already a tight, compact face, and at −0.03em its letters start to touch at 44px.
- **Claim and limit text:** 16px, not the layout's 16.5px. Stack Sans Text's x-height (0.563em) is larger than the layout's source face, so 16px reads like 16.5px there. It also keeps body text on the 16px floor.
- **Question text:** folded into `body` at 16px, instead of Harbor 3's 15px. It saves a step in the scale, and the spotlight question is the product's key moment, so it shouldn't sit under body size.
- **Section headers:** no new role. In Harbor 3 they use exactly the overline's values (Chivo Mono 12.26px, uppercase, 0.08em), so they use `overline`. That is also why the overline's tracking doubles to 0.08em.
- **Overline size:** stays 12.26px, not the layout's 12px. That keeps Chivo Mono's capitals the height of Stack Sans Text's at 12px, and it's above the 12px floor.
- **Button line-height:** 1.2, not Harbor 3's 1. Labels are meant to sit on one line, but 1.2 keeps a label that wraps from colliding with itself.
- **Label tracking:** stays +0.005em. Harbor 3 never set tracking on its 12px tags; they inherited 0 from the body.
- **Numeral role name:** `numeral`, not `mark`. `text-mark` would collide with the `--color-mark` token.
- **Wordmark line-height:** 1.2. Harbor 3 didn't set one.

### What to watch

`heading` and `lede` are now both 18px. (Since 2026-11-17 the lede is 17px; see below.) They're told apart only by face and weight: Stack Sans Headline at 600 against Stack Sans Text at 360. This record already warned that a one-family system goes flat first where headings and text sit at similar sizes. If a chart title ever sits right above a lede, the fix is more size on `heading`, not a second text face.

## 2026-11-17: `field-label`, added with the components

| Role | Value | Used for |
| --- | --- | --- |
| `field-label` | 14px / 1.4 / 0 / 460 | the label above a text input |

The scale had no role that fit a form label. `caption` (13px, 360) was too faint to name a field, and `body` (16px) was louder than the 14px input text under it. `field-label` matches `ui` in size and `button` and `label` in weight, so the label reads as part of the control. It stays 14px on phones while the input text grows to 16px, because the 16px rule exists to stop iOS zooming into a focused input, and a label never takes focus.

## 2026-11-17: the headline opens up to 1.26

| Role | Before | After |
| --- | --- | --- |
| `display` | 30–44px fluid / 1.08 / −0.025em / 600 | 30–44px fluid / **1.26** / −0.025em / 600 |

At 1.08 the ReadingHeader headline ("The ferry carries about 26,500 riders a day, more than before its 2020 drop.") felt cramped over two and three lines. Adi compared 1.08, 1.12, 1.16 and 1.2 and a slider from 1.04 to 1.3 on `/components` and chose 1.26, at both ends of the fluid size.

| Size | Line height | Gap between lines (line height − size) |
| --- | --- | --- |
| 30px (phone) | 37.8px | **7.8px** (was 2.4px) |
| 44px (desktop) | 55.44px | **11.4px** (was 3.5px) |

A headline is usually two lines, so this adds about 7.8px to 11.4px per break; the 48px gap to the chart is unchanged.

## 2026-11-17: body and lede open up to 1.75 and 1.70

| Role | Before | After | Gap between lines (line height − size) |
| --- | --- | --- | --- |
| `body` (16px: claims, limits, notes, running text) | 1.55 | **1.75** | **12.0px** (was 8.8px) |
| `lede` (18px: the subheading) | 1.55 | **1.70** | **12.6px** (was 9.9px) |

After the headline moved to 1.26, the body and lede felt tight next to it. Adi tried both on a `/components` review panel (presets from 1.55 to 1.75 and sliders from 1.45 to 1.85, set separately) and picked these. The lede stays a little tighter than body in ratio, but its gap is slightly larger in pixels because the type is 2px bigger.

Claims and limits run longer: a three-line note grows by about 9.6px. The list marks stay centered on each note's first line at any body line height, because each mark sits in a box one body line tall (`h-lh`).

## 2026-11-17: the headline and subheading step down

Decided by Adi from the `/test-screen` review panel, on the full reading screen.

| Role | Was | Now | Line height | Max width |
| --- | --- | --- | --- | --- |
| `display` (the headline) | 30–44px fluid | **28–40px** fluid: `clamp(1.75rem, 1.4565rem + 1.3043vw, 2.5rem)` | 1.26, unchanged | 900px, unchanged |
| `lede` (the subheading) | 18px | **17px** (`1.0625rem`) | 1.70, unchanged | 620px, unchanged |

The headline is still fluid between 360px and 1280px windows: 28px on a phone, 40px on a desktop.

**Why.** At 44px the headline dominated a screen whose real content is the chart and its notes, and the 18px subheading sat close to the headline's weight. One step down on each keeps the hierarchy with less shouting.

**The numbers.**
- **Against body text (16px):** the headline goes from 2.75× to **2.50×** on a desktop and from 1.88× to **1.75×** on a phone. The subheading goes from 1.13× to **1.06×**.
- **Line gaps at 1.26:** 10.4px at 40px and 7.3px at 28px (they were 11.4px and 7.8px).
- **Characters per line**, measured in the real faces: the headline's 900px holds about 51 characters at 40px (47 at 44px). The subheading's 620px holds about 75 at 17px (71 at 18px). Both widths still work, so neither changed.

**Rejected:**
- **Headline 36/26 and 32/24.** At 32px it would fit about 64 characters in 900px, a line that reads like a paragraph, and it falls to 2× body.
- **Subheading 16px.** It matches body size, so the subheading would be set apart only by its color, and 620px would hold about 80 characters, past a comfortable line. It would have needed a narrower width.

**What to watch:** `heading` (18px) is now 1px larger than `lede` (17px), and still differs mainly by face and weight. The note above about a chart title over a lede still stands.

## 2026-11-17: the wordmark grows to 19px

Decided by Adi from the `/test-screen` review panel, with the smaller 36px theme switch.

| Role | Was | Now |
| --- | --- | --- |
| `wordmark` | 15px / 1.2 / −0.01em / 600 | **19px** (`1.1875rem`) / 1.2 / −0.01em / 600 |

**Why** (as recorded; Adi to correct): in the plain header row the 15px wordmark was the smallest thing at the top of the page, lighter than the switch beside it. At 19px it anchors the row. It stays its own role, so no new role was needed.

**Centered on its capitals.** The wordmark is wrapped in a span trimmed to its cap height (`text-box: trim-both cap alphabetic`, the `text-box-cap` utility), so the row centers the capitals and not the font's ascent and descent. Measured in the real face at 19px against the 36px switch:

| | Untrimmed text box | Trimmed to the capitals |
| --- | --- | --- |
| Text box against the switch's center | 0.0px | 0.0px |
| Capitals' center | 1.41px above | **0.36px above** |
| x-height's center | 0.09px below | 1.14px below |

Browsers without `text-box` (Firefox, as of this writing) keep the untrimmed box, 1.4px high.

**Not chosen:** 16px and 17px (+1 and +2).

## 2026-11-18: the headline at 38/27, weight 500

Decided by Adi on `/test-screen`'s review panel (in git at commit 0f90b34). Replaces the display role's 28–40px at weight 600 (2026-11-17, above). *The size became 24–35px later the same day ("the headline at 24–35px, and 1.40 on phones", below); the weight holds.*

| | Was | Now |
| --- | --- | --- |
| Size | 28px at a 360px window to 40px at 1280px | **27px to 38px**, the same two endpoints |
| Token | `clamp(1.75rem, 1.4565rem + 1.3043vw, 2.5rem)` | `clamp(1.6875rem, 1.4185rem + 1.1957vw, 2.375rem)` |
| Weight | 600 | **500** |
| Line height, tracking | 1.26, −0.025em | unchanged |

- **Only `display` changes.** `heading` and `wordmark` keep Stack Sans Headline at 600, and `h1`–`h3` still default to 600 in the base layer; `text-display` sets its own 500. The body (16px at 360) was reviewed beside it, at 16 and 17px and 340–420, and stays as it is.
- **The headline's size by window, measured:** 27px at 320, 27.4 at 390, 30.3 at 640, 31.9 at 768, 33.5 at 900, 34.9 at 1024, 37.8 at 1264, 38 from 1280.
- **Lines, the ferry headline (76 characters):** the same as at 40/600 at every width measured: 4 at 320, 3 at 390, 2 stacked from 640 to 1023, and 3 beside the chart from 1024. Its widest line beside the chart at 1440 is 432px (456px at 40/600).
- **Lines, real headlines** from the eval runs (152, median 187 characters): the median-length one is 7 lines beside the chart at 1024 and 1120, and 6 from 1200 (at 40/600: 7 up to 1264, 6 from 1280); 9 at 320, 7 at 390, 4 stacked from 768. The 90th-percentile one (235 characters) is 7 lines at 1440 (8 at 40/600). Weight alone moved a line count by one, in a few places, across 500–650. Real headlines wrapping long beside the chart is open ([gaps](../design/gaps.md)).
- **Contrast** doesn't move: the headline is `ink` (16.97:1, Lc 101.5 light; 15.87:1, Lc 95.3 dark), and at 27px and up it's large text.

Not chosen: 36/26, 40/28 (the old size), 42/29 (a line more than 40/28 for the median headline at 390, 768 and beside the chart, and a line more beside the chart at 1024 than 38/27); weights 550, 600 (the old weight) and 650.

Why: Adi picked it and gave no reason. Inferred by Claude, not stated by Adi: at 500 the headline is closer in weight to the reading's text (360) below it, so it reads as the first sentence of the reading rather than a banner over it, and 38px loses no line against 40 for the ferry headline while saving one in a few places for real ones.

What it moved: the headline's widest line is narrower, so the subheading beside the chart (17px, 480px) now reaches 43px past it at 1440 instead of 11px ("the subheading should end only a little past the headline", `reading.md`, 2026-11-18). The subheading was reviewed against it and kept as it is (below).

## 2026-11-18: the subheading, reviewed against the new headline and kept

Decided by Adi on `/test-screen`'s review panel (in git at commit da6da23, removed after). No change: the `lede` role stays **17px at weight 360**, line height 1.70, `ink-muted`, held to **480px beside the chart** (`max-w-lede-side`) and **620px stacked** (`max-w-lede`).

**Why it was reviewed:** the headline moved to 38/27 at 500 (above), so its widest line got narrower and the subheading beside the chart now reaches further past it than the 11px it did at 40/600, when "the subheading should end only a little past the headline" set its 480px width (`reading.md`, 2026-11-18).

**Compared:** sizes 16, 17 and 18px, at weights 340, 360, 380, 400 and 420, with the ferry reading's subheading and headline, measured in Chromium. "Past" is how far the subheading's widest line reaches beyond the headline's widest line.

| Subheading (at 360) | Beside the chart, 1024px | Beside the chart, 1264 / 1440px | Stacked, 320 / 390 | Stacked, 768 |
| --- | --- | --- | --- | --- |
| 16px | 2 lines, first ends "…over the", 50px past | 2 lines, "…over the", 18 / 15px past | 4 / 3 lines | 39px past |
| **17px (kept)** | **3 lines, first ends "…to about $3.40", 18px past** | **2 lines, "…$3.40 over the", 46 / 43px past** | **4 / 3 lines** | **74px past** |
| 18px | 3 lines, "…to about $3.40", 42px past | 3 lines, "…to about $3.40", 10 / 7px past | 4 / 3 lines | 85px past |

- **Weight changed no line break:** 340 to 420 moved the subheading's lines by 1 to 3px at every width.
- **Against the headline:** at 17px the headline is 2.24 times the subheading on a desktop (38px) and 1.59 on a phone (27px); 16px gives 2.38 and 1.69, 18px 2.11 and 1.50.
- **Contrast** doesn't depend on weight: `ink-muted` is 5.28:1 and Lc 74.5 on the page in light mode, 9.44:1 and Lc 63.7 in dark, against 4.5:1 and Lc 60.

**The accepted cost:** beside the chart the subheading's first line reaches about 43–46px past the headline's widest line from 1264px (475px against 429–432px), where it reached 11px before the headline changed; at 1024 it's 18px. Stacked from 768px it reaches 74px past (601px against 527px).

Not chosen: 16px (it ends closest beside the chart at wide windows, 15–18px past, but 50px at 1024, and at 16px it's the body's size, set apart only by its color and measure, "Subheading 16px" above); 18px (7–10px past from 1264, the closest to the old relation, but 3 lines beside the chart at every width and 85px past stacked); weights 340, 380, 400 and 420.

Why: Adi kept it as it is and gave no reason. Inferred by Claude, not stated by Adi: no option fixed both layouts at once, since the size that ends closest beside the chart at 1440 (18px) runs furthest past stacked and wraps to 3 lines beside it, and 17px keeps the scale's step between body (16) and subheading.

## 2026-11-18: the headline wraps pretty on phones

Decided by Adi. Replaces `text-wrap: balance` for the reading's headline under 640px; from 640px it still balances.

**The cause, measured on `/test-screen`:** on a phone the headline didn't reach the right edge because `balance` (the `h1`–`h3` default in `globals.css`) evens out its lines by shortening them. Its box already spans the column (288px at 320, 358px at 390); its 900px cap (`max-w-headline`) doesn't come into it. At 320px the ferry headline's 4 balanced lines were 197, 235, 194 and 248px wide in a 288px column.

**The fix:** ReadingHeader's `h1` takes `text-pretty sm:text-balance`. `pretty` fills each line as plain wrapping does and only reworks the last few lines so the paragraph doesn't end on one word.

| Headline, window | `balance` (was), line widths | `pretty` (now) |
| --- | --- | --- |
| Ferry (76 characters), 320 | 197 · 235 · 194 · 248, 4 lines | 273 · 230 · 241 · 130, 4 lines, ends "2020 drop." |
| Ferry, 390 | 277 · 302 · 311, 3 lines | the same: the words fall the same way |
| Short real headline (44 characters), 390 | 266 · 272 | 328 · 209 |
| Median real headline (187 characters), 320 | 9 lines, last "then." alone | 9 lines, last "until then." |

At 390 the ferry headline still stops 47px short of the edge: "than" doesn't fit on the second line at 27.4px, so no wrap mode moves it.

**Balance stays from 640px.** At 640–1023px the headline is 2 lines across a wide column, and balanced it reads as one even block (491 · 502px at 640) where `pretty` runs a full line over a short one (571 · 421px). Beside the chart (from 1024px) it's 3 balanced lines (385 · 420 · 432px at 1440); `pretty` would leave "2020 drop." alone on a 183px last line at 1440. With the real headlines too, wherever the two differ from 640px, `pretty` ends on the shorter last line: at 640 the short one ends on 182px (balanced, 301) and the median one on 208px (458); at 1440 on 228 (378) and 260 (449). At 1024 the median one ends on the same 148px line either way.

One consequence, not changed: balance keeps the headline's widest line beside the chart narrower than the column (432 of 602px at 1440), which is part of why the subheading reaches 43–46px past it (above).

Why (Adi): the headline should use the full content width on phones. `pretty` there was Adi's suggestion; keeping `balance` from 640px is Claude's recommendation, from the measurements above, which Adi asked for.

## 2026-11-18: the headline and the wordmark open up

Decided by Adi on `/test-screen`'s review panel (in git at commit 065651d). Both read a little too tight to Adi.

| Role | Was | Now | Presets compared |
| --- | --- | --- | --- |
| `display` (the headline) | −0.025em | **−0.02em** | −0.025, −0.02, −0.015, −0.01, −0.005, 0 |
| `wordmark` ("ChartReader") | −0.01em | **−0.0075em** | −0.01, −0.0075, −0.005, −0.0025, 0, +0.005 |

The size, weight and line height of each role don't change.

- **The headline, with the ferry reading (76 characters):** the same line breaks as at −0.025em at every width measured (320, 390, 640, 768, 1024, 1264, 1440); each line is 3–6px longer. Its widest line is 437px at 1440 (was 432), 434px at 1264 (429) and 401px at 1024 (397). Only at 0em did the 320px phone break differently.
- **With real headlines it can add a line.** Of the eval runs' headlines, at −0.02em: the 90th-percentile one (235 characters) goes from 11 to 12 lines at 320px and from 7 to 8 beside the chart at 1440, and breaks differently at 390 and 1024 with the same count; the median one (187) breaks differently at 1024, still 7 lines; the short one (44) doesn't change. This adds to the open decision on headline length ([gaps](../design/gaps.md), "Real headlines wrap to many lines beside the chart").
- **The wordmark** is 113.0px wide (was 112.5px): 0.0025em is 0.05px a letter at 19px. Its height and place in the header row don't change.
- **Against the subheading:** the headline's widest line being 5px longer brings the subheading's reach past it beside the chart to 38px at 1440 and 41px at 1264 (from 43 and 46 in "the subheading, reviewed against the new headline", above), and 14px at 1024 (18).

Not chosen: for the headline −0.015, −0.01, −0.005 and 0 (each step about 4–5px a line more; 0em re-broke the ferry headline at 320); for the wordmark −0.005, −0.0025, 0 and +0.005.

Why (Adi): the headline and the wordmark felt a little too tight. Both moved one step, the smallest change that answers it.

## 2026-11-18: the subheading and the body tighten to −0.0075em

Decided by Adi on `/test-screen`'s review panel (in git at commit 79f8986), after comparing the presets in light and dark mode. Replaces 0em on both roles.

| Role | Was | Now | Presets compared |
| --- | --- | --- | --- |
| `lede` (the subheading, 17px at 360) | 0em | **−0.0075em** (−0.13px) | 0, −0.0025, −0.005, −0.0075, −0.01 |
| `body` (claims, limits, running text, 16px at 360) | 0em | **−0.0075em** (−0.12px) | the same |

Size, weight and line height don't change. The `body` role is also the page default (`body` in the base layer), so text that sets no role follows it.

**Measured on `/test-screen`**, the ferry reading, against 0em:

- **The body's line breaks move.** At 390px 3 of the 9 notes break differently and the notes save a line, 31 lines in all against 32; characters a full line go from 35–42 to 35–44. At 1024px 3 notes break differently, still 25 lines, 48–58 characters a full line (was 48–56). At 1440px 3 notes break differently, still 18 lines, 69–77 (was 66–77). At 1440, claim 1 now fits "about" on its first line.
- **The subheading's line breaks don't move** at any width measured (390, 768, 1024, 1264, 1440); its lines are 5–9px shorter. Beside the chart its widest line now reaches 8px past the headline's at 1024 (was 14), 34px at 1264 (41) and 31px at 1440 (38).
- **Contrast** doesn't depend on letter spacing: body `ink` and the subheading's `ink-muted` keep their ratios.
- **Light and dark:** compared at 390 and 1440 in both modes. In Chromium on Linux no letters touch at −0.0075em and the strokes don't read heavier in dark mode; on other screens light-on-dark text can bloom, which tightening makes more noticeable.

Not chosen: −0.0025 (saves the line at 390, but 1 to 2 notes move), −0.005, and −0.01 (also saves a line at 1024, 24 against 25).

**This goes against the usual guidance** that body text at reading sizes gets no letter spacing (it tightens display type and opens small capitals). Stack Sans Text at 16–17px is wide-set enough that Adi preferred it a touch tighter. It's Adi's choice, made after comparing in both modes; the presets and the measurements are here so it can be revisited.

## 2026-11-18: the overline at +0.06em; the headline and wordmark kept

Decided by Adi on `/test-screen`'s review panel (in git at commit 411c86f, removed after).

**The overline opens less:** `overline` letter-spacing is **+0.06em** (0.74px at 12.26px), was +0.08em. Size, weight, face and uppercase don't change. The role sets the page overline above the headline and both section headers ("What it shows", "What it can't tell you"), so all three follow.

Presets compared: +0.04, +0.06, +0.08 (the old value), +0.10 and +0.12em. Measured at 320px, the narrowest layout, the space between each section header's title and its count:

| Overline | "What it shows" → "4 claims" | "What it can't tell you" → "5 limits" |
| --- | --- | --- |
| +0.04em | 123px | 52px |
| **+0.06em (chosen)** | **118px** | **45px** |
| +0.08em (was) | 113px | 38px |
| +0.10em | 107px | 30px |
| +0.12em | 102px | 23px |

- **Nothing wraps at any preset:** neither section header's title or count, at 320, 390, 900 or 1440. SectionHeader keeps at least 12px between them (`gap-3`).
- **The page overline** ("Dual-axis bar chart · 2019 to mid-2025") is 2 lines at 320px at every preset, breaking before "mid-2025", and one line from 390px; the change doesn't move it.
- At +0.12em "What it can't tell you" came within 23px of "5 limits", about two of its own word spaces, and started to read as one phrase; a two-digit count would leave 14px.

Not chosen: +0.04, +0.08, +0.10 and +0.12em.

Why: Adi picked it and gave no reason. Inferred by Claude, not stated by Adi: +0.06em keeps the small capitals apart, as positive tracking on small uppercase should, while sitting closer to the reading's text now that the headline, subheading and body have all tightened, and it leaves "What it can't tell you" 45px from its count on a phone.

**The headline and wordmark were reviewed again and kept:** `display` stays at −0.02em and `wordmark` at −0.0075em ("the headline and the wordmark open up", above). Compared on the same panel: the headline at −0.03, −0.025, −0.02, −0.015 and −0.01em, and the wordmark at −0.0125, −0.01, −0.0075, −0.005 and −0.0025em (112.0 to 114.1px wide). Tighter headline presets undid the line a 235-character real headline gains at −0.02em (12 → 11 lines at 320, 8 → 7 at 1440), and −0.03em re-broke the ferry headline at 390; neither was taken, and headline length stays open ([gaps](../design/gaps.md)).

## 2026-11-18: the headline opens to −0.015em

Decided by Adi on `/test-screen`'s review panel (in git at commit 9ca0919, removed after). `display` letter-spacing is **−0.015em** at every width, phone, tablet and desktop (was −0.02em). One value everywhere, so the role needs no breakpoint split. Size, weight, line height and wrapping don't change.

**The headline loosened in two steps today:** −0.025em (2026-11-17) → −0.02em ("the headline and the wordmark open up", above) → **−0.015em**.

**Compared below 1024px,** where the header is stacked (the panel set only that range): −0.03, −0.025, −0.02, −0.015, −0.01 and −0.005em, at 320, 390, 640, 768 and 900, with the ferry headline (76 characters) and the median (187) and 90th-percentile (235) real headlines from the eval runs. From −0.02 looser, no line break moved for any of the three at any of those widths; each step widened the lines by 3–8px. Only the tighter presets changed breaks: −0.025em took the long headline from 12 to 11 lines at 320, and −0.03em also took the median one from 9 to 8 at 320 and the long one from 5 to 4 at 900, with the letters visibly crowded at 320.

**Re-measured at every width against −0.02em** (320, 390, 640, 768, 900, 1024, 1264, 1440):

| Headline | Lines at 1024 / 1264 / 1440 | What changed at −0.015em |
| --- | --- | --- |
| Ferry, 76 characters | 3 / 3 / 3 | nothing; lines 4–5px wider (widest 441px at 1440, was 437) |
| Median, 187 | 7 / 6 / 6 | nothing; lines 5–6px wider |
| Long, 235 | 9 / 8 / 8 | at 1024 the 9 lines break differently (widest 424px, was 460); no count changes |

Below 1024px no line count or break changed for any of the three. The long headline's 12 lines at 320 and 8 beside the chart at 1440 stand as at −0.02em, so headline length stays open ([gaps](../design/gaps.md)).

**Against the subheading:** the headline's widest line beside the chart grows 4–5px, so the subheading's widest line (−0.0075em, above) now reaches 27px past it at 1440 (was 31), 29px at 1264 (34) and 3px at 1024 (8).

Not chosen: −0.03, −0.025 and −0.02 (today's value), −0.01 and −0.005em; and a split value below 1024px, which would have needed `--text-display--letter-spacing` to read a custom property switched with `@variant side` (checked to compile, not built).

Why: Adi picked it and gave no reason. Inferred by Claude, not stated by Adi: the headline still read a touch tight, and −0.015em opens it with no line count change for any measured headline at any width, so one value can serve phone, tablet and desktop alike.

## 2026-11-18: the headline opens to 1.34 on phones

Decided by Adi on `/test-screen`'s review panel (in git at commit 1e69827). *Raised to 1.40 later the same day ("the headline at 24–35px, and 1.40 on phones", below); the split at `sm` holds.* The `display` role's line height is **1.34 under 640px**, where the headline is 27–30px, and **1.26 from 640px** (`sm`) as before. Size, weight, tracking and wrapping don't change.

**In the tokens:** the role reads a custom property, `--text-display--line-height: var(--display-leading)`, and the base layer sets it on `:root`, 1.34, with `@variant sm { --display-leading: 1.26; }` inside, which Tailwind writes as `@media (width >= 40rem)`. Every `text-display` use follows, and no component changed. The split sits at `sm` because that's where the phone layout ends (the gutter, the page's top space, the stacked action bar) and where the headline stops being phone-sized; the side-by-side breakpoint (1024px) would have given tablets the phone value too.

Presets compared under 640px: 1.26 (the old value), 1.30, 1.34, 1.38 and 1.42, with the ferry headline (76 characters) and the median (187) and 90th-percentile (235) real headlines from the eval runs, at 320 and 390px.

| Line height | Gap between lines at 27px | Ferry: headline height at 320 / 390; chart moves down | Median: height at 320 / 390; chart moves down |
| --- | --- | --- | --- |
| 1.26 (was) | 7.0px | 136 / 103px | 306 / 241px |
| 1.30 | 8.1px | 140 / 107; +4 / +3px | 316 / 249; +10 / +8px |
| **1.34 (chosen)** | **9.2px** | **145 / 110; +9 / +7px** | **326 / 257; +20 / +15px** |
| 1.38 | 10.3px | 149 / 113; +13 / +10px | 335 / 264; +29 / +23px |
| 1.42 | 11.3px | 153 / 117; +17 / +13px | 345 / 272; +39 / +31px |

- **No line count or break changes at any preset:** under 640px the headline wraps pretty, and line height doesn't move a break. The cost is height alone: about the line count times 2.2px more per line at 1.34.
- **The chart moves down 7–9px with the ferry headline and 15–20px with the median real one;** the 235-character headline (12 lines at 320) moves it 26px at 320 and 20px at 390.
- From 640px the headline stays at 1.26 (38.2px lines on 30.3px type at 640).

Not chosen: 1.26 (the old value), 1.30, 1.38 and 1.42.

Why: Adi picked it and gave no reason. Inferred by Claude, not stated by Adi: at 27px a headline runs to four lines or more on a phone, and 1.26 sat its lines close enough to read as a block; 1.34 opens them so each line reads on its own, for 7–9px of page with a one-sentence headline.

## 2026-11-18: the headline wraps pretty at every width

Decided by Adi. Replaces "Balance stays from 640px" ("the headline wraps pretty on phones", above): ReadingHeader's `h1` is `text-pretty` at every width (was `text-pretty sm:text-balance`). The `h1`–`h3` default in `globals.css` stays `balance` for every other heading.

**Why it changed:** balance evens out a headline's lines by shortening them, so the headline never filled its column, and with the header now filling the "What it shows" column (`reading.md`, 2026-11-18) that showed most: at 1440 the ferry headline's balanced lines were 385–432px in a 602px column. Pretty runs each line to the column's edge and reworks only the last few so the headline doesn't end on one word.

**Measured, with the header at its new widths** (last line's width against the column):

| Headline | 640 | 768 | 899 | 900 | 1024 | 1264 | 1440 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ferry (76 characters) | 2 lines, 72% | 2, 51% | 2, 36% | 3, 95% | 3, 86% | 3, **30%** ("2020 drop") | 3, **30%** ("2020 drop") |
| Median real (187) | 5, 36% | 4, 68% | 4, **17%** ("until then.") | 8, 36% | 7, 53% | 6, 60% | 6, 59% |
| Long real (235) | 6, 79% | 5, 87% | 5, 36% | 10, 61% | 9, 70% | 8, 48% | 8, 47% |

No line count changed from balance; only where the lines break. Pretty never left a single word on the last line, but two cases end short: **the ferry headline beside the chart from 1264** ("2020 drop" on a 179px line, where balance gave three even lines) and **the median one at 899** ("until then.", 145px of 851). Those are the cost of lines that reach the column's edge.

Not chosen: balance from 640px (the previous rule), which gave even lines that stopped well short of the column.

Why (Adi): balance shortens every line, which is why the headline didn't fill its column; pretty lets its lines run to the edge without a lone last word.

## 2026-11-18: the headline at 24–35px, and 1.40 on phones

Decided by Adi on `/test-screen`'s review panel (in git at commit fcf34e3, removed after). *Under 640px the size and tracking changed later the same day ("the headline on phones: 22px and −0.01em", below); from 640px this holds.* Replaces the size in "the headline at 38/27, weight 500" and the phone line height in "the headline opens to 1.34 on phones" (both above). Weight (500), tracking (−0.015em) and wrapping (`pretty`) don't change.

| | Was | Now |
| --- | --- | --- |
| Size | 27px at a 360px window to 38px at 1280px | **24px at 360px to 35px at 1280px and above**, the same slope |
| Token | `clamp(1.6875rem, 1.4185rem + 1.1957vw, 2.375rem)` | `clamp(1.5rem, 1.231rem + 1.1957vw, 2.1875rem)` |
| Line height under 640px | 1.34 | **1.40** (`--display-leading`, switched at `sm`) |
| Line height from 640px | 1.26 | 1.26, unchanged |

**The size at each width:** 24px at 320 (the floor holds below 360), 24.4 at 390, 27.3 at 640, 28.9 at 768, 30.5 at 900, 31.9 at 1024, 34.8 at 1264 and 35 from 1280. Lines are 33.6–34.1px on a phone (24–24.4px × 1.40) and 44.1px at 1440 (35 × 1.26).

**Presets compared,** in two groups that each applied only on their side of 640px, with the size running fluidly between the phone end (at 360px) and the desktop end (at 1280px): desktop and tablet size 38, 37, 36, 35, 34, 33, 32 and 30px, line height 1.20 to 1.36 in steps of 0.02; phone size 27, 26, 25, 24, 23 and 22px, line height 1.28 to 1.44 in steps of 0.02. Line height never moved a line break (checked at the lowest and highest values at every width); only size did.

**Measured against the old 27–38px and 1.34** (lines and the headline's height, the old value first):

| Headline | 390 | 768 | 1024 | 1440 |
| --- | --- | --- | --- | --- |
| Ferry, 76 characters | 3 lines, 110 → 3, 102px | 2, 80 → 2, 73px | 3, 132 → 3, 121px | **3, 144 → 2, 88px** |
| Median real, 187 | 7, 257 → 7, 239px | 4, 161 → 4, 146px | 7, 308 → 7, 282px | 6, 287 → 6, 265px |

- **The ferry headline now fits on 2 lines on wide screens:** from about 1264px ("The ferry carries about 26,500 riders / a day, more than before its 2020 drop"), against 3 before; at 1024 it's still 3 lines beside the 464px column. At 320 it's 3 lines (was 4).
- **Real headlines shorten too:** the median one is 8 lines at 320 (was 9), 4 at 640 (5) and 3 at 900 (4); the 235-character one is 10 at 320 (12), 8 at 390 (9) and 7 beside the chart from 1264 (8). Headline length stays open ([gaps](../design/gaps.md)).
- **Below the header the page moves up:** with the ferry headline the chart starts 7–8px higher from 390 to 900 and 44px higher at 320, where the headline loses a line; side by side, the header beside the chart is 195px tall at 1440 (was 251).
- **Against the subheading** (17px): the headline is 1.41–1.44 times its size on a phone (was 1.59–1.61), 1.70 at 768, and 2.06 from 1280 (was 2.24).
- **Contrast** doesn't move: the headline is `ink`, large text at every size.

Not chosen: the desktop sizes 38 (the old one), 37, 36, 34, 33, 32 and 30; the phone sizes 27 (the old one), 26, 25, 23 and 22; desktop line heights other than 1.26; phone line heights other than 1.40 (1.34 was the old one).

Why: Adi picked them and gave no reason. Inferred by Claude, not stated by Adi: a headline a few pixels smaller reads as the reading's first line rather than a banner, and puts the ferry headline on two lines on a desktop; at 24px on a phone, 1.40 keeps its lines from closing up now that each line holds more words.

## 2026-11-18: the headline on phones: 22px and −0.01em

Decided by Adi on `/test-screen`'s review panel (in git at commit e4f0063, removed after). Changes the `display` role under 640px only; tablet and desktop are exactly as they were.

| Under 640px | Was | Now |
| --- | --- | --- |
| Size | 24px at 360 on the shared curve (27.35px at 640) | **22px at 360px and below, rising on its own curve to 27.35px at 640px**, where the 640px-and-up curve takes over unchanged |
| Tracking | −0.015em | **−0.01em** |
| Line height | 1.40 | 1.40, unchanged |

**In the tokens:** the role's size, line height and tracking each read a custom property (`--text-display: var(--display-size)`, `--text-display--line-height: var(--display-leading)`, `--text-display--letter-spacing: var(--display-tracking)`). The base layer sets the phone values on `:root` and resets all three in `@variant sm { … }` (`@media (width >= 40rem)`):

| | `:root` (under 640px) | `sm` (640px and up) |
| --- | --- | --- |
| `--display-size` | `clamp(1.375rem, 0.94524rem + 1.91006vw, 1.70926rem)` | `clamp(1.5rem, 1.231rem + 1.1957vw, 2.1875rem)` (as before) |
| `--display-leading` | `1.4` | `1.26` |
| `--display-tracking` | `-0.01em` | `-0.015em` |

The phone curve is 22px at 360 and 27.348px at 640, the value the desktop curve has there, so the size doesn't jump: 27.329px at 639, 27.349px at 640. Tracking (0.14px at that size) and line height switch at 640 as the line height already did.

**Verified against the page as it was,** for the ferry, median and long headlines: at 640, 768, 1024 and 1440 the size, tracking, line height, line count, height and the chart's position are identical.

**Presets compared,** each under 640px with the others at their values then: tracking −0.03, −0.025, −0.02, −0.015, −0.01, −0.005 and 0em; size at 360px 21, 22, 23, 24, 25, 26 and 27px; line height 1.30 to 1.50 in steps of 0.02. Line height moved no line break; size moved the most; tracking moved a count by one line at a few size and width pairs only (the ferry headline at 25px on a 320px phone, 21px at 390; the median one at a few sizes at 320).

**Measured on phones** (was → now):

| Headline | 320: size, lines, height; chart moves | 390 |
| --- | --- | --- |
| Ferry (76 characters) | 24 → 22px, 3 → 3 lines, 101 → 92px; chart 8px higher | 24.4 → 22.6px, 3 → 3, 102 → 95px; 7px higher |
| Median real (187) | 24 → 22px, **8 → 7 lines**, 269 → 216px; 53px higher | 24.4 → 22.6px, **7 → 6**, 239 → 190px; 49px higher |
| Long real (235) | 10 → 9 lines; 59px higher | 8 → 8; 20px higher |

**The headline is closer in size to the subheading on phones:** the subheading is 17px, so the headline is **1.29 times it at 320–360px** (22 ÷ 17; was 1.41), **1.33 at 390** (was 1.43), and 1.61 at 640 as before. Weight (500 against 360), face (Stack Sans Headline against Text) and color (`ink` against `ink-muted`) still set them apart.

Not chosen: size 21, 23, 24 (the old one), 25, 26 and 27; tracking −0.03, −0.025, −0.02, −0.015 (the old one), −0.005 and 0; line heights other than 1.40.

Why: Adi picked them and gave no reason. Inferred by Claude, not stated by Adi: a smaller headline on a phone takes a line off real headlines and brings the chart up by up to about 50px, and opening its tracking to −0.01em keeps the smaller letters from closing up.

## 2026-11-18: the subheading takes the body's settings on phones

Decided by Adi on `/test-screen`'s review panel (in git at commit 1844f34, removed after). Changes the `lede` role under 640px only; from 640px it stays 17px at 1.70.

| `lede` under 640px | Was | Now |
| --- | --- | --- |
| Size | 17px | **16px** |
| Line height | 1.70 | **1.75** |
| Weight, tracking | 360, −0.0075em | unchanged (already the body's) |

**Options compared,** under 640px only: "Current" (17px, 360, −0.0075em, 1.70) and "Match body" (16px, 360, −0.0075em, 1.75: the body role's values that day).

**In the tokens:** the role reads custom properties (`--text-lede: var(--lede-size)`, `--text-lede--line-height: var(--lede-leading)`), set on `:root` for phones (`1rem`, `1.75`) and reset in `@variant sm { … }` (`1.0625rem`, `1.7`), the way the headline's are. **The values are the lede's own, kept separate from the body on purpose:** they equal the body's today, but they don't point at `--text-body`, so retuning the body for the notes doesn't move the subheading.

**Measured on the ferry reading:**

| | 320 | 390 |
| --- | --- | --- |
| Lines | 4 → 4, the same breaks | 3 → 3, the same breaks |
| Height | 115.6 → 112px | 86.7 → 84px |
| Chart (and everything below) | 3.6px higher | 2.7px higher |
| Headline ÷ subheading | 1.29 → **1.38** | 1.33 → **1.41** |

At 639px it's 16px on a 28px line (2 lines); at 640px it switches to 17px on 28.9px (2 lines), 1.8px taller, as designed. At 640, 768, 1024 and 1440 everything (the subheading, the headline, the chart's and the notes' positions) is identical to before.

The cost: on a phone the subheading is now the body's size, so it's set apart from the notes by its color (`ink-muted`), its place under the headline and its measure, not by size ("Subheading 16px", above, raised this risk for every width; on phones it's accepted).

Not chosen: "Current", 17px at 1.70 on phones.

Why: Adi picked it and gave no reason. Inferred by Claude, not stated by Adi: with the headline at 22px on a phone, a 16px subheading restores the step between them (1.38–1.41, close to the 1.41–1.43 before the headline shrank), for the same line breaks.

## 2026-11-18: the header on tablet and desktop: a 29px headline and the body's subheading

Decided by Adi on `/test-screen`'s review panel (in git at commit 7fafd9e, removed after). Changes the header from 640px up; phones are exactly as they were.

| From 640px | Was | Now |
| --- | --- | --- |
| Headline size | 27.35px at 640 to 35px at 1280 and above | **27.35px at 640 to 29px at 1280 and above** |
| Headline line height | 1.26 | **1.30** (phones stay 1.40) |
| Headline tracking | −0.015em | **−0.01em**, the same as phones |
| Subheading | 17px, 360, −0.0075em, 1.70 | **16px, 360, −0.0075em, 1.75**, the body's values, as on phones |
| Side-by-side breakpoint | 1024px | 1024px, unchanged |

*The headline was superseded later the same day: 24px at 640 to 28px at 1280, −0.005em and 1.38 from 640px, with the phone curve ending at 24px ([below](#2026-11-18-the-headline-on-tablet-and-desktop-24-to-28px)). The subheading and the breakpoint still hold.*

**In the tokens:**
- The headline's size and line height still switch at `sm`: `--display-size` is `clamp(1.70926rem, 1.60602rem + 0.2581vw, 1.8125rem)` from 640px (27.35 to 29px; the phone curve, `clamp(1.375rem, 0.94524rem + 1.91006vw, 1.70926rem)`, is unchanged), and `--display-leading` is 1.3 from 640px.
- **Tracking no longer splits:** with phones and desktop both at −0.01em, `--text-display--letter-spacing` is one value and `--display-tracking` is gone.
- **The subheading no longer splits:** 16px and 1.75 at every width, so `--text-lede` and `--text-lede--line-height` are single values and `--lede-size` and `--lede-leading` are gone. They're still the lede's own values, not pointers to the body's tokens, so retuning the body for the notes doesn't move the subheading.

**The headline's size by width:** 27.35px at 640, 27.7 at 768, 28.3 at 1024, 29.0 at 1264, 29 from 1280. At 639 it's 27.33 on the phone curve, so nothing jumps; only the line height switches at 640 (1.40 to 1.30), as before.

**Presets compared,** each from 640px only: side-by-side breakpoint 1024, 1080, 1120, 1160 and 1200; headline tracking −0.035, −0.03, −0.025, −0.02, −0.015, −0.01 and −0.005em, size at 1280 29 to 37px, line height 1.16 to 1.30; subheading "Match body" or its own tracking (−0.02 to −0.0025em), size (16 to 18px) and line height (1.50 to 1.80).

**Measured against the old values** (was → now):

| | 768 | 1024 | 1264 | 1440 |
| --- | --- | --- | --- | --- |
| Ferry headline | 2 lines, 73 → 72px | 3, 121 → 111px | 2, 88 → 75px | 2, 88 → 75px |
| Median real headline | 4, 146 → 144px | **7 → 6**, 282 → 221px | **6 → 5**, 263 → 188px | **6 → 5**, 265 → 188px |
| Subheading lines (characters) | 2 (83/27 → 83/27) | 3 (47/50/12) → **2 (56/54)** | 2 (68/42 → 72/38) | 2 (72/38 → 72/38) |
| Notes start, ferry | 827 → 824px | 530 → 530 | 616 → 616 | 629 → 629 |
| Notes start, median | 899 → 896px | **586 → 530** | 616 → 616 | 629 → 629 |

- Beside the chart the notes start under whichever is taller, the header or the chart: with the ferry headline that's the chart throughout, so they don't move; with the median one at 1024 the header now ends above the chart, and the notes come up 55px. The 235-character headline is 7 lines at 1024 (was 9), ending level with the chart's bottom, and 6 from 1264 (was 7).
- **Headline to subheading on desktop:** 29 ÷ 16 = **1.81** from 1280 (was 2.06), 1.77 at 1024 (1.88), 1.73 at 768 (1.70), 1.71 at 640 (1.61). On phones it stays 1.38–1.41.
- **The subheading is the body's size at every width now,** so it's set apart from the notes by its color, its place under the headline and its measure ("Subheading 16px", above, raised this; accepted).
- No color changed.

Not chosen: breakpoints 1080, 1120, 1160 and 1200; headline tracking −0.035, −0.03, −0.025, −0.02, −0.015 (the old one) and −0.005; sizes at 1280 of 30 to 37px (35 was the old one); line heights 1.16 to 1.28 (1.26 was the old one); the subheading's own values (17px at 1.70 was the old setting).

Why: Adi picked them and gave no reason. Inferred by Claude, not stated by Adi: a 29px headline beside the chart reads as the reading's first sentence rather than its title, takes a line or two off real headlines so the header ends near the chart's bottom, and with the subheading at the body's size and the headline's tracking one value, the header's type is the same on every screen but for size.

## 2026-11-18: the headline on tablet and desktop: 24 to 28px

Decided by Adi on `/test-screen`'s review panel (in git at commits a145b4c and 8d607e0). Changes the headline from 640px up, and the top of the phone curve so the two still meet at 640.

| | Was | Now |
| --- | --- | --- |
| Size from 640px | 27.35px at 640 to 29px at 1280 and above | **24px at 640 to 28px at 1280 and above** |
| Tracking from 640px | −0.01em | **−0.005em** |
| Line height from 640px | 1.30 | **1.38** |
| Phone curve | 22px at 360 to 27.35px at 640 | **22px at 360 to 24px at 640** |
| Phones' tracking and line height | −0.01em, 1.40 | unchanged |

**In the tokens:**
- `--display-size` is `clamp(1.375rem, 1.21429rem + 0.71429vw, 1.5rem)` under 640px (22 to 24px) and `clamp(1.5rem, 1.25rem + 0.625vw, 1.75rem)` from 640px (24 to 28px). At 639 it's 23.99px, so the size doesn't jump at 640.
- **Tracking splits at `sm` again:** `--text-display--letter-spacing` reads `--display-tracking`, which is −0.01em on phones and −0.005em from 640px. *Superseded later the same day: phones went to −0.005em too, so the split and `--display-tracking` are gone (below).* `--display-leading` is 1.4 on phones and 1.38 from 640px. At 640 the line height goes from 1.40 to 1.38 and the tracking from −0.01 to −0.005em.

**The headline's size by width:** 24px at 640, 24.8 at 768, 26.4 at 1024, 27.9 at 1264, 28 from 1280.

**Presets compared,** each from 640px only: the size at 1280 and up 24, 25, 26, 27, 28 and 29px; the size at 640 23, 24, 25, 26 and 27.35px (with the phone curve's top following it); tracking −0.025, −0.02, −0.015, −0.01, −0.005 and 0em; line height 1.20, 1.22, 1.24, 1.26, 1.28, 1.30 and 1.32 in the first round, then 1.30, 1.32, 1.34, 1.36, 1.38, 1.40, 1.42 and 1.44.

**Measured** (was → now), the same in light and dark. Height is the headline's box; the ratio is the headline's size over the subheading's 16px.

| Width | Size | Ferry: lines, height | Median (187 characters): lines, height | Ratio |
| --- | --- | --- | --- | --- |
| 640 | 27.35 → 24px | 2, 71.1 → 66.2px | 4, 142.2 → 132.4px | 1.71 → 1.50 |
| 768 | 27.68 → 24.8px | 2, 71.9 → 68.4px | **4 → 3**, 143.9 → 102.7px | 1.73 → 1.55 |
| 1024, beside | 28.34 → 26.4px | **3 → 2**, 110.5 → 72.9px | 6, 221.1 → 218.6px | 1.77 → 1.65 |
| 1264, beside | 28.96 → 27.9px | 2, 75.3 → 77px | 5, 188.1 → 192.5px | 1.81 → 1.74 |
| 1440, beside | 29 → 28px | 2, 75.4 → 77.3px | 5, 188.4 → 193.1px | 1.81 → 1.75 |

- **Where things move:** under 1024px the chart and the notes come up by the header's loss: at 640, 4.9px (ferry) and 9.8px (median); at 768, 3.5px and 41.2px (the median headline loses a line). From 1024px the chart starts level with the header at 104px and is taller than it, so neither the chart nor the notes move.
- **From 1264px the headline is taller than before,** by 1.7–4.7px. It's 1px smaller, but at 1.38 each line is about 0.9px taller than at 1.30, and the line count doesn't change.
- **On phones, the curve's new top:** 22px at 360 and below, as before. 22.21px at 390 (was 22.57), 23.71 at 600 (26.58) and 23.99 at 639 (27.33). At 600 the median headline is 4 lines (was 5), and the chart comes up 8px (ferry) and 53.2px (median). Headline to subheading on phones is now 1.38–1.50 (was 1.38–1.71).
- No color changed.

Not chosen: sizes at 1280 of 24 to 27px and 29px (the old one); sizes at 640 of 23, 25, 26 and 27.35px (the old one); tracking −0.025, −0.02, −0.015, −0.01 (the old one) and 0em; line heights 1.20 to 1.36 (1.30 was the old one) and 1.40 to 1.44.

Why: Adi picked them and gave no reason. Inferred by Claude, not stated by Adi: a smaller headline makes the header quieter beside the chart and takes a line off real headlines on tablets. The extra line height and the looser tracking keep the smaller size from reading as cramped.

## 2026-11-18: the headline's tracking is −0.005em on phones too

Decided by Adi on `/test-screen`'s review panel (in git at commit 783354e). Changes the phone headline's tracking only.

| Under 640px | Was | Now |
| --- | --- | --- |
| Tracking | −0.01em | **−0.005em**, the same as from 640px |
| Size | 22px at 360 to 24px at 640 | unchanged |
| Line height | 1.40 | unchanged (1.38 from 640px) |

**In the tokens:** with phones and tablet and desktop both at −0.005em, the display role's tracking no longer splits at `sm`. `--text-display--letter-spacing` is one value, −0.005em, and `--display-tracking` is gone. Size and line height still switch at `sm` through `--display-size` and `--display-leading`.

**Presets compared,** under 640px only: the size at 360 and below 18, 19, 20, 21, 22, 23 and 24px (with the curve still ending at 24px at 640); tracking −0.025, −0.02, −0.015, −0.01, −0.005 and 0em; line height 1.40, 1.42, 1.44, 1.46, 1.48, 1.50, 1.52 and 1.54.

**Measured** at 320, 360, 390, 600 and 639, in light and dark: the ferry's headline and the median one (187 characters) keep their line counts (3 and 7 at 320 and 360, 3 and 6 at 390, 2 and 4 at 600 and 639) and their heights, and the chart doesn't move. The 235-character headline is 9 lines at 360 (was 8), which moves the chart and the notes down 31px there; at 320, 390 and 600 it doesn't change (9, 8 and 5 lines).

Not chosen: sizes at 360 of 18 to 21, 23 and 24px (22 stays); tracking −0.025, −0.02, −0.015, −0.01 (the old one) and 0em; line heights 1.42 to 1.54 (1.40 stays).

Why: Adi picked it and gave no reason. Inferred by Claude, not stated by Adi: the headline's letters sit the same distance apart on every screen, and one tracking value is one less thing that changes at 640.

## 2026-11-19: the wordmark opens to −0.005em

Decided by Adi on a `/proto/wordmark` picker: the real NavBar on `/test-screen`, in light and dark, at 390 and 1440. The prototype is in git at commits 99d701b and 07dd7e7, and was deleted after. `wordmark` letter-spacing is **−0.005em** (−0.095px at 19px). It was −0.0075em. Size (19px), weight (600), line height (1.2) and face (Stack Sans Headline) don't change.

**Two rounds.**
- **Round 1:** −0.0075em (today), 0, +0.01, +0.02 and +0.03em.
- **Round 2:** Adi narrowed the range to −0.0075, −0.005, −0.0025 and 0em, and chose from those.

**Measured** in Chromium. The wordmark's width is the same at both screen widths and in both themes:

| Tracking | Width of "ChartReader" |
| --- | --- |
| −0.0075em (was) | 113.0px |
| **−0.005em (chosen)** | **113.6px** |
| −0.0025em | 114.1px |
| 0 | 114.6px |
| +0.01em | 116.7px |
| +0.02em | 118.8px |
| +0.03em | 120.9px |

At every preset the capitals stay centered on the theme switch (0.01px off), because tracking moves letters sideways only. With no logo in the slot, nothing else in the header row moves.

**History:** this is the third look at the wordmark's tracking. The first, on 2026-11-18, moved it from −0.01em to −0.0075em ("the headline and the wordmark open up", above). The second, the same day, kept it ("the overline at +0.06em; the headline and wordmark kept"). Both of those passed over −0.005em.

Not chosen: −0.0075em (the old one), −0.0025, 0, +0.01, +0.02 and +0.03em.

Why: Adi picked it and gave no reason. Inferred by Claude, not stated by Adi: it is one more small step looser, the smallest change from −0.0075em. The positive values read as letter-spaced rather than as a word. And at −0.005em the wordmark now shares the headline's tracking, so the two headline-face roles on the page sit their letters alike.

## The trade-off: headline and body from one family

- **The cost:** Stack Sans Headline and Stack Sans Text are two cuts of one design. Round 4 set a rule that two faces from one family only pair if the contrast is clearly visible. Round 5 flagged this pairing as the weakest on contrast: the page reads as one voice.
- **What it gets:** one set of shapes, metrics and figures, from headline to table cell. Nothing on the page looks borrowed, and numbers look the same wherever they appear.
- **Where hierarchy comes from instead:**
  - weight: 600 headings against 360 text
  - size: the steps above
  - spacing
  - Chivo Mono in the overline, the one place a second voice enters
- **Watch for:** pages where headings and text sit at similar sizes, such as a section heading directly over a label. That's where a one-family system goes flat first. If it does, the next move is more size or weight contrast, not a second text face.

## What we rejected, and why

### Gothic: Special Gothic over Schibsted Grotesk

This pairing came from the 2026-11-15 exploration done outside the process; those commits are 3cc77d8 and e3cb884. It was the baseline from round 1's sixth direction through round 5.

Why it was dropped, in Adi's words: "After living with Special Gothic + Schibsted Grotesk for a few rounds, I fell out of love with the combination."

The prototypes also showed these costs:

- Schibsted's tabular period and comma are a full digit wide (10.2px at 16px). Every table needs a separator workaround just to keep decimals tight.
- With mono only on the overline, Gothic had the least distinctive body of the sets compared: a sturdy, neutral newspaper grotesk.

### Mono for numbers (round 1 and round 2)

The original CLAUDE.md rule was "overlines and numbers: mono". Round 1 followed it in five directions, and round 2 added mono back to a Gothic base for claim numbers, table values and mark numbers. The rounds tried Geist Mono, Atkinson Hyperlegible Mono, Martian Mono, Space Mono and JetBrains Mono, then Chivo Mono, Reddit Mono, Sometype Mono and Recursive.

- **In sentences:** mono digits sit apart from the words. Even with size and weight matched to Schibsted, a number reads as a different texture: an airy spot (Chivo), code (Reddit's dotted zero) or a heavy block (Sometype).
- **In headlines:** mono numbers looked clumsy in every round 1 direction. They were worst in the condensed one, where wide mono figures broke up condensed letters.
- **In tables:** a mono period is a full character wide, so "2.55" reads as "2 . 55". No setting fixes that inside a monospaced face.
- **On a phone:** Sometype's width pushed "2.55 million" onto an extra line.
- **Recursive:** cut as a near-copy of Reddit at 16px. Its Casual axis only shows at display sizes.

That led to the round 3 rule: mono only for uppercase overlines, and numbers in the body face. It holds in this decision.

### Round 3: four new pairings, numbers in the body face

| Direction | Faces | Why not |
| --- | --- | --- |
| Civic | Big Shoulders Display, Public Sans, Overpass Mono | A 52px condensed headline over three lines reads like a poster. Public Sans is the plainest body face. |
| Expanded | Mona Sans 125%, Source Sans 3, Azeret Mono | Mona Sans is GitHub's brand face. Source Sans's small x-height reads smaller and lighter at 16px. |
| Soft | Funnel Display, Instrument Sans, Spline Sans Mono | The body barely differs from Gothic's, so the change is all in the curvy headings, which read consumer rather than B2B. |
| Tall | Darker Grotesque, Atkinson Hyperlegible Next, Sometype Mono | The heading needs 50px to hold its own. Atkinson's slashed zero shows in every year, not just in values. |

Body faces were also screened for working figures in round 3. Libre Franklin, Commissioner, Golos Text, Albert Sans and Wix Madefor have no working tabular figures. Nunito Sans has no proportional ones.

### Round 4: eight pairings from Adi's shortlist

Compressed (Anybody), Wide (Zalando Sans SemiExpanded), Calligraphic (Ysabeau Office), Classroom (Teachers), Compact (Stack Sans Headline), Narrow (Special Gothic condensed), Light (Hanken Grotesk 300) and Geometric (Rethink Sans).

- **Compact** carried Stack Sans Headline forward into round 5. The rest were dropped.
- **Two pairs came out too close:** Compact and Geometric, and Compressed and Narrow.
- **Specific costs:**
  - Classroom read educational and consumer.
  - Calligraphic read literary.
  - Light flipped the hierarchy, with light headings over a heavy body.
  - Compact's wide Zalando SemiExpanded body made every line and table header longer.
- **Excluded from body duty:**
  - Arimo, Teachers, Ysabeau Infant and Liter have no working tabular figures.
  - Hanken Grotesk, Ysabeau Office and Rethink Sans have tabular figures only.
  - Ysabeau's default figures are oldstyle, with the smallest x-height on the list.
  - "Stack Sans" and "Headline" were read as Stack Sans Text and Stack Sans Headline, since neither exists as a family on Fontsource or Google Fonts.

### Round 5: Stack Sans Headline with a choice of body and overline mono

**Bodies tried:** Onest, Stack Sans Text, Scoutie Sans and Zalando Sans, plus tabular-only Hanken Grotesk, Rethink Sans and Ysabeau Office. Each was sized to Schibsted's x-height at 16px.

**Monos tried:** Chivo, Reddit, Azeret, Sometype, Spline Sans and Kode.

**Combinations recommended that round but not chosen:**
- **Scoutie Sans + Reddit Mono:** the warmest reading, and the cleanest table.
- **Onest + Chivo Mono:** the most contrast against the tight headline, but Onest's tabular 1 leaves gaps in "116".
- **Zalando Sans + Spline Sans Mono:** crisp, but its table zeros are slashed while its sentence zeros are plain.

**What clearly didn't work:**
- **Ysabeau Office:** matching its x-height takes 20px, so its capitals and ascenders tower over the page. Its calligraphic voice clashes with the headline, and the table header wraps.
- **Kode Mono:** its open-topped A reads like a rendering glitch at 12px.

**Arimo:** left out of body options. Its 1 is narrower than its other digits (0.489em against 0.556em) in both its variable and static builds, with no tabular feature to fix it.

### 2026-11-19: Allo and Timeless Sans, tried against Stack Sans and rejected

Adi compared three versions of `/test-screen` with the ferry reading, in light and dark, at 390 and 1440, on a `/proto/fonts` picker. He kept **Stack Sans**, unchanged, and gave no reason. Nothing in the type system changed.

- **Stack Sans:** today's faces, with no overrides.
- **Allo** (Josh Puckett, built on Inter's shapes; OFL): it replaced both Stack Sans faces, with corner rounding off (`ROND` 0) and the optical size set by the browser.
- **Timeless Sans** (Timeless Ventures): it replaced both faces, with a switch between Grotesk (`STYL` 0, angled stroke ends) and Sans (`STYL` 100, flat ends).

Chivo Mono stayed on the overlines, and every role kept its size at every width.

**How the trial's values were set.** These values were measured from the font files at each role's size, not copied from Stack Sans:

- **Weight:** each role matched today's stem width against its x-height. Stack Sans's weight scale runs heavy: its 360 has about the stem of Allo at 460.
- **Line height:** each role kept today's ratio of line height to the letters' visual height (the average of the x-height and the ascender-to-descender extent).
- **Tracking:** each role matched today's apparent spacing (sidebearings against x-height). Where that would crowd a text face, the value was moderated.

| Role | Stack Sans (today) | Allo | Timeless Sans |
| --- | --- | --- | --- |
| `display` | 1.40 / 1.38 from 640 · −0.005em · 500 | 1.36 / 1.34 · −0.0075em · 570 | 1.32 / 1.30 · −0.02em · 570 |
| `heading` | 1.3 · −0.01em · 600 | 1.27 · −0.02em · 620 | 1.23 · −0.025em · 620 |
| `lede`, `body` | 1.75 · −0.0075em · 360 | 1.72 · 0 · 460 | 1.65 · −0.01em · 450 |
| `ui` | 1.4 · 0 · 360 | 1.38 · +0.005em · 460 | 1.32 · −0.005em · 450 |
| `field-label` | 1.4 · 0 · 460 | 1.38 · +0.005em · 540 | 1.32 · 0 · 540 |
| `button` | 1.2 · 0 · 460 | 1.2 · +0.005em · 540 | 1.2 · 0 · 540 |
| `caption` | 1.45 · +0.005em · 360 | 1.43 · +0.005em · 460 | 1.37 · 0 · 450 |
| `label` | 1.4 · +0.005em · 460 | 1.38 · +0.005em · 540 | 1.32 · +0.005em · 540 |
| `numeral` | 1 · 0 · 600, tabular | 1 · 0 · 650, tabular | 1 · 0 · 650, tabular |
| `wordmark` | 1.2 · −0.0075em · 600 | 1.2 · −0.015em · 620 | 1.2 · −0.025em · 620 |

Each cell gives line height, tracking and weight. Timeless Sans used one set of values for Grotesk and Sans: at the same weight, Sans is about 2% lighter in stem.

**Costs, as reported with the trial:**
- **Allo:** Inter is on the avoid list (below), and Allo is built on Inter's shapes. The file is 442KB.
- **Timeless Sans:**
  - Its x-height is 0.518em against Stack Sans's 0.560em, so at the same sizes all text reads about 7.5% smaller. Only changing the sizes fixes that.
  - Its license (Timeless Free Font License 1.2) says "all rights reserved", so it would have needed checking before production.
- **Both:** the overline's 12.26px was chosen so Chivo Mono's capitals match Stack Sans's at 12px. Against either new face they'd be 0.2 to 0.3px off.

**Not kept in git.** The font files never reached `main`. The prototype commit was dropped from its branch together with the font files. The files themselves are still on branch `claude/font-trial-allo-timeless` (commit 5319bbc).

## Avoid list

These families, and their mono versions, are off the table: Bricolage Grotesque, Inter, Poppins, Space Grotesk, Roboto, Fira Sans, Fraunces, Playfair Display, Lora, IBM Plex Sans, Manrope, Lato, Montserrat, Rubik, Open Sans, Raleway and Merriweather.

## Where it lives

- `src/app/globals.css`: the face tokens, the role scale, base styles and the `overline`, `nums-prose`, `nums-tabular` and `num-sep` utilities
- `src/app/fonts/`: the three woff2 files and their `next/font/local` setup
- `src/components/ui/TableNumber.tsx`: numbers in table columns
- `DESIGN.md` and `docs/design/type.md`: the rules for agents

## Prototype history

On branch `claude/compassionate-archimedes-9r2vg7`:

| Commit | Round |
| --- | --- |
| e8bc617 | Round 1: five directions |
| 18742b2 | Gothic added |
| 6634394 | Round 2: Gothic plus mono |
| 86ff57d | Round 3 |
| 204728e | Round 4 |
| c66038b | Round 5 |

## 2026-11-22: label-strong, and an upright best-guess line

Decided by Adi on `/proto/questions` (deleted); the page is in [reading](reading.md).

- **`text-label-strong`: 12px / 1.4 / +0.005em / 525.** The label's size, line height and tracking, at 525, for a done or current step's "Question N" in the Stepper. Upcoming steps and the answer lines stay at `text-label` (460). Done labels went 460 → 510 → 525 (picked from 400, 460, 510, 525, 550, 560, 620 and 700), and current ones followed to 525. Smaller steps didn't show: this face keeps nearly the same width at every weight, so "Question 1" is 63.5px at 400 and 64.7px at 700, and a 25-unit step moved it about 0.1px.
- **The question's heading stays `text-heading`, 18px.** 17, 16 and 15px were tried; none changed a line count on the ferry, and 17 and 15 aren't on the scale.
- **The best-guess sentence stays upright.** It was to be italic. Stack Sans Text has no italic and no slant axis: Google Fonts' record for the family lists one upright file with a `wght` axis (200 to 700), Fontsource lists `styles: ["normal"]`, and the woff2 here has only `wght`. `font-synthesis` is off, so a slant would be faked. Options put to Adi: leave it upright (chosen), another family's italic for this line (a fourth face), a faked slant, or a different treatment.
- **The Loader's words are `text-ui` in `ink-muted`**, centered under the bars, static ("Putting your reading together…", the ellipsis one character). Since 2026-11-26 the words have no ellipsis and fade in as they change (`decisions/reading.md`).

## 2026-11-27: `text-failure`, ui at 1.55

Decided by Adi on `/proto/paste`, from the panel's "Failure line height": 1.4 (ui's, 19.6px), 1.45 (20.3px), 1.5 (21px) and 1.55 (21.7px).

- **`text-failure`: 14px / 1.55 / 0em / 360.** ui's size, tracking and weight at 1.55, for a failed read's message in the drop box only (can't read reliably, crop to a single chart, not supported; `decisions/reading.md`, "failures come back to the drop box"). The message runs two to four lines, longer than anything else at 14px; at ui's 1.4 its lines read cramped.
- **Named for its use,** like `field-label` and `wordmark`, not for its line height: `text-ui-155` was the candidate's name. The two other candidates (`text-ui-145`, `text-ui-150`) and the panel control are deleted.
- **The file rejections** (PDF, HEIC, other types, pasted text, too big) stay `text-ui` with their icon; whether they should match is open ([gaps](../design/gaps.md), item 37).
- **Later the same day (Adi): 1.7.** Adi asked for taller options and picked 1.7 (23.8px) from 1.55 (21.7px, the role's first value), 1.6 (22.4px), 1.65 (23.1px) and 1.7, tried on the panel through candidate roles (`text-failure-160`, `-165`, `-170`, now deleted with the control). `text-failure` is now **14px / 1.7 / 0em / 360**; replaces 1.55 above. The long can't-read message keeps its breaks: three lines at 448px from 640px (`max-w-failure`), four on a phone.
- **Later the same day (Adi): every drop box message.** The file rejections match: `text-failure` is now the role of every message in the drop box, a refused file's too, replacing their `text-ui` (`decisions/reading.md`, "one message in the drop box").

## 2026-11-29: `text-note`, the real read's note

Decided by Adi on `/proto/paste`, from the panel's "Note size" (13, 13.5, 14, 14.5 and 15px) and "Note line height" (1.45 to 1.85 in steps of 0.05), tried in any combination through candidate roles (`text-caption-150` to `-185` for the line height, `text-caption-size-135` to `-150` for the size, all now deleted with both controls).

- **`text-note`: 14.5px / 1.75 (25.375px) / −0.001875em / 360.** The paragraph at the foot of a real read's loader, "Charts can mislead in small ways…" (`READ_NOTE`, `decisions/reading.md`). It started in `text-caption` (13px / 1.45); Adi wanted it a touch larger and more open, since it's five sentences someone reads while they wait, not a caption beside content.
- **Its tracking follows size,** as the Stack Sans Text roles do: +0.005em at 12–13px (label, caption), 0em at 14px (ui, failure, button, field label), −0.0075em at 16px (body). 14.5px sits a quarter of the way from 14 to 16, so −0.001875em.
- **Named for its use,** like `failure` and `field-label`. It sits between `ui` (14px) and `body` (16px) in size, and takes body's 1.75.
- **Lines:** 5 at 390 (358px wide) and 4 at 1440 (448px, `max-w-failure`), as at 13px.

## 2026-11-29: the loader's words are all `text-note`

Decided by Adi on `/proto/paste`, from the panel's "Status type" (Today: `text-ui`, 14px / 1.4; Same as note: `text-note`) and "Status gap" (0, 2, 4, 6 and 8px; 4 was today's).

- **Every Loader's status line is `text-note`,** not `text-ui`: a real read's steps, a sample's read and "Putting your reading together" after the last answer. The Loader sets it, so the three waits read the same. A real read's countdown under it is `text-note` too, so the screen's words are one role: status, countdown and note.
- **No gap between the status line and the countdown** (was 4px, `mt-1`). At 1.75 each line box adds about 5.4px above and below the text, so the lines' ink sits 11.4px apart, as far as `text-ui` lines 4px apart did (11.1px at 390, 9.6px at 1440).
- **The workbench's candidates are gone:** Loader's `words` prop (it existed only for the switch, so the Loader now sets `text-note` directly), both panel rows, `?statustype=`, `?statusgap=` and the 2px candidate token `--spacing-0.5`.


## 2026-12-07: the headline's line height, +0.03

Adi asked for a marginally taller line height on the headline only. On `/proto/paste`'s panel he first picked +0.06 of four steps (+0.02 to +0.08; 1.46 and 1.44, merged), reverted it, and picked +0.02 (1.42 and 1.40, merged). From single steps (+0.02 to +0.05) he then picked **+0.03**. `--display-leading` is now **1.43 under 640px** (31.5px at the phone's 22px; was 1.40, 30.8px) and **1.41 from 640px** (39.5px at 28px; was 1.38, 38.6px). Size, weight, tracking and wrapping don't change, and no other role does. Both headlines follow: the paste screen's and the reading's (`ReadingHeader`). The workbench control is removed. Why: Adi gave no reason.

## 2026-12-09: the headline's letter spacing, -0.001em

Adi asked for marginally looser letter spacing on the headline only, and picked **-0.001em** from single steps of 0.001em (-0.005em, then -0.004em to +0.002em) on `/proto/paste`'s panel. Was -0.005em: -0.11px at the phone's 22px and -0.14px at 28px; now -0.02px and -0.03px, nearly none. Size, line height, weight and wrapping don't change, and no other role does: the wordmark keeps -0.005em. Both headlines follow: the paste screen's and the reading's (`ReadingHeader`). The workbench control isn't on main. Why: Adi gave no reason.
