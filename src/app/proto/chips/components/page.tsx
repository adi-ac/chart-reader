// PROTOTYPE (2026-11-19): /proto/chips/components. /components, unchanged (the real page,
// imported), with the /proto/chips panel, for every chip. Delete with the rest of
// src/app/proto/chips.
import type { Metadata } from "next";
import ComponentsPage from "@/app/components/page";
import { ATTRS, CONTROLS, WAITING, chipsCss, chipsScript, contrastTable } from "../options";
import { ChipsPanel } from "../Panel";
import "../chips.css";

export const metadata: Metadata = {
  title: "Chip share: components",
  robots: { index: false, follow: false },
};

export default function ChipsComponents() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: chipsScript() }} />
      <style dangerouslySetInnerHTML={{ __html: chipsCss() }} />
      <ComponentsPage />
      <div className="proto-panel-room" aria-hidden="true" />
      <ChipsPanel
        controls={CONTROLS}
        attrs={ATTRS}
        waiting={WAITING}
        contrast={{ confirmed: contrastTable("confirmed"), unconfirmed: contrastTable("unconfirmed") }}
      />
    </>
  );
}
