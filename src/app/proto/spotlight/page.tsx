// PROTOTYPE (2026-11-22): /proto/spotlight, three directions for the spotlight question on
// the ferry (gaps.md item 12). Not linked, and noindex. Built from the design system's
// components and tokens; the few values the system doesn't have yet are PROPOSED tokens in
// proto.css. Delete src/app/proto once a direction is picked.
import type { Metadata } from "next";
import chart from "@/app/components/sample-chart.svg";
import { Harness } from "./Harness";

export const metadata: Metadata = {
  title: "Spotlight",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Harness image={chart} />;
}
