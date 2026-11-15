// npm run eval:holdout             run the 3 holdout charts 3 times each (9 runs)
// npm run eval:holdout -- --dry-run   check the key, list the runs, project the cost; nothing billed
//
// PRODUCT.md: after a fix follows a failed run, the final pass must also hold
// on the 3 holdout charts. This refuses to run until an official link-1 report
// exists. Same scorer, budget guards and INCOMPLETE handling as `npm run eval`.

import { describeError } from "./runner";
import { runSuite } from "./suite";

runSuite("holdout", process.argv.slice(2)).then(
  (code) => process.exit(code),
  (err) => {
    console.error(describeError(err));
    process.exit(1);
  },
);
