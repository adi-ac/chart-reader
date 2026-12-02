// "/": ChartReader (PRODUCT.md). The paste screen with the Recreated samples, then the questions
// page and the reading (src/components/app). A pasted, dropped or chosen chart is read for real
// by POST /api/read when the server is configured; a sample reads its stored reading. The header
// row's wordmark links here; "Read another chart" on the reading comes back to the paste screen.
//
// Adi's workbench for the same screens, with its sample sets, picker and panel, is /proto/paste
// (not linked, noindex).
import type { Metadata } from "next";
import { PasteFlow } from "@/components/app/PasteFlow";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ViewToggle } from "@/components/app/ViewToggle";
import { NavBar } from "@/components/ui";
import { RECREATED_SAMPLES } from "@/samples";

const DESCRIPTION = "Reads charts you didn’t make: checks the numbers with you, then explains what the chart shows and what it can’t.";

export const metadata: Metadata = {
  title: { absolute: "ChartReader" },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "ChartReader", title: "ChartReader", description: DESCRIPTION },
  twitter: { card: "summary", title: "ChartReader", description: DESCRIPTION },
};

export default function Home() {
  return (
    <>
      <NavBar>
        <ViewToggle />
        <ThemeToggle />
      </NavBar>
      <PasteFlow samples={RECREATED_SAMPLES} />
    </>
  );
}
