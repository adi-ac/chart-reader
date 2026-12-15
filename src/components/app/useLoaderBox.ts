"use client";
// Where a sample's Loader sits on a phone (Adi, 2026-12-15, docs/decisions/reading.md, "The
// Loader on a phone"): centered in the space between the header row's foot and the bottom of
// what the reader can see, not on the dynamic viewport's middle.
//
// Why: on iOS 26 Safari the page runs under the floating toolbar, but 100dvh stops partway down
// behind it, so the Loader centered on h-dvh sat about 50pt above the screen's middle (Adi's
// screenshot). Of three middles compared on the workbench (the whole screen; status bar →
// toolbar; header → toolbar) he picked header → toolbar.
//
// Nothing here is measured from the page, so nothing moves while it settles: a sample is often
// tapped with the page scrolled down, and as the Loader appears the page returns to the top and
// Safari's toolbar grows, which moved a measured Loader for a few frames (Adi's two screen
// recordings, 2026-12-15). The top is the header row's foot from its tokens (nav-top +
// nav-height). The bottom: on an iPhone in Safari 26 or later, the toolbar's top, taken as 142pt
// above the screen's foot (a page can't measure the toolbar; measured on Adi's phone), fixed
// once; in any other phone browser, which ends the page at its own bars, 100dvh. From 640px
// nothing changes: the Loader stays on the viewport's middle (h-dvh), as since 2026-11-26.
import { type CSSProperties, useLayoutEffect, useState } from "react";

const IOS_TOOLBAR = 142;
const PHONE = "(width < 40rem)";
const HEADER = "(var(--spacing-nav-top) + var(--spacing-nav-height))";

function iosSafari26() {
  const ua = navigator.userAgent;
  const version = Number(/Version\/(\d+)/.exec(ua)?.[1] ?? 0);
  return /iPhone/.test(ua) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua) && version >= 26;
}

/** The Loader layer's top and height on a phone; undefined keeps h-dvh. */
export function useLoaderBox(): CSSProperties | undefined {
  const [box, setBox] = useState<CSSProperties | undefined>(undefined);
  useLayoutEffect(() => {
    const phone = window.matchMedia(PHONE);
    // The screen's height, read once: it doesn't change as the page scrolls or the toolbar grows.
    const bottom = iosSafari26() ? `${screen.height - IOS_TOOLBAR}px` : "100dvh";
    const update = () => setBox(phone.matches ? { top: `calc${HEADER}`, height: `calc(${bottom} - ${HEADER})` } : undefined);
    update();
    phone.addEventListener("change", update);
    return () => phone.removeEventListener("change", update);
  }, []);
  return box;
}
