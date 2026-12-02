import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizeDictation,
  selectListeningCue,
  scoreDictation,
} from "../packages/core/src/listening.ts";

test("normalizes punctuation, whitespace and Simp/Trad script only for the written answer", () => {
  assert.equal(normalizeDictation("  你好，  这是一本书！ "), "你好這是一本書");
  assert.equal(normalizeDictation(" 你 好 \n 吗？ "), "你好嗎");
});

test("accepts valid alternate answers and scores normalized content", () => {
  assert.equal(scoreDictation("我是学生。", ["我是学生", "我 是 学生"]), "matched");
  assert.equal(scoreDictation("我想喝茶", ["我是老师"]), "missed");
});

test("selects listening cue by time and returns null for missing cues", () => {
  const cues = [
    { id: "a", startMs: 0, endMs: 1800, text: "你好" },
    { id: "b", startMs: 1800, endMs: 3500, text: "你好吗" },
  ];
  assert.equal(selectListeningCue(cues, 900)?.id, "a");
  assert.equal(selectListeningCue(cues, 2400)?.id, "b");
  assert.equal(selectListeningCue(cues, 4000), null);
  assert.equal(selectListeningCue([], 0), null);
});
