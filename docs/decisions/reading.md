# The reading screen

Decisions about the reading screen's layout and behavior, made on `/test-screen` (`src/app/test-screen/`), the full screen built from the components and a hand-written reading of the ferry sample chart. Tokens and colors are in the other records: [type](type.md), [color](color.md), [surfaces and spacing](surfaces.md). The rules for agents are in [layout](../design/layout.md), [reading](../design/reading.md) and [actions](../design/actions.md).

## 2026-11-17: the action bar's buttons

Decided by Adi.

- **Copy reading as image is secondary; Read another chart is a text button**, as they were in the old nav pill. Git history confirms the nav had them that way and in that order: `docs/design/pills.md` at commit a95adcb (`<Button variant="text">Read another chart</Button>`, then `<Button variant="secondary">Copy reading as image</Button>`), from Harbor 3 at commit 89e32ab (`h3-btn-text`, then `h3-btn-secondary`). Harbor 3 also hid Read another chart under 640px; the action bar keeps both.
- **The reading has no primary button, by design** (Adi). The reading itself is what the screen is for; both actions are ways onward from it. DESIGN.md's rule is "at most one primary per view", and zero is allowed. The cost: Copy can't show a loading state, which only primary has (`gaps.md`, "No loading state off primary").
- **A Button size for the action bar: `size="action"`.** 38px tall (`control-action`), 16px side padding on every variant (`control-action-x`), the same 14px label (`text-button`). The default size stays 32px with its 14px (10px on text) padding. Picked from a review of 32, 36, 38, 40 and 44px. The side padding keeps the default's ratio (14px at 32px, 0.4375): 38 × 0.4375 = 16.6px, rounded to the nearest spacing step, 16px.
- **A size, not a new control height for every button.** `control` (32px) is also the answer choices' height and sets Button's place among the 32px controls, so changing it would move every button on every screen.
- **Order.** From 640px: one row at the right edge, Read another chart first, then Copy. Under 640px: a full-width stack (`width="full-on-phone"`), Copy on top. Copy comes first in the code, so it's first for a keyboard and a screen reader at every width; the row draws it last with `flex-row-reverse`.
- **The text button at full width.** No fill at rest; `fill-hover` and `fill-pressed` span the whole row on hover and press, checked at 390px in both themes. On touch there's no sticky hover: Tailwind's `hover:` applies only where the device can hover.

Not chosen: 32px (the default), 36px (16px padding), 40px (18px padding) and 44px (20px padding, which isn't a spacing step; at 44px the 14px label also starts to look small).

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

Not chosen: Tailwind's `md` (768px, two 336px columns, where status chips wrap onto their own lines) and `lg` (1024px). The cost of 900px: between 640 and 899px the single column runs long, up to 851px, about 105 characters of 16px body text a line.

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
- At rest the edge is the mark's resting edge, ink at 60% (`mark-edge`). While its pair is active it turns `#181818` (`mark-edge-active`). While another pair is active it fades to 35%, like the marks.
- It's decorative (`aria-hidden`) and takes no pointer events: the mark and its description carry the meaning.
- No new token: Harbor 3's range had 2px edges and a 3px radius; this one uses the 1px default border and no radius, so nothing new was needed.

## 2026-11-17: "mid-2025" doesn't break at its hyphen

At 320px the overline wrapped "mid-" / "2025". The overline's copy now has a word joiner (U+2060) after the hyphen. The non-breaking hyphen (U+2011) was the first choice, but Chivo Mono has no glyph for it, so the browser drew it from a fallback font (its width changed with the fallback: 53px against 96px for four of them). The word joiner draws nothing and keeps Chivo Mono's own hyphen. At 300 to 340px the overline now wraps before "mid-2025".
