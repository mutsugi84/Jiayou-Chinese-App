import test from "node:test";
import assert from "node:assert/strict";
import { gradeStroke } from "../apps/web/src/modules/writing/grade.ts";

test("grades a stroke by position, direction and shape", () => {
  const stroke = [[100, 400], [550, 410], [920, 400]];
  assert.equal(gradeStroke([[110, 403], [912, 400]], stroke), true);
  assert.equal(gradeStroke([...stroke].reverse(), stroke), false);
  assert.equal(gradeStroke([[100, 400], [550, 800], [920, 400]], stroke), false);
  assert.equal(gradeStroke([[100, 400]], stroke), false);
});
