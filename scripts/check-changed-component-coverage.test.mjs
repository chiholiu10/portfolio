import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateChangedCoverage,
  parseChangedLines,
  parseLcov,
} from "./check-changed-component-coverage.mjs";

test("calculates coverage only for changed executable component lines", () => {
  const changed =
    parseChangedLines(`+++ b/apps/web/components/organisms/Contact/Contact.tsx
@@ -10,0 +11,3 @@
+first
+second
+third`);
  const coverage =
    parseLcov(`SF:apps/web/components/organisms/Contact/Contact.tsx
DA:11,1
DA:13,0
end_of_record`);

  assert.deepEqual(calculateChangedCoverage(changed, coverage), {
    covered: 1,
    executable: 2,
    percentage: 50,
  });
});

test("passes when a diff contains no measured executable lines", () => {
  assert.equal(calculateChangedCoverage(new Map(), new Map()).percentage, 100);
});
