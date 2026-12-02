import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { hsk23PackSchema } from "../packages/content-schema/src/hsk23.ts";

test("HSK2 and HSK3 preview packs validate and remain explicitly preview", async () => {
  for (const level of ["hsk2", "hsk3"]) {
    const raw = await readFile(new URL(`../content/zh/phase5/${level}-preview.json`, import.meta.url), "utf8");
    const pack = hsk23PackSchema.parse(JSON.parse(raw));
    assert.equal(pack.label, "Bản xem trước");
    assert.equal(pack.status, "auto-checked");
  }
});
