# ChartReader

AI chart reader with plain-language explanations: what it shows, what it leaves out, and where on the chart each claim comes from.

**Live demo:** [adi-chartreader.vercel.app](https://adi-chartreader.vercel.app)

A portfolio project about designing AI output that people can check. Paste in a chart and ChartReader explains what it shows and what it can't tell you. Every claim is numbered and tied to the spot on the chart it comes from, and labeled as read straight off the chart, calculated, or interpretation. Misleading axes, missing units and other traps are called out, not glossed over. If something can't be read clearly, it asks you before it explains.

![The ChartReader reading in dark mode: the chart type and time range, a headline about labor productivity and a line of context, and the Bureau of Labor Statistics chart with numbered marks. Claim 1 is highlighted on the chart and in What it shows, beside What it can't tell you.](docs/images/chartreader-reading.jpg)

## What you get from it

- **The point of the chart, in one sentence.** A headline states the main finding, with a line of context under it.
- **Numbers you can repeat.** Each claim points to the bars, points or range it's based on. You can say the number in a meeting and show where it came from.
- **What's measured and what's inferred.** Each claim says whether it was read off the chart, calculated from values on it, or is an interpretation, so you know how much weight it can bear.
- **The traps, caught.** A y-axis that doesn't start at zero, two y-axes on one chart, a log scale, stacked bands, missing units or dates. ChartReader names the trap and explains how it changes what the chart can tell you.
- **What the chart can't tell you.** A separate list of limits, such as a pattern that doesn't prove a cause, values that are estimated rather than printed, or context the chart leaves out.
- **A check before a guess.** When the answer depends on something the chart doesn't settle, ChartReader asks rather than guessing silently.

## The interface

### Adding a chart

- **Paste, drop or choose** an image: PNG, JPEG, WebP or HEIC (an iPhone photo), up to 7 MB. A screenshot works, and so does a photo of a screen if its labels are legible. There's no account and no form to fill in. ChartReader works out the chart type itself.
- **Try a sample.** Nine charts from the U.S. Bureau of Labor Statistics, the U.S. Energy Information Administration, Pew Research Center and Our World in Data, with readings that open instantly.
- **While it reads,** a loader names each step ("Finding the axes", "Reading the values", "Checking for traps"), with an estimate of the time left.

### Questions

- **Only when needed, and at most three.** A clear chart gets none and goes straight to the reading. A question comes up when a claim would otherwise rest on a guess, for example when a printed label and a drawn line disagree on a blurry photo, or when it's unclear which line belongs to which axis.
- **A spotlight on the exact spot.** The rest of the chart is dimmed, and the question sits under it with one-tap choices, the best guess first. A stepper shows where you are, and Back reopens the previous question.
- **Skip never blocks the reading.** ChartReader goes ahead with its best guess, and every claim that depends on it is marked Unconfirmed, with the assumption spelled out.

### The reading

- **The header:** the chart type and time range, the headline, and a line of context.
- **The chart, with marks:** numbered marks for the claims and lettered marks for the limits, placed beside what they refer to. Hovering or focusing a mark or a note connects the pair, and clicking pins it.
- **What it shows:** the numbered claims. Each has a tag (Read off chart, Calculated or Interpretation) and the part of the chart it covers. When a claim depends on a question or on a part of the chart that's hard to read, it also shows a status: Confirmed, Unconfirmed or Unreadable.
- **What it can't tell you:** the lettered limits, tagged Misleading axis, Missing context or Unchecked value. A limit that applies to the whole chart says so.
- **Download reading as image** saves the full reading, chart and notes, as a PNG to share.
- **Read another chart** goes back to the start.

### Walkthrough

- **A second view** of the same reading on phones and tablets, picked with the switch in the header. On a desktop the reading has room for the chart and every note at once, so it shows the reading alone.
- **One claim at a time.** The chart highlights the evidence for the current claim, and the claim sits under the chart.
- **Step through** with Back and Next, a marker for each claim, the left and right arrow keys, or by tapping a mark on the chart.

### When it can't give a reading

ChartReader would rather say it can't read a chart than give a confident reading it can't stand behind. You're back on the first screen with a short message:

- **Can't read it reliably,** with the reason (for example, the legend is cropped off or the image is too blurry), and a request for a clearer chart.
- **More than one chart** in the image: a request to crop to a single chart.
- **A chart type it doesn't read:** it names what it sees and lists the six it reads: line, bar, area, donut, histogram and scatter.

### Throughout

- Light, dark or system theme.
- Built for phones, tablets and desktops.
- Keyboard-friendly, with visible focus throughout. Screen readers hear each new claim in the Walkthrough.
- Animations respect reduced-motion settings.
- Charts are read by Claude, Anthropic's AI model. ChartReader doesn't keep the images.
- Live reading is limited to 5 charts per visitor per day, with a monthly spending cap. The samples always work.

## How well it reads

ChartReader was tested on 13 charts from public reports: ten that hide these traps, two that are hard to read (a cropped legend and a blurry photo) and one image with several charts. Each was read three times. In all 39 runs, every trap was either stated correctly or asked about; none was missed silently. The test and its results are in [`eval/`](eval/README.md).

## Running it locally

Built with Next.js (App Router) and TypeScript. With [Node.js](https://nodejs.org) installed:

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The samples work without any setup. To read your own charts, copy `.env.example` to `.env.local` and fill in the values it lists: an Anthropic API key and an Upstash Redis store for the limits.

Before a change goes in: `npm run lint`, `npx tsc --noEmit`, `npm test` and `npm run build`. `npm run lint` also enforces the design system's tokens.

The sample charts are the sources' own, credited in [`samples/README.md`](samples/README.md). How the app is designed and why is in [`PRODUCT.md`](PRODUCT.md), [`DESIGN.md`](DESIGN.md) and [`docs/decisions/`](docs/decisions).
