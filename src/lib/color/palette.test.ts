// Contrast guard for the color system. Every text and UI token pair must pass APCA and
// WCAG 2 in both modes, the mark pastels must stay clear of the status hues, and
// globals.css must hold exactly what the palette generates, so a hand edit to the CSS
// can't slip past these checks. Run: npm run test:color
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inGamut, over, wcagRatio } from "./oklch";
import { BEGIN, END, NEED, PASTELS, STATUSES, STATUS_HUES, contrast, css, hueGap, ramps, tokens, value } from "./palette";

for (const mode of ["light", "dark"] as const) {
  for (const r of contrast(mode)) {
    if (r.pass === null) continue;
    const need = NEED[r.kind as keyof typeof NEED];
    test(`${mode}: ${r.fg} on ${r.bg} (${r.kind}) reaches Lc ${need.lc} and ${need.ratio}:1`, () => {
      assert.ok(r.lc >= need.lc, `APCA Lc ${r.lc} is under ${need.lc}`);
      assert.ok(r.ratio >= need.ratio, `WCAG ${r.ratio}:1 is under ${need.ratio}:1`);
    });
  }
}

test("#181818 passes body-text contrast on every mark pastel, and on each gradient's darkest stop", () => {
  for (const n of [1, 2, 3, 4].flatMap((i) => [`mark-pair-${i}`, `mark-pair-${i}-bottom`])) {
    const r = contrast("light").find((x) => x.fg === "mark-ink-active" && x.bg === n);
    assert.ok(r, `no check for mark-ink-active on ${n}`);
    assert.ok(r.lc >= 60 && r.ratio >= 4.5, `mark-ink-active on ${n}: Lc ${r.lc}, ${r.ratio}:1`);
  }
});

// Dark mode's active pair (Tinted edge, 2026-11-26): a light numeral on a dark pastel, so its
// lightest point, the gradient's top, is the one to hold.
test("in dark mode the light numeral passes body-text contrast on every pastel's lightest stop", () => {
  for (const n of [1, 2, 3, 4].flatMap((i) => [`mark-pair-${i}`, `mark-pair-${i}-top`])) {
    const r = contrast("dark").find((x) => x.fg === "mark-ink-active" && x.bg === n);
    assert.ok(r, `no check for mark-ink-active on ${n}`);
    assert.ok(r.lc >= 60 && r.ratio >= 4.5, `mark-ink-active on ${n}: Lc ${r.lc}, ${r.ratio}:1`);
  }
});

test("mark pastels stay at least 30° of hue from every status hue", () => {
  for (const p of PASTELS) {
    for (const s of STATUS_HUES) {
      const gap = hueGap(ramps[p].H, ramps[s].H);
      assert.ok(gap >= 30, `${p} (${ramps[p].H}°) is ${gap}° from ${s} (${ramps[s].H}°)`);
    }
  }
});

// Pairs take the pastels in token order (pastelFor), claims from the first and limits from
// the third, wrapping after the fourth, so every two tokens next to each other in the cycle
// can light up one after the other. Apricot and coral, 30° apart, are the closest pair and
// must never be neighbors (decisions/color.md, 2026-11-18).
// The error red (2026-11-26) can't read as a status: 30°+ from every status hue.
test("the error red stays at least 30° of hue from every status hue", () => {
  for (const st of STATUS_HUES) {
    const gap = hueGap(ramps.red.H, ramps[st].H);
    assert.ok(gap >= 30, `red (${ramps.red.H}°) is ${gap}° from ${st} (${ramps[st].H}°)`);
  }
});

test("the mark-pair tokens follow PASTELS, and no two neighbors are the closest pair", () => {
  PASTELS.forEach((p, i) => assert.equal(tokens[`mark-pair-${i + 1}`].ramp, p, `mark-pair-${i + 1} isn't ${p}`));
  const gaps = PASTELS.map((p, i) => hueGap(ramps[p].H, ramps[PASTELS[(i + 1) % PASTELS.length]].H));
  const closest = Math.min(
    ...PASTELS.flatMap((a, i) => PASTELS.slice(i + 1).map((b) => hueGap(ramps[a].H, ramps[b].H))),
  );
  gaps.forEach((g, i) => {
    const a = PASTELS[i];
    const b = PASTELS[(i + 1) % PASTELS.length];
    assert.ok(g > closest, `${a} and ${b} are neighbors, ${g}° apart, the closest pair`);
  });
});

// Fill, icon and text of one status sit on one hue. The text is near-black with no chroma,
// so it has no hue to drift; if it ever takes chroma, it must take the status's hue.
test("each status's fill, text and icon share one hue (within 1°)", () => {
  for (const mode of ["light", "dark"] as const) {
    for (const s of STATUSES) {
      const fill = value(s, mode);
      assert.ok(fill.C > 0, `${mode} ${s} has no hue`);
      for (const name of [`${s}-icon`, `on-${s}`]) {
        const t = value(name, mode);
        if (name.startsWith("on-") && t.C === 0) continue;
        assert.ok(t.C > 0, `${mode} ${name} has no chroma, so no hue to match ${s}`);
        const gap = hueGap(t.H, fill.H);
        assert.ok(gap <= 1, `${mode} ${name} (${t.H}°) is ${gap}° from ${s} (${fill.H}°)`);
      }
    }
  }
});

// Floating pills sit below the dark page, but only 1.09:1 below it, so the ring still carries
// the pill. It's held at 1.2:1 against the page (1.5:1 until 2026-11-20): about the light-mode
// chart edge (1.24:1), the faintest edge the page already relies on to define a surface, and
// above the light-mode ring's 1.12:1. At white 10% it's 1.30:1.
test("dark mode: a floating pill's ring reaches 1.2:1 against the page", () => {
  const r = contrast("dark").find((x) => x.fg === "nav-edge" && x.bg === "page");
  assert.ok(r, "no check for nav-edge on page");
  assert.ok(r.ratio >= 1.2, `nav-edge on page: ${r.ratio}:1`);
});

// Light mode (Tinted edge, flat, 2026-11-30), as dark: rest is white with a neutral edge (ink at
// 60%); an active pair's fill is its flat pastel and its edge is in that hue at L 0.45. The edge is
// no longer held 3:1 from the resting one (it was, against the #181818 edge, 3.83:1); it stands
// apart by about 1.5:1 in lightness and by hue, the fill by about 1.3:1 and hue, on top of the
// thicker edge and the chart mark's 1.15× disc. Held here so neither drifts back toward rest.
test("in light mode an active pair's fill and edge stand apart from rest by lightness and hue", () => {
  for (const [edge, fill, bg] of [["mark-edge", "mark", "mark"], ["mark-list-edge", "mark-list", "page"]] as const) {
    const e = value(edge, "light");
    const restEdge = over(e.rgb, e.alpha, value(bg, "light").rgb);
    for (const n of [1, 2, 3, 4]) {
      const f = wcagRatio(value(`mark-pair-${n}`, "light").rgb, value(fill, "light").rgb);
      assert.ok(f >= 1.25, `pair ${n}'s fill: ${f.toFixed(2)}:1 from the resting ${fill}`);
      const a = value(`mark-pair-${n}-edge`, "light");
      const r = wcagRatio(a.rgb, restEdge);
      assert.ok(r >= 1.5, `pair ${n}'s edge: ${r.toFixed(2)}:1 from the resting ${edge}`);
      assert.ok(a.C >= 0.07, `pair ${n}'s edge carries its hue: chroma ${a.C}`);
    }
  }
});

// Light mode's active fill is flat: both gradient stops are the pastel (2026-11-30).
test("in light mode an active mark's fill is flat", () => {
  for (const n of [1, 2, 3, 4]) {
    const flat = value(`mark-pair-${n}`, "light").rgb.join();
    assert.equal(value(`mark-pair-${n}-top`, "light").rgb.join(), flat);
    assert.equal(value(`mark-pair-${n}-bottom`, "light").rgb.join(), flat);
  }
});

// Dark mode (Tinted edge, 2026-11-26): rest is a dark fill with a neutral light edge at 60%; an
// active pair's fill is its pastel's hue, lighter, and its edge is in that hue, not neutral. Each
// differs by about 1.7:1 in lightness and by hue, on top of the thicker edge and the chart mark's
// 1.15× disc. Held here so neither drifts back toward rest.
test("in dark mode an active pair's fill and edge stand apart from rest by lightness and hue", () => {
  const page = value("page", "dark").rgb;
  const e = value("mark-list-edge", "dark");
  const restEdge = over(e.rgb, e.alpha, page);
  for (const n of [1, 2, 3, 4]) {
    const fill = wcagRatio(value(`mark-pair-${n}-bottom`, "dark").rgb, value("mark-list", "dark").rgb);
    assert.ok(fill >= 1.6, `pair ${n}'s darkest stop: ${fill.toFixed(2)}:1 from the resting fill`);
    const edge = value(`mark-pair-${n}-edge`, "dark");
    assert.ok(wcagRatio(edge.rgb, restEdge) >= 1.6, `pair ${n}'s edge: ${wcagRatio(edge.rgb, restEdge).toFixed(2)}:1 from the resting edge`);
    assert.ok(edge.C >= 0.07, `pair ${n}'s edge carries its hue: chroma ${edge.C}`);
  }
});

// The chart's edge is drawn on the chart image, so it's the same in both modes, and faint:
// 1.28:1 on the chart's white, chosen 2026-11-18 (docs/decisions/surfaces.md).
test("the chart's edge is one value in both modes, about 1.28:1 on the chart's white", () => {
  for (const mode of ["light", "dark"] as const) {
    const r = contrast(mode).find((x) => x.fg === "chart-edge" && x.bg === "mark");
    assert.ok(r, "no check for chart-edge on mark");
    assert.ok(Math.abs(r.ratio - 1.28) <= 0.01, `${mode} chart-edge on the chart's white: ${r.ratio}:1`);
  }
  assert.deepEqual(value("chart-edge", "dark").rgb, value("chart-edge", "light").rgb);
});

// The stripes in a whole-chart limit's marker: ink at 9% on the white marker in light mode,
// dark mode's ink at 21% on the dark marker (2026-11-19; 15% in dark until 2026-11-20,
// docs/decisions/color.md).
test("the marker stripes are ink at 9% in light mode and light ink at 21% in dark mode", () => {
  const light = value("mark-stripe", "light");
  const dark = value("mark-stripe", "dark");
  assert.equal(light.alpha, 0.09);
  assert.equal(dark.alpha, 0.21);
  assert.deepEqual(light.rgb, value("ink", "light").rgb);
  assert.deepEqual(dark.rgb, value("ink", "dark").rgb);
  for (const mode of ["light", "dark"] as const) {
    assert.ok(contrast(mode).some((x) => x.fg === "mark-stripe" && x.bg === "mark-list" && x.kind === "decorative"));
  }
});

// Unconfirmed is butter at hue 90 in both modes (2026-11-20). Its fill and icon share the hue,
// and every status hue, in both modes, stays 30° or more from every mark pastel: butter at 90
// is exactly 30° from apricot (60°), the minimum.
test("Unconfirmed is hue 90 in both modes, 30°+ from every mark pastel", () => {
  for (const [mode, H] of [["light", 90], ["dark", 90]] as const) {
    for (const n of ["unconfirmed", "unconfirmed-icon"]) assert.equal(value(n, mode).H, H, `${mode} ${n}`);
  }
  assert.equal(hueGap(value("unconfirmed", "light").H, ramps.apricot.H), 30);
  for (const mode of ["light", "dark"] as const) {
    for (const s of STATUSES) {
      for (const n of [s, `${s}-icon`]) {
        for (const p of PASTELS) {
          const gap = hueGap(value(n, mode).H, ramps[p].H);
          assert.ok(gap >= 30, `${mode} ${n} (${value(n, mode).H}°) is ${gap}° from ${p} (${ramps[p].H}°)`);
        }
      }
    }
  }
});

// Unconfirmed's light fill is opaque, L 0.944 at 0.65 of butter's share, hue 90 (2026-11-20).
// Its text and icon pass on it (checked above), and it's reported against the page and an
// active note's band.
test("light mode: Unconfirmed's fill is opaque oklch(0.944 0.041 90), reported on the page and the band", () => {
  const f = value("unconfirmed", "light");
  assert.equal(f.alpha, 1);
  assert.equal(f.srgb, "oklch(0.944 0.041 90)");
  for (const bg of ["page", "highlight"]) {
    assert.ok(contrast("light").some((x) => x.fg === "unconfirmed" && x.bg === bg && x.kind === "decorative"), `no unconfirmed on ${bg}`);
  }
});

// Unconfirmed's dark fill sits at L 0.27, on the washes' 0.8 share (2026-11-20).
test("dark mode: Unconfirmed's fill is L 0.27", () => {
  assert.equal(value("unconfirmed", "dark").L, 0.27);
});

// The active mark gradient: each pastel's stops sit 0.02 above and below it in L, on its hue
// and share, the same in both modes (2026-11-20).
// In each mode the stops sit 0.02 either side of that mode's pastel, in its hue: the light
// pastel in light mode, the dark one (L 0.36, Tinted edge, 2026-11-26) in dark.
// Dark mode only since 2026-11-30: light mode's stops are the flat pastel (tested above).
test("in dark mode each mark pastel's gradient stops are its L +/- 0.02, same hue", () => {
  for (const mode of ["dark"] as const) {
    for (const i of [1, 2, 3, 4]) {
      const mid = value(`mark-pair-${i}`, mode);
      for (const [end, d] of [["top", 0.02], ["bottom", -0.02]] as const) {
        const t = value(`mark-pair-${i}-${end}`, mode);
        assert.ok(Math.abs(t.L - (mid.L + d)) < 1e-9, `${mode} mark-pair-${i}-${end} L ${t.L}`);
        assert.equal(t.H, mid.H);
      }
    }
  }
});

// The light page is #FCFCFD (L 0.991 with a faint cool tint, 2026-12-13; #FCFCFC, L 0.99, from
// 2026-11-20), so the white surfaces on it (the chart image,
// the theme pill, the list markers) are within 1.03:1 of it and their edges carry them: the
// pill's 5% ring, the chart's 12% edge on its white, and the markers' 60% edge.
test("light mode: the page is #FCFCFD, and the edges of the white surfaces on it hold", () => {
  const page = value("page", "light");
  assert.equal(page.srgb, "oklch(0.991 0.001 286)");
  assert.deepEqual(page.rgb.map((c) => Math.round(c * 255)), [252, 252, 253]);
  assert.equal(value("page", "dark").srgb, "oklch(0.145 0 0)");
  const p = page.rgb;
  const on = (n: string, base: number[]) => {
    const t = value(n, "light");
    return t.alpha < 1 ? over(t.rgb, t.alpha, base as [number, number, number]) : t.rgb;
  };
  const white = value("mark", "light").rgb;
  for (const n of ["surface", "mark-list", "mark"]) assert.ok(wcagRatio(value(n, "light").rgb, p) < 1.03, `${n} is no longer near the page`);
  assert.ok(wcagRatio(on("nav-edge", p), p) >= 1.1, "the pill's ring under 1.1:1 on the page");
  assert.ok(wcagRatio(on("chart-edge", white), p) >= 1.2, "the chart's edge under 1.2:1 against the page");
  assert.ok(wcagRatio(on("mark-list-edge", p), p) >= 3, "a list marker's edge under 3:1 on the page");
});

test("every token's sRGB value is inside the sRGB gamut", () => {
  for (const mode of ["light", "dark"] as const) {
    for (const name of Object.keys(tokens)) {
      const t = value(name, mode);
      assert.ok(inGamut(t.L, t.C, t.H, "srgb"), `${mode} ${name} ${t.srgb} is out of sRGB`);
    }
  }
});

test("globals.css holds exactly the generated tokens (run npm run color:tokens)", () => {
  const file = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
  const start = file.indexOf(BEGIN);
  const end = file.indexOf(END);
  assert.ok(start !== -1 && end !== -1, "globals.css has no color token markers");
  assert.equal(file.slice(start, end + END.length), css());
});
