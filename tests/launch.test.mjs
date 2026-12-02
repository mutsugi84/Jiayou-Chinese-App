import assert from "node:assert/strict";
import test from "node:test";
import { quotaWarning, assignCohort, exportDeletionSteps } from "../packages/core/src/launch.ts";

test("quota warning starts exactly at 70 percent consumed", () => {
  assert.equal(quotaWarning(100, 69), null);
  assert.equal(quotaWarning(100, 70), "70-percent");
  assert.equal(quotaWarning(100, 99), "critical");
  assert.equal(quotaWarning(0, 0), "unknown");
});

test("cohort assignment is deterministic and no random", () => {
  const first = assignCohort("user-a");
  assert.equal(assignCohort("user-a"), first);
  assert.ok(["A", "B"].includes(assignCohort("user-b")));
});

test("export and deletion is a two-tap staged flow", () => {
  assert.deepEqual(exportDeletionSteps, ["export", "confirm-delete"]);
});
