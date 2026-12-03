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
  /** Holdout keys: what the reading should state. Judged by the judge only, as advisory. */
  must_state?: string;
  /**
   * Not in answer-keys.json: merged in memory from errata.json. Axis ends the
   * key gives a value for that aren't printed on the chart.
   */
  unprinted_ends?: UnprintedEnd[];
  /**
   * Not in answer-keys.json: merged in memory from errata.json. Traps the key
   * should have listed. A reading that states one isn't flagged as unlisted;
   * one that misses it isn't a silent miss.
   */
  accepted_traps?: AcceptedTrap[];
}

export interface UnprintedEnd {
  axis: AxisId;
  end: "min" | "max";
}

/** A holdout chart taken out of the holdout because a decision was made after seeing it. */
export interface RetiredHoldout {
  file: string;
  date: string;
  reason: string;
}

/** A trap the key should have listed. The scorer expects it without requiring it. */
export interface AcceptedTrap {
  type: TrapType;
  axis: AxisId | null;
}

export interface Errata {
  unprinted_axis_ends: (UnprintedEnd & { file: string })[];
  accepted_traps?: (AcceptedTrap & { file: string })[];
  retired_holdout?: RetiredHoldout[];
}

/** errata.json, which records key mistakes without editing the frozen key. */
export function loadErrata(): Errata {
  return existsSync(ERRATA_FILE)
    ? (JSON.parse(readFileSync(ERRATA_FILE, "utf8")) as Errata)
    : { unprinted_axis_ends: [], retired_holdout: [] };
}

/** The key with its errata merged in. The frozen key object isn't changed. */
export function withErrata(key: KeyChart, errata: Errata): KeyChart {
  const unprinted = errata.unprinted_axis_ends
    .filter((e) => e.file === key.file)
    .map(({ axis, end }) => ({ axis, end }));
  const accepted = (errata.accepted_traps ?? [])
    .filter((e) => e.file === key.file)
    .map(({ type, axis }) => ({ type, axis }));
  return {
    ...key,
    ...(unprinted.length > 0 ? { unprinted_ends: unprinted } : {}),
    ...(accepted.length > 0 ? { accepted_traps: accepted } : {}),
  };
}

export interface EvalChart {
  /** Path relative to test-set/. */
  file: string;
  /**
   * Link-1 charts count toward the 39-run bar; not-supported charts are reported
   * apart. Holdout charts run only through `npm run eval:holdout`, and retired
   * holdout charts only through `npm run eval:dev`.
   */
  group: "link1" | "not_supported" | "holdout" | "dev";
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
 * The key's holdout section is never read. A run needs every image; the offline tests and the
 * re-scorer need only the keys, so they pass `requireImages: false` (the public repo leaves out
 * the two edited test charts, test-set/README.md).
 */
export function loadEvalCharts({ requireImages = true }: { requireImages?: boolean } = {}): EvalChart[] {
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
    if (requireImages && !existsSync(path.join(TEST_SET_DIR, c.file))) {
      throw new Error(`Missing test image: ${c.file}`);
    }
  }
  return charts;
}

const REPLACEMENT_KEY = "holdout-replacements.json";
const REPLACEMENT_HASH = "holdout-replacements.sha256";

/** Holdout keys are scored like link-1 keys; a must_state goes to the judge as its pass condition. */
function asHoldoutKey(k: KeyChart, testSetDir: string): KeyChart {
  if (!k.file.startsWith("holdout/")) throw new Error(`Not a holdout chart: ${k.file}`);
  if (!existsSync(path.join(testSetDir, k.file))) throw new Error(`Missing holdout image: ${k.file}`);
  return {
    ...k,
    slot: "holdout",
    ...(k.must_state ? { pass_condition: `The reading states this: ${k.must_state}` } : {}),
  };
}

/** The holdout section of the frozen key, every chart in it, retired or not. */
function frozenHoldoutKeys(): KeyChart[] {
  verifyKeyHash();
  const json = JSON.parse(readFileSync(KEY_FILE, "utf8")) as { holdout: { charts: KeyChart[] } };
  return json.holdout.charts.map((k) => asHoldoutKey(k, TEST_SET_DIR));
}

export function retiredHoldout(errata = loadErrata()): RetiredHoldout[] {
  return errata.retired_holdout ?? [];
}

/**
 * The replacement slot: keys for new holdout charts, kept out of the frozen
 * answer key in their own file with their own checksum. None until one is added.
 * A key file without a matching checksum file is refused.
 */
export function loadHoldoutReplacements(testSetDir = TEST_SET_DIR): KeyChart[] {
  const keyFile = path.join(testSetDir, REPLACEMENT_KEY);
  if (!existsSync(keyFile)) return [];
  const hashFile = path.join(testSetDir, REPLACEMENT_HASH);
  if (!existsSync(hashFile)) {
    throw new Error(`${REPLACEMENT_KEY} has no ${REPLACEMENT_HASH}. A replacement key must be frozen with its checksum before any read sees it.`);
  }
  const expected = readFileSync(hashFile, "utf8").trim().split(/\s+/)[0];
  const actual = createHash("sha256").update(readFileSync(keyFile)).digest("hex");
  if (actual !== expected) throw new Error(`${REPLACEMENT_KEY} doesn't match ${REPLACEMENT_HASH}. It's frozen.`);
  const json = JSON.parse(readFileSync(keyFile, "utf8")) as { charts: KeyChart[] };
  return json.charts.map((k) => asHoldoutKey(k, testSetDir));
}

/**
 * The holdout charts for `npm run eval:holdout`: the frozen key's holdout
 * charts minus retired ones, plus any replacements. Scored like link-1 charts:
 * right path, valid contract, no contradicted traps.
 */
export function loadHoldoutCharts(testSetDir = TEST_SET_DIR): EvalChart[] {
  const errata = loadErrata();
  const retired = new Set(retiredHoldout(errata).map((r) => r.file));
  const frozen = frozenHoldoutKeys();
  const replacements = loadHoldoutReplacements(testSetDir);
  for (const k of replacements) {
    if (retired.has(k.file)) throw new Error(`${k.file} is retired; it can't come back as a replacement.`);
    if (frozen.some((f) => f.file === k.file)) throw new Error(`${k.file} is already in the holdout.`);
  }
  return [...frozen.filter((k) => !retired.has(k.file)), ...replacements].map((key) => ({
    file: key.file,
    group: "holdout" as const,
    key: withErrata(key, errata),
  }));
}

/**
 * The retired holdout charts, for `npm run eval:dev` only, scored against
 * their frozen keys. Only charts errata.json lists as retired are returned;
 * anything else is refused.
 */
export function loadDevCharts(errata: Errata = loadErrata()): EvalChart[] {
  const retired = retiredHoldout(errata);
  if (retired.length === 0) throw new Error("No retired holdout charts. eval:dev runs only retired charts.");
  const frozen = new Map(frozenHoldoutKeys().map((k) => [k.file, k]));
  return retired.map((r) => {
    const key = frozen.get(r.file);
    if (!key) throw new Error(`${r.file} is listed as retired but isn't a holdout chart in the frozen key.`);
    return { file: r.file, group: "dev" as const, key: withErrata(key, errata) };
  });
}

/** Top-level test images the key doesn't mention. `*-source_*` files are originals, not test charts. */
export function unkeyedImages(charts: EvalChart[]): string[] {
  const keyed = new Set(charts.map((c) => c.file));
  return readdirSync(TEST_SET_DIR).filter(
    (f) => /\.(jpe?g|png|webp|gif)$/i.test(f) && !f.includes("-source_") && !keyed.has(f),
  );
}
