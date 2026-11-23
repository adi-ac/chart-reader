// PROTOTYPE (2026-11-23): /proto/questions, the handoff picker's controls (Panel.tsx), each
// kept in the URL, and how the page reads them. The panel's picks become CSS custom
// properties on <html> (css() below); the CSS uses them directly, and the page reads the same
// properties when the last answer lands (timing()), so there's one source.
// Delete src/app/proto with the prototype.
import type { Line, PanelControl } from "./panel/Panel";

export const PREFIX = "h";
export const TITLE = "Handoff";

const FADES = ["150", "200", "250", "300", "400"];
const EASES = [
  { value: "out", label: "ease-out", css: "cubic-bezier(0.32, 0.72, 0, 1)" },
  { value: "strong", label: "strong ease-out", css: "cubic-bezier(0.23, 1, 0.32, 1)" },
  { value: "inout", label: "ease-in-out", css: "cubic-bezier(0.65, 0, 0.35, 1)" },
];
const LOOPS = ["1", "2", "3"];
const LOOP_MS = ["900", "1200", "1600"];
export const WORDS = [
  { value: "writing", label: "Writing your reading" },
  { value: "answers", label: "Putting your answers in" },
  { value: "numbers", label: "Checking the numbers" },
];

/**
 * From the last tap to a readable reading (fully faded in), by version. An exit runs 0.7 of
 * the fade. Today's navigation isn't on a timer: it's measured, not computed.
 */
export function totals(fade: number, loops: number, loop: number) {
  const exit = Math.round(fade * 0.7);
  return { inPlace: exit + fade, loader: exit + loops * loop + exit + fade, exit };
}

function timeLines(f: string, n: string, l: string): Line[] {
  const t = totals(Number(f), Number(n), Number(l));
  return [
    { text: `Exits ${t.exit}ms (0.7 of the fade)` },
    { text: `Seamless: ${t.inPlace}ms to a readable reading` },
    { text: `Fullscreen, Pause: ${t.loader}ms (loader ${Number(n) * Number(l)}ms)` },
  ];
}
const table = (fn: (f: string, n: string, l: string) => Line[]) =>
  Object.fromEntries(FADES.flatMap((f) => LOOPS.flatMap((n) => LOOP_MS.map((l) => [`${f}|${n}|${l}`, fn(f, n, l)]))));

export const CONTROLS: PanelControl[] = [
  {
    id: "fade",
    label: "Fade",
    today: "250",
    options: FADES.map((v) => ({ value: v, label: `${v}ms` })),
    lines: { deps: ["fade", "loops", "loop"], table: table(timeLines) },
  },
  { id: "ease", label: "Easing", today: "out", options: EASES.map((e) => ({ value: e.value, label: e.label })) },
  { id: "loops", label: "Loader loops (Fullscreen, Pause)", today: "2", options: LOOPS.map((v) => ({ value: v, label: v })) },
  { id: "loop", label: "One loop", today: "1200", options: LOOP_MS.map((v) => ({ value: v, label: `${v}ms` })) },
  { id: "words", label: "Loader words", today: "writing", options: WORDS.map((w) => ({ value: w.value, label: w.label })) },
];

// Picks only; Today keeps questions.css's defaults (250ms, ease-out, 2 loops of 1200ms,
// "Writing your reading").
export function css() {
  const pick = `:root[data-${PREFIX}-view="picks"]`;
  const rules: string[] = [];
  for (const f of FADES) rules.push(`${pick}[data-${PREFIX}-fade="${f}"] { --h-fade: ${f}ms; }`);
  for (const e of EASES) rules.push(`${pick}[data-${PREFIX}-ease="${e.value}"] { --h-ease: ${e.css}; }`);
  for (const n of LOOPS) rules.push(`${pick}[data-${PREFIX}-loops="${n}"] { --h-loops: ${n}; }`);
  for (const l of LOOP_MS) rules.push(`${pick}[data-${PREFIX}-loop="${l}"] { --h-loop: ${l}ms; }`);
  for (const w of WORDS) rules.push(`${pick}[data-${PREFIX}-words="${w.value}"] { --h-words: "${w.label}"; }`);
  return rules.join("\n");
}

/** The handoff's timing as it stands now (Today or the picks), in ms; 0 under reduced motion. */
export function timing() {
  const s = getComputedStyle(document.documentElement);
  const ms = (name: string, fallback: number) => {
    const v = s.getPropertyValue(name).trim();
    const n = parseFloat(v);
    return Number.isFinite(n) ? (v.endsWith("ms") ? n : n * 1000) : fallback;
  };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fade = reduced ? 0 : ms("--h-fade", 250);
  const loops = parseFloat(s.getPropertyValue("--h-loops")) || 2;
  return {
    fade,
    exit: Math.round(fade * 0.7),
    loader: loops * ms("--h-loop", 1200),
    words: s.getPropertyValue("--h-words").trim().replace(/^"|"$/g, "") || WORDS[0].label,
  };
}
