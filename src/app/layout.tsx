import type { Metadata, Viewport } from "next";
import { applyThemeScript } from "@/components/theme/theme";
import { fontVariables } from "./fonts";
import "./globals.css";

const DESCRIPTION = "Reads charts you didn’t make: checks the numbers with you, then explains what the chart shows and what it can’t.";

// The app's address (Adi, 2026-11-28), so Open Graph and canonical URLs are absolute. A page's own
// title reads "<page> · ChartReader"; "/" is just "ChartReader".
//
// The site's icons and share card (Adi, 2026-12-02; docs/decisions/reading.md, "The site's icons
// and share metadata") are files beside this one, which Next turns into tags: icon.svg,
// favicon.ico and apple-icon.png (scripts/icons.mjs draws the last two from the first), and
// Adi's share image, opengraph-image.png (1200 × 630, sRGB; a P3 JPG until 2026-12-05), with its alt text in
// opengraph-image.alt.txt. Next uses the same image for the Twitter card (twitter:image), so
// there's no twitter-image file.
export const metadata: Metadata = {
  metadataBase: new URL("https://adi-chartreader.vercel.app"),
  title: { default: "ChartReader", template: "%s · ChartReader" },
  description: DESCRIPTION,
  openGraph: { type: "website", url: "/", siteName: "ChartReader", title: "ChartReader", description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: "ChartReader", description: DESCRIPTION },
};

// The browser's bar color: the page's own, light (#fcfcfd, oklch(0.991 0.001 286), since 2026-12-13) or dark (#0a0a0a,
// oklch(0.145 0 0), since 2026-12-05), by the device's setting. The theme switch's choice can't reach it: the meta
// tags follow prefers-color-scheme.
export const viewport: Viewport = {
  themeColor: [
    // design-lint-allow: theme-color takes a color, not a token: color-page in light mode
    { media: "(prefers-color-scheme: light)", color: "#fcfcfd" },
    // design-lint-allow: theme-color takes a color, not a token: color-page in dark mode
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the theme script sets data-theme on <html> before React loads.
    <html lang="en" className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Applies ?theme= or the stored choice before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: applyThemeScript }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
