import assert from "node:assert/strict";
import { test } from "node:test";
import { addEntry, contourPoints, gradeDrill, hasEntry, parseNotebook, relatedPairs, removeEntry, slugId } from "../apps/web/src/modules/sounds/sounds-logic.ts";

const drill = { id: "d1", kind: "minimal-pair", hanzi: "买", prompt: "x", choices: [{ id: "a", label: "mǎi" }, { id: "b", label: "mài" }, { id: "c", label: "méi" }], answerId: "a", explanationVi: "x" };
const sounds = {
  tones: [{ id: "tone-2", number: 2 }, { id: "tone-3", number: 3 }],
  drills: [drill, { ...drill, id: "d7", kind: "tone-pick", hanzi: "书" }],
  confusablePairs: [
    { id: "zh-ch-sh", label: "zh / ch / sh", items: [{ pinyin: "zhǐ", hanzi: "纸" }], tipVi: "x" },
    { id: "an-ang", label: "-n và -ng (an / ang)", items: [{ pinyin: "nán", hanzi: "难" }], tipVi: "x" },
    { id: "tone-2-3", label: "thanh 2 và thanh 3", items: [{ pinyin: "xué", hanzi: "学" }], tipVi: "x" },
    { id: "tone-3-4", label: "thanh 3 và thanh 4", items: [{ pinyin: "mǎi", hanzi: "买" }], tipVi: "x" },
  ],
};
const now = new Date("2026-12-02T00:00:00Z");

test("gradeDrill returns correctness and the right answer label", () => {
  assert.deepEqual(gradeDrill(drill, "a"), { correct: true, answerLabel: "mǎi", chosenLabel: "mǎi" });
  assert.deepEqual(gradeDrill(drill, "b"), { correct: false, answerLabel: "mǎi", chosenLabel: "mài" });
  assert.equal(gradeDrill(drill, "zzz"), null);
});

test("notebook add is idempotent per item, counts misses, and removes", () => {
  let list = addEntry([], "drill", "d1", "买", true, now);
  list = addEntry(list, "drill", "d1", "买", true, now);
  list = addEntry(list, "initial", "zh", "zh", false, now);
  assert.equal(list.length, 2);
  assert.equal(list.find((e) => e.refId === "d1").misses, 2);
  assert.equal(list[0].refId, "zh");
  assert.ok(hasEntry(list, "initial", "zh"));
  list = removeEntry(list, "initial:zh");
  assert.ok(!hasEntry(list, "initial", "zh"));
});

test("parseNotebook tolerates corrupt storage", () => {
  assert.deepEqual(parseNotebook(null), []);
  assert.deepEqual(parseNotebook("{not json"), []);
  assert.deepEqual(parseNotebook('{"a":1}'), []);
  const raw = JSON.stringify([{ kind: "initial", refId: "b", label: "b", misses: 1, at: "x" }, { kind: "bad", refId: "q", label: "q" }, { kind: "initial", refId: "b", label: "b" }, 5]);
  const parsed = parseNotebook(raw);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].key, "initial:b");
});

test("relatedPairs points at the matching confusable group", () => {
  assert.deepEqual(relatedPairs(sounds, { kind: "initial", refId: "zh" }).map((p) => p.id), ["zh-ch-sh"]);
  assert.deepEqual(relatedPairs(sounds, { kind: "final", refId: "an" }).map((p) => p.id), ["an-ang"]);
  assert.deepEqual(relatedPairs(sounds, { kind: "tone", refId: "tone-3" }).map((p) => p.id), ["tone-2-3", "tone-3-4"]);
  assert.deepEqual(relatedPairs(sounds, { kind: "drill", refId: "d1" }).map((p) => p.id), ["tone-3-4"]);
  assert.deepEqual(relatedPairs(sounds, { kind: "pair", refId: "an-ang" }).map((p) => p.id), ["an-ang"]);
});

test("slugId makes valid kebab-case ids", () => {
  assert.equal(slugId("final", "ü"), "final-v");
  assert.equal(slugId("final", "-i (z c s)"), "final-i-z-c-s");
  assert.match(slugId("initial", "zh"), /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
});

test("contourPoints puts higher levels higher on the page", () => {
  const [a, b] = contourPoints([1, 5]);
  assert.ok(b[1] < a[1]);
  assert.ok(b[0] > a[0]);
});
