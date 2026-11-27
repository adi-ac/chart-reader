// What the paste screen says when the read can't give a reading (Adi, 2026-11-27,
// docs/decisions/reading.md, "Failures come back to the drop box"). Each of the three failure
// paths comes back to the paste screen as the drop box's rejection: the red alert under Choose
// file, as a refused file does (intake.ts), with no image. The read's contract is unchanged; only
// its path, its reasons and, for not supported, its detectedType are used. The read's own free
// text (message) is never shown.
import type { CantReadReliably, NotSupported, Reading, UnreadableReason } from "@/lib/reading/contract";

// One fixed sentence for each reason, without its period (the message adds it). Adi edits these.
export const REASON_SENTENCES: Record<UnreadableReason, string> = {
  legend_missing: "Its legend is cropped off or missing",
  labels_unreadable: "Its labels are too small or unclear to read",
  too_blurry: "The image is too blurry to read",
  too_many_series: "It has too many overlapping series to tell apart",
  too_many_questions: "Too much of it is unclear to check with a few questions",
};

/** Can't read reliably, including can't read it at all: the first reason's sentence. */
export function cantReadMessage(r: Pick<CantReadReliably, "reasons">) {
  const reason = r.reasons[0] ? REASON_SENTENCES[r.reasons[0]] : null;
  return `ChartReader is unable to reliably read this chart. ${reason ? `${reason}. ` : ""}Please upload a clearer chart to get a more accurate reading.`;
}

export const CROP_MESSAGE = "This image appears to contain multiple charts. Please crop to one chart that you’d like to analyze.";

// Words that start with a vowel letter but a consonant sound ("a unit chart"), and the reverse
// ("an hourly chart", "an x-y chart": a letter said by its name).
const CONSONANT_SOUND = /^(u[bcfhjkqrstn][aeiou]|u[sn]i|use|uni|eu|ew|one|once|ur[aeiou])/;
const VOWEL_SOUND = /^(hour|honest|honou?r|heir|[aefhilmnorsx](\W|$))/;

/** "a" or "an", by the sound the word starts with. */
export function article(word: string) {
  const w = word.toLowerCase();
  if (VOWEL_SOUND.test(w)) return "an";
  if (CONSONANT_SOUND.test(w)) return "a";
  return /^[aeiou]/.test(w) ? "an" : "a";
}

/** detectedType as the message names it: lowercased, any "(…)" aside dropped, and without a
 *  final "chart", which the message adds ("polar area chart" → "polar area"). */
export function chartTypeName(detectedType: string) {
  return detectedType
    .toLowerCase()
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s+charts?$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Not supported: "a polar area chart", "an area-weighted chart". */
export function notSupportedMessage(r: Pick<NotSupported, "detectedType">) {
  const type = chartTypeName(r.detectedType);
  const named = type ? `${article(type)} ${type} chart` : "a chart";
  return `This looks like ${named}, which is not supported by ChartReader at this time. Please upload a bar, histogram, area, line, donut, or scatter plot chart.`;
}

/** The message for a reading that isn't a reading; null for one that is. */
export function failureMessage(r: Reading): string | null {
  switch (r.path) {
    case "read":
      return null;
    case "cant_read_reliably":
      return cantReadMessage(r);
    case "crop_to_single_chart":
      return CROP_MESSAGE;
    case "not_supported":
      return notSupportedMessage(r);
  }
}
