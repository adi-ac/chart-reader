// oklch math for the color system: conversion to sRGB and Display P3, gamut ceilings,
// and contrast (APCA and WCAG 2). Used by the palette (src/lib/color/palette.ts), its
// generator (scripts/color-tokens.ts) and the contrast test. No runtime use in the app.

export type RGB = [number, number, number];

export function oklchToLinearSrgb(L: number, C: number, H: number): RGB {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function linearSrgbToLinearP3([r, g, b]: RGB): RGB {
  return [
    0.8224621 * r + 0.177538 * g,
    0.0331941 * r + 0.9668058 * g,
    0.0170827 * r + 0.0723974 * g + 0.9105199 * b,
  ];
}

const EPS = 1e-6;

export function inGamut(L: number, C: number, H: number, gamut: "srgb" | "p3") {
  const lin = oklchToLinearSrgb(L, C, H);
  const rgb = gamut === "srgb" ? lin : linearSrgbToLinearP3(lin);
  return rgb.every((v) => v >= -EPS && v <= 1 + EPS);
}

// The largest chroma that renders faithfully at this lightness and hue.
export function maxChroma(L: number, H: number, gamut: "srgb" | "p3" = "srgb") {
  if (L <= 0 || L >= 1) return 0;
  let lo = 0;
  let hi = 0.5;
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(L, mid, H, gamut)) lo = mid;
    else hi = mid;
  }
  return lo;
}

const encode = (c: number) => {
  const v = Math.min(1, Math.max(0, c));
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
};

// Gamma-encoded sRGB, 0–1.
export function toSrgb(L: number, C: number, H: number): RGB {
  const [r, g, b] = oklchToLinearSrgb(L, C, H);
  return [encode(r), encode(g), encode(b)];
}

// Gamma-encoded sRGB of a color drawn at `alpha` over a backdrop (for translucent edges).
export function over(fg: RGB, alpha: number, bg: RGB): RGB {
  return [0, 1, 2].map((i) => fg[i] * alpha + bg[i] * (1 - alpha)) as RGB;
}

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

export function fromHex(hex: string): { L: number; C: number; H: number } {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => lin(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: round3(L), C: round3(Math.hypot(a, bb)), H: Math.round(((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360) };
}

// WCAG 2 contrast ratio.
export function wcagRatio(fg: RGB, bg: RGB) {
  const Y = ([r, g, b]: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const a = Y(fg);
  const b = Y(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// APCA-W3 0.0.98G-4g lightness contrast, |Lc|.
export function apcaLc(text: RGB, bg: RGB) {
  const Y = ([r, g, b]: RGB) => {
    const y = 0.2126729 * r ** 2.4 + 0.7151522 * g ** 2.4 + 0.072175 * b ** 2.4;
    return y < 0.022 ? y + (0.022 - y) ** 1.414 : y;
  };
  const yt = Y(text);
  const yb = Y(bg);
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
  return s > -0.1 ? 0 : Math.abs((s + 0.027) * 100);
}

export const round3 = (n: number) => {
  const v = Math.round(n * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
};
const floor3 = (n: number) => Math.floor(n * 1000) / 1000;

export type Tone = { L: number; C: number; Cp3: number; H: number; alpha: number; srgb: string; p3: string; rgb: RGB };

// A tone on a fixed hue: chroma is `share` of that hue's sRGB ceiling at this lightness,
// floored to 3 decimals so rounding can't leave the gamut. The P3 value takes the same
// share of the P3 ceiling.
export function tone(L: number, H: number, share: number, alpha = 1): Tone {
  const Lr = round3(L);
  const C = share === 0 ? 0 : floor3(share * maxChroma(Lr, H, "srgb"));
  const Cp3 = share === 0 ? 0 : floor3(share * maxChroma(Lr, H, "p3"));
  const fmt = (c: number) => `oklch(${Lr} ${c} ${c === 0 ? 0 : H}${alpha < 1 ? ` / ${alpha}` : ""})`;
  return { L: Lr, C, Cp3, H, alpha, srgb: fmt(C), p3: fmt(Math.max(C, Cp3)), rgb: toSrgb(Lr, C, H) };
}
