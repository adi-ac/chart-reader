// /test-screen: the full reading screen from Harbor 3 (docs/design/layout.md), built only
// from the design system's components and fed by ferry-reading.ts. No AI call, nothing
// pasted. Not linked from the app, and noindex.
//
// Search this file for the two markers:
//   OPEN DECISION  built the most reasonable option for a decision gaps.md lists as open
//   GAP            the system has nothing for this, so it's left out or stood in for
// ?theme=light or ?theme=dark forces a mode, as everywhere (the root layout applies it).
//
// PROTOTYPE (2026-11-17): the review panel and its section (./review) are page-level
// overrides for three open questions (theme switch, wordmark, action button height). Remove
// them with the folder once Adi picks.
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
import { ReviewPanel } from "./review/ReviewPanel";
import { ReviewSection } from "./review/ReviewSection";
import { applyReviewScript, overrideCss } from "./review/options";

export const metadata: Metadata = {
  title: "Test screen",
  robots: { index: false, follow: false },
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function Meta({ note }: { note: ClaimNote | LimitNote }) {
  return (
    <NoteMeta>
      <Tag kind={note.tag} />
      <NoteRange>{note.range}</NoteRange>
      {note.status ? <StatusChip kind={note.status.kind}>{note.status.words}</StatusChip> : null}
      {/* OPEN DECISION (gaps.md, item 8): built as "a claim can show a status and Not right?
          together, except while a question it depends on is open", since answering is how
          that one gets corrected. Claim 3 shows both. Limits never offer it.
          GAP: where it leads is undecided, so the href points at no target. */}
      {note.correctable ? (
        <Link href={`#correct-${note.id}`} variant="meta">
          Not right?
        </Link>
      ) : null}
    </NoteMeta>
  );
}

export default function TestScreen() {
  const { claims, limits } = reading;
  return (
    <>
      {/* PROTOTYPE: the review choices from the URL, before paint, and their overrides. */}
      <script dangerouslySetInnerHTML={{ __html: applyReviewScript }} />
      <style dangerouslySetInnerHTML={{ __html: overrideCss }} />

      <NavBar>
        <ThemeToggle />
      </NavBar>

      {/* The header row is in the page's flow, so main starts one block (48px) under it:
          12px + 44px + 48px, the 104px the fixed nav used to need. */}
      <main className="mx-auto flex w-full max-w-page flex-col px-gutter pt-block pb-section">
        <ReadingHeader overline={reading.overline} headline={reading.headline} subheading={reading.subheading} />

        {/* GAP (item 25): on touch, a pinned pair stays lit after a second tap unpins it, and
            tapping a note's text doesn't connect it while another mark has focus. */}
        <MarkPairs>
          <div className="mt-block">
            <ChartFigure
              image={reading.image}
              alt={reading.alt}
              caption="Hover, focus or tap a mark or a note to connect them. Click or tap to pin."
            >
              {claims.map((c) => (
                <ChartMark key={c.id} id={c.id} kind="claim" x={c.mark.x} y={c.mark.y} description={c.markDescription} />
              ))}
              {limits.map((l) =>
                l.mark ? (
                  <ChartMark key={l.id} id={l.id} kind="limit" x={l.mark.x} y={l.mark.y} description={l.markDescription} />
                ) : null,
              )}
            </ChartFigure>
          </div>

          {/* OPEN DECISION (gaps.md, item 4): side by side from md (768px). Harbor 3 split at
              900px, which has no breakpoint. md keeps both the columns (336px at 768) and the
              single column (up to 720px) nearer a readable line than lg would. */}
          <div className="mt-section grid items-start gap-column md:grid-cols-2">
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
          </div>
        </MarkPairs>

        {/* The bottom of the reading. Copy is the screen's one primary. */}
        <div className="mt-section">
          <ActionBar aria-label="Reading actions">
            {/* GAP: Copy reading as image isn't designed (no image render, no "copied"
                confirmation), so this does nothing yet. */}
            <Button width="full-on-phone">Copy reading as image</Button>
            {/* GAP: the paste screen isn't designed, so this does nothing yet. */}
            <Button variant="secondary" width="full-on-phone">
              Read another chart
            </Button>
          </ActionBar>
        </div>

        {/* PROTOTYPE */}
        <ReviewSection />
      </main>
      {/* PROTOTYPE */}
      <ReviewPanel />
    </>
  );
}
