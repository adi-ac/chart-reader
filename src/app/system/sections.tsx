// /system's token sections: principles, color, type, space, surfaces. Server components: each
// reads the source (globals.css, palette.ts, DESIGN.md) at build time, so the page can't drift
// from it. Swatches and bars show the real tokens through var(--…) in a style; the light and dark
// panels set data-theme on themselves, which the color tokens follow (globals.css), so both
// themes show side by side whatever the page's own theme.
import Image from "next/image";
import type { ReactNode } from "react";
import { Overline, SectionHeader } from "@/components/ui";
import { NEED, contrast, tokens as colorTokens, type Result } from "@/lib/color/palette";
import { principles, tokens, typeRoles } from "./source";

function Sub({ id, title, count, children }: { id: string; title: string; count?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <SectionHeader as="h3" id={id} title={title} count={count} />
      {children}
    </section>
  );
}

const Note = ({ children }: { children: ReactNode }) => <p className="max-w-lede text-caption text-pretty text-ink-muted">{children}</p>;

// Each section's intro, shown by page.tsx's shared section layout under the section's title.
// ---- Principles ----

export function PrinciplesSection() {
  const list = principles();
  return (
    <ol className="flex max-w-lede flex-col gap-4">
      {list.map((p, i) => (
        <li key={p.title} className="flex gap-3">
          <span className="text-body text-ink-muted nums-tabular">{i + 1}.</span>
          <p className="text-body text-pretty text-ink">
            <strong className="font-heading">{p.title}.</strong> {p.body}
          </p>
        </li>
      ))}
    </ol>
  );
}

// ---- Color ----

// The palette's tokens in four groups, in palette.ts's order within each.
const GROUPS: [string, (name: string) => boolean][] = [
  ["Page and text", (n) => /^(page|surface|ink|ink-muted|ink-subtle|line|highlight|logo-)/.test(n)],
  ["Actions and focus", (n) => /^(link|focus|nav-edge|control-edge|disabled|on-disabled|fill-|primary|on-primary)/.test(n)],
  ["Statuses and errors", (n) => /^(on-)?(confirmed|unconfirmed|unreadable|question|error)/.test(n)],
  ["Marks and the chart", () => true],
];

// A rounded box inside a padded rounded box keeps its corners concentric: the outer radius is
// the inner radius plus the padding. Built from the two tokens, so it follows either.
const concentric = (inner: string, padding: string) => `calc(var(--radius-${inner}) + var(--spacing-${padding}))`;

// The swatch sits at the tag radius inside a frame of its theme's page color, inset p-1, so the
// frame is radius-tag + spacing-1 (6 + 4 = 10px today). In the theme matching the page, the
// frame disappears and the swatch reads unframed, at the tag radius.
function Swatch({ name, theme }: { name: string; theme: "light" | "dark" }) {
  return (
    <span data-theme={theme} className="inline-flex bg-page p-1" style={{ borderRadius: concentric("tag", "1") }}>
      <span className="block size-6 rounded-tag border border-line" style={{ background: `var(--color-${name})` }} />
    </span>
  );
}

export const colorIntro = (
  <>
      Every color is a token generated from src/lib/color/palette.ts (npm run color:tokens). Each shows light, then dark, side by side,
      whatever this page&apos;s theme. The status hues are reserved for statuses, and errors have their own red.
  </>
);

export function ColorSection() {
  const names = Object.keys(colorTokens);
  const used = new Set<string>();
  const groups = GROUPS.map(([title, test]) => {
    const members = names.filter((n) => !used.has(n) && test(n));
    members.forEach((n) => used.add(n));
    return { title, members };
  });
  return (
    <div className="flex flex-col gap-block">
      {groups.map((g) => (
        <Sub key={g.title} id={`color-${g.title.split(" ")[0].toLowerCase()}`} title={g.title} count={`${g.members.length} tokens`}>
          <ul className="grid grid-cols-1 gap-x-column gap-y-3 sm:grid-cols-2">
            {g.members.map((n) => (
              <li key={n} className="flex items-start gap-3">
                <span className="flex shrink-0 gap-1">
                  <Swatch name={n} theme="light" />
                  <Swatch name={n} theme="dark" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-ui text-ink">{n}</span>
                  <span className="text-caption text-pretty text-ink-muted">{colorTokens[n].note}</span>
                </span>
              </li>
            ))}
          </ul>
        </Sub>
      ))}
      <ContrastTable />
    </div>
  );
}

function ContrastTable() {
  const light = contrast("light");
  const dark = contrast("dark");
  const key = (r: Result) => `${r.fg}|${r.bg}|${r.kind}`;
  const keys = [...new Set([...light, ...dark].map(key))];
  const at = (rs: Result[], k: string) => rs.find((r) => key(r) === k);
  const cell = (r: Result | undefined) =>
    r ? `${r.ratio.toFixed(2)}:1 · Lc ${Math.abs(r.lc).toFixed(0)}${r.pass === null ? "" : r.pass ? "" : " · fails"}` : "not used";
  const failing = [...light, ...dark].filter((r) => r.pass === false).length;
  return (
    <Sub id="color-contrast" title="Contrast" count={`${keys.length} pairs, ${failing} failing`}>
      <Note>
        Every pair palette.ts checks, in both themes: WCAG ratio and APCA Lc. Body text needs {NEED.text.ratio}:1 and Lc {NEED.text.lc};
        large text {NEED.large.ratio}:1 and Lc {NEED.large.lc}; edges, icons and rings {NEED.ui.ratio}:1 and Lc {NEED.ui.lc}. Decorative
        pairs are reported, not required. npm run test:color fails on any miss.
      </Note>
      <div className="overflow-x-auto">
        <table className="w-max border-collapse text-ui">
          <thead>
            <tr className="hairline text-start">
              {["Foreground on background", "Kind", "Light", "Dark"].map((h) => (
                <th key={h} scope="col" className="py-2 pe-6 text-start text-label text-ink-muted">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => {
              const [fg, bg, kind] = k.split("|");
              return (
                <tr key={k} className="hairline">
                  <th scope="row" className="py-2 pe-6 text-start text-ui text-ink">
                    {fg} on {bg}
                  </th>
                  <td className="py-2 pe-6 text-ink-muted">{kind}</td>
                  <td className="py-2 pe-6 nums-tabular">{cell(at(light, k))}</td>
                  <td className="py-2 pe-6 nums-tabular">{cell(at(dark, k))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Sub>
  );
}

// ---- Type ----

// Each role's utility, written out so Tailwind generates it, and its face.
const TYPE_CLASS: Record<string, string> = {
  display: "font-heading text-display",
  heading: "font-heading text-heading",
  lede: "text-lede",
  body: "text-body",
  ui: "text-ui",
  failure: "text-failure text-error",
  "field-label": "text-field-label",
  button: "text-button",
  caption: "text-caption",
  note: "text-note",
  label: "text-label",
  "label-strong": "text-label-strong",
  numeral: "text-numeral nums-tabular",
  wordmark: "font-heading text-wordmark",
};
const SAMPLE: Record<string, string> = {
  display: "What does this chart say?",
  heading: "Daily ferry riders, 2019 to mid-2025",
  numeral: "1 2 3 A B C",
  note: "Charts can mislead in small ways, like a truncated axis or a missing unit.",
  wordmark: "ChartReader",
};

export const typeIntro = (
  <>
      Three faces: Stack Sans Headline for headlines, titles and the wordmark (font-heading); Stack Sans Text for everything else
      (font-body); Chivo Mono for overlines only. No serif. Each role sets size, line height, tracking and weight together, from
      globals.css; display grows with the window.
  </>
);

export function TypeSection() {
  const roles = typeRoles();
  return (
    <div className="flex flex-col gap-block">
      <ul className="flex flex-col">
        {roles.map((r) => (
          <li key={r.name} className="hairline flex flex-col gap-2 py-4 first:pt-0 reading:flex-row reading:items-baseline reading:gap-column">
            <span className="flex w-full shrink-0 flex-col gap-1 reading:w-1/3">
              <span className="text-ui text-ink">text-{r.name}</span>
              <span className="text-caption text-ink-muted nums-tabular">
                {r.size} · {r.lineHeight} · {r.tracking} · {r.weight}
              </span>
              {r.note ? <span className="text-caption text-pretty text-ink-muted">{r.note.replace(new RegExp(`^${r.name}:\\s*`), "")}</span> : null}
            </span>
            <span className="min-w-0 text-ink">
              {r.name === "overline" ? (
                <Overline>Dual-axis bar chart · 2019 to mid-2025</Overline>
              ) : (
                <span className={TYPE_CLASS[r.name] ?? "text-body"}>{SAMPLE[r.name] ?? "Ferry riders rose 26% from 2023 to 2025."}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---- Space ----

const cssVar = (kind: string, name: string) => `var(--${kind}-${name.replace(".", "\\.")})`;

export const spaceIntro = (
  <>
      A 4px scale, then names for each job (gutter, block, section…), all from globals.css. Tailwind&apos;s own scale is cleared, so
      a spacing class that isn&apos;t one of these generates nothing.
  </>
);

export function SpaceSection() {
  const all = tokens("spacing");
  const scale = all.filter((t) => /^[0-9.]+$/.test(t.name));
  const named = all.filter((t) => !/^[0-9.]+$/.test(t.name));
  const widths = tokens("container");
  const row = (t: { name: string; value: string; note: string }, kind: string, bar: boolean) => (
    <li key={t.name} className="hairline flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:gap-6">
      <span className="w-full shrink-0 text-ui text-ink sm:w-1/4">
        {kind}-{t.name}
      </span>
      {bar ? <span className="block h-2 shrink-0 bg-on-primary" style={{ width: cssVar(kind, t.name) }} /> : null}
      <span className="text-caption text-pretty text-ink-muted">
        {t.value}
        {t.note ? ` · ${t.note}` : ""}
      </span>
    </li>
  );
  return (
    <div className="flex flex-col gap-block">
      <Sub id="space-scale" title="Scale" count={`${scale.length} steps`}>
        <ul className="flex flex-col">{scale.map((t) => row(t, "spacing", true))}</ul>
      </Sub>
      <Sub id="space-named" title="By job" count={`${named.length} tokens`}>
        <ul className="flex flex-col">{named.map((t) => row(t, "spacing", false))}</ul>
      </Sub>
      <Sub id="space-widths" title="Widths" count={`${widths.length} tokens`}>
        <ul className="flex flex-col">{widths.map((t) => row(t, "container", false))}</ul>
      </Sub>
    </div>
  );
}

// ---- Surfaces ----

export const surfacesIntro = (
  <>
      No containers and nothing elevated: no card fills, no shadows (Tailwind&apos;s shadows are cleared). Space separates sections; a
      hairline (line) sits under a section header, between list items and on top of the action bar. Floating pills have a 1px
      ring (nav-edge) and no shadow; the drop box is the one dashed edge. The chart image has its own edge (chart-edge; line on a
      dark chart).
  </>
);

export function SurfacesSection() {
  const radii = tokens("radius");
  return (
    <div className="flex flex-col gap-block">
      <Sub id="surfaces-radii" title="Radii" count={`${radii.length} tokens`}>
        <ul className="grid grid-cols-1 gap-x-column gap-y-4 sm:grid-cols-2">
          {radii.map((t) => (
            <li key={t.name} className="flex items-center gap-4">
              <span className="block h-12 w-16 shrink-0 border border-line bg-primary" style={{ borderRadius: cssVar("radius", t.name) }} />
              <span className="flex min-w-0 flex-col">
                <span className="text-ui text-ink">rounded-{t.name}</span>
                <span className="text-caption text-pretty text-ink-muted">
                  {t.value}
                  {t.note ? ` · ${t.note}` : ""}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Sub>
      <Sub id="surfaces-edges" title="Edges" count="4 kinds">
        <ul className="grid grid-cols-1 gap-x-column gap-y-4 sm:grid-cols-2">
          <li className="flex flex-col gap-2">
            <span className="hairline block w-full pb-2 text-ui text-ink">hairline</span>
            <span className="text-caption text-ink-muted">line, 1px: under section headers and list items</span>
          </li>
          <li className="flex flex-col gap-2">
            <span className="block rounded-nav border border-nav-edge px-4 py-2 text-ui text-ink">nav-edge</span>
            <span className="text-caption text-ink-muted">a floating pill&apos;s 1px ring: black at 5%, white at 10% in dark</span>
          </li>
          <li className="flex flex-col gap-2">
            <span className="block rounded-input border border-control-edge px-4 py-2 text-ui text-ink">control-edge</span>
            <span className="text-caption text-ink-muted">an input&apos;s edge</span>
          </li>
          <li className="flex flex-col gap-2">
            <span className="block rounded-input border border-dashed border-line px-4 py-2 text-ui text-ink">dashed line</span>
            <span className="text-caption text-ink-muted">the paste screen&apos;s drop box, the one boxed area</span>
          </li>
        </ul>
      </Sub>
    </div>
  );
}

// ---- Icons ----

export const iconsIntro =
  "The site's icon and share image, as the browser and a share card get them. The icon is Adi's mark, Even rise (design/brand): a circle and two bars rising on one baseline, on a tile with 60% corner smoothing for tabs. On an iOS home screen it's his lit app icon (1024 × 1024), with its corners filled, since iOS rounds it itself. One version for light and dark tabs.";

// The sizes a tab and a home screen show, drawn from the files Next serves (src/app). next/image
// with unoptimized: they're shown as they are, not resized by the image service.
const TAB_SIZES = [16, 32, 48] as const;

function IconTile({ src, size, label }: { src: string; size: number; label: string }) {
  return (
    <li className="flex flex-col items-start gap-2">
      <Image src={src} width={size} height={size} alt="" unoptimized />
      <span className="text-caption text-ink-muted">{label}</span>
    </li>
  );
}

export function IconsSection() {
  return (
    <div className="flex flex-col gap-block">
      <Sub id="icons-tab" title="In a tab" count="icon.svg, favicon.ico">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {(["light", "dark"] as const).map((theme) => (
            <div key={theme} data-theme={theme} className="flex flex-col gap-4 rounded-chart bg-page p-4">
              <Overline>{theme}</Overline>
              <ul className="flex flex-wrap items-end gap-6">
                {TAB_SIZES.map((s) => (
                  <IconTile key={`svg-${s}`} src="/icon.svg" size={s} label={`icon.svg, ${s}`} />
                ))}
                {TAB_SIZES.slice(0, 2).map((s) => (
                  <IconTile key={`ico-${s}`} src="/favicon.ico" size={s} label={`favicon.ico, ${s}`} />
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Note>
          Sizes in CSS pixels. On an 80 grid: the tile ChartReader&apos;s blue, a top-to-bottom gradient from #3b7bb7 (oklch 0.569 0.114 249)
          to #195e98 (oklch 0.471 0.115 249), corner radius 15 with 60% smoothing; a circle and the middle bar #7ba9d8 (oklch 0.720 0.085 250);
          the tall bar #e5f2ff (oklch 0.955 0.022 248). Lighter than the first #09426f tile, which Safari put a plate behind in a dark tab bar
          (2026-12-03). Each shape is 13.6 wide; the heights rise
          13.6, 20.4, 30.6; the bars are 3.4 apart (radius 3.4, 60% smoothing), the circle 2.8 from the middle bar, optically matched, with 2%
          overshoot; the group is centered on the tile.
        </Note>
      </Sub>
      <Sub id="icons-touch" title="On a home screen" count="apple-icon.png, 180 × 180">
        <ul className="flex flex-wrap items-end gap-6">
          <IconTile src="/apple-icon.png" size={180} label="apple-icon.png, full bleed: iOS rounds it" />
        </ul>
      </Sub>
      <Sub id="icons-share" title="Share image" count="opengraph-image.png, 1200 × 630">
        <Image src="/opengraph-image.png" width={1200} height={630} alt={SHARE_ALT} unoptimized className="h-auto w-full max-w-chart rounded-chart" />
        <Note>Alt text: {SHARE_ALT}</Note>
      </Sub>
    </div>
  );
}

const SHARE_ALT =
  "ChartReader reading a BLS labor productivity chart: a headline and subheading beside the chart with numbered marks, and the reading's claims and limits below.";
