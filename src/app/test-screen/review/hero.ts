// PROTOTYPE (2026-11-18): the ?hero=side option's overrides, page-level, so ChartFigure and
// ReadingHeader stay as they are while the option is under review (docs/design/gaps.md).
// Only src/app/test-screen/page.tsx imports this; delete it with the option.
//
// From xl (1280px; 80rem below) the header and the chart sit in the same two columns as the
// notes (NoteColumns: two equal columns, column apart), so the chart's edges line up with
// "What it can't tell you". Two overrides make that work:
// - The subheading is held to lede-side (480px) instead of lede (620px), so it ends a
//   little past the headline: its first line breaks after "…about $3.40 over the".
// - The chart drops its 560px cap and fills the right column: 592px at 1280, 602px at 1440.
//   Marks are placed by fractions of the image, so they keep their spots and stay 26px;
//   a range mark is sized by fractions too, so it scales with the chart.
// Unlayered, so they beat the utilities they replace (max-w-lede, max-w-chart).
export const heroSideCss = `@media (width >= 80rem) {
  [data-hero="side"] h1 + p { max-width: var(--container-lede-side); }
  [data-hero="side"] figure { max-width: none; }
}`;
