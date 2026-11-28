// ReadingView: the reading screen from Harbor 3 (docs/design/layout.md), built only from the
// design system's components, under the header row: the header and the chart, the notes and
// the action bar. The app ("/", Questions.tsx) and /test-questions fade into it after the
// questions and the loader (2026-11-23, docs/decisions/reading.md, "The handoff"), on the same
// page, so there's no blank page between the two; /test-screen renders it straight away.
//
// Search this file for GAP: something the system has no design for yet, left out or stood in
// for (docs/design/gaps.md). The decisions it was built on are in docs/decisions/reading.md.
import type { StaticImageData } from "next/image";
import type { ReactNode, Ref } from "react";
import {
  ActionBar,
  Button,
  ChartFigure,
  ChartMark,
  Link,
  Loader,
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
  Tag,
} from "@/components/ui";
import type { ReadingScreen, ScreenClaim, ScreenLimit } from "@/lib/reading/screen";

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

export type ReadingViewProps = {
  reading: ReadingScreen<StaticImageData>;
  // Under the chart: a line the page needs to add (/test-questions: an answer that needs a
  // re-read, gaps.md).
  note?: ReactNode;
  // Lands on a wrapper round the header that can take focus (tabindex -1, no ring), so a page
  // that arrives at the reading (/test-questions) can put focus at its top.
  headerRef?: Ref<HTMLDivElement>;
  // "dark" when the chart image is a dark version (ChartFigure's imageTone, 2026-11-26).
  imageTone?: "light" | "dark";
  // The action bar's buttons, Download first. The app (Questions.tsx) passes both wired; left out
  // (/test-screen, /test-questions), the bar shows the two unwired ones below.
  actions?: ReactNode;
  // A prototype on /proto/paste only (2026-11-28, docs/decisions/reading.md, "Where a read's time
  // goes"): the reading as it would arrive if call 2 were streamed. Until the headline is written,
  // the Loader stands in its place under the overline (which call 1 already gives); claims and
  // limits appear in order, with their marks; the action bar waits for the end. Left out, the
  // whole reading shows, as on "/".
  progress?: ReadingProgress;
};

export type ReadingProgress = { headline: boolean; claims: number; limits: number; done: boolean };

export function ReadingView({ reading, note, headerRef, imageTone, actions, progress }: ReadingViewProps) {
  const claims = progress ? reading.claims.slice(0, progress.claims) : reading.claims;
  const limits = progress ? reading.limits.slice(0, progress.limits) : reading.limits;
  const writing = progress && !progress.done;
  // While a list is still being written, its count says so far, and a line under it says more are coming.
  const count = (n: number, word: string, all: number) => (writing && n < all ? `${n} so far` : plural(n, word));
  const more = <p className="mt-3 text-caption text-ink-muted">Still writing</p>;
  return (
    <>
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
              <div ref={headerRef} tabIndex={headerRef ? -1 : undefined} data-reading-header className="focus-target min-w-0">
                {progress && !progress.headline ? (
                  <div className="flex flex-col items-start gap-header">
                    <Overline>{reading.overline}</Overline>
                    <Loader>Writing the reading</Loader>
                  </div>
                ) : (
                  <ReadingHeader
                    layout="side"
                    overline={reading.overline}
                    headline={reading.headline}
                    subheading={reading.subheading ?? undefined}
                  />
                )}
              </div>
              <div className="min-w-0">
                <ChartFigure
                  layout="side"
                  image={reading.image}
                  imageTone={imageTone}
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
                {note}
              </div>
            </div>

            {/* Side by side from the reading breakpoint (900px), as Harbor 3 had it. Below it,
                one column the full width of the content column, inside the gutter
                (decisions/reading.md). The last note in each list has no line under it. */}
            <div className="mt-section">
              <NoteColumns>
                <section aria-labelledby="shows" className="min-w-0">
                  <SectionHeader id="shows" title="What it shows" count={count(claims.length, "claim", reading.claims.length)} />
                  <NoteList kind="claim" aria-labelledby="shows">
                    {claims.map((c) => (
                      <NoteItem key={c.id} id={c.id} description={`Show claim ${c.id} on the chart`}>
                        <NoteText>{c.text}</NoteText>
                        <Meta note={c} />
                      </NoteItem>
                    ))}
                  </NoteList>
                  {writing && claims.length < reading.claims.length ? more : null}
                </section>

                <section aria-labelledby="cant" className="min-w-0">
                  <SectionHeader id="cant" title="What it can’t tell you" count={count(limits.length, "limit", reading.limits.length)} />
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
                  {writing && limits.length < reading.limits.length ? more : null}
                </section>
              </NoteColumns>
            </div>
          </MarkPairs>
        </div>

        {/* The bottom of the reading, block (48px) under the notes: a line the full width of
            the window, then Copy, the main action, and Read another chart, at the content
            column's left edge, in the same order in the code, in the row and in the phone
            stack. There's no primary on this screen, by design (decisions/reading.md). */}
        {writing ? null : (
          <ActionBar aria-label="Reading actions">
            {actions ?? (
              <>
                {/* Unwired on the test pages; the app's is DownloadReading (Questions.tsx). */}
                <Button variant="secondary" size="action" width="full-on-phone">
                  Download reading as image
                </Button>
                {/* Unwired on the test pages; the app's goes back to the paste screen. */}
                <Button variant="text" size="action" width="full-on-phone">
                  Read another chart
                </Button>
              </>
            )}
          </ActionBar>
        )}
      </main>
    </>
  );
}
