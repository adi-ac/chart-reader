# The reading screen

Decisions about the reading screen's layout and behavior, made on `/test-screen` (`src/app/test-screen/`), the full screen built from the components and a hand-written reading of the ferry sample chart. Tokens and colors are in the other records: [type](type.md), [color](color.md), [surfaces and spacing](surfaces.md). The rules for agents are in [layout](../design/layout.md), [reading](../design/reading.md) and [actions](../design/actions.md).

## 2026-11-17: the action bar's buttons

Decided by Adi.

- **Copy reading as image is secondary; Read another chart is a text button**, as they were in the old nav pill. Git history confirms the nav had them that way and in that order: `docs/design/pills.md` at commit a95adcb (`<Button variant="text">Read another chart</Button>`, then `<Button variant="secondary">Copy reading as image</Button>`), from Harbor 3 at commit 89e32ab (`h3-btn-text`, then `h3-btn-secondary`). Harbor 3 also hid Read another chart under 640px; the action bar keeps both.
- **The reading has no primary button, by design** (Adi). The reading itself is what the screen is for; both actions are ways onward from it. DESIGN.md's rule is "at most one primary per view", and zero is allowed. The cost: Copy can't show a loading state, which only primary has (`gaps.md`, "No loading state off primary").
- **A Button size for the action bar: `size="action"`.** 38px tall (`control-action`), 16px side padding on every variant (`control-action-x`), the same 14px label (`text-button`). The default size stays 32px with its 14px (10px on text) padding. Picked from a review of 32, 36, 38, 40 and 44px. The side padding keeps the default's ratio (14px at 32px, 0.4375): 38 × 0.4375 = 16.6px, rounded to the nearest spacing step, 16px.
- **A size, not a new control height for every button.** `control` (32px) is also the answer choices' height and sets Button's place among the 32px controls, so changing it would move every button on every screen.
- **Order.** From 640px: one row at the right edge, Read another chart first, then Copy. Under 640px: a full-width stack (`width="full-on-phone"`), Copy on top. Copy comes first in the code, so it's first for a keyboard and a screen reader at every width; the row draws it last with `flex-row-reverse`. *Superseded later the same day: the code order now matches what's drawn, and Copy sits at the bottom of the phone stack (below, "The action bar after the review"). Superseded again on 2026-11-18: Copy first, at the column's left edge, and on top of the phone stack (below, "2026-11-18").*
- **The text button at full width.** No fill at rest; `fill-hover` and `fill-pressed` span the whole row on hover and press, checked at 390px in both themes. On touch there's no sticky hover: Tailwind's `hover:` applies only where the device can hover.

Not chosen: 32px (the default), 36px (16px padding), 40px (18px padding) and 44px (20px padding, which isn't a spacing step; at 44px the 14px label also starts to look small). *Under 640px the action size became 44px on 2026-11-18, with the same 16px padding and 14px label ("Phone action buttons at 44px", below).*

## 2026-11-17: "Not right?" and a status on one note

Decided by Adi (option A, as built on `/test-screen`).

- A **claim** can show a StatusChip and "Not right?" together. Claim 3 does: "Unconfirmed: a half year against full years", then "Not right?".
- **Except while a question it depends on is open.** Answering the question is how that claim gets corrected, so it shows only the `question` chip ("Waiting on your answer"). Claim 4 does.
- **Limits never offer "Not right?".** A limit is something the chart can't settle, not a value a person can correct.
- The meta row wraps: on a narrow column the link drops to its own line under the chip, 8px down (`inline`).

Not chosen: never both on one note (the chip replaces the link), and both on claims and limits alike. Where "Not right?" leads is still open (`gaps.md`).

## 2026-11-17: the two columns split at 900px

Decided by Adi (option C): a new breakpoint token, `--breakpoint-reading: 56.25rem` (900px), the width Harbor 3 split at. "What it shows" and "What it can't tell you" sit side by side from 900px (`reading:grid-cols-2`), and stack below it.

| Window | Columns |
| --- | --- |
| 899px | one, 851px wide |
| 900px | two, 402px each |
| 1440px | two, 602px each |

Not chosen: Tailwind's `md` (768px, two 336px columns, where status chips wrap onto their own lines) and `lg` (1024px). The cost of 900px: between 640 and 899px the single column runs long, up to 851px, about 105 characters of 16px body text a line. *Fixed after the review below: the single column is held to 620px.*

## 2026-11-17: the page top on phones

Proposed by Claude after measuring, for Adi to confirm. The header row is in the page's flow, so the space under it is a spacing role now, `page-start`: `block` (48px) from 640px, and 24px (step `6`) under 640px.

| | Header row | Gap to the overline | Overline's top |
| --- | --- | --- | --- |
| From 640px | 12px + 44px | 48px | **104px**, unchanged |
| Under 640px (was) | 12px + 44px | 48px | 104px |
| Under 640px (now) | 12px + 44px | **24px** | **80px** |

**Why.** On a phone the 48px gap under the header row matched the 48px between the headline block and the chart, so the header read as a section of its own rather than the page's top. At 390 × 844 the old top pushed the chart's upper edge down by another 24px. 80px is close to Harbor 3's 84px on phones, and 24px is the nearest spacing step (84 − 56 = 28 isn't one). To undo it, set `--spacing-page-start` back to `block` in the phone block of `globals.css`.

## 2026-11-17: mark pairs on touch

A fix, from the `/test-screen` checks: on a phone, tapping a pinned mark again unpinned it but left the pair lit, and tapping a note's text while a mark had focus didn't connect it.

- **Hover comes only from a mouse or pen** (pointer events with `pointerType` other than `touch`). A touch pointer enters and leaves with every tap, and browsers send mouse events after a tap that can leave the note again, so touch takes no hover.
- **Tapping a mark or a list marker pins it** (focus, then click), and **tapping it again unpins it and clears it**: unpinning a pair clears its hover too.
- **Tapping a note's text pins its pair**, as tapping its marker does, even while another mark has focus. A mouse click on the text doesn't, because it may be selecting.
- **A blur clears only its own pair**, so the mark that loses focus to a tapped note can't clear the note.

The rules are a pure reducer, `src/components/ui/pairState.ts`, tested in `pairState.test.ts` (`npm run test:ui`) with the event sequences a mouse, a keyboard and a touch screen send.

## 2026-11-17: a range mark on the chart

ChartMark has a range variant, `range={{ x, y, width, height }}` (fractions of the image, like the reading contract's Region), for a claim that covers a span of the chart. Claim 2, "2020 to 2024", uses it on `/test-screen`.

- The outline is drawn behind the mark: a 1px dashed edge with a 1px white line (`mark`) either side, so it reads over blue bars and white alike, and square corners.
- At rest the edge is the mark's resting edge, ink at 60% (`mark-edge`). While its pair is active it turns `#181818` (`mark-edge-active`). While another pair is active it fades to 35%, like the marks. *Superseded 2026-11-18: nothing fades; the range keeps its resting edge while another pair is active (below).*
- It's decorative (`aria-hidden`) and takes no pointer events: the mark and its description carry the meaning.
- No new token: Harbor 3's range had 2px edges and a 3px radius; this one uses the 1px default border and no radius, so nothing new was needed.

## 2026-11-17: "mid-2025" doesn't break at its hyphen

At 320px the overline wrapped "mid-" / "2025". The overline's copy now has a word joiner (U+2060) after the hyphen. The non-breaking hyphen (U+2011) was the first choice, but Chivo Mono has no glyph for it, so the browser drew it from a fallback font (its width changed with the fallback: 53px against 96px for four of them). The word joiner draws nothing and keeps Chivo Mono's own hyphen. At 300 to 340px the overline now wraps before "mid-2025".

## 2026-11-17: fixes from the Phase 1 design review

A design-engineer review of `/test-screen` at 320, 390, 640, 768, 900 and 1440px, in both themes, with the keyboard, touch emulation and reduced motion. Decided by Adi. The tokens are in [surfaces](surfaces.md) and [color](color.md).

### A pinned pair shows it

Before, a pin changed only `aria-pressed`: Enter on a focused chart mark left every pixel the same, and a click on a mark already under the pointer showed nothing until the pointer left. Now **a pinned pair's edge is 2px instead of 1px**, on the chart mark and the list marker together, through `--mark-edge-pinned` (2px). It shows only while the pair is active, so hovering another pair still takes over, and the pin returns, heavier, when the pointer leaves. The color doesn't change (`mark-edge-active`, `#181818`), so no contrast pair is new. On a chart mark the 2px edge grows with the mark to 2.3px and still clears the 5px focus-ring offset; on a list marker it leaves 1px of page between the edge and the 3px-offset ring. Record: [color](color.md).

### The 640–899px column is held to the lede's measure

Below the `reading` breakpoint the two sections and the action bar are capped at `max-w-lede` (620px) and sit at the column's left edge: `max-w-lede reading:max-w-none`. A note's line was 70 characters at 640px, 83–92 at 768, 91–103 at 860 and up to 108 at 899; capped, it's about 75 at most, the subheading's measure right above it. From 900px the two columns fill the page as before.

The cost: between 640 and 899px the notes no longer reach the right gutter, so the right edge of the reading is ragged against the header row's theme switch, and the centered chart sits over a left-aligned column (at 768px the chart spans 104–664px and the notes 24–644px). The action bar takes the same cap, so its buttons end where the notes end. *The action bar's cap was dropped on 2026-11-18: its buttons start at the column's left edge, so the cap no longer moved them (below). The notes' cap was dropped later the same day: below 900px they run the full width inside the gutter ("The notes run the full width below 900px", below).*

### The press scale moves with the colors, and only on buttons that fit their words

A pressed Button scaled to 0.98 with no transition: `transition-colors` doesn't include `scale`, so it jumped in and jumped back. On a full-width 358px phone button that jump was 7px (3.6px a side).

- Button transitions its colors and its scale together, 150ms `ease-out` (`transition-[color,background-color,scale]`, with a `design-lint-allow` like Mark's).
- **Only `width="auto"` scales**, and `full-on-phone` from 640px up, where it fits its words. `full`, and `full-on-phone` under 640px, don't: the pressed fill already confirms the press.
- **IconButton doesn't scale.** At 28px, 0.98 is half a pixel.
- Under reduced motion nothing transitions and nothing scales (`motion-safe:`).

This closes the open decision "A pressed full-width button shrinks noticeably".

### Marks sit beside what they point at, never on it

At 320px the sample chart is drawn at 0.51×, but marks stay 26px, so a mark covers about twice as much of the chart as it does at 560px. Limit B covered the "2.00" label it's about, C covered "2025\*", claim 3 the top of the 2025 bar, and B and C were 1.8px apart.

- **The rule:** place a mark beside the value, label, bar top or line it points at, never on it. A bar's body, a gridline or empty plot are fine. Check at 320px, where a mark is 51 units of the 560-unit drawing across.
- **At least 44px apart, center to center, at 320px.** That's 86 units of a 560-unit drawing.
- **The fixture follows it** (`ferry-reading.ts`): claim 1 just above the 2019 bar, claim 2 in the empty space inside its range, claim 3 beside the 2025 bar's top, claim 4 above the line's last stretch, limit A on the 2022 bar under where the line crosses it, and B and C in the right axis's gaps: B right under "2.00", C beside the lighter 2025 bar. The closest pair, 3 and C, is 44.7px apart at 320px. *Superseded 2026-11-18: the ferry is a contract reading now, and its marks are placed by rule like every reading's ("The reading contract feeds the screen", below). The rule above still holds; placing by hand doesn't.*
- **A 44px hit area on touch.** On a touch screen (`pointer-coarse:`) each chart mark takes an invisible 44px circle (`size-hit`) around its 26px mark. Because marks are 44px apart, the circles never overlap. A mouse keeps the 26px target. Except inside a tight cluster, where marks may be 28px apart and their circles overlap (2026-11-28, below).
- **Marks keep off the chart's own text, where it's known (Adi, 2026-11-26).** `placeMarks` (`screen.ts`) takes an optional `avoid`: the chart's header and its other printed text, as boxes. With it, the order of spots is the same (just above the region, then below, then outward), but a mark never covers the header (title, subtitle, logo and legend, one band across the chart from its top to the lowest of them) and stays beside its region, its edge within one mark radius (13px at 320px) of it. It takes the first such spot that covers no other printed text (axis and data labels, annotations, notes, the footer); if none is free, the one that covers least. Only when nothing beside it is clear of the header and 44px from the others does it reach further, a radius at a time. Both give-ways are listed in the result's `placementNotes`, never silent. Only the Recreated charts have boxes (`draw.py` measures every text element); Samples, Real samples and pasted images pass none and place exactly as before. A test holds that no Recreated mark covers a header box.
- **A mark never sits on another claim's region (2026-11-28, Adi's Pew tax bug).** On the Recreated Pew tax chart most marks read a row out: 1 (the wealthy row's 61) sat on the corporations row, 2 on the wealthy row's 61, 4 on the complexity row. The regions were right; `placeMarks` put each mark just above or below its region, and its rows are about 10px apart at the 288px layout while a mark is 26px, so "just below" one row was the next row's bar (the header band ruled out "above" for the first row). Now a mark keeps off every evidence region of the other claims that doesn't overlap its own (limits' regions, often a whole axis or the whole plot, aren't kept clear), prefers a spot nearer its own region than any other claim's, and may sit on its own region (a bar's body, as the rule above allows) when nothing beside it is clear of printed text. A 4px grid round the region fills in the spots the search's spiral steps over. `recreated/readings.test.ts` holds every Recreated mark to its region: within 28px at the 288px layout (beside, as placeMarks reaches), never on another claim's region, and nearer its own than any other's. Until the watchdog's line ends were seated as a tight cluster (below) three of its marks were named exceptions; now there are none.
- **In a stacked bar chart, a segment's mark sits inside its segment (2026-11-28, Adi).** Beside a stacked segment is the next segment, so Pew tax's marks 3, 4 and 5, placed just right of their A lot segments, read as pointing at 34, 34 and 21. When the chart is stacked and a claim's first evidence is a bar, its mark prefers a spot inside that segment, clear of printed text, nearest the segment's middle line; such claims are placed first, narrowest segment first, so a wide segment's mark can't take the room a narrow one needs. A segment narrower than a mark and its printed value (Pew tax's 12: 22px at the 288px layout) takes the spot, inside it or just touching its edge, that hides the least of any one printed item, never past a side another region continues beyond (the next segment, the next row), most in line with the segment's middle; Pew tax's 5 sits just under the 12, touching it, over 17% of the footer's note line. Only Pew tax's marks moved; the other eight charts' are unchanged.
- **A tight cluster's marks may sit 28px apart (2026-11-28, Adi, option (b) for gaps item 42).** The Pew watchdog's marks 1, 3, 4 and 5 point at its 2026 line ends (89, 80, 73). Those ends are 10 and 7.5px apart at the 288px layout, at the right edge, under the header. At 44px no arrangement puts each mark beside its own end.
  - **The rule:** a tight cluster is a claim whose mark isn't beside its own region at 44px, plus the claims whose regions are within a mark's width (26px) of the region it points at. It applies only when no 44px arrangement of the cluster seats each mark beside one of its own regions and nearer it than any other claim's region. Then `placeMarks` searches every arrangement of the cluster on a 1px grid (`seatCluster` in `screen.ts`). Each mark must be:
    - inside the chart and off the header;
    - off the other claims' regions;
    - beside one of its own regions (a claim about two line ends may sit by either);
    - nearer that region than any other claim's, however close;
    - at least 28px from the cluster's other marks, and 44px from every other mark.

    Of the arrangements that pass, it keeps the one covering the least printed text. Everything else is placed as before and keeps 44px. The result is kept only if it leaves fewer marks off their regions.
  - **Why 28px:** Adi allowed 28 to 32px and asked for the smallest value that puts each mark beside its own point. On the watchdog only 28px does: an exhaustive search on a 1px grid finds no arrangement at 28.5px or above. So 28 is both the smallest and the only working value in the range.
  - **What it overrides:** the 44px hit area on touch ("A 44px hit area on touch", above, 2026-11-17), for tight clusters only. At 28px apart, two marks' 44px circles overlap by 16px, so a tap in the overlap goes to whichever mark is on top. That's acceptable because each claim in the list also pins its mark when tapped ("mark pairs on touch", 2026-11-17), so there's always a sure way to reach a crowded mark. The marks themselves (26px) still have 2px between them.
  - **What it costs:** to sit beside its own end, nearer it than the others, a mark covers printed text. At 28px every such arrangement hides at least the "89" and the "73" in full (exhaustive search: the least is the 89, the 73 and two-thirds of "Rep/Lean Rep"). Mark 3 sits on the 89 and mark 4 on the 73, so the values those claims quote are under their own marks at 320px. At 1440px they're partly hidden. That goes against "Marks sit beside what they point at, never on it" (above), and it's open ([gaps](../design/gaps.md), item 42). It takes about 20px to avoid it (searched: none at 24px, one at 20px), and there 26px marks would overlap.
  - **What it replaces:** 262768c redrew the watchdog with its x scale running to 2032.5 (option (c)). Adi undid it: marks 3 and 4 still sat away from their ends, and it left an empty strip after 2026. The chart is back as it was, x scale to 2027. One part stays: the president bands are drawn before their names, because on this layout Clinton's band, drawn after "H.W. Bush", covered the last stroke of its "h" (0.8 units). The re-ordering loop 262768c added to `placeMarks` (a stray mark moved to the front and the placement run again) is gone: with clusters seated as one, it changes no mark on any of the nine charts.
  - **The test:** `recreated/readings.test.ts` has no exceptions. It checks three things:
    - any two marks closer than 44px are claims whose regions are within a mark's width of each other, at least 28px apart, each beside its own region and nearer it than any other claim's;
    - on the Pew watchdog, every mark is beside its own point and none is as near another claim's point;
    - a mark counts as beside when it's beside any of its own regions.
  - **Elsewhere, unchanged:** the other eight charts' marks don't move. They aren't held to the watchdog's stricter rule. On five of them a mark sits beside its point but nearer a neighbouring claim's point closer than a mark's width (BLS productivity, BLS earnings, BLS CPI, OWID China, OWID poverty), which the "nearer its own" rule doesn't compare. Four marks still sit off their points, with placement notes: BLS CPI's 5 and 7 (63 and 37px from their regions), EIA's 7 (33px) and OWID poverty's 3 (52px). For OWID poverty a 44px arrangement exists that seats claims 1, 3 and 7 beside their own regions, but taking it would move five marks, so it's left for Adi.

### No line above the action bar

The last note already ends on a hairline, so the action bar's own line drew a second rule 64px under it with nothing between (and at 1440px, three rules at three heights). The action bar now has no line, only `section` space above it. Record: [surfaces](surfaces.md). *Superseded 2026-11-18: the bar has a full-width line on top again, and the note that ends lowest loses its own line instead, so there's still never a double rule (below).*

### The action bar after the review

The action bar draws its buttons in code order at every width: **Read another chart, then Copy reading as image**. From 640px that's the row at the right edge, Copy last; under 640px it's a full-width stack with Copy at the bottom, nearest the thumb. The `flex-row-reverse` is gone, so Tab, a screen reader and the eye agree everywhere. Before, Tab moved right to left across the row.

The cost: a screen reader meets Read another chart before Copy, the main action. This closes the open decision about the action bar's Tab order. *Superseded 2026-11-18: Copy first, at the left edge, on top of the phone stack (below). Code order still matches what's drawn.*

### The phone off-screen pair is logged, not built

On a phone the chart sits above the notes, so a pinned pair often lights a chart mark about 1,000px above the screen. Adi logged it as an open decision ([gaps](../design/gaps.md)): a sticky chart, scrolling to the mark, or a smaller chart. `PRODUCT.md` leaves mobile beyond "it works" for later.

### Smaller fixes

- **D changes the theme only while the theme switch has focus.** A page-wide D failed WCAG 2.1.4 (character key shortcuts), and fired from any focused mark. Each IconButton in the switch carries `aria-keyshortcuts="D"`, and the group's description says "While one of these has focus, press D to cycle System, Light and Dark."
- **The focus ring never fades in.** Every element's `outline-color` is the focus color at rest, so a control that transitions its colors has nothing to animate when focus arrives. Before, a Button's, IconButton's or Link's ring started in the label's color and turned sky over 150ms.
- **The ring in the theme switch sits flush** (`--focus-ring-offset-pill`, 0), inside the pill's 4px inset, instead of touching the pill's edge and the next button.
- **Links round their focus ring** (`rounded-link`, 4px), so "Not right?" isn't the one square ring on the page.
- **A wrapped status chip keeps its padding.** `chip-pad-y` gives a chip (24px − one line) / 2 above and below its text, so a one-line chip stays 24px and a two-line one at 320px no longer touches its edges.
- **The vertical gap between the stacked sections is `gap-y-block`** (48px), and `gap-x-column` (48px) between the side-by-side ones: the same values, each under its own role.
- **The caption no longer names the figure.** A `figcaption` becomes the figure's accessible name, so a screen reader announced the figure as "Hover, focus or tap a mark…". ChartFigure now renders the caption as a paragraph: it's how to use the marks, not the chart's name, and the image's alt describes the chart. The screen's caption now speaks to each pointer: "Hover or focus a mark or a note to connect them. Click it to pin the pair." with a mouse, "Tap a mark or a note to connect them. Tap it again to let go." on a touch screen (`pointer-coarse:`).
- **A chart mark is described by its note.** ChartMark points `aria-describedby` at its NoteText, so a screen reader hears "Claim 1: 2019, about 24,000 riders a day" and then the note itself.

## 2026-11-18: the second pass on `/test-screen`

Decided by Adi. Five changes, each replacing an earlier rule. Three are surface and spacing rules, recorded in full in [surfaces](surfaces.md) ("2026-11-18"); the other two are here. A layout option, the chart beside the header, is on the screen behind `?hero=side` for comparison and isn't decided ([gaps](../design/gaps.md)).

### The action bar: Copy first, at the left edge

Replaces "The action bar after the review" (2026-11-17), which drew Read another chart, then Copy, at the right edge, with Copy at the bottom of the phone stack.

- **From 640px: one row at the content column's left edge, "Copy reading as image" first, "Read another chart" to its right**, 8px apart (`inline`).
- **Under 640px: the same full-width stack, Copy on top.**
- **The code order matches** (Copy, then Read another chart), so Tab, a screen reader and the eye agree at every width, as before. A screen reader now meets the main action first, which closes the cost recorded on 2026-11-17.
- **No button changed:** Copy is still secondary and Read another chart a text button, both `size="action"`, `width="full-on-phone"`.
- **The 620px cap below 900px is gone from the bar.** It held the buttons' right end under the notes' right end; with the buttons at the left edge it moved nothing.

Why (inferred by Claude; Adi gave no reason): Copy is the main action, and the reading is read left to right, top to bottom. At the left edge it starts where the notes start, under the column the eye has just come down, instead of at the far end of a 1252px row.

### Other marks don't fade

Replaces "While a pair is active, every other chart mark (and range) fades to 35%" (`ChartFigure`, and the range mark's record above, 2026-11-17).

- **While a mark is hovered, focused or pinned, every other chart mark and range mark keeps its resting style:** white, the 60% ink edge, full opacity.
- **The active pair is set apart by what it already had:** its pastel fill and `#181818` edge, the 1.15× scale on the chart, the 2px edge while pinned, and the band behind its note. None of that changed.
- **`useMarkPair` no longer returns `connecting`** (whether any pair is active). Nothing reads it now.
- The range mark's `transition` became `transition-colors`: only its edge color changes now.

Why (Adi): the active mark's pastel fill and edge are what tell it apart from the others. Inferred by Claude, not stated by Adi: fading every other mark to show one was the biggest change on the page for the smallest piece of news, and it hid the other marks just as a reader looks for the next one.

## 2026-11-18: the header beside the chart, from 1280px

Decided by Adi on `/test-screen`, where it was an option behind `?hero=side` (now removed). Replaces "the chart is 560px, centered, never wider" and the stacked header at every width ([layout](../design/layout.md)). *The breakpoint moved to 1024px later the same day ("The header beside the chart from 1024px", below); the rest holds.*

- **From 1280px (`xl`) the reading's header and chart share the notes' two columns,** 48px apart (`gap-x-column`), top-aligned: the overline, headline and subheading in the left column, the chart filling the right one. Below 1280px they stack as before: the header, 48px (`block`), then the chart up to 560px, centered.
- **The chart is 560px stacked; the right column's width beside the header:** 592px at 1280, 602px from 1300, its left and right edges on "What it can't tell you" below. ChartFigure takes `layout="side"` for it (`max-w-chart xl:max-w-none`), and its `next/image` `sizes` hint grows to `(min-width: 1280px) 602px, …` so a pasted raster chart is fetched big enough to stay sharp there. Marks are placed by fractions of the image and stay 26px, so they keep their places and stay legible; a range mark scales with the chart.
- **Beside the chart, the subheading holds to 480px** (`max-w-lede-side`, a new width token), through ReadingHeader's `layout="side"`. On the ferry reading its first line breaks after "The average fare rose from $2.50 to about $3.40 over the", 467px wide, about 10px past the headline's longest line (456px); the wrap holds for widths from 467 to 507px. The type doesn't change. Stacked, it stays 620px.
- **The headline wraps to 3 lines** in the 592–602px column.
- **`/test-screen` is prebuilt again:** with no URL parameter to read, `export const instant = false` is gone.
- `/components` shows the side layout.

Why (Adi): the subheading should end only a little past the headline instead of running far beyond it, and the chart should be exactly the width of "What it can't tell you", its edges lined up with that column.

Measured on the way (Claude): the headline goes from 4 lines to 3 at 1090px, and 1280px was the first existing breakpoint after it; a breakpoint between them would need a new token. Vertically centering the header against the chart was tried and not used: it pushed the overline from 104px to about 198px from the top. As first built, the chart kept 560px and the header's column took the rest (624–644px).

## 2026-11-18: the notes run the full width below 900px

Decided by Adi. Replaces "The 640–899px column is held to the lede's measure" (2026-11-17), the 620px single-column cap.

- **Below the `reading` breakpoint (900px), "What it shows" and "What it can't tell you" run the full width of the content column,** edge to edge inside the page gutter: 16px a side under 640px, 24px from 640px. NoteColumns' grid lost `max-w-lede reading:max-w-none`; nothing else changed. From 900px the two columns are as before.
- **What made them narrower, measured on `/test-screen`:** only the 620px cap. It took effect from a 662px window (620 + 2 × 24) and held the notes to 24–644px up to 899px. The lists have no indent or padding of their own (Tailwind's preflight clears `ol` and `ul`), and each section, list item and hairline already spanned the column. The 40px between a note's left edge and its text is the list marker (26px) and its gap (`marker`, 14px), which is the mark pair's half on the list, not an indent, so it stays.
- **The action bar's content already ran the full width:** its row has used the content column (`max-w-page`, the gutter) since its cap was dropped earlier on 2026-11-18, the buttons fill it under 640px and start at its left edge from 640px. Nothing changed there.
- **Widths of a note's text now** (the column less the 40px marker): 248px at 320, 318px at 390, 552px at 640 (as before: the cap didn't reach it), 680px at 768 (was 580) and 811px at 899 (was 580).

The cost: at 768–899px lines run long. Measured in the real face at 16px and weight 360, across every full line of the ferry reading's nine notes: **82–91 characters a line at 768px** and **100–107 at 899px**, against about 75 under the cap and the 45–75 usually held comfortable. From 900px the two columns bring it back to 41–49. Under 662px nothing changed (64–73 at 640, 35–42 at 390).

Why (Adi): the notes should run edge to edge on phones and smaller tablets. Inferred by Claude, not stated by Adi: the cap left the notes' right edge ragged against the header row's theme switch and the full-width action bar's line, the cost recorded on 2026-11-17, and a phone-to-tablet reader reads in short bursts, note by note, more than in long runs.

## 2026-11-18: the header beside the chart from 1024px

Decided by Adi on `/test-screen`'s review panel (in git at commit 0f90b34). Replaces the 1280px breakpoint of "The header beside the chart, from 1280px" (above); the layout itself is unchanged.

- **A breakpoint token, `--breakpoint-side` (64rem, 1024px), and its variant `side:`,** in place of Tailwind's `xl` (1280px), the way `reading:` names the notes' split. The reading's grid (`side:grid side:grid-cols-2 side:items-start side:gap-x-column`), ReadingHeader's `layout="side"` (`side:max-w-lede-side`) and ChartFigure's `layout="side"` (`side:max-w-none`) use it, and `/components` shows it. Its value happens to equal Tailwind's `lg`; it's named for its role so the screen's two breakpoints read as `reading:` and `side:`.
- **The chart is the right column's width beside the header,** (window − 2 × 24 − 48) / 2: **464px at 1024**, 512 at 1120, 552 at 1200, 584 at 1264, 592 at 1280 and 602 from 1300, its edges on "What it can't tell you" below as before. Stacked, below 1024px, it's up to 560px as before.
- **The image's `sizes` hint follows the column:** `(min-width: 1300px) 602px, (min-width: 1024px) calc((100vw - 96px) / 2), (min-width: 600px) 560px, 100vw`. The old hint said 602px from 1280px, which would fetch a file 30% wider than it is drawn at 1024 (602 against 464px).
- **The subheading holds to 480px** (`max-w-lede-side`) as before; the column is narrower than that up to 1056px, so at 1024 it fills the column's 464px.
- **The headline** (38/27 at 500, `type.md`) is 34.9px at 1024 and wraps the ferry headline to 3 lines there, as it does from 1024 to 1440.

The cost: at 1024px the chart is drawn at 464px, 96px narrower than the 560px it has stacked at 1023px, so it shrinks as the window crosses the breakpoint and stays under 560px until 1216px. The sample's marks stay 26px and its 11px axis labels draw at 9.1px. Real headlines wrap long in the 464px column: the median-length one (187 characters) is 7 lines at 1024 and the 90th-percentile one (235) 9 ([gaps](../design/gaps.md)). *Accepted on 2026-11-18: the layout and type hold at every headline length ("Long headlines wrap beside the chart, and that's accepted", below).*

Not chosen: 1120 (512px chart), 1200 (552px) and 1280 (592px, the old breakpoint). With the ferry headline none of them took the headline past 3 lines; with real headlines, every one of them did.

Why (Adi): at a 1264px window the header stayed stacked, though the columns beside each other would already be 584px there.

## 2026-11-18: phone action buttons at 44px

Decided by Adi on `/test-screen`'s review panel (in git at commit 0f90b34). Changes the action size under 640px only.

- **`size="action"` is 44px tall under 640px and 38px from 640px.** A new size token, `control-action-phone` (2.75rem, 44px), beside `control-action` (38px). It's part of the size, not a page's choice: Button's action size is `h-control-action-phone sm:h-control-action`, so every action-size button follows it. Under 640px is where ActionBar stacks its buttons full width.
- **Nothing else in the button changes:** 16px side padding (`control-action-x`), the 14px label (`text-button`), the pill, the variants. The label stays 14px: on a full-width button the 44px height sits across a 288–358px row, so the label doesn't look lost the way it did on a 44px button that fits its words (the record above).
- **The action bar under 640px is 137px:** 1px line, 20px, Copy (44px), 8px, Read another chart (44px), 20px. It was 125px. From 640px it stays 79px.

Not chosen: 38px (the old height everywhere; the bar 125px), 48px (145px) and 52px (153px).

Why: Adi picked it and gave no reason beyond the phone. Inferred by Claude, not stated by Adi: 44px is the target size phone platforms recommend, which the bar's buttons fell short of at 38px (gaps.md, "Phone hit areas"), and on a phone the stacked bar is the only place these actions live. *Raised to 48px later the same day ("Phone action buttons at 48px", below).*

## 2026-11-18: phone action buttons at 48px

Decided by Adi. Replaces the 44px of "Phone action buttons at 44px" (above), the same day; only the height under 640px changes.

- **`control-action-phone` is 48px** (3rem, was 2.75rem). `size="action"` is still `h-control-action-phone sm:h-control-action`: 48px under 640px, where the action bar stacks its buttons full width, and 38px from 640px.
- **The stacked action bar is 145px:** 1px line, 20px, Copy (48px), 8px, Read another chart (48px), 20px. It was 137px at 44px and 125px at 38px. From 640px it stays 79px.
- **The label stays 14px** (`text-button`), with the same 16px side padding. Checked at 320 and 390px in both themes: across a full-width 288–358px row, 48px with a 14px label reads as a tap target, not as a button whose words got small.

Not chosen this time: 44px (the earlier pick) and 52px (153px bar), from the same review.

Why: Adi gave no reason. Inferred by Claude, not stated by Adi: 48px is the touch target Material recommends (44pt is Apple's minimum), and a little more height sets the two stacked actions apart from the notes above them on a phone.

## 2026-11-18: a one-sentence headline has no final period

Decided by Adi.

- **When the headline is a single sentence, its final period is dropped:** "The ferry carries about 26,500 riders a day, more than before its 2020 drop". A headline of two or more sentences keeps all its punctuation, and a question mark or exclamation mark is never removed.
- **It's ReadingHeader's rule, not the fixture's,** so real headlines from the reading follow it: a string `headline` goes through `dropFinalPeriod` (`src/components/ui/headline.ts`), tested in `headline.test.ts` (`npm run test:ui`). The ferry fixture keeps its period in `ferry-reading.ts`; the screen drops it.
- **What counts as a sentence end:** ".", "!" or "?", then a space and a capital or a digit. So a decimal ("$2.50"), a figure ("33.8%") or a lowercase word after an initialism ("U.S. airports") never splits a headline, and a period after a listed abbreviation ("Dec. 2025", "No. 1") doesn't either.
- **What it leaves alone:** a period that belongs to the last word ("…in the U.S.", "…at Apple Inc.", "…before 9 a.m."), an ellipsis, a period inside closing quotes, and any headline without a final period.
- **When unsure, the period stays.** An initialism followed by a capital ("…in the U.S. Prices rose…") counts as a sentence end, so such a headline reads as two sentences and keeps its period. Keeping a period on a one-sentence headline is the smaller slip.

**Run over the eval runs' 152 headlines:** 51 are one sentence and lose their final period ("Shares fell about 30% from the October high"); the other 101 are two sentences or more and keep theirs. None of the 101 is split only at an abbreviation. The run found one miss, now fixed and tested: "…in Jun.–Oct. 2023." read "Jun.–Oct." as one word, so its period counted as a sentence end; the helper now takes the last part of a word joined by a dash or slash ("Oct.").

Why (Adi): a single-sentence headline reads as a title, and titles don't end in a period. Inferred by Claude, not stated by Adi: once a headline runs to two sentences it reads as prose, where a missing final period would look like a slip.

## 2026-11-18: the header fills the "What it shows" column

Decided by Adi. Replaces "Beside the chart, the subheading holds to 480px" ("The header beside the chart, from 1280px", above) and the 620px subheading over the stacked header, on the reading; phones are unchanged.

- **The headline and the subheading fill the column "What it shows" fills below them,** at every width from 640px: the content width under 900px (592px at 640, 720 at 768, 851 at 899), the left of the two columns from 900px (402px at 900, 464 at 1024, 584 at 1264, 602 from 1300). ReadingHeader's `layout="side"` no longer sets a width on either; `stacked`, used off the reading, keeps the headline's 900px and the subheading's 620px.
- **The 480px width token is gone** (`--container-lede-side`, `max-w-lede-side`): nothing else used it.
- **The header grid starts at the reading breakpoint:** the reading's header and chart sit on the notes' grid from 900px (`reading:grid reading:grid-cols-2 reading:gap-x-column`), so the header's text is exactly as wide as "What it shows". From 900 to 1023px the chart spans both columns under the header (`reading:col-span-2`), up to 560px and centered, as before; from 1024px (`side:`) it moves up into the right column (`side:col-span-1`).
- **The headline wraps `pretty`** from 640px too (`decisions/type.md`), so its lines run to the column's edge.

**Measured, the ferry reading:** the subheading runs 68 characters a line at 640, 83 at 768 and 98 at 899, against about 75 under the 620px cap; 47–50 at 900–1023; and 68–72 beside the chart from 1264, against 56 on its first line under the 480px cap ("The average fare rose from $2.50 to about $3.40 over the"). The headline's line counts don't change at any width or size and line-height combination on the review panel (the column was already the headline's width beside the chart; under 900px its 900px cap never bit): the ferry headline is 3 lines at 390, 2 at 768, 3 at 1024 and 1440; the median real one 7, 4, 7 and 6.

The costs:
- **900–1023px is a mixed state.** The header takes the left column with nothing beside it, and the centered chart under it lines up with neither column, at 960px from 200 to 760 against a header ending at 456. Under review ([gaps](../design/gaps.md)). *Replaced the same day: under 1024px the header spans the content width ("On tablets the header spans the content width", below).*
- **At 768–899px the subheading runs long:** 83–98 characters a line, past the 45–75 usually held comfortable, the same trade the notes took on 2026-11-18 ("The notes run the full width below 900px", above).
- "The subheading should end only a little past the headline" (Adi, "The header beside the chart, from 1280px", above) no longer applies: the two now share one width.

Why (Adi): the headline and subheading should run the full width of the "What it shows" column, so the header and the notes share one measure.

## 2026-11-18: on tablets the header spans the content width

Decided by Adi. Replaces, for 640–1023px, "the header fills the 'What it shows' column" (above), which narrowed the header to the left column from 900px.

- **Under 1024px, where the header stacks over the chart, the headline and subheading span the full content width,** edge to edge inside the page gutter, at every width, including 900–1023px where the notes below split into two columns: 592px at 640, 720 at 768, 851 at 899, 852 at 900 and 975 at 1023. Phones are unchanged (the content width there too).
- **From 1024px, beside the chart, they keep filling the left column,** as wide as "What it shows" (464px at 1024, 602 from 1300).
- **The header grid starts at `side:` again** (`side:grid side:grid-cols-2 side:items-start side:gap-x-column`), not at `reading:`; the chart's cell no longer spans two columns at 900–1023px. ReadingHeader is unchanged: `layout="side"` sets no width, and the page decides the column.
- **The chart under it doesn't change:** up to 560px, centered, as from 640px. Under a full-width header 640–1023px now reads as one stacked layout, so a centered chart matches the rest of the range; filling the content width would make it 852–975px there and shrink it to 464px at 1024, a bigger jump than the 560 → 464 it makes now.
- This closes the open decision "900–1023px is a mixed state on the reading" (gaps.md).

**The subheading's characters a line, the ferry reading:** 83 at 768 (two lines, 83/27), 98 at 900 (98/12), and 111 at 1023, where the whole subheading fits on one line; 68 at 640. Against about 75 under the old 620px cap, those lines run long, the cost of the full width.

Why (Adi): on tablets the header text should run edge to edge, the same as the notes did below 900px.

## 2026-11-18: no line under the last note in each list

Decided by Adi. In "What it shows" and "What it can't tell you", the last note of each list has no hairline under it, at every width. It replaces the rule that only the note ending lowest on the page lost its line, which NoteColumns worked out with a ResizeObserver; that measuring is gone, and NoteItem does it with a plain rule. On the ferry reading, claim 4 loses its line; nothing moves. The full record is in [surfaces](surfaces.md), "no line under the last note in each list".

## 2026-11-18: the page top on tablets

Decided by Adi. `page-start`, the space from the header row to the overline, is 24px on tablets (640 to 1023px) as well as on phones, and 48px only from 1024px, where the header sits beside the chart. It switches at `side` instead of `sm`. Updates "the page top on phones" (2026-11-17, above). From 640 to 1023px the overline sits 80px from the top (was 104), and the headline, the chart and the notes move up 24px. The full record, with the action bar's new 32px under its buttons, is in [surfaces](surfaces.md), "the action bar's bottom and the space under the header row".

## 2026-11-18: long headlines wrap beside the chart, and that's accepted

Decided by Adi. Closes the open decision "Real headlines wrap to many lines beside the chart" (gaps.md).

- **Today's layout and type hold at every headline length.** The header sits beside the chart from 1024px, the headline keeps its sizes (`decisions/type.md`) and wraps `pretty` in the left column, and nothing switches on the headline's length.
- **What that means for real headlines,** as measured when the item was logged, over the 152 headlines in the eval runs (shortest 102 characters, median 187, 90th percentile 235; the ferry's is 76): beside the chart the median one is 6 lines at 1024px and 5 at 1264 and 1440, and the 235-character one is 7 at 1024, where the header ends level with the chart's bottom, and 6 from 1264. On phones the median one is 7 lines at 320 and 6 at 390, and the long one 9 at 320.
- **The reading prompt is unchanged:** it still asks for "the single most useful thing the chart shows" with no length (`src/lib/read/prompt.ts`).

Not chosen: shorter headlines from the reading prompt, the side layout only when the headline is short, and the header stacked at every width.

## 2026-11-18: the reading contract feeds the screen

Decided by Adi (1A, 2A, 3A, 4A, 5B, 6A, 7A, from the options Claude laid out after comparing the two shapes). Closes the open item "The reading contract doesn't feed the screen" (gaps.md).

**One function, `toReadingScreen(reading, { image, answers })`** (`src/lib/reading/screen.ts`, tested in `screen.test.ts`, `npm run test:reading`), turns a contract reading (`src/lib/reading/contract.ts`, unchanged) into the shape the reading screen renders. `/test-screen` renders through it: `ferry-reading.ts` is a contract reading now, written by hand with every region measured off the SVG, and the page holds no reading data of its own. The reading prompt is unchanged.

**What Adi decided:**

- **The subheading is the headline's second sentence on (1A).** The first sentence is the headline, the rest the subheading; a one-sentence headline has none. The split uses the same sentence rule as the dropped final period (`splitFirstSentence`, `src/components/ui/headline.ts`), so "Dec. 2025" or "$2.50" never splits a headline, and the headline that's left is one sentence, so the screen drops its period.
- **NoteRange shows a claim's first evidence label (2A):** "2019, about 24,000", "2020 to 2024". A limit with no mark shows "Whole chart"; a limit with a mark shows no range, since the contract gives it none.
- **Statuses follow the person's answers (3A).** Answers come in beside the reading, per question: a choice, or skipped; a question with no answer is open.
  - An open question shows the `question` chip on every claim that depends on it and on the limit that names it, and takes "Not right?" off those claims.
  - An answer that is the best guess confirms them: "Confirmed: " and the choice's label ("Confirmed: the fare axis starts at $2.00").
  - A skipped question leaves the claim's contract status: "Unconfirmed: " and its assumption, or "Unreadable". A limit has no status in the contract, so a skipped question leaves it no chip.
  - A claim marked unreadable shows Unreadable, whatever its questions.
  - **An answer that isn't the best guess is refused** (`needs_reread`): the claims were written on the best guess, so their values would be wrong, and only a re-read can change them. That re-read isn't built (gaps.md, "A different answer needs a re-read").
- **A limit's tag comes from its kind (4A):** a trap is Misleading axis, except missing units or a missing axis, which is Missing context; missing units, missing time range, causation and data caveats are Missing context; assumptions and unreadable parts are Unchecked value. Nothing maps to Gap in data, which is logged (gaps.md, "Gap in data has no source").
- **Marks are placed by rule (5B):** just above the claim's first evidence region, centered on it, or just below when there's no room above, 2px from the region's edge at 320px (as the hand-placed ferry marks were). A mark closer than 44px to one placed before it moves to the nearest spot that's 44px from every mark and off its own region, searching outward from "above". It warns when it has to sit on its region or can't keep 44px. The span is the claim's first `range` evidence. Other evidence regions aren't drawn. Logged: marks can't see what's drawn (gaps.md, "Marks can't see the chart").
- **A limit points at its trap's first evidence region, else its question's spotlight, else nowhere (6A),** and then it covers the whole chart.
- **The alt text is built from the chart (7A):** its kind and title, each series with its color, axis side and first-to-last tick, and the time range.

**Mechanical, from earlier records:** the overline is the chart's kind ("stacked", "dual-axis", "log-scale" from its traps, then the type) and " · " and the time range when printed, with a word joiner after each hyphen in it (2026-11-17); ids are 1, 2, 3… and A, B, C… in the contract's order; a claim's tag follows its basis; "Not right?" is on claims only, and not while a question they depend on is open (2026-11-17); a chart mark is named "Claim 1: " and its range text. Can't read reliably, crop and not supported have no designed screen, so the function returns `no_screen_for_path` for them.

**One detail Claude chose, for Adi to check:** a chip's words lowercase the assumption's or choice's first letter only for a common opening word ("The", "Assumes", "Values"…), so a name ("Amazon", "UK") keeps its capital. The list covers every opening word of an assumption in the eval runs.

**What changed on the ferry,** shown to Adi before and after at 390 and 1440 in both themes:

- Marks 2, 3, 4, A and B moved to where the rule puts them: 2 above the 2020–2024 range, 3 above the 2025 bar (just over the line's last point), 4 above the 2019 fare point, on the 2019 bar, A above the right axis's labels (on the end of the chart's subtitle), B above the "2.00" label. Limit C lost its mark: a data caveat has no place in the contract.
- NoteRange: claim 1 reads "2019, about 24,000" (was "2019 to 2020") and claim 4 "2019 fare, about $2.50" (was "$2.50 to $3.40"); limits A and B show none (were "Bars: left axis · line: right axis" and "Fare axis $2.00–$3.50"); C reads "Whole chart" (was "2025, first half").
- Limit C's tag is Missing context (was Gap in data).
- Unchanged: the overline, headline, subheading, every chip's words, the other tags, "Not right?", and claim 2's range outline.
- Not visible: the alt text is the built one; the marks' names are "Claim 1: 2019, about 24,000" and "Limit A".

**Run over the stored eval readings** (`npm run screen:eval`, no model calls): 231 runs, 1 with no reading. All 151 `read` readings map, with no warnings, and none fails when every question is answered with its best guess or skipped; the 79 others (can't read reliably 13, crop 12, not supported 54) have no screen. Every claim has range text. 100 headlines split into a headline and subheading. Claims carry 2,125 evidence regions; 1,367 show as a mark or a span. 177 of 922 limits get a mark; 745 read "Whole chart". Of 1,402 marks, 1,005 sit at the 2px gap from their region; the median gap is 2px and the 90th percentile 38px, and 120 marks, in 92 readings, sat more than 44px from their region, mostly where claims share one. 14 readings have 10 or 11 claims, so marks "10" and "11" appear.

Not chosen: no subheading, or a subheading field in the contract; no NoteRange, or a range field; marking claims "rests on a different answer", or confirming them anyway; Data caveat → Gap in data, or the read picking the tag; a mark at the region's center, or a mark spot from the read; evidence on limits in the contract; an alt field in the contract. Each contract field would change `contract.ts` and the reading prompt and need a paid eval run.

## 2026-11-19: a limit with no chart mark has a striped marker, and it isn't a button

Decided by Adi on a `/proto/offchart` picker (in git at commit 977bd03, deleted after), with the ferry reading in light and dark at 390 and 1440. The subject is the limits with no chart mark, the ones that read "Whole chart": C, D and E on the ferry. Until now their list marker behaved like every other one. On hover or pin it took a pastel, and the band appeared behind the note, though nothing on the chart lit with it. These limits should be clearly less interactive than the marks that point at the chart.

**Chosen: Striped.** A limit whose screen note has `mark: null` (`toReadingScreen`) renders as `<NoteItem id="C" wholeChart>`. Nothing keys off the letters.

- **The marker is plain text, not a button.** It has no tab stop, no pin, no hover, no band and no pastel. It is the resting marker (white, ink edge at 60%) plus faint stripes, at all times.
- **The stripes:** 1px lines, one every 4px measured across them, at 45°. They're drawn as a background image on the marker, so its rounded corners clip them and the letter sits on top. The color is `mark-stripe`: ink at 9% in light mode, and dark mode's ink at 15% on the dark marker (`docs/decisions/color.md`). The utility is `mark-stripes`, and the width and spacing are `--mark-stripe-width` and `--mark-stripe-period` in `globals.css`.
- **Screen readers:** the marker is `aria-hidden`, and the note starts with a hidden "Limit C." (`sr-only`). It then reads the note, its tag and "Whole chart". The old label, "Limit C covers the whole chart", was on the button, which is gone. `markDescription` still carries that text in the screen model, but the reading screen no longer uses it for these limits.
- **Pins elsewhere hold.** Passing the pointer over a whole-chart note no longer takes over the lit pair, so a pinned pair stays lit, chart mark included.
- `/components` shows the marker in the Mark block and limit C in the ChartFigure and NoteList block.

**Why (Adi):** it's the only version that says "not on the chart" before anyone hovers.

**Not chosen:**
- **Band:** the marker stayed white at rest, on hover and when pinned, and the band still appeared. It was still a button, focusable and pinnable, labelled "Limit C covers the whole chart". It answered hover and the pin with the band alone. It didn't read as different until someone noticed the marker never lit. Hovering it also dimmed a pinned pair and lit nothing on the chart in its place.
- **Inert:** white throughout, no band, and not a button, with the same keyboard and screen-reader treatment as Striped. At rest it looked exactly like an interactive marker, so nothing said it was different until a hover did nothing.
- For Striped, the stripes were compared at ink 6, 9, 12 and 15%. Adi took 9% in light mode and 15% in dark.

**Recommended with each version, as asked:**
- **Band:** keep the button, because it still pins the band.
- **Inert and Striped:** not a button, because a button that changes nothing is a dead tab stop and tells a screen reader there's an action when there isn't.

## 2026-11-20: the numeral no longer moves when a mark lights up

**The bug (Adi):** hovering a mark made its numeral shift by about a pixel while the chart mark grew to 1.15× over 150 ms. A screen recording showed it frame by frame.

**Diagnosis.** The hover was measured frame by frame in Chromium:
- **How:** every running CSS transition was paused and stepped through the frames at 60 fps (rest, 0–150 ms, settled), at 2× pixel density. At each frame the mark was captured twice, once with its numeral and once with the numeral's ink made transparent, so the difference is the numeral alone. That separates it from the fill fading behind it, and holds while the numeral changes color.
- **What was compared:** the numeral's centre and its pixels. Each cause was switched off one at a time, on the ferry on `/test-screen` and on `/components`, in light and dark, at 390 and 1440, for chart marks and list markers.

| Case | Numeral's centre moves | Numeral's pixels vs rest |
| --- | --- | --- |
| Chart mark, as it was | up to 0.45 CSS px across the frames | changed every frame, up to 69 (5 different outlines) |
| Chart mark, scale off | 0.001 px | identical (noise, ≤ 0.1) |
| Chart mark, gradient off | as it was | as it was |
| List marker (no scale), with or without the gradient | 0.000 px | identical |

**What causes it:**
- **The 1.15× scale.** It was applied to the whole mark, numeral included. As soon as the transition started (on `/test-screen` from its first frame, while the scale was still 1.0), the browser drew the numeral through the transform. It re-rasterized it every frame as it grew, so its outline grew about a pixel on every side and its centre drifted.
- **Not the gradient's fade.** The `::before` layer fading its opacity behind the numeral didn't move or redraw it, on chart marks or list markers.
- **A separate, smaller effect** shows on dark-mode list markers. As a pair lights up, their letter changes from light ink on the dark marker to dark ink on the pastel. Light-on-dark and dark-on-light text antialias slightly differently, so the letter's pixels change a little (2.89) while its outline stays identical and its centre moves at most 0.018 px. It happens with or without the gradient, and isn't movement.

**The fix (`Mark.tsx`):** the mark is now two layers.
- **The mark itself** holds the numeral at its normal size and place. It's never transformed, and only its color fades over the same 150 ms (`transition-colors`).
- **A disc layer behind it** (`absolute inset-0 -z-10` inside the mark's `isolate`, `aria-hidden`) carries everything that changes shape or fill: the fill, the 1px or 2px edge, the whole-chart stripes, the gradient on its `::before` (clipped by `overflow-hidden`, fading with `transition-opacity`), and the active chart mark's 1.15× scale (`transition-[background-color,box-shadow,scale]`, 150 ms ease-out).
- **Unchanged:** reduced motion still switches instantly. The button, its 44px touch hit area and its focus ring are untouched. Nothing gets `will-change`.

**Verified** with the same capture, in light and dark, at 390 and 1440, on `/test-screen` and `/components`, for chart marks and list markers:
- **Outline:** the numeral's outline is identical in every frame of all 16 runs.
- **Centre:** it moves at most 0.002 CSS px, which is measurement noise. Dark list markers show 0.018 px, the color-change effect above.
- **Pixels:** they stay within 0.1 of rest.
- **The disc** still grows to 1.15× and the gradient still fades in. The edge is ink at 60% at rest, `#181818` when active, and 2px when pinned. The mark stays 26×26.

## 2026-11-20: the dark pill ring at 10%

Recorded here because it shipped with the tap fix below. In dark mode the theme pill's ring (`nav-edge`) is now **white at 10%** (was 12%; `PILL_EDGE_DARK`): 1.30:1 against the page, above the 1.2:1 floor the color test holds, and 1.42:1 against the pill. Light mode is unchanged. The full record is in `docs/decisions/color.md` and `docs/decisions/surfaces.md`.

## 2026-11-20: a tap looks exactly like a click

**The report (Adi):** tapping a mark adds an extra stroke around it that a mouse doesn't. A tap should look exactly like the same action with a mouse.

**Diagnosis.** On the ferry on `/test-screen`, in light and dark, I tapped and clicked the first chart mark and the first list marker. The emulations were Chromium's iPhone 13 and Pixel 7 at 390, and a touch screen at 1440; the mouse was at 390 and 1440. I captured each mark at rest, while pressed, just after release and settled. Each suspect, in turn:
- **The browser's tap highlight: not it.** Tailwind's preflight already sets `-webkit-tap-highlight-color: transparent` on `html`, and every mark inherits it. To check that the capture would show a highlight, I forced a red one: the capture showed it as a square over the mark, from release on. With the page's own styles, no frame showed one.
- **The focus ring after a tap: not it.** A tap focuses the mark's button in Chromium, but `:focus-visible` doesn't match, so no ring is drawn. iOS Safari doesn't focus a button on tap at all.
- **The pinned 2px edge: this is what a tap shows,** and a mouse click shows it too. Once settled, a tapped mark and a clicked one are pixel-identical in every case, chart marks and list markers, light and dark, 390 and 1440.

**Why it reads as touch-only.** A mouse lights the pair on hover first: the pastel with a 1px `#181818` edge. The click then only thickens that edge to 2px. Touch has no hover, so a tap goes straight from rest to pinned, and the 2px edge is the first thing you see. It's the same state a click reaches, with no hover step before it.

**Kept:** the pinned 2px edge, unchanged.

**Changed, so it holds without relying on preflight:**
- **A new utility, `tap-highlight-none`** (in `globals.css`), sets `-webkit-tap-highlight-color: transparent`. It's on the chart mark's button, the list marker's button and the note's row, which also takes a tap. With a red highlight forced on `html`, none of them shows it.
- **The focus ring stays keyboard-only.** It was already drawn only on `:focus-visible`, so nothing changed. It's checked on every profile: Tab onto a mark shows the ring, and a tap or click on another mark shows none. A tap or a click on a mark that already has keyboard focus keeps its ring, with a mouse and on touch alike, so that isn't touch-only.

## 2026-11-20: on touch, a pinned mark looks like a hovered one

**The report (Adi):** an iPhone screenshot of mark 2 after a tap shows the extra stroke, which is the pinned 2px edge (entry above). On touch screens, a pinned mark should look like an active mark on desktop: the 1px edge, the pastel, the gradient and the scale, with no 2px edge.

**Why.** Touch has no hover, so the pinned state is the only state a tap shows. With a mouse, hover lights the pair first (pastel, gradient, 1.15× disc, 1px `#181818` edge), and the 2px edge is what a click adds to that, so a pin shows. On touch there's nothing for it to add to: the 2px edge is just a heavier version of the one state you see, which read as a stray stroke.

**The change:**
- `--mark-edge-pinned` is now 1px under `@media (hover: none) and (pointer: coarse)` (in `globals.css`). Everywhere else it stays 2px, so desktop keeps the 2px edge on a click.
- Mark reads the token for both placements, so chart marks and list markers follow the same rule.
- Nothing else about the pin changes. A tap still pins (`aria-pressed`) and unpins on a second tap. The pastel, the gradient, the 1.15× chart-mark disc and the list row's band show as before.

**Verified.** On the ferry on `/test-screen`, in light and dark, I compared a settled tap with a settled mouse hover and a mouse click, for the first chart mark and the first list marker. The taps were Chromium's iPhone 13 and Pixel 7 emulations at 390, and a touch screen at 1440. The mouse was at 390 and 1440. All 12 touch cases matched `(hover: none)` and `(pointer: coarse)`.
- **A tapped mark is pixel-identical to a hovered one on desktop** in all 12 cases. Its edge is 1px, its pinned state still `true`.
- **A mouse click still gives the 2px edge**, at both widths and in both modes. The click differs from the tap by up to 231 per channel, which is the 2px edge, except on dark list markers. There the `#181818` edge barely shows against the dark marker, so they differ by 1.

The emulations are Chromium's; real Safari wasn't available here, and a check on a real iPhone is still worth doing.

## 2026-11-20: the pinned edge on touch is 1.33px

*Corrected below ("the 1.33px edge drawn as an SVG stroke"): the ring check in this entry ran in Chromium only. In WebKit the 1.33px ring was squared off, and it's now fixed.*

Decided by Adi on a `/proto/touch-edge` control panel (in git at commit 8db7d96, deleted after), checked on his iPhone, on the ferry at 390 in light and dark.

**Chosen:** on touch screens a pinned mark's edge is **1.33px**: `--mark-edge-pinned` under `@media (hover: none) and (pointer: coarse)`, for chart marks and list markers alike. It was 1px earlier the same day (entry above). Desktop keeps 2px.

**Why (Adi):** a tap shows only the pinned state, because touch has no hover. A 2px edge read as a stray stroke there, and 1px left no sign of the pin. 1.33px sits between them.

**Not chosen:** 1px (the earlier value), 1.25, 1.5, 1.67, 1.75 and 2px.

**Device pixels.** List markers draw the edge at the value; chart marks draw it 1.15× wider, because the edge grows with the disc.

| Value | List marker at 2× | List marker at 3× | Chart mark at 2× | Chart mark at 3× |
| --- | --- | --- | --- | --- |
| 1px | 2 (whole) | 3 (whole) | 2.3 | 3.45 |
| **1.33px (chosen)** | 2.66 | **3.99 (≈ 4)** | 3.06 | 4.59 |
| 1.5px | 3 (whole) | 4.5 | 3.45 | 5.18 |
| 2px | 4 (whole) | 6 (whole) | 4.6 | 6.9 |

Most iPhones are 3×, where 1.33px is 4 device pixels to within 0.01. Android phones are often neither 2× nor 3× (the Pixel 7 is 2.625×).

### The uneven ring: what was checked

**The report (Adi):** on his iPhone, zoomed into a screenshot, the 1.33px ring looked uneven, thinner and flattened in places, on chart marks and list markers. His guess was that the disc's `overflow: hidden`, added for the gradient layer, clips the ring (a `box-shadow` outside the disc), made worse by the chart marks' 1.15× scale.

**How it was measured.** A ring is even when its inner and outer edges are concentric circles. The edges were found along 72 rays from the mark's centre, where the ring's darkness crosses halfway to the fill inside and the background outside. A circle was fitted to each edge, and the ring's thickness was averaged over each 45° slice. The measure was checked on bare test circles first. There, the two edges' centres sit 0.02–0.15 device px apart; single rays vary much more than that, because a thin ring's antialiasing changes pixel by pixel. So evenness is read from the slices, not from single rays.

**Adi's screenshot.** It's 921px wide, so it was resized from the iPhone's 1170 (3×) before it got here.

| Mark | Thickness by 45° slice | Edges' centres apart | Outer edge, off a circle (rms) |
| --- | --- | --- | --- |
| Chart mark 1, pinned (1.33px × 1.15) | 3.17–3.25 px | 0.00 px | 0.14 px |
| List marker 1, pinned (1.33px) | 2.80–2.85 px | 0.02 px | 0.10 px |

Both rings are concentric, round and even to within 1–2%. Nothing is clipped or flattened. Single rays vary more (2.6–3.5px): that's antialiasing, coarsened by the resize, and it's what shows when the screenshot is zoomed. A Chromium screenshot resized the same way (1170 to 921) shows the same pattern.

**In Chromium.** The ferry was measured in iPhone 13 emulation (3×) and on a 2× touch screen, tapped. A mouse was used at 3× and 2×. Each ran in light and dark, at rest, on hover and pinned, on chart marks (scaled) and list markers (unscaled):
- **Even:** every measurable ring is even to within about ±4% by slice, and its edges' centres are within 0.1 device px. The exceptions are where the chart's own artwork (a bar or a line) sits under the measuring window.
- **The scale:** it doesn't distort the ring. The scaled chart marks are as even as the list markers.
- **`overflow: hidden`:** with it removed, list markers change by 0 of 255 anywhere, and chart marks by at most 9 of 255, with no shape change. An element's own `box-shadow` isn't clipped by its own `overflow`; that clips only what's inside the disc (the gradient).

**Not changed:** the ring stays a `box-shadow` on the disc, with its `overflow: hidden`, its gradient and its 1.15× scale. That conclusion was wrong for Safari (next entry). Safari couldn't be run at the time; the measure used here also couldn't see the fault, as the next entry explains.

## 2026-11-20: the 1.33px edge drawn as an SVG stroke

**The report (Adi):** on his iPhone, in Safari, both pinned "2"s still looked clipped, the chart mark and the list marker. The ring flattened over a long stretch on the left and right, so the circle looked squared off. The resting "1", with its 1px ring, was round. The check in the entry above had run in Chromium only.

**Reproduced in WebKit.** Playwright's WebKit (26.6, the engine behind Safari) was installed for this; the session's network now allows `cdn.playwright.dev`. The ferry was checked in iPhone 13 emulation at 3× and on a 2× touch screen, tapped, and with a mouse at 3× and 2×, in light and dark, at rest, on hover and pinned.

**How it's measured.** The earlier measures (edge crossings, circle fits) were fooled by antialiasing: they called even a true SVG circle 0.9 device px "square" at 2px. The new measure counts how much ring ink falls in each 10° wedge, which antialiasing can't change, and divides by the arc. That gives the ring's true thickness at every angle.
- **Squared off:** the ring is thicker at the diagonals than at the left, right, top and bottom.
- **Calibration:** a true SVG circle reads 0 to 2% at 1px and 2px, and about 5% at 1.33px (antialiasing at a fractional width).

**The cause: WebKit, a fractional width, and any CSS-drawn ring. Not clipping.**
- **By width.** WebKit drew the 1.33px ring 9 to 16% thicker at the diagonals than at the sides, and up to 9% too thick overall. At 1px and 2px it was even (0 to 6%). Chromium was even at every width.
- **Not clipping.** Removing `overflow: hidden`, `isolation`, the gradient layer, the scale or the transition left the squaring as it was. A list marker, which isn't scaled, showed it too.
- **Every CSS way of drawing the ring does it:** a `box-shadow` (Tailwind's `ring-*`), an inset shadow on a disc grown by the edge's width, two stacked fills, or a border (which also snapped 1.33px down to 1px). So neither of the restructurings Adi suggested, a ring on an outer element without clipping or an inset ring on a grown disc, would have fixed it.
- **Why.** WebKit appears to snap the straight-edge parts of a rounded shape to whole device pixels while keeping the curve's exact radius, so a ring 3.99 device px wide (1.33px at 3×) loses most of a pixel at the sides. 1px and 2px are whole device pixels at 2× and 3×, so they were unaffected.
- **An SVG stroke stays round** at any width, in both engines: about 2% at 1.33px, the same as a true circle.

**The fix (`Mark.tsx`).** The disc is now three layers:
- **The disc itself** carries only the active chart mark's 1.15× scale. It has no edge and clips nothing.
- **The edge** is an SVG rect the disc's size, with its corner radius from the radius tokens through CSS `rx`. Its stroke is twice the edge's width, centred on the disc's outline: `stroke-2` for the 1px edge, and for a pin `--mark-edge-pinned-stroke`, a new token, twice `--mark-edge-pinned`. The fill covers the stroke's inner half, so the visible edge sits just outside the 26px disc, as before. The SVG takes no pointer events. Colours and width transition over the same 150 ms ease-out.
- **The fill** sits over the stroke's inner half: the white or pastel, the whole-chart stripes, and the gradient on its `::before`, still clipped to the shape by `overflow-hidden` and still fading in.

**Unchanged:** the numeral is never transformed. It was re-checked frame by frame: its centre moves at most 0.001 px during a hover. The mark is still 26×26, the touch hit area 44×44, and the keyboard focus ring 2px with its 5px offset on chart marks. Reduced motion turns every transition off. Nothing has `will-change`.

**Verified** in WebKit and Chromium, at 3× and 2×, light and dark. Chart marks 1 and 2 have the least chart artwork behind them; every list marker was measured. Each cell is how much thicker the ring is at the diagonals than at the axes, then measured thickness as a share of intended:

| Engine | Device | State | Mark | Edge | Before | After |
| --- | --- | --- | --- | --- | --- | --- |
| WebKit | 3× touch | pinned | chart | 1.33px (×1.15) | 14%, 1.02 | **1%, 0.99** |
| WebKit | 3× touch | pinned | list | 1.33px | 9%, 1.03 | **3%, 0.98** |
| WebKit | 2× touch | pinned | chart | 1.33px (×1.15) | 16%, 0.87–1.07 | **1%, 0.95** |
| WebKit | 2× touch | pinned | list | 1.33px | 10%, 1.09 | **1%, 0.96** |
| WebKit | 3× / 2× touch | rest | both | 1px | 1–3% | 1–2% |
| WebKit | 3× / 2× mouse | hover | both | 1px | 2–6% | 0–2% |
| WebKit | 3× / 2× mouse | pinned | both | 2px | 0–6% | 0–4% |
| Chromium | all | all | both | all | 0–12% | 0–13% (unchanged) |

- **Chromium's highest figures are at 2×,** on 1px list markers and 2px chart marks. They're the same before and after, so they come from Chromium's own drawing, not the change.
- **Dark-mode list markers can't be measured** while active: their `#181818` edge is almost the page's colour (`docs/decisions/color.md`). They use the same SVG edge as everything else.
- **Before-and-after crops of the pinned "2"s** in WebKit, with a true circle drawn over each, were sent to Adi. The squared sides are plain in the before crops.

## 2026-11-20: one 1.33px active edge on every device

Decided by Adi on a `/proto/desktop-edge` control panel (in git at commit 6a892bd, deleted after). The panel ran on the ferry and on `/components`, light and dark, at 1440. Its rules applied only under `(hover: hover) and (pointer: fine)`.

**Chosen:** an active mark's edge is **1.33px**, whether its pair is hovered, focused or pinned, on every device. The resting edge stays 1px. Chart marks and list markers alike; a chart mark's edge still grows with its 1.15× disc.

| Edge | Desktop, was | Touch, was | Now, everywhere |
| --- | --- | --- | --- |
| Rest | 1px | 1px | 1px |
| Hover, focus (active) | 1px | 1px | **1.33px** |
| Pinned | 2px | 1.33px | **1.33px** |

**Why (Adi):** one 1.33px active edge on every device. Touch already pinned at 1.33px; desktop now matches it.

**Not chosen:**
- **Hover edge on desktop:** 1px (the old value), 1.25, 1.5, 1.67 and 1.75px.
- **Resting edge on desktop:** 1.25, 1.33 and 1.5px.
- **Pinned edge on desktop:** keeping 2px.

**What changes:**
- **On desktop, a click no longer thickens the edge.** Hover takes the edge from 1px to 1.33px, and a pin keeps it there. A pinned pair shows it's pinned by staying lit after the pointer leaves, until it's clicked again; `aria-pressed` reports the pin to assistive technology.
- **Touch doesn't change.** It rests at 1px and pins at 1.33px, as before. A mark focused from a keyboard on a touch device now also shows 1.33px.

**Simplified:** hover and pinned now share one value everywhere, so the two tokens became one.
- **The new token:** `--mark-edge-active` (1.33px), with `--mark-edge-active-stroke` (twice it, for the SVG stroke).
- **Removed:** `--mark-edge-pinned`, its touch override under `(hover: none) and (pointer: coarse)`, and `--mark-edge-pinned-stroke`.
- **Mark's `pinned` prop is gone,** since a pin no longer draws anything different. ChartMark and NoteItem still read the pin for `aria-pressed`, and `/components` drops its "active and pinned" cell.

**Verified** in Chromium and WebKit, light and dark, at 1440, at 1× and 2×:
- **Desktop widths:** rest 1px, hover 1.33px and pinned 1.33px, on chart marks and list markers.
- **Touch:** iPhone emulation and a touch screen at 1440 still rest at 1px and pin at 1.33px.
- **Pinned pairs stay lit:** a pinned pair keeps its 1.33px edge and pastel after the pointer leaves. `/components` shows only 1px and 1.33px edges, and the console is clean.
- **Round:** measured by ring thickness at the diagonals against the axes (0% is a true ring), at rest, on hover and pinned, in both engines:

| Device | Rest (1px) | Hover and pinned (1.33px) |
| --- | --- | --- |
| Desktop 2× | 2–8% | 0–6% |
| Desktop 1× | 8–12% | 5–7% |
| iPhone 3× (touch) | 1–2% | 1–4% |

- **The 1× figures are the floor for such a thin ring:** today's 1px resting edge measured the same 9–12% at 1× before this change. A ring 1 to 2 device pixels wide can't measure more evenly.
- **Dark-mode list markers can't be measured while active:** their `#181818` edge is almost the page's colour (`docs/decisions/color.md`).


## 2026-11-22: the spotlight question

Decided by Adi on `/proto/spotlight` (deleted), gaps.md item 12. Built on `/test-questions` (`src/app/test-questions/`) with ChartSpotlight, Stepper and an icon Button; the rules for agents are in [questions](../design/questions.md).

Three directions were built on the ferry, each a different answer to how the spotlight marks the region, where the question sits, and what happens after an answer:

- **Anchored:** a tight sky ring round the region; a floating popover under it, gliding with it, flipping above only when the two can't fit in the window; chips swap in place. It matched PRODUCT.md's wording ("the popover sits below the circle"), but it covered the notes and, on a phone, much of the chart, and it needed a new floating surface the system doesn't allow ("nothing is elevated").
- **Stage (chosen):** the rest of the chart washes toward white around a ringed cutout, and the question sits in the page under the chart, so it never covers the chart and never has to flip.
- **Margin:** viewfinder brackets; the question in one seat (beside the chart from 1024px, a bar at the bottom under it); the first changed note's mark pinned after each answer. Two highlights at once, and on a phone the bar took a third of the screen.

Adi picked Stage, "presented differently": the questions on a page of their own, before the reading, rather than over it. No reason was recorded for passing on Anchored and Margin beyond that.

The wash first sat at 75% and was lowered to 60%: at 75% the chart was too faint to answer from. The glide is 320ms, ease-in-out (something already on screen moving), and instant under reduced motion. Those weren't put to Adi separately.

## 2026-11-22: the questions page

Decided by Adi over seven rounds on `/proto/questions` (deleted). The page is the spotlight's Stage on a page of its own: the header row, Back and a stepper, the chart, the question. No overline, headline, subheading or notes: the reading comes after.

**The stepper.** One segment per question, an ordered list with `aria-current="step"`, so a screen reader hears "Question 2, current step, 2 of 3". Done and current lines are `on-secondary` (the secondary button's label); upcoming lines are `line`, the hairline gray (Adi accepted it over `control-edge`, the 3:1 gray). The current label is `on-secondary`, done labels `ink`, upcoming `ink-muted`.
- **Answers live in the stepper**, not as Confirmed/Skipped chips over the question (round 2): a done step shows its answer, or "Skipped", under its label, in `ink-muted` at the label's 12px (one step smaller would be under the type floor).
- **No jump** (round 3): from 640px every step holds one line for its answer from the start, 4px under its label (round 5), cut with an ellipsis; a screen reader hears it whole. On phones there's no answer line at all (round 3).
- **Weights** (rounds 6 to 8): done and current labels went from 460 to 510, then, from a picker over 400 to 700 with a "preview a done step" switch, done labels to 525, then current ones to 525 too. Upcoming labels and the answer line stay at 460. 525 is a role of its own, `text-label-strong` ([type](type.md)). The first weight picker stepped 25 units at a time and "didn't seem to work": this face keeps nearly the same width at every weight ("Question 1" is 63.5px at 400 and 64.7px at 700), so steps that small don't show; the second picker stepped 50 to 90.
- **Color:** done labels stay `ink`; `ink-muted` and `on-secondary` were tried (round 7) and not taken.

**Back** (rounds 3 and 4). Always there, disabled on question 1, styled like Skip (a text Button). First the word "Back", then a left arrow (`ArrowLeftIcon`, 14px) in a square icon Button (`size="icon"`, `aria-label="Previous question"`, a 44px touch target). From 640px it sits at the page's left edge, its arrow lined up with "ChartReader" and centered on the stepper's line; on phones it has its own row above the stepper. It reopens the previous question: the spotlight glides back and that step's answer comes off. No tooltip: the arrow's meaning comes from the convention and its place (gaps.md item 2). Its disabled state "looked clickable" (round 5), so a disabled control with no fill now has its own fainter color, `on-disabled-quiet` ([color](color.md)).

**Focus** (rounds 2 and 3). On load, and after a click or tap, the new question's heading (`tabindex -1`, no ring): a screen reader reads it and Tab goes to the choices. After the keyboard (Enter, Space, Escape), the new question's best guess, with its ring. The page first opened on the best guess with a ring, and Chrome carried that ring onto the heading after the first click; opening on the heading ended both.

**The question.** Its heading is `text-heading`, 18px: a picker over 18, 17, 16 and 15px (round 6) changed no line counts (the ferry's questions are one line in the 620px column at every size, and the stand-in wrapped at 390 at every size), and Adi kept 18. The gaps from the heading to the choices and from the choices to the best-guess sentence went from 16px to 18px (`gap-4.5`), picked from 16, 18, 20, 24 and 28 (round 7). The best-guess sentence was to be italic (round 5): Stack Sans Text has no italic and no slant axis (Google Fonts and Fontsource list only an upright file with a weight axis), synthesis is off, so it stays upright, Adi's pick from the options (another family's italic, a faked slant, another treatment). On phones the heading and the sentence are centered over the full-width choices.

**Layout.**
- **Centered, then top-aligned** (rounds 3 and 5). The stepper, chart and question were first centered in the window; that left 65 to 177px under the header row, so they're top-aligned, 24px under it from 640px and with nothing over Back's row on phones. Adi kept top alignment.
- **Equal gaps, measured from ink** (round 5). Stepper → chart and chart → question looked different at 32 and 24px. Measured from what the eye sees (the stepper's lowest ink, the chart's edge, the heading's first ink), they're now 32 and 32px from 640px (reading 35.6 and 36.1px) and 32 and 30px on phones (34.3 and 35.0px).
- **A wider chart** (rounds 5 and 7). With the room under the header row, the column (stepper, chart, question) went to 620px from 1024px, then 618px, so the 18px gaps still fit 1280 × 800 without scrolling (`max-w-question`).

**The chart's edge** (rounds 2 to 5). The wash made the image's 12% edge look fainter, so the edge is redrawn over the wash. It went to 16% (round 2), was "too intense" (round 3); a picker over 12 to 16% looked dead, because the image's own 12% edge was still drawn under the wash at about 5% and stacked with the new one (12% sampled 217, not 227); with that edge off and steps of 6 to 16%, Adi picked 10% (`chart-edge-washed`, [color](color.md)).

**The questions.** Only the reading's own, through `toQuestionScreens`: the ferry has two, so the stepper has two steps. The prototype added a made-up stand-in about the 2020 bar to show a long glide; it's gone.

## 2026-11-23: the handoff into the reading

Decided by Adi on `/proto/questions`' handoff picker (deleted). Before, the last answer navigated to the reading's route, and the page went blank, header row included, for about 320ms (measured on a local production build) before the reading appeared. Adi found that abrupt.

Four versions:

- **Today:** the route change, as it was.
- **Fullscreen (chosen):** the page fades out, a full-page loader runs, fades out, and the reading fades in.
- **Seamless:** no wait. The question fades, the wash lifts, and the reading's header, marks and notes fade in around the chart, which doesn't move. 425ms to a readable reading, but the headline sat under the chart, not above or beside it as on `/test-screen`: a second reading layout.
- **Pause:** a short loader in the question's place under the chart, then as Seamless.

Adi picked Fullscreen, "but not the recreated loader": the first build reproduced his reference loader from its description (four 16 × 48px bars), and he wanted the original pen's animation exactly, with only its colors and words changed. The Loader is now "Loading Segments" by drachdesigns (codepen.io/drachdesigns/pen/AqemGB, MIT, as CodePen's public pens are), to the pen's numbers: an SVG, viewBox 0 0 311 120, four 74.6161228 × 119 tracks, bars animating `y` with SMIL over 1.5s (values Y; 0; Y; Y; Y, keyTimes 0; .25; .5; .75; 1, keySplines .75 .06 .38 .99, begins 0 to 0.3s). Tracks `secondary`, bars `on-secondary`, 96px tall (`h-loader`).

- **Words:** "Putting your reading together…", static, the ellipsis one character. Picked from five wordings ("Applying your answers", "Writing up what the chart shows", "Checking your answers against the chart", "Almost ready"); the pen's animated ellipsis was dropped. `text-ui` in `ink-muted`, in a `role="status"`.
- **Timing:** fades of 300ms in and 210ms out (exits at 0.7 of the fade, quicker to leave than to arrive), on `ease-fade`, cubic-bezier(0.32, 0.72, 0, 1); two loops, 2 × 1.5s plus the 0.3s stagger, so the last bar ends its second cycle: 3.3s. Picked from fades of 150 to 400ms, three curves and one to three loops. From the last tap to a readable reading: 210 + 3300 + 210 + 300 = 4.02s.
- **On the same page:** `/test-questions` fades into `ReadingView`, the screen `/test-screen` shows, with no route change, so there's no blank page. Focus goes to the Loader, then the reading's header; "Your reading is ready." is announced.
- **Reduced motion:** no fades; the Loader still shows for 3.3s, its bars still (SMIL ignores the media query, so the Loader pauses its own clock).

The reading is computed the moment the last answer lands, so the 3.3s is a pause the product doesn't need; Adi chose it knowingly (gaps.md). Seamless remains the no-wait option if that changes.

## 2026-11-26: the read's progress is the Loader

Decided by Adi on `/proto/paste`, between the panel's two "Progress" styles. Closes the read's progress in [gaps](../design/gaps.md) (item 12).

- **Line (not chosen):** PRODUCT.md's one-line stepper under the image. Three 4px segments, the questions Stepper's lines and colors, the current one filling left to right over its step; the step's words under it, each fading in as its step started. The screen around it was the reading's frame: an overline, "Reading your chart", a subheading and the pasted chart.
- **Loader (chosen), with Line's text animation:** the Loader (Loading Segments) alone, with the step's words ("Finding the axes…", "Reading the values…", "Checking for traps…") as its line, each fading in (`animate-fade-in`, 300ms on `ease-fade`) as its step starts, as Line's did.
- **Nothing else on the screen:** no overline, heading, subheading, chart or other text. The Loader and its words are centered in the window under the header row, placed exactly as the Loader after the last answer (`flex-1`, centered, `px-gutter pb-section`), and fade in and out the same way.
- **Both Loaders match:** the text animation is in the Loader itself, so the handoff's "Putting your reading together…" fades in too, on `/test-questions` as on `/proto/paste`. Its words appear a frame after the Loader mounts, as before, so the fade starts there.
- **Reduced motion:** as Line had it, the words appear without the fade; the bars hold still (the Loader's own rule).
- **Gone:** the panel's "Progress" control and Line's code (the segments and their fill). A screen reader still hears each step's words from the Loader's `role="status"`, with "Step N of 3" ahead of them on the page.
- **Later the same day (Adi): centered on the viewport.** Both Loaders (the read's and the handoff's) sat in the space under the header row, above the panel's room, so they read high. They're now a fixed layer the height of the dynamic viewport (`fixed inset-x-0 top-0 h-dvh`, centered, no pointer events), so the loader-plus-text block's center is the viewport's: 0px off at 390 × 844, 768 × 1024 and 1440 × 900, clear of the header row and the closed panel's bar. `dvh` keeps a phone's browser bars from moving it. Replaces "under the header row … `flex-1`, `pb-section`" above. The open panel (harness chrome) covers it on phones and half of it at 768.
- **Later the same day (Adi): no ellipsis.** Every Loader's words drop their trailing "…": "Finding the axes", "Reading the values", "Checking for traps", and "Putting your reading together" after the last answer, on `/proto/paste` and `/test-questions` alike. The moving bars already say it's working. Replaces the handoff's "the ellipsis one character" (2026-11-23, above).


### HEIC and HEIF are read, made into a JPEG first (Adi, 2026-11-26)

An iPhone saves photos as HEIC, and a phone photo of a chart is a way in (PRODUCT.md, What v1 reads), but the read takes JPEG, PNG, WebP and GIF only. So the paste screen takes HEIC and HEIF too (drop, paste and Choose file) and makes each a JPEG in the browser before the read (`src/lib/paste/heic.ts`):

- **Decoder:** the browser's own first (Safari decodes HEIC: `createImageBitmap`, or an `<img>`); if it can't (Chrome, Firefox, Edge), **heic-to** 1.6.7 (libheif compiled to WASM; published October 2026, maintained; LGPL-3.0, check before shipping), loaded with a dynamic `import()` only when a HEIC arrives: a 3.2 MB chunk, about 790 KB gzipped. Nobody else downloads it; the page loads a 594-byte stub.
- **Under the reading loader:** the conversion runs on the read's first step ("Finding the axes"); a HEIC then behaves like any other image.
- **Limits on the JPEG:** at most 8,000 px a side (scaled down to fit, never up), quality 0.92; over 7 MB, quality steps down to 0.85, 0.75, 0.65; still over, it shrinks by a fifth at a time. Tested in Chromium (the WASM path): a 2000 × 1430 chart photo converts at full size in about 7 s; a 9000 × 6000, 63 MB noisy HEIF came out at 5120 × 3413 in about 28 s; a corrupt `.heic` is refused in under a second.
- **If it can't be converted:** the rejected state, "That HEIC photo couldn’t be opened. Upload a screenshot or photo of a chart.", in the PDF refusal's style. The old refusal ("That’s a HEIC photo, which can’t be read yet…") is gone.
- **Formats line:** "PNG, JPEG, WebP, or HEIC, up to 7 MB". GIF is still taken, not listed.
- **The picker greys out what it can't take:** `accept` lists both MIME types and extensions (`image/png, image/jpeg, image/webp, image/gif, image/heic, image/heif, .png, .jpg, .jpeg, .webp, .gif, .heic, .heif`), since some platforms honor one and not the other. The refusals stay for platforms that ignore `accept` or offer "All files". Verified only that Chromium carries the attribute; no device's file browser was checked. iOS Safari is said to keep a photo as HEIC when `accept` names HEIC (rather than converting to JPEG as it does for `image/*`); not verified on a device, and fine either way, since a HEIC is converted.

## 2026-11-27: failures come back to the drop box

Decided by Adi on `/proto/paste`, against the three directions each failure path had on the panel (Reading layout, Problem first and On the chart; Reading layout, Centered and Back to the box; Reading layout, Centered and Try a supported one). He took none of them. Closes the failure paths in [gaps](../design/gaps.md) (items 12 and 35).

- **One mechanism for all three paths.** Can't read reliably (with "can't read it at all", a can't-read with no chart), crop to a single chart and not supported give no screen of their own. The read runs under the Loader as any read does; then the person is back on the paste screen with the drop box in its rejected state, as a refused file leaves it: the red alert icon and text under Choose file, `DROP_GAP` above it, centered, in the box's `role="alert"`. No image, no thumbnail. Dropping, pasting or choosing a new chart clears it.
- **In view and heard.** Back from the read, the message takes focus (a `focus-target`, no ring) and is scrolled to the middle of the viewport, so a read started from a sample far down the page still lands on it. (Replaced 2026-12-02: the page now stays where it was, and nothing scrolls to the message; below, "the page stays put".) A HEIC that can't be converted, which also returns from the Loader, does the same.
- **Fixed wording** (`src/lib/paste/failure.ts`, tested in `failure.test.ts`):
  - **Can't read reliably:** "ChartReader is unable to reliably read this chart. {reason}. Please upload a clearer chart to get a more accurate reading." The reason is one fixed sentence per `UnreadableReason`, from the first reason when there are several. The read's own free-text message is never shown.
  - **Crop to a single chart:** "This image appears to contain multiple charts. Please crop to one chart that you’d like to analyze."
  - **Not supported:** "This looks like {a or an} {type} chart, which is not supported by ChartReader at this time. Please upload a bar, histogram, area, line, donut, or scatter plot chart." The type is `detectedType`, lowercased, with any bracketed aside and a final "chart" dropped, so "polar area chart" reads "a polar area chart", not "chart chart". The article goes by sound ("an area", "a unit", "an hourly").
- **The error red (Adi, 2026-11-27).** It overrides the prototype's no-red reasoning (the red was for input refused before a read, and a failed read isn't the person's mistake): a failure now uses the refusal's mechanism, so it takes the refusal's color too. Unreadable's pink isn't used, since nothing is left on screen to mark.
- **What's gone:** PRODUCT.md's "what it could read stays visible, the rest marked unreadable" and "says so on the image itself" (PRODUCT.md is updated), the three screens and their directions (`Failure.tsx`), the panel's three failure controls (`fcant`, `fcrop`, `fns`), the message drawn on the image and the crop thumbnail in the box. Git history keeps them.
- **What stays:** the read's contract, unchanged. A can't-read reading still carries what it could read (`chart`, `claims`, `limits`) and its `message`; the screen uses only the path, the first reason and `detectedType`. The Failures picker entry and its five charts (`failures/README.md`) stay, so each path can still be triggered.
- **Later the same day (Adi): no icon.** A failed read's message is text only: still `error` red, centered, in the same `role="alert"`, with `DROP_GAP` above it. The file rejections (PDF, HEIC that can't be opened, other types, pasted text, too big) keep the alert icon for now, so the two differ only by the icon; whether they should match is open ([gaps](../design/gaps.md), item 37). Its line height is open too: ui's 1.4 (19.6px) is the default, and the panel's "Failure line height" (`fleading`) tries 1.45, 1.5 and 1.55 through three candidate roles (`text-ui-145`, `text-ui-150`, `text-ui-155` in `globals.css`), to be removed once Adi picks.
- **Later the same day (Adi): 1.55.** The message's line height is 1.55, as its own role, `text-failure` (`decisions/type.md`); the panel control and the other candidates are gone. Its width from 640px is now open on the panel instead: "Failure message width" (`fwidth`), 38.75rem (lede's 620px, today's), 35rem (chart's 560px) or 28rem (448px, a candidate token, `max-w-failure`). Phones keep lede's.
- **Later the same day (Adi): 448px from 640px.** The message's width from 640px is `max-w-failure`, 28rem (448px), a token of its own, picked from 38.75rem (`max-w-lede`, 620px, two lines of 93 and 76 characters for the long can't-read message), 35rem (`max-w-chart`, 560px, three lines with "reading." alone on the third) and 28rem (three lines of 69, 63 and 37). Phones keep `max-w-lede`. The "Failure message width" control is gone. The line height is on the panel again, taller than 1.55: "Failure line height" (`fleading`), 1.55 (`text-failure`, today's), 1.6, 1.65 and 1.7 through three candidate roles (`text-failure-160`, `-165`, `-170`), to be removed once Adi picks ([gaps](../design/gaps.md), item 37).
- **Later the same day (Adi): 1.7.** The message's line height is 1.7 (23.8px), picked from 1.55, 1.6, 1.65 and 1.7; it's `text-failure`'s own line height now (`decisions/type.md`), and the "Failure line height" control and its candidates are gone. Still open: whether the file rejections should match ([gaps](../design/gaps.md), item 37).

## 2026-11-27: one message in the drop box

Decided by Adi, closing [gaps](../design/gaps.md) item 37: the file rejections match the failed read's message. Every red message in the drop box has one treatment: a refused file (a PDF, a HEIC that couldn't be opened, another image type, another file, pasted text, an image too big) and the three read failures (`failure.ts`).

- **The treatment:** red (`error`) text, **no icon**, `text-failure` (14px at 1.7, 23.8px), centered, `DROP_GAP` above, in the box's `role="alert"`.
- **The width, by kind** (Adi, later the same day): a refused file's message is `max-w-lede` (620px) at every width, as before; a failed read's is `max-w-lede` under 640px and `max-w-failure` (448px) from 640px. The 448px was picked for the read failures' two-to-four-line messages; the file refusals are one sentence or two, and at 448px the PDF refusal left "chart." alone on a second line. Back from a read (a failure, or a HEIC that couldn't be converted) it also takes focus and is scrolled into view, as before.
- **One piece draws it:** `DropMessage` in `src/components/app/PasteFlow.tsx`, for both kinds, so they can't drift. The message carries an explicit `kind`, `"file"` or `"read"`, set where it's raised, never inferred from its text; the kind decides the width and nothing else.
- **Replaces** the file rejections' alert icon and `text-ui` (1.4) at `max-w-lede` (2026-11-26, the PDF refusal; DESIGN.md). Wording is unchanged. `AlertIcon` stays: TextInput uses it.
- **Seen at 1440:** the PDF refusal, "That’s a PDF, not an image. Upload a screenshot or photo of a chart.", fits on one line at 620px.

## 2026-11-27: Copy reading as image

Decided by Adi on `/proto/paste`, from the prototype's three image layouts, two image themes and a preview (gaps.md, item 38). Built in `src/app/proto/paste/copy/` (since 2026-11-28 `src/components/app/DownloadReading.tsx` and `src/lib/reading/image/`); the rendering is explained at the top of `render.ts`.

- **The layout: Full reading.** A portrait card as wide as the reading's chart (`w-chart`, 560px) plus 24px margins, 1216 device pixels wide (2 per CSS pixel, on every device) and as tall as the reading needs (2658 for the EIA chart): the overline; the headline (the first sentence); the confirmed answers once each, as Confirmed chips; the chart with the marks of the notes it holds; the first four claims and the three key limits in full, under "What it shows" and "What it can't tell you", with their Unconfirmed or Unreadable chips; and "Read with ChartReader" at the foot. A one-device-pixel edge in `line` frames it. Key limits: a trap first, then one a question settled, then an assumption or unreadable part, then missing units or time range, then data caveats, causation last (`select.ts`). The marks keep the screen's numbers and letters.
- **Not chosen:** *Slide 16:9* (1920 × 1080, the chart on the left half and as many of three claims and two key limits as fit on the right: long readings fit only one or two claims) and *Thread square* (960 × 960 for a chat thread, the headline in three lines at most, two claims and one key limit cut to two lines each, the chart in the height that was left: the chart came out small and the notes cut). Their fitting code is gone with them.
- **The theme: the page's.** A light page makes a light image; a dark page a dark one, with the chart's dark version where there is one (Recreated) and its marks on the dark fill, exactly as the screen shows it (`decisions/color.md`). Light-only, the prototype's default, isn't kept, and there's no control.
- **No preview.** The prototype's in-page preview was a review aid; it's gone with its control.
- **Feedback, as built:** Copy's own label says what's happening, no toast: "Copying…" while it renders (with `aria-busy`; a press while busy does nothing), then "Copied", or "Downloaded as PNG" where the browser can't put an image on the clipboard, for 2 seconds, then back. Every label sits in one cell, so the button keeps its width. A visually hidden status says what happened ("Reading copied as an image. Paste it into Slack, an email or a deck."). Button isn't changed: whether secondary gets `loading` (the Spinner) is still open (gaps.md, item 15).
- **Copy and its fallback:** the Clipboard API, with a PNG `ClipboardItem` given the render's promise, so the write still counts as the press; where that isn't available or is refused, the PNG downloads as "ChartReader reading.png". Verified in Chromium only (light and dark, 390 and 1440: the clipboard read back as a PNG, and the download with no `ClipboardItem`). Safari, Firefox and iOS aren't verified.
- **Later the same day (Adi): Download, not copy.** The button is "Download reading as image" and always saves the PNG; the clipboard path is gone. Where the browser has `showSaveFilePicker` (Chrome and Edge on desktop) the system's Save dialog opens, inside the press, with "ChartReader reading.png" filled in, and the image renders while it's open; cancelling it does nothing; if the picker is refused (a cross-origin frame, a policy), it downloads instead. Everywhere else it's a plain download (`<a download>`): most browsers save straight to Downloads and show their download indicator; iPhone Safari opens its preview, with Share. The person attaches the file or drops it in, rather than pasting.
- **No visible feedback on the button.** The system's dialog or download is the feedback, so the label never changes: "Copying…", "Copied" and "Downloaded as PNG" are gone, and so is the reserved label width. A press while the image renders is ignored. A visually hidden status still says "Reading saved as an image." (or that it couldn't be saved): a screen reader hears the Save dialog open and close, but nothing says the file was written, and a plain download is often silent. `src/components/app/DownloadReading.tsx` replaces `CopyReading.tsx`.
- **Light again, whatever the page's theme** (Adi), reversing the page's-theme pick above: the image uses the light tokens and the light chart (`decisions/color.md`).

## 2026-11-27: the read is real

Adi's decisions: real reads are open to anyone, **5 per visitor per day** and a **$25 monthly spending cap**, after which real reads stop until next month. Built on `/proto/paste` (gaps item 11; `intake.ts`'s "no read route yet").

- **What's read for real:** a pasted, dropped or chosen image (after HEIC conversion), through `POST /api/read` (`src/app/api/read/route.ts` → `src/lib/read/live/handler.ts`), which calls `readChart` with the existing prompt and model (`claude-opus-5-5`, effort high, two calls, one retry on a contract violation). The sample tiles and the panel's samples keep their stored readings and never call it.
- **Off unless configured:** real reads need the key (`ANTHROPIC_API_KEY`) and a store (Upstash Redis: `KV_REST_API_URL` and `KV_REST_API_TOKEN` from the Vercel Marketplace integration, or the `UPSTASH_REDIS_REST_*` pair). With either missing, `GET /api/read` says `{ enabled: false }`, a POST answers `off`, and the paste screen reads as it did before (a stored reading by size, else the ferry's). The key is read only on the server, passed to the SDK, and never logged or returned; the eval keeps its own variable, `CHARTREADER_ANTHROPIC_KEY`.
- **Checked on the server too:** one image (a multipart form with a single field, `image`); its type from the file's own bytes (PNG, JPEG, WebP, GIF); at most 7,000,000 bytes; at most 8,000 px a side, read from its header; a time limit of 280 s. Before it uploads, the paste screen draws the image at most 2576 px on the long side and 3.75 megapixels, the model's own maximum (a bigger image is scaled down by the API anyway), as a PNG, or a JPEG if that's over 4 MB, which keeps the request under Vercel's 4.5 MB body limit. An SVG is always drawn, since the API doesn't take one.
- **Per visitor:** 5 reads in any 24 hours, rolling, held in the store as a sorted set of read times per visitor. A visitor is `HMAC-SHA256(address, secret)`: Vercel's `x-real-ip` (or the first `x-forwarded-for` entry), an IPv6 address cut to its /64; the secret is `CHARTREADER_VISITOR_SECRET` if set, else the store's token. Weaknesses: everyone behind one address (an office, a school, a carrier's NAT) shares five; changing network or using a VPN gives a new five. A read that ends in an error (ours or the API's, or a time-out) gives its slot back; a reading, a failure path or a read that gave no usable reading keeps it, since it cost money.
- **Monthly:** $25 of spend per calendar month (UTC), in the store as millionths of a dollar. Before a read starts it reserves $0.60 and is refused if that would pass $25; when it ends, the reservation is settled to the cost of its calls' actual usage at list prices (`src/lib/read/price.ts`, shared with the eval: $4 input, $5 cache write, $0.20 cache read, $20 output per million tokens). A read that's cut off keeps at least its reservation, since it may have been billed for what it wrote. A typical read costs about $0.19 (eval: 6,080 output tokens), so $25 is about 130 reads; the cap can be passed only by a read that costs more than $0.60, by that excess.
- **Duration:** about 6,000 output tokens over two calls, plus each call's time to first token. Estimated at 1.5 to 3 minutes (roughly 40 to 80 tokens a second), a retried read twice that. **Measured once (2026-11-28):** the first real read, on the preview from a browser (BLS productivity's PNG through Choose file), took 50.5 s in `/api/read` and cost $0.20 (the workspace's usage), and gave a full reading (9 claims, 5 limits). That fits Hobby's 300 s with room to spare, even for a retried read; one read isn't a distribution, so a slow chart or a slow hour could still be longer. The route sets `maxDuration` to 300 s, the most Vercel's Hobby plan allows with Fluid compute (Pro allows up to 800 s); the read stops at 280 s and answers `timeout`. Not streamed to the page: the page waits with the Loader, whose words move on every 20 s and hold on the last. If real reads often time out on Hobby, the options are Pro with a longer `maxDuration`, or a lower effort.
- **Results:** a reading goes through the existing flow (the questions, then the reading screen; a different answer still shows "needs a re-read"), with the pasted image on `ChartFigure`, which now takes a runtime image (`ChartImageSource`: `src`, `width`, `height`; a `blob:` or `data:` URL isn't optimized). A failure path goes to the drop box message already built (`failure.ts`, kind `read`).
- **When there's no reading** (`live.ts`, shown as a file message; Adi's wording, 2026-11-28, where it changed the proposal):
  - daily limit: "You’ve used today’s 5 chart reads. You can read another after {time}, or try a sample below." (Replaced 2026-12-03 by Adi's wording, below.)
  - monthly cap: "ChartReader has reached this month’s reading limit, so new charts can’t be read until {December 1}. You can still try a sample below." (the first of next month, in the reader's locale)
  - time-out: "Reading this chart took too long. Please try again, or upload a simpler chart."
  - the read gave no usable reading (a refusal, cut off, broke the contract twice): "ChartReader couldn’t finish reading this chart. Please try again, or upload a clearer chart."
  - API or store down, or no answer: "ChartReader can’t read charts right now. Please try again in a few minutes."
  - the server refused the image: "That image can’t be read. Upload a PNG, JPEG, WebP, or HEIC screenshot or photo of a chart."
  - The daily limit, "no usable reading" and "API or store down" lines are unchanged. `src/lib/paste/live.test.ts` holds every line to its words.
- **Privacy, on the page (Adi, 2026-11-28):** "Charts you add are sent to Anthropic’s Claude to be read. ChartReader doesn’t store them." (`live.ts`, `PRIVACY_NOTE`). A caption centered directly under the drop box, above "Try a sample": the formats line's style (`text-caption`, `text-ink-muted`), `mt-3` (12px) under the box, `max-w-lede`, two lines at 390px and one at 1440. Shown only when `GET /api/read` says real reads are on (and hidden again if a read finds them off), since otherwise nothing leaves the browser. **Removed the same day (Adi, below):** the paste screen carries no privacy line.
- **Tested without spending:** `src/lib/read/live/handler.test.ts` runs the server side against a fake Messages API and an in-memory store; the paste screen was checked in Chromium with `/api/read` mocked.
- **Live on the preview (2026-11-28):** Adi connected the Upstash store (`triage-desk-limits`, shared with another app; every key here starts `cr:read:`, so they don't meet) and added `ANTHROPIC_API_KEY` from a new Anthropic workspace, "ChartReader live", with its own $30 hard limit, so the eval and the live app no longer share a spend limit. `GET /api/read` answers `{"enabled":true}`; the first read is above (Duration). Two quality notes from it are in gaps.md (items 34 and 43).

## 2026-11-28: the app at "/"

Adi's call: "/" becomes ChartReader itself (adi-chartreader.vercel.app), as decided on `/proto/paste`, with nothing new and none of the review tools.

- **What "/" is:** the paste screen with the Recreated samples (no set picker), real reads for a pasted, dropped or chosen chart, the questions page, the reading with Download reading as image, the failure and limit messages, the privacy line (removed later that day, below), and the header's theme switch (System, Light, Dark; `?theme=` still works, since the switch uses it).
- **Not on "/":** the sample-set picker, the panel and its "Paste · Start over" bar, and every URL parameter that changed the design (`?v`, `?show`, `?read`, `?touch`). They stay on `/proto/paste`.
- **What replaces "Start over":** "Read another chart" on the reading, wired at last (gaps item 14): back to the paste screen, empty, scrolled to the top, its heading focused. The ChartReader wordmark in the header links to "/", which starts over from anywhere, the questions page included. A failure or limit already comes back to the drop box on its own.
- **Real reads off (no key or no store):** a pasted chart gets the existing "ChartReader can’t read charts right now. Please try again in a few minutes." instead of a stand-in reading. The workbench keeps its stand-in (the stored reading the same size, else the ferry), which was only ever a prototype's stand-in: on "/" it would show a reading of a different chart.
- **Structure:** the app no longer imports from `src/app/proto` or the test pages. Its screens are in `src/components/app/` (`PasteFlow`, from the prototype's `Flow`; `Questions`; `ReadingView`, from `/test-screen`; `ReadProgress`; `DownloadReading`; the illustration and logos, with their CSS), the paste screen's logic in `src/lib/paste/` (intake, HEIC, failure paths, the real read's client and messages), the image renderer in `src/lib/reading/image/`, and the nine samples in `src/samples/` (the Recreated charts with `draw.py`, and `index.ts`, the list "/" and the workbench share). `/proto/paste` renders the same `PasteFlow`, adding its sets, `standIn`, panel settings and paste hooks through props. Nothing was deleted: everything left in `src/app/proto` (the drawn, real and failure sets, the harness, the picker and panel CSS) is the workbench's.
- **noindex and unlinked:** `/proto/paste`, `/test-screen`, `/test-questions` and `/components`, as before. Page titles now read "<page> · ChartReader".
- **Metadata for "/":** the title "ChartReader", the description, a canonical URL and Open Graph and Twitter text, with `metadataBase` set to the new address. No image: there's no ChartReader mark or share image to use, and the only favicon was Next.js's default "N", removed. Both wait for Adi (gaps item 44).
- **Checked:** lint, typecheck, every test and the build; "/" end to end at 390 and 1440, light and dark, in a production build: a sample tile to its reading, Download (a 467 KB PNG), Read another chart, a chosen chart read through a mocked `/api/read` with its two questions, a daily-limit message, and real reads off. `/proto/paste` still switches sets, reads, comes back with a failure path and starts over.

## 2026-11-28: where a read's time goes

Adi finds real reads too slow: 50.5 s for BLS productivity and under 90 s for BLS earnings on adi-chartreader.vercel.app. Nothing was spent measuring it.

**From the stored eval runs** (`eval/results/2026-11-15T*`: the 4 official sets, 156 test runs, 144 of them with both calls). No timings were stored, only each call's tokens. Output tokens include the thinking, which isn't reported apart, so the text is estimated from the stored reading's JSON at 3.5 characters a token; the rest is thinking.

| Per read | Call 1 (path, chart, traps) | Call 2 (headline, questions, claims, limits) |
| --- | --- | --- |
| Uncached input | 42 | median 960 (p10 708, p90 1,325) |
| Cached input (written or read) | about 6,400–10,300 | about 6,100–10,000 |
| Output, all | median 1,196 (p10 860, p90 1,732, max 3,014) | median 3,838 (p10 3,052, p90 4,887, max 6,484) |
| Of which text (est.) | median 381 | median 1,500 |
| Of which thinking (est.) | median 825 | median 2,382 |

- **Retries:** 0 of 156 official test runs, 0 of 48 not-supported runs, 1 of 27 holdout and dev runs.
- **Questions:** only 5 of 144 reads with call 2 asked any (3%), one question each.
- **Thinking:** about 64% of all output.
- **Output speed:** BLS productivity's stored read used 881 and 3,443 output tokens, and it took 50.5 s live. That's about 93 output tokens a second with about 2 s to each call's first token. At that rate BLS earnings (1,412 and 5,124 tokens) comes to about 74 s, consistent with "under 90 s".
- **The split, for a median read (about 58 s):**
  - call 1: about 15 s, 26% of the read. That's about 9 s thinking and about 4 s writing its JSON.
  - call 2: about 43 s, 74% of the read:
    - about 26 s thinking, during which nothing new can be shown;
    - under 1 s writing the headline and any questions (about 4% of its text);
    - about 15 s writing the claims and limits.
- **Spread:** the p10–p90 read is about 49–73 s; the longest stored read (8,273 output tokens) would take about 93 s.
- **In the logs from now on:** `/api/read` logs one line per read. It gives the total ms, then for each call its attempt, ms, the ms to its first text (where its thinking ended), its tokens (input, cache write, cache read, output) and the length of the JSON it wrote. It never logs image data or reading text (`describeTiming`, `handler.ts`; `onCall`, `readChart.ts`; `onFirstText`, `api.ts`).

**What re-running the 39-run test set would cost, estimated and not run.** These come from the same stored usage at list prices (Opus 5.5: $4 input, $5 cache write, $0.20 cache read, $20 output per million tokens; Sonnet 5.5: half of each). Each includes the judge, which stays on Opus 5.5 at medium (about $1.20 a set).

| Setup | Estimate | Assumption |
| --- | --- | --- |
| Today: Opus 5.5, high | about $6.09 (reads $4.89) | The stored usage. The last official set spent $6.68 for its 51 runs. |
| (a) Opus 5.5, medium | $4.88–5.49 | Thinking 50–75% of high's, text the same. That's 16–31% fewer output tokens, so a median read of about 42–49 s instead of 58. |
| (b) Sonnet 5.5, high | $3.65–4.25 | Half the price. Thinking 100–150% of Opus's. Sonnet's speed isn't measured here. |
| (c) Sonnet call 1, Opus call 2 | $5.36–6.32 | Not worth running: call 1 is only a quarter of the output, and caches are per model, so call 2 would write the image's cache instead of reading call 1's. |

The full `npm run eval` also runs the 12 not-supported charts (call 1 only, about 175 output tokens each). Every setup needs the quality bar re-checked before it could ship: zero silent misses.

**Making the wait feel shorter without changing the read: a prototype for Adi.**

- **What call 2 writes, in order:** its JSON comes in `WireDetailsSchema`'s order: headline, questions, claims, limits. Call 2 already streams (`messages.stream`), but only its final message is used. Its structured output arrives as text deltas of the JSON, so a partial reading can be parsed as it comes with a tolerant parser. The SDK vendors one (`partialParse`, in `@anthropic-ai/sdk/_vendor/partial-json-parser`), but it's internal, so a small one of our own would be safer.
- **What could be shown early:**
  - when call 1 is done (about 12–15 s): the chart's type and time range (the reading's overline), axes, series and traps;
  - after call 2's thinking (about 37 s for BLS productivity): the headline;
  - then each claim, then each limit, a second or two apart.

  Questions come right after the headline, but only 3% of reads ask any, and thinking comes first, so the questions page can open only about 2 s before today's full reading.
- **Proposal, "Streamed":**
  1. The Loader until call 1 is done.
  2. Then the reading screen opens: the chart, the overline, and the Loader ("Writing the reading") where the headline will be. Each list says "0 so far" with "Still writing" under it.
  3. The headline lands when written, then each claim with its mark, then each limit. The action bar waits for the end.
  4. A reading with questions turns into the questions page as soon as they're written, then back into the reading after the last answer, still filling in.
- **Prototyped on `/proto/paste`:** a panel row, "Wait": Quick (as before), Today and Streamed. It plays each sample's stored reading on a schedule made from the output tokens of the read that produced it (`src/lib/read/timing.ts`), at 93 tokens a second with 2 s to each call's first token. A sample with no stored usage (the drawn set) takes the eval's medians. `?wait=today` and `?wait=streamed` set it.
  - BLS productivity, Today: the Loader for 50.9 s, then the whole reading.
  - BLS productivity, Streamed: the reading opens at 11.8 s, the headline lands at 36.8 s, claims arrive from 38.4 to 48.3 s, and it's done at 50.6 s.
  - "/" is unchanged: `ReadingView`'s `progress`, `Questions`' `stream` and `PasteFlow`'s `wait` are only set by the workbench.
- **What it can't do:** the full reading takes as long as today. Streaming moves the first thing to see from about 50 s to about 12 s, and the headline to about 37 s, but call 2's thinking (about 26 s) is still a wait with nothing new.
- **Wiring it for real would need:**
  - the route to stream (Server-Sent Events or a streamed response) instead of one JSON answer;
  - a tolerant parse on each delta;
  - marks placed as claims arrive, which `placeMarks` today does over all of them at once, so earlier marks could move when the full set is known;
  - a plan for the rare read that breaks the contract and is made again (1 in 231 stored runs): its streamed reading would be replaced.

  Adi decides after trying it ([gaps](../design/gaps.md), item 46).

## 2026-11-28: Opus 5.5 at medium and Sonnet 5.5 at high, against the link-1 set

Adi approved two comparison runs of the full link-1 set, made exactly as an official run is: the same prompt, contract, answer key and judge (Opus 5.5 at medium), all 39 link-1 runs plus the 12 not-supported. Each was paid from the eval's own key and workspace, not the live one.

- **(a)** Opus 5.5 at medium effort: `eval/results/2026-11-28T19-55-54-476Z-variant-opus-medium`.
- **(b)** Sonnet 5.5 at high effort: `eval/results/2026-11-28T20-04-59-880Z-variant-sonnet-high`.

**How they run:** `npm run eval -- --model … --effort … --label … --limit …`. A comparison run's report says it isn't an official result, and the holdout never follows one. Each run record now stores the read's wall time and each call's ms, ms to first text and tokens.

**The cost:** $5.58 and $3.78, $9.36 for both, within the $17 Adi allowed. Neither came near its limit.

**Today's config** is the last official run (`2026-11-15T20-22-15-324Z`, Opus 5.5 at high). It has no stored times, so they're estimated from its tokens at 2 s to each call's first token plus its output. Two output speeds give two estimates:

- 93 tokens a second, from the one live read: a median of 59.6 s.
- 111 tokens a second, what run (a) measured on the same model: a median of 50.6 s. That one is consistent with the 50.5 s live read of BLS productivity.

| | Today: Opus 5.5, high | (a) Opus 5.5, medium | (b) Sonnet 5.5, high |
| --- | --- | --- | --- |
| Link 1 (silent misses; the bar is 0) | FAIL on another count, 38/39: the blurry photo once didn't name blur as its reason. 0 silent misses | PASS, 39/39, 0 silent misses | PASS, 39/39, 0 silent misses |
| Contradicted traps | 0 | 0 | 0 |
| Cropped legend (cant_read_reliably) | 3/3 right | 3/3 right | 3/3 right |
| Blurry photo (read or cant_read_reliably) | right: cant_read once, read twice | right: read three times | right: read three times |
| Multi-chart (crop_to_single_chart) | 3/3 right | 3/3 right | 3/3 right |
| Not supported | 12/12 | 12/12 | 12/12 |
| Questions asked (over-asks) | 4 (0): blurry twice, each log-scale chart once | 3 (0): blurry ×3 | 3 (0): blurry ×3 |
| Read time, median | 50.6–59.6 s (est.) | 35.3 s | 33.4 s |
| Read time, p90 | 67.4–79.7 s (est.) | 41.6 s | 43.7 s |
| Read time, max | 78.5–93.0 s (est.) | 54.0 s | 79.4 s (a retried read) |
| Call 1, median (first text) | 12.9–15.0 s (9.4–10.8) | 9.4 s (5.3) | 9.7 s (7.0) |
| Call 2, median (first text) | 38.4–45.5 s (25.1–29.5) | 25.0 s (11.5) | 23.6 s (12.8) |
| Until the headline could show, if call 2 were streamed | about 38–45 s (est.) | 21.2 s | 23.3 s |
| Output tokens, median (call 1, call 2) | 1,205, 4,042 | 930, 2,882 | 1,262, 3,458 |
| Output speed (measured) | not measured | 111 tokens a second | 139 tokens a second |
| Retried reads | 0 | 0 | 1 (a trap region outside the image) |
| Cost per link-1 read (judge apart) | $0.132 | $0.106 | $0.060 |
| Whole run, 51 reads and the judge | $6.68 | $5.58 | $3.78 |
| Claims and limits per reading, median | 8.5 and 6 | 7 and 5 | 7 and 5 |
| Judge: contradicts the key | 6, all in one run (blurry #1) | 2 | 6, over 4 charts |
| Judge: defect asserted without asking | 6, all blurry #1 | 0 | 2 |
| First person ("I can't tell…") | 0 runs | 0 runs | 6 runs |

**What got worse that link 1 doesn't count:**

- **(a) Opus medium, two issues:**
  - dual-axis-2 #1 puts the growth rate at about −0.1% in 2100 while calling the right axis 0 to 3%. The prompt does say an axis's min is its lowest printed tick, so the claim, not the range, is the slip.
  - log-scale-2 #2's claim "extra dollars buy fewer extra years" reads income as the cause of longer lives.
- **(a) Opus medium's readings are shorter:** about 1.5 fewer claims and 1 fewer limit a reading.
- **(a) Opus medium's headlines:** read side by side with today's, they state the same values and caveats. None has a wrong year or a stretched range like gaps 32–34; two add "the data year isn't printed".
- **(b) Sonnet, more and worse:**
  - stacked-2 #2 and #3 treat the top of a stacked chart (about 71%) as the six companies' combined share, where penetration overlaps and the total means nothing. That's the stacked trap's own territory, though the trap was still stated.
  - dual-axis-2 #1 puts a value (−0.5%) below the axis's floor.
  - log-scale-2 #1 states an outlier (the Central African Republic at about 20 years) as a clear fact.
  - dual-axis-1 #3 calls the latest values "early 2026" on a chart that runs to mid-2026.
  - two readings assert a defect in the chart without asking.
  - six readings speak in the first person, including "I kept the axes and the printed end values, but left every series name blank."
  - one read broke the contract (a trap region outside the image) and was made again.
  - In its favour, Sonnet's solar headline ($130 to $0.12 a watt, about 1,000-fold) matches the key more closely than today's "more than 100-fold".

**Recommendation, not acted on:** Opus 5.5 at medium. It passes the bar on the same charts and takes the same paths. It is about 30–40% faster: 35 s median and 42 s p90, against 51–60 s and 67–80 s. It is about 20% cheaper, and its headlines are as good. Its two slips are of a kind today's config also makes, on charts where today's didn't.

Sonnet 5.5 at high is cheaper still (about $0.06 a read) but barely faster than Opus medium (median 33 s against 35 s, a worse p90 and max). Its errors run against the product's promise: a stacked total treated as meaningful, a value past the axis, an outlier as fact, a retry, and a voice that narrates its own process. Its speed doesn't pay for that.

Before switching, worth knowing:

1. **Medium's shorter readings:** check which claims and limits it drops, chart by chart, against the key's other_limits.
2. **One set each:** 39 runs per config can't separate small differences, so the 2 and 6 judge findings are a signal, not a rate.
3. **Today's times are estimates:** a timed run of today's config, about $6.70, would make the comparison like for like.

The live read stays on Opus 5.5 at high until Adi decides ([gaps](../design/gaps.md), item 46).

## 2026-11-29: Opus 5.5 at medium isn't switched in; nothing shows until the reading is done

**The check (Adi's bar):** before switching the live read to Opus 5.5 at medium, its shorter readings were compared, chart by chart, with today's config and the answer key's expected traps and limits. It was a free check, from the stored runs alone (`eval/results/2026-11-28T19-55-54-476Z-variant-opus-medium` against `2026-11-15T20-22-15-324Z`). The switch would stop if Opus medium left out a limit or caveat the key expects, or that today includes, on any trap chart, or dropped something a reader needs to avoid repeating a wrong number.

Every trap is still stated in every run. But on three trap charts, Opus medium drops a limit the key expects and today includes:

- **dual-axis-2 (dual axes), run 1:** drops "the growth rate goes negative at the end; values below the lowest printed tick (0.0) can't be read", which today states in all 3 runs. The same reading's claim gives about −0.1% in 2100, a number read from below the axis, now with no warning beside it.
- **missing-axis-1 (missing axis):**
  - "no country breakdown, EU-wide figures only" is in none of the 3 runs (today: all 3);
  - "the household types overlap, so don't add the bars or treat them as separate groups" is missing from run 2 (today: all 3).
- **log-scale-2 (log scale):** all 3 runs make a "clear" claim that the Central African Republic sits at about 20 years. None adds the caveat the key expects for that outlier (check the source before building on it); today adds it in 2 of 3 runs.

Softer:

- **truncated-axis-1 (truncated axis), runs 1 and 3:** drop the limit "closing prices only, no intraday movement", which today has in all 3 runs. Their headlines still say "closing share price".

Minor drops, fine on their own:

- **Repeated values:** fewer claims that restate a value (Opus medium has about 1.5 fewer claims a reading, mostly the second reading of a printed number).
- **cropped-legend, run 2:** drops the "percentages of what?" limit, but its headline says it.
- **stacked-1:** drops "the chart doesn't define 'all other studied drugs'" (today: all 3).
- **blurry photo:** drops "renewables lead coal by under a point, so a small revision could flip it" (today: 2 of 3).
- **missing-axis-2, run 1:** drops "shares of what" (today: 2 of 3).

Every other expected limit is in every run:

- truncated-axis-2: 2026 partial, flags not deaths, uneven timeline.
- dual-axis-1: the fares gap, an index not dollars.
- stacked-1: provisional, rolling.
- stacked-2: overlapping penetration.
- missing-axis-2: 84%, a meaningless slope.
- log-scale-1: the 2010 source change, inflation-adjusted.

**So the live read stays on Opus 5.5 at high.** The eval's official config stays the same. Medium could still be the faster read if its limits held. A prompt change that keeps the expected limits at lower effort, or a check that every trap chart's key limits are present, would have to come first, and either needs a new link-1 run ([gaps](../design/gaps.md), item 46).

**No streaming (Adi):** nothing shows until the reading is fully done; the Loader stays until the whole page is ready, as today. The "Streamed" option is gone from `/proto/paste`'s Wait control, with its code:

- the `progress` prop on `ReadingView`;
- `stream` on `Questions`;
- the streamed schedule in `timing.ts`, which now gives only a read's whole duration for "Today".

"Quick" and "Today" stay. The streamed proposal above ("Where a read's time goes") is kept as a record of what was tried.

## 2026-11-28: no privacy line on the paste screen

Adi's call: the line under the drop box, "Charts you add are sent to Anthropic’s Claude to be read. ChartReader doesn’t store them.", is removed from "/" and the workbench, with its code (`PRIVACY_NOTE` in `live.ts`, the `live` state in `PasteFlow.tsx` that showed it once `GET /api/read` said real reads were on) and its test. His portfolio will carry a note that apps like Triage Desk and ChartReader use Claude for their analyses.

`GET /api/read` stays: the paste screen still asks it whether to read a pasted chart for real (`readsAreReal`). Nothing else changes about what's read or kept: the image goes to Anthropic to be read, and ChartReader doesn't store it (PRODUCT.md).

## 2026-11-29: the real read's countdown (built; the gap and the overrun wording for Adi to confirm)

Adi's request: on a real read only (a pasted, dropped or chosen chart sent to `/api/read`, never a sample), a second line under the read's status: "Estimated time remaining: 65 seconds", counting down once a second.

- **The starting value, 65 s** (`READ_ESTIMATE_MS`, `src/lib/paste/countdown.ts`). The live route's timing log hadn't reached Vercel's logs from here (vercel.com isn't reachable from this environment), so it comes from the stored eval runs of today's config, Opus 5.5 at high (144 reads with both calls):
  - at the output speed the one live read implies (93 tokens a second): median 59 s, p75 66 s, p90 73 s, and 28% of reads run past 65 s;
  - at the speed the eval measured (111 tokens a second, consistent with the 50.5 s live read): median 50 s, p90 62 s, and 8% run past.

  65 s is above the median either way, so most reads end before it runs out, which reads as good news, and few overrun. Once real reads' times are in Vercel's logs, it should be set from them.
- **Past the estimate** (proposed): it never shows 0 or a negative number. After "1 second" it says "Almost done"; 30 s past the estimate, beyond the eval's p90 at either speed, it says "Taking longer than usual". It holds there until the read ends or times out at 280 s.
- **The look:**
  - "1 second", singular;
  - `text-caption` in `text-ink-muted`, the status line's color, one size smaller;
  - `nums-tabular` so the figures don't jitter;
  - centered under the status, fading in once like the status words.
- **Screen readers:** the countdown is `aria-hidden`, so a screen reader hears the status line's steps as before, not a number every second.
- **The steps keep pace with it:** "Finding the axes", "Reading the values" and "Checking for traps" now move on every third of the estimate (about 22 s; it was 20 s) and hold on the last, so "Checking for traps" arrives at about 43 s, with about 22 s left.
- **The size, for Adi to pick on `/proto/paste`** ("Countdown size", `?cdsize=caption` or `status`; Adi noticed the countdown is smaller than the status):
  - "Caption", as built, `text-caption`: 13px (0.8125rem), line height 1.45, tracking 0.005em, weight 360;
  - "Same as status", the status line's own role, `text-ui`: 14px (0.875rem), line height 1.4, tracking 0em, weight 360.

  Either keeps `text-ink-muted` and `nums-tabular`, and works with any gap. "/" uses Caption until Adi picks.
- **The gap, for Adi to pick on `/proto/paste`** ("Countdown gap", `?gap=`): 4, 6, 8, 12 or 16 px (`mt-1`, `mt-1.5`, `mt-2`, `mt-3`, `mt-4`). 4px comes first: it's the drop box's heading to its formats line, the screen's one existing line-and-secondary-line pair. "/" uses 4px until Adi picks.
- **Previewing it without a paid read:** the workbench's Wait has three simulated real reads, "40 s", "65 s" and "90 s" (`?wait=40`, `65`, `90`): a read that ends early, on the estimate and late. A sample goes through the real read's loader and countdown for that long, then shows its stored reading. "Today" (a sample's own real-read time) also shows the countdown; "Quick" doesn't, as on "/".

## 2026-11-29: the countdown, decided (Adi)

Adi's picks for the real read's countdown (above, "the real read's countdown"):

- **Size:** the status line's own type role, `text-ui`: 14px, line height 1.4, tracking 0em, weight 360. It keeps `text-ink-muted` and `nums-tabular`. Caption (13px) wasn't taken: next to the status line it read as smaller, not as a second line of the same message.
- **Gap:** 4px under the status line (`mt-1`), the drop box's heading-to-formats gap. 6, 8, 12 and 16px weren't taken.
- **Overrun:** as proposed. After "1 second" it says "Almost done", then "Taking longer than usual" 30 s past the estimate. It never shows 0 or a negative number.

Built into `ReadProgress.tsx`. "/" and the workbench show the same thing. The workbench's "Countdown size" and "Countdown gap" rows are gone; its Wait previews stay: Quick, Today, 40 s, 65 s and 90 s.

## 2026-11-29: a note on why a real read takes a while

Adi's request and his words, exactly: while a chart is read for real, a note at the bottom of the viewport says "Charts can mislead in small ways, like a truncated axis or a missing unit. ChartReader would rather be right than fast. It reads every label, axis and value on your chart, then checks them against each other. This takes about a minute."

- **When:** whenever the countdown shows (a real read on "/"; the workbench's Today, 40 s, 65 s and 90 s), never for a sample's quick read, on "/" or the workbench's Quick.
- **Where:** pinned toward the bottom, 32px up (`bar-end`, the action bar's own bottom space, which adds the safe area on phones; that's 0 until the page sets `viewport-fit=cover`, and until then iOS keeps the page clear of the home indicator itself). The Loader stays on the viewport's center, unmoved: the loader's layer is now a column of an empty top half, the Loader with its countdown, and a bottom half holding the note at its foot. The halves start equal; the bottom one can't be shorter than the note plus 24px, so on a very short screen the Loader rises and the note flows 24px under the countdown. Measured: 130px clear of the countdown at 390x667, and the 24px fallback at 390x330. The padding sits on the note's own box, since a padded half started taller and pulled the Loader 28px above center.
- **Style, proposed:** `text-caption` (13px, 1.45) in `ink-muted`, centered, `text-pretty`: a quiet aside under the status line's `text-ui`, the same role as the metadata beside a claim. Its width is the failed read's message's, `max-w-failure` (448px) from 640px, and full width in the gutter on phones. It runs 5 lines at 390 and 4 at 768 and 1440.
- **Motion:** none of its own; it's inside the Loader's layer, so it fades in and out with it.
- **Screen readers:** not a live region. It sits outside the Loader's `role="status"`, inside the element that takes focus when the read starts, so it's read once with the loading state.
- **The workbench:** its panel sits at the bottom, so there the note is lifted another 72px (the room `.proto-panel-room` already keeps), 40 to 48px clear of the closed panel (`panel.css`, through `data-read-note`).


**The note's size, for Adi to compare (2026-11-29).** A "Note size" row on the workbench's panel (`?notesize=caption`, `status`, `failure` or `body`), with existing type roles only, today's first. It changes the note in place; "/" keeps caption until a pick. Muted, centered, the same width rule and bottom gap in every option. Lines are at 390 and 1440; "gap" is the space between the countdown and the note at 390x667, on "/" (on the workbench, where the note also clears the panel, it's 72px less).

| Option | Role | Size / line height | Lines at 390 | Lines at 1440 | Gap at 390x667 |
| --- | --- | --- | --- | --- | --- |
| Caption (today) | `text-caption` | 13px / 1.45 | 5 | 4 | 130px |
| Same as status | `text-ui` | 14px / 1.4 | 5 | 4 | 126px |
| Failure | `text-failure` | 14px / 1.7 | 5 | 4 | 105px |
| Body | `text-body` | 16px / 1.75 | 6 | 5 | 56px |

- **Body** is the one added from the scale: the note is a paragraph of running text, which is what body is for (claims, limits, questions). Lede has the same values (16px, 1.75), so it isn't offered twice. The smaller roles (label, numeral, overline) are for tags, marks and labels, not sentences.
- **No option collides at 390x667** on "/". On the workbench, Body reaches the 24px floor there and the Loader rises 40px to keep it; the others keep the Loader centered.

**Adi's picks (2026-11-29).**

- **Size: Caption,** as it was (`text-caption`, 13px / 1.45). The "Note size" row and `?notesize=` are gone.
- **Even spacing.** The Loader no longer sits on the viewport's center during a real read. It sits evenly between the header row and the note, so the header row → the Loader block (bars, status, countdown) equals the countdown → the note.
  - **How it's built:** in layout, not offsets. The read's column starts under the header row (top padding from the header's own tokens, `nav-top` + `nav-height`, since the loader's layer is fixed to the whole viewport). Then come an empty flexible space, the Loader, an equal flexible space with a 24px minimum, and the note, which keeps its 32px (`bar-end`).
  - **On very short screens:** the second gap holds at 24px and the first gives way.
  - **On the workbench:** the note is lifted over the panel as before, and the same rule spaces the Loader above it.
  - **Measured** (header → Loader = countdown → note):

    | Viewport | "/" | Workbench |
    | --- | --- | --- |
    | 390x844 | 253px | 217px |
    | 390x667 | 165px | 129px |
    | 768x1024 | 353px | 317px |
    | 1440x900 | 291px | 255px |

    At 390x360 the first gap is 0 and the second 24px.
- **A sample's read keeps the Loader on the viewport's center.** It has no note, so there's nothing to space it against. Centered, it matches the Loader of the handoff into the reading (Questions.tsx), which sits the same way. Moving it to the space under the header (the center of what's left) would shift it 28px between the two waits for no reason.


**The note's line height, for Adi to compare (2026-11-29).** Adi wants it marginally taller. A "Note line height" row on the workbench's panel (`?noteleading=1.45`, `1.5`, `1.55`, `1.6` or `1.65`, and, added later that day at Adi's request, `1.7`, `1.75`, `1.8` or `1.85`), `text-caption`'s 1.45 first. The taller ones are candidate roles in `globals.css`, `text-caption-150` to `text-caption-185`, in `text-caption`'s format and marked CANDIDATE, to remove once Adi picks (as `text-failure`'s were, 2026-11-27). Only the note changes: 13px, tracking 0.005em (0.065px), weight 360, muted, centered, the same width and its 32px above the bottom. "/" keeps `text-caption` until a pick, and /system doesn't list the candidates.

| Line height | Computed | Lines at 390 | Lines at 1440 | 390x667 on "/": header → Loader = countdown → note |
| --- | --- | --- | --- | --- |
| 1.45 (`text-caption`, today) | 18.85px | 5 | 4 | 165 = 165px |
| 1.5 | 19.5px | 5 | 4 | 163 = 163px |
| 1.55 | 20.15px | 5 | 4 | 162 = 162px |
| 1.6 | 20.8px | 5 | 4 | 160 = 160px |
| 1.65 | 21.45px | 5 | 4 | 158 = 158px |
| 1.7 | 22.1px | 5 | 4 | 157 = 157px |
| 1.75 | 22.75px | 5 | 4 | 155 = 155px |
| 1.8 | 23.4px | 5 | 4 | 153 = 153px |
| 1.85 | 24.05px | 5 | 4 | 152 = 152px |

On the workbench (the note lifted over the panel) the two gaps are 36px less, and equal for every option.

**The note's size, for Adi to compare (2026-11-29).** A "Note size" row beside "Note line height" on the workbench's panel (`?notesize=13`, `13.5`, `14`, `14.5` or `15`), named by px, `text-caption`'s 13 first. It combines with any line height: the size is a role (`text-caption`, or the candidate roles `text-caption-size-135` to `-150` in `globals.css`, marked CANDIDATE), and the line height is a ratio from a line-height token set on top, so the line spacing scales with the size.

- **Tracking follows size,** as the type scale's Stack Sans Text roles do: +0.005em at 12–13px (label, caption), 0em at 14px (ui, failure, button, field label), −0.0075em at 16px (body). The candidates are linear between those points: 13.5px +0.0025em, 14px 0em, 14.5px −0.001875em, 15px −0.00375em.
- **Unchanged:** weight 360, muted, centered, the same width and 32px above the bottom. "/" keeps `text-caption` (13px, 1.45), and /system doesn't list the candidates.
- **Measured:** lines are at 390 and 1440; the gaps are header → Loader = countdown → note at 390x667 on "/" (36px less on the workbench, still equal).

| Size | At 1.45 | Lines | Gaps | At 1.7 | Lines | Gaps |
| --- | --- | --- | --- | --- | --- | --- |
| 13 (today) | 13 / 18.85px | 5, 4 | 165 = 165 | 13 / 22.1px | 5, 4 | 157 = 157 |
| 13.5 | 13.5 / 19.58px | 5, 4 | 163 = 163 | 13.5 / 22.95px | 5, 4 | 155 = 155 |
| 14 | 14 / 20.3px | 5, 4 | 161 = 161 | 14 / 23.8px | 5, 4 | 152 = 152 |
| 14.5 | 14.5 / 21.03px | 5, 4 | 159 = 159 | 14.5 / 24.65px | 5, 4 | 150 = 150 |
| 15 | 15 / 21.75px | 5, 4 | 158 = 158 | 15 / 25.5px | 5, 4 | 148 = 148 |

The line-height candidates (`text-caption-150` to `-185`) are now used only for their line-height tokens; their size, tracking and weight stay as written until Adi picks.

**Adi's pick for the note's type (2026-11-29): 14.5px at 1.75.** A role of its own, `text-note` (14.5px / 1.75, 25.375px / −0.001875em / 360; `decisions/type.md`), replacing `text-caption`. The "Note line height" and "Note size" rows, `?noteleading=`, `?notesize=` and every candidate role are deleted. Still muted, centered, the same width and 32px above the bottom; 5 lines at 390 and 4 at 1440, and the even spacing holds (header → Loader = countdown → note: 148px at 390x667 on "/", 112px on the workbench).


## 2026-11-29: the Loader's status line at the note's type (for Adi to compare)

Adi wants to see the status line and the countdown in the note's type. Two rows on the workbench's panel, in any combination:

- **"Status type"** (`?statustype=today` or `note`): Today, `text-ui` (14px / 1.4), first; Same as note, `text-note` (14.5px / 1.75). It sets both lines; they stay muted and centered, and the countdown keeps its tabular figures.
- **"Status gap"** (`?statusgap=4`, `0`, `2`, `6` or `8`): the space between the status line's box and the countdown's, from the spacing tokens; today's 4px first. 2px has no token, so it's a CANDIDATE, `--spacing-0.5`, to remove unless picked (/system leaves CANDIDATE tokens out).
- **Every Loader takes the type.** The status line is the Loader's own line, drawn the same in all three waits: a real read's, a sample's read, and the one after the last answer ("Putting your reading together"). "Same as note" applies to all three, through a CANDIDATE `words` prop on Loader, so the waits never disagree. The gap applies only where there's a countdown (real reads, and the workbench's Today, 40, 65 and 90 s).
- **Measured** (on "/", the note not lifted; the box gap is the space between the two line boxes, the visible gap from the status line's lowest ink, the g's descender, to the countdown's highest, the capitals):

| Status type + gap | Box gap | Visible gap, 390x667 | Visible gap, 1440 | header → Loader = countdown → note, 390x667 | 1440x900 |
| --- | --- | --- | --- | --- | --- |
| Today + 4 | 4px | 11.1px | 9.6px | 148 = 148 | 278 = 278 |
| Same as note + 0 | 0 | 11.4px | 11.4px | 145 = 145 | 274 = 274 |
| Same as note + 2 | 2px | 13.4px | 13.4px | 144 = 144 | 273 = 273 |
| Same as note + 4 | 4px | 15.4px | 15.4px | 143 = 143 | 272 = 272 |

At 1.75 each line box adds about 5.4px of half-leading above and below the text (25.375 − 14.5), so "Same as note" at 0 already reads as far apart as today's 4. Today's visible gap differs by 1.5px between the widths because the text lands on different half-pixels. The other gaps: Today + 0, 2, 6, 8 read 7.1, 9.1, 13.1, 15.1px at 390 (1.5px less at 1440); Same as note + 6, 8 read 17.4, 19.4px. The even spacing holds in every combination.

**Adi's picks (2026-11-29): "Same as note", 0px.** Every Loader's status line, and a real read's countdown, are `text-note` (14.5px / 1.75), with no gap between the status and the countdown (`decisions/type.md`). The Loader sets `text-note` directly; the candidate `words` prop, both panel rows and their params, and `--spacing-0.5` are deleted. Even spacing holds: header → Loader = countdown → note is 145px at 390x667 and 274px at 1440x900 on "/".

## 2026-11-29: marks always sit above the range outlines

Bug (Adi, EIA's reading on "/", light and dark): the dashed range outlines were drawn over marks 2, 3 and 5.

- **The cause:** each `ChartMark` drew its range outline and then its mark's button, as siblings, both absolutely positioned with no z-index, so they painted in DOM order. Mark N's button came before mark N+1's outline, and that outline's dashes crossed mark N's disc. Only marks of earlier pairs under a later pair's outline were hit, so it showed on charts with several outlines (EIA: marks 1, 2, 3, 5 and A; BLS productivity: 3; OWID China income: 6; OWID tobacco use: 5).
- **The fix, in the shared layer:** `ChartFigure` renders its children twice, in two layers: "outlines" (each `ChartMark` draws only its range) and then "marks" (each draws only its button; `ChartSpotlight` draws only here, once). Every outline now comes before every mark in the DOM, so a mark's own fill covers any dash under it, at rest, hovered, focused, pinned and with the active outline, on every chart that uses `ChartFigure`: "/", the workbench's sets, a pasted chart, `/test-screen`, `/system`. No z-index (`design/space.md`: ask before any `z-*`). The questions page's spotlight draws no outlines and still renders once.
- **The test:** `src/components/ui/ChartFigure.test.tsx` (in `npm run test:ui`) renders a figure with several range marks and asserts the last outline comes before the first mark, that neither carries a z-index, and that each mark and a spotlight render once. It fails on the old code.

## 2026-11-30: no "Not right?"

Adi: "Not right?" did nothing when clicked, so it goes entirely.

- **Removed:** the link at the end of a claim's meta row, on "/", the workbench, `/test-screen` and `/test-questions` (they all draw the reading through `ReadingView`); Link's `meta` variant, which only it used (Link is inline-only now); the screen model's `correctable` flag that said which notes offered it (`src/lib/reading/screen.ts`) and its tests; and `/system`'s three meta-link cells and the one in its NoteList demo.
- **Unchanged:** the meta row's other parts, in their order: the basis Tag, the NoteRange (the value), and the StatusChip where a note has one. Without the link the row is one line shorter where it used to wrap.
- **Replaces** "'Not right?' and a status on one note" (2026-11-17, above), which set where it showed: claims, never limits, and not while a question the claim depends on is open.
- **Correcting a misread value has no UI now** (`gaps.md`, item 13). PRODUCT.md never described it, so it's unchanged.

## 2026-11-30: reworked headlines for the Recreated samples (for Adi to approve)

Adi's rules for a reading's headline and subheading, with EIA's as the standard ("U.S. electricity sales to end users grew from about 1 quad in 1950 to about 14 quads in 2025" over "The share of energy lost in the electrical system fell from about 73% to about 59% (estimated from the drawing), so more energy was still lost than sold in every year."):

- Every reading has both.
- At 1440 each runs two to three lines, in the app's own type and width; tablets and phones may wrap to more.
- Both are complete sentences that read like an editorial headline and standfirst, balanced like EIA's: the headline the main finding with its key numbers, the subheading the most important second fact or context, landing with a point, not a fragment.
- Every fact and number is already in that reading's claims or limits, and estimated values are said to be estimated.

What was wrong: lengths varied wildly (Pew tax's headline ran four lines over "Only 12% said so about poor people."), OWID China and OWID tobacco had no subheading, and several subheadings were clipped afterthoughts ("Below $3 a day it fell from 36% to 10%.", "Smartphones were the big exception, falling by about half.", "The 2020–2021 swings were far larger.").

The eight non-EIA headlines are rewritten by hand, each a `"field": "headline"` edit in `samples/recreated/<name>.edits.json` (original, new, why), applied by `recreate()` only for the workbench's **"Headlines: Reworked"** (`/proto/paste?headlines=reworked`); "/" keeps the stored text until Adi approves, and Real samples always do. Lines below are headline + subheading, at 1440 then 390 (headline then subheading are separated by " / " in the text columns; the headline drops its final period on screen):

| Chart | Before | Lines before (1440, 390) | After | Lines after (1440, 390) |
| --- | --- | --- | --- | --- |
| bls-productivity | Labor productivity in the nonfarm business sector grew roughly 2–3.5% a year from Q3 2023 to Q3 2026, while hours worked grew close to 0% / The 2020–2021 swings were far larger. | 4 + 1, 5 + 1 | Labor productivity in the nonfarm business sector grew about 2% to 3.5% a year from Q3 2023 to Q3 2026, estimated from the bars / The 2020 swing was far larger: hours worked fell about 15% and output about 9%, so the productivity spike of about 7% reflected fewer hours more than more output. | 3 + 3, 4 + 4 |
| bls-earnings-cpi | Consumer prices rose faster than average hourly earnings in Aug and Sep 2026, so real hourly earnings fell in both months / In Oct 2026 the two rose by about the same amount and real earnings were roughly flat. | 3 + 2, 4 + 2 | Consumer prices outpaced hourly earnings in Aug and Sep 2026, so real hourly earnings fell, by about 0.4% in September / In October earnings and prices both rose about 0.4%, so real earnings were roughly flat, though with only three months shown the chart can't show a trend. | 3 + 3, 4 + 4 |
| bls-cpi-categories | Overall consumer prices rose about 22% over the five years to October 2026 / Smartphones were the big exception, falling by about half. | 2 + 1, 3 + 2 | Consumer prices overall rose about 22% in the five years to October 2026, with most categories up between about 10% and 40% / Only two categories fell, communication by about 4% and smartphones by about 51%, the largest decline on the chart, and every value is estimated from bar lengths. | 3 + 3, 5 + 4 |
| eia-electricity-losses | U.S. electricity sales to end users grew from about 1 quad in 1950 to about 14 quads in 2025 / The share of energy lost in the electrical system fell from about 73% to about 59% (estimated from the drawing), so more energy was still lost than sold in every year. | 3 + 3, 3 + 4 | U.S. electricity sales to end users grew from about 1 quad in 1950 to about 14 quads in 2025 / The share of energy lost in the electrical system fell from about 73% to about 59% (estimated from the drawing), so more energy was still lost than sold in every year. | 3 + 3, 3 + 4 |
| pew-tax-frustrations | In a Jan. 20-26, 2026 survey, 61% of U.S. adults said it bothers them a lot that some wealthy people don't pay their fair share and 60% said the same about corporations / Only 12% said so about poor people. | 4 + 1, 5 + 1 | In a January 2026 survey, 61% of U.S. adults said it bothers them a lot that some wealthy people don't pay their fair share / 60% felt the same about corporations but only 12% about poor people, the only item where most people (66%) were not much or not at all bothered. | 3 + 2, 4 + 4 |
| pew-news-watchdog | In 2026, 80% of U.S. adults say criticism from news organizations keeps political leaders from doing things that shouldn't be done / That is up from 67% in 1985. Democrats (89%) are more likely than Republicans (73%) to say so. | 3 + 2, 4 + 3 | In 2026, 80% of U.S. adults say criticism from news organizations keeps political leaders from doing things that shouldn't be done / That is up from 67% in 1985, though the survey method changed along the way, and Democrats (89%) now say so far more often than Republicans (73%). | 3 + 2, 4 + 4 |
| owid-china-income | In 2025, China's GNI per person was $14,230, just $145 below the World Bank's high-income threshold of $14,375, so it stays classed as upper-middle income / (none) | 4 + 0, 5 + 0 | In 2025, China's GNI per person was $14,230, just $145 below the World Bank's high-income threshold of $14,375 / At about 1% short, China stays classed as upper-middle income, and with a single year shown, the chart can't say when it might cross. | 3 + 2, 4 + 3 |
| owid-poverty-lines | At every poverty line marked on this chart, from $1 to $50 a day, the share of people below it was lower in 2024 than in 2000 / Below $3 a day it fell from 36% to 10%. | 3 + 1, 4 + 1 | At every poverty line on this chart, from $1 to $50 a day, the share of people below it was lower in 2024 than in 2000 / The biggest drop was at $5 a day, from 57% to 25%, and below $3 the share fell from 36% to 10%, though these are shares of people, not counts. | 3 + 2, 4 + 4 |
| owid-tobacco-use | In 164 of 167 countries, a larger share of men than women used tobacco in 2024 (WHO age-standardized estimates) / (none) | 3 + 0, 4 + 0 | In 164 of 167 countries, more men than women used tobacco in 2024, by WHO's age-standardized estimates / Women were more likely to use it only in Serbia, Andorra and Nauru, while in Indonesia roughly 59% of men did, against about 3% of women (estimated from the dots). | 3 + 3, 4 + 4 |

- **The test** (`samples/recreated/readings.test.ts`): every reworked reading has both parts; each is two to three lines at 1440, counted by wrapping it into the 602px column with the faces' own advance widths (`headline-metrics.json`, generated by `scripts/headline-metrics.mjs` from the app's font files; it matched the browser's count for all 18 stored and reworked headlines and subheadings); every number in it already appears in the reading's claims, evidence labels, limits or chart title; and EIA's is unchanged.
- **Real reads aren't changed.** The prompt (`src/lib/read/prompt.ts`) asks only that "the headline is the single most useful thing the chart shows, phrased so it's safe to repeat", in one `headline` string. To follow these rules a read would need the prompt to ask for exactly two sentences (the finding with its key numbers, then the most important second fact or context, landing with a point, estimates marked), a length band per sentence in characters as a stand-in for lines (about 60 to 115 for the headline and 90 to 200 for the subheading at today's type; the model can't see lines), the facts drawn only from its own claims and limits, and probably EIA's pair as a worked example; then a check after the read (the same wrap test) that falls back or retries when one is missing or out of band. Not changed.

**Approved (Adi, 2026-11-30).** The reworked headlines and subheadings are the Recreated samples' on "/" and the workbench, exactly as compared. `recreate()` applies the headline edits like the other edits; the workbench's "Headlines" row and `?headlines=` are gone. The edits files stay as the record (original, new, why). Real samples keep the stored text.


**Pew tax's subheading, reworded (Adi, 2026-11-30):** "Nearly as many, 60%, felt the same about corporations, but only 12% did about poor people, the only item where most (66%) were not much or not at all bothered." It no longer opens on a numeral. Three lines at 1440; the same facts (c2, c5, c8).

## 2026-11-30: real reads and the headline rules (prepared on the branch, not shipped, not run)

So a real read writes its headline the way the Recreated samples now do (above). On the branch only; nothing is merged, nothing spent.

- **The prompt** (`src/lib/read/prompt.ts`): a "Headline" section replaces "The headline is the single most useful thing the chart shows, phrased so it's safe to repeat". The headline field is exactly two complete sentences, written last from the read's own claims and limits: the headline (the most useful thing the chart shows, with its key numbers, safe to repeat, 60 to 120 characters) and the subheading (the most important second fact or context, ending on a point, 100 to 170 characters); every fact and number already in the claims or limits; estimates said to be estimated; EIA's pair as the example (EIA's chart is a sample, not in the test set, so the eval isn't graded against it). The character ranges stand in for lines, which the model can't see: 42 characters is the most one headline line holds, and about 120 headline or 170 subheading characters still fit three lines (`headlineFit`).
- **The check** (`src/lib/reading/headlineFit.ts`, shared with the Recreated test): both parts there, two to three lines each at 1440 by the faces' own widths, every number already in the claims, evidence labels, limits or title. `readChart` runs it on every read-path reading and reports it in `meta.headlineFit`; the live route logs it with line counts only (`read: ok … | headline within the rules (3 + 2 lines at 1440)`); the eval report shows "Headlines within the rules (advisory)" and lists the misses. It never fails a read.
- **Today's prompt against the rules, free** (the stored readings, no API calls): 7 of 32 read-path readings in the last official set (2026-11-15), 1 of 9 in its holdout, 9 of 33 in the Opus-medium comparison. Most misses are a missing subheading (11 of 25) or a headline over three lines (8).
- **When a read misses, cheapest first:**
  1. **Show it and log it (built, free).** The rules are about presentation; a four-line headline or a missing subheading still reads, and the log and eval count how often it happens.
  2. **A headline-only fix (proposed, not built):** one small text-only call, no image, with the rules, the claims and limits and the miss, asking only for the two sentences; then check again and keep the original if it still misses. On Sonnet 5.5 at low effort about 2,500 tokens in and 250 out, about $0.008 and 2 to 4 s a miss; on Opus 5.5 about $0.016.
  3. Not worth it: reading again ($0.13 and about a minute) or re-running call 2 (about $0.09 and 25 to 45 s) for a headline.
- **The 51-read set with the new prompt, estimated, not run:** about $7.00 ($6.60–7.30) on today's live read (Opus 5.5, high) with the judge. The prompt adds about 240 tokens to both calls' cache writes (+$0.0024 a read), and the longer headline and the length check about 130 to 430 output tokens (+$0.003–0.009), so +$0.26–0.56 on the last official set's $6.68; past full sets ran $6.28–6.68. The eval's $12 budget cap stays.

**The 51-read set with the headline prompt, run (Adi approved, 2026-11-30): `eval/results/2026-11-29T22-42-33-765Z` (was `…-variant-headline-prompt`; made official, below).** Run like an official set (Opus 5.5 at high, the eval's key, answer key and judge) but labelled as a comparison, so the official link-1 report stays the one for the prompt on main. Cap $8; spent **$6.78**. Against the last official set (2026-11-15, the prompt on main):

| | Official, 2026-11-15 | Headline prompt |
| --- | --- | --- |
| Link 1 | 38 of 39 (blurry #1 failed: didn't name blur), PASS bar not met that run | **39 of 39, PASS** |
| Silent misses | 0 | 0 |
| Cropped legend / blurry photo / multi-chart paths | can't read ×3 / can't read, read, read / crop ×3 | can't read ×3 / read ×3 / crop ×3 |
| Questions (over-asks) | 4 (0): blurry 2, log-scale-1 1, log-scale-2 1 | 7 (0): blurry 3, log-scale-1 4 |
| Judge: contradicts the key / defect asserted | 5 / 6 | 1 / 0 |
| Headlines within the rules | 7 of 32 | **31 of 33** |
| Both parts present | 21 of 32 | 33 of 33 |
| Headline 2–3 lines at 1440 | 24 of 32 | 33 of 33 (31 three lines, 2 two) |
| Subheading 2–3 lines at 1440 | 8 of 21 | 33 of 33 (31 two lines, 2 three) |
| Numbers only from the reading | 28 of 32 | 31 of 33 |
| Claims, limits per reading (median) | 8.5, 6 | 8, 6 |
| Call 2 output tokens (median) | 4,042 | 4,214 (+4%) |
| Time per full read (median, p90) | not recorded (about 58 s estimated; 50.5 s measured live) | 46.1 s, 65.3 s |
| Cost per read (reads only) / whole set | $0.105 / $6.68 | $0.107 / $6.78 |

- **Facts not in the claims (3 of 33 subheadings):** solar #2 says "the 50 years shown", arithmetic no claim makes; stacked-2 #3 turns a claim's "about 13 points to about 1 point" into "13% to 1%"; stacked-1 #1 joins two true facts wrongly ("total deaths fell … to about 69,000, still well above the 12% share of Jan. 2015" compares a death count with a share). No number was wrong against the claims, and the judge found no headline contradicting the key (its one disagreement is a limit on truncated-axis-2 #3, about years left off the axis).
- **The check now also counts the reading's printed time range** (truncated-axis-1 #3's "Nov 12, 2026" is in it, so 30 of 33 in the run's report is 31 of 33).
- **Recommendation:** ship the prompt. Link 1 still passes with no silent misses, headlines go from 7 to 31 of 33 within the rules, cost is flat (+1.5%) and reads aren't slower. Before merging, add three lines to the "Headline" section for what the misses show: keep a claim's own units ("points" stays "points"), don't compute new numbers (spans of years, totals) the claims don't state, and only compare facts a claim compares. Keep "show it and log it" for misses; at 2 of 33 the headline-only fix call isn't worth building yet.

## 2026-11-30: the headline prompt ships, as tested (Adi)

- **Shipped:** the prompt exactly as run (acba772's "Headline" section), on the live read and the eval. Nothing added before shipping.
- **Made the official link-1 result for it:** the 2026-11-29 run. The eval takes as official the latest complete link-1 `report.json` with no `variant` and no `rescore` (`latestOfficialLink1Report`, `eval/suite.ts`; the holdout follows it). The run was made as a comparison, so its folder was renamed from `2026-11-29T22-42-33-765Z-variant-headline-prompt` to `2026-11-29T22-42-33-765Z`, and its `report.json` and `report.md` were rebuilt from its own records without the comparison label, carrying a `promoted` note on what it was run as and why (`eval/report.ts`). No read was made again and nothing was re-scored by the API. Its records, spend ($6.78 of an $8 cap) and pass (39 of 39, no silent misses) are the run's own; its headline line counts the printed time range (the check's fix after the run): 31 of 33 within the rules.
- **Pending, for the next test run (not in the prompt yet):** three lines for the "Headline" section, from the run's three misses: keep a claim's own units ("points" stays "points"); don't compute numbers the claims don't state (a span of years, a total); only compare what a claim compares. They go in with the next link-1 run, so that run tests them (gaps item 47).
- **Misses are shown and logged,** as built: the live route's log says whether each read's headline is within the rules, with line counts.

## 2026-11-30: the three headline lines, tested (shipped the same day, below)

The prompt with the three pending lines (6742e0a: keep a claim's own units; don't compute a number the claims don't state; only compare what a claim compares) on the full 51-read set, run like an official set but labelled as a comparison (`eval/results/2026-11-29T23-27-26-201Z`, run as `…-variant-headline-lines` and made official, below; cap $8.50, spent **$6.74**). A first attempt stopped at 16 of 51 when the eval workspace hit its monthly API limit (`…T23-16-38-539Z-variant-headline-lines`, INCOMPLETE, kept as a record; it doesn't count); Adi raised the limit from $50 to $60 and the set was run again in full. Against the official 2026-11-29 run (the prompt on main):

| | Official 2026-11-29 | Three lines |
| --- | --- | --- |
| Link 1 | 39 of 39, PASS | **39 of 39, PASS** |
| Silent misses | 0 | 0 |
| Cropped legend / blurry photo / multi-chart | can't read ×3 / read ×3 / crop ×3 | can't read ×3 / read ×3 / crop ×3 |
| Questions (over-asks) | 7 (0): blurry 1+1+1, log-scale-1 1+1+2 | 7 (0): blurry 1+1+1, log-scale-1 1+1+1, log-scale-2 run 3 1 |
| Retried reads | 0 | 1 (truncated-axis-2 #3: call 1 put a trap region outside the image; the retry passed) |
| Judge: contradicts the key | 1 (a limit) | 1 (dual-axis-2 #1: the growth axis's minimum read as 0, not −0.3) |
| Headlines within the rules | 31 of 33 | **32 of 33** (the one miss is the check's: "2012" for the axis's "'12") |
| Slips: units / computed numbers / mismatched comparisons | 1 / 1 / 1 | **0 / 0 / 0** |
| Call 2 output tokens (median) | 4,214 | 3,932 |
| Time per full read (median, p90) | 46.1 s, 65.3 s | 46.7 s, 60.5 s |
| Cost per read (reads only) / whole set | $0.107 / $6.78 | $0.107 / $6.74 |

- **The three slips, before and after (same chart and run):** stacked-2 #3 wrote a claim's "about 13 points to about 1 point" as "13% to 1%"; now its claim and headline both say "%" ("Wish fell from about 13% in 2018 to about 1%"). Solar #2 added "a thousandfold drop over the 50 years shown"; now "prices first dropped below $1 per watt around 2013", from its claims. Stacked-1 #1 said deaths fell to about 69,000, "still well above the 12% share of Jan. 2015"; now "Total overdose deaths fell from about 111,000 at the 2023 peak to about 69,000 in Dec. 2025, estimated from the drawing."
- **Every comparison in the new headlines is a claim's** (checked by hand: "more than 100-fold" is solar #3's c3, "the other three … below average" missing-axis-1 #2's c6, Temu "level with Amazon" stacked-2's c4, the steeper-looking drop truncated-axis-1's l1).
- **New problems:** none of the three kinds. One clumsy compression: truncated-axis-1 #1's "so the drop looks steeper than its share of the price" (from l1, "its roughly 30.5% share of the price"). The check flags truncated-axis-2 #3's "2012", which its claim and axis print as "'12": a false positive; the check could accept a two-digit year.
- **Recommendation:** ship the three lines. Same pass, no silent misses, all three slip types gone, the same cost and time, and call 2 writes about 7% less. If Adi ships them, promote this run as the official link-1 result the same way as the 2026-11-29 run.

## 2026-11-30: the three headline lines ship (Adi)

- **Shipped:** the prompt exactly as tested (6742e0a), on the live read and the eval: the "Headline" section with its three lines (keep a claim's own units; don't compute a number the claims don't state; only compare what a claim compares).
- **The official link-1 result for it:** the 2026-11-29T23-27-26-201Z run, promoted as the 2026-11-29 headline-prompt run was: the folder renamed from `…-variant-headline-lines`, and its `report.json` and `report.md` rebuilt from its own records without the comparison label, with the `promoted` note. Nothing was read again or re-scored by the API. 39 of 39, no silent misses, $6.74; headlines 32 of 33 within the rules. `latestOfficialLink1Report()` returns it, so the holdout follows it. The 2026-11-29T22-42-33-765Z run stays as the result for the prompt before the three lines.
- **Kept as a record, not a result:** the first attempt, `2026-11-29T23-16-38-539Z-variant-headline-lines`, INCOMPLETE at 16 of 51 (the workspace's API limit).
- **Still open, small:** the headline check reads a headline's "2012" as missing when the reading prints "'12"; it could accept a two-digit year.

## 2026-12-02: The Walkthrough prototype (on the branch, not decided)

Adi asked for a second view of the final reading, the Walkthrough, beside the reading as it is, to judge on a preview. Nothing here is decided; the reading is unchanged, and switching back shows it exactly as it was left (it stays mounted, hidden, so a pinned pair is still pinned).

- **The view switch:** Reading (a document, `ReadingIcon`, below; at first Material Symbols' "newsmode", flipped and redrawn) and Walkthrough (an outlined play triangle, `PlayIcon`), as a `FloatingPill` of `IconButton`s labelled "View", immediately left of the theme switch, only while a reading is on screen (`src/components/app/ViewToggle.tsx`, `readingView.ts`). Like the theme switch, its buttons have accessible names and no tooltip (IconButton's tooltip was removed in 3d49d1b). Every new reading opens on Reading. At 320px the header row wraps (NavBar, [pills](../design/pills.md)).
- **The layout** follows the questions page's centered column (560px, 618px from 1024px): the overline, headline and subheading (centered at first; left-aligned since Adi's changes, below); the chart and its marks; the current mark's note under the section it belongs to ("What it shows", "Claim 2 of 8") with its tag, range and status, and no actions; then `MarkPager`.
- **The chart:** the current mark is active and the rest at rest (`MarkPairs` controlled). The band (`ChartBand`) is drawn from the regions the reading already has, which `toReadingScreen` now passes as each note's `areas`: a claim's evidence regions, a limit's anchor, none for a whole-chart limit. A claim gets its pair's hue; a limit the same hue under the limit's 45° lines (a whole-chart limit only the lines, over the whole chart). Each area is padded 4px and at least 20px across. The range outlines are left off in the Walkthrough: the band shows the current claim's span. A click or tap on a chart mark goes to it.
- **The band's color uses existing tokens only:** the pair's pastel multiplied into a light chart (on its white it is exactly the pastel), the dark pastel screened into a dark chart. (Until 2026-12-05, in dark mode on a light chart, the pair's edge hue (L 0.82) multiplied; the chart area now takes the chart's own theme.) The limit's lines are `chart-edge`. A token of its own is open ([gaps](../design/gaps.md), item 48).
- **Motion:** the band glides from one mark's areas to the next over 320ms, ease-in-out, like the spotlight; hues cross-fade over 150ms. Under reduced motion it moves at once.
- **Keys:** Left and Right step wherever focus is, except in a text field. Back is disabled on the first mark and Next on the last; when a step disables the button focus was on, focus moves to the current marker.

### 2026-12-02: Adi's changes to the Walkthrough (still on the branch)

- **The header is left-aligned** in the same column: the overline, headline and subheading start at the chart's left edge. `ReadingHeader`'s `align` option, added for the centered header, is gone.
- **Equal gaps:** the subheading → the chart and the chart → the note ("What it shows…") are both `block`, 48px.
- **Nothing jumps.** From 640px every note of the reading sits in the same grid cell and only the current one is visible (the others are `invisible`, out of the accessibility tree), so the cell is as tall as the longest note at the current width; the browser's layout measures them again on every resize and font load. The pager under it stays put through every step (checked on four readings at 1440, 768 and 640: one position each). Under 640px only the current note takes room, and the pager is in a bar at the bottom of the viewport like the action bar: the page's background, the hairline on top, 12px above and under the pager, plus the safe area (`pager-end`, a new spacing token). The bar is sticky at the end of a page that fills the viewport, so it stays at the viewport's bottom while the page scrolls and, at the end, sits under the note: its last line never lies under the bar.
- **Two rows in the pager:** numbered claims on top, lettered limits under them, each centered; one row with no limits. Back and Next stay at the left and right. Under 640px they're arrows only ("Back", "Next" as their names; a single-icon Back already exists on the questions page, Next is new), pulled to the column's edges so nine claims fit one row at 390px; at 320px more than seven wrap.
- **A new Reading icon:** a document, a portrait page with rounded corners (rx 1.5, as the System icon's screen) and three lines of text, the last shorter, on the 16-unit grid with the 1.75 stroke and round caps and joins, so it pairs with the play icon. No image block. On `/system` with the IconButtons and as a view switch in the FloatingPill block.

### 2026-12-02: Adi's second round on the Walkthrough (still on the branch)

- **Claims only.** The Walkthrough steps through the claims; the limits ("What it can't tell you") are no longer steps, and their marks are left off its chart, since nothing steps to them. The pager is one row. The Reading view is unchanged, limits and all.
- **The pager is in a bar at the bottom at every width:** the page's background, the hairline on top, 12px above and under the pager plus the safe area (`pager-end`). Sticky at the end of a page that fills the viewport, so at the end of a scroll the note sits above it, never under it.
- **Centered from 640px.** The header, chart and note are centered between the header row and the bar (with `page-start` above and below at least); taller than that room, they start at the top and the page scrolls. Phones keep them at the top. The note's room is still the reading's longest claim, so nothing moves between steps. Measured: 137px above and 137px below at 1440 × 1300; 33 and 33 at 768 × 1024.
- **Equal gaps you can see.** Both gaps were `block` (48px) between boxes, but the subheading's line height puts 9px of leading under its last baseline and the overline's line box 4.6px above its capitals, so the visible gaps were 57px and 52.6px. Now the subheading ends at its baseline (`ReadingHeader trim`, `text-box-end`) and the section header starts at its capitals (`SectionHeader trim`, `text-box-start`), and both visible gaps are 48px: measured in the layout, and in screenshots 48px from the baseline to the chart and 47–48px from the chart to the overline's first row of ink (anti-aliasing), at 1440, 768, 390 and 320. Firefox has no `text-box` yet and keeps the full line boxes, so there the gaps are as they were.
- **A square Reading icon:** an article, a rounded square (rx 1.75, 12.5 units across outside its stroke) with three left-aligned lines, the last shorter, like Material Symbols' "article", on the 16-unit grid with the 1.75 stroke and round caps and joins. It replaces the portrait page, which looked narrow beside the play icon. On `/system` with the IconButtons and in the view switch.
- **Options on the workbench (`/proto/paste`), for Adi to pick;** the first of each is the current design and "/"'s, and each is kept in the URL:
  - **Back/Next style** (`nav=`): Current (text buttons) or Primary (the pale blue fill of "Download reading as image"; on phones primary arrows aren't pulled to the column's edge, so their fill doesn't meet the screen's).
  - **Band radius** (`corners=`): 7px (`radius-mark-limit`, current), 6px (`radius-tag`), 4px (`radius-link`), Square.
  - **Band stroke** (`edge=`): None (current), Hairline (`line-hairline`: 1px, 0.5px on a 2x screen), 1.33px (`mark-edge-active`, an active mark's edge), Soft (the hairline at half strength). The stroke is in the band's own hue: the pair's edge hue (L 0.45) on a light chart, L 0.82 screened on a dark chart, and the dark pastel (L 0.36) in dark mode on a light chart, where the fill already takes the edge hue. **Soft has no token:** it's an opacity on the hue, for the comparison only; if Adi picks it, it needs one (`mark-pair-N-band-edge`, light- and dark-chart values).

### 2026-12-02: Adi's picks, and two more options (still on the branch)

- **Decided, now the design on "/" and the workbench:**
  - **Back and Next are primary,** the pale blue fill of "Download reading as image". Disabled (Back on the first claim, Next on the last) they have no fill: they take the text variant's disabled look, the muted label and arrow, at the same size and place, so nothing shifts.
  - **The band's corners are 4px** (`radius-link`), and **a 1.33px line in its own hue** runs round it (`mark-edge-active`, an active mark's edge; the hue is the pair's edge hue on a light chart, L 0.82 screened on a dark chart, the dark pastel in dark mode on a light chart). Both are existing tokens, so the "Soft" stroke and the token it would have needed are gone, with the other radius and stroke options and the Back/Next style control.
- **Phones:** a primary button can't be pulled to the screen's edge as the text arrows were, so Back and Next are now 38px squares there (`Button size="icon-compact"`, new: the icon size at 38px at every width, with the 44px touch circle), pulled 4px into the gutter, their fill 12px from the screen's edge. With them, nine 26px claim markers still fit one row at 390px and seven at 320px.
- **Option: Marker size** (workbench, `markers=`): 26px (`mark`, today's), 28px (`pill-control`), 32px (`control`), 38px (`control-action`, exactly the height of Back and Next at every width). A larger marker is the 26px list marker scaled (`scale-108`, `scale-123`, `scale-146`), so its numeral stays centered; its edge scales with it (1.46px at 38px). No new token. **Measured fit:** at 1440 all four fit nine claims on one row. At 390 only 26px fits nine (28px misses by 2px; 32 and 38 wrap); at 320 only 26px fits seven (28, 32 and 38 wrap). So any larger size needs the phone pager to change (a smaller gap, smaller Back and Next, or two rows) or to stay 26px there.
- **Option: Reading icon** (workbench, `icon=`): Article (today's, the rounded square), Lines (four lines of varied length), Heading (a short line over three body lines), List (three dots with lines) and Book (open pages, no frame). Only Article has an enclosing shape. All on the 16-unit grid with the 1.75 stroke and round caps and joins, about 11 units wide and tall like the play triangle. On `/system` with the IconButtons.

### 2026-12-02: 28px markers, gap and overflow options, new Reading icons (still on the branch)

- **Decided: the markers are 28px** (`pill-control`), the 26px list marker scaled (`scale-108`). The Marker size control is gone.
- **Option: Marker gap** (workbench, `gap=`): Current (4px under 640px, 8px from it), 8px, 12px, 16px, from the spacing tokens. **Which need overflow** (measured, wrap mode; the row's room is 429px at 1440, 371px at 768, 282px at 390, 212px at 320):
  - 1440: every gap fits nine and seven claims.
  - 768: every gap fits seven; nine fit up to 12px and wrap at 16px.
  - 390: nine wrap at every gap, even today's 4px (28px markers need 284px); seven fit up to 12px and wrap at 16px.
  - 320: nine and seven wrap at every gap.
- **Option: Phone overflow** (workbench, `overflow=`), for a claims' row that doesn't fit, at any width: Wrap (today's: onto more centered rows; the bar grows a row); Scroll (one row that scrolls sideways with no scrollbar, keeping the current marker and a neighbour each side in view, with a 24px fade, `spacing-6`, at each edge that hides markers: `pager-scroll`); Nearest (one row of the markers nearest the current claim, as many as fit, with a "…" marker at each end that hides some; it's a button that steps to the nearest hidden claim, named "Earlier claims, 1 to 3" or "Later claims, 9 to 9"). Only the claims' row overflows these ways.
- **Option: Reading icon** (workbench, `icon=`): Article (today's), and six drawn fresh from Adi's references, described rather than traced: Block (Apple's text.square.filled, flipped: a filled rounded square at the top right, two short lines beside it, two full lines below), Block outline (the same, the square outlined), Justified (text.justify.left: three full lines and one at 60%), Rich page (richtext.page: a portrait page with an "A", two short lines and a small mountain-and-sun picture), Header pad (text.pad.header: a landscape pad with a solid header band and three lines) and Clipboard (Material Symbols' content_paste). All on `/system`. **Checked at 12px, the pill's size, and 16px, at 1x and 2x in light and dark:** Block and Clipboard are clean everywhere. At 12px on a 1x screen Justified's four lines (under a pixel apart) read as gray stripes, Block outline's square fills in, and Header pad's band and lines run together; all three are crisp at 2x. Rich page crowds at both densities: its letter, lines and picture smear at 12px and are tight at 16px.

### 2026-12-02: 12px gaps, a scrolling row, and the Notes icon (still on the branch)

- **Decided: the markers are 12px apart at every width** (`gap-3`), **and a row that doesn't fit scrolls** (Adi). One row that scrolls sideways with no scrollbar, keeping the current claim and a neighbour each side in view, with a 24px fade at each edge that hides markers (`pager-scroll`). Wrap and Nearest, and the Marker gap and Phone overflow controls, are gone. Measured on the nine-claim and seven-claim readings, stepping to the first, middle and last claim: one row everywhere; it scrolls only for nine claims at 390 and 320 and seven at 320; at 768 nine claims fit one row (348px of 371) and don't scroll. The current claim and both neighbours were in view every time, and the page never scrolls sideways.
- **Reading icon: three left on the workbench** ("Reading icon"): **Notes** (the default for now), Justified and Clipboard. Article, Block, Block outline, Rich page and Header pad are gone, from the code and `/system`.
- **Notes** is after Material Symbols' "notes": three lines with round ends, left-aligned, the first two full and the third about two-thirds, evenly spaced, on the 16-unit grid with the 1.75 stroke. At 12px, its size in the view switch, a unit is 0.75px and the stroke 1.31px, so a line can't fill whole pixels; it's set so each line's top edge falls on a pixel boundary (centers at 3.5417, 7.5417 and 11.5417 units, 3px apart). **Measured at 12px on a 1x screen, in the view switch itself**, a column down the lines reads 100% ink, 25%, then 0 between lines, three times over, in light and dark; Justified reads 100, 25, 75, 51, 51, 75, 25, 100, so its middle lines blur into a gray block. At 16px Notes reads 25/100/50 with clean rows between lines. At 2x all three are crisp. Material's own spacing (lines 2.5px apart at 12px) was tried and leaves the middle line across two 75% rows, so the spacing is 3px instead.

### 2026-12-02: Notes, a subheading gap option, and the band's flicker (still on the branch)

- **Decided: the Reading icon is Notes** (Adi): three lines after Material Symbols' "notes", each line's top edge on a pixel boundary at 12px. Justified and Clipboard are gone, with the panel's Reading icon control; `/system` shows Notes alone. Twelve drawings were tried before it: newsmode, a portrait page, Article, Lines, Heading, List, Book, Block, Block outline, Justified, Rich page, Header pad and Clipboard.
- **Option: Subheading gap** (workbench, `headgap=`): the visible gap from the subheading's trimmed baseline to the chart, 48px (`block`, today's), 44px (`hit`), 36px (`pill-height`) or 32px (`spacing-8`). The chart → note gap stays 48px. There's no 40px spacing step, and 44px and 36px borrow size tokens, so picking one of those would want a spacing role of its own. Measured: each option gives exactly its gap, the chart → note gap stays 48, and from 640px the content stays centered with the new height (1440 × 1300: 101, 103, 107 and 109px above and the same below; 768 × 1100: 32, 34, 38 and 40).
- **The band's flicker on entering the Walkthrough, fixed.** Recorded frame by frame (the band's SVG, its rects, opacities and fill on every animation frame, and the screen's frames) right after switching from Reading, in light and dark, on a light chart, a dark chart and a light chart in dark mode, at 1440 and 390: for two frames the chart and its active mark were on screen with no band, then the band appeared at its place at full strength. It didn't glide, fade, change hue or blend mode, and the chart didn't move. **The cause:** ChartBand learned the chart's size from a ResizeObserver, whose first report comes a frame after the chart is painted, and then placed the band in an animation frame, one more. **The fix:** it measures the chart and places the band in layout effects, before the paint; only the glide between claims runs on animation frames. After it the band is in place from the Walkthrough's first frame and doesn't change, on a first and a second entry, in every context above, and on a new reading (Read another chart, another sample, Walkthrough). The glide between claims is as it was (mid-glide at 120ms, at once under reduced motion).

### 2026-12-02: Band transition options (still on the branch)

Adi doesn't like how the band morphs from one claim to the next. A workbench control, **Band transition** (`band=`), compares five, Glide first (today's, "/"'s). Durations and easing from the animations guidance: fades of 100–240ms, the old band leaving faster than the new one arrives, entrances on a strong ease-out (`cubic-bezier(0.32, 0.72, 0, 1)`), exits on ease-in (`cubic-bezier(0.4, 0, 1, 1)`); only Glide moves something on screen, so only it eases in and out.

| Option | The old band | The new band | Done by |
| --- | --- | --- | --- |
| Glide (today's) | moves and resizes into the new one, 320ms ease-in-out; the hue cross-fades over 150ms ease-out | | 320ms |
| Crossfade | fades out where it is, 140ms ease-in | fades in where it belongs, 200ms ease-out, at the same time | 200ms |
| Fade through | fades out, 100ms ease-in | then fades in, 140ms ease-out | 240ms |
| Reveal | fades out, 140ms ease-in | wipes in along its own extent, 240ms ease-out: left to right on Next, right to left on Back | 240ms |
| Cut | | appears at once | 0 |

- **Quick steps:** every option starts from where the band is. Glide glides on from its current place; the fading options are Web Animations, and a band that's leaving fades from its current opacity (and keeps its wipe where it got to), in the share of its fade it has left; a new band waits for that in Fade through. On each step the most visible band before it fades out as usual, the next most visible fades fast (60ms), and any fainter one is dropped, so bands never stack up: at most three, the third only for those 60ms. (Keeping only the newest old band first dropped a band still at 97% when a quick step came before the newer one had faded in; keeping only the most visible one still cut a band 41% wiped in, in Reveal.) Measured on production builds, bursts of five steps 35ms apart, repeated: no band showing more than 30% vanished from one frame to the next; at most two bands in Crossfade, one in Fade through, three for 60ms in Reveal.
- **Reduced motion:** Glide and Cut are instant; Crossfade, Fade through and Reveal are a plain 120ms crossfade, no wipe.
- **Entering the Walkthrough** the band is in place at once in every option (the first-frame fix): measured on every frame of a first and a second entry. In development React runs effects twice on mount, which first added a second, fading copy of the band; the layer for a claim already newest is now skipped.
- **The active mark's own change** is as it was (150ms).
- **Seen while checking:** in Crossfade and Reveal, where the old and new bands overlap (the same bar in both claims), their two hues multiply mid-transition into a darker, muddier patch for about 100ms; Fade through doesn't, since the two never overlap. And the keys: on the workbench, ←/→ with focus on the page switched sample sets instead of stepping, because the workbench's picker hears them first; the Walkthrough now takes them in the capture phase and marks them handled.
- **Code:** `ChartBand transition` and `direction` (the step's direction, for Reveal); each claim's layer carries its own hue (`chart-band-hues` in globals.css, moved from the band as a whole).

### 2026-12-02: Band transition, the crossfade family (still on the branch)

Adi kept Glide (still the default) and Crossfade, and asked for more in Crossfade's family: the old band fades out where it is and the new one fades in where it belongs, with no travel across the chart. Fade through, Reveal and Cut are gone, from the control and the code. Timing and easing from the animations guidance; the strong ease-out is `cubic-bezier(0.32, 0.72, 0, 1)`, the ease-in `cubic-bezier(0.4, 0, 1, 1)`, "ease" `cubic-bezier(0.25, 0.1, 0.25, 1)`.

| Option | The old band | The new band | Done by |
| --- | --- | --- | --- |
| Glide (default) | moves and resizes into the new one, 320ms ease-in-out; hue 150ms ease-out | | 320ms |
| Crossfade | fades out, 140ms ease-in | fades in, 200ms ease-out | 200ms |
| Clean overlap | fades out, 140ms ease-in, masked out where the new band is | fades in, 200ms ease-out; where it covers the old band it shows at full at once | 200ms |
| Soft scale | fades out, 140ms ease-in | fades in, 220ms ease-out, each area scaling from 97% about its own center | 220ms |
| Drift | fades out, 140ms ease-in | fades in, 220ms ease-out, each area settling 5px the way you step (from the left on Next, the right on Back) | 220ms |
| Blur in | fades out, 140ms ease-in | fades in, 220ms ease-out, from a 3px blur | 220ms |
| Slow crossfade | fades out, 240ms ease | fades in, 300ms ease | 300ms |

- **Clean overlap works.** The muddy patch wasn't the two bands multiplying into the chart: the band's layers are composited together first and only the result is multiplied in. It's the old and new hues (teal and coral, say) mixing halfway through the fade. With Clean overlap the old band is masked out where the new one is, and the new one is at full strength there from the first frame, so the shared area changes hue at once instead of passing through the mix; the rest crossfades. Seen on the real chart's Sep bar (in claims 1 and 2): maroon then muddy with Crossfade, coral from the first frame with Clean overlap. **It should apply to the whole family:** the same mix shows in Soft scale, Drift, Blur in and, longest, Slow crossfade. Not applied to them yet, so they can be compared as asked.
- **Soft scale and Drift move each area about its own box,** not the claim as a whole: scaling a claim with far-apart areas (EIA claim 7: 1950 and 2025) about its overall center would have pulled each about 8px toward the middle. Measured: each area's center holds (457.3 against 457.4px) while it scales.
- **Blur in holds 60fps** in Chromium: at normal speed every option, blur included, ran every frame at 16.7ms with none over 25ms; with the CPU throttled 4× every option, Crossfade too, misses one frame per step (the step's own re-render), blur no more than the rest. Headless Chromium rasterizes in software and frame timing doesn't see GPU raster cost, and Safari is known to be slower with blur, so it wants a look on a device.
- **Quick steps:** each starts from where the band is. On a step the most visible old band fades out as usual and the next most visible fades fast (60ms); the new band waits for that before it fades in, so at most two bands show at once (above 2%), and no band showing more than 30% vanishes from one frame to the next (three bursts of five steps 35ms apart per option). Glide glides on from where it is.
- **Reduced motion:** Glide is instant; every other option is a plain 120ms crossfade, no scale, drift, blur or overlap masking.
- **Entering** the band is in place at once in every option, first and second entry.

### 2026-12-02: Clean overlap decided, its stutter fixed, and view switch labels (still on the branch)

- **Decided: Clean overlap** (Adi) is how the band goes from one claim to the next, on "/" and the workbench. The Band transition control is gone, and with it Glide and the other options' code (ChartBand is the crossfade layers alone; its `slots`, `transition` and `direction` props are gone).
- **A stutter in it, found and fixed.** Adi saw it on the Pew watchdog chart, stepping back 8 → 7 → 6 → 5 at about 1392px. A per-frame log of every band layer (its strength, its colour, the shared spot) on 8 ↔ 7 ↔ 6 ↔ 5, single steps and fast, showed:
  - **Before, 8 → 7:** claim 7's box is wholly inside claim 8's band, so the "shared spot" was all of claim 7, shown at full in claim 7's hue in the first frame: a pop. Claim 8 stayed at full for three frames and its 140ms ease-in then barely moved (0.97, 0.91) and dropped late (0.25, 0.08, 0): pop, hold, drop. **7 → 6** (no overlap) only faded, so it read smoother, but the old band lagged the same way. Every step also sat still for a frame or two before anything moved, and one frame ran 33ms. Nothing remounted: the chart image and the band's SVG were the same elements throughout.
  - **The fix:** the shared spot is held at full but starts in the old band's colour and turns to the new one over the same 200ms (the browser interpolates it in Oklab, so it never passes through a darker mix); only the old band's fill is masked there, its outline fades like the rest; the old band fades out on easeOutCubic (`cubic-bezier(0.33, 1, 0.68, 1)`, 180ms), so it starts leaving at once; the new band fades in on the same curve (200ms); and every part of a step is given the same start time, the step's frame.
  - **After, 8 → 7:** frame 0 shows claim 7's box in claim 8's colour (nothing pops); then claim 8 0.75, 0.54, 0.38, 0.25, 0.16… while claim 7 0.23, 0.42, 0.58, 0.70, 0.80… and the shared spot's hue goes 60 → 45 → 18 → 343 → 319 → 306 → … → 292, all on the same frames. **7 → 6:** the same curves. On production builds, five runs of the whole sequence (45 runs of steps): every single step ran each frame at 17ms, a repeat 8 → 7 too; one 33ms frame, once, in a fast burst; fast steps (three, 40ms apart, Back and Next) showed at most two bands and nothing showing vanished. One 67ms frame on a first run's first step didn't come back in the five after it (a warm-up, not the band).
  - **EIA 1 → 2, 2 → 3, 7 → 8,** light and dark: the same curves; on 7 → 8 the shared spot starts in claim 7's lavender and turns to claim 8's apricot. Entering, the band is still in place at once; under reduced motion the same, at 120ms.
- **Option: View switch** (workbench, `viewlabels=`), from 640px: Icon only (today's), Icon and label, Label only ("Reading", "Walkthrough"), in `text-label`, the type of status chips and tags (`IconButton show`). Phones keep the icons; the pill stays 36px tall with its edge, the buttons 28px, the selected state as it was; the theme switch stays icon only. The header row fits one row at 640 and 768 with each: Icon and label makes the view switch 213px wide (157px to spare at 640), Label only 177px (193px). On the workbench its sample-set picker, floating at the top center, covers part of the wider switch at 640–768; "/" has no picker.

### 2026-12-02: An icon-only view switch, and a drop line gap option (still on the branch)

- **Decided: the view switch stays icon only** (Adi). The View switch control is gone, and with it the label options' code: IconButton's `show` option (only the view switch used it), its `/system` examples and its test. IconButton is as it was.
- **Option: Drop line gap** (workbench, `dropgap=`), the paste screen's drop box: the margin between its heading ("Drop a chart image here", "Choose a chart image" on a touch screen) and its formats line ("PNG, JPEG, WebP, or HEIC, up to 7 MB"). 4px (`spacing-1`, `mt-1`, today's), 6px (`spacing-1.5`), 8px (`spacing-2`) or 10px (`spacing-2.5`): all existing spacing steps, so no new token. **The visible gap,** from the heading's last baseline to the top of the formats line's capitals (the two line boxes add about 9.3px between them): 13.3, 15.3, 17.3 and 19.3px, the same at 1440 and 390, in light and dark. The gap from the formats line to Choose file stays 24px.

### 2026-12-02: An 8px drop line gap, two not-supported wordings, the page stays put under a message, and a 60 s estimate (still on the branch)

- **Decided: the drop line gap is 8px** (Adi): `spacing-2`, `mt-2`, between the drop box's heading and its formats line, on "/" and the workbench (it was 4px). The visible gap, the heading's last baseline to the top of the formats line's capitals, is 17.3px. The Drop line gap control is gone, with its `dropgap=` parameter and the setting.
- **Not supported, in two wordings** (Adi; `notSupportedMessage`, `src/lib/paste/failure.ts`). He uploaded an image that isn't a chart and was told "This looks like an abstract illustration chart, which is not supported by ChartReader at this time."
  - **Not a chart:** "This looks like an abstract illustration, which is not supported by ChartReader. Please upload a bar, histogram, area, line, donut, or scatter plot chart." No "chart" after the type, no "at this time".
  - **A chart ChartReader doesn't read** (a map, a table, a treemap): "This looks like a polar area chart, which is not supported by ChartReader at this time. Please upload …", as before.
  - Both keep "a" or "an" by the sound of the type, and never double "chart".
  - **How it tells them apart: from the words.** The read reports only `detectedType`, "a word or two" (the contract has no is-a-chart field). A type that says chart, graph, plot or diagram is a chart. Otherwise one that says picture (photo, illustration, drawing, logo, screenshot, text…) isn't. Otherwise one that names a kind of data graphic (map, table, matrix, treemap, heatmap, infographic, ranking, word cloud…) is a chart, and anything else isn't (`isChartType`).
  - **Every not-supported case in the eval's answer key reads as a chart**, as it should. The key has four (`test-set/answer-keys.json`: a map, a table, a dot plot, a ranked diagram), and the holdout two (a sunburst, a polar area). Every type the read has given them in `eval/results`: sunburst chart, polar area chart, dot plot, choropleth map, ranked list (and its infographic variants), ranking diagram, ranking infographic, checkmark matrix table, checkmark table, table, yes/no table. `failure.test.ts` holds each, with not-a-chart cases (abstract illustration, photo, logo, screenshot of a website, text document, line drawing, meme, handwritten note).
  - **"x / y" types** are named by the first: "table / checkmark matrix" → "a table chart".
  - **A sure answer would need the read to say it.** That's a field on the not-supported answer (say `isChart`) in the contract, the schema and the validation, and one line in the prompt's not-supported path, which is step 1 of the tested link-1 prompt (`src/lib/read/prompt.ts`). Any change there means running link 1 again (the full set was $6.74 on 2026-11-29) and the not-supported group, to show nothing else moved. Not done; the word test is what ships for now ([gaps](../design/gaps.md), item 49).
  - **The workbench's Failures set has a sixth tile, Not a chart:** an illustration of our own (`failures/not-a-chart.png`, drawn by `draw.py`) with a hand-written answer, not supported, `detectedType` "abstract illustration", the read's fixed message "Not supported yet." No stored run has one.
- **The page stays put when a message appears** (Adi). He was at the top of the paste page when he uploaded; when the message came back, the page scrolled down a bit: back from a read, the message was scrolled to the middle of the viewport (`scrollIntoView`).
  - **Now nothing scrolls to the message.** Back from a read (a failure path, a limit, a time-out, a HEIC that can't be opened), the page goes back to where it was when the file came in, before the first frame is drawn. The message takes focus with `preventScroll`. It's `role="alert"` either way, so a screen reader hears it.
  - **When the message lands above the screen** (the page was scrolled past the drop box, as at 390 from 700px down), scrollY grows by the message's height, so what's on screen doesn't move down. Chromium's scroll anchoring does this for a refused file; the page now does it itself for every message, so a read's message matches it, and Safari, which has no scroll anchoring, does the same. Anywhere else, scrollY doesn't change.
  - **Checked** on a production build, by drop, file picker and paste, at 1440 and 390, from the top and partway down (450px at 1440, 700px at 390), for every message: PDF, another type, too big, pasted text, a HEIC that can't be opened, reads off, not supported (both wordings), can't read reliably, crop to one chart, the daily limit, the monthly cap, a time-out, a failed read and unavailable (the read's answers mocked; nothing was spent). 172 cases. Nothing on screen moved in any of them. scrollY was unchanged in the 129 where the message was on screen or below it, and grew by the message's height (72–119px) in the 43 where it landed above the screen. The same with scroll anchoring turned off, and with one message replacing another.
- **The read's estimate is 60 s** (Adi; `READ_ESTIMATE_MS`, `src/lib/paste/countdown.ts`; it was 65 s). The countdown starts at "Estimated time remaining: 60 seconds". The Loader's words move on every third of it, 20 s each, so "Checking for traps" arrives at 40 s. "Almost done" comes at 60 s, and "Taking longer than usual" 30 s past, at 90 s. The workbench's Wait preview "65 s" is now "60 s" (`wait=60`), a read that ends on the estimate.

### 2026-12-02: The word-based chart check stays, and status transition options (still on the branch)

- **Decided: the not-supported wording keeps the word-based chart check** (Adi): no prompt or schema change, no paid run. [Gaps](../design/gaps.md) item 49 stays open as it is.
- **Option: Status transition** (workbench, `status=`): how the Loader's words change from one step to the next ("Finding the axes" → "Reading the values" → "Checking for traps"). Adi likes today's and wants to compare smoother ones. A `transition` prop on Loader (CANDIDATE), passed by PasteFlow's settings; "/" uses today's.

| Option | The old words | The new words | Whole change |
| --- | --- | --- | --- |
| Today's fade (default) | go at once | fade in, 300ms, `ease-fade` `cubic-bezier(0.32, 0.72, 0, 1)` | 300ms |
| Blur crossfade | fade out, blurring to 4px, 180ms ease-in `cubic-bezier(0.4, 0, 1, 1)` | fade in from a 4px blur to sharp, 280ms ease-out `cubic-bezier(0.23, 1, 0.32, 1)`, at once | 280ms |
| Rise | rise 6px and fade out, 160ms ease-out `cubic-bezier(0.23, 1, 0.32, 1)` | 90ms later, come up 6px and fade in, 300ms, the same ease-out; clipped to the line's box | 390ms |
| Letter stagger | fade out, 150ms ease-in | then each letter fades in and rises 3px, 260ms ease-out, 16ms after the one before ("Checking for traps": the last letter starts 272ms in) | about 680ms |
| Soft fade through | fade out, 320ms ease-in-out `cubic-bezier(0.45, 0, 0.55, 1)` | then fade in, 480ms, the same ease-in-out | 800ms |

- **The line keeps its place and height.** The four new options stack the leaving words, `aria-hidden`, in the same grid cell as the live region until their exit ends (`status-swap`, `globals.css`). Measured every frame through the change, at 1440 and 390, light and dark: the line's top and height, the countdown and the note moved 0px in every option.
- **Rise's exit is an ease-out**, not the ease-in the other exits use: with an ease-in the old words lingered at half strength while the new ones rose into them, and the two lines collided for about 100ms (the first try: 180ms ease-in out, the new 60ms later).
- **Screen readers:** the live region (`role="status"`) holds only the current words, whole. Letter stagger's letters are `aria-hidden` beside an `sr-only` copy. Each change was announced once, "Finding the axes" then "Reading the values", never per letter or twice; the accessibility tree shows "status: Reading the values".
- **Reduced motion:** the four new options are the same plain crossfade, 150ms both ways (`ease-fade`), with no blur, rise or letters. Today's keeps its own rule: the words change without a fade.
- **At a real read's pace** (Wait 60 s): every option changes at 20 s and 40 s with the countdown at 40 and 20 seconds left, and the read ends at 60 s. Watched frame by frame (the animations paused and stepped) at 1440 light and 390 dark.
- **Timings are tokens** (`--status-*` and `--ease-status-*` in `globals.css`, CANDIDATE), so the picked one can keep its numbers and the rest go.

### 2026-12-02: Status transition, opacity only (still on the branch)

- **Kept** (Adi): Today's fade, still the default, and Soft fade through. **Removed:** Blur crossfade, Rise and Letter stagger, from the control and the code (their tokens, keyframes and Loader's letter spans).
- **Added:** four more in the same family, opacity only, no blur, movement or letters. Every option is now one rule (`status-swap`, `globals.css`): an exit, an entrance and the lag between them, set per option from `--status-*` tokens.

| Option | The old words | The new words | Whole change | Line near empty (both under 10%) |
| --- | --- | --- | --- | --- |
| Today's fade (default) | go at once | fade in, 300ms, `ease-fade` `cubic-bezier(0.32, 0.72, 0, 1)`; at 90% by 110ms | 300ms | none |
| Slow fade in | go at once | fade in, 500ms, a gentle ease-out (sine) `cubic-bezier(0.61, 1, 0.88, 1)`; at 90% by 360ms | 500ms | about 30ms |
| Crossfade | fade out, 400ms | fade in, 400ms, at the same time; both ease-in-out (sine) `cubic-bezier(0.45, 0, 0.55, 1)` | 400ms | none; both legible at once for about 70ms |
| Quick fade through | fade out, 190ms | then fade in, 290ms; ease-in-out | 480ms | about 110ms |
| Overlapped fade through | fade out, 320ms | from halfway (160ms), fade in, 440ms; ease-in-out | 600ms | none; a faint overlap |
| Soft fade through | fade out, 320ms | then fade in, 480ms; ease-in-out | 800ms | about 180ms |

- **Dropped: Fade through with a breath** (out 320ms, 120ms empty, in 460ms, 900ms). Soft fade through's curves already leave the line near empty for about 180ms; the breath stretched that same pause to about 300ms and ended 105ms later, the same move a little slower.
- **Slow fade in** has no leaving words (they go at once, as today's), so only one line is ever in the cell.
- **Checked** as before, at 1440 and 390, light and dark, through Wait 40 s: the line's top and height, the countdown and the note moved 0px in every option, and each change was announced once ("status: Reading the values"). Watched frame by frame (paused and stepped) at 1440 light and 390 dark. At a real read's pace (Wait 60 s) every option changes at 20 s and 40 s and ends at 60 s. Under reduced motion every option but today's is a plain 150ms fade (Slow fade in: the new words only; the others: a crossfade); today's still changes without a fade.

### 2026-12-02: The status words: Overlapped fade through, decided (still on the branch)

- **Decided** (Adi): **Overlapped fade through** is how the Loader's words change from one step to the next ("Finding the axes" → "Reading the values" → "Checking for traps"), on "/" and the workbench, wherever the Loader's words change.
  - **The old words** fade out over **320ms**.
  - **The new words** start fading in **halfway through, at 160ms**, over **440ms**.
  - Both **ease-in-out (sine), `cubic-bezier(0.45, 0, 0.55, 1)`**, opacity only. **600ms in all.**
  - **Reduced motion:** a plain **150ms** crossfade (`ease-fade`).
  - **The words' first appearance is unchanged:** a 300ms fade-in (`animate-fade-in`), and none under reduced motion. The decision is about one step's words giving way to the next.
- **How:** the leaving words stay, `aria-hidden`, in the same grid cell as the live region until they've faded (`status-swap`), so the line keeps its place and height. The tokens are `--status-out`, `--status-in`, `--status-in-lag`, `--status-reduced` and `--ease-status` (`globals.css`). The live region holds only the current words.
- **Removed:** the Status transition control (`status=`), Loader's `transition` prop, and the other options' code and tokens: Today's fade (as a change), Slow fade in, Crossfade, Quick fade through and Soft fade through.
- **Checked** on a production build:
  - at 1440 and 390, light and dark: the line's top and height, the countdown and the note moved 0px through a change, and each change was announced once ("status: Reading the values");
  - at a real read's pace (Wait 60 s): changes at 20 s and 40 s with the countdown at 40 and 20 seconds left, and the end at 60 s;
  - on "/": the browser runs exactly 320ms out, and 440ms in after 160ms, both on `cubic-bezier(0.45, 0, 0.55, 1)`;
  - under reduced motion: 150ms out and 150ms in.

### 2026-12-02: On phones, the Walkthrough's pager in the flow, and one subheading → chart gap (still on the branch)

Two phone changes (under 640px) from Adi. Desktop and tablet are unchanged.

**The Walkthrough's pager on phones.**
- **In the page's flow,** at the end, after the note, so you scroll down to reach it, like the reading's action bar: the page's background, the 1px hairline on top, the safe area at the very bottom (`pager-end`). From 640px it's still sticky at the viewport's bottom, with the content centered between it and the header row.
- **The note's room is reserved on phones too:** every claim's note sits in the same grid cell, only the current one visible, so the cell is the longest note at this width, as on tablets and desktops. Stepping while scrolled to the bottom, Back and Next don't move.
- **No clearance padding to remove.** The bar was sticky, not fixed, so nothing padded the note for it. The 48px (`block`) between the note and the bar is the page's end gap, the same as the reading's between its notes and its action bar, and it stays.
- **Checked:**
  - **What:** the nine samples and a real read (a stored link-1 run's reading, mocked; nothing spent), light and dark, at 390 and 320.
  - **Results:**
    - the bar is in the flow, below the fold at the top, and 48px under the note;
    - stepping through every claim and back at the bottom moved Next 0px and the page's height 0px;
    - the current marker stayed in view in the scrolling row every time;
    - on "/" the bar's bottom meets the screen's bottom at the end (the workbench adds 72px under it for its own panel).
  - **768 and 1440:** the bar is sticky, its bottom on the viewport's.
- **The empty space** under a short note, at most (the longest note's height minus the shortest's):

| Sample | 390 | 320 |
| --- | --- | --- |
| BLS productivity | 150px | 176px |
| BLS earnings and CPI | 55px | 28px |
| BLS CPI categories | 56px | 84px |
| EIA electricity losses | 28px | 74px |
| Pew tax frustrations | 111px | 139px |
| Pew news watchdog | 195px | 223px |
| OWID China income | 84px | 111px |
| OWID poverty lines | 74px | 46px |
| OWID tobacco use | 84px | 140px |
| A real read (9 claims) | 49px | 66px |

  Pew watchdog is the one that shows: its claim 8 is 324px at 390 (380px at 320), more than twice its short notes, so claims 2–5 have a visible empty band of about 200px above the pager. BLS productivity is next. The others leave under about 140px.

**One subheading → chart gap on phones.**
- Measured from the subheading's last baseline to the chart's top edge, on all nine samples:

| | Walkthrough | Reading, before | Reading, after |
| --- | --- | --- | --- |
| 390 | 48px | 57px | 48px |
| 320 | 48px | 57px | 48px |
| 768 | 48px | 57px | 57px (unchanged) |
| 1440 | 48px | beside the chart (no such gap) | unchanged |

- **How:** the reading's header is trimmed at the subheading's baseline on phones only (`ReadingHeader trim="phone"`, `max-sm:text-box-end`), so its `block` (48px) gap is the gap you see. The 9px was the subheading's leading under its letters.
- **Tablets (640–1023px)** still measure 57px in the reading against the Walkthrough's 48px, as before; they stay as they are.

### 2026-12-02: Merged into main (Adi: "Merge it")

Adi approved merging the branch into main. Three things decided with it:

- **The subheading → chart gap is 48px** in the Walkthrough: `block`, measured from the subheading's last baseline (the header is trimmed, `text-box-end`) to the chart's top edge, the same as the chart → "What it shows". 44, 36 and 32px weren't taken. The Subheading gap control (`headgap=`) and the Walkthrough's options in the view store (`readingView.ts`) are gone; the Walkthrough has no workbench options left.
- **Phones' Back and Next are filled, arrow-only buttons** (Adi signs off by approving this merge): primary 38px squares (`Button size="icon-compact"`), named "Back" and "Next", with the 44px touch circle, pulled 4px into the gutter. From 640px they keep their words. It's the second single-icon action after the questions page's Back (`DESIGN.md`, "Choosing between look-alikes").
- **The phone note area stays reserved at the longest note's height** (Adi's decision), so Back and Next don't move as you step while scrolled to the bottom, though it leaves an empty band under a short note on Pew watchdog (up to 195px at 390, 223px at 320) and BLS productivity (150px, 176px).

### 2026-12-02: The site's icons and share metadata (on the branch)

Adi's icon and share card. Favicon and touch icon only: no web manifest or Android icons (Adi's choice).

- **The icon** was Phosphor's "presentation-chart" in the dark primary colors for a day; it's replaced by Adi's own mark (below, "ChartReader's mark"), and Phosphor's icon and its credit are gone with it. Phosphor isn't used anywhere else.
- **Share metadata** (`layout.tsx`):
  - Open Graph: title "ChartReader", the description, `siteName`, type `website`, url "/".
  - The Twitter card is `summary_large_image`.
  - The image is Adi's `opengraph-image.jpg` (1200 × 630), with its alt text in `opengraph-image.alt.txt`: "ChartReader reading a BLS labor productivity chart: a headline and subheading beside the chart with numbered marks, and the reading's claims and limits below."
  - Next 16 gives the Twitter card the same image (`twitter:image`, with its alt, type and size), so there's no separate `twitter-image`.
  - `page.tsx` no longer sets its own Open Graph and Twitter card (it had a `summary` card), so the layout's apply.
  - **Checked** in the built `<head>`: `og:image` is `https://adi-chartreader.vercel.app/opengraph-image.jpg?…` (absolute, from `metadataBase`), 1200 × 630, `image/jpeg`, with `og:image:alt`, and there are `twitter:card` `summary_large_image` and `twitter:image`.
- **Theme color** (`viewport` in `layout.tsx`): the page's color by the device's setting, light #fcfcfc (`oklch(0.99 0 0)`) and dark #131313 (`oklch(0.185 0 0)`), as two `theme-color` tags with `prefers-color-scheme` media. The in-app theme switch can't reach them.
- **robots.txt** (`robots.ts`): allows "/", and disallows `/proto`, `/system`, `/test-screen` and `/test-questions`, which are noindex already. No sitemap for one page.
- **`/system`** has an Icons section: the icon at 16, 32 and 48 and the favicon at 16 and 32 on light and dark, the touch icon at 180, and the share image with its alt text.

### 2026-12-03: ChartReader's mark, "Even rise" (on the branch)

Adi's own mark replaces the Phosphor icon as the site's icon. The sources are his, in `design/brand/`:

- `chartreader-mark.svg`: the favicon, the tile with smoothed corners. `src/app/icon.svg` is this file, byte for byte.
- `chartreader-mark-square.svg`: the same mark on a full-bleed square tile, the source for the touch icon (iOS rounds it).

**The mark, on an 80 grid** (checked against the files):

- **Shapes:** a circle, a middle bar and a tall bar, rising left to right on one baseline (y 55.3).
- **Width:** each is 13.6 wide.
- **Heights:** 13.6 (the circle), 20.4 and 30.6.
- **Gaps:** the bars are 3.4 apart (x 32.9–46.5, then 49.9–63.5). The circle sits 2.8 from the middle bar, optically matched, measured from its nominal 13.6 size.
- **Overshoot:** the circle is 2% larger than nominal (r 6.94 for 6.8), so it reads as tall as a 13.6 bar.
- **Centering:** the group runs 16.5–63.5 nominal, centered on the tile's 40, and spans y 24.7–55.3, centered at 40.
- **Colors** (all hue 249, the primary's):
  - the tile `#09426f`, oklch(0.370 0.095 249);
  - the circle and the middle bar `#578bbd`, oklch(0.621 0.094 249);
  - the tall bar `#bfdbf8`, oklch(0.880 0.050 249).
- **Corners:** 60% corner smoothing, the tile at r 15 and the bars at r 3.4, drawn as paths (arcs joined by curves), not `rx`.
- **One version for both themes:** Adi chose not to switch it by color scheme.

**The files:**

- `scripts/icons.mjs` now reads the two `design/brand` files. Chromium draws each size from the SVG: `favicon.ico` at 16, 32 and 48px from the mark, and `apple-icon.png`, 180 × 180, opaque RGB, from the square.
- **Checked:** a fresh, separate render of the sources pixel-matches every one of them, with a maximum channel difference of 0.

**Seen** at 16, 32 and 48 on mock light and dark tab bars (at 1× and 2×), and at 180, rounded as iOS would and square:

- **Nothing looks off.** At every size the circle and two rising bars read as a chart.
- **At 16px on a 1× screen** it still reads, with two things to know:
  - the circle is a dot of about 3px, and the shapes' edges are soft, because they fall between pixels (a 13.6 width is 2.7px);
  - the circle and the middle bar are 2.9:1 against the tile and the tall bar 7.3:1, so the tall bar leads, as drawn.
- **At 2×, 32 and 48** it's crisp.
- **On a dark tab bar** the tile (#09426f) stands clear of the strip, where the Phosphor icon's navy tile almost vanished.
- **At 180** the mark sits centered.

### 2026-12-03: The mark's tile, lighter for Safari (on the branch)

- **Why:** Safari put a white plate behind the dark-mode favicon: the `#09426f` tile (oklch 0.370) was too dark against its tab bar, only 1.59:1 against a #1f1f1f bar. The earlier check ("On a dark tab bar the tile stands clear of the strip") was a mock Chrome tab bar; Safari judges it for itself.
- **Adi's pick** (`design/brand/`, 090abbd), all hue 249; geometry and the 60% corner smoothing unchanged:
  - **The tile:** ChartReader's blue at L 0.55, as a top-to-bottom gradient, L 0.55 ± 0.08 with the light end on top: `#4d8ecb`, oklch(0.630 0.114 249), to `#195e98`, oklch(0.471 0.115 249). It's a `linearGradient` in both files.
  - **The circle and the middle bar:** `#84b3e2`, oklch(0.751 0.085 249).
  - **The tall bar:** `#e8f3ff`, oklch(0.959 0.020 250).
- **The files:** `src/app/icon.svg` is `chartreader-mark.svg`, byte for byte. `favicon.ico` (16, 32, 48) and `apple-icon.png` (180, opaque RGB, from the square) were made again with `scripts/icons.mjs`.
- **Checked:**
  - **Pixels:** all four match a fresh render with a maximum channel difference of 0.
  - **The gradient is drawn, not flattened:** down the touch icon's left edge the tile runs from `#4c8dca` at the top through `#3376b1` to `#195e98` at the bottom, 110 distinct colors.
- **Against a dark tab bar (#1f1f1f):**
  - the tile's average, `#3476b2`, oklch(0.552 0.115 249), is **3.44:1**, up from 1.59:1;
  - its top is 4.75:1 and its bottom 2.43:1.
- **The trade:** on the lighter tile the mark's own shapes stand out less than they did on the dark one.
  - The circle and the middle bar are 2.1–2.5:1 against the tile behind them (2.9:1 before).
  - The tall bar is 3.8–4.9:1 (7.3:1 before).
- **Seen** at 16, 32 and 48 on mock light and dark tab bars (1× and 2×), and at 180, rounded as iOS would and square:
  - **Nothing looks off.** The tile now stands clearly apart from a dark bar and still reads on a light one.
  - **At 16px on a 1× screen** the circle and the middle bar are softer than before, and the near-white tall bar leads. The rising shape still reads.
  - **At 2×, 32 and 48** it's crisp, and at 180 it's centered with the gradient visible.
- **Not checked:** Safari itself, which isn't available here. Whether it still draws a plate is for Adi to confirm on his Mac.

### 2026-12-03: The mark's gradient, its top darkened (on the branch)

**Adi's pick** (`design/brand/`, d6824ac). Geometry and the 60% corner smoothing are unchanged.

- **The tile** is a gradient from top to bottom:
  - top: `#2869a4`, oklch(0.509 0.114 249), L 0.51 (it was `#4d8ecb`, L 0.630);
  - bottom: `#195e98`, oklch(0.471 0.115 249), L 0.471, unchanged.
- **The circle and the middle bar:** `#72a0ce`, oklch(0.691 0.084 249) (were `#84b3e2`).
- **The tall bar:** `#e5f2ff`, oklch(0.955 0.022 248) (was `#e8f3ff`).

**The files.** `src/app/icon.svg` is `chartreader-mark.svg`, byte for byte. `favicon.ico` (16, 32, 48) and `apple-icon.png` (180, opaque RGB, from the square) were made again with `scripts/icons.mjs`.

**Checked.**

- **Pixels:** all four match a fresh render with a maximum channel difference of 0.
- **The gradient is drawn,** not flattened: 34 distinct colors down the touch icon's left edge, from `#2869a4` through `#20639e` to `#195e98`. It's a gentle ramp now that the ends are close.

**Contrast**, WCAG ratios:

| | Ratio | Before |
| --- | --- | --- |
| The tile's average, `#20639e`, oklch(0.488 0.115 249), against #1f1f1f | **2.62:1** | 3.44:1 |
| Its top against #1f1f1f | 2.86:1 | |
| Its bottom against #1f1f1f | 2.43:1 | |
| The first tile, `#09426f`, against #1f1f1f (Safari put a plate behind it) | 1.59:1 | |
| The circle and the middle bar against the tile behind them | 2.26–2.36:1 (2.29:1 against the average) | 2.1–2.5:1 |
| The tall bar against the tile behind it | 5.30–5.71:1 (5.53:1 against the average) | 3.8–4.9:1 |

**Seen** at 16, 32 and 48 on mock light and dark tab bars (1× and 2×), and at 180, rounded as iOS would and square:

- **Nothing looks off.** The tile still stands apart from a dark bar, and the tall bar reads more strongly than in the last version.
- **The gradient** is barely visible below 48px (a flat blue there) and shows at 180.
- **At 16px on a 1× screen** the circle and the middle bar stay soft, as before.

**Not checked: Safari.** The average sits between the first tile, which got the plate (1.59:1), and the last, which Adi didn't report a plate for (3.44:1), so whether Safari plates this one is for Adi to confirm on his Mac.

### 2026-12-03: The mark's gradient top at L 0.57, Adi's final pick

**Adi's final pick** (`design/brand/`, 75437c1), over L 0.63 and L 0.51 above: he approved it with the merge into main ("Merge it"). Geometry and the 60% corner smoothing are unchanged.

- **The tile** is a gradient from top to bottom:
  - top: `#3b7bb7`, oklch(0.569 0.114 249), L 0.57 (it was `#2869a4`, L 0.509);
  - bottom: `#195e98`, oklch(0.471 0.115 249), unchanged.
- **The circle and the middle bar:** `#7ba9d8`, oklch(0.720 0.085 250) (were `#72a0ce`).
- **The tall bar:** `#e5f2ff`, oklch(0.955 0.022 248), unchanged.

**The files.** `src/app/icon.svg` is `chartreader-mark.svg`, byte for byte. `favicon.ico` (16, 32, 48) and `apple-icon.png` (180, opaque RGB, from the square) were made again with `scripts/icons.mjs`.

**Checked.**

- **Pixels:** all four match a fresh render with a maximum channel difference of 0.
- **The gradient is drawn:** 77 distinct colors down the touch icon's left edge, `#3a7ab6` → `#2a6ca7` → `#195e98`.

**Contrast**, WCAG ratios:

| | L 0.57 (this) | L 0.51 | L 0.63 |
| --- | --- | --- | --- |
| The tile's average against #1f1f1f | **2.99:1** (`#2a6ca8`, oklch 0.519 0.116 249) | 2.62:1 | 3.44:1 |
| Its top against #1f1f1f | 3.69:1 | 2.86:1 | 4.75:1 |
| Its bottom against #1f1f1f | 2.43:1 | 2.43:1 | 2.43:1 |
| The circle and the middle bar against the tile behind them | 2.18–2.44:1 (2.23:1 against the average) | 2.26–2.36:1 | 2.1–2.5:1 |
| The tall bar against the tile behind it | 4.45–5.30:1 (4.85:1 against the average) | 5.30–5.71:1 | 3.8–4.9:1 |

The first `#09426f` tile, which Safari put a plate behind, was 1.59:1.

**Seen** at 16, 32 and 48 on mock light and dark tab bars (1× and 2×), and at 180, rounded as iOS would and square:

- **Nothing looks off.** The tile stands apart from both bars.
- **The gradient** shows at 48 and 180 and is faint at 16 and 32.
- **At 16px on a 1× screen** the circle and the middle bar stay soft and the tall bar leads, as in the earlier versions.

**Not checked: Safari.** Whether it plates this tile is for Adi to confirm on his Mac.

**Merged into main** with Adi's approval ("Merge it"):

- the mark at top L 0.57, as `icon.svg`, `favicon.ico` and `apple-icon.png`;
- the share image and its metadata;
- the theme color;
- `robots.txt`.

### 2026-12-03: On tablets, the Walkthrough's text column is the reading's (on the branch)

**Adi's change.** On tablets, 640px up to where the reading goes to its desktop layout (`side`, 1024px), the Walkthrough's text is as wide as the reading's at the same width, so switching views doesn't re-wrap it or move its left edge. That covers the overline, the headline, the subheading, and the note's column with its label row.

**How**, with the reading's own tokens, no new values:

- **The text column:** `max-w-page` inside `px-gutter` on tablets (`sm:max-w-page`). It stays `max-w-chart` on phones, where both views are already the full width inside the gutter, and `max-w-question` from 1024px.
- **The header:** the Walkthrough now uses `layout="side"`, as the reading does. The default `stacked` layout capped the subheading at 620px (`max-w-lede`), which would still have re-wrapped it at 768. On phones and desktops the column is narrower than either cap, so nothing changes there.
- **The chart keeps its size:** 560px (`max-w-chart`), centered in the wider column. From 1024px it's the column's 618px as before (`side:max-w-none`).
- **From 900 to 1023px** the reading's notes are two columns, so the note takes the left one, as wide as "What it shows" there. That's NoteColumns' own grid: `reading:grid-cols-2`, `gap-x-column`.
- **Unchanged:** the 48px gaps from the trimmed text, vertical centering, the sticky bar and its pager (still 560px wide on tablets), and the reserved note height. The note height re-measures itself: it's a grid cell sized by the longest note at the new width.

**Measured** on a production build: the text column's left edge + width, in px.

| Width | Reading | Walkthrough, before | Walkthrough, now |
| --- | --- | --- | --- |
| 390 | 16 + 358 | 16 + 358 | 16 + 358 (unchanged) |
| 640 | 24 + 592 | 40 + 560 | 24 + 592 |
| 768 | 24 + 720 | 104 + 560 | 24 + 720 |
| 834 | 24 + 786 | 137 + 560 | 24 + 786 |
| 900 (header / note) | 24 + 852 / 24 + 402 | 170 + 560 | 24 + 852 / 24 + 402 |
| 1000 (header / note) | 24 + 952 / 24 + 452 | 220 + 560 | 24 + 952 / 24 + 452 |
| 1024 | 24 + 464, beside the chart | 203 + 618 | 203 + 618 (unchanged: desktop) |
| 1440 | 94 + 602, beside the chart | 411 + 618 | 411 + 618 (unchanged) |

- **Matrix:** 640, 768 and 834, light and dark, the nine samples and a real read (mocked; nothing spent).
- **Identical in both views:** the header, the headline and the subheading, the label row and the note's column, in left edge, width and line count.
- **Gaps:** both 48px.
- **Pager:** it didn't move over every step.
- **The chart is unchanged:** 560 × 400 (560 × 420 for the real read) at 40, 104 and 137px from the left, as before.
- **At 1024px and up** the views differ, as before. That's the desktop layout, which stays as it is.

**Still different: the claim's text itself.** In the reading a note sits beside its 26px list marker, so its text starts 40px in. At 768 it's 64 + 680 against the Walkthrough's 24 + 720, and the same at every width (phones 56 + 318 against 16 + 358). So a claim's sentence can still wrap differently between the views. Indenting the Walkthrough's note by the marker's column would match it; that's for Adi to decide.

### 2026-12-03: On tablets, the claim fills the width and the Walkthrough starts at the top (on the branch)

Adi's answer, and one more tablet change (640 to 1023px). Phones and desktops are unchanged.

- **The claim fills the width.** The note spans the full text column, as the header does: the "What it shows · Claim n of m" row, its rule, the claim's text and its tag row. That's 24 + 592 at 640, 24 + 720 at 768, 24 + 786 at 834 and 24 + 975 at 1023.
  - There's no list marker and no indent: Adi's answer to the question above.
  - The reading's left notes column from 900px is no longer used.
  - The reserved note height is the grid cell, so it sizes itself to the longest note at the new width.
- **Top-aligned, not centered,** on tablets. The content starts `page-start` (24px) under the header row, as the reading does, so the overline is 80px from the top in both views.
  - The vertical centering is now from 1024px only (`side:justify-center`); phones were already top-aligned.
  - The sticky bar and its pager are unchanged, and the content never sits under either bar.
- **Unchanged:** the chart, 560px and centered, and the 48px gaps.

**Measured** on a production build at 640, 768, 834 and 1023, light and dark, the nine samples and a real read (mocked; nothing spent):

- **Text column:** the header is the same left edge and width in both views.
- **The note** is 24 + 592, 24 + 720, 24 + 786 and 24 + 975, the header's width.
- **The overline's top** is 80px in both views.
- **Gaps:** 48 / 48.
- **The pager** didn't move over every step.
- **At the scroll's end** the note sits 24px or more above the bar.
- **The chart** is unchanged: 560 wide, at 40, 104, 137 and 231.5px from the left.

**Centering, in tall windows,** measured as the space above the header against the space below the note:

| Width | Above | Below |
| --- | --- | --- |
| 768 | 24 | 303 (top-aligned) |
| 1024 | 118 | 118 (centered, as before) |
| 1440 | 115 | 115 (centered, as before) |
| 390 | 24 | 48 (as before) |

**Two test artifacts, not changes:**

- At 640 the workbench's floating sample picker covers part of the view switch, so a scripted click scrolls the page 20px to reach it. Clicked through the DOM, the page stays at 0. `/` has no picker.
- On the workbench the bar sits above the panel's own 72px of room at the scroll's end.

### 2026-12-03: On tablets, the Walkthrough's vertical spacing is the reading's (on the branch)

Adi's change, 640 to 1023px only. Switching views now moves nothing vertically either: the overline, the chart's top and bottom, and the "What it shows" row sit at the same y in both views.

**Subheading → chart.** The reading's header isn't trimmed on tablets (`trim="phone"`), so its `block` (48px) runs from the subheading's line box, and the chart starts about 9px lower than the Walkthrough's trimmed 48px. Adi saw about 7px at 826px. The Walkthrough now does the same on tablets:

- the header is untrimmed there, with `block` to the chart;
- `ReadingHeader trim="not-tablet"` means trimmed on phones and from 1024px.

**Chart → "What it shows".** Under its chart the reading has its caption ("Hover or focus a mark…", `mt-3` and one `text-caption` line), then `mt-section` (64px) to an untrimmed section header. On tablets the Walkthrough holds the same room without the caption:

- an empty, `aria-hidden` block, `mt-3` and one `text-caption` line tall (`h-lh`);
- then `mt-section` to the section header, untrimmed on tablets (`SectionHeader trim="not-tablet"`, through `Overline trim="start-not-tablet"`);
- the caption is one line at every tablet width, mouse or touch, so the empty line matches it.

**Unchanged:**

- **Phones and from 1024px:** the Walkthrough keeps its equal 48 / 48 gaps from the trimmed text, and its centering from 1024px. Measured 48 / 48 at 390, 1024 and 1440, light and dark.
- **The reserved note height** is the grid cell, so it sizes itself.

**Measured** on a production build: 640, 768, 834 and 1023, light and dark, the nine samples and a real read (mocked; nothing spent). The four y positions (page px from the top) match in both views in all 80 views:

| Width | Overline | Chart top | Chart bottom | "What it shows" | Readings |
| --- | --- | --- | --- | --- | --- |
| 640 | 80 | 319.4 to 352.5 | 719.4 to 752.5 | 814.2 to 847.3 | by headline length; the real read 324.5 / 744.5 / 839.3 |
| 768 | 80 | 293.6 or 327.8 | 693.6 or 727.8 | 788.5 or 822.7 | the real read 293.6 / 713.6 / 808.5 |
| 834 | 80 | 294.8 or 329.6 | 694.8 or 729.6 | 789.6 or 824.4 | the real read 294.8 / 714.8 / 809.6 |
| 1023 | 80 | 298 | 698 | 792.8 | the real read 298 / 718 / 812.8 |

- **The chart's bottom → "What it shows"** is 94.8px in both views: the caption's 12 + 18.85, then 64.
- **The pager** didn't move over every step.
- **At the scroll's end** the note sits at least 24px above the bar.

### 2026-12-03: On tablets, Back and Next on the text column's edges (on the branch)

**Adi's change, 640 to 1023px only.**

- **The change:** the pager bar's inner column is the text column, the reading's `max-w-page` inside the gutter (`sm:max-w-page`). So Back's left edge is the column's left edge and Next's right edge is its right edge, 24px in from the window's.
- **The markers** stay centered between them, on one row.
- **Unchanged:** the buttons' style (primary, no fill when disabled) and size (`action`, 38px); the bar's hairline, background and safe area; phones (Back and Next pulled 4px into the gutter, a scrolling row at nine claims) and desktops (618px).

**Measured** on a production build at 640, 768, 834 and 1023, light and dark, with seven claims (BLS earnings and CPI) and nine (BLS CPI categories, and a real read):

| Width | Back's left | Next's right | The text column | Before |
| --- | --- | --- | --- | --- |
| 640 | 24 | 616 | 24 to 616 | 40 to 600 |
| 768 | 24 | 744 | 24 to 744 | 104 to 664 |
| 834 | 24 | 810 | 24 to 810 | 137 to 697 |
| 1023 | 24 | 999 | 24 to 999 | 231.5 to 791.5 |

- **The markers** are on one row and don't scroll at any tablet width, as before.
- **Centering:** the markers' middle is within 1px of the bar's, at every step. The 1px is "Back" and "Next" being slightly different widths, and it's the same on desktops.
- **Phones** (390) and **desktops** (1024, 1440) measure the same before and after.

### 2026-12-03: The daily limit's message, in Adi's words (on the branch)

**The message** a visitor sees when they've used today's reads (`liveMessage`, `src/lib/paste/live.ts`), exactly:

> You’ve reached today’s limit of 5 reads. ChartReader is free, but every read costs a little to run, so a daily limit keeps it free for everyone. You can read another chart after {time}, or try a sample below.

- **The 5** is `DAILY_READS` (`src/lib/read/live/limits.ts`), the limit the server enforces, not a copy. That module imports only a type, so the client can use it.
- **{time}** is the same reset time as before (the server's `retryAt`), in the same format ("3:08 PM").
- **Apostrophes are curly**, as elsewhere.
- **Only this message changed.** The monthly cap's and the others are as they were.

**The workbench's Failures set** has a seventh tile, **Daily limit**:

- It's the BLS productivity chart, marked `refusal: "daily_limit"`.
- It runs the loader, then comes back with this message, as a real refused read does (a refused file's width), its reset time four hours on.
- It's a stand-in: the daily limit is the server refusing a read, not a reading, so there was no stored answer to show.

**Checked** on a production build:

- **Wrapping:** 3 lines at 1440 and 768, 620px wide (`max-w-lede`), and 5 lines at 390, in light and dark.
- **The page stays put:** 18 cases per theme, at 1440, 768 and 390, from the top and partway down, by drop, file picker and paste. Nothing on screen moved.
  - scrollY is unchanged except at 390 scrolled past the drop box: there it grows by the message's height (143px), so what's on screen stays still.

### 2026-12-03: A message out of view takes the page to the top (on the branch)

**Adi's note.** When a message appears in the drop box (any of them: a refused file, not supported, can't read, crop, the daily limit, the monthly cap, a failed or timed-out read, reads off), where the page goes depends on where the visitor is:

- **The message would be out of view above the viewport.** The visitor has scrolled past the drop box, so the page scrolls all the way to the top (scrollY 0) and they see the drop box and its message.
  - It's smooth, or a jump under reduced motion.
  - "Out of view" is the message's own box after it renders: its bottom edge above the top of the viewport (below the header row when that's pinned; it isn't, it scrolls away), at the scroll position that keeps what's on screen still.
- **Any part of it is on screen:** as before (2026-12-02). The page stays where it was, and scrollY shifts by the message's height only when it lands above what's on screen, so nothing on screen moves.
- **Unchanged:** focus moves to the message only back from a read, with `preventScroll`, and its `role="alert"` is heard once.
- **Where:** paste, drop and the file picker, and after a read returns (`PasteFlow.tsx`, one layout effect for all of them).

**Checked** on a production build: every message type (15), at 1440, 768 and 390, from the top, partway (the message lands about 150px below the top of the screen) and past the drop box (250px below where it lands), in light and dark, input rotating through drop, picker and paste. 270 cases. Every message arrived with `role="alert"` and was on screen afterwards.

| Width | Top | Partway | Past the drop box |
| --- | --- | --- | --- |
| 1440 | 0 → 0 | 521 → 521 | 632 → 632* |
| 768 | 0 → 0 | 475 → 475 | 872 → 0 |
| 390 | 0 → 0 | 485 → 485 | 885 → 0 |

\* At 1440 the page can scroll only 632px, which isn't far enough to put the message out of view, so it lands on screen and the page stays put, as it should.

**Motion:**

- **A refused file, past the drop box at 390:** the page glides to 0 over about 0.5s (24 intermediate positions).
- **Under reduced motion:** one jump.
- **After a read:** the loading screen has already put the page at the top, so it comes back there with the message, with nothing to animate.

### 2026-12-03: Option: the paste screen's top gap on desktops (workbench, still on the branch)

- **The option:** Top gap (workbench, `topgap=`), from 1024px only. It's the paste screen's padding between the header row and the illustration.
  - **The values:** today's 48px (`page-start`, which is `block` from 1024px) is first and the default; then 32px (`spacing-8`), 24px (`spacing-6`), 16px (`spacing-4`) and 12px (`spacing-3`). All existing steps, so no new token.
  - **How:** a `side:pt-*` class on the screen's first block (`PasteFlow.tsx`, CANDIDATE), so tablets and phones keep `page-start` (24px) and can't change.
- **The bar's edge:** the header row has no fill or line, so what reads as its bottom edge is the switchers' pills, at 52px (36px pills centered in the 44px row, which ends at 56). The illustration's drawing starts at its box's top edge.

**The visible gap** at 1440 and 1024, the same in light and dark: from the pills' bottom (and from the header row's) to the illustration's top.

| Option | From the pills | From the row | Illustration's top | Drop box starts | Samples start (first tiles) |
| --- | --- | --- | --- | --- | --- |
| 48px (today) | 52 | 48 | 104 | 469 | 768 (812) |
| 32px | 36 | 32 | 88 | 453 | 752 (796) |
| 24px | 28 | 24 | 80 | 445 | 744 (788) |
| 16px | 20 | 16 | 72 | 437 | 736 (780) |
| 12px | 16 | 12 | 68 | 433 | 732 (776) |

- **The page positions** are at 1440 × 900. At 1024 everything is 11px higher from the heading down, since the lede wraps differently.
- **Nothing else moves** except by the change in gap: the heading, the drop box and the samples move up by exactly that much, in light and dark. At 768 and 390 every option measures the same as today.
- **Fit in 1440 × 900:** with every option the drop box is fully in view, and the samples' first row begins above the fold, partly visible.
- **The workbench only:** its floating sample picker sits at the top center, over the gap, so with the smaller gaps the illustration comes up close under it (at 16px the picker ends about 12px above the drawing). "/" has no picker.

### 2026-12-03: Top gap, 48 to 36 only; the workbench's picker at the bottom left (still on the branch)

**Top gap (workbench, `topgap=`), from 1024px:** Adi wants options between 48 and 36 only. 32, 24, 16 and 12 are gone.

- **The options:** 48px (today's `page-start`, the default), 44, 40 and 36px.
- **No token for them:** the spacing steps jump from 32 to 48, so the workbench builds them from existing tokens, through one variable that only `side:pt-(--top-gap)` reads:
  - 44 is `var(--spacing-hit)` (a size token);
  - 40 is `calc(var(--spacing-block) - var(--spacing-2))`;
  - 36 is `var(--spacing-pill-height)` (a size token).
- **If Adi picks one,** it needs a spacing step and a role for this gap, since `page-start` is shared with the other screens:
  - 44 → `--spacing-11: 2.75rem`;
  - 40 → `--spacing-10: 2.5rem`;
  - 36 → `--spacing-9: 2.25rem`;
  - plus a role such as `--spacing-paste-start` (24px under 1024px, the step from 1024px), used as `pt-paste-start`.

**Measured** at 1440 × 900, the same at 1024 for the gap, and identical in light and dark. The visible gap runs from the switchers' pills (52px) to the illustration's top.

| Option | Visible gap | Illustration's top | Drop box starts | Samples start (first tiles) |
| --- | --- | --- | --- | --- |
| 48px (today) | 52 | 104 | 469 | 768 (812) |
| 44px | 48 | 100 | 465 | 764 (808) |
| 40px | 44 | 96 | 461 | 760 (804) |
| 36px | 40 | 92 | 457 | 756 (800) |

- **At 1024** everything from the heading down sits 11px higher, since the lede wraps differently.
- **Nothing else moves** except by the change in gap.
- **At 768 and 390** all four measure the same as today.

**The sample-set picker moved to the bottom left** (workbench only; now `sets.css`, `panel.css`). It covered the top gap Adi is judging. Its look and behavior are unchanged.

- **From 768px:** 16px from the left and the bottom, the panel's own distance from the right and the bottom.
- **While the Walkthrough is on screen:** its pager bar is held at the bottom (63px), so the picker sits 16px above it (80px up). At the page's end the bar rests on the panel's room, which grows to 136px then, so the picker is clear of the bar there too.
- **Under 768px:** the panel is a bar across the bottom, so the picker sits on it, 8px from the left and 8px above the closed bar (64px up). It steps aside while the bar is open. The page's room at the end grows to 120px, and the real read's note's margin with it.

**Checked** at 1440 × 900, 1024 × 768, 768 × 1024, 640 × 900 and 390 × 844, on the paste screen and the Walkthrough:

- the picker never overlaps the panel, closed or open;
- it doesn't cover the drop box;
- it doesn't cover the Walkthrough's pager at the top of the page or at its end;
- it still switches sets.

**Exception:** on a short phone (360 × 640) it covers the drop box's bottom edge until you scroll.

**Unchanged:** on tablets (640 to 767px) the panel's bar sits over the Walkthrough's pinned pager, as it did before the picker moved.

**The set switcher, rewritten** (2026-12-03, workbench only; `sets.css`, `Harness.tsx`). The picker was rewritten from scratch before the repo went public. Same place, height and keys (1 to 4, the arrows, R); a plain dark bar with the current set filled, and "Again" in place of ↻. The panel's chrome matches it.

### 2026-12-03: The paste screen's top gap is 36px from 1024px (decided)

**Adi picked 36px** for the Top gap, from the workbench's 48, 44, 40 and 36. The header row → the paste screen's illustration is now 36px from 1024px.

- **New spacing step:** `--spacing-9: 2.25rem` (36px). The steps went 32 → 48 with nothing between, and borrowing the `pill-height` size token for a gap would have tied two unrelated things.
- **New role:** `--spacing-paste-start`, used as `pt-paste-start` on the paste screen's first block (`PasteFlow.tsx`). It's `page-start` (24px) under 1024px, and `spacing-9` from 1024px (`@variant side`, beside `page-start`'s own switch).
- **Unchanged:** `page-start` itself and every other screen (the questions page, the reading, the Walkthrough, `/system`) keep their 48px from 1024px. Tablets and phones keep 24px.
- **Removed:** the Top gap control and its `topgap=` parameter, with the options' code and the workbench's calc stand-ins.
- **Kept:** the workbench's picker stays at the bottom left (above).

**Checked** on a production build:

- **At 1440 and 1024, light and dark:** the visible gap from the switchers' pills to the illustration is 40px (36 + the pills' 4px inset in the 44px row).
- **At 1440 × 900:** the illustration starts at 92, the drop box at 457 and the samples at 756 (the first tiles at 800).
- **At 768 and 390:** as before (the illustration at 80, the drop box at 423 and 434).
- **`/system`** lists `spacing-9` in the scale and `paste-start` among the roles, read from `globals.css`.

### 2026-12-03: Tooltips on the view switch (on the branch)

**Adi wants to see** the view switch's two options, Reading and Walkthrough, named on desktop. There was no tooltip: the old one, a dark label, was removed in 3d49d1b, and the theme switch has none. So there's a new `Tooltip` in `src/components/ui`, built to DESIGN.md (`pills.md`, "Tooltip"), not a one-off in the switch.

**Look:** the floating pill's own tokens, a pill with a 1px edge and no shadow:

- `bg-surface`, `ring-1 ring-nav-edge`, `rounded-nav`;
- `text-caption` in `text-ink`, `px-2.5 py-1`;
- `mt-2` under the button, which is 4px under the switch's pill.

It's centered on its button, so it never covers the other one. It's kept 8px (`spacing-2`) inside the viewport if it would cross an edge.

**Behavior**:

| Question | What it does |
| --- | --- |
| Intent | the first hover waits 450ms, mouse with a fine, hovering pointer only; a tap's emulated mouse events are ignored |
| Repetition | moving to the other option while one is open, or within 300ms of it closing, opens it at once with no fade (one `TooltipGroup` for the switch) |
| Paths | it closes at once on leave: a label, not content to move into |
| Patience | Escape hides it; pressing the button hides it |

- **Keyboard focus** (`:focus-visible`) shows it.
- **Fade:** 150ms ease-out in, none under reduced motion.
- **Screen readers:** the label is `aria-hidden` and the buttons keep their names, so each option is heard once ("button Reading, pressed", "button Walkthrough").

**Workbench:** "Switch tooltips" (`tips=off`), On by default as on "/", Off to compare.

**Checked** on a production build, on the reading page:

- **At 1440 and 1024, light and dark:**
  - the first hover opened after 453–468ms with a 150ms fade;
  - moving to the other option opened it within 30ms with no fade, and closed the first;
  - leaving closed it within 30ms;
  - 400ms later the next hover waited again;
  - Tab showed it, and Escape hid it;
  - it sits 1170–1270 × 56–83 at 1440 (824–924 at 1024), inside the viewport and clear of the other button;
  - the accessibility tree has just the two named buttons.
- **On touch,** a tap showed nothing.
- **Under reduced motion** there's no transition.
- **With `tips=off`** there's no tooltip element.
- **On "/"** it shows on hover.
- **`/system`** shows it held open on the switch in light and dark, a live one, and the closed state.

### 2026-12-03: The tooltip, decided

Adi settled the view switch's tooltip on the workbench: **Inverted**, from Pill, Soft and Inverted; **weight 450**, from 360 and 385 to 550; **tracking −0.010em**, from +0.005 to −0.025em. Behavior and placement are as built ("Tooltips on the view switch", above).

**The look** (`Tooltip.tsx`, `pills.md`):

- **Light mode:** the ink as the fill, `oklch(0.21 0 0)`, #181818, with the page's light color (#fcfcfc) as text, 17.3:1, over a soft shadow.
- **Dark mode:** a soft light gray, `oklch(0.86 0 0)`, #d1d1d1, a little dimmer than dark mode's ink (0.945) so it isn't a white flash, with the dark page's color (#131313) as text, 12.2:1, and no shadow.
- **Shape:** 6px corners (`rounded-tag`), no stroke.
- **Type:** a new role, `text-tooltip`: caption's 13px at 1.45, weight 450, tracking −0.010em. Caption is 360 and +0.005em; light text on a dark fill reads lighter than its weight, and the short label holds up better a little heavier and tighter.
- **Unchanged:** `px-2.5 py-1`, `mt-2` under the button, the 450ms first delay, the 300ms skip, the 150ms fade, `aria-hidden`.

**The exception to "nothing is elevated"** (DESIGN.md, principle 3):

- **The tooltip is the one floating element with a shadow, and only in light mode:** `shadow-tooltip`, `0 2px 10px` in `tooltip-shadow`, the ink at 10%.
- **Why it's allowed here:** a tooltip floats over whatever is under it, the page or a chart, for a moment; the shadow lifts the dark label off it.
- **Dark mode:** the shadow's color is transparent, and the light fill already stands out (12.2:1 on the page, 13.3:1 on a dark chart).

**Tokens:**

- **Kept:**
  - `tooltip-inverted` (palette.ts): ink in light, L 0.86 in dark.
  - `tooltip-shadow`, the shadow's color, renamed from `shadow-soft`: ink at 10%, transparent in dark.
  - `--shadow-tooltip`, renamed from `--shadow-tooltip-soft`.
  - The new type role `text-tooltip`.
- **Removed:**
  - `surface-soft` (only Soft used it) and the candidate type roles `text-caption-450` and `text-caption-450-track-*`.
  - The Tooltip's `variant` and `tracking` props, and the Pill and Soft looks.
  - The workbench's "Switch tooltips", "Tooltip style" and "Tooltip tracking" controls and their `tips=`, `tipstyle=` and `tiptrack=` parameters. The tooltips are always on.

**The palette's contrast pairs:** the page color on `tooltip-inverted` (text), and `tooltip-inverted` on the page.

**Over charts:**

- **In dark mode** it's 13.3:1 on a dark chart (#060606) and 1.53:1 on a white one (a pasted chart).
- **In light mode** it's 17.8:1 on a white chart but only 1.14:1 on a near-black one, which light mode only shows for a dark chart someone pastes. The tooltip sits under the header row, above the page's content, so it doesn't normally overlap a chart.


### 2026-12-03: The Walkthrough starts at the top on desktops (decided)

Adi compared four desktop layouts on the workbench: Centered (today's), Top (the same column from the top), Side by side (the reading's two columns, the header and claim left, the chart right) and Claim beside chart (the header on top, the claim beside the chart). He picked **Top**: from 1024px the header, chart and claim start page-start (48px) under the header row, where the reading starts, instead of being centered between the header row and the bar. Nothing else changed: the 618px column, the gaps, the claim's reserved height and the bar. Phones and tablets already started at the top. The option and its control are gone.

### 2026-12-03: The reading gets the Walkthrough's bands (decided)

Adi asked for the Walkthrough's overlays, and their transitions, on the reading too. While a pair is active (a mark or a note hovered, focused or pinned), the reading's chart now shows that note's band (ChartBand): a claim's areas in its pair's hue with the 1.33px edge, or a marked limit's area with its 45° lines, as in the Walkthrough. Moving from one pair to the next is the Walkthrough's Clean overlap. What's new is from nothing and back: with `fade`, the band fades in from nothing (200ms) and fades out to nothing when no pair is active (180ms), ease-out, from where it is; reduced motion 120ms. The Walkthrough keeps its band there at once on entering, as before. A whole-chart limit (no mark) isn't a pair, so it shows no band, as before.

- **The dashed range outlines:** a workbench option, "Reading: dashed range outlines" (`outlines=`). **Off**, the default: as in the Walkthrough, the band alone shows a claim's span, since the two together draw two nested boxes on the same spot. **On**: the outlines stay at rest, as the reading had them, with the band over them while a pair is active. Download reading as image never drew the outlines, so it's unchanged either way.
- The code: ReadingMarks (the reading's marks and band), `useActivePair` (Mark.tsx), and ChartBand's `fade`.

### 2026-12-03: The reading's dashed range outlines are off (decided)

Adi picked **Off**: the reading no longer draws the dashed outlines round each claim's span. As in the Walkthrough, the band shows what the active pair is about, and the chart shows only the marks at rest. The workbench option is gone. ChartMark's range variant stays in the design system, unused by the app.

### 2026-12-03: The Walkthrough on phones and tablets only

Adi asked to hide the Walkthrough on desktops and keep it on phones and tablets. From 1024px (side) the view switch is hidden (`side:hidden` round ViewToggle's pill) and the view is always the reading: a window widened past 1024px while the Walkthrough is on goes back to the reading, since there'd be no switch to leave it by, and narrowing it again shows the switch with Reading chosen. Under 1024px nothing changed. The Walkthrough's desktop layout (Top, decided today) stays in the code, unused at those widths. The view switch's tooltips only ever showed on a mouse or trackpad, so they now show only on a tablet with one. The README says the Walkthrough is for phones and tablets.

### 2026-12-03: An optical nudge for the "1" in a mark: 0.25px (decided)

Adi saw the "1" in the marks sitting a little left of centre, at rest and active. Measured at 8× in Chromium: its outline is centred (within 0.1px), but Stack Sans Text's tabular one (`one.tf`) has a flag and a foot that reach further left of the stem than right, so its ink weighs about 0.36px left of centre in a notes marker and 0.17px in a chart mark (which sits at a fractional position on the chart). Every other numeral and letter is within about ±0.3px. The font has no plain alternate.

A workbench control, "Nudge the 1 in a mark right (px)" (`one=`): None (today), 0.25, 0.4, 0.5. Mark wraps a "1" in a span moved by `--mark-one-nudge` (globals.css; 0 by default, set from a data attribute on the root), a translate, so the mark's size and layout don't change. Ink weight after the nudge, notes marker / chart mark: 0.25 → −0.11 / +0.08px, 0.4 → +0.05 / +0.20px, 0.5 → +0.14 / +0.33px. Download reading as image follows once one is picked.

**Decided: 0.25px** (Adi; 0.4px was merged first, then changed the same day). `--mark-one-nudge` is 0.25px in globals.css, the workbench control is gone, and Download reading as image draws a "1" 0.25px right too (render.ts reads the token off the root). It leaves the "1"'s ink about 0.1px left of centre in a notes marker and 0.1px right in a chart mark.

### 2026-12-04: The paste screen on phones: equal gaps round the drop box

Adi asked for the gap between the drop box and "Try a sample" to match the one between the lede and the drop box, on phones. Measured at 390 and 360px: the lede's last line ended 57px above the box (its baseline; `block` plus the line's lower half-leading), and "Try a sample"'s capitals started 53px under it (`block` plus the overline's own top space, centred on the 18px logos). A new spacing role, `samples-start` (docs/design/space.md), is `block` plus 4px on phones, so the capitals now start 57px under the box (56.7 to 57.2px, against 56.9 to 57.4px above) and the logos 52px. From 640px it's `block`, unchanged.

**Option (workbench, 2026-12-04):** Adi asked for 5 to 8 options that make both gaps a little smaller, on phones. "Gaps round the drop box on phones (px)" (`dropgap=`): 57 (the matched gaps above), then 53, 49, 45, 41, 37 and 33, the gap to the text both above and below the box. A second spacing role, `drop-start` (the lede → the drop box, `block` everywhere for now), moves with `samples-start`; the workbench sets `data-drop-gaps` on the root, which picks both in the phone block of globals.css. Measured at 390 and 360px, the two gaps stay within 0.3px of each other at every step. From 640px nothing changes.

**Decided: 49px** (Adi, 2026-12-04). On phones, `drop-start` is `block` less 8px (40px) and `samples-start` `block` less 4px (44px), so both gaps are 49px to the text (49.0 and 48.7 to 49.2px measured at 390 and 360). The workbench control is gone.

### 2026-12-04: Option: the header row → the paste screen's illustration on phones (workbench)

Adi asked for a couple of options that put a little more room between the header row and the illustration, on phones only. "Header row → illustration on phones (px)" (`pstart=`): 24 (today's, `page-start`), 28, 32, 36 and 40, the space between the header row's box and the illustration's. To what the eye sees, the theme switch's bottom edge to the illustration's top, that's 39px today, then 43, 47, 51 and 55px (the same at 390 and 360). The workbench sets `data-paste-start` on the root, which picks `paste-start` in the phone block of globals.css. From 640px nothing changes.

**Decided: 36** (Adi, 2026-12-04). On phones `paste-start` is `spacing-9`, 36px under the header row (the theme switch's bottom edge 51px above the illustration), as it is from 1024px; tablets keep `page-start`'s 24px. The workbench control is gone.

**Option (workbench, 2026-12-04):** Adi asked to see a version with 32 under the header row and 48 round the drop box. "Paste screen on phones: header gap · drop box gaps" (`phone=`): **36 · 49**, the branch's, and **32 · 48**: `paste-start` 32px (47px to the theme switch's edge) and 48px to the text above and below the drop box (`drop-start` 39px, `samples-start` 43px). Measured at 390 and 360px: 47px, 48.0px above and 47.7 to 48.2px below. Set by `data-phone-paste` on the root; phones only.

**Decided: 32 · 48** (Adi, 2026-12-04), replacing 36 and 49 above. On phones `paste-start` is 32px (`spacing-8`; 47px to the theme switch's bottom edge), `drop-start` 39px and `samples-start` 43px, so both gaps round the drop box are 48px to the text. Tablets keep `page-start` and `block`; from 1024px `paste-start` is 36px. The workbench control is gone.

### 2026-12-04: Tablets get the phones' words on the paste screen

Adi asked for the tablet homepage's supporting text to match the phones'. From 640px a touch screen showed "Take a screenshot of the chart, then choose it below. ChartReader reads it, …"; it now shows the phones' "Add a screenshot or photo of a chart below. ChartReader reads it, asks about anything it can’t read clearly, then explains what it shows and what it can’t." A mouse or trackpad keeps "Copy a chart from Slack, an email or a deck and press ⌘V, or drop a chart in the box below. …".

### 2026-12-05: The share and README images are sRGB

Adi converted his share and README images from Display P3 to sRGB in Photoshop. The share image is now `src/app/opengraph-image.png`, his file as he exported it (581 KB, tagged sRGB), in place of `opengraph-image.jpg`, which was tagged Display P3; `/system` and layout.tsx's note follow. `docs/images/chartreader-reading.jpg` is his screenshot at 1800 wide with its sRGB profile embedded. The earlier README conversions had dropped the images' P3 profile, so their colors were read as sRGB (more saturated than he made them).

### 2026-12-05: The chart area takes the chart's theme, not the page's

Adi, in dark mode, read a chart with a light background: its marks rested white (right for a white chart), but the active mark took the dark pastel and the band took the edge hue at L 0.82, multiplied, which hid the values under it. Now the chart area (`ChartFigure`'s inner frame, which holds the image and its three layers) sets `data-theme` to the image's tone, so everything drawn on the chart follows the chart's background, whatever the page's theme:

- **A light chart, in either mode:** light-mode marks, the light pastels and edges for the active pair, and the band as the light pastel multiplied (exactly the pastel on the chart's white) with its edge hue at L 0.45.
- **A dark chart, in either mode:** dark-mode marks on the dark fill (`dark-chart`), the dark pastels, and the band as the dark pastel screened.
- **Outside the chart area nothing changes:** the page, the caption, and the notes' list markers keep the page's theme, so in dark mode on a light chart a list marker's active pastel is dark while its chart mark's is light. They still share a hue.

**How the tone is known.** A Recreated sample's dark version is dark, and is shown in dark mode, as before. Any other image is measured when it's pasted (`measureTone`, `src/lib/paste/intake.ts`): it's drawn 64px wide on a canvas, and the median luminance of a ring round its edges (5% of the width, where a chart's background shows; transparent pixels skipped) decides it: dark under 0.18 (about L 0.56), otherwise light. If it can't tell, light. The nine Real samples all measure 1.0, light.

The dark-mode band rules that swapped the fill to the edge hue on a light chart are gone, since a light chart's band is now always in light mode. "Download reading as image" is unchanged: always light.

### 2026-12-08: The mouse caption, shorter

The caption under the chart, with a mouse, now reads "Hover on a mark or note to connect them. Click on the mark to pin the pair." (was "Hover or focus a mark or a note to connect them. Click it to pin the pair."). Adi's words. The touch caption and the behavior don't change: a click pins only on a mark or a list marker.

### 2026-12-09: The productivity sample's headline, reworded

Adi reworded the BLS productivity sample's headline, picked from options on a prototype: "Labor productivity in the nonfarm business sector has grown an estimated 2% to 3.5% a year over the last three years" (was "…grew about 2% to 3.5% a year from Q3 2023 to Q3 2026, estimated from the bars"). He didn't like how "estimated from the bars" stuck out at the end, or how much height "Q3 2023 to Q3 2026" took. "The last three years" is claim 1's Q3 2023 to Q3 2026, and "an estimated" keeps the rule that estimated values say so. Still three lines at 1440. The subheading doesn't change, and nor does the stored reading that Real samples uses. The edit is in `bls-productivity.edits.json`; the table above keeps the headline as it was on 2026-11-30.

### 2026-12-09: Eight sample headlines, and a thicker active edge in light mode

**Headlines.** Adi picked headlines for the eight samples other than BLS productivity from eight options each on a headline tuner (the first option was the headline then on main). Only the headline changed; each subheading is unchanged. In `<name>.edits.json`; EIA, which had no edits, now has one.

| Sample | Option | Headline |
|---|---|---|
| bls-earnings-cpi | 8 | Hourly earnings rose about 0.3% a month in August and September 2026, but prices rose faster, so real earnings fell |
| bls-cpi-categories | 2 | Consumer prices overall rose an estimated 22% in the five years to October 2026, led by public transportation at about 40% |
| eia-electricity-losses | 6 | In 2025 the U.S. electrical system lost an estimated 19 quads of energy, more than the 14 quads it sold to end users |
| pew-tax-frustrations | 2 | 61% of U.S. adults say it bothers them a lot that some wealthy people don't pay their fair share of taxes |
| pew-news-watchdog | 1 | unchanged |
| owid-china-income | 7 | China's 2025 GNI per person of $14,230 fell just short of the $14,375 needed to count as high income |
| owid-poverty-lines | 6 | The share of people in poverty fell between 2000 and 2024 at all eight lines shown, from $1 to $50 a day |
| owid-tobacco-use | 6 | Tobacco use was higher among men than women in 164 of 167 countries in 2024, by WHO estimates |

Every fact is in the sample's claims; values read off the chart say "about" or "estimated". Each is two or three lines at 1440.

**The active edge.** In light mode an active mark's dark edge on its pastel read thinner than dark mode's light edge on a dark pastel. Adi picked **1.5px** in light mode from 1.33px (then), 1.5, 1.67, 1.75 and 2px, and asked for the band's edge (the line round a hover or tap band) to match. `--mark-edge-active` is now 1.5px in light mode and stays 1.33px in dark. It follows the theme of where it sits, the page's or the chart area's, so a light chart's marks and band get 1.5px in dark mode too, and a list marker follows the page. At rest the edge is still 1px.

### 2026-12-15: The Loader on a phone, between the header and the toolbar

On iOS Safari a sample's Loader sat about 50pt above the screen's middle (Adi's screenshot, iPhone, iOS 26): it was centered on 100dvh, and iOS 26 Safari's dynamic viewport stops partway behind its floating toolbar, though the page runs under it. Chrome showed it centered, within 2px. Adi compared three middles on the workbench (the whole screen; between the status bar and Safari's toolbar; between the header and Safari's toolbar) and picked **between the header and the toolbar**, the empty space the Loader sits in.

On a phone (under 640px), the Loader's fixed layer now runs from the header row's foot (from its tokens, nav-top + nav-height) to the bottom of what's visible (`useLoaderBox`): on an iPhone in Safari 26 or later, the toolbar's top, taken as 142pt above the screen's foot (a page can't measure the toolbar; measured on Adi's phone); in any other phone browser, the window's foot. It applies to a sample's read (PasteFlow) and to "Putting your reading together" after the questions (Questions). A real read keeps its own layout (the Loader between the header and the note, ReadProgress). From 640px nothing changes: the Loader stays on the viewport's middle, as since 2026-11-26.

Nothing in it is measured from the page, so it can't move while the page settles. Adi's screen recordings showed it moving twice: first because the header's place in the window was measured while the page was still scrolled down (the Loader showed under the header for two frames, then dropped), then, with that fixed, by about 9pt as Safari's toolbar grew back (three frames). Now the top comes from the header's tokens and the iPhone's bottom from the screen's height, read once.

### 2026-12-21: The touch icon is Adi's lit 1024px app icon

Adi made a 1024px app icon: the same mark, "Even rise", with a lit rim, soft shadows and a top-to-bottom gradient on each shape. It's `design/brand/app-icon.png`, byte for byte, and `src/app/apple-icon.png` is made from it at 180 × 180 (`scripts/apple-icon.py`, which `scripts/icons.mjs` runs). Until now the touch icon came from the flat `chartreader-mark-square.svg`, which stays in `design/brand/`.

**The corners.** The file has transparent rounded corners, and iOS paints a touch icon's transparency black before rounding it. They're filled with the tile's own color at each height, read from its plain sides and fitted, from `rgb(33 109 174)` at the top to `rgb(24 94 152)` at the foot, so the fill follows the gradient. The result is opaque RGB.

**The tab icons don't change:** `icon.svg` and `favicon.ico` stay the flat mark.
