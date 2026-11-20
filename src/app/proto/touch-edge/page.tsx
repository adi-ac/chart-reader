// PROTOTYPE (2026-11-20): /proto/touch-edge. The ferry (a copy of /test-screen, ../_shared)
// with the touch-edge panel. See options.ts. Not linked, and noindex. Delete src/app/proto.
import type { Metadata } from "next";
import { panelScript } from "../_shared/script";
import { TestScreenCopy } from "../_shared/TestScreenCopy";
import { CONTROLS, PREFIX, SWITCHES, css } from "./options";
import { TouchEdgePanel } from "./TouchEdgePanel";

export const metadata: Metadata = {
  title: "Touch edge",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <TestScreenCopy
      head={
        <>
          <script dangerouslySetInnerHTML={{ __html: panelScript(PREFIX, CONTROLS, SWITCHES.map((s) => s.id)) }} />
          <style dangerouslySetInnerHTML={{ __html: css() }} />
        </>
      }
      panel={<TouchEdgePanel />}
    />
  );
}
