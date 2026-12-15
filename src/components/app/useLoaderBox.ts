"use client";
// Where a sample's Loader sits on a phone (Adi, 2026-12-15, docs/decisions/reading.md, "The
// Loader on a phone"): centered in the space between the header row's foot and the bottom of
// what the reader can see, not on the dynamic viewport's middle.
//
// Why: on iOS 26 Safari the page runs under the floating toolbar, but 100dvh stops partway down
// behind it, so the Loader centered on h-dvh sat about 50pt above the screen's middle (Adi's
// screenshot: header foot ~116pt, toolbar top 814pt, screen 956pt). Of three middles compared on
// the workbench (the whole screen; status bar → toolbar; header → toolbar) he picked header →
// toolbar.
//
// The toolbar can't be measured, so on an iPhone in Safari 26 or later its top is taken as 142pt
// above the screen's foot (measured on Adi's phone); any other phone's browser ends the page at
// its own bars, so the bottom is the window's. Both ends hold still while the page scrolls back
// to the top and Safari's toolbar grows: the header's foot is taken on the page, and the
// toolbar's top from the screen. From 640px nothing changes: the Loader stays on
// the viewport's middle (h-dvh), as since 2026-11-26.
import { type CSSProperties, useLayoutEffect, useState } from "react";

const IOS_TOOLBAR = 142;
const PHONE = "(width < 40rem)";

function visibleBottom() {
  const ua = navigator.userAgent;
  const version = Number(/Version\/(\d+)/.exec(ua)?.[1] ?? 0);
  const iosSafari = /iPhone/.test(ua) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua) && version >= 26;
  return iosSafari ? Math.min(innerHeight, screen.height - IOS_TOOLBAR) : innerHeight;
}

/** The Loader layer's top and height on a phone; undefined keeps h-dvh. */
export function useLoaderBox(): CSSProperties | undefined {
  const [box, setBox] = useState<CSSProperties | undefined>(undefined);
  useLayoutEffect(() => {
    const phone = window.matchMedia(PHONE);
    const update = () => {
      if (!phone.matches) return setBox(undefined);
      // The header's foot on the page, not in the window: a sample is often tapped with the page
      // scrolled down, and the page only returns to the top as the Loader appears, so the
      // header's place in the window would put the Loader high for a moment, then move it
      // (Adi's screen recording, 2026-12-15).
      const header = document.querySelector("header")?.getBoundingClientRect();
      const top = Math.round(header ? header.bottom + window.scrollY : 0);
      const bottom = visibleBottom();
      setBox(bottom - top > 0 ? { top, height: bottom - top } : undefined);
    };
    update();
    phone.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      phone.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return box;
}
