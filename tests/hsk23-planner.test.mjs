import assert from "node:assert/strict";
import test from "node:test";
import { buildHskPlan } from "../packages/core/src/hsk-plan.ts";
import { kidsModeEnabled, validateParentConsent } from "../packages/core/src/kids-mode.ts";

test("planner balances four activities and supports requested minutes and timezone", () => {
  const plan = buildHskPlan({
    level: "HSK2",
    goalMinutes: 30,
    examDate: "2027-01-15",
    timezone: "Asia/Ho_Chi_Minh",
    offDays: ["2026-12-15"],
    now: "2026-12-02T03:00:00.000Z",
  });
  assert.equal(plan.policyVersion, "jiayou-hsk-plan-v1");
  assert.equal(plan.blocks.length, 4);
  assert.equal(plan.blocks.reduce((sum, block) => sum + block.minutes, 0), 30);
  assert.equal(plan.timezone, "Asia/Ho_Chi_Minh");
  assert.ok(plan.blocks.every((block) => block.minutes >= 5));
});

test("planner supports 10, 30, 180 and 720 minute goal tranches", () => {
  for (const minutes of [10, 30, 180, 720]) {
    const plan = buildHskPlan({ level: "HSK3", goalMinutes: minutes, examDate: null, timezone: "UTC", offDays: [], now: "2026-12-02T00:00:00Z" });
    assert.equal(plan.blocks.reduce((sum, block) => sum + block.minutes, 0), minutes);
  }
});

test("kids mode defaults off and consent never collects child data", () => {
  assert.equal(kidsModeEnabled({}), false);
  assert.equal(kidsModeEnabled({ JIAYOU_KIDS_MODE: "1" }), false);
  assert.equal(validateParentConsent({ guardianConfirmed: true, ageBandConfirmed: true, dataMinimized: true }).ok, true);
  assert.equal(validateParentConsent({ guardianConfirmed: false, ageBandConfirmed: true, dataMinimized: true }).ok, false);
});
