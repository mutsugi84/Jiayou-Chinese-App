import assert from "node:assert/strict";
import { test } from "node:test";
import { selectContinueActivity } from "../packages/core/src/continue-selector.ts";

const source = "draft / local fixture";

function select(overrides = {}) {
  return selectContinueActivity({
    now: 100,
    inProgressLessons: [],
    reviews: [],
    availableLessons: [],
    ...overrides,
  });
}

test("resumes the most recently active lesson before reviews or new lessons", () => {
  const inProgressLessons = [
    { id: "lesson-old", updatedAt: 20, sourceLabel: source },
    { id: "lesson-new", updatedAt: 40, sourceLabel: "verified_local" },
  ];
  const before = structuredClone(inProgressLessons);

  assert.deepEqual(select({
    inProgressLessons,
    reviews: [{ id: "card", dueAt: 1, sourceLabel: "review fixture" }],
    availableLessons: [{ id: "lesson-next", order: 0, sourceLabel: source }],
  }), {
    ok: true,
    value: { kind: "resume_lesson", id: "lesson-new", sourceLabel: "verified_local" },
  });
  assert.deepEqual(inProgressLessons, before);
});

test("uses a stable identifier tie-break for equally recent lessons", () => {
  assert.deepEqual(select({
    inProgressLessons: [
      { id: "lesson-z", updatedAt: 50, sourceLabel: source },
      { id: "lesson-a", updatedAt: 50, sourceLabel: source },
    ],
  }).value, { kind: "resume_lesson", id: "lesson-a", sourceLabel: source });
});

test("reviews the earliest due item before starting the next lesson", () => {
  assert.deepEqual(select({
    reviews: [
      { id: "due-later", dueAt: 90, sourceLabel: "local review" },
      { id: "future", dueAt: 101, sourceLabel: "local review" },
      { id: "due-earlier", dueAt: 20, sourceLabel: "server review" },
    ],
    availableLessons: [{ id: "lesson-next", order: 0, sourceLabel: source }],
  }).value, { kind: "review", id: "due-earlier", sourceLabel: "server review" });
});

test("starts available lessons by sequence and stable identifier", () => {
  assert.deepEqual(select({
    availableLessons: [
      { id: "lesson-z", order: 2, sourceLabel: source },
      { id: "lesson-b", order: 1, sourceLabel: "verified_local" },
      { id: "lesson-a", order: 1, sourceLabel: "draft" },
    ],
  }).value, { kind: "start_lesson", id: "lesson-a", sourceLabel: "draft" });
});

test("returns an explicit empty action when there is no available work", () => {
  assert.deepEqual(select().value, { kind: "none", sourceLabel: null });
  assert.deepEqual(select({
    reviews: [{ id: "future", dueAt: 101, sourceLabel: source }],
  }).value, { kind: "none", sourceLabel: null });
});

test("rejects invalid input and candidate fields with typed errors", () => {
  assert.equal(selectContinueActivity(null).error, "invalid_input");
  assert.equal(select({ now: Number.NaN }).error, "invalid_input");
  assert.equal(select({ inProgressLessons: null }).error, "invalid_input");
  assert.equal(select({
    inProgressLessons: [{ id: " ", updatedAt: 1, sourceLabel: source }],
  }).error, "invalid_candidate");
  assert.equal(select({
    inProgressLessons: [{ id: "lesson", updatedAt: Infinity, sourceLabel: source }],
  }).error, "invalid_candidate");
  assert.equal(select({
    reviews: [{ id: "card", dueAt: -1, sourceLabel: source }],
  }).error, "invalid_candidate");
  assert.equal(select({
    availableLessons: [{ id: "lesson", order: 1.5, sourceLabel: source }],
  }).error, "invalid_candidate");
  assert.equal(select({
    availableLessons: [{ id: "lesson", order: 0, sourceLabel: " " }],
  }).error, "invalid_candidate");
});

test("rejects duplicate identifiers within an activity list", () => {
  assert.equal(select({
    inProgressLessons: [
      { id: "same", updatedAt: 1, sourceLabel: source },
      { id: "same", updatedAt: 2, sourceLabel: source },
    ],
  }).error, "duplicate_id");
  assert.equal(select({
    reviews: [
      { id: "same", dueAt: 1, sourceLabel: source },
      { id: "same", dueAt: 2, sourceLabel: source },
    ],
  }).error, "duplicate_id");
  assert.equal(select({
    availableLessons: [
      { id: "same", order: 0, sourceLabel: source },
      { id: "same", order: 1, sourceLabel: source },
    ],
  }).error, "duplicate_id");
});
