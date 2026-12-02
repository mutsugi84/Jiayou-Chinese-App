import assert from "node:assert/strict";
import test from "node:test";
import {
  createExamAttempt,
  saveExamAnswer,
  startExam,
  submitExam,
  expireExam,
  scoreObjective,
  validateFormVersion,
} from "../packages/core/src/exam.ts";

const form = {
  id: "hsk1-mock-1",
  blueprintId: "hsk1-mock",
  revision: 1,
  durationMs: 60_000,
  label: "Luyện tập mô phỏng, không phải đề thi chính thức",
  sections: [
    { id: "reading", title: "Đọc", questions: [
      { id: "q1", prompt: "你好 nghĩa là gì?", choices: [{ id: "a", text: "Xin chào" }, { id: "b", text: "Tạm biệt" }], answerId: "a" },
      { id: "q2", prompt: "谢谢 nghĩa là gì?", choices: [{ id: "a", text: "Cảm ơn" }, { id: "b", text: "Không có chi" }], answerId: "a" },
    ] },
  ],
  source: "Tự soạn trong Jiayou",
  rights: "Bản quyền nội bộ Jiayou",
  hash: "fixture-hash",
};

test("form validator rejects missing immutable fields", () => {
  assert.equal(validateFormVersion(form).ok, true);
  assert.equal(validateFormVersion({ ...form, hash: "" }).ok, false);
});

test("attempt state machine saves answers once and resumes from persisted step", () => {
  const attempt = createExamAttempt(form, "attempt-1");
  assert.equal(attempt.status, "ready");
  const started = { ...attempt, status: "in_progress", startedAt: 1_000 };
  const saved = saveExamAnswer(started, "q1", "a", 1_100);
  const duplicate = saveExamAnswer(saved, "q1", "b", 1_200);
  assert.deepEqual(saved.answers, duplicate.answers);
  assert.equal(duplicate.answers.q1, "a");
  assert.equal(duplicate.status, "in_progress");
});

test("duplicate submit and expiry are deterministic", () => {
  const attempt = createExamAttempt(form, "attempt-2");
  const active = startExam(attempt, form, 1_000);
  const answered = saveExamAnswer(active, "q1", "a", 1_100);
  const submitted = submitExam(answered, 2_000);
  assert.equal(submitted.status, "submitted");
  assert.equal(submitExam(submitted, 2_100).status, "submitted");
  const expired = expireExam(active, 61_001);
  assert.equal(expired.status, "expired");
});

test("objective score returns correct/total and never predicts HSK level", () => {
  const report = scoreObjective(form, { q1: "a", q2: "b" });
  assert.deepEqual(report, { correct: 1, total: 2, label: "Tự chấm khách quan", predictedHskLevel: null });
});
