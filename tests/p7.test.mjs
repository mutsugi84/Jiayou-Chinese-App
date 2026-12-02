import assert from "node:assert/strict";
import test from "node:test";
import { validateHsk79Form, scoreForm5 } from "../packages/core/src/hsk79.ts";
import { publishRevision, rollbackRevision, addAudit } from "../packages/core/src/adm.ts";

const form = {
  id: "hsk79-mock-1",
  revision: 1,
  label: "Luyện tập mô phỏng, không phải đề thi chính thức",
  sections: ["listening", "reading", "writing", "translation", "speaking"],
  source: "Nội dung tự soạn trong Jiayou",
  rights: "Bản quyền nội bộ",
  hash: "hsk79-v1",
};

test("Hsk79 form has exactly five parts and no predicted score", () => {
  assert.equal(validateHsk79Form(form).ok, true);
  assert.equal(validateHsk79Form({ ...form, sections: ["listening"] }).ok, false);
  assert.equal(scoreForm5(form, { listening: 1, reading: 1 }).predictedLevel, null);
});

test("publish locks when rights or review are missing", () => {
  const draft = { id: "lesson-1", revision: 1, validator: true, rights: false, review: false };
  assert.equal(publishRevision(draft).ok, false);
  assert.equal(publishRevision({ ...draft, rights: true, review: true }).ok, true);
});

test("rollback and audit preserve immutable revision history", () => {
  const audit = addAudit([], "editor", "publish", "lesson-1", "revision-1");
  assert.equal(audit.length, 1);
  assert.equal(rollbackRevision({ revision: 2 }, 1).revision, 1);
});
