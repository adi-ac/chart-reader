// /components: a review page for the design system's components, every variant and state,
// in a light and a dark panel side by side (forced with data-theme). Not linked from the
// app; whether it stays is decided later.
//
// Hover, pressed and focus are shown forced with data-preview, next to the live control.
// Content is the 2026-11-15 read of test-set/dual-axis-1_0288.jpg (Statista, CC BY-ND).
import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Button,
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
import chart from "./chart.jpg";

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

function Panel({ theme }: { theme: "light" | "dark" }) {
  const p = (id: string) => `${theme}-${id}`;
  return (
    <section
      data-theme={theme}
      aria-label={theme === "light" ? "Light mode" : "Dark mode"}
      className="flex min-w-0 flex-col gap-section bg-page px-gutter py-block text-ink"
    >
      <Overline>{theme === "light" ? "Light mode" : "Dark mode"}</Overline>

      <Block id={p("button")} title="Button" count="3 variants">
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

      <Block id={p("link")} title="Link" count="2 variants">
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

      <Block id={p("nav")} title="NavBar" count="fixed or static">
        <NavBar position="static" aria-label={`Example navigation, ${theme} mode`}>
          <Button variant="text">Read another chart</Button>
          <Button variant="secondary">Copy reading as image</Button>
        </NavBar>
        <span className="text-caption text-ink-muted">
          Shown static here; in the app it floats 12px from the top of the window.
        </span>
      </Block>

      <Block id={p("header")} title="ReadingHeader" count="1 variant">
        <ReadingHeader
          overline="Dual-axis bar chart · 2019 to early 2026"
          headline="U.S. airports handle about 2.4 to 2.7 million passengers a day, back above 2019 levels."
          subheading="The airline fare index has climbed to about 116 (Feb. 2020 = 100), near its 2022 peak of about 120. All values are estimated from the drawing."
        />
      </Block>

      <Block id={p("overline")} title="Overline" count="2 tones">
        <Row>
          <Cell label="muted (above a headline)">
            <Overline>Dual-axis bar chart · 2019 to early 2026</Overline>
          </Cell>
          <Cell label="ink (a section label)">
            <Overline tone="ink">What it shows</Overline>
          </Cell>
        </Row>
      </Block>

      <Block id={p("section")} title="SectionHeader" count="with or without count">
        <SectionHeader title="What it shows" count="4 claims" />
        <SectionHeader title="What it can’t tell you" />
      </Block>

      <Block id={p("mark")} title="Mark" count="2 kinds × 2 placements">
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
          Chart marks keep the same white in both modes, because the chart image doesn’t change; list markers follow the
          page. A chart mark grows when active.
        </span>
      </Block>

      <Block id={p("pairs")} title="ChartFigure and NoteList" count="live">
        <span className="max-w-lede text-caption text-ink-muted">
          Hover, focus or tap a mark or a note: its partner lights up with it. Click or tap to pin.
        </span>
        <MarkPairs>
          <ChartFigure
            image={chart}
            alt="Bar chart titled U.S. Airports Remain Busy Despite Surging Prices: daily passenger volume as blue bars on the left axis, airline fare index as a red line on the right axis, 2019 to 2026."
            caption="Statista, CC BY-ND. Marks match the notes below."
          >
            <ChartMark id="1" kind="claim" x={0.1235} y={0.375} description="Claim 1: the 2019 peak, about 2.55 million a day" />
            <ChartMark id="2" kind="claim" x={0.918} y={0.345} description="Claim 2: the latest bar, about 2.7 million a day" />
            <ChartMark id="A" kind="limit" x={0.6} y={0.31} description="Limit A: two axes share one plot" />
            <ChartMark id="B" kind="limit" x={0.905} y={0.745} description="Limit B: the fare axis starts at 60" />
          </ChartFigure>
          <div className="grid gap-column">
            <section aria-labelledby={p("shows")} className="min-w-0">
              <SectionHeader id={p("shows")} title="What it shows" count="2 claims" />
              <NoteList kind="claim" aria-labelledby={p("shows")}>
                <NoteItem id="1" description="Show claim 1 on the chart">
                  <NoteText>In 2019, average daily passenger volume peaked at about 2.55 million in mid-year.</NoteText>
                  <NoteMeta>
                    <Tag kind="read-off-chart" />
                    <NoteRange>Mid-2019</NoteRange>
                    <Link href="#" variant="meta">
                      Not right?
                    </Link>
                  </NoteMeta>
                </NoteItem>
                <NoteItem id="2" description="Show claim 2 on the chart">
                  <NoteText>
                    The most recent bar, in early 2026, is about 2.7 million passengers a day. That is above the 2019 peak of
                    about 2.55 million.
                  </NoteText>
                  <NoteMeta>
                    <Tag kind="read-off-chart" />
                    <NoteRange>Early 2026</NoteRange>
                    <StatusChip kind="unconfirmed">Unconfirmed: the last month shown isn’t printed</StatusChip>
                  </NoteMeta>
                </NoteItem>
              </NoteList>
            </section>
            <section aria-labelledby={p("cant")} className="min-w-0">
              <SectionHeader id={p("cant")} title="What it can’t tell you" count="2 limits" />
              <NoteList kind="limit" aria-labelledby={p("cant")}>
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
                    The fare axis starts at 60, not 0, so fare swings look bigger than they are. A move from 90 to 116 is
                    about a 29% rise, not a near-doubling.
                  </NoteText>
                  <NoteMeta>
                    <Tag kind="misleading-axis" />
                    <NoteRange>Fare axis 60–120</NoteRange>
                    <StatusChip kind="confirmed">Confirmed: the fare axis starts at 60</StatusChip>
                  </NoteMeta>
                </NoteItem>
              </NoteList>
            </section>
          </div>
        </MarkPairs>
      </Block>

      <Block id={p("status")} title="StatusChip" count="4 kinds">
        <Row>
          <StatusChip kind="confirmed" />
          <StatusChip kind="unconfirmed" />
          <StatusChip kind="unreadable" />
          <StatusChip kind="question" />
        </Row>
        <Row>
          <StatusChip kind="confirmed">Confirmed: starts at 60</StatusChip>
          <StatusChip kind="unreadable">Unreadable: no line drawn</StatusChip>
        </Row>
      </Block>

      <Block id={p("tag")} title="Tag" count="7 kinds">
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

      <Block id={p("input")} title="TextInput" count="5 states">
        <form className="grid max-w-lede gap-6" action="#">
          <TextInput label="Axis starts at" name="start" inputMode="decimal" placeholder="60" autoComplete="off" />
          <TextInput
            label="Axis starts at"
            name="start-hint"
            hint="The lowest value printed on the axis"
            defaultValue="60"
            inputMode="decimal"
            autoComplete="off"
          />
          <TextInput label="Axis starts at (focus)" name="start-focus" defaultValue="60" data-preview="focus" tabIndex={-1} />
          <TextInput
            label="Axis starts at"
            name="start-error"
            hint="The lowest value printed on the axis"
            error="Enter a number, like 60"
            defaultValue="sixty"
            autoComplete="off"
          />
          <TextInput label="Axis starts at" name="start-disabled" defaultValue="60" disabled />
        </form>
      </Block>

      <Block id={p("table")} title="TableNumber" count="unchanged">
        <table className="w-max border-collapse text-ui">
          <tbody>
            {[
              ["Mid-2019", "2.55"],
              ["Spring 2020", "0.13"],
              ["Early 2026", "2.7"],
            ].map(([when, v]) => (
              <tr key={when} className="hairline">
                <th scope="row" className="py-2 pe-6 text-start text-ui">
                  {when}
                </th>
                <td className="py-2 text-end">
                  <TableNumber value={v} decimals={2} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Block>
    </section>
  );
}

export default function ComponentsPage() {
  return (
    <main className="flex flex-col">
      <header className="flex flex-col gap-stack px-gutter py-block">
        <Overline>Review page</Overline>
        <h1 className="text-display">Components</h1>
        <p className="max-w-lede text-lede text-ink-muted">
          Every component in every variant and state, in light and dark. Hover, pressed and focus are shown forced next to
          the live control; the chart and its notes are live.
        </p>
      </header>
      <div className="grid xl:grid-cols-2">
        <Panel theme="light" />
        <Panel theme="dark" />
      </div>
    </main>
  );
}
