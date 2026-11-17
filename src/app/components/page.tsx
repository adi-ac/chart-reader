// /components: a review page for the design system's components, every variant and state.
// A System / Light / Dark switch at the top sets data-theme on <html>; ?theme= in the URL
// shares a view. Not linked from the app; whether it stays is decided later.
//
// Hover, pressed and focus are shown forced with data-preview, next to the live control.
// The chart is sample-chart.svg, drawn for this page with invented data.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Button,
  FloatingPill,
  IconButton,
  MoonIcon,
  SunIcon,
  SystemIcon,
  ChartFigure,
  ChartMark,
  Link,
  Mark,
  MarkPairs,
  NavBar,
  NoteItem,
  NoteList,
  NoteMeta,
  NoteRange,
  NoteText,
  Overline,
  ReadingHeader,
  SectionHeader,
  StatusChip,
  TableNumber,
  Tag,
  TextInput,
  type Pastel,
} from "@/components/ui";
import chart from "./sample-chart.svg";
import { ThemeToggle } from "./ThemeToggle";
// PROTOTYPE (2026-11-17): review options, page-level only. Remove with ./review.
import { ReviewPanel } from "./review/ReviewPanel";
import { FILL_ROWS, applyReviewScript, overrideCss } from "./review/options";
import { applyThemeScript } from "./theme";

export const metadata: Metadata = {
  title: "Components",
  robots: { index: false, follow: false },
};

function Block({ id, title, count, children }: { id: string; title: string; count: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <SectionHeader id={id} title={title} count={count} />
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

const pastels: Pastel[] = [1, 2, 3, 4];

function Components() {
  return (
    <div className="flex min-w-0 flex-col gap-section px-gutter pb-section">
      <Block id="button" title="Button" count="3 variants">
        {(["primary", "secondary", "text"] as const).map((variant) => (
          <Row key={variant}>
            <Cell label={`${variant}`}>
              <Button variant={variant}>{variant === "text" ? "Skip" : "Copy reading as image"}</Button>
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
                <Button loading>Copying…</Button>
              </Cell>
            ) : null}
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
        </Row>
        <span className="max-w-lede text-caption text-ink-muted">
          The label is required: it is the accessible name. Selected is also exposed as aria-pressed.
        </span>
      </Block>

      <Block id="pill" title="FloatingPill" count="bar or group">
        <Row>
          <Cell label="group: selected, hover, pressed">
            <FloatingPill layout="group" role="group" aria-label="Example theme switch">
              <IconButton icon={<SystemIcon />} label="System theme" pressed />
              <IconButton icon={<SunIcon />} label="Light theme" data-preview="hover" tabIndex={-1} />
              <IconButton icon={<MoonIcon />} label="Dark theme" data-preview="active" tabIndex={-1} />
            </FloatingPill>
          </Cell>
          <Cell label="group: focus">
            <FloatingPill layout="group" role="group" aria-label="Example theme switch, focused">
              <IconButton icon={<SystemIcon />} label="System theme" />
              <IconButton icon={<SunIcon />} label="Light theme" pressed data-preview="focus" tabIndex={-1} />
              <IconButton icon={<MoonIcon />} label="Dark theme" />
            </FloatingPill>
          </Cell>
        </Row>
        <NavBar position="static" aria-label="Example navigation, hover states">
          <Button variant="text" data-preview="hover" tabIndex={-1}>
            Read another chart
          </Button>
          <Button variant="text" data-preview="active" tabIndex={-1}>
            Start over
          </Button>
        </NavBar>
        <span className="text-caption text-ink-muted">bar (the NavBar): a text button hovered, then pressed</span>
        <span className="max-w-lede text-caption text-ink-muted">
          The only elevated element: the nav bar and grouped controls like the theme switch. 44px tall around 32px
          controls inset 6px, so the corners stay concentric.
        </span>
      </Block>

      <Block id="link" title="Link" count="2 variants">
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
        <Row>
          <Cell label="meta">
            <Link href="#" variant="meta">
              Not right?
            </Link>
          </Cell>
          <Cell label="meta, hover">
            <Link href="#" variant="meta" data-preview="hover" tabIndex={-1}>
              Not right?
            </Link>
          </Cell>
          <Cell label="meta, focus">
            <Link href="#" variant="meta" data-preview="focus" tabIndex={-1}>
              Not right?
            </Link>
          </Cell>
        </Row>
      </Block>

      <Block id="nav" title="NavBar" count="fixed or static">
        <NavBar position="static" aria-label="Example navigation">
          <Button variant="text">Read another chart</Button>
          <Button variant="secondary">Copy reading as image</Button>
        </NavBar>
        <span className="text-caption text-ink-muted">
          Shown static here; in the app it floats 12px from the top of the window.
        </span>
      </Block>

      <Block id="header" title="ReadingHeader" count="1 variant">
        <ReadingHeader
          overline="Dual-axis bar chart · 2019 to mid-2025"
          headline="The ferry carries about 26,500 riders a day, more than before its 2020 drop."
          subheading="The average fare rose from $2.50 to about $3.40 over the same years. All values are estimated from the drawing."
        />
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

      <Block id="mark" title="Mark" count="2 kinds × 2 placements">
        {(["claim", "limit"] as const).map((kind) =>
          (["chart", "list"] as const).map((placement) => (
            <Row key={`${kind}-${placement}`}>
              <Cell label={`${kind}, ${placement}, rest`}>
                <Mark kind={kind} placement={placement} label={kind === "claim" ? "1" : "A"} pastel={1} />
              </Cell>
              {pastels.map((n) => (
                <Cell key={n} label={`active, pastel ${n}`}>
                  <Mark kind={kind} placement={placement} label={kind === "claim" ? String(n) : "ABCD"[n - 1]} pastel={n} active />
                </Cell>
              ))}
            </Row>
          )),
        )}
        <span className="max-w-lede text-caption text-ink-muted">
          Chart marks keep the same white in both themes, because the chart image doesn’t change; list markers follow
          the page. A chart mark grows when active.
        </span>
      </Block>

      <Block id="pairs" title="ChartFigure and NoteList" count="live">
        <span className="max-w-lede text-caption text-ink-muted">
          Hover, focus or tap a mark or a note: its partner lights up with it. Click or tap to pin.
        </span>
        <MarkPairs>
          <ChartFigure
            image={chart}
            alt="Bar chart titled City ferry: riders and fares. Average daily riders as blue bars on the left axis, 0 to 30 thousand, and average fare as a red line on the right axis, $2.00 to $3.50, from 2019 to 2025. The 2025 bar covers January to June."
            caption="A sample chart drawn for this page, with invented data. Marks match the notes below."
          >
            <ChartMark id="1" kind="claim" x={0.157} y={0.295} description="Claim 1: 2019, about 24,000 riders a day" />
            <ChartMark id="2" kind="claim" x={0.843} y={0.34} description="Claim 2: 2025, about 26,500 riders a day" />
            <ChartMark id="A" kind="limit" x={0.557} y={0.417} description="Limit A: two axes share one plot" />
            <ChartMark id="B" kind="limit" x={0.936} y={0.795} description="Limit B: the fare axis starts at $2.00" />
          </ChartFigure>
          <div className="grid gap-column">
            <section aria-labelledby="shows" className="min-w-0">
              <SectionHeader id="shows" title="What it shows" count="2 claims" />
              <NoteList kind="claim" aria-labelledby="shows">
                <NoteItem id="1" description="Show claim 1 on the chart">
                  <NoteText>In 2019 the ferry carried about 24,000 riders a day, before falling to about 9,000 in 2020.</NoteText>
                  <NoteMeta>
                    <Tag kind="read-off-chart" />
                    <NoteRange>2019 to 2020</NoteRange>
                    <Link href="#" variant="meta">
                      Not right?
                    </Link>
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
              <SectionHeader id="cant" title="What it can’t tell you" count="2 limits" />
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
              </NoteList>
            </section>
          </div>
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

// PROTOTYPE (2026-11-17): what the review panel switches, with the numbers per option.
function ReviewOptions() {
  return (
    <section aria-labelledby="review" className="flex flex-col gap-4 px-gutter pb-section">
      <SectionHeader id="review" title="Under review" count="panel at the bottom-right" />
      <p className="max-w-lede text-body text-ink-muted">
        Dark mode: the selected pill against its floating pill. The options apply in dark mode only; switch the theme to
        dark to see them. WCAG asks 3:1 for a selected state against what it sits on.
      </p>
      <div className="overflow-x-auto">
        <table className="w-max border-collapse text-ui">
          <thead>
            <tr className="hairline text-start">
              {["Option", "Selected fill", "Icon", "Pill surface", "Fill on surface", "Icon on fill", "Pill on page (ring)"].map(
                (h) => (
                  <th key={h} scope="col" className="py-2 pe-6 text-start text-ui text-ink-muted">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {FILL_ROWS.map((r) => (
              <tr key={r.id} className="hairline">
                <th scope="row" className="py-2 pe-6 text-start text-ui">
                  {r.name}: {r.axis}
                </th>
                <td className="py-2 pe-6">{r.fill}</td>
                <td className="py-2 pe-6">{r.icon}</td>
                <td className="py-2 pe-6">{r.surface}</td>
                <td className="py-2 pe-6">
                  <TableNumber value={String(r.fillOnSurface)} decimals={2} />:1 {r.fillOnSurface >= 3 ? "passes 3:1" : "under 3:1"}
                </td>
                <td className="py-2 pe-6">
                  <TableNumber value={String(r.iconOnFill)} decimals={2} />:1, Lc {r.iconOnFillLc}
                </td>
                <td className="py-2 pe-6">
                  <TableNumber value={String(r.surfaceOnPage)} decimals={2} />:1 (<TableNumber value={String(r.ringOnPage)} decimals={2} />
                  :1)
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="max-w-lede text-body text-ink-muted">
        Headline line height: applies to the display role everywhere on this page, phone and desktop. The panel shows the
        gap between lines (line height minus type size) at 30px (phone) and 44px (desktop).
      </p>
    </section>
  );
}

export default function ComponentsPage() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col">
      {/* Sets the theme before anything below is painted. */}
      <script dangerouslySetInnerHTML={{ __html: applyThemeScript }} />
      {/* PROTOTYPE: review overrides and their pre-paint script. */}
      <style dangerouslySetInnerHTML={{ __html: overrideCss }} />
      <script dangerouslySetInnerHTML={{ __html: applyReviewScript }} />
      <header className="flex flex-col gap-stack px-gutter py-block">
        {/* The switch shares the overline's line, at its end; on a narrow screen it wraps
            below, still at the end. */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Overline>Review page</Overline>
          <ThemeToggle />
        </div>
        <h1 className="text-display">Components</h1>
        <p className="max-w-lede text-lede text-ink-muted">
          Every component in every variant and state. Hover, pressed and focus are shown forced next to the live control;
          the chart and its notes are live.
        </p>
      </header>
      <ReviewOptions />
      <Components />
      {/* PROTOTYPE: room to scroll the last section clear of the review panel. */}
      <div aria-hidden className="h-page-top" />
      <ReviewPanel />
    </main>
  );
}
