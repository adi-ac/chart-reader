// npm run eval:dev             run the retired holdout charts 3 times each
// npm run eval:dev -- --dry-run   list the runs and project the cost; nothing billed
//
// A development check, never a holdout result: these charts shaped a decision
// after they were seen (test-set/errata.md). Only charts errata.json lists as
// retired can run here. Same scorer and budget guards as `npm run eval`.
// Results go to eval/results/<timestamp>-dev/.

import { describeError } from "./runner";
import { runSuite } from "./suite";

runSuite("dev", process.argv.slice(2)).then(
  (code) => process.exit(code),
  (err) => {
    console.error(describeError(err));
    process.exit(1);
  },
);
