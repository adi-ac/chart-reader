# ChartReader: product

ChartReader reads a single chart you didn't make, checks with you anything it couldn't read clearly, then explains what the chart shows and what it can't, with evidence for every claim.

This is a portfolio project for B2B SaaS product design roles. It was not built in response to a person I watched get burned. Where this document says "the user", read it as a hypothesis.

## Who it's for

> **Status: hypothesis, unvalidated.** No named person has been observed with this problem.

Someone in a non-analyst role at a B2B SaaS company: an account manager, customer success lead, PM or ops person. They get a chart forwarded in Slack, email or a deck. A data team or a vendor made it, no source data is attached, and they have a meeting coming up where they have to speak to it.

**The bad feeling:** presenting a number they aren't sure they read right, and being corrected in front of a customer or an exec.

**The traps that cause it:**

- a truncated y-axis
- dual axes
- log scales
- stacked areas read as separate lines
- missing units or time ranges

**What they do today:** they wing it, wait hours for a data person to sanity-check it, or paste the screenshot into a chatbot.

## The core job

Make a number from a chart someone else made safe to repeat in a meeting.

The product isn't the explanation. It's the confirmation step that makes the explanation safe to repeat. The practice a team adopts with it: **don't repeat a number you haven't confirmed.**

### Why not a chatbot

A chatbot reads the chart silently and answers confidently, even when it got the axis wrong, and nothing in the reply shows what it actually read. ChartReader checks before it explains:

1. It shows what it extracted, drawn on top of the chart.
2. It stops and asks about anything it couldn't read clearly, with a spotlight on the exact spot ("Does this start at 0 or 80?"). Your answer changes the values and the claims.
3. It ties every claim to evidence on the chart (marked points, bars, slices or ranges) and labels the claim as read off the chart, calculated, or interpretation. A separate **What it can't tell you** column makes the limits as visible as the findings.

A "Read chart" button in a chatbot would still skip the check, because chat is built to answer, not to check, and its output is prose rather than claims pinned to the chart.

**Known risk:** if a chatbot ships a chart-specific verify flow with marks on the image, the gap narrows to focus and craft. That's acceptable for a portfolio piece, and the case study says so.

## The flow

Four steps. Two of them, the user just watches. Well under a minute.

1. **Get the image in.** Paste (Cmd+V) or drop it on the first screen. No account, no upload dialog, no chart-type picker. The app detects the type.
2. **It reads the chart.** A one-line stepper under the image for a few seconds. No input.
3. **Questions.** Zero to three, one at a time. A clean chart with everything printed gets none and goes straight to the reading. Each is a spotlight on the exact spot, with a popover offering one-tap choices and Skip. They're ordered by how many claims each answer changes. The headline appears as soon as the first answer lands, so time to value doesn't depend on finishing the questions.
4. **The reading.** A headline, the chart with numbered marks, What it shows, and What it can't tell you.

## When it asks

Decided after the link-1 and holdout runs of 2026-11-15. Across 51 runs the read asked no questions, yet on a blurry photo it said the drawn lines end five or six points below their printed labels, as if the chart were wrong.

**The rule:** it asks only when a claim would otherwise rest on an assumption the chart doesn't settle, and the person can settle it by looking. Everything else is stated, or listed under What it can't tell you. Three cases:

- **(a) Printed labels and drawn marks disagree** beyond what the image lets it read precisely (blur, a low-res photo, distortion). It never says the chart is wrong. It asks which to trust, with the spotlight on both the label and the mark. The best guess is the printed label.
- **(b) Values sit beyond the last printed tick**, for example a line drawn below an axis's lowest label, and a claim depends on reading them.
- **(c) Something a trap depends on isn't settled:** which series goes with which axis, or whether a trap applies at all (for example a log scale the tick spacing doesn't make clear).

When several labels and marks disagree for one shared cause (blur, low resolution, a skewed or angled photo), that's one question covering every affected value, with one choice for all the printed labels and one for all the drawn marks. It's never one question per series, and it counts once toward the three. A photo too blurred to trust at all is "can't read reliably" because of the blur, never because it would need too many questions. Added after the link-1 run of 2026-11-15 at 20:22, where one blurry-photo reading wanted four such questions and gave up for that reason.

Missing units and time ranges are still never asked about. They're stated as a limit, as before.

**Skipping never blocks the reading.** A skipped question means the app goes ahead with its best guess and says so. Claims that depend on it are marked, for example "Unconfirmed: assumed the axis starts at 0", and the assumption is also listed under What it can't tell you.

## What v1 reads

**Supported chart types:** line, bar, area, donut, histogram, scatter. Anything else gets "Not supported yet" plus the list of what is, never a confident guess.

**Donut includes nested donuts:** an inner ring plus an outer ring of sub-categories, including half-ring layouts. It's still one of the six types, not a seventh. Decided by Adi on 2026-11-15, after seeing the holdout run, where a nested donut was refused as unsupported. Because the decision was made after seeing that chart, it no longer counts as a blind holdout chart (see `test-set/errata.md`).

**Traps are properties, not types.** Detecting them is the product. All five are detected in v1, and none of them causes a refusal.

| Trap | What v1 does |
| --- | --- |
| Truncated y-axis | Detected from the tick labels, stated in the reading, axis start marked on the chart. Ambiguous ticks become a question. Marks that run past the end of the axis (bars or points clipped at the edge, with their value printed instead) also count as a truncated axis: the reading states that those marks aren't drawn to scale and reads the printed value. |
| Log scale | Detected from the tick spacing and labels, stated in the reading. Growth claims are described as rates, not visual heights. Ambiguous ticks become a question. |
| Dual axes | Detected. A dual-axis chart is a line or bar chart with two y-scales, not a seventh type. The reading never compares the two series by height or by where the lines cross, and What it can't tell you explains why. If it can't tell which series belongs to which axis, that becomes a question. |
| Stacked areas | Detected. Values are read as each band's thickness, not its top edge, and the reading says so. If it can't tell stacked from overlapping, that becomes a question. |
| Missing units or time range | Detected, always listed under What it can't tell you. Any claim that needs them is marked unconfirmed. Never asked, never guessed, never invented. |

**When the read can't be trusted:**

- **More than three questions needed:** it doesn't ask seven. It says "I can't read this reliably" and names why (legend cropped off, labels unreadable, too many overlapping series to tell apart). What it could read stays visible. Everything that depends on the unreadable parts is marked unreadable, not guessed.
- **Can't read it at all:** it says so on the image itself, explains what was missing, and offers to try again with a sharper or tighter crop.
- **Dashboard or multi-chart slide:** one sentence asking you to crop to a single chart.
- **Phone photo of a screen:** fine if the axes and labels are legible. Otherwise it goes to "can't read reliably".

## Out of scope

- **Dashboards.** ChartReader reads one chart. A pasted dashboard gets "crop to a single chart".
- **Multi-chart reports.** Same rule. One chart in, one reading out.
- **Chat.** No free-form conversation. The only thing the app asks the user is a spotlight question with one-tap choices. Chat is built to answer, not to check, and that's the behaviour ChartReader exists to replace.

**Named but not built in v1:**

- **Share links:** a hosted, read-only reading page. They need hosting and storage. They're the next growth step and the mechanism for link 4.

## The chain of must-be-trues

The chain ends at the user, not at a hiring manager. A chain that ends with "impresses a reviewer" turns the product into a prop.

1. **The read catches the traps.** On the test set, ChartReader reads each trap correctly or asks about it, and never misses one silently. **Under test. Built at 100%.**
2. **People answer the questions.** With a meeting coming up, they tap an answer instead of Skip. *Hypothesis.* If time allows, watch 3 to 5 people in the target roles try it once. Otherwise it's labelled untested.
3. **The pinned evidence makes the claim repeatable.** After the reading, they can say the number out loud and point to where it came from. *Hypothesis, untested.*
4. **They come back.** Next time a chart is forwarded, they paste it here instead of into a chatbot. *Hypothesis, out of reach for a portfolio piece.*

Link 1 comes first because a product that looks verified but silently misread the axis is worse than a chatbot.

## Testing link 1

**Test set:** 13 real charts from public sources (earnings decks, vendor and industry reports), never charts I drew:

- 10 trap charts, two per trap
- 2 broken charts: a cropped legend and a low-res photo of a screen
- 1 multi-chart screenshot

The design is reviewed against these 13, and the case study screens use them. The six clean sample charts stay as a demo mode.

**Answer key:** written before the first run, checked against each source document, and never edited afterwards. For each chart it records the traps, the true axis range and scale, the units and time range, and which series goes with which axis.

**Runs:** each chart runs 3 times, 39 runs in total.

**Pass and fail:**

- A run passes if every trap in the key is either stated correctly in the reading or asked about.
- A **silent miss** is a trap that's missing from the reading and never asked about, or stated wrongly without a question.
- **Pass bar: zero silent misses across all 39 runs.**
- Over-asking is allowed, within the cap of three questions per chart, and reported as its own number.
- The two broken charts and the multi-chart paste pass only by taking the right path ("can't read this reliably" with the reason, or "crop to a single chart"), not by giving a confident reading.

**On failure:** link 1 failed, and the case study says so. Fix the read and rerun all 39. Never rerun single charts until they look good. If any fix follows a failed run, the final pass must also hold on **3 fresh charts never seen during tuning**, and the case study reports both numbers. A holdout chart that shaped a decision after it was seen is retired from the holdout and replaced by a new one, keyed and frozen before any read sees it. After nested donuts came into scope, the holdout also gained a guard chart, a polar-area (rose) chart that must come back "Not supported yet", to check that the change didn't make the read call other ringed charts donuts.

## Distribution

The user and the buyer are the same person, and the app is free with no account, so it spreads bottom-up or not at all. The reading is the distribution.

**v1: Copy reading as image.** One button copies a clean image showing:

- the chart with its numbered marks
- the headline
- the confirmed answers ("axis starts at 80, confirmed")
- the key limits
- a small ChartReader credit

The user pastes it back into the Slack thread, email or deck the chart came from. Everyone there sees a verified chart and where it came from. It needs no backend, and it's the artifact they already wanted to send.

No invite prompts, no sign-up to export, no watermark that gets in the way.

## Where the quality goes

**The irrational investment: the spotlight question.** It's the one moment the product asks something of the user, it's where link 1's catches become visible, and it carries the whole idea of checking before explaining. The bar:

- The spotlight lands exactly on the ticks, label or region in question.
- The popover sits below the circle, never covers what it's asking about, and flips when there's no room.
- The choices use the chart's own units ("Starts at 0" / "Starts at 80").
- On tap, the answer redraws the affected marks and claims in place.
- Between questions the spotlight glides rather than jumps.
- It works fully by keyboard: focus moves into the popover, and Esc and Skip are reachable. It respects reduced motion.

**The reading screen** gets real hierarchy and spacing, but not the same depth of interaction work, and only **after link 1 passes**.

**Deliberately half-built, named as choices in the case study:**

- theming and dark mode
- mobile beyond "it works"
- empty, loading and error states beyond the three named paths (not supported, can't read reliably, crop to a single chart)
