// PROTOTYPE /proto/color — throwaway color-direction picker. Nothing outside this folder imports it.
// Delete the whole folder once a direction is chosen.
import type { Metadata } from "next";
import { Suspense } from "react";
import { themeCss } from "./directions";
import { Harness } from "./harness";
import "./proto.css";

export const metadata: Metadata = {
  title: "Color directions (prototype)",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <style>{themeCss()}</style>
      <Suspense fallback={null}>
        <Harness />
      </Suspense>
    </>
  );
}
