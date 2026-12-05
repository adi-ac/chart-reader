// /system: ChartReader's design system on one page (2026-11-29, replacing /components), laid out
// after Triage Desk's /system (adi-ac/triage-desk, app/system): a header, a row of section
// links, then one section each, its source named beside its title. ChartReader's sections:
// Principles (DESIGN.md), Color (palette.ts: every token light and dark, and every contrast
// pair), Type, Space and Surfaces (globals.css), Statuses and marks (where Triage Desk has its
// trust signals), Components (src/components/ui: every component in every variant and
// state) and Icons (the site's icon, touch icon and share image, from src/app). Everything is the app's own tokens and components; the token sections read the
// source at build time (source.ts). The header row is the real NavBar with the theme switch.
// Not linked from the app, and noindex.
import type { Metadata } from "next";
import type { ComponentType, ReactNode } from "react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Link, NavBar } from "@/components/ui";
import { ComponentsSection, StatusSection } from "./ComponentsSection";
import {
  ColorSection,
  IconsSection,
  PrinciplesSection,
  SpaceSection,
  SurfacesSection,
  TypeSection,
  colorIntro,
  iconsIntro,
  spaceIntro,
  surfacesIntro,
  typeIntro,
} from "./sections";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

type Section = { id: string; title: string; files: string; intro?: ReactNode; Body: ComponentType };

const SECTIONS: Section[] = [
  { id: "principles", title: "Principles", files: "DESIGN.md", Body: PrinciplesSection },
  { id: "color", title: "Color", files: "src/lib/color/palette.ts → globals.css", intro: colorIntro, Body: ColorSection },
  { id: "type", title: "Type", files: "globals.css, src/app/fonts", intro: typeIntro, Body: TypeSection },
  { id: "space", title: "Space", files: "globals.css", intro: spaceIntro, Body: SpaceSection },
  { id: "surfaces", title: "Surfaces", files: "globals.css", intro: surfacesIntro, Body: SurfacesSection },
  { id: "statuses", title: "Statuses and marks", files: "src/components/ui", Body: StatusSection },
  { id: "components", title: "Components", files: "src/components/ui", Body: ComponentsSection },
  { id: "icons", title: "Icons", files: "src/app: icon.svg, favicon.ico, apple-icon.png, opengraph-image.png", intro: iconsIntro, Body: IconsSection },
];

export default function SystemPage() {
  return (
    <>
      <NavBar>
        <ThemeToggle />
      </NavBar>
      <main className="mx-auto flex w-full max-w-page flex-col px-gutter pb-section">
        {/* The page starts with its h1 at page-start under the header row, as the app's screens start
            their first content: 24px, 48px from side (Adi, 2026-11-29: no "Review page" overline). */}
        <header className="flex flex-col gap-stack pt-page-start pb-block">
          <h1 className="font-heading text-display">Design system</h1>
          <p className="max-w-lede text-lede text-pretty text-ink-muted">
            Every token and component ChartReader uses, read from its source. The switch in the header sets this page&apos;s theme;
            colors also show light and dark side by side. The rules are in DESIGN.md; the reasons, in docs/decisions.
          </p>
          <nav aria-label="Sections" className="flex flex-wrap gap-x-6 gap-y-2 text-ui">
            {SECTIONS.map((s) => (
              <Link key={s.id} href={`#${s.id}`}>
                {s.title}
              </Link>
            ))}
          </nav>
        </header>
        <div className="flex flex-col gap-section">
          {/* The one section layout: the title, 4px, its source; 12px, the intro if it has one; then
              24px to the first content (Adi, 2026-11-29: from 48 and 48). Sections stay 64px apart
              (gap-section). */}
          {SECTIONS.map(({ id, title, files, intro, Body }) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-6 flex-col">
              <div className="flex flex-col gap-1">
                <h2 id={`${id}-title`} className="font-heading text-heading text-ink">
                  {title}
                </h2>
                <p className="text-caption text-ink-muted">{files}</p>
              </div>
              {intro ? <p className="mt-3 max-w-lede text-caption text-pretty text-ink-muted">{intro}</p> : null}
              <div className="mt-6 min-w-0">
                <Body />
              </div>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
