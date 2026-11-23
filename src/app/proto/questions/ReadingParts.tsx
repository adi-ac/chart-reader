// PROTOTYPE (2026-11-23): /proto/questions, the reading's parts, taken out of the
// /test-screen copy (reading/page.tsx) so the in-place handoffs (Handoff picker, Harness.tsx)
// can build the same reading on the questions page. Delete src/app/proto with the prototype.
import type { StaticImageData } from "next/image";
import type { Ref } from "react";
import {
  ActionBar,
  Button,
  ChartFigure,
  ChartMark,
  Link,
  MarkPairs,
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
import type { ReadingScreen, ScreenClaim, ScreenLimit } from "@/lib/reading/screen";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function Meta({ note }: { note: ScreenClaim | ScreenLimit }) {
  return (
    <NoteMeta>
      <Tag kind={note.tag} />
      {note.range ? <NoteRange>{note.range}</NoteRange> : null}
      {note.status ? <StatusChip kind={note.status.kind}>{note.status.words}</StatusChip> : null}
      {/* GAP: where "Not right?" leads is undecided, so the href points at no target. */}
      {note.correctable ? (
        <Link href={`#correct-${note.id}`} variant="meta">
          Not right?
        </Link>
      ) : null}
    </NoteMeta>
  );
}

/** How to use the marks: each pointer gets its own words. */
export function ChartCaption() {
  return (
    <>
      <span className="pointer-coarse:hidden">Hover or focus a mark or a note to connect them. Click it to pin the pair.</span>
      <span className="hidden pointer-coarse:inline">Tap a mark or a note to connect them. Tap it again to let go.</span>
    </>
  );
}

/** The chart's marks, for inside a ChartFigure. */
export function ChartMarks({ screen }: { screen: ReadingScreen }) {
  return (
    <>
      {screen.claims.map((c) => (
        <ChartMark key={c.id} id={c.id} kind="claim" x={c.mark.x} y={c.mark.y} range={c.span} description={c.markDescription} />
      ))}
      {screen.limits.map((l) =>
        l.mark ? <ChartMark key={l.id} id={l.id} kind="limit" x={l.mark.x} y={l.mark.y} description={l.markDescription} /> : null,
      )}
    </>
  );
}

export function OffGuessNote() {
  return (
    <p className="mt-3 text-caption text-ink-muted">
      Prototype: a choice other than the best guess needs a re-read (gaps.md 26), which isn’t built. Its notes stay on the best
      guess, unconfirmed.
    </p>
  );
}

/** What it shows and What it can't tell you, side by side from 900px. */
export function Notes({ screen }: { screen: ReadingScreen }) {
  const { claims, limits } = screen;
  return (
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
          {limits.map((l) => (
            <NoteItem key={l.id} id={l.id} {...(l.mark ? { description: `Show limit ${l.id} on the chart` } : { wholeChart: true as const })}>
              <NoteText>{l.text}</NoteText>
              <Meta note={l} />
            </NoteItem>
          ))}
        </NoteList>
      </section>
    </NoteColumns>
  );
}

export function ReadingActions() {
  return (
    <ActionBar aria-label="Reading actions">
      {/* GAP: Copy reading as image isn't designed, so this does nothing yet (gaps.md). */}
      <Button variant="secondary" size="action" width="full-on-phone">
        Copy reading as image
      </Button>
      {/* GAP: the paste screen isn't designed, so this does nothing yet (gaps.md). */}
      <Button variant="text" size="action" width="full-on-phone">
        Read another chart
      </Button>
    </ActionBar>
  );
}

/**
 * The reading screen of /test-screen, under the header row: the header and the chart (stacked
 * under 1024px, side by side from it), the notes and the action bar. headerRef lands on a
 * wrapper round the header that can take focus (tabindex -1, no ring).
 */
export function ReadingMain({
  screen,
  offGuess,
  headerRef,
  className,
}: {
  screen: ReadingScreen<StaticImageData>;
  offGuess: boolean;
  headerRef?: Ref<HTMLDivElement>;
  className?: string;
}) {
  return (
    <main className={`flex w-full flex-col ${className ?? ""}`}>
      <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-block">
        <MarkPairs>
          <div className="flex flex-col gap-block side:grid side:grid-cols-2 side:items-start side:gap-x-column">
            <div ref={headerRef} tabIndex={-1} data-reading-header className="proto-question-heading min-w-0">
              <ReadingHeader layout="side" overline={screen.overline} headline={screen.headline} subheading={screen.subheading ?? undefined} />
            </div>
            <div className="min-w-0">
              <ChartFigure layout="side" image={screen.image} alt={screen.alt} caption={<ChartCaption />}>
                <ChartMarks screen={screen} />
              </ChartFigure>
              {offGuess ? <OffGuessNote /> : null}
            </div>
          </div>
          <div className="mt-section">
            <Notes screen={screen} />
          </div>
        </MarkPairs>
      </div>
      <ReadingActions />
    </main>
  );
}
