// /test-screen: the full reading screen from Harbor 3 (docs/design/layout.md), built only
// from the design system's components and fed by ferry-reading.ts. No AI call, nothing
// pasted. Not linked from the app, and noindex.
//
// Search this file for GAP: something the system has no design for yet, left out or stood
// in for (docs/design/gaps.md). The decisions it was built on are in
// docs/decisions/reading.md. ?theme=light or ?theme=dark forces a mode, as everywhere (the
// root layout applies it).
//
// ?hero=side is an option under review, not a decision (gaps.md): from 1280px (xl) the
// overline, headline and a narrower subheading sit in the notes' left column and the chart
// fills the right one, top-aligned (./review/hero.ts). Below 1280px, and without the
// parameter, they stack as before.
//
// PROTOTYPE (2026-11-18): ?edge= and ?shadow= set the theme switch pill's edge and shadow,
// from the review panel at the corner (./review). Page-level overrides only; remove them with
// the folder once Adi picks.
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
import { type ClaimNote, type LimitNote, ferryReading as reading } from "./ferry-reading";
import { heroSideCss } from "./review/hero";
import { applyReviewScript, overrideCss } from "./review/options";
import { ReviewPanel } from "./review/ReviewPanel";

export const metadata: Metadata = {
  title: "Test screen",
  robots: { index: false, follow: false },
};

// ?hero=side is read from the URL on the server, so the route renders per request instead of
// being prerendered: a Suspense fallback would only shift the layout once the option
// arrived. Remove this with the option once it's decided.
export const instant = false;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function Meta({ note }: { note: ClaimNote | LimitNote }) {
  return (
    <NoteMeta>
      <Tag kind={note.tag} />
      <NoteRange>{note.range}</NoteRange>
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

export default async function TestScreen({ searchParams }: PageProps<"/test-screen">) {
  const { claims, limits } = reading;
  const side = (await searchParams).hero === "side";
  return (
    <>
      {/* PROTOTYPE: the review choice from the URL, before paint, and its overrides. */}
      <script dangerouslySetInnerHTML={{ __html: applyReviewScript }} />
      <style dangerouslySetInnerHTML={{ __html: overrideCss }} />
      <NavBar>
        <ThemeToggle />
      </NavBar>

      {/* main runs the full width, so the action bar's line can run edge to edge; the reading
          sits in the content column inside it. The header row is in the page's flow; the
          column starts page-start under it: 48px, so the headline sits 104px from the top, and
          24px on phones (80px). */}
      <main className="flex w-full flex-col">
        <div className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start pb-block">
          <MarkPairs>
            {/* The header and the chart: stacked, block (48px) apart. With ?hero=side, from xl
                (1280px) in the notes' two columns, column (48px) apart: the header in the left
                one, the chart filling the right one (./review/hero.ts). */}
            {side ? <style dangerouslySetInnerHTML={{ __html: heroSideCss }} /> : null}
            <div
              data-hero={side ? "side" : undefined}
              className={side ? "flex flex-col gap-block xl:grid xl:grid-cols-2 xl:items-start xl:gap-x-column" : "flex flex-col gap-block"}
            >
              <div className={side ? "min-w-0" : undefined}>
                <ReadingHeader overline={reading.overline} headline={reading.headline} subheading={reading.subheading} />
              </div>
              <div className={side ? "min-w-0" : undefined}>
                <ChartFigure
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
                one column held to the lede's measure (620px, about 75 characters), so a note
                never runs past the subheading's width (decisions/reading.md). The note that
                ends lowest has no line under it; NoteColumns works out which. */}
            <div className="mt-section">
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
                      <NoteItem
                        key={l.id}
                        id={l.id}
                        description={l.mark ? `Show limit ${l.id} on the chart` : l.markDescription}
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
      {/* PROTOTYPE */}
      <ReviewPanel />
    </>
  );
}
