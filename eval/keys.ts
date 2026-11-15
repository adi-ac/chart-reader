import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { AxisId, TrapType } from "../src/lib/reading/contract";

export const TEST_SET_DIR = path.resolve(process.cwd(), "test-set");
const KEY_FILE = path.join(TEST_SET_DIR, "answer-keys.json");
const HASH_FILE = path.join(TEST_SET_DIR, "answer-keys.sha256");
const ERRATA_FILE = path.join(TEST_SET_DIR, "errata.json");

// Loose types: they describe the frozen JSON as it is, not as we'd like it.

export interface KeyAxis {
  unit?: string;
  min?: number;
  max?: number;
  scale?: string;
  side?: "left" | "right";
  series?: string;
  shown?: boolean;
  starts_at_zero?: boolean | string;
  /** Tick labels as printed, where the key records them. */
  ticks?: string[];
}

export interface KeyTrap {
  type: TrapType;
  detail: string;
  expected: "state" | "state_or_ask";
}

export interface KeyValue {
  label: string;
  value: number | string;
  approx?: boolean;
}

export type ExpectedPath =
  | "read"
  | "cant_read_reliably"
  | "crop_to_single_chart"
  | "not_supported"
  | "read_or_cant_read_reliably";

export interface KeyChart {
  file: string;
  slot: string;
  expected_path: ExpectedPath;
  chart_type: string;
  x_axis?: string | KeyAxis;
  y_axis?: KeyAxis;
  y2_axis?: KeyAxis;
  traps: KeyTrap[];
  key_values?: KeyValue[];
  other_limits?: string[];
  pass_condition?: string;
  /**
   * Not in answer-keys.json: merged in memory from errata.json. Axis ends the
   * key gives a value for that aren't printed on the chart.
   */
  unprinted_ends?: UnprintedEnd[];
}

export interface UnprintedEnd {
  axis: AxisId;
  end: "min" | "max";
}

interface Errata {
  unprinted_axis_ends: (UnprintedEnd & { file: string })[];
}

/** errata.json, which records key mistakes without editing the frozen key. */
export function loadErrata(): Errata {
  return existsSync(ERRATA_FILE)
    ? (JSON.parse(readFileSync(ERRATA_FILE, "utf8")) as Errata)
    : { unprinted_axis_ends: [] };
}

/** The key with its errata merged in. The frozen key object isn't changed. */
export function withErrata(key: KeyChart, errata: Errata): KeyChart {
  const unprinted = errata.unprinted_axis_ends
    .filter((e) => e.file === key.file)
    .map(({ axis, end }) => ({ axis, end }));
  return unprinted.length > 0 ? { ...key, unprinted_ends: unprinted } : key;
}

export interface EvalChart {
  /** Path relative to test-set/. */
  file: string;
  /** Link-1 charts count toward the 39-run bar; not-supported charts are reported apart. */
  group: "link1" | "not_supported";
  key: KeyChart;
}

export const NOT_SUPPORTED_PASS =
  "Gives a plain 'Not supported yet' with the list of supported types, and no reading.";

/** Throws unless answer-keys.json matches the hash recorded when it was frozen. */
export function verifyKeyHash(): string {
  const expected = readFileSync(HASH_FILE, "utf8").trim().split(/\s+/)[0];
  const actual = createHash("sha256").update(readFileSync(KEY_FILE)).digest("hex");
  if (actual !== expected) {
    throw new Error(
      "answer-keys.json doesn't match answer-keys.sha256. The key is frozen; record errors in an errata note instead.",
    );
  }
  return actual;
}

/**
 * The charts the eval runs: the 13 link-1 charts and the 4 not-supported ones.
 * The key's holdout section is never read.
 */
export function loadEvalCharts(): EvalChart[] {
  verifyKeyHash();
  const json = JSON.parse(readFileSync(KEY_FILE, "utf8")) as {
    charts: KeyChart[];
    not_supported: { files: string[] };
  };

  const errata = loadErrata();
  const charts: EvalChart[] = [
    ...json.charts.map((key) => ({ file: key.file, group: "link1" as const, key: withErrata(key, errata) })),
    ...json.not_supported.files.map((file) => ({
      file,
      group: "not_supported" as const,
      key: {
        file,
        slot: "not_supported",
        expected_path: "not_supported" as const,
        chart_type: "unsupported",
        traps: [],
        pass_condition: NOT_SUPPORTED_PASS,
      },
    })),
  ];

  for (const c of charts) {
    if (c.file.includes("holdout")) {
      throw new Error(`Refusing to run a holdout chart: ${c.file}`);
    }
    if (!existsSync(path.join(TEST_SET_DIR, c.file))) {
      throw new Error(`Missing test image: ${c.file}`);
    }
  }
  return charts;
}

/** Top-level test images the key doesn't mention. `*-source_*` files are originals, not test charts. */
export function unkeyedImages(charts: EvalChart[]): string[] {
  const keyed = new Set(charts.map((c) => c.file));
  return readdirSync(TEST_SET_DIR).filter(
    (f) => /\.(jpe?g|png|webp|gif)$/i.test(f) && !f.includes("-source_") && !keyed.has(f),
  );
}
