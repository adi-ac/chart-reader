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

The app is at "/" (adi-chartreader.vercel.app, 2026-11-28): the paste screen, with nine sample charts to try, then these steps. "Read another chart" on the reading, or the ChartReader wordmark, goes back to the paste screen. Adi's workbench for the same screens is `/proto/paste`, unlinked and not indexed.

Four steps. Two of them, the user just watches. Well under a minute.

1. **Get the image in.** Paste (Cmd+V) or drop it on the first screen. No account, no upload dialog, no chart-type picker. The app detects the type.
2. **It reads the chart.** For a few seconds, the loader alone in the middle of the screen, with each step's words under it ("Finding the axes"), the same loader the reading arrives through. No input. (It was a one-line stepper under the image until 2026-11-26.)
3. **Questions.** Zero to three, one at a time, on a page of their own. A clean chart with everything printed gets none and goes straight to the reading. A stepper shows where you are, one step per question, with each answer under its step. Under it, the chart, washed toward white except a sky-ringed spotlight on the exact spot; under the chart, the question, with one-tap choices (the best guess first) and Skip. They're ordered by how many claims each answer changes. Back reopens the previous question. After the last answer or Skip, a short loader runs and the reading fades in: the reading, headline included, appears after the last question, not with the first answer.
4. **The reading.** A headline, the chart with numbered marks, What it shows, and What it can't tell you.

*2026-11-23: the questions step was a spotlight with a popover over the chart, flipping when there was no room, with the headline appearing as soon as the first answer landed. It's now its own page, then a loader handoff into the reading, decided by Adi on prototypes of both (`docs/decisions/reading.md`, "The spotlight question", "The questions page" and "The handoff into the reading"). Time to value now waits for the last question and the loader ([gaps](docs/design/gaps.md)).*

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

**Image formats:** PNG, JPEG, WebP and GIF, which the read takes as they are, and HEIC and HEIF, an iPhone's photos, which are made into a JPEG in the browser first (Adi, 2026-11-26). The paste screen lists "PNG, JPEG, WebP, or HEIC, up to 7 MB"; GIF is taken but not listed. The limits, 7 MB and 8,000 px a side, apply to the image the read gets, so a big HEIC photo is scaled down or saved at a lower quality to fit. Anything else (a PDF, a CSV, TIFF, BMP) is refused with a line saying what to do instead.

**Who can read, and how much (Adi, 2026-11-27):** anyone, with no account. A pasted, dropped or chosen chart is read for real by the read (`src/lib/read/readChart.ts`, its prompt and model) on the server; the sample charts keep their stored readings and cost nothing. Each visitor gets **5 real reads in any 24 hours**, and the app stops reading new charts for the rest of the calendar month once its API spend reaches **$25**, counted from each call's actual token usage. A visitor is their IP address, hashed (an office or carrier that shares one address shares one allowance; a VPN gets a new one); the monthly cap is what bounds the cost. With no API key or no store configured, real reads are off and the paste screen reads as it did before. The image goes to Anthropic to be read, and ChartReader doesn't keep it. The paste screen doesn't say so: Adi's portfolio carries a note that apps like Triage Desk and ChartReader use Claude for their analyses (Adi, 2026-11-28; the line under the drop box was removed). The live app has its own Anthropic workspace with a $30 hard limit, above the $25 cap.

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

Each of these gives no reading. You're back on the paste screen, with one message in the drop box, in red under Choose file, as a refused file gets, and no image. A new chart clears it. Nothing it half-read is shown.

- **More than three questions needed:** it doesn't ask seven and it doesn't guess. It says "ChartReader is unable to reliably read this chart.", then one sentence for why (legend cropped off, labels unreadable, too blurry, too many overlapping series to tell apart, too much unclear for a few questions), and asks for a clearer chart.
- **Can't read it at all:** the same message, with the reason it couldn't read it.
- **Dashboard or multi-chart slide:** one sentence asking you to crop to a single chart.
- **A chart type it doesn't read:** it names the type it sees ("This looks like a polar area chart") and lists the six it reads.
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

**v1: Download reading as image.** One button saves a clean image showing:

- the chart with its numbered marks
- the headline
- the confirmed answers ("axis starts at 80, confirmed")
- the key limits
- a small ChartReader credit

The user attaches it to, or drops it into, the Slack thread, email or deck the chart came from. Everyone there sees a verified chart and where it came from. It needs no backend, and it's the artifact they already wanted to send.

It's a light portrait card, drawn in the browser whatever the page's theme: the first four claims and the three key limits in full, the confirmed answers once each, and "Read with ChartReader" at the foot. It saves as a PNG through the system's own Save dialog where the browser has one, or as a normal download everywhere else; that dialog or download is the only feedback.

No invite prompts, no sign-up to export, no watermark that gets in the way.

## Where the quality goes

**The irrational investment: the spotlight question.** It's the one moment the product asks something of the user, it's where link 1's catches become visible, and it carries the whole idea of checking before explaining. The bar:

- The spotlight lands exactly on the ticks, label or region in question: the rest of the chart washes toward white, and a sky ring, the one place the accent touches the chart, circles the spot.
- The question sits under the chart, on its own page, so it never covers what it's asking about. (It was a popover below the spot that flipped when there was no room, until 2026-11-23; see the note under The flow.)
- The choices use the chart's own units ("Starts at 0" / "Starts at 80"), the best guess first.
- On tap, the answer lands in the stepper, and the reading's claims carry it once the reading appears. (An answer other than the best guess needs a re-read, which isn't built yet.)
- Between questions the spotlight glides rather than jumps.
- It works fully by keyboard: focus moves to the question, the arrow keys move through the choices, Enter picks, Esc skips, and Back is reachable. It respects reduced motion.

**The reading screen** gets real hierarchy and spacing, but not the same depth of interaction work, and only **after link 1 passes**.

**Deliberately half-built, named as choices in the case study:**

- theming and dark mode
- mobile beyond "it works"
- empty, loading and error states beyond the three named paths (not supported, can't read reliably, crop to a single chart)
