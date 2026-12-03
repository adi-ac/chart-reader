// /system's Components and Statuses-and-marks sections: every component in every variant and
// state (until 2026-11-29 the /components page). Hover, pressed and focus are shown forced with
// data-preview, next to the live control. The chart is sample-chart.svg, drawn with invented data
// (src/app/test-screen).
import type { ReactNode } from "react";
import {
  ActionBar,
  ArrowLeftIcon,
  Button,
  FloatingPill,
  IconButton,
  Tooltip,
  TooltipGroup,
  MoonIcon,
  PlayIcon,
  ReadingIcon,
  SunIcon,
  SystemIcon,
  ChartFigure,
  ChartMark,
  Link,
  Loader,
  Mark,
  MarkPairs,
  NoteColumns,
  NoteItem,
  NoteList,
  NoteMeta,
  NoteRange,
  NoteText,
  Overline,
  ReadingHeader,
  SectionHeader,
  StatusChip,
  Stepper,
  TableNumber,
  Tag,
  TextInput,
  pastelFor,
  type Pastel,
} from "@/components/ui";
import chart from "@/app/test-screen/sample-chart.svg";
import { MarkPagerDemo } from "./MarkPagerDemo";
import { SpotlightDemo } from "./SpotlightDemo";

function Block({ id, title, count, children }: { id: string; title: string; count: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <SectionHeader as="h3" id={id} title={title} count={count} />
      {children}
    </section>
  );
}

// A labelled example: the component, with what it shows underneath.
function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      {children}
      <span className="text-caption text-ink-muted">{label}</span>
    </div>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-start gap-x-6 gap-y-4">{children}</div>;
}

// The four pastels, by number, in the order pairs take them (pastelFor).
const pastelName: Record<Pastel, string> = { 1: "aqua", 2: "coral", 3: "lavender", 4: "apricot" };
const markIds = { claim: ["1", "2", "3", "4"], limit: ["A", "B", "C", "D"] } as const;

export function ComponentsSection() {
  return (
    <div className="flex min-w-0 flex-col gap-section">
      <Block id="button" title="Button" count="2 variants × 3 sizes">
        {(["primary", "text"] as const).map((variant) => (
          <Row key={variant}>
            <Cell label={`${variant}`}>
              <Button variant={variant}>{variant === "text" ? "Skip" : "Download reading as image"}</Button>
            </Cell>
            <Cell label="hover">
              <Button variant={variant} data-preview="hover" tabIndex={-1}>
                {variant === "text" ? "Skip" : "Hover"}
              </Button>
            </Cell>
            <Cell label="pressed">
              <Button variant={variant} data-preview="active" tabIndex={-1}>
                {variant === "text" ? "Skip" : "Pressed"}
              </Button>
            </Cell>
            <Cell label="focus">
              <Button variant={variant} data-preview="focus" tabIndex={-1}>
                {variant === "text" ? "Skip" : "Focus"}
              </Button>
            </Cell>
            <Cell label="disabled">
              <Button variant={variant} disabled>
                {variant === "text" ? "Skip" : "Disabled"}
              </Button>
            </Cell>
            {variant === "primary" ? (
              <Cell label="loading">
                <Button loading>Saving…</Button>
              </Cell>
            ) : null}
          </Row>
        ))}
        {/* size="action": 48px under 640px, 38px from 640px, 16px side padding, for the action bar. */}
        {(["primary", "text"] as const).map((variant) => (
          <Row key={`action-${variant}`}>
            <Cell label={`size="action", ${variant}`}>
              <Button variant={variant} size="action">
                {variant === "text" ? "Read another chart" : "Download reading as image"}
              </Button>
            </Cell>
            <Cell label="hover">
              <Button variant={variant} size="action" data-preview="hover" tabIndex={-1}>
                Hover
              </Button>
            </Cell>
            <Cell label="pressed">
              <Button variant={variant} size="action" data-preview="active" tabIndex={-1}>
                Pressed
              </Button>
            </Cell>
            <Cell label="focus">
              <Button variant={variant} size="action" data-preview="focus" tabIndex={-1}>
                Focus
              </Button>
            </Cell>
          </Row>
        ))}
        {/* size="icon": square at the action size's heights, one icon, an aria-label, a 44px
            touch target. Back on /test-questions. Disabled, a text button with no fill goes to
            on-disabled-quiet, fainter than a filled button's on-disabled. */}
        <Row>
          <Cell label='size="icon", text'>
            <Button variant="text" size="icon" aria-label="Previous question">
              <ArrowLeftIcon />
            </Button>
          </Cell>
          <Cell label="hover">
            <Button variant="text" size="icon" aria-label="Previous question" data-preview="hover" tabIndex={-1}>
              <ArrowLeftIcon />
            </Button>
          </Cell>
          <Cell label="pressed">
            <Button variant="text" size="icon" aria-label="Previous question" data-preview="active" tabIndex={-1}>
              <ArrowLeftIcon />
            </Button>
          </Cell>
          <Cell label="focus">
            <Button variant="text" size="icon" aria-label="Previous question" data-preview="focus" tabIndex={-1}>
              <ArrowLeftIcon />
            </Button>
          </Cell>
          <Cell label="disabled">
            <Button variant="text" size="icon" aria-label="Previous question" disabled>
              <ArrowLeftIcon />
            </Button>
          </Cell>
        </Row>
        {/* Width: each in a lede-wide parent, so "fills its parent" shows. */}
        <div className="flex max-w-lede flex-col items-start gap-2">
          <Button width="full">Download reading as image</Button>
          <span className="text-caption text-ink-muted">width=&quot;full&quot;: fills its parent (here, 620px)</span>
        </div>
        <div className="flex max-w-lede flex-col items-start gap-2">
          <Button width="full-on-phone">
            Read another chart
          </Button>
          <span className="text-caption text-ink-muted">
            width=&quot;full-on-phone&quot;: fills its parent on a phone (under sm), fits its words above
          </span>
        </div>
        <div className="flex max-w-lede flex-col items-start gap-2">
          <Button variant="text" size="action" width="full" data-preview="hover" tabIndex={-1}>
            Read another chart
          </Button>
          <Button variant="text" size="action" width="full" data-preview="active" tabIndex={-1}>
            Read another chart
          </Button>
          <span className="text-caption text-ink-muted">
            A full-width text button, hovered then pressed: the fill spans the row, as on a phone&apos;s action bar
          </span>
        </div>
      </Block>

      <Block id="stepper" title="Stepper" count="done, current, upcoming">
        <div className="flex max-w-question flex-col gap-block">
          <Cell label="Question 1 open: nothing done; each step holds an empty answer line from the sm breakpoint">
            <Stepper aria-label="Questions" current={0} steps={[{ label: "Question 1" }, { label: "Question 2" }, { label: "Question 3" }]} />
          </Cell>
          <Cell label="Question 3 open: one answered, one skipped">
            <Stepper
              aria-label="Questions"
              current={2}
              steps={[
                { label: "Question 1", answer: "The right axis, $2.00 to $3.50" },
                { label: "Question 2", skipped: true },
                { label: "Question 3" },
              ]}
            />
          </Cell>
          <Cell label="All done, a long answer cut with an ellipsis (whole for a screen reader)">
            <Stepper
              aria-label="Questions"
              current={3}
              steps={[
                { label: "Question 1", answer: "The right axis, $2.00 to $3.50" },
                { label: "Question 2", answer: "The fare axis starts at $2.00, the lowest printed label" },
                { label: "Question 3", answer: "Trust the printed labels over the drawn marks" },
              ]}
            />
          </Cell>
          <Cell label="Two questions, the second open">
            <Stepper aria-label="Questions" current={1} steps={[{ label: "Question 1", answer: "The right axis, $2.00 to $3.50" }, { label: "Question 2" }]} />
          </Cell>
        </div>
      </Block>

      <Block id="mark-pager" title="MarkPager" count="live, a prototype">
        <div className="max-w-question">
          <Cell label="The Walkthrough's steps: Back, a marker per mark (current one active), Next; Back is disabled on the first, Next on the last">
            <MarkPagerDemo />
          </Cell>
        </div>
      </Block>

      <Block id="spotlight" title="ChartSpotlight" count="live">
        <SpotlightDemo />
      </Block>

      <Block id="loader" title="Loader" count="live">
        <Cell label="Two loops, 3.3s, run before the reading; under reduced motion the bars hold still">
          <Loader>Putting your reading together</Loader>
        </Cell>
      </Block>

      <Block id="tooltip" title="Tooltip" count="3 styles: closed, open, live">
        {(["pill", "soft", "inverted"] as const).map((variant) => (
          <Row key={variant}>
            {(["light", "dark"] as const).map((theme) => (
              <Cell key={theme} label={`${variant === "pill" ? "Pill (today's)" : variant === "soft" ? "Soft (a candidate)" : "Inverted (a candidate)"}, ${theme}, open`}>
                <div data-theme={theme} className="flex flex-col items-start rounded-chart bg-page p-4 pb-12">
                  <FloatingPill role="group" aria-label={`View, ${variant}, ${theme}`}>
                    <TooltipGroup>
                      <Tooltip label="Reading" variant={variant}>
                        <IconButton icon={<ReadingIcon />} label="Reading" pressed />
                      </Tooltip>
                      <Tooltip label="Walkthrough" open variant={variant}>
                        <IconButton icon={<PlayIcon />} label="Walkthrough" tabIndex={-1} />
                      </Tooltip>
                    </TooltipGroup>
                  </FloatingPill>
                </div>
              </Cell>
            ))}
            <Cell label={`${variant === "pill" ? "Pill" : variant === "soft" ? "Soft" : "Inverted"}, live: hover (450ms, then at once between them) or tab to a button; Escape hides it`}>
              <div className="pb-8">
                <FloatingPill role="group" aria-label={`View, ${variant}, live`}>
                  <TooltipGroup>
                    <Tooltip label="Reading" variant={variant}>
                      <IconButton icon={<ReadingIcon />} label="Reading" pressed />
                    </Tooltip>
                    <Tooltip label="Walkthrough" variant={variant}>
                      <IconButton icon={<PlayIcon />} label="Walkthrough" />
                    </Tooltip>
                  </TooltipGroup>
                </FloatingPill>
              </div>
            </Cell>
            <Cell label="closed: nothing shows">
              <Tooltip label="Light theme" open={false} variant={variant}>
                <IconButton icon={<SunIcon />} label="Light theme" tabIndex={-1} />
              </Tooltip>
            </Cell>
          </Row>
        ))}
      </Block>

      <Block id="icon-button" title="IconButton" count="unselected or selected">
        {([false, true] as const).map((pressed) => (
          <Row key={String(pressed)}>
            <Cell label={pressed ? "selected" : "unselected"}>
              <IconButton icon={<SunIcon />} label="Light theme" pressed={pressed} />
            </Cell>
            <Cell label="hover">
              <IconButton icon={<SunIcon />} label="Light theme" pressed={pressed} data-preview="hover" tabIndex={-1} />
            </Cell>
            <Cell label="pressed">
              <IconButton icon={<SunIcon />} label="Light theme" pressed={pressed} data-preview="active" tabIndex={-1} />
            </Cell>
            <Cell label="focus">
              <IconButton icon={<SunIcon />} label="Light theme" pressed={pressed} data-preview="focus" tabIndex={-1} />
            </Cell>
            <Cell label="disabled">
              <IconButton icon={<SunIcon />} label="Light theme" pressed={pressed} disabled />
            </Cell>
          </Row>
        ))}
        <Row>
          <Cell label="System">
            <IconButton icon={<SystemIcon />} label="System theme" />
          </Cell>
          <Cell label="Light">
            <IconButton icon={<SunIcon />} label="Light theme" />
          </Cell>
          <Cell label="Dark">
            <IconButton icon={<MoonIcon />} label="Dark theme" />
          </Cell>
          <Cell label="Walkthrough (a prototype)">
            <IconButton icon={<PlayIcon />} label="Walkthrough" />
          </Cell>
        </Row>
        <Row>
          <Cell label="Reading (Notes)">
            <IconButton icon={<ReadingIcon />} label="Reading" />
          </Cell>
        </Row>
        <span className="max-w-lede text-caption text-ink-muted">
          The view switch&apos;s Reading icon, Notes (Adi, 2026-12-02): three lines, after Material Symbols&apos; notes, with each
          line&apos;s top edge on a pixel boundary at 12px, so it stays crisp on a 1x screen.
        </span>
        <span className="max-w-lede text-caption text-ink-muted">
          The label is required: it is the accessible name. Selected is also exposed as aria-pressed.
        </span>
      </Block>

      <Block id="pill" title="FloatingPill" count="1 layout">
        <Row>
          <Cell label="group: selected, hover, pressed">
            <FloatingPill role="group" aria-label="Example theme switch">
              <IconButton icon={<SystemIcon />} label="System theme" pressed />
              <IconButton icon={<SunIcon />} label="Light theme" data-preview="hover" tabIndex={-1} />
              <IconButton icon={<MoonIcon />} label="Dark theme" data-preview="active" tabIndex={-1} />
            </FloatingPill>
          </Cell>
          <Cell label="the view switch (a prototype): Reading selected, Walkthrough hovered">
            <FloatingPill role="group" aria-label="Example view switch">
              <IconButton icon={<ReadingIcon />} label="Reading" pressed />
              <IconButton icon={<PlayIcon />} label="Walkthrough" data-preview="hover" tabIndex={-1} />
            </FloatingPill>
          </Cell>
          <Cell label="group: focus">
            <FloatingPill role="group" aria-label="Example theme switch, focused">
              <IconButton icon={<SystemIcon />} label="System theme" />
              <IconButton icon={<SunIcon />} label="Light theme" pressed data-preview="focus" tabIndex={-1} />
              <IconButton icon={<MoonIcon />} label="Dark theme" />
            </FloatingPill>
          </Cell>
        </Row>
        <span className="max-w-lede text-caption text-ink-muted">
          A group of icon buttons that only make sense together, like the theme switch. Not elevated: a 1px edge and no
          shadow. 36px tall around 28px icon buttons inset 4px, so the corners stay concentric (18 − 4 = 14).
        </span>
      </Block>

      <Block id="link" title="Link" count="inline">
        <p className="max-w-lede text-body">
          Every value here is <Link href="#estimated">estimated from the gridlines</Link>, so treat it as approximate.
        </p>
        <Row>
          <Cell label="inline, hover">
            <span className="text-body">
              <Link href="#" data-preview="hover" tabIndex={-1}>
                estimated from the gridlines
              </Link>
            </span>
          </Cell>
          <Cell label="inline, focus">
            <span className="text-body">
              <Link href="#" data-preview="focus" tabIndex={-1}>
                estimated from the gridlines
              </Link>
            </span>
          </Cell>
        </Row>
      </Block>

      <Block id="nav" title="NavBar" count="1 variant">
        <span className="max-w-lede text-caption text-ink-muted">
          The header row at the top of this page is the NavBar: the wordmark at the content column’s left edge, the theme
          switch at its right, on the page with no fill or edge. It scrolls with the page. A logo slot before the wordmark
          (24px, 8px from it) renders nothing until a logo is passed.
        </span>
      </Block>

      <Block id="action-bar" title="ActionBar" count="row or stack">
        {/* The bar sets its own column (max-w-page, the gutter), so it steps out of this page's
            gutter here, as it sits outside the content column on a reading. */}
        <div className="-mx-gutter">
          <ActionBar aria-label="Example reading actions">
            <Button size="action" width="full-on-phone">
              Download reading as image
            </Button>
            <Button variant="text" size="action" width="full-on-phone">
              Read another chart
            </Button>
          </ActionBar>
        </div>
        <span className="max-w-lede text-caption text-ink-muted">
          The bottom of a reading, at size=&quot;action&quot;: a hairline on top, then the buttons 20px below it and 20px
          above the bar&apos;s end. On a reading the line runs the full width of the window; here it stops at this
          page&apos;s column. One row of 38px buttons at the content column&apos;s left edge from 640px, Copy first; under
          640px a full-width stack of 48px buttons, Copy on top. The same order in the code, so Tab follows it. No fill, no box, and no primary
          on the reading.
        </span>
      </Block>

      <Block id="header" title="ReadingHeader" count="1 variant">
        <ReadingHeader
          overline="Dual-axis bar chart · 2019 to mid-2025"
          headline="The ferry carries about 26,500 riders a day, more than before its 2020 drop."
          subheading="The average fare rose from $2.50 to about $3.40 over the same years. All values are estimated from the drawing."
        />
      </Block>

      <Block id="header-side" title="ReadingHeader and ChartFigure, side" count='layout="side"'>
        <div className="flex flex-col gap-block side:grid side:grid-cols-2 side:items-start side:gap-x-column">
          <div className="min-w-0">
            <ReadingHeader
              layout="side"
              overline="Dual-axis bar chart · 2019 to mid-2025"
              headline="The ferry carries about 26,500 riders a day, more than before its 2020 drop."
              subheading="The average fare rose from $2.50 to about $3.40 over the same years. All values are estimated from the drawing."
            />
          </div>
          <div className="min-w-0">
            <ChartFigure
              layout="side"
              image={chart}
              alt="Bar chart titled City ferry: riders and fares. Average daily riders as blue bars on the left axis, 0 to 30 thousand, and average fare as a red line on the right axis, $2.00 to $3.50, from 2019 to 2025. The 2025 bar covers January to June."
            />
          </div>
        </div>
        <span className="max-w-lede text-caption text-ink-muted">
          The reading&apos;s top. Below 1024px the headline and subheading span the content width and the chart sits
          under them, up to 560px and centered. From 1024px they share the notes&apos; two columns: the header&apos;s text
          fills the left one, as wide as &quot;What it shows&quot;, and the chart fills the right one (464px at 1024, 602px
          from 1300). Narrow the window past 1024px to see it switch.
        </span>
      </Block>

      <Block id="overline" title="Overline" count="2 tones">
        <Row>
          <Cell label="muted (above a headline)">
            <Overline>Dual-axis bar chart · 2019 to mid-2025</Overline>
          </Cell>
          <Cell label="ink (a section label)">
            <Overline tone="ink">What it shows</Overline>
          </Cell>
        </Row>
      </Block>

      <Block id="section" title="SectionHeader" count="with or without count">
        <SectionHeader title="What it shows" count="4 claims" />
        <SectionHeader title="What it can’t tell you" />
      </Block>

      <Block id="input" title="TextInput" count="5 states">
        <form className="grid max-w-lede gap-6" action="#">
          <TextInput label="Axis starts at" name="start" inputMode="decimal" placeholder="2.00" autoComplete="off" />
          <TextInput
            label="Axis starts at"
            name="start-hint"
            hint="The lowest value printed on the axis"
            defaultValue="2.00"
            inputMode="decimal"
            autoComplete="off"
          />
          <TextInput label="Axis starts at (focus)" name="start-focus" defaultValue="2.00" data-preview="focus" tabIndex={-1} />
          <TextInput
            label="Axis starts at"
            name="start-error"
            hint="The lowest value printed on the axis"
            error="Enter a number, like 2.00"
            defaultValue="two dollars"
            autoComplete="off"
          />
          <TextInput label="Axis starts at" name="start-disabled" defaultValue="2.00" disabled />
        </form>
      </Block>

      <Block id="table" title="TableNumber" count="unchanged">
        <table className="w-max border-collapse text-ui">
          <tbody>
            {[
              ["2019", "24"],
              ["2020", "9"],
              ["2025, first half", "26.5"],
            ].map(([when, v]) => (
              <tr key={when} className="hairline">
                <th scope="row" className="py-2 pe-6 text-start text-ui">
                  {when}
                </th>
                <td className="py-2 text-end">
                  <TableNumber value={v} decimals={1} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Block>
    </div>
  );
}

// ChartReader's own status language, where Triage Desk's /system has its trust signals: the marks
// that tie a note to the chart, and the chips and tags that say how sure a note is.
export function StatusSection() {
  return (
    <div className="flex min-w-0 flex-col gap-section">
      <Block id="mark" title="Mark" count="2 kinds × 2 placements, and whole chart">
        {(["claim", "limit"] as const).map((kind) =>
          (["chart", "list"] as const).map((placement) => (
            <Row key={`${kind}-${placement}`}>
              <Cell label={`${kind}, ${placement}, rest`}>
                <Mark kind={kind} placement={placement} label={kind === "claim" ? "1" : "A"} pastel={1} />
              </Cell>
              {markIds[kind].map((id) => (
                <Cell key={id} label={`active, ${id}: ${pastelName[pastelFor(id)]}`}>
                  <Mark kind={kind} placement={placement} label={id} pastel={pastelFor(id)} active />
                </Cell>
              ))}
            </Row>
          )),
        )}
        <Row>
          <Cell label="limit, list, whole chart (never active)">
            <Mark kind="limit" placement="list" label="C" pastel={pastelFor("C")} wholeChart />
          </Cell>
        </Row>
        <span className="max-w-lede text-caption text-ink-muted">
          A limit with no chart mark covers the whole chart: its list marker is striped and never lights up.
          Chart marks keep the same white in both themes, because the chart image doesn’t change; list markers follow
          the page. A chart mark grows when active. Active marks have a 1.33px edge, hovered or pinned alike: a pinned
          pair stays lit after the pointer leaves. Pairs take the pastels in the order aqua, coral, lavender, apricot: claims from the first, limits
          from the third. Apricot and coral, the closest two, are never neighbors.
        </span>
      </Block>

      <Block id="pairs" title="ChartFigure and NoteList" count="live">
        <span className="max-w-lede text-caption text-ink-muted">
          Hover, focus or tap a mark or a note: its partner lights up with it, and the other marks stay as they are.
          Click or tap to pin. Limit C covers the whole chart, so its striped marker is plain text: nothing to hover,
          focus or pin. The notes sit in NoteColumns: side by side from 900px, stacked below. The note that ends
          lowest has no line under it; resize the window to watch it move between the columns.
        </span>
        <MarkPairs>
          <ChartFigure
            image={chart}
            alt="Bar chart titled City ferry: riders and fares. Average daily riders as blue bars on the left axis, 0 to 30 thousand, and average fare as a red line on the right axis, $2.00 to $3.50, from 2019 to 2025. The 2025 bar covers January to June."
            caption="A sample chart drawn for this page, with invented data. Marks match the notes below; claim 1 is a range mark, outlining 2019 to 2020."
          >
            <ChartMark
              id="1"
              kind="claim"
              x={0.157}
              y={0.255}
              range={{ x: 0.1107, y: 0.32, width: 0.207, height: 0.545 }}
              description="Claim 1: 2019 to 2020, about 24,000 then 9,000 riders a day"
            />
            <ChartMark id="2" kind="claim" x={0.9464} y={0.31} description="Claim 2: 2025, about 26,500 riders a day" />
            <ChartMark id="A" kind="limit" x={0.5179} y={0.53} description="Limit A: two axes share one plot" />
            <ChartMark id="B" kind="limit" x={0.9464} y={0.9325} description="Limit B: the fare axis starts at $2.00" />
          </ChartFigure>
          <NoteColumns>
            <section aria-labelledby="shows" className="min-w-0">
              <SectionHeader id="shows" title="What it shows" count="2 claims" />
              <NoteList kind="claim" aria-labelledby="shows">
                <NoteItem id="1" description="Show claim 1 on the chart">
                  <NoteText>In 2019 the ferry carried about 24,000 riders a day, before falling to about 9,000 in 2020.</NoteText>
                  <NoteMeta>
                    <Tag kind="read-off-chart" />
                    <NoteRange>2019 to 2020</NoteRange>
                  </NoteMeta>
                </NoteItem>
                <NoteItem id="2" description="Show claim 2 on the chart">
                  <NoteText>
                    The 2025 bar is about 26,500 riders a day, above 2019’s 24,000. It covers only January to June, so the
                    full year could differ.
                  </NoteText>
                  <NoteMeta>
                    <Tag kind="read-off-chart" />
                    <NoteRange>2025, first half</NoteRange>
                    <StatusChip kind="unconfirmed">Unconfirmed: a half year against full years</StatusChip>
                  </NoteMeta>
                </NoteItem>
              </NoteList>
            </section>
            <section aria-labelledby="cant" className="min-w-0">
              <SectionHeader id="cant" title="What it can’t tell you" count="3 limits" />
              <NoteList kind="limit" aria-labelledby="cant">
                <NoteItem id="A" description="Show limit A on the chart">
                  <NoteText>
                    Two different scales share one plot. Don’t compare the line’s height with the bars; where the line
                    crosses the bars means nothing.
                  </NoteText>
                  <NoteMeta>
                    <Tag kind="misleading-axis" />
                    <NoteRange>Bars: left axis · line: right axis</NoteRange>
                    <StatusChip kind="question" />
                  </NoteMeta>
                </NoteItem>
                <NoteItem id="B" description="Show limit B on the chart">
                  <NoteText>
                    The fare axis starts at $2.00, not 0, so the line climbs faster than the fare did. $2.50 to $3.40 is a
                    36% rise, though the line nearly triples in height.
                  </NoteText>
                  <NoteMeta>
                    <Tag kind="misleading-axis" />
                    <NoteRange>Fare axis $2.00–$3.50</NoteRange>
                    <StatusChip kind="confirmed">Confirmed: the fare axis starts at $2.00</StatusChip>
                  </NoteMeta>
                </NoteItem>
                <NoteItem id="C" wholeChart>
                  <NoteText>
                    No values are printed on the bars or the line, so every number here is estimated against the
                    gridlines.
                  </NoteText>
                  <NoteMeta>
                    <Tag kind="unchecked-value" />
                    <NoteRange>Whole chart</NoteRange>
                  </NoteMeta>
                </NoteItem>
              </NoteList>
            </section>
          </NoteColumns>
        </MarkPairs>
      </Block>

      <Block id="status" title="StatusChip" count="4 kinds">
        <Row>
          <StatusChip kind="confirmed" />
          <StatusChip kind="unconfirmed" />
          <StatusChip kind="unreadable" />
          <StatusChip kind="question" />
        </Row>
        <Row>
          <StatusChip kind="confirmed">Confirmed: starts at $2.00</StatusChip>
          <StatusChip kind="unreadable">Unreadable: no line drawn</StatusChip>
        </Row>
      </Block>

      <Block id="tag" title="Tag" count="7 kinds">
        <Row>
          <Tag kind="read-off-chart" />
          <Tag kind="calculated" />
          <Tag kind="interpretation" />
        </Row>
        <Row>
          <Tag kind="misleading-axis" />
          <Tag kind="gap-in-data" />
          <Tag kind="missing-context" />
          <Tag kind="unchecked-value" />
        </Row>
      </Block>
    </div>
  );
}
