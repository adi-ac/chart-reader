// PROTOTYPE (2026-11-23): /proto/questions, the handoff's controls (Panel.tsx), each kept in
// the URL, and how the page reads them. Fullscreen (Adi's pick, 2026-11-23): the questions
// fade out (the exit), the loader (Loader.tsx) runs its loops, fades out, and the reading fades
// in. The panel's picks become CSS custom properties on <html> (css() below); the CSS uses
// them directly, and the page reads the same properties at the last tap (timing()), so
// there's one source. Delete src/app/proto with the prototype.
import type { Line, PanelControl } from "./panel/Panel";

export const PREFIX = "h";
export const TITLE = "Handoff";

/** The loader's cycle and its last bar's start, from the pen: 1.5s, bars 0.1s apart. */
export const CYCLE = 1500;
export const STAGGER = 300;

const FADES = ["150", "200", "250", "300", "400"];
const EASES = [
  { value: "out", label: "ease-out", css: "cubic-bezier(0.32, 0.72, 0, 1)" },
  { value: "strong", label: "strong ease-out", css: "cubic-bezier(0.23, 1, 0.32, 1)" },
  { value: "inout", label: "ease-in-out", css: "cubic-bezier(0.65, 0, 0.35, 1)" },
];
const LOOPS = ["1", "2", "3"];
export const WORDS = [
  { value: "together", label: "Putting your reading together" },
  { value: "applying", label: "Applying your answers" },
  { value: "writing", label: "Writing up what the chart shows" },
  { value: "checking", label: "Checking your answers against the chart" },
  { value: "almost", label: "Almost ready" },
];

/**
 * From the last tap to a readable reading (fully faded in): the exit, the loader (its loops of
 * 1.5s, plus 0.3s so the last bar finishes its last cycle), the loader's exit, the fade in. An
 * exit runs 0.7 of the fade.
 */
export function totals(fade: number, loops: number) {
  const exit = Math.round(fade * 0.7);
  const loader = loops * CYCLE + STAGGER;
  return { exit, loader, total: exit + loader + exit + fade };
}

function lines(f: string, n: string): Line[] {
  const t = totals(Number(f), Number(n));
  return [
    { text: `Exits ${t.exit}ms (0.7 of the fade); the loader ${t.loader}ms` },
    { text: `Tap to a readable reading: ${t.total}ms` },
  ];
}

export const CONTROLS: PanelControl[] = [
  { id: "words", label: "Loader words", today: "together", options: WORDS.map((w) => ({ value: w.value, label: w.label })) },
  {
    id: "fade",
    label: "Fade",
    today: "250",
    options: FADES.map((v) => ({ value: v, label: `${v}ms` })),
    lines: { deps: ["fade", "loops"], table: Object.fromEntries(FADES.flatMap((f) => LOOPS.map((n) => [`${f}|${n}`, lines(f, n)]))) },
  },
  { id: "ease", label: "Easing", today: "out", options: EASES.map((e) => ({ value: e.value, label: e.label })) },
  { id: "loops", label: "Loader loops (1.5s each, plus 0.3s)", today: "2", options: LOOPS.map((v) => ({ value: v, label: v })) },
];

// Picks only; Today keeps questions.css's defaults (250ms, ease-out, 2 loops, "Putting your
// reading together").
export function css() {
  const pick = `:root[data-${PREFIX}-view="picks"]`;
  const rules: string[] = [];
  for (const f of FADES) rules.push(`${pick}[data-${PREFIX}-fade="${f}"] { --h-fade: ${f}ms; }`);
  for (const e of EASES) rules.push(`${pick}[data-${PREFIX}-ease="${e.value}"] { --h-ease: ${e.css}; }`);
  for (const n of LOOPS) rules.push(`${pick}[data-${PREFIX}-loops="${n}"] { --h-loops: ${n}; }`);
  for (const w of WORDS) rules.push(`${pick}[data-${PREFIX}-words="${w.value}"] { --h-words: "${w.label}"; }`);
  return rules.join("\n");
}

/** The handoff's timing as it stands now (Today or the picks), in ms; no fades under reduced motion. */
export function timing() {
  const s = getComputedStyle(document.documentElement);
  const v = s.getPropertyValue("--h-fade").trim();
  const n = parseFloat(v);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fade = reduced ? 0 : Number.isFinite(n) ? (v.endsWith("ms") ? n : n * 1000) : 250;
  const loops = parseFloat(s.getPropertyValue("--h-loops")) || 2;
  return {
    fade,
    exit: Math.round(fade * 0.7),
    loader: loops * CYCLE + STAGGER,
    words: s.getPropertyValue("--h-words").trim().replace(/^"|"$/g, "") || WORDS[0].label,
  };
}
