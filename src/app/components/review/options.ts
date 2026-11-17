// PROTOTYPE (2026-11-17): review options for /components, applied as page-level overrides
// until Adi picks. Nothing outside src/app/components imports this; delete the folder once
// the decision is written down.
//
// 1. Dark mode only: the selected IconButton's sky wash (secondary) vs the pill surface.
// 2. The display role's line height.
//
// Values come from the palette's own oklch math, so the numbers shown match the contrast
// test's.
import { tone, wcagRatio, apcaLc, over, type Tone } from "@/lib/color/oklch";
import { ramps, value } from "@/lib/color/palette";

export type FillOption = "current" | "a" | "b" | "c";
export const FILL_OPTIONS: FillOption[] = ["current", "a", "b", "c"];
export const FILL_PARAM = "fill";

export const LH_PARAM = "lh";
export const LH_DEFAULT = 1.08;
export const LH_PRESETS = [1.08, 1.12, 1.16, 1.2];
export const LH_MIN = 1.04;
export const LH_MAX = 1.3;
export const LH_STEP = 0.02;

const sky = (L: number) => tone(L, ramps.sky.H, ramps.sky.share);
const gray = (L: number) => tone(L, 0, 0);
const WHITE = gray(1);

type Spec = {
  name: string;
  axis: string;
  // Selected fill and its hover / pressed steps, its icon, and the pill surface.
  fill: Tone;
  fillHover: Tone;
  fillActive: Tone;
  icon: Tone;
  surface: Tone;
};

const current: Spec = {
  name: "Current",
  axis: "today's tokens",
  fill: value("secondary", "dark"),
  fillHover: value("secondary-hover", "dark"),
  fillActive: value("secondary-active", "dark"),
  icon: value("on-secondary", "dark"),
  surface: value("surface", "dark"),
};

// A: the selected fill rises to a mid sky, just past 3:1 on the current surface. At that
// lightness the light icon only reaches 3.07:1, so the icon turns white. Hover and press
// step darker, like the primary button in light mode.
const A: Spec = {
  name: "A",
  axis: "lighter selected fill",
  fill: sky(0.545),
  fillHover: sky(0.515),
  fillActive: sky(0.485),
  icon: WHITE,
  surface: current.surface,
};

// B: a darker pill surface under the current fill. 3:1 is out of reach: the wash is so
// dark that even a black surface gives 1.33:1. L 0.12 is the best that still leaves the
// pill visible against the page.
const B: Spec = { ...current, name: "B", axis: "darker container", surface: gray(0.12) };

// C: split. The surface drops 0.04 (still above the page) and the fill rises less than A.
const C: Spec = {
  name: "C",
  axis: "both, split",
  fill: sky(0.52),
  fillHover: sky(0.49),
  fillActive: sky(0.46),
  icon: WHITE,
  surface: gray(0.215),
};

const SPECS: Record<FillOption, Spec> = { current, a: A, b: B, c: C };

const round = (n: number) => Math.round(n * 100) / 100;
const pageDark = value("page", "dark");
const edgeDark = value("nav-edge", "dark");

export type FillRow = {
  id: FillOption;
  name: string;
  axis: string;
  fill: string;
  icon: string;
  surface: string;
  fillOnSurface: number;
  fillOnSurfaceLc: number;
  iconOnFill: number;
  iconOnFillLc: number;
  surfaceOnPage: number;
  ringOnPage: number;
};

export const FILL_ROWS: FillRow[] = FILL_OPTIONS.map((id) => {
  const s = SPECS[id];
  const ring = over(edgeDark.rgb, edgeDark.alpha, s.surface.rgb);
  return {
    id,
    name: s.name,
    axis: s.axis,
    fill: s.fill.srgb,
    icon: s.icon.srgb,
    surface: s.surface.srgb,
    fillOnSurface: round(wcagRatio(s.fill.rgb, s.surface.rgb)),
    fillOnSurfaceLc: round(apcaLc(s.fill.rgb, s.surface.rgb)),
    iconOnFill: round(wcagRatio(s.icon.rgb, s.fill.rgb)),
    iconOnFillLc: round(apcaLc(s.icon.rgb, s.fill.rgb)),
    surfaceOnPage: round(wcagRatio(s.surface.rgb, pageDark.rgb)),
    ringOnPage: round(wcagRatio(ring, pageDark.rgb)),
  };
});

// Overrides, dark mode only: a forced dark theme, or the system's dark with no forced
// light. Three attribute/pseudo parts outrank every generated token rule; the P3 block
// comes last so wide-gamut screens keep their richer values.
function vars(s: Spec, gamut: "srgb" | "p3") {
  const v = (t: Tone) => (gamut === "p3" ? t.p3 : t.srgb);
  return [
    `--color-secondary: ${v(s.fill)};`,
    `--color-secondary-hover: ${v(s.fillHover)};`,
    `--color-secondary-active: ${v(s.fillActive)};`,
    `--color-on-secondary: ${v(s.icon)};`,
    // The nav surface also fills the list markers at rest.
    `--color-surface: ${v(s.surface)};`,
    `--color-mark-list: ${v(s.surface)};`,
  ].join(" ");
}

function rules(gamut: "srgb" | "p3") {
  return (["a", "b", "c"] as const)
    .map((id) => {
      const sel = `:root[data-review-fill="${id}"]`;
      const body = vars(SPECS[id], gamut);
      return `${sel}[data-theme="dark"] { ${body} } @media (prefers-color-scheme: dark) { ${sel}:not([data-theme="light"]) { ${body} } }`;
    })
    .join("\n");
}

// The display role is declared with @theme inline, so its 1.08 is written into the
// utility; the review value has to target the utility itself, only while one is set.
const lhRule = `:root[data-review-lh] .text-display { line-height: var(--review-lh); }`;

export const overrideCss = `${rules("srgb")}\n@media (color-gamut: p3) {\n${rules("p3")}\n}\n${lhRule}`;

// Runs inline before paint, with the theme script: puts ?fill= and ?lh= on <html>.
export const applyReviewScript = `(function(){
var d=document.documentElement,q;try{q=new URLSearchParams(location.search)}catch(e){return}
var f=q.get(${JSON.stringify(FILL_PARAM)});if(f==="a"||f==="b"||f==="c")d.setAttribute("data-review-fill",f);
var l=parseFloat(q.get(${JSON.stringify(LH_PARAM)}));if(l>=${LH_MIN}&&l<=${LH_MAX}){d.style.setProperty("--review-lh",String(l));d.setAttribute("data-review-lh","")}
})()`;
