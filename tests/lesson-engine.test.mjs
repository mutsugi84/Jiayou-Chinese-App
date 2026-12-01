import assert from "node:assert/strict";
import { test } from "node:test";
import { answerInteraction, beginPractice, startLesson } from "../packages/core/src/lesson-engine.ts";

function interactions() {
  return [
    ...Array.from({ length: 3 }, (_, index) => ({ id: `recognition-${index}`, stage: "recognition" })),
    ...Array.from({ length: 3 }, (_, index) => ({ id: `recall-${index}`, stage: "recall" })),
    ...Array.from({ length: 2 }, (_, index) => ({ id: `use-${index}`, stage: "use" })),
  ];
}

function value(result) {
  assert.equal(result.ok, true, result.ok ? "" : result.error);
  return result.value;
}

function answer(session, correct) {
  return value(answerInteraction(session, correct));
}

test("lesson starts at intro and copies ordered interactions", () => {
  const source = interactions();
  const session = value(startLesson("lesson-1", source));
  source[0].id = "mutated";

  assert.equal(session.stage, "intro");
  assert.equal(session.lessonId, "lesson-1");
  assert.equal(session.interactions[0].id, "recognition-0");
  assert.equal(value(beginPractice(session)).currentInteractionId, "recognition-0");
});

test("lesson validates identifiers, interaction count, uniqueness and stage order", () => {
  const valid = interactions();
  assert.equal(startLesson(" ", valid).error, "invalid_lesson_id");
  assert.equal(startLesson("lesson", valid.slice(0, 7)).error, "invalid_interaction_count");
  assert.equal(startLesson("lesson", [
    ...valid,
    ...Array.from({ length: 9 }, (_, index) => ({ id: `extra-${index}`, stage: "use" })),
  ]).error, "invalid_interaction_count");
  assert.equal(startLesson("lesson", [...valid.slice(0, 7), valid[0]]).error, "duplicate_interaction_id");
  assert.equal(startLesson("lesson", [{ id: "", stage: "use" }, ...valid.slice(1)]).error, "invalid_interaction");
  assert.equal(startLesson("lesson", [{ id: "x", stage: "listen" }, ...valid.slice(1)]).error, "invalid_interaction");
  assert.equal(startLesson("lesson", [
    ...valid.slice(0, 3),
    ...valid.slice(6),
    ...valid.slice(3, 6),
  ]).error, "interaction_order_invalid");
});

test("correct answers move through recognition, recall, use and summary", () => {
  let session = value(beginPractice(value(startLesson("lesson", interactions()))));
  const stages = [session.stage];
  while (session.status === "in_progress") {
    session = answer(session, true);
    stages.push(session.stage);
  }

  assert.ok(stages.includes("recall"));
  assert.ok(stages.includes("use"));
  assert.equal(session.stage, "summary");
  assert.equal(session.status, "completed");
  assert.equal(answerInteraction(session, true).error, "lesson_complete");
});

test("wrong cards return at consolidation and stop after two retries", () => {
  let session = value(beginPractice(value(startLesson("lesson", interactions()))));
  session = answer(session, false);
  while (session.stage !== "consolidation") session = answer(session, true);

  assert.equal(session.stage, "consolidation");
  assert.equal(session.currentInteractionId, "recognition-0");
  assert.equal(session.currentRetries, 0);

  session = answer(session, false);
  assert.equal(session.currentInteractionId, "recognition-0");
  assert.equal(session.currentRetries, 1);
  session = answer(session, false);
  assert.equal(session.currentInteractionId, "recognition-0");
  assert.equal(session.currentRetries, 2);
  session = answer(session, false);
  assert.equal(session.stage, "summary");
  assert.equal(session.status, "completed");
});

test("missed items cycle behind the other consolidation items", () => {
  let session = value(beginPractice(value(startLesson("lesson", interactions()))));
  session = answer(session, false);
  session = answer(session, false);
  while (session.stage !== "consolidation") session = answer(session, true);

  assert.equal(session.stage, "consolidation");
  assert.equal(session.currentInteractionId, "recognition-0");
  session = answer(session, false);
  assert.equal(session.currentInteractionId, "recognition-1");
  session = answer(session, true);
  assert.equal(session.currentInteractionId, "recognition-0");
  session = answer(session, true);
  assert.equal(session.stage, "summary");
});

test("invalid transitions return typed errors", () => {
  const session = value(startLesson("lesson", interactions()));
  assert.equal(beginPractice(value(beginPractice(session))).error, "lesson_not_started");
  assert.equal(answerInteraction(session, true).error, "lesson_not_started");
  assert.equal(answerInteraction({ ...session, stage: "recognition" }, true).error, "no_active_interaction");
  assert.equal(answerInteraction({ ...session, stage: "recognition", currentInteractionId: "unknown" }, true).error, "invalid_session");
  assert.equal(answerInteraction({ ...session, stage: "summary", currentInteractionId: "recognition-0" }, true).error, "invalid_session");
  assert.equal(answerInteraction({ ...session, stage: "recognition", currentInteractionId: "recognition-0" }, 1).error, "invalid_answer");
});
