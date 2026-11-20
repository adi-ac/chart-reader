// PROTOTYPE (2026-11-20): /proto/desktop-edge. The ferry (a copy of /test-screen, ../_shared)
// with the desktop-edge panel. See options.ts. Not linked, and noindex. Delete src/app/proto.
import type { Metadata } from "next";
import { ProtoPanel } from "../_shared/Panel";
import { panelScript } from "../_shared/script";
import { TestScreenCopy } from "../_shared/TestScreenCopy";
import { CONTROLS, PREFIX, TITLE, css } from "./options";

export const metadata: Metadata = {
  title: "Desktop edge",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <TestScreenCopy
      head={
        <>
          <script dangerouslySetInnerHTML={{ __html: panelScript(PREFIX, CONTROLS) }} />
          <style dangerouslySetInnerHTML={{ __html: css() }} />
        </>
      }
      panel={<ProtoPanel title={TITLE} prefix={PREFIX} controls={CONTROLS} />}
    />
  );
}
