import assert from "node:assert/strict";
import { test } from "node:test";
import { csvLimits, parseCsv, parseImport, toCsv } from "../apps/web/src/modules/vocab/csv.ts";

const rows = [
  { hanzi: "你好", pinyin: "nǐ hǎo", meaning: "Xin chào", hanViet: "", example: "你好，老师。", note: "Câu chào, có dấu phẩy", tags: ["greetings", "HSK 1"] },
  { hanzi: "不客气", pinyin: "bú kè qì", meaning: 'Đừng khách sáo; "không có gì"', hanViet: "bất khách khí", example: "", note: "Dòng 1\nDòng 2", tags: [] },
];

test("export then import round-trips hanzi, pinyin, meaning, example and note", () => {
  const csv = toCsv(rows);
  assert.ok(csv.startsWith("﻿"));
  const result = parseImport(csv);
  assert.equal(result.issues.length, 0);
  assert.deepEqual(result.cards.map(({ hanzi, pinyin, meaning }) => [hanzi, pinyin, meaning]),
    rows.map(({ hanzi, pinyin, meaning }) => [hanzi, pinyin, meaning]));
  assert.equal(result.cards[0].example, "你好，老师。");
  assert.equal(result.cards[1].note, "Dòng 1\nDòng 2");
});

test("tab separated export also parses and quoting survives embedded delimiters", () => {
  const tsv = toCsv(rows, "\t");
  assert.equal(parseImport(tsv).cards.length, 2);
  assert.deepEqual(parseCsv('a,"b,c","d ""e"""\n1,2,3', ",")[0], ["a", "b,c", 'd "e"']);
});

test("spreadsheet formula cells are neutralised on export and restored on import", () => {
  const csv = toCsv([{ hanzi: "好", pinyin: "hǎo", meaning: "=HYPERLINK(\"x\")" }]);
  assert.ok(csv.includes("'=HYPERLINK"));
  assert.equal(parseImport(csv).cards[0].meaning, '=HYPERLINK("x")');
});

test("invalid rows are skipped with a reason and valid rows still import", () => {
  const text = "hanzi,pinyin,meaning\n你好,nǐ hǎo,Xin chào\nabc,abc,không phải Hán\n,hǎo,thiếu chữ\n好,hǎo,Tốt\n";
  const result = parseImport(text);
  assert.equal(result.cards.length, 2);
  assert.deepEqual(result.issues.map(({ row }) => row), [3, 4]);
});

test("duplicates of existing cards and within the file are not imported twice", () => {
  const result = parseImport("好,hǎo,Tốt\n好,hǎo,Tốt\n水,shuǐ,Nước\n", new Set(["水|shuǐ"]));
  assert.equal(result.cards.length, 1);
  assert.equal(result.issues.length, 2);
});

test("size and row limits stop oversized files before parsing", () => {
  assert.equal(parseImport("x".repeat(csvLimits.bytes + 1)).tooBig, true);
  const many = Array.from({ length: csvLimits.rows + 5 }, (_, index) => `字${index},zì,chữ`).join("\n");
  assert.equal(parseImport(many).tooBig, true);
});

test("control characters are stripped and over-long fields rejected", () => {
  const result = parseImport("好,hǎo,Tốt\u0007\n字," + "a".repeat(200) + ",x\n");
  assert.equal(result.cards[0].meaning, "Tốt");
  assert.equal(result.issues[0].reason, "nội dung quá dài");
});
