import assert from "node:assert/strict";
import { test } from "node:test";
import { backlogNote, buildQueue, cardKey, defaultKinds, parseCardKey, studyDayNumber } from "../packages/core/src/vocab-review.ts";
import { createReviewCard, previewIntervals, reviewCard, SrsRating } from "../packages/core/src/srs.ts";

const now = new Date("2026-12-02T08:00:00.000Z");
const kindsFor = () => defaultKinds;
const saved = (id, at) => ({ senseId: id, savedAt: at, suspended: false });
const options = { newLimit: 3, reviewLimit: 5, today: { new: 0, review: 0 } };

test("card keys round-trip and reject unknown kinds", () => {
  assert.equal(cardKey("person", "recognize"), "person:recognize");
  assert.deepEqual(parseCardKey("person:cloze"), { senseId: "person", kind: "cloze" });
  assert.equal(parseCardKey("person:nonsense"), null);
  assert.equal(parseCardKey("noseparator"), null);
});

test("new cards respect the daily limit and bury sibling cards of the same sense", () => {
  const result = buildQueue({
    cards: {}, kindsFor, now, options,
    saved: [saved("a", "2026-12-01T01:00:00Z"), saved("b", "2026-12-01T02:00:00Z"), saved("c", "2026-12-01T03:00:00Z"), saved("d", "2026-12-01T04:00:00Z")],
  });
  // 4 mục x 4 loại = 16 thẻ mới. Trần 3 thẻ mới/ngày lấy 3 thẻ đầu (đều của mục a), chỉ giữ 1 thẻ cho mỗi mục từ.
  assert.equal(result.newTotal, 16);
  assert.equal(result.queue.length, 1);
  assert.equal(result.queue[0].senseId, "a");
  assert.equal(result.deferredNew, 13);
});

test("due reviews come first, oldest first, and the review limit leaves a split note", () => {
  const cards = {};
  const items = [];
  for (let index = 0; index < 8; index++) {
    const id = "w" + index;
    items.push(saved(id, "2026-11-20T00:00:00Z"));
    cards[cardKey(id, "recognize")] = { due: new Date(now.getTime() - (8 - index) * 3_600_000) };
    cards[cardKey(id, "listen")] = { due: new Date(now.getTime() + 86_400_000) };
    cards[cardKey(id, "cloze")] = { due: new Date(now.getTime() + 86_400_000) };
    cards[cardKey(id, "collocation")] = { due: new Date(now.getTime() + 86_400_000) };
  }
  const result = buildQueue({ cards, saved: items, kindsFor, now, options: { ...options, newLimit: 0 } });
  assert.equal(result.dueTotal, 8);
  assert.equal(result.queue.length, 5);
  assert.deepEqual(result.queue.map((card) => card.senseId), ["w0", "w1", "w2", "w3", "w4"]);
  assert.equal(result.deferredReviews, 3);
  assert.equal(backlogNote(result), "split");
});

test("suspended senses are skipped and counts already done today reduce the slots", () => {
  const result = buildQueue({
    cards: {}, kindsFor, now,
    saved: [{ ...saved("a", "2026-12-01T00:00:00Z"), suspended: true }, saved("b", "2026-12-01T00:00:00Z")],
    options: { ...options, today: { new: 3, review: 0 } },
  });
  assert.equal(result.queue.length, 0);
  assert.equal(result.deferredNew, 4);
});

test("the queue is deterministic for the same input", () => {
  const input = { cards: {}, kindsFor, now, options, saved: [saved("z", "2026-12-01T00:00:00Z"), saved("a", "2026-12-01T00:00:00Z")] };
  assert.deepEqual(buildQueue(input), buildQueue(input));
});

test("study day follows the learner's timezone offset", () => {
  const lateNight = new Date("2026-12-01T18:30:00Z"); // 01:30 ngày 02/12 ở UTC+7
  assert.equal(studyDayNumber(lateNight, -420), studyDayNumber(new Date("2026-12-02T12:00:00Z"), -420));
  assert.notEqual(studyDayNumber(lateNight, 0), studyDayNumber(lateNight, -420));
});

test("previewIntervals orders the four ratings and never mutates the card", () => {
  const created = createReviewCard(now);
  assert.equal(created.ok, true);
  const before = structuredClone(created.value);
  const preview = previewIntervals(created.value, now);
  assert.equal(preview.ok, true);
  const due = preview.value;
  assert.ok(due[SrsRating.Again] <= due[SrsRating.Hard]);
  assert.ok(due[SrsRating.Hard] <= due[SrsRating.Good]);
  assert.ok(due[SrsRating.Good] <= due[SrsRating.Easy]);
  assert.deepEqual(created.value, before);
  assert.equal(previewIntervals(created.value, new Date("nope")).ok, false);
  const next = reviewCard(created.value, SrsRating.Good, now);
  assert.equal(next.ok, true);
  assert.equal(previewIntervals(next.value.card, new Date(now.getTime() + 86_400_000)).ok, true);
});
