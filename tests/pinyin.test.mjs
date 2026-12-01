import assert from "node:assert/strict";
import test from "node:test";
import { parsePinyinSyllable, phraseTones, samePinyinSyllable } from "../packages/lang-zh/src/pinyin.ts";

test("pinyin matches diacritics and numbered keyboard input without erasing tone or umlaut", () => {
  assert.deepEqual(parsePinyinSyllable("  SHUǏ "), { letters: "shui", tone: 3 });
  assert.ok(samePinyinSyllable("nǚ", "nu:3"));
  assert.ok(samePinyinSyllable("nǚ", "nv3"));
  assert.ok(samePinyinSyllable("ma", "ma0"));
  assert.ok(samePinyinSyllable("ma", "ma5"));
  assert.ok(!samePinyinSyllable("shuǐ", "shui4"));
  assert.ok(!samePinyinSyllable("nǚ", "nu3"));
  for (const malformed of ["hǎo3", "ḿa", "á̀", "ma8", ""]) assert.equal(parsePinyinSyllable(malformed), null);
});

test("basic phrase tones retain the stored syllables", () => {
  const phrase = (input) => phraseTones(input.map(parsePinyinSyllable));
  assert.deepEqual(phrase(["nǐ", "hǎo"]), [2, 3]);
  assert.deepEqual(phrase(["bù", "dà"]), [2, 4]);
  assert.deepEqual(phrase(["yī", "dà"]), [2, 4]);
  assert.deepEqual(phrase(["yī", "bā"]), [4, 1]);
  assert.deepEqual(phrase(["yī", "rén"]), [4, 2]);
  assert.deepEqual(phrase(["yī", "wǒ"]), [4, 3]);
  assert.deepEqual(phrase(["yī", "ma"]), [1, 5]);
  assert.deepEqual(phrase(["nǐ"]), [3]);
});
