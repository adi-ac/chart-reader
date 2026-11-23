"use client";
// /components: ChartSpotlight on the sample chart, live. The two regions are the ferry's
// questions' (../test-screen/ferry-reading.ts): the right axis's ticks, then its lowest label.
// The button moves the spotlight between them, so the glide shows (instant under reduced
// motion), and can take it away.
import { useState } from "react";
import { Button, ChartFigure, ChartSpotlight } from "@/components/ui";
import { ferryReading } from "../test-screen/ferry-reading";
import chart from "./sample-chart.svg";

const regions = [...ferryReading.questions.map((q) => q.spotlight), null];
const names = ["the right axis's ticks", "its lowest label, 2.00", "none"];

export function SpotlightDemo() {
  const [i, setI] = useState(0);
  return (
    <div className="flex max-w-chart flex-col items-start gap-4">
      <ChartFigure image={chart} alt="A sample dual-axis bar chart, with a spotlight on one of its regions." caption={`Spotlight: ${names[i]}`}>
        <ChartSpotlight region={regions[i]} />
      </ChartFigure>
      <Button variant="secondary" onClick={() => setI((n) => (n + 1) % regions.length)}>
        {i === regions.length - 1 ? "Show the spotlight" : "Move the spotlight"}
      </Button>
    </div>
  );
}
