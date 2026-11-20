// PROTOTYPE (2026-11-20): /proto/page-butter. The shared /test-screen copy (../_shared), with
// Confirmed, Unconfirmed and Waiting side by side, and this prototype's panel. See
// options.ts. Not linked, and noindex. Delete with the rest of src/app/proto/page-butter.
import type { Metadata } from "next";
import { ProtoPanel } from "../_shared/Panel";
import { panelScript } from "../_shared/script";
import { TestScreenCopy } from "../_shared/TestScreenCopy";
import { CONTROLS, PREFIX, TITLE, css } from "./options";

export const metadata: Metadata = {
  title: "Page and butter",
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
