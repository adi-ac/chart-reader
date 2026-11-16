// PROTOTYPE /proto/color — throwaway. oklch math, gamut ceilings and contrast (APCA, WCAG 2).
// Every token on the page is computed here, and the contrast table on the page reads the same values.

export type Gamut = "srgb" | "p3";

// oklch -> linear sRGB (Björn Ottosson's matrices).
export function oklchToLinearSrgb(L: number, C: number, H: number): [number, number, number] {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

// Linear sRGB -> linear Display P3.
function linearSrgbToLinearP3([r, g, b]: [number, number, number]): [number, number, number] {
  return [
    0.8224621 * r + 0.177538 * g,
    0.0331941 * r + 0.9668058 * g,
    0.0170827 * r + 0.0723974 * g + 0.9105199 * b,
  ];
}

const EPS = 1e-6;
const inUnit = (v: number) => v >= -EPS && v <= 1 + EPS;

export function inGamut(L: number, C: number, H: number, gamut: Gamut) {
  const lin = oklchToLinearSrgb(L, C, H);
  const rgb = gamut === "srgb" ? lin : linearSrgbToLinearP3(lin);
  return rgb.every(inUnit);
}

// The largest chroma that renders faithfully at this L and H.
const ceilingCache = new Map<string, number>();
export function maxChroma(L: number, H: number, gamut: Gamut = "srgb") {
  const key = `${L}|${H}|${gamut}`;
  const hit = ceilingCache.get(key);
  if (hit !== undefined) return hit;
  let lo = 0;
  let hi = 0.5;
  if (L <= 0 || L >= 1) return 0;
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(L, mid, H, gamut)) lo = mid;
    else hi = mid;
  }
  ceilingCache.set(key, lo);
  return lo;
}

const encode = (c: number) => {
  const v = Math.min(1, Math.max(0, c));
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
};

// Gamma-encoded sRGB, 0–1, clamped.
export function toSrgb(L: number, C: number, H: number): [number, number, number] {
  const [r, g, b] = oklchToLinearSrgb(L, C, H);
  return [encode(r), encode(g), encode(b)];
}

export function toHex(L: number, C: number, H: number) {
  return (
    "#" +
    toSrgb(L, C, H)
      .map((v) => Math.round(v * 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

// ---- WCAG 2 ----
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export function relLuminance([r, g, b]: [number, number, number]) {
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
export function wcagRatio(fg: [number, number, number], bg: [number, number, number]) {
  const a = relLuminance(fg);
  const b = relLuminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// ---- APCA-W3 0.0.98G-4g ----
function apcaY([r, g, b]: [number, number, number]) {
  const y = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
  return y < 0.022 ? y + (0.022 - y) ** 1.414 : y;
}
export function apcaLc(text: [number, number, number], bg: [number, number, number]) {
  const yt = apcaY(text);
  const yb = apcaY(bg);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
  return s > -0.1 ? 0 : (s + 0.027) * 100;
}

const r3 = (n: number) => {
  const v = Math.round(n * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
};
const floor3 = (n: number) => Math.floor(n * 1000) / 1000;

export type Color = {
  L: number;
  C: number; // sRGB-safe chroma
  Cp3: number; // the same share of the P3 ceiling
  H: number;
  share: number;
  css: string;
  cssP3: string;
  rgb: [number, number, number];
  hex: string;
};

// A tone: fixed hue, chroma as a share of that hue's ceiling at this lightness.
// sRGB value is floored to 3 decimals so rounding can't push it out of gamut.
export function tone(L: number, H: number, share: number): Color {
  const Lr = r3(L);
  const C = share === 0 ? 0 : floor3(share * maxChroma(Lr, H, "srgb"));
  const Cp3 = share === 0 ? 0 : floor3(share * maxChroma(Lr, H, "p3"));
  const fmt = (c: number) => `oklch(${Lr} ${c} ${c === 0 ? 0 : H})`;
  return {
    L: Lr,
    C,
    Cp3,
    H,
    share,
    css: fmt(C),
    cssP3: fmt(Math.max(C, Cp3)),
    rgb: toSrgb(Lr, C, H),
    hex: toHex(Lr, C, H),
  };
}

export const round1 = (n: number) => Math.round(n * 10) / 10;
export const round2 = (n: number) => Math.round(n * 100) / 100;

// Hex -> oklch, for reading reference colors (series blues, a brief's estimates).
export function fromHex(hex: string): { L: number; C: number; H: number } {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => lin(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(a, bb);
  const H = ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
  return { L: r3(L), C: r3(C), H: Math.round(H) };
}

// Euclidean distance in oklab: about 0.02 is a just-noticeable difference.
export function deltaE(x: { L: number; C: number; H: number }, y: { L: number; C: number; H: number }) {
  const ab = (c: { C: number; H: number }) => [c.C * Math.cos((c.H * Math.PI) / 180), c.C * Math.sin((c.H * Math.PI) / 180)];
  const [a1, b1] = ab(x);
  const [a2, b2] = ab(y);
  return Math.hypot(x.L - y.L, a1 - a2, b1 - b2);
}
