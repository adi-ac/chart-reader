# Drawn samples: nine charts in the ferry's mold

Nine sample charts drawn as SVG with **invented data**, each built like the ferry
(`src/app/test-screen/sample-chart.svg`, read by hand in `src/app/test-screen/ferry-reading.ts`)
so that picking one runs the same flow: the read, the spotlight questions, then the reading
with marks, claims and limits.

Every chart:

- is **560 × 400**, the ferry's size and aspect ratio (7:5), in the ferry's drawing style
  (Arial, title 16px bold, subtitle 12px, axis text 11px, the same grays and gridlines);
- carries a small **"Sample data"** note in its footer, so nobody mistakes it for real data;
- has a **hand-written reading** in the contract's shape (`ChartReading`), with every region
  measured off its own SVG, as the ferry's is. No model call;
- asks **one or two questions**, never more, and has three or four claims and three to five
  limits, mixing the limit kinds.

Across the nine, every trap and every reason to ask appears at least once:

| Ask reason (PRODUCT.md) | Charts |
| --- | --- |
| (a) printed label and drawn mark disagree | 4, 8 |
| (b) values beyond the last printed tick | 2, 5, 6 |
| (c) something a trap depends on isn't settled | 1, 3, 7, 9 |

| Trap | Charts |
| --- | --- |
| Log scale | 1 |
| Truncated axis | 2, 7, 9 |
| Dual axes | 7 |
| Stacked areas | 3 |
| Missing units or time range (stated, never asked) | 2, 3, 4, 5, 6 |

Grid order is the numbering below. The last one (9) is the tile hidden on tablet and phone.

---

## 1. Line, log scale: "Notely: monthly active users"

- **Subtitle:** "Users at the end of each year"
- **x:** 2016 to 2026. 2026 is a forecast, drawn dashed, labeled "2026*". Footnote: "* Forecast".
- **y:** a log scale, but only two gridlines are labeled: **"10K"** (bottom) and **"1M"** (top).
  One unlabeled gridline sits exactly halfway between them. On a log scale it's 100K; on an even
  scale it would be about 505K. Draw the data on the log scale. Axis title: "Users".
- **Data (one line, blue):** 2016 3K, 2017 8K, 2018 20K, 2019 45K, 2020 160K, 2021 300K,
  2022 420K, 2023 520K, 2024 610K, 2025 700K, 2026* 780K (forecast). The 2016 and 2017 points sit
  below the "10K" gridline: extend the plot area down to 1K without a label, so they're drawn.
- **Annotation:** a small marker at 2020 labeled "Redesign".

**Question (c, log_scale):** "The middle gridline isn't labeled. Is it 100K, with each gridline
10 times the one below, or about 500K, an even scale?"
- Choices: "100K: each gridline is 10 times the one below" (best guess) / "About 500K: an even scale"
- Spotlight: the unlabeled middle gridline and its left end.
- Affects: c1, c2, c3, c4. (c4 too: 780K is read between the unlabeled gridline and 1M, so it
  depends on the scale. On an even scale the 2026 point would read about 946K.)

**Claims**
- c1 (calculated, depends on the question): "Users grew from about 3,000 in 2016 to about 700,000 in 2025, roughly 230 times as many."
- c2 (calculated, depends): "The biggest jump was 2019 to 2020, from about 45,000 to about 160,000, more than tripling in a year."
- c3 (calculated, depends): "Growth slowed after 2021: from 2024 to 2025 users rose about 15%, from about 610,000 to 700,000."
- c4 (read, depends): "The chart forecasts about 780,000 users at the end of 2026."

**Limits**
- trap, log_scale (q): "On a log scale equal heights mean equal growth rates, not equal numbers of users. The line's flattening after 2021 is slower growth, not a fall."
- data_caveat: "2026 is a forecast, not a count."
- causation: "The redesign is marked in 2020, the year of the biggest jump. The chart can't say the redesign caused it."
- assumption: "Only two gridlines are labeled, so values between them are estimated, to within about 10%."

---

## 2. Bar, truncated axis and a bar past the top: "Average one-way commute"

- **Subtitle:** "Minutes, by city"
- **x:** eight cities. **y:** labels 20, 25, 30, 35, 40, with no 0. Axis title "Minutes".
- **Data (one color):** Riverton 24, Ashford 27, Lakeside 29, Northgate 31, Elm Park 33,
  Harbor City 35, Westvale 38, Metro Bay ≈46. Metro Bay's bar runs past the top label (40) to
  where 46 would be, into an unlabeled strip above the plot. No value is printed on any bar.
- No year anywhere on the chart.

**Truncated axis:** detected from the ticks, stated, **not asked** (the 20 is clearly printed).

**Question (b, no trap):** "Metro Bay's bar runs past the top label, 40. How should the reading treat it?"
- Choices: "About 46 minutes, reading its height on the same scale" (best guess) / "Just over 40: the top isn't labeled"
- Spotlight: the top of Metro Bay's bar and the 40 label.
- Affects: c1, c3.

**Claims**
- c1 (read, depends): "Metro Bay has the longest commute, about 46 minutes."
- c2 (read): "Riverton has the shortest, about 24 minutes."
- c3 (calculated, depends): "Metro Bay's commute is nearly twice Riverton's (46 against 24 minutes), though its bar is more than 6 times as tall." (Above the axis's start, 20, the bars are 26 and 4 minutes tall: 6.5 times.)
- c4 (calculated): "Six of the eight cities average between 27 and 38 minutes."

**Limits**
- trap, truncated_axis: "The axis starts at 20, not 0, so the bars exaggerate the differences between cities."
- missing_time_range: "The chart doesn't say what year or period these averages cover."
- assumption: "No values are printed, so each is estimated against the gridlines, to within about 1 minute."

---

## 3. Area, stacked or overlapping: "Electricity generation by source"

- **Subtitle:** "Gas, wind and solar, 2015 to 2025"
- **x:** 2015 to 2025, yearly. **y:** 0 to 100 in steps of 20. Axis title: "Generation", **no unit**.
- **Data, stacked (drawn as bands, each with ~60% opacity so the bands could read as overlapping):**

  | Year | Gas | Wind | Solar | Total |
  | --- | --- | --- | --- | --- |
  | 2015 | 60 | 10 | 2 | 72 |
  | 2017 | 58 | 14 | 4 | 76 |
  | 2019 | 55 | 18 | 7 | 80 |
  | 2021 | 52 | 22 | 11 | 85 |
  | 2023 | 48 | 26 | 15 | 89 |
  | 2025 | 45 | 30 | 20 | 95 |

  (Interpolate the even years.) Order bottom to top: gas, wind, solar. Legend above the plot.

**Question (c, stacked):** "Are the colored areas stacked on top of each other, or each drawn up from zero and overlapping?"
- Choices: "Stacked: each band sits on the one below" (best guess) / "Overlapping: each is drawn from zero"
- Spotlight: where the wind band meets the gas band at 2025.
- Affects: c1, c2, c3, c4. (c4 too: the top edge is the total only if the bands are stacked; if
  they overlap, it's just the tallest source.)

**Claims**
- c1 (calculated, depends): "Wind tripled, from about 10 to about 30."
- c2 (calculated, depends): "Solar grew about tenfold, from about 2 to about 20."
- c3 (calculated, depends): "Gas fell by about a quarter, from about 60 to about 45, but was still the largest source in 2025."
- c4 (read, depends): "Total generation, the top edge, rose from about 72 to about 95."

**Limits**
- trap, stacked (q): "In a stacked chart each source is its band's thickness, not the height of its top edge."
- missing_units: "The axis has no unit, so these are amounts in an unknown unit (perhaps terawatt-hours)."
- assumption: "Values are estimated against gridlines 20 apart, to within about 2."
- data_caveat: "Only three sources are shown, so the total may not be all generation."

---

## 4. Donut, a label that disagrees with its slice: "Household budget"

- **Subtitle:** "Share of monthly spending"
- **Slices, as drawn (sum to 100%):** Housing 33%, Food 15%, Transport 22%, Savings 12%,
  Leisure 10%, Health 8%.
- **Printed labels:** the same, except **Transport is labeled "30%"** (so the labels add to 108%).
- No total amount, no year.

**Question (a, no trap):** "Transport is labeled 30%, but its slice is drawn at about 22%. Which should the reading trust?"
- Choices: "The printed label, 30%" (best guess, per PRODUCT.md) / "The slice as drawn, about 22%"
- Spotlight: the Transport slice and its label.
- Affects: c3.

**Claims**
- c1 (read): "Housing is the largest share, about a third of spending (33%)."
- c2 (calculated): "Housing and food together take nearly half (48%)."
- c3 (read, depends): "Transport is the second-largest share at 30%." (If the slice is trusted: "about 22%", still second.)
- c4 (read): "Savings take 12%, more than health (8%)."

**Limits**
- data_caveat: "The printed shares add to 108%, so at least one label is wrong. Transport's is the one that doesn't match its slice."
- data_caveat: "There's no total, so the chart gives shares, not amounts of money."
- missing_time_range: "The chart doesn't say which month or year, or whose household."

---

## 5. Histogram, an open-ended last bin: "Delivery times"

- **Subtitle:** "1,200 orders"
- **x:** bins 0–10, 10–20, 20–30, 30–40, 40–50, 50–60, and a last bar labeled **"60+"** past the
  last tick (60). Axis title "Delivery time", **no unit**.
- **y:** 0 to 400 in steps of 100. Axis title "Orders".
- **Counts:** 80, 260, 330, 240, 140, 70, and 60+: 80. They add to 1,200.

**Question (b, no trap):** "The last bar, '60+', sits past the axis's last label. How should the reading treat it?"
- Choices: "As 60 and over, with no upper limit" (best guess) / "As 60 to 70, like the other bins"
- Spotlight: the 60+ bar and its label.
- Affects: c4.

**Claims**
- c1 (read): "The most common time is 20 to 30, with about 330 orders, about 28%."
- c2 (calculated): "About 670 orders, 56%, arrived in under 30."
- c3 (calculated): "The median falls in the 20 to 30 bin."
- c4 (calculated, depends): "About 150 orders, 1 in 8, took 50 or more, and about 80 took 60 or more with no upper limit shown."

**Limits**
- missing_units: "The axis doesn't say whether these are minutes or hours."
- missing_time_range: "The chart doesn't say when these orders were placed."
- assumption: "Counts are estimated against gridlines 100 apart, to within about 10 orders."

---

## 6. Scatterplot, a point past the axis: "Ad spend and sales"

- **Subtitle:** "24 stores, per month"
- **x:** ad spend, $0K to $50K, labels every 10. **y:** sales, $0K to $400K, labels every 100.
- **Data:** 23 points along a rising trend (sales ≈ 60 + 6 × spend, with scatter of about ±40),
  plus one store at **spend ≈ 58** drawn past the "50" label in an unlabeled strip, sales ≈ 330.
  The highest-selling store (≈ 380) sits at spend ≈ 42, not at the far right: it's the one point
  well above the trend (about +70).
- No month or year.

**Question (b, no trap):** "One store sits past the last ad-spend label, $50K. How should the reading treat it?"
- Choices: "About $58K, reading it on the same scale" (best guess) / "Over $50K: leave it out of the trend"
- Spotlight: that point and the "50" label.
- Affects: c2.

**Claims**
- c1 (interpretation): "Stores that spend more on ads tend to sell more."
- c2 (calculated, depends): "Roughly, each extra $1,000 of ad spend goes with about $6,000 more in monthly sales."
- c3 (read): "The top-selling store, about $380K, spends about $42K, not the most."

**Limits**
- causation: "The chart shows stores that spend more also sell more. It can't say the ads caused the sales; bigger stores may simply spend more."
- missing_time_range: "The chart doesn't say which month or year."
- assumption: "Values are estimated from the dots' positions, to within about $2K spend and $10K sales."

---

## 7. Line, dual axes in two similar blues: "Temperature and ice cream sales"

- **Subtitle:** "Monthly, 2025"
- **x:** Jan to Dec. **Left y:** "°C", 0 to 30, labels every 10. **Right y:** "Cones sold, thousands",
  labels **20, 40, 60** with the bottom gridline **unlabeled** (it's 0, but it could read as 20 → the truncation question).
- **Lines:** temperature (darker blue) and sales (lighter blue), close enough that the legend swatches are hard to tell apart.
  - Temperature: 3, 5, 9, 13, 18, 23, 27, 26, 21, 15, 9, 4.
  - Sales (thousands): 8, 10, 16, 24, 36, 48, 58, 55, 40, 26, 14, 9.

**Question 1 (c, dual_axes):** "Which line uses the right axis, cones sold?"
- Choices: "The lighter blue line" (best guess) / "The darker blue line"
- Spotlight: the right axis labels and both lines' ends.
- Affects: c1, c2, c3. (c1 too: if the darker line were sales, temperature would be the lighter
  line, peaking at about 29°C from about 4°C.)

**Question 2 (c, truncated_axis):** "The right axis's bottom gridline isn't labeled. Does it start at 0 or at 20?"
- Choices: "At 0, like the left axis" (best guess) / "At 20"
- Spotlight: the bottom of the right axis.
- Affects: c2.

**Claims**
- c1 (read, depends on q1): "Temperature peaked in July at about 27°C, from about 3°C in January."
- c2 (calculated, depends on both): "Sales rose from about 8,000 cones in January to about 58,000 in July, about 7 times as many."
- c3 (interpretation, depends on q1): "Sales rose and fell with the temperature through the year."

**Limits**
- trap, dual_axes (q1): "Two different scales share one plot. Don't compare the lines' heights or where they cross."
- trap, truncated_axis (q2): "If the right axis starts at 20, sales vary far less than the line suggests."
- causation: "Warmer months and higher sales go together here. The chart can't say heat caused the sales; summer holidays could too."
- assumption: "No values are printed, so each is estimated against the gridlines."

---

## 8. Grouped bar, a label that disagrees with its bar: "Remote work by industry"

- **Subtitle:** "Share of workers mostly remote, 2019 and 2025"
- **x:** Tech, Finance, Education, Retail, Health care. **y:** 0% to 70%, labels every 10.
  Two bars per industry (2019 light, 2025 dark), values printed on top.
- **Data (as drawn):** Tech 18 → 62, Finance 12 → 38, Education 6 → 22, Retail 3 → 9, Health care 4 → 14.
- **Printed labels:** the same, except **Finance 2025 is labeled "48%"** while its bar is drawn at 38%.
- Footnote: "Survey of workers." No sample size.

**Question (a, no trap):** "Finance's 2025 bar is labeled 48%, but it's drawn at about 38%. Which should the reading trust?"
- Choices: "The printed label, 48%" (best guess) / "The bar as drawn, about 38%"
- Spotlight: Finance's 2025 bar and its label.
- Affects: c2.

**Claims**
- c1 (read): "Remote work rose in every industry shown from 2019 to 2025."
- c2 (calculated, depends): "Finance went from 12% to 48%, four times the share."
- c3 (read): "Tech had the highest share in 2025, about 62%, up from 18%."
- c4 (read): "Retail stayed lowest, under 10% in both years."

**Limits**
- data_caveat: "Finance's 2025 label doesn't match its bar, so one of them is wrong."
- data_caveat: "It's a survey with no sample size shown, so small differences may be noise."
- causation: "The chart shows the shares changed, not why."

---

## 9. Area, an unlabeled axis start: "Reservoir level"

- **Subtitle:** "Percent of capacity, monthly, 2024 to 2025"
- **x:** Jan 2024 to Dec 2025, labeled every quarter. **y:** labels **70, 80, 90, 100**; the bottom
  gridline, where the fill ends, is **unlabeled** (it's 60). Axis title "% of capacity".
- **Data (single filled area):** Jan 2024 88, Feb 86, Mar 85, Apr 84, May 80, Jun 75, Jul 70,
  Aug 66, Sep 64, Oct 66, Nov 72, Dec 80, Jan 2025 86, Feb 90, Mar 94, Apr 96, May 95, Jun 92,
  **Jul and Aug 2025 missing** (a gap in the line, footnote "No readings Jul–Aug 2025"),
  Sep 84, Oct 82, Nov 81, Dec 81.

**Question (c, truncated_axis):** "The bottom of the axis isn't labeled. Does it start at 60, following the 10-point steps, or at 0?"
- Choices: "At 60, following the 10-point steps" (best guess) / "At 0"
- Spotlight: the unlabeled bottom gridline and the "70" label.
- Affects: c1. (Not c3: it rests on 88% and 81%, both above the "70" label, so the axis's start
  doesn't change it.)

**Claims**
- c1 (read, depends): "The reservoir fell to its lowest, about 64% of capacity, in September 2024."
- c2 (read): "It refilled to about 96% by April 2025."
- c3 (calculated): "It ended 2025 at about 81%, about 7 points below where it started in January 2024 (88%)."

**Limits**
- trap, truncated_axis (q): "The fill starts at 60, not 0, so the dip looks far deeper than it was. 88% to 64% is a quarter of the water, not most of it."
- data_caveat: "There are no readings for July and August 2025."
- assumption: "Values are estimated against gridlines 10 points apart, to within about 1 point."

---

## Changes while building (2026-11-25)

Checked against the drawings before the readings were wired:

- **Chart 1:** the question affects c4 too. The 780K forecast is read between the unlabeled
  gridline and 1M, so it depends on the scale (about 946K on an even one).
- **Chart 2:** c3 said the bar is "about 6 times as tall"; above the axis's start, 20, the bars
  are 26 and 4 minutes tall, 6.5 times, so it's "more than 6 times".
- **Chart 3:** the question affects c4 too. The top edge is the total only if the bands are
  stacked.
- **Chart 7:** question 1 affects c1 too. Which line is temperature decides its peak (27°C, or
  about 29°C if the lines were the other way round).
- **Chart 9:** the question affects c1 only. c3 rests on 88% and 81%, both above the "70" label.

Filled in where the spec was silent: chart 3 needs three series colors (gas gray, wind blue, solar
amber), and the donut's six slices are tints of one blue. Charts 4 and 8 tie the limit about the
mismatched label to their question, so it gets a mark and the question's status. Charts 3 and 5
state their missing unit as a `missing_axis_or_units` trap, pointing at the axis title.
