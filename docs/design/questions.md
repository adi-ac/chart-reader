# The questions page: Stepper, ChartSpotlight, Loader

Rules: [DESIGN.md](../../DESIGN.md). Reasons: [decisions/reading.md](../decisions/reading.md) ("The spotlight question", "The questions page", "The handoff"). The page is `/test-questions` (`src/app/test-questions/QuestionsFlow.tsx`), for the ferry.

A reading that needs answers opens on the questions page, one question at a time, then hands off into the reading. Its questions come from the contract through `toQuestionScreens` (`src/lib/reading/screen.ts`): the contract's order, labels "Question 1"…, the best guess first. Never read `reading.questions` on a page.

## The page, top to bottom

1. The NavBar.
2. Back (`Button variant="text" size="icon" aria-label="Previous question"` with `ArrowLeftIcon`) and the Stepper. Under 640px Back has its own row, 8px over the stepper. From 640px Back sits at the column's left edge, its arrow lined up with "ChartReader" (pulled left 14px; 18px under 640px), centered on the stepper's line, and the stepper keeps 48px clear of it either side. Back is disabled on question 1 and during the handoff.
3. The chart, with a ChartSpotlight on the open question's region.
4. The question: its prompt as the page's `h1` in `text-heading` (18px), then the choices (primary, `size="action"`, `width="full-on-phone"`, best guess first) and Skip (text), then "Best guess: … Skip goes ahead with it, unconfirmed." in `text-caption ink-muted`, upright. The three are 18px apart (`gap-4.5`). Under 640px the heading and the sentence are centered.

No overline, headline, subheading or notes: the reading comes after.

**Width.** One column: `max-w-chart` (560px) up to 1024px, `max-w-question` (618px) from it, where the chart fills it. It fits without scrolling at 1280 × 800 and 1440 × 900. Don't make it wider: 620px already scrolled at 1280 × 800.

**Vertical.** Top-aligned, not centered: the header row → the Back / stepper row is 0 under 640px (Back's own 48px box gives the room) and 24px from 640px (`sm:pt-6`). Stepper → chart is 32px (`mt-8`). Chart → question is 32px from 640px (`sm:mt-8`) and 30px under it (`mt-6 pt-1.5`): what the eye sees then is equal, because the ink sits inside the boxes by different amounts (35.6 and 36.1px from 640px; 34.3 and 35.0px on phones; measured by pixel scan, 2026-11-22). Keep those classes together; change one and measure again.

**Keys.** In the choices, the arrow keys move focus through the choices and Skip, wrapping; Escape skips; Enter and Space are the buttons' own. Focus rules are in [accessibility](accessibility.md) (Focus).

## Stepper

Where the person is in the questions. One segment per question, equal columns 8px apart, filling the width it's given. Use it only for the questions; a stepper for anything else needs a decision ([gaps](gaps.md)).

| State | Line | Label | Under the label, from 640px |
| --- | --- | --- | --- |
| done | `on-primary` | `text-label-strong` (525), `ink` | the answer, or "Skipped", in `text-label ink-muted`, one line, cut with an ellipsis |
| current | `on-primary` | `text-label-strong` (525), `on-primary` | an empty line, held |
| upcoming | `line` | `text-label` (460), `ink-muted` | an empty line, held |

The lines are 4px (`h-1`) with the status chip's full pill (`rounded-chip`, borrowed). From 640px every step holds its answer line, 4px under the label, from the start, so nothing moves when an answer lands. Under 640px there's no answer line and no space for it. A screen reader hears every step's whole answer ("Question 1, answered: …"), and the current step from `aria-current="step"` on an ordered list.

```tsx
// Correct
<Stepper aria-label="Questions" current={1} steps={[
  { label: "Question 1", answer: "The right axis, $2.00 to $3.50" },
  { label: "Question 2" },
]} />

// Incorrect: a done step without its answer, and a label that isn't "Question N"
<Stepper aria-label="Questions" current={1} steps={[{ label: "Axis" }, { label: "Start" }]} />
```

## ChartSpotlight

The spotlight on the exact region a question is about, inside a ChartFigure, on top of the image: the rest of the chart under `spotlight-wash` (white at 60%), the region clear inside a `spotlight` ring (2px, 6px out, 8px corners, a white line either side), and the chart's edge redrawn over the wash in `chart-edge-washed` (the image's own `chart-edge` goes off while it's up). The ring is the one place the accent touches the chart. A new `region` glides there over 320ms, ease-in-out; under reduced motion it moves at once. `region={null}` removes it.

```tsx
// Correct: the open question's region, as fractions of the image (the contract's Region)
<ChartFigure layout="side" image={chart} alt={alt}>
  <ChartSpotlight region={question.spotlight} />
</ChartFigure>

// Incorrect: outside a ChartFigure (it throws), and a ring drawn by hand
<ChartSpotlight region={question.spotlight} />
<span className="absolute ring-2 ring-focus" />
```

Don't put chart marks on the chart while a spotlight is up: the questions page has none, and the reading adds them.

## Loader

Four bars rising in turn, with a line of words under them, while the reading is put together. The animation is "Loading Segments" by drachdesigns (codepen.io/drachdesigns/pen/AqemGB, MIT), to the pen's own numbers; tracks in `primary`, bars in `on-primary`, 96px tall (`h-loader`). The words are its children, in `text-note ink-muted` (14.5px at 1.75; `text-ui` until 2026-11-29), centered, in a `role="status"`: use "Putting your reading together", with no ellipsis (2026-11-26: the bars already say it's working). They fade in (`animate-fade-in`) as they appear and again each time they change, so the read's steps arrive one after another (2026-11-26, `decisions/reading.md`, "The read's progress"). Under reduced motion the bars hold still and the words appear without the fade. One loop is `LOADER_LOOP_MS` (1500) plus `LOADER_STAGGER_MS` (300) for the last bar.

```tsx
// Correct
<Loader ref={loaderRef}>Putting your reading together</Loader>

// Incorrect: an ellipsis (animated or not), words in a heading role, a spinner in its place
<Loader><h2 className="text-heading">Loading<span className="animate-pulse">...</span></h2></Loader>
```

It's for two waits, both shown the same way, alone and centered in the window under the header row: while the chart is read, with the step's words ("Finding the axes", "Reading the values", "Checking for traps"), and in the handoff into the reading. A wait anywhere else needs a decision first ([gaps](gaps.md), "No loading state off primary").

**A real read's countdown** (Adi, 2026-11-29): while a pasted, dropped or chosen chart is read for real, never a sample, a second line sits under the step's words.
- **What it says:** "Estimated time remaining: 60 seconds" (60 s since 2026-12-02; it was 65), counting down once a second ("1 second" singular). Then "Almost done", and "Taking longer than usual" 30 s past the estimate. Never 0 or a negative number.
- **How it looks:** the same type role as the step's words, `text-note` in `text-ink-muted`, with `nums-tabular`, centered, right under them with no gap: at 1.75 the two line boxes already hold about 11px between the lines' ink (Adi, 2026-11-29; it was `text-ui`, 4px under them).
- **Pacing:** the steps move on every third of the estimate, so they keep pace with it.
- **Screen readers:** it's `aria-hidden`, so a screen reader hears the steps, not a number every second.

**A real read's note** (Adi, 2026-11-29): with the countdown, and only then, a short paragraph at the foot of the viewport says why the read takes a while. Its words are Adi's, exactly (`READ_NOTE`).
- **Where:** centered, 32px above the bottom of the viewport (`pb-bar-end`, which adds the home indicator's safe area on phones once the page sets `viewport-fit=cover`). The Loader sits evenly between the header row and the note: the header row → the Loader and the countdown → the note are the same gap at every height (a column under the header row with two equal flexible spaces). On a very short screen the second gap holds at 24px and the first gives way, so the note never covers the countdown. A sample's read has no note, and its Loader stays on the viewport's center, like the handoff's (Adi, 2026-11-29).
- **How it looks:** `text-note` (14.5px at 1.75, its own role, Adi 2026-11-29) in `text-ink-muted`, centered, `text-pretty`. Full width inside the gutter on phones and 448px from 640px (`max-w-failure`, the failed read's message): 5 lines at 390, 4 at 768 and 1440.
- **Motion:** none of its own. It fades in and out with the Loader.
- **Screen readers:** plain text outside the Loader's live region, inside the element that takes focus when the read starts, so it's read once, not on every step.

`ReadProgress.tsx` and `src/lib/paste/countdown.ts` hold them; `docs/decisions/reading.md` has the why.

## The handoff into the reading

After the last answer or Skip, on the same page (no route change, so no blank page): the questions fade out (210ms), the Loader runs two loops (3.3s), fades out (210ms), and the reading fades in (300ms, `animate-fade-in`). The fades are `ease-fade`. Focus goes to the Loader, then the reading's header; "Your reading is ready." is announced. Under reduced motion there are no fades, only the Loader. From the last tap to a readable reading: 4.02s (3.3s).

The reading is `ReadingView` (`src/components/app/ReadingView.tsx`), the same screen `/test-screen` shows. An answer other than the best guess needs a re-read that isn't built: until it is, that question goes to the reading as skipped and a line under the chart says so ([gaps](gaps.md)).
