// PROTOTYPE (2026-11-19): /proto/icons/components. /components, unchanged (the real page,
// imported), with the /proto/icons panel, for every chip. Delete with the rest of
// src/app/proto/icons.
import type { Metadata } from "next";
import ComponentsPage from "@/app/components/page";
import { ATTRS, CONTROLS, WAITING_ICON, iconsCss, iconsScript } from "../options";
import { IconsPanel } from "../Panel";
import "../icons.css";

export const metadata: Metadata = {
  title: "Icon lightness: components",
  robots: { index: false, follow: false },
};

export default function IconsComponents() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: iconsScript() }} />
      <style dangerouslySetInnerHTML={{ __html: iconsCss() }} />
      <ComponentsPage />
      <div className="proto-panel-room" aria-hidden="true" />
      <IconsPanel controls={CONTROLS} attrs={ATTRS} waitingIcon={WAITING_ICON} />
    </>
  );
}
