import type { Metadata } from "next";
import "@fontsource-variable/special-gothic/wght.css";
import "@fontsource-variable/schibsted-grotesk/wght.css";
import "@fontsource-variable/schibsted-grotesk/wght-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChartReader",
  description:
    "Reads charts you didn't make: checks the numbers with you, then explains what the chart shows and what it can't.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
