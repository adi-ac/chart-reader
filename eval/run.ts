// npm run eval            run all 39 link-1 runs and 12 not-supported runs
// npm run eval -- --dry-run   check the key, list the runs, project the cost; nothing billed

import { describeError } from "./runner";
import { runSuite } from "./suite";

runSuite("link1", process.argv.slice(2)).then(
  (code) => process.exit(code),
  (err) => {
    console.error(describeError(err));
    process.exit(1);
  },
);
