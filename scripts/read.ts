// npm run read -- <image>
// Reads one chart and prints the reading as JSON. For trying the read on
// charts outside the test set.

import { readFileSync } from "node:fs";
import path from "node:path";
import { messagesApi } from "../src/lib/read/api";
import { createAnthropicClient } from "../src/lib/read/client";
import { mediaTypeFor, readChart } from "../src/lib/read/readChart";
import { describeError } from "../eval/runner";

/** Test-set charts only run through the eval, all of them together. */
function insideTestSet(file: string): boolean {
  const testSet = path.resolve(process.cwd(), "test-set");
  const relative = path.relative(testSet, path.resolve(file));
  return !relative.startsWith("..") && !path.isAbsolute(relative);
}

async function main(): Promise<number> {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: npm run read -- <image>");
    return 1;
  }
  if (insideTestSet(file)) {
    console.error(
      "That chart is in test-set/. Test charts only run through `npm run eval`, all 39 together, so single charts can't be rerun until they look good.",
    );
    return 1;
  }

  const api = messagesApi(createAnthropicClient());
  const outcome = await readChart(api, {
    data: readFileSync(file),
    mediaType: mediaTypeFor(file),
  });
  console.log(JSON.stringify(outcome, null, 2));
  return outcome.ok ? 0 : 1;
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(describeError(err));
    process.exit(1);
  },
);
