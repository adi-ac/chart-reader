import type { Metadata } from "next";
import { applyThemeScript } from "@/components/theme/theme";
import { fontVariables } from "./fonts";
import "./globals.css";

// The app's address (Adi, 2026-11-28), so Open Graph and canonical URLs are absolute. A page's own
// title reads "<page> · ChartReader"; "/" is just "ChartReader".
export const metadata: Metadata = {
  metadataBase: new URL("https://adi-chartreader.vercel.app"),
  title: { default: "ChartReader", template: "%s · ChartReader" },
  description: "Reads charts you didn’t make: checks the numbers with you, then explains what the chart shows and what it can’t.",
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
