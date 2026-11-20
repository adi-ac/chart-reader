// PROTOTYPE (2026-11-20): /proto/page-butter/components. /components, unchanged (the real page,
// imported), with this prototype's panel. Delete with the rest of src/app/proto/page-butter.
import type { Metadata } from "next";
import ComponentsPage from "@/app/components/page";
import { ProtoPanel } from "../../_shared/Panel";
import { panelScript } from "../../_shared/script";
import { CONTROLS, PREFIX, TITLE, css } from "../options";
import "../../_shared/panel.css";

export const metadata: Metadata = {
  title: "Page and butter: components",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: panelScript(PREFIX, CONTROLS) }} />
      <style dangerouslySetInnerHTML={{ __html: css() }} />
      <ComponentsPage />
      <div className="proto-panel-room" aria-hidden="true" />
      <ProtoPanel title={TITLE} prefix={PREFIX} controls={CONTROLS} />
    </>
  );
}
