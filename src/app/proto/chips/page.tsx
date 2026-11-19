// PROTOTYPE (2026-11-19): /proto/chips. A copy of /test-screen (src/app/test-screen/page.tsx)
// with one marked row added above the notes: the ferry's Confirmed, Unconfirmed and Waiting
// chips side by side, the real StatusChip with the reading's own words. Everything else is
// the real page; the chips in the notes follow the same controls. The panel (Panel.tsx)
// tones Confirmed and Unconfirmed down by share only, light mode only. Not linked, and
// noindex. Delete with the rest of src/app/proto/chips.
import type { Metadata } from "next";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  ActionBar,
  Button,
  ChartFigure,
  ChartMark,
  Link,
  MarkPairs,
  NavBar,
  NoteColumns,
  NoteItem,
  NoteList,
  NoteMeta,
  NoteRange,
  NoteText,
  ReadingHeader,
  SectionHeader,
  StatusChip,
  Tag,
} from "@/components/ui";
import { type ScreenClaim, type ScreenLimit, toReadingScreen } from "@/lib/reading/screen";
import chart from "@/app/components/sample-chart.svg";
import { ferryAnswers, ferryReading } from "@/app/test-screen/ferry-reading";
import { ATTRS, CONTROLS, WAITING, chipsCss, chipsScript, contrastTable } from "./options";
import { ChipsPanel } from "./Panel";
import "./chips.css";

export const metadata: Metadata = {
  title: "Chip share",
  robots: { index: false, follow: false },
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function Meta({ note }: { note: ScreenClaim | ScreenLimit }) {
  return (
    <NoteMeta>
      <Tag kind={note.tag} />
      {note.range ? <NoteRange>{note.range}</NoteRange> : null}
      {note.status ? <StatusChip kind={note.status.kind}>{note.status.words}</StatusChip> : null}
      {/* A claim can show a status and "Not right?" together, except while a question it
          depends on is open; limits never offer it (docs/decisions/reading.md). Claim 3
          shows both. GAP: where it leads is undecided, so the href points at no target. */}
      {note.correctable ? (
        <Link href={`#correct-${note.id}`} variant="meta">
          Not right?
        </Link>
      ) : null}
    </NoteMeta>
  );
}

export default function ChipsPage() {
  const result = toReadingScreen(ferryReading, { image: chart, answers: ferryAnswers });
  if (!result.ok) throw new Error(`The ferry reading has no screen: ${result.message}`);
  const reading = result.screen;
  const { claims, limits } = reading;
  // PROTOTYPE: the first note with each status, for the side-by-side row.
  const notes = [...claims, ...limits];
  const statusOf = (kind: "confirmed" | "unconfirmed" | "question") => notes.find((n) => n.status?.kind === kind)?.status;
  const sideBySide = (["confirmed", "unconfirmed", "question"] as const).map((k) => ({ kind: k, words: statusOf(k)?.words }));
  return (
    <>
      {/* PROTOTYPE: the choices from the URL before paint, and the CSS for every option. */}
      <script dangerouslySetInnerHTML={{ __html: chipsScript() }} />
      <style dangerouslySetInnerHTML={{ __html: chipsCss() }} />
      <NavBar>
        <ThemeToggle />
      </NavBar>

      {/* main runs the full width, so the action bar's line can run edge to edge; the reading
          sits in the content column inside it. The header row is in the page's flow; the
          column starts page-start under it: 24px on phones and tablets, so the overline sits 80px
          from the top, and 48px from 1024px (104px), where the header goes beside the chart. */}
      <main className="flex w-full flex-col">
        <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-block">
          <MarkPairs>
            {/* The header and the chart. Under 1024px they stack, block (48px) apart: the
                header's text spans the content width, edge to edge inside the gutter, and the
                chart sits under it, up to 560px and centered. From 1024px (side:) they share the
                notes' two columns, column (48px) apart, top-aligned: the header's text fills the
                left one, as wide as "What it shows", and the chart fills the right one (464px
                at 1024, 602px from 1300), its edges on "What it can't tell you" below. */}
            <div className="flex flex-col gap-block side:grid side:grid-cols-2 side:items-start side:gap-x-column">
              <div className="min-w-0">
                <ReadingHeader
                  layout="side"
                  overline={reading.overline}
                  headline={reading.headline}
                  subheading={reading.subheading ?? undefined}
                />
              </div>
              <div className="min-w-0">
                <ChartFigure
                  layout="side"
                  image={reading.image}
                  alt={reading.alt}
                  caption={
                    <>
                      {/* Each pointer gets its own instructions: a phone can't hover, a mouse can't tap. */}
                      <span className="pointer-coarse:hidden">
                        Hover or focus a mark or a note to connect them. Click it to pin the pair.
                      </span>
                      <span className="hidden pointer-coarse:inline">
                        Tap a mark or a note to connect them. Tap it again to let go.
                      </span>
                    </>
                  }
                >
                  {claims.map((c) => (
                    <ChartMark
                      key={c.id}
                      id={c.id}
                      kind="claim"
                      x={c.mark.x}
                      y={c.mark.y}
                      range={c.span}
                      description={c.markDescription}
                    />
                  ))}
                  {limits.map((l) =>
                    l.mark ? (
                      <ChartMark key={l.id} id={l.id} kind="limit" x={l.mark.x} y={l.mark.y} description={l.markDescription} />
                    ) : null,
                  )}
                </ChartFigure>
              </div>
            </div>

            {/* Side by side from the reading breakpoint (900px), as Harbor 3 had it. Below it,
                one column the full width of the content column, inside the gutter
                (decisions/reading.md). The last note in each list has no line under it. */}
            <div className="mt-section">
              {/* PROTOTYPE: Confirmed, Unconfirmed and Waiting side by side. */}
              <div className="mb-block flex flex-wrap gap-inline">
                {sideBySide.map((s) => (
                  <StatusChip key={s.kind} kind={s.kind}>
                    {s.words}
                  </StatusChip>
                ))}
              </div>
              <NoteColumns>
                <section aria-labelledby="shows" className="min-w-0">
                  <SectionHeader id="shows" title="What it shows" count={plural(claims.length, "claim")} />
                  <NoteList kind="claim" aria-labelledby="shows">
                    {claims.map((c) => (
                      <NoteItem key={c.id} id={c.id} description={`Show claim ${c.id} on the chart`}>
                        <NoteText>{c.text}</NoteText>
                        <Meta note={c} />
                      </NoteItem>
                    ))}
                  </NoteList>
                </section>

                <section aria-labelledby="cant" className="min-w-0">
                  <SectionHeader id="cant" title="What it can’t tell you" count={plural(limits.length, "limit")} />
                  <NoteList kind="limit" aria-labelledby="cant">
                    {/* A limit with no chart mark covers the whole chart: its marker is striped
                        plain text, not a button (decisions/reading.md, 2026-11-19). */}
                    {limits.map((l) => (
                      <NoteItem
                        key={l.id}
                        id={l.id}
                        {...(l.mark ? { description: `Show limit ${l.id} on the chart` } : { wholeChart: true as const })}
                      >
                        <NoteText>{l.text}</NoteText>
                        <Meta note={l} />
                      </NoteItem>
                    ))}
                  </NoteList>
                </section>
              </NoteColumns>
            </div>
          </MarkPairs>
        </div>

        {/* The bottom of the reading, block (48px) under the notes: a line the full width of
            the window, then Copy, the main action, and Read another chart, at the content
            column's left edge, in the same order in the code, in the row and in the phone
            stack. There's no primary on this screen, by design (decisions/reading.md). */}
        <ActionBar aria-label="Reading actions">
          {/* GAP: Copy reading as image isn't designed (no image render, no "copied"
              confirmation), so this does nothing yet (gaps.md). */}
          <Button variant="secondary" size="action" width="full-on-phone">
            Copy reading as image
          </Button>
          {/* GAP: the paste screen isn't designed, so this does nothing yet (gaps.md). */}
          <Button variant="text" size="action" width="full-on-phone">
            Read another chart
          </Button>
        </ActionBar>
      </main>
      {/* PROTOTYPE: room to scroll clear of the panel, and the panel. */}
      <div className="proto-panel-room" aria-hidden="true" />
      <ChipsPanel
        controls={CONTROLS}
        attrs={ATTRS}
        waiting={WAITING}
        contrast={{ confirmed: contrastTable("confirmed"), unconfirmed: contrastTable("unconfirmed") }}
      />
    </>
  );
}
