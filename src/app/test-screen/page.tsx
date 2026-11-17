// /test-screen: the full reading screen from Harbor 3 (docs/design/layout.md), built only
// from the design system's components and fed by ferry-reading.ts. No AI call, nothing
// pasted. Not linked from the app, and noindex.
//
// Search this file for the two markers:
//   OPEN DECISION  built the most reasonable option for a decision gaps.md lists as open
//   GAP            the system has nothing for this, so it's left out or stood in for
// ?theme=light or ?theme=dark forces a mode, as on /components.
import type { Metadata } from "next";
import {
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

export const metadata: Metadata = {
  title: "Test screen",
  robots: { index: false, follow: false },
};

// Honors ?theme= only. /components' script also reads its stored choice, which would keep
// this page dark after leaving /components, so it isn't reused here.
const themeScript = `(function(){try{var t=new URLSearchParams(location.search).get("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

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
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <NavBar>
        {/* OPEN DECISION (gaps.md, item 1): built as Harbor 3 had it. Under 640px "Read another
            chart" is hidden and Copy stays; the wordmark still goes home.
            GAP (item 27): NavBar has no prop for this, so a display-only wrapper does it.
            GAP (item 26): at 320px Copy alone still overflows the bar by 19px and scrolls.
            GAP (item 24): a focused marker can scroll under this fixed bar. */}
        <span className="contents max-sm:hidden">
          {/* GAP: the paste screen isn't designed, so this does nothing yet. */}
          <Button variant="text">Read another chart</Button>
        </span>
        {/* GAP: Copy reading as image isn't designed (no image render, no "copied"
            confirmation, no loading state off primary), so this does nothing yet. */}
        <Button variant="secondary">Copy reading as image</Button>
      </NavBar>

      {/* OPEN DECISION (gaps.md, item 5): page-top stays 104px at every width. Harbor 3's 84px on
          phones isn't buildable from the spacing steps (84 − 12 − 44 = 28). */}
      <main className="mx-auto flex w-full max-w-page flex-col px-gutter pt-page-top pb-section">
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
      </main>
    </>
  );
}
