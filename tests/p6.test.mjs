import assert from "node:assert/strict";
import test from "node:test";
import { gradeWritingDraft, translationRubric, scoreTranslation } from "../packages/core/src/writing.ts";
import { normalizeCommunityScope, validateCommunityAction } from "../packages/core/src/community.ts";

test("writing draft produces checklist and never auto grades with AI", () => {
  const report = gradeWritingDraft("尊敬的同事您好，我想学习汉语，也希望预订明天的会议。谢谢您的帮助。", "email");
  assert.equal(report.label, "Tự kiểm checklist");
  assert.equal(report.complete, true);
  assert.equal(report.hanziCount > 0, true);
  assert.equal(report.needsAi, false);
});

test("translation rubric preserves meaning, tone, terminology and omissions", () => {
  assert.deepEqual(translationRubric(), ["meaning", "tone", "terminology", "omission"]);
  assert.equal(scoreTranslation({ meaning: true, tone: true, terminology: true, omission: true }).complete, true);
});

test("community scope defaults private and rejects cross-age or public-first sharing", () => {
  assert.equal(normalizeCommunityScope(undefined), "private");
  assert.equal(validateCommunityAction({ scope: "preview", adultsOnly: true, childInvolved: false }).ok, true);
  assert.equal(validateCommunityAction({ scope: "public", adultsOnly: true, childInvolved: false }).ok, false);
  assert.equal(validateCommunityAction({ scope: "private", adultsOnly: true, childInvolved: true }).ok, false);
});
