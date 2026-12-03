"use client";
// The harness for /proto/paste, Adi's workbench (2026-11-23; since 2026-11-28 around the app's own
// PasteFlow). The set switcher (sets.css; its look is chrome, not a decision) at the bottom left,
// since the panel takes the bottom right. 1-4 or ←/→ switch sets, R starts the current one over;
// ?v= keeps the pick. The panel (panel.css) holds how long the read takes, a state to hold the screen in, a touch
// preview, and samples to paste.
import { useEffect, useRef, useState } from "react";
import { NavBar } from "@/components/ui";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ViewToggle } from "@/components/app/ViewToggle";
import { type WalkthroughLayout, setWalkthroughLayout, useReadingView } from "@/components/app/readingView";
import { DEFAULT_SETTINGS, type Freeze, PasteFlow, type PasteNote, type Sample, type Settings, sampleFile } from "@/components/app/PasteFlow";
import { READ_ESTIMATE_MS } from "@/lib/paste/countdown";
import { type Verdict, judgeClipboard, judgeFile } from "@/lib/paste/intake";
import "./sets.css";
import "./panel.css";

// One direction, Samples (Adi's pick, 2026-11-23), with three sets of nine (2026-11-26): the drawn
// charts with invented data (drawn/SPEC.md), the real charts as their sources published them
// (samples/README.md), and the same nine redrawn in one frame (recreated/README.md). Statement
// and Slot were removed the same day; git history keeps them.
type SampleSet = "drawn" | "real" | "recreated" | "failures";
const VARIANTS: { name: string; set: SampleSet }[] = [
  { name: "Samples", set: "drawn" },
  { name: "Real samples", set: "real" },
  { name: "Recreated", set: "recreated" },
  // A chart for each failure path (2026-11-27, failures/README.md); each comes back to the drop
  // box as its rejection (failure.ts).
  { name: "Failures", set: "failures" },
];
// Recreated is the set going ahead (Adi, 2026-11-26): it's the default with no ?v= (or an old
// or unknown one). Samples and Real samples stay in the switcher for now.
const DEFAULT_VARIANT = 2;

// The set switcher: one button per sample set and Again, which starts the current set over.
// Keys: 1 to 4 pick a set, the left and right arrows step through them, and R starts over. They're
// ignored while typing in a field, inside a group that uses the arrows itself (the questions page's
// choices), or with a modifier held.
function SetSwitcher({ current, onSelect, onAgain }: { current: number; onSelect: (i: number) => void; onAgain: () => void }) {
  useEffect(() => {
    const count = VARIANTS.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const at = e.target instanceof HTMLElement ? e.target : null;
      if (at && (at.isContentEditable || at.closest("input, textarea, select, [role=group]"))) return;
      if (e.key === "r" || e.key === "R") return onAgain();
      if (e.key === "ArrowRight") return onSelect((current + 1) % count);
      if (e.key === "ArrowLeft") return onSelect((current + count - 1) % count);
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= count) onSelect(n - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [current, onSelect, onAgain]);

  return (
    <nav className="wb-sets" aria-label="Sample sets">
      {VARIANTS.map((v, i) => (
        <button key={v.name} type="button" aria-pressed={i === current} onClick={() => onSelect(i)}>
          {v.name}
        </button>
      ))}
      <button type="button" className="wb-sets-again" aria-label="Start over (R)" onClick={onAgain}>
        Again
      </button>
    </nav>
  );
}

// ---- The panel ----

type Option<T> = { value: T; label: string };
const READ: Option<number>[] = [
  { value: 3000, label: "3s" },
  { value: 4500, label: "4.5s" },
  { value: 6000, label: "6s" },
  { value: 12000, label: "12s" },
];
const FREEZE: Option<Freeze>[] = [
  { value: "live", label: "Live" },
  { value: "drag", label: "Drag" },
  { value: "drag-reject", label: "Drag PDF" },
  { value: "rejected", label: "Rejected" },
  { value: "reading", label: "Reading" },
];
// How a sample's stored reading is played (2026-11-28, docs/decisions/reading.md, "Where a read's
// time goes"): Quick, over the read length below; Today, at a real read's pace (about 50 s for
// BLS productivity); 40, 60 or 90 s, a simulated real read that ends early, on the estimate or
// late (2026-11-29). All but Quick go through the real read's loader, with its countdown, and
// show the whole reading at the end. Streamed was dropped (Adi, 2026-11-29).
const WAIT: Option<Settings["wait"]>[] = [
  { value: "quick", label: "Quick" },
  { value: "today", label: "Today" },
  { value: "40", label: "40 s" },
  { value: "60", label: "60 s" },
  { value: "90", label: "90 s" },
];
const TOUCH: Option<Settings["touch"]>[] = [
  { value: "auto", label: "Auto" },
  { value: "on", label: "Phone" },
];

// The Walkthrough's desktop layout, from 1024px (Adi, 2026-12-03; readingView.ts).
const WLAYOUT: Option<WalkthroughLayout>[] = [
  { value: "center", label: "Centered" },
  { value: "top", label: "Top" },
  { value: "side", label: "Side by side" },
  { value: "beside", label: "Claim beside chart" },
];
const WLAYOUT_NOTE: Record<WalkthroughLayout, string> = {
  center: "Today's: the header, chart and claim in one column, centered between the header row and the bar.",
  top: "Today's column, from the top: it starts under the header row where the reading does.",
  side: "The reading's two columns: the header and the claim on the left, the chart on the right, where the reading has it.",
  beside: "The header on top, then the chart on the left with the claim beside it.",
};

function Seg<T extends string | number>({
  label,
  options,
  value,
  onChange,
  readout,
}: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  readout?: string;
}) {
  return (
    <div className="proto-panel-row">
      <div className="proto-panel-rowhead">
        <span>{label}</span>
      </div>
      <div className="proto-panel-seg proto-panel-seg-wide" role="group" aria-label={label}>
        {options.map((o) => (
          <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
      {readout ? <div className="proto-panel-line">{readout}</div> : null}
    </div>
  );
}

const pick = <T,>(options: Option<T>[], raw: string | null, fallback: T) =>
  options.find((o) => String(o.value) === raw)?.value ?? fallback;

function setParam(name: string, value: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(name, value);
  window.history.replaceState(window.history.state, "", url);
}

const DEFAULTS: Settings = DEFAULT_SETTINGS;

// The ferry, then each set's nine in grid order (page.tsx).
export function Harness({ ferry, sets }: { ferry: Sample; sets: Record<SampleSet, Sample[]> }) {
  const [current, setCurrent] = useState(DEFAULT_VARIANT);
  const [nonce, setNonce] = useState(0);
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<PasteNote | null>(null);
  // The switcher's entry says which nine.
  const sampleSet = VARIANTS[current].set;
  const grid = sets[sampleSet];
  const samples = [ferry, ...grid];
  const pasteRef = useRef<((v: Verdict, sampleId?: string) => void) | null>(null);
  const { walkthroughLayout } = useReadingView();

  // From the URL after mount: ?v= picks the direction; the panel's picks are kept too.
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const v = parseInt(p.get("v") ?? "", 10);
    /* eslint-disable react-hooks/set-state-in-effect */
    if (v >= 1 && v <= VARIANTS.length) setCurrent(v - 1);
    setSettings({
      readMs: pick(READ, p.get("read"), DEFAULTS.readMs),
      freeze: pick(FREEZE, p.get("show"), DEFAULTS.freeze),
      touch: pick(TOUCH, p.get("touch"), DEFAULTS.touch),
      wait: pick(WAIT, p.get("wait"), DEFAULTS.wait),
    });
    setWalkthroughLayout(pick(WLAYOUT, p.get("wlayout"), "center"));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const restart = () => {
    setNonce((n) => n + 1);
    setNote(null);
    window.scrollTo({ top: 0 });
  };
  const select = (i: number) => {
    setCurrent(i);
    setParam("v", String(i + 1));
    restart();
  };
  const set = <K extends keyof Settings>(k: K, param: string, v: Settings[K]) => {
    setSettings((s) => ({ ...s, [k]: v }));
    setParam(param, String(v));
    // Only what changes the flow starts it over; the look changes in place.
    if (k === "readMs" || k === "freeze" || k === "touch" || k === "wait") restart();
  };

  const pasteSample = async (s: Sample) => pasteRef.current?.({ ok: true, file: await sampleFile(s) }, s.id);
  const pasteBad = (kind: "pdf" | "text" | "heic") => {
    const file =
      kind === "pdf"
        ? new File(["%PDF-1.4"], "q3-board-deck.pdf", { type: "application/pdf" })
        : new File([""], "IMG_2041.HEIC", { type: "image/heic" });
    // A text paste: a clipboard with only text on it, the path a real one takes.
    const text = new DataTransfer();
    text.setData("text/plain", "Q3 revenue");
    pasteRef.current?.(kind === "text" ? judgeClipboard(text) : judgeFile(file));
  };

  const noteText = note
    ? `Last paste: ${note.width} × ${note.height}. ${
        note.live
          ? "Read for real by the API (counts toward the 5 a day and the month’s cap)."
          : note.matched
          ? `Read as the stored “${samples.find((s) => s.id === note.matched)?.name}” reading.`
          : `No stored reading has that size, so it’s read as the ferry: the spotlight and marks won’t line up.`
      }`
    : "Paste or drop any image, or a sample. With real reads on (a key and a store on the server), a pasted image is read by the API; without, images the size of a sample get its reading.";

  return (
    <>
      <NavBar>
        <ViewToggle />
        <ThemeToggle />
      </NavBar>
      <PasteFlow
        key={`${current}-${nonce}`}
        samples={grid}
        // Only the real charts have sources, and logos.
        logos={sampleSet === "real" || sampleSet === "recreated"}
        standIn={ferry}
        settings={settings}
        pasteRef={pasteRef}
        onPasted={setNote}
      />
      <div className="proto-panel-room" data-open={open || undefined} aria-hidden="true" />
      <SetSwitcher current={current} onSelect={select} onAgain={restart} />
      <aside className="proto-panel" data-open={open || undefined} aria-label="Paste prototype controls">
        <div className="proto-panel-head">
          <button type="button" className="proto-panel-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            Paste
          </button>
          <button type="button" className="proto-panel-copy" onClick={restart}>
            Start over
          </button>
        </div>
        <div className="proto-panel-body">
          <Seg
            label="Wait"
            options={WAIT}
            value={settings.wait}
            onChange={(v) => set("wait", "wait", v)}
            readout={
              settings.wait === "quick"
                ? "A sample reads in the time below, as on “/”."
                : settings.wait === "today"
                  ? "A sample takes as long as its real read did (about 93 tokens a second), through the real read's loader and countdown."
                  : `A simulated real read of ${settings.wait} seconds, through the real read's loader and countdown (estimate ${READ_ESTIMATE_MS / 1000} s).`
            }
          />
          <Seg label="The read takes" options={READ} value={settings.readMs} onChange={(v) => set("readMs", "read", v)} />
          <Seg label="Hold the screen at" options={FREEZE} value={settings.freeze} onChange={(v) => set("freeze", "show", v)} />
          <Seg label="Pointer" options={TOUCH} value={settings.touch} onChange={(v) => set("touch", "touch", v)} />
          <Seg
            label="Walkthrough on desktop"
            options={WLAYOUT}
            value={walkthroughLayout}
            onChange={(v) => {
              setWalkthroughLayout(v);
              setParam("wlayout", v);
            }}
            readout={`${WLAYOUT_NOTE[walkthroughLayout]} Desktop only (1024 pixels and wider); phones and tablets are the same in all four.`}
          />
          <div className="proto-panel-row">
            <div className="proto-panel-rowhead">
              <span>Paste a sample</span>
            </div>
            <div className="proto-panel-chips">
              {samples.map((s) => (
                <button key={s.id} type="button" onClick={() => void pasteSample(s)}>
                  {s.name} · {s.note}
                </button>
              ))}
              <button type="button" onClick={() => pasteBad("pdf")}>
                PDF
              </button>
              <button type="button" onClick={() => pasteBad("heic")}>
                HEIC
              </button>
              <button type="button" onClick={() => pasteBad("text")}>
                Text
              </button>
            </div>
            <div className="proto-panel-line">{noteText}</div>
          </div>
        </div>
      </aside>
    </>
  );
}
