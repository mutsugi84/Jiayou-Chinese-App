import assert from "node:assert/strict";
import test from "node:test";
import { getTutorLesson, gradeTutorCheck, compactTutorContext } from "../packages/core/src/tutor.ts";

test("Tutor only uses source-backed HSK1 lesson content", () => {
  const lesson = getTutorLesson("greet");
  assert.equal(lesson.sourceId, "P1-greet");
  assert.equal(lesson.explanation.length > 0, true);
  assert.equal(getTutorLesson("unknown"), null);
});

test("Tutor check accepts one valid alternative and rejects missing answer", () => {
  assert.equal(gradeTutorCheck("Xin chào", ["xin chào", "chào"]), "matched");
  assert.equal(gradeTutorCheck("", ["xin chào"]), "missed");
  assert.equal(gradeTutorCheck("tạm biệt", ["xin chào"]), "missed");
});

test("Tutor context is compact and excludes private fields", () => {
  const context = compactTutorContext({
    sourceId: "P1-greet",
    summary: "Chào hỏi cơ bản",
    turns: [{ role: "user", text: "Xin chào", email: "private@example.com" }],
  });
  assert.equal(context.sourceId, "P1-greet");
  assert.equal(JSON.stringify(context).includes("@"), false);
  assert.equal(context.turnCount, 1);
});
