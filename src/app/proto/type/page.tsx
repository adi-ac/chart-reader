// PROTOTYPE /proto/type — throwaway type-direction picker. Nothing outside this folder imports it.
// Delete the whole folder once a direction is chosen.
import type { Metadata } from "next";
import { Suspense } from "react";
import { fontVars } from "./fonts";
import { Harness } from "./harness";
import "./proto.css";

export const metadata: Metadata = {
  title: "Type directions (prototype)",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Harness fontVars={fontVars} />
    </Suspense>
  );
}
