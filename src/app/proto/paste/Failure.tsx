"use client";
// PROTOTYPE (2026-11-27): the three failure paths' screens (PRODUCT.md, "When the read can't be
// trusted"; gaps.md items 12 and 35), each in two or three directions behind the panel, for Adi
// to pick. Nothing here is decided. Delete src/app/proto with the prototype.
//
// - Can't read reliably (CantReadReliably): "I can't read this reliably", why, what it could still
//   read with everything that depends on the unreadable part marked Unreadable, and a way to try a
//   sharper or tighter crop. With no chart at all ("can't read it at all"), the words sit on the
//   image itself.
// - Crop to a single chart (CropToSingleChart): the read's one sentence, the image, a way back.
// - Not supported (NotSupported): what it looks like, that v1 doesn't read it, what v1 does read.
//
// None of these is red. The error red (DESIGN.md) is for input the screen refuses before a read;
// here the read ran and gave an answer, and Unreadable already has its status hue (pink), which
// marks the claims it applies to and nothing else.
import type { StaticImageData } from "next/image";
import NextImage from "next/image";
import type { ReactNode } from "react";
import {
  ActionBar,
  Button,
  ChartFigure,
  ChartMark,
  ChartSpotlight,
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
import { cx } from "@/components/ui/cx";
import type { CantReadReliably, ChartType, CropToSingleChart, NotSupported, Region, UnreadableReason } from "@/lib/reading/contract";
import { type ScreenClaim, type ScreenLimit, toReadingScreen } from "@/lib/reading/screen";

export type FailureDirections = {
  cantRead: "reading" | "problem" | "chart";
  crop: "reading" | "centered" | "box";
  notSupported: "reading" | "centered" | "try";
};

// A drawn sample of a supported type, for "Try a supported one".
export type Example = { id: string; type: ChartType; image: StaticImageData; name: string };

type Props<R> = {
  reading: R;
  image: StaticImageData;
  onBack: () => void;
};

const fadeIn = "animate-fade-in motion-reduce:animate-none";

const HEADLINE = "I can’t read this reliably";

// Each reason's name, as the screen names it; the read's message says the rest.
const REASON: Record<UnreadableReason, string> = {
  legend_missing: "Legend missing",
  labels_unreadable: "Labels unreadable",
  too_blurry: "Too blurry",
  too_many_series: "Too many series to tell apart",
  too_many_questions: "More than three questions needed",
};

const TYPE_WORD: Record<ChartType, string> = {
  line: "line",
  bar: "bar",
  area: "area",
  donut: "donut",
  histogram: "histogram",
  scatter: "scatter",
};

const listWords = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`);
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// ---- Shared parts ----------------------------------------------------------------------------

function Meta({ note }: { note: ScreenClaim | ScreenLimit }) {
  return (
    <NoteMeta>
      <Tag kind={note.tag} />
      {note.range ? <NoteRange>{note.range}</NoteRange> : null}
      {note.status ? <StatusChip kind={note.status.kind}>{note.status.words}</StatusChip> : null}
    </NoteMeta>
  );
}

// The words on the image when nothing on it could be read: over the chart's own white wash, in the
// chart's ink, both fixed in either theme (they sit on the image, like the marks).
function OnImage({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center rounded-chart bg-spotlight-wash px-gutter">
      <p className="max-w-lede text-center text-heading text-mark-ink text-balance">{children}</p>
    </div>
  );
}

function Marks({ claims, limits }: { claims: ScreenClaim[]; limits: ScreenLimit[] }) {
  return (
    <>
      {claims.map((c) => (
        <ChartMark key={c.id} id={c.id} kind="claim" x={c.mark.x} y={c.mark.y} range={c.span} description={c.markDescription} />
      ))}
      {limits.map((l) => (l.mark ? <ChartMark key={l.id} id={l.id} kind="limit" x={l.mark.x} y={l.mark.y} description={l.markDescription} /> : null))}
    </>
  );
}

function ClaimNotes({ id, title, claims }: { id: string; title: string; claims: ScreenClaim[] }) {
  return (
    <section aria-labelledby={id} className="min-w-0">
      <SectionHeader id={id} title={title} count={plural(claims.length, "claim")} />
      <NoteList kind="claim" aria-labelledby={id}>
        {claims.map((c) => (
          <NoteItem key={c.id} id={c.id} description={`Show claim ${c.id} on the chart`}>
            <NoteText>{c.text}</NoteText>
            <Meta note={c} />
          </NoteItem>
        ))}
      </NoteList>
    </section>
  );
}

function LimitNotes({ id, title, limits }: { id: string; title: string; limits: ScreenLimit[] }) {
  return (
    <section aria-labelledby={id} className="min-w-0">
      <SectionHeader id={id} title={title} count={plural(limits.length, "limit")} />
      <NoteList kind="limit" aria-labelledby={id}>
        {limits.map((l) => (
          <NoteItem key={l.id} id={l.id} {...(l.mark ? { description: `Show limit ${l.id} on the chart` } : { wholeChart: true as const })}>
            <NoteText>{l.text}</NoteText>
            <Meta note={l} />
          </NoteItem>
        ))}
      </NoteList>
    </section>
  );
}

// The reading screen's frame: the content column, then the action bar on its full-width line.
// With no actions (Problem first keeps its buttons under the words), no bar.
function Page({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <main className={cx(fadeIn, "flex w-full flex-1 flex-col")}>
      <div className={cx("mx-auto flex w-full max-w-page flex-col px-gutter pt-page-start", actions ? "pb-block" : "pb-section")}>{children}</div>
      {actions ? <ActionBar aria-label="What to do next">{actions}</ActionBar> : null}
    </main>
  );
}

// The same buttons inline, under the words (Problem first, On the chart, Centered).
function InlineActions({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return <div className={cx("mt-block flex flex-col gap-inline sm:flex-row sm:items-center", center && "sm:justify-center")}>{children}</div>;
}

// The reading layout: words left and the image right from 1024px, stacked below that.
function SideBySide({ header, figure }: { header: ReactNode; figure: ReactNode }) {
  return (
    <div className="flex flex-col gap-block side:grid side:grid-cols-2 side:items-start side:gap-x-column">
      <div className="min-w-0">{header}</div>
      <div className="min-w-0">{figure}</div>
    </div>
  );
}

// ---- Can't read reliably ---------------------------------------------------------------------

export function CantReadScreen({ reading, image, onBack, direction }: Props<CantReadReliably> & { direction: FailureDirections["cantRead"] }) {
  const result = reading.chart
    ? toReadingScreen({ path: "read", chart: reading.chart, headline: HEADLINE, questions: [], claims: reading.claims, limits: reading.limits }, { image })
    : null;
  if (result && !result.ok) throw new Error(result.message);
  const screen = result?.ok ? result.screen : null;
  const claims = screen?.claims ?? [];
  const limits = screen?.limits ?? [];
  const why = reading.reasons.map((r) => REASON[r]);
  const overline = screen ? screen.overline : "Can’t read it";
  const alt = screen ? screen.alt : "The chart, too blurry to read.";
  const actions = (
    <>
      <Button variant="secondary" size="action" width="full-on-phone" onClick={onBack}>
        Try a sharper or tighter crop
      </Button>
      <Button variant="text" size="action" width="full-on-phone" onClick={onBack}>
        Read another chart
      </Button>
    </>
  );
  const unreadable = claims.filter((c) => c.status?.kind === "unreadable");
  const readable = claims.filter((c) => c.status?.kind !== "unreadable");
  const unreadableIds = new Set(reading.limits.filter((l) => l.kind === "unreadable").map((l) => l.id));
  const unreadableLimits = limits.filter((l) => unreadableIds.has(l.sourceId));
  const otherLimits = limits.filter((l) => !unreadableIds.has(l.sourceId));

  // Where the unreadable part is: the union of the unreadable claims' evidence (On the chart).
  const regions: Region[] = reading.claims.filter((c) => c.status === "unreadable").flatMap((c) => c.evidence.map((e) => e.region));
  const spotlight =
    regions.length > 0
      ? (() => {
          const x0 = Math.min(...regions.map((r) => r.x));
          const y0 = Math.min(...regions.map((r) => r.y));
          const x1 = Math.max(...regions.map((r) => r.x + r.width));
          const y1 = Math.max(...regions.map((r) => r.y + r.height));
          return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
        })()
      : null;

  const figure = (layout: "side" | "stacked", extra?: ReactNode) => (
    <ChartFigure layout={layout} image={image} alt={alt}>
      {extra}
      {screen ? <Marks claims={claims} limits={limits} /> : <OnImage>{reading.message}</OnImage>}
    </ChartFigure>
  );

  if (direction === "problem") {
    // Problem first: the words and the way out lead; what it could read comes after, split into
    // what it read and what it couldn't. The buttons sit under the words only, not in a bar too.
    return (
      <Page>
        <MarkPairs>
          <div className="mx-auto w-full max-w-headline">
            <ReadingHeader layout="stacked" overline={overline} headline={HEADLINE} subheading={screen ? reading.message : undefined} />
            <div className="mt-block">
              <Overline as="h2" id="why">
                Why
              </Overline>
              <ul className="mt-stack flex flex-col gap-inline" aria-labelledby="why">
                {why.map((w) => (
                  <li key={w} className="text-heading text-ink">
                    {w}
                  </li>
                ))}
              </ul>
            </div>
            <InlineActions>{actions}</InlineActions>
          </div>
          <div className="mt-section flex flex-col gap-block">
            <div className="mx-auto w-full max-w-chart">{figure("stacked")}</div>
            {screen ? (
              <NoteColumns>
                <ClaimNotes id="could" title="What it could read" claims={readable} />
                <div className="flex min-w-0 flex-col gap-block">
                  {unreadable.length > 0 || unreadableLimits.length > 0 ? (
                    <section aria-labelledby="couldnt" className="min-w-0">
                      <SectionHeader id="couldnt" title="What it couldn’t read" count={plural(unreadable.length + unreadableLimits.length, "note")} />
                      <NoteList kind="claim" aria-labelledby="couldnt">
                        {unreadable.map((c) => (
                          <NoteItem key={c.id} id={c.id} description={`Show claim ${c.id} on the chart`}>
                            <NoteText>{c.text}</NoteText>
                            <Meta note={c} />
                          </NoteItem>
                        ))}
                      </NoteList>
                      {unreadableLimits.length > 0 ? (
                        <NoteList kind="limit" aria-labelledby="couldnt">
                          {unreadableLimits.map((l) => (
                            <NoteItem key={l.id} id={l.id} {...(l.mark ? { description: `Show limit ${l.id} on the chart` } : { wholeChart: true as const })}>
                              <NoteText>{l.text}</NoteText>
                              <Meta note={l} />
                            </NoteItem>
                          ))}
                        </NoteList>
                      ) : null}
                    </section>
                  ) : null}
                  {otherLimits.length > 0 ? <LimitNotes id="cant" title="What it can’t tell you" limits={otherLimits} /> : null}
                </div>
              </NoteColumns>
            ) : null}
          </div>
        </MarkPairs>
      </Page>
    );
  }

  if (direction === "chart") {
    // On the chart: the image leads, the part it couldn't read lit and the rest washed; the
    // words follow as the chart's caption, then the notes.
    return (
      <Page actions={actions}>
        <MarkPairs>
          <div className="mx-auto w-full max-w-chart side:max-w-question">
            {figure("stacked", screen && spotlight ? <ChartSpotlight region={spotlight} /> : null)}
            <div className="mt-block">
              <ReadingHeader layout="stacked" overline={`${overline} · ${why.join(", ")}`} headline={HEADLINE} subheading={screen ? reading.message : undefined} />
            </div>
          </div>
          {screen ? (
            <div className="mt-section">
              <NoteColumns>
                <ClaimNotes id="could" title="What it could read" claims={claims} />
                <LimitNotes id="cant" title="What it can’t tell you" limits={limits} />
              </NoteColumns>
            </div>
          ) : null}
        </MarkPairs>
      </Page>
    );
  }

  // Reading layout (the reading screen, flagged): header left, chart right, the notes below,
  // Unreadable on what depends on the part it couldn't read.
  return (
    <Page actions={actions}>
      <MarkPairs>
        <SideBySide
          header={<ReadingHeader layout="side" overline={`${overline} · ${why.join(", ")}`} headline={HEADLINE} subheading={screen ? reading.message : undefined} />}
          figure={figure("side")}
        />
        {screen ? (
          <div className="mt-section">
            <NoteColumns>
              <ClaimNotes id="could" title="What it could read" claims={claims} />
              <LimitNotes id="cant" title="What it can’t tell you" limits={limits} />
            </NoteColumns>
          </div>
        ) : null}
      </MarkPairs>
    </Page>
  );
}

// ---- Crop to a single chart -------------------------------------------------------------------

export function CropScreen({ reading, image, onBack, direction }: Props<CropToSingleChart> & { direction: Exclude<FailureDirections["crop"], "box"> }) {
  const alt = "The pasted image, with several charts in it.";
  const back = (
    <Button variant="secondary" size="action" width="full-on-phone" onClick={onBack}>
      Try a cropped chart
    </Button>
  );
  if (direction === "centered") {
    // Centered: the sentence alone, centered over a smaller image, the way back under it.
    return (
      <main className={cx(fadeIn, "flex w-full flex-1 flex-col items-center px-gutter pt-page-start pb-section")}>
        <div className="flex w-full max-w-headline flex-col items-center text-center">
          <Overline>One chart at a time</Overline>
          <h1 className="mt-stack text-heading text-ink text-balance">{reading.message}</h1>
          <InlineActions center>{back}</InlineActions>
        </div>
        <div className="mt-block w-full max-w-chart">
          <ChartFigure layout="stacked" image={image} alt={alt} />
        </div>
      </main>
    );
  }
  // Reading layout: the sentence where a reading's headline goes, the image beside it.
  return (
    <Page actions={back}>
      <SideBySide
        header={<ReadingHeader layout="side" overline="One chart at a time" headline={reading.message} />}
        figure={<ChartFigure layout="side" image={image} alt={alt} />}
      />
    </Page>
  );
}

// "Back to the box": the paste screen itself carries the sentence and a thumbnail, in the drop
// box, where the next paste goes (Flow.tsx renders this in the box's message slot).
export function CropInBox({ reading, image }: { reading: CropToSingleChart; image: StaticImageData }) {
  return (
    <div className={cx(fadeIn, "flex flex-col items-center gap-inline text-center")}>
      <div className="w-full max-w-question">
        <NextImage
          src={image}
          alt="The image you pasted, with several charts in it"
          // design-lint-allow: next/image builds its srcset from pixel widths (the thumbnail's width)
          sizes="160px"
          className="chart-edge mx-auto block h-auto w-1/3 rounded-chart"
        />
      </div>
      <p className="max-w-lede text-ui text-ink">{reading.message}</p>
    </div>
  );
}

// ---- Not supported ----------------------------------------------------------------------------

export function NotSupportedScreen({
  reading,
  image,
  onBack,
  direction,
  examples,
  onTry,
}: Props<NotSupported> & { direction: FailureDirections["notSupported"]; examples: Example[]; onTry: (id: string) => void }) {
  const looks = `This looks like a ${reading.detectedType}. ChartReader doesn’t read those yet.`;
  const reads = `It reads ${listWords(reading.supported.map((t) => TYPE_WORD[t]))} charts.`;
  const alt = `The pasted image: a ${reading.detectedType}.`;
  const back = (
    <Button variant="secondary" size="action" width="full-on-phone" onClick={onBack}>
      Read another chart
    </Button>
  );
  // The stored message is "Not supported yet." The headline drops a one-sentence period, as the
  // reading's does (ReadingHeader).
  const headline = (reading.message.trim() || "Not supported yet").replace(/\.$/, "");

  if (direction === "centered") {
    // Centered: what it looks like and what it reads, centered, the six types as a list.
    return (
      <main className={cx(fadeIn, "flex w-full flex-1 flex-col items-center px-gutter pt-page-start pb-section")}>
        <div className="flex w-full max-w-headline flex-col items-center text-center">
          <Overline>{capitalize(reading.detectedType)}</Overline>
          <h1 className="mt-stack text-display text-ink text-balance">{headline}</h1>
          <p className="mt-stack max-w-lede text-lede text-ink-muted text-pretty">{looks}</p>
          <div className="mt-block">
            <Overline>What it reads</Overline>
          </div>
          <ul className="mt-stack flex flex-wrap justify-center gap-x-block gap-y-inline" aria-label="What ChartReader reads">
            {reading.supported.map((t) => (
              <li key={t} className="text-heading text-ink">
                {capitalize(TYPE_WORD[t])}
              </li>
            ))}
          </ul>
          <InlineActions center>{back}</InlineActions>
        </div>
        <div className="mt-block w-full max-w-chart">
          <ChartFigure layout="stacked" image={image} alt={alt} />
        </div>
      </main>
    );
  }

  if (direction === "try") {
    // Try a supported one: the six types it does read, each a sample to read right now.
    return (
      <Page actions={back}>
        <SideBySide
          header={<ReadingHeader layout="side" overline={capitalize(reading.detectedType)} headline={headline} subheading={`${looks} ${reads}`} />}
          figure={<ChartFigure layout="side" image={image} alt={alt} />}
        />
        <section aria-labelledby="try" className="mt-section">
          <SectionHeader id="try" title="Try one it reads" count={plural(examples.length, "sample")} />
          <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 side:grid-cols-3">
            {examples.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => onTry(e.id)} className="flex w-full cursor-pointer flex-col gap-inline text-left">
                  <NextImage
                    src={e.image}
                    alt=""
                    // design-lint-allow: next/image builds its srcset from pixel widths (a third of the page column)
                    sizes="(min-width: 1024px) 284px, (min-width: 640px) 50vw, 100vw"
                    className="chart-edge block h-auto w-full rounded-chart"
                  />
                  <span className="text-ui text-ink">
                    {capitalize(TYPE_WORD[e.type])} chart: {e.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </Page>
    );
  }

  // Reading layout: the answer where a reading's headline goes, what it reads under it.
  return (
    <Page actions={back}>
      <SideBySide
        header={<ReadingHeader layout="side" overline={capitalize(reading.detectedType)} headline={headline} subheading={`${looks} ${reads}`} />}
        figure={<ChartFigure layout="side" image={image} alt={alt} />}
      />
    </Page>
  );
}
