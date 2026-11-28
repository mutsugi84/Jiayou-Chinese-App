import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { test } from "node:test";

test("preview serves the three screens and their assets", { timeout: 5000 }, async (t) => {
  const server = spawn(process.execPath, ["scripts/serve.mjs"], {
    env: { ...process.env, JIAYOU_PREVIEW_PORT: "0" },
  });
  t.after(() => server.kill());
  const [ready] = await once(server.stdout, "data");
  const url = ready.toString().trim().split(" ").at(-1);
  const page = await fetch(url);
  assert.equal(page.status, 200);
  const html = await page.text();
  for (const screen of ["hom-nay", "bai-hoc", "phan-hoi"]) {
    assert.ok(html.includes('id="' + screen + '"'));
  }
  for (const asset of ["styles.css", "content.js", "app.js"]) {
    assert.equal((await fetch(url + "/" + asset)).status, 200);
  }
  assert.equal((await fetch(url + "/missing")).status, 404);
});

test("draft fixture links a unique answer and distinct teaching sample", async () => {
  const source = await readFile(new URL("../prototype/content.js", import.meta.url), "utf8");
  const lesson = runInNewContext(source + "\nlesson");
  assert.equal(lesson.status, "draft");
  assert.equal(lesson.outcome, "JIAYOU-INTRO-ORDER-01");
  assert.equal(new Set(lesson.choices.map(({ id }) => id)).size, lesson.choices.length);
  const answer = lesson.choices.find(({ id }) => id === lesson.answerId);
  assert.ok(answer?.text.includes("两杯茶"));
  assert.notEqual(answer.text, lesson.sample.hanzi);
});
