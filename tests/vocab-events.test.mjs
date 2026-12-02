import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeVocabEvent, vocabEvent } from "../apps/web/src/modules/vocab/events.ts";
import { replayVocab } from "../apps/web/src/modules/vocab/replay.ts";
import { clozeSentence, tokenize } from "../apps/web/src/modules/vocab/tokenize.ts";

const t0 = new Date("2026-12-02T01:00:00.000Z");
const at = (minutes) => new Date(t0.getTime() + minutes * 60_000);
let counter = 0;
const id = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;
const ev = (action, minutes = 0, eventId = id()) => vocabEvent(action, at(minutes), eventId);

test("every vocab action round-trips through its encoded event", () => {
  for (const action of [
    { kind: "save", senseId: "person" }, { kind: "drop", senseId: "person" },
    { kind: "hold", senseId: "person" }, { kind: "resume", senseId: "person" },
    { kind: "rate", senseId: "person", card: "recognize", rating: 3 },
    { kind: "undo", target: "11111111-1111-4111-8111-111111111111" },
  ]) assert.deepEqual(decodeVocabEvent(ev(action)), action);
});

test("choiceId stays within the 64 character database limit for the longest sense id", () => {
  const longest = "a".repeat(50);
  const event = ev({ kind: "rate", senseId: longest, card: "collocation", rating: 4 });
  assert.ok(event.choiceId.length <= 64, String(event.choiceId.length));
  assert.ok(event.packId.length <= 100);
});

test("decoding rejects malformed or foreign events", () => {
  const base = ev({ kind: "save", senseId: "person" });
  assert.equal(decodeVocabEvent({ ...base, packId: "phase1-greet" }), null);
  assert.equal(decodeVocabEvent({ ...base, packId: "vocab-explode" }), null);
  assert.equal(decodeVocabEvent({ ...base, revision: 2 }), null);
  assert.equal(decodeVocabEvent({ ...base, choiceId: "Not Valid!" }), null);
  assert.equal(decodeVocabEvent({ ...base, packId: "vocab-rate", choiceId: "recognize:person:9" }), null);
  assert.equal(decodeVocabEvent({ ...base, packId: "vocab-rate", choiceId: "bogus:person:3" }), null);
  assert.equal(decodeVocabEvent({ ...base, packId: "vocab-undo", choiceId: "not-a-uuid" }), null);
});

test("replay saves, rates and counts new versus review cards per study day", () => {
  const events = [
    ev({ kind: "save", senseId: "a" }, 0),
    ev({ kind: "rate", senseId: "a", card: "recognize", rating: 3 }, 1),
  ];
  const state = replayVocab(events, -420);
  assert.equal(Object.keys(state.saved).length, 1);
  assert.ok(state.cards["a:recognize"]);
  assert.equal(state.reviews, 1);
  const [day] = state.days;
  assert.deepEqual(state.daily[day], { new: 1, review: 0 });
});

test("double submitting the same card before it is due changes it only once", () => {
  const once = replayVocab([ev({ kind: "save", senseId: "a" }), ev({ kind: "rate", senseId: "a", card: "recognize", rating: 3 }, 1)], 0);
  const twice = replayVocab([
    ev({ kind: "save", senseId: "a" }), ev({ kind: "rate", senseId: "a", card: "recognize", rating: 3 }, 1),
    ev({ kind: "rate", senseId: "a", card: "recognize", rating: 3 }, 1),
  ], 0);
  assert.equal(twice.reviews, 1);
  assert.deepEqual(twice.cards["a:recognize"], once.cards["a:recognize"]);
});

test("undo restores the exact previous state and replay is order independent", () => {
  const save = ev({ kind: "save", senseId: "a" });
  const first = ev({ kind: "rate", senseId: "a", card: "recognize", rating: 3 }, 1);
  const base = replayVocab([save, first], 0);
  const second = ev({ kind: "rate", senseId: "a", card: "recognize", rating: 1 }, 24 * 60 * 20);
  const undone = ev({ kind: "undo", target: second.id }, 24 * 60 * 20 + 1);
  const withUndo = replayVocab([undone, second, first, save], 0);
  assert.deepEqual(withUndo.cards, base.cards);
  assert.equal(withUndo.reviews, 1);
});

test("dropping removes a sense from the queue but keeps its card history", () => {
  const events = [
    ev({ kind: "save", senseId: "a" }, 0), ev({ kind: "rate", senseId: "a", card: "cloze", rating: 4 }, 1),
    ev({ kind: "drop", senseId: "a" }, 2),
  ];
  const state = replayVocab(events, 0);
  assert.equal(state.saved.a, undefined);
  assert.ok(state.cards["a:cloze"]);
  const back = replayVocab([...events, ev({ kind: "save", senseId: "a" }, 3)], 0);
  assert.ok(back.saved.a);
});

test("ratings for senses that are not saved are ignored and hold flags suspension", () => {
  const ignored = replayVocab([ev({ kind: "rate", senseId: "ghost", card: "recognize", rating: 3 })], 0);
  assert.equal(ignored.reviews, 0);
  const held = replayVocab([ev({ kind: "save", senseId: "a" }), ev({ kind: "hold", senseId: "a" }, 1)], 0);
  assert.equal(held.saved.a.suspended, true);
  const resumed = replayVocab([ev({ kind: "save", senseId: "a" }), ev({ kind: "hold", senseId: "a" }, 1), ev({ kind: "resume", senseId: "a" }, 2)], 0);
  assert.equal(resumed.saved.a.suspended, false);
});

test("tokenize matches the longest headword and always reassembles the sentence", () => {
  const entries = [{ headword: "你好", senseId: "hello" }, { headword: "你", senseId: "you" }, { headword: "老师", senseId: "teacher" }];
  const tokens = tokenize("你好，老师！我是你。", entries);
  assert.equal(tokens.map(({ text }) => text).join(""), "你好，老师！我是你。");
  assert.deepEqual(tokens.filter(({ senseId }) => senseId).map(({ text, senseId }) => [text, senseId]),
    [["你好", "hello"], ["老师", "teacher"], ["你", "you"]]);
  assert.deepEqual(tokenize("abc", entries), [{ text: "abc" }]);
});

test("cloze blanks out the headword and reports sentences without it", () => {
  assert.deepEqual(clozeSentence("我喝水。", "水"), { before: "我喝", after: "。" });
  assert.equal(clozeSentence("我喝茶。", "水"), null);
});
