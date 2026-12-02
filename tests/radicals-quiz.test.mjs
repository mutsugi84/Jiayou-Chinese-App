import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { alsoContains, buildQuiz, seedFromText } from "../apps/web/src/modules/radicals/quiz.ts";

const data = JSON.parse(readFileSync(new URL("../content/zh/phase2/radicals-hsk1.json", import.meta.url), "utf8"));
const all = data.radicals;

test("seed is a stable uint32", () => {
  assert.equal(seedFromText("shui"), seedFromText("shui"));
  assert.notEqual(seedFromText("shui"), seedFromText("huo"));
  assert.ok(Number.isInteger(seedFromText("x")) && seedFromText("x") >= 0 && seedFromText("x") < 2 ** 32);
});

test("quiz is deterministic", () => {
  for (const radical of all) assert.deepEqual(buildQuiz(radical, all), buildQuiz(radical, all));
});

test("each question has exactly one correct, distinct options", () => {
  for (const radical of all) {
    const quiz = buildQuiz(radical, all);
    assert.equal(quiz.length, radical.exampleChars.length);
    for (const question of quiz) {
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options.map((option) => option.id)).size, 4);
      assert.equal(new Set(question.options.map((option) => option.glyph)).size, 4);
      assert.equal(question.options.filter((option) => option.id === question.answerId).length, 1);
      assert.equal(question.answerId, radical.id);
      const blocked = new Set(alsoContains[question.char] ?? []);
      for (const option of question.options) {
        if (option.id === radical.id) continue;
        assert.ok(!blocked.has(option.id), question.char + " has ambiguous option " + option.id);
        const other = all.find((item) => item.id === option.id);
        assert.ok(!other.exampleChars.some((item) => item.char === question.char));
      }
    }
  }
});

test("a small radical set still yields unique options", () => {
  const few = all.slice(0, 2);
  const quiz = buildQuiz(few[0], few);
  assert.ok(quiz.every((question) => question.options.length === 2 && question.options.some((o) => o.id === question.answerId)));
});
