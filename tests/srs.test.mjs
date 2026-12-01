import assert from "node:assert/strict";
import { test } from "node:test";
import { createReviewCard, reviewCard, SrsRating } from "../packages/core/src/srs.ts";

const now = new Date("2026-12-01T10:00:00.000Z");

function value(result) {
  assert.equal(result.ok, true, result.ok ? "" : result.error);
  return result.value;
}

test("new cards are created at the supplied time", () => {
  const card = value(createReviewCard(now));
  assert.equal(card.due.toISOString(), now.toISOString());
  assert.equal(card.reps, 0);
});

test("FSRS schedules all four review ratings without mutating the input card", () => {
  const card = value(createReviewCard(now));
  const before = structuredClone(card);

  for (const rating of [SrsRating.Again, SrsRating.Hard, SrsRating.Good, SrsRating.Easy]) {
    const result = value(reviewCard(card, rating, now));
    assert.equal(result.log.rating, rating);
    assert.ok(Number.isFinite(result.card.due.getTime()));
  }

  assert.deepEqual(card, before);
});

test("fixed inputs produce the same schedule", () => {
  const card = value(createReviewCard(now));
  const first = value(reviewCard(card, SrsRating.Good, now));
  const second = value(reviewCard(card, SrsRating.Good, now));
  assert.deepEqual(first, second);
});

test("invalid dates, cards and ratings return explicit errors", () => {
  assert.equal(createReviewCard(new Date(Number.NaN)).error, "invalid_time");
  assert.equal(createReviewCard(null).error, "invalid_time");

  const card = value(createReviewCard(now));
  assert.equal(reviewCard(card, SrsRating.Good, new Date(Number.NaN)).error, "invalid_time");
  assert.equal(reviewCard({ ...card, due: new Date(Number.NaN) }, SrsRating.Good, now).error, "invalid_card");
  assert.equal(reviewCard(card, "Manual", now).error, "invalid_rating");
  assert.equal(reviewCard(card, 99, now).error, "invalid_rating");
});
