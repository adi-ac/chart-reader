"use client";
// ChartFigure and ChartMark: the chart image, up to 560px wide (max-w-chart) and filling the
// column below that, or, with layout="side" from 1024px (side:), the full width of the right
// column beside the reading's header (464px at 1024, 592px at 1280, 602px from 1300),
// straight on the page with a small radius and a faint edge drawn inside
// it (chart-edge: #181818 at 12%, the same in both modes), with marks positioned on it. The parts are separate named exports (not ChartFigure.Mark) so server
// components can render them.
//
// The caption is how to use the marks, not the chart's name, so it's a plain paragraph
// rather than a figcaption: a screen reader names the figure by the image's alt, not by
// "Hover or focus a mark…".
//
//   <MarkPairs>
//     <ChartFigure image={chart} alt="…" caption="Hover or focus a mark…">
//       <ChartMark id="1" kind="claim" x={0.12} y={0.37} description="Claim 1: 2019 peak" />
//       <ChartMark id="2" kind="claim" x={0.44} y={0.7} range={{ x: 0.225, y: 0.3, width: 0.55, height: 0.57 }} description="Claim 2: 2020 to 2024" />
//     </ChartFigure>
//     …note lists…
//   </MarkPairs>
import Image, { type StaticImageData } from "next/image";
import { type ReactNode, createContext, useContext } from "react";
import { cx } from "./cx";
import { type MarkKind, Mark, useMarkPair } from "./Mark";
import { pastelFor } from "./pastel";

// The figure draws what's on the chart in two layers, in this order: every range mark's dashed
// outline, then every mark (2026-11-29). Positioned parts with no z-index paint in DOM order, so
// when each ChartMark drew its outline and then its button, the next mark's outline painted over
// the mark before it and its dashes cut through the disc (Adi, on EIA's reading). ChartFigure
// renders its children once per layer; each part draws only its layer's share: ChartMark its
// outline in "outlines" and its button in "marks", ChartSpotlight only in "marks". So a mark
// always covers any outline, at rest, hovered, focused, pinned or active, on every chart.
// A third layer, "under", comes first (2026-12-02): the Walkthrough's band (ChartBand), under every
// outline and mark.
export type ChartLayer = "under" | "outlines" | "marks";
const FigureContext = createContext<ChartLayer | null>(null);

// For parts drawn on the chart (ChartMark, ChartSpotlight): they're placed by fractions of the
// image, so they only make sense inside a ChartFigure. Returns the layer being drawn.
export function useInChartFigure(part: string): ChartLayer {
  const layer = useContext(FigureContext);
  if (!layer) throw new Error(`${part} must be inside a ChartFigure`);
  return layer;
}

// "stacked" (default): up to 560px, centered. "side": the same below 1024px; from 1024px
// (side:) it fills its column, the right of the notes' two columns, next to a ReadingHeader with
// layout="side" (docs/design/layout.md). Marks are placed by fractions of the image, so they
// keep their places at any width.
export type ChartFigureLayout = "stacked" | "side";

// The chart: a static import (StaticImageData has these fields) or a runtime image, such as a
// pasted chart's blob URL with the size it was measured at (2026-11-27, gaps.md item 11).
export type ChartImageSource = Pick<StaticImageData, "src" | "width" | "height">;

export type ChartFigureProps = {
  image: ChartImageSource;
  alt: string;
  // "dark" when the image is a dark chart (a chart's dark version, shown in dark mode, or an image
  // with a dark background): its marks at rest take the dark fill, light numeral and light edge
  // instead of white, and its own edge is line, the hairline gray (the dark-chart utility,
  // 2026-11-26). Default "light".
  //
  // The chart area takes the image's theme, whatever the page's (data-theme on it; Adi,
  // 2026-12-05): its marks, their active pastels, ranges and the band read against the chart's own
  // background. A light chart in dark mode keeps light-mode marks and bands; the page round it,
  // the caption and the notes' markers keep the page's theme.
  imageTone?: "light" | "dark";
  caption?: ReactNode;
  layout?: ChartFigureLayout;
  children?: ReactNode;
};

const widths: Record<ChartFigureLayout, string> = {
  stacked: "max-w-chart",
  side: "max-w-chart side:max-w-none",
};

// What next/image picks a file by. Stacked: 560px from a 600px window, the window's width
// below. Side: from 1024px the right column, (window − 2 × 24 − 48) / 2, from 464px at 1024
// up to 602px from a 1300px window, so a pasted raster chart is fetched at the size it's drawn
// and stays sharp there.
const sizes: Record<ChartFigureLayout, string> = {
  // design-lint-allow: next/image builds its srcset from pixel widths (max-w-chart is 560px)
  stacked: "(min-width: 600px) 560px, 100vw",
  // design-lint-allow: next/image builds its srcset from pixel widths (the right column: 464px at 1024, at most 602px)
  side: "(min-width: 1300px) 602px, (min-width: 1024px) calc((100vw - 96px) / 2), (min-width: 600px) 560px, 100vw",
};

export function ChartFigure({ image, alt, caption, layout = "stacked", imageTone = "light", children }: ChartFigureProps) {
  return (
    <figure data-chart-figure className={cx("mx-auto w-full", widths[layout])}>
      <div data-theme={imageTone} className={cx("relative", imageTone === "dark" && "dark-chart")}>
        <Image
          src={image}
          alt={alt}
          sizes={sizes[layout]}
          // A runtime image (a blob or data URL) has no file for next/image to resize.
          unoptimized={/^(blob|data):/.test(image.src)}
          className="chart-edge block h-auto w-full rounded-chart"
          priority
        />
        <FigureContext.Provider value="under">{children}</FigureContext.Provider>
        <FigureContext.Provider value="outlines">{children}</FigureContext.Provider>
        <FigureContext.Provider value="marks">{children}</FigureContext.Provider>
      </div>
      {caption ? <p className="mt-3 text-caption text-ink-muted">{caption}</p> : null}
    </figure>
  );
}

// A span of the chart, as fractions of the image (0–1, from the top-left), like the reading
// contract's Region.
export type ChartRange = { x: number; y: number; width: number; height: number };

export type ChartMarkProps = {
  // The pair's id: "1"–"9" for claims, "A"–"E" for limits. Its list marker uses the same id.
  id: string;
  kind: MarkKind;
  // Position on the image, as a fraction of its width and height (0–1).
  x: number;
  y: number;
  // What a screen reader hears, e.g. "Claim 1: 2019, about 24,000 riders a day". The note's
  // full text follows as the mark's description (aria-describedby), from its NoteText.
  description: string;
  // The range variant: the span the note covers, outlined on the chart behind every mark (drawn
  // in the figure's "outlines" layer, before any mark's button). A
  // dashed edge in the mark's resting edge color, turning #181818 when the pair is active,
  // with a 1px white line either side so it reads over bars and white alike. Decorative:
  // the mark and its description carry the meaning. Like the marks, it never fades while
  // another pair is active (decisions/reading.md).
  range?: ChartRange;
};

export function ChartMark({ id, kind, x, y, description, range }: ChartMarkProps) {
  const layer = useInChartFigure("ChartMark");
  const pair = useMarkPair(id);
  if (layer === "under") return null;
  if (layer === "outlines") {
    return range ? (
      <span
        aria-hidden="true"
        className={cx(
          "pointer-events-none absolute border border-dashed ring-1 ring-mark inset-ring-1 inset-ring-mark",
          "transition-colors duration-150 ease-out motion-reduce:transition-none",
          pair.active ? "border-mark-edge-active" : "border-mark-edge",
        )}
        style={{
          left: `${range.x * 100}%`,
          top: `${range.y * 100}%`,
          width: `${range.width * 100}%`,
          height: `${range.height * 100}%`,
        }}
      />
    ) : null;
  }
  return (
    <button
      type="button"
      aria-label={description}
      aria-describedby={pair.textId}
      aria-pressed={pair.pinned}
      onClick={pair.togglePin}
      {...pair.hoverProps}
      {...pair.focusProps}
      // The focus ring sits further out on the chart, with the gap filled white, so it
      // reads over blue bars and clears the grown active mark. On a touch screen an
      // invisible 44px circle (size-hit) around the 26px mark takes the tap; marks are
      // placed at least 44px apart at 320px, so these never overlap (docs/design/reading.md).
      // A tap looks exactly like a click: no tap highlight, and the ring is for keyboard
      // focus only (focus-visible), never after a tap (2026-11-20, docs/decisions/reading.md).
      className={cx(
        "absolute grid -translate-x-1/2 -translate-y-1/2 cursor-pointer tap-highlight-none",
        "pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-hit pointer-coarse:after:-translate-x-1/2 pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:rounded-mark",
        kind === "claim" ? "rounded-mark" : "rounded-mark-limit",
        "focus-visible:outline-offset-(--focus-ring-offset-chart-mark) focus-visible:ring-(length:--focus-ring-offset-chart-mark) focus-visible:ring-mark",
      )}
      style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
    >
      <Mark kind={kind} placement="chart" label={id} pastel={pastelFor(id)} active={pair.active} />
    </button>
  );
}

