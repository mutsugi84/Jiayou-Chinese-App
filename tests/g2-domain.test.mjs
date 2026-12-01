import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { audioManifest, dialogue, pack, parseStudyEvent, checkWriting } from "../packages/lang-zh/src/lesson.ts";
import { buildPlan } from "@jiayou/core";
import { goals, planFor, reviewAfter } from "../apps/web/src/modules/study/session.ts";

test("ten-minute plan and vocabulary review use deterministic rules", () => {
  for (const { id } of goals) {
    const plan = planFor(id, 10);
    assert.equal(plan.blocks.reduce((total, block) => total + block.minutes, 0), 10);
  }
  assert.deepEqual(reviewAfter(2, false, 1_000), { dueAt: 601_000, rounds: 0 });
  assert.deepEqual(reviewAfter(0, true, 1_000), { dueAt: 86_401_000, rounds: 1 });
  const secondLanguage = { title: "Greeting", explanations: { travel: "Practice" }, blocks: [{ label: "Listen", minutes: 10 }] };
  assert.equal(buildPlan("travel", 10, secondLanguage).explanation, "Practice");
});

test("writing feedback accepts common variants and checks order of old and new dishes", () => {
  assert.ok(checkWriting("请把面换成米饭。"));
  assert.ok(checkWriting("能不能帮我把面条换成一碗米饭？"));
  assert.ok(!checkWriting("请把米饭换成面。"));
  assert.ok(!checkWriting("请给我一碗米饭。"));
});

test("revision 1 events remain valid after upgrading to revision 2", () => {
  const event = {
    id: randomUUID(), packId: pack.id, revision: 1, schemaVersion: pack.schemaVersion,
    choiceId: pack.answerId, occurredAt: new Date().toISOString(),
  };
  assert.deepEqual(parseStudyEvent(event), event);
  assert.ok(parseStudyEvent({ ...event, revision: 2 }));
  assert.equal(parseStudyEvent({ ...event, revision: 3 }), null);
});

test("offline WAV matches version, checksum and cue positions", async () => {
  await assert.rejects(readFile(new URL("../apps/web/public" + audioManifest.path, import.meta.url)), { code: "ENOENT" });
  const wav = await readFile(new URL("../legacy/g2" + audioManifest.path, import.meta.url));
  assert.equal(audioManifest.packRevision, pack.revision);
  assert.equal(wav.length, audioManifest.bytes);
  assert.equal(createHash("sha256").update(wav).digest("hex"), audioManifest.sha256);
  assert.equal(wav.toString("ascii", 0, 4), "RIFF");
  assert.equal(wav.toString("ascii", 8, 12), "WAVE");
  const duration = wav.readUInt32LE(40) / wav.readUInt32LE(28);
  assert.equal(audioManifest.cues.length, dialogue.length);
  let previousEnd = 0;
  for (const { start, end } of audioManifest.cues) {
    assert.ok(start >= previousEnd && end > start && end <= duration);
    previousEnd = end;
  }
  assert.ok(wav.subarray(44).some((byte) => byte !== 0));
});
