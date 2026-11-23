// PROTOTYPE (2026-11-23): /proto/questions, the handoff's timing. Fullscreen (Adi's pick,
// 2026-11-23): the questions fade out (the exit), the loader (Loader.tsx) runs two loops,
// fades out, and the reading fades in. The fade (300ms) and easing (ease-out) live in
// questions.css (--h-fade, --h-ease); the page reads the fade from there at the last tap, so
// there's one source. Delete src/app/proto with the prototype.

/** The loader's words: static, the ellipsis one character (Adi, 2026-11-23). */
export const WORDS = "Putting your reading together…";

/** The loader's cycle and its last bar's start, from the pen: 1.5s, bars 0.1s apart. */
export const CYCLE = 1500;
export const STAGGER = 300;
export const LOOPS = 2;

/**
 * The handoff's timing in ms. An exit runs 0.7 of the fade; no fades under reduced motion.
 * From the last tap to a readable reading: exit + loader + exit + fade, which at 300ms is
 * 210 + 3300 + 210 + 300 = 4020ms (3300ms with reduced motion).
 */
export function timing() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--h-fade").trim();
  const n = parseFloat(v);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fade = reduced ? 0 : Number.isFinite(n) ? (v.endsWith("ms") ? n : n * 1000) : 300;
  return { fade, exit: Math.round(fade * 0.7), loader: LOOPS * CYCLE + STAGGER };
}
