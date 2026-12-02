import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { readingSchema } from "./phase2-reading.ts";
import { pinyinMismatch } from "./phase2-content.ts";
import type { PinyinOf } from "./phase2-content.ts";

interface Ctx { root: string; allowedHan: Set<string>; pinyinOf: PinyinOf; senseIds: Set<string> }

export default async function checkReading(ctx: Ctx): Promise<string[]> {
  const issues: string[] = [];
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(join(ctx.root, "content/zh/phase2/reading-hsk1.json"), "utf8"));
  } catch (error) {
    return [`reading: không đọc được reading-hsk1.json (${error instanceof Error ? error.message : String(error)})`];
  }
  const parsed = readingSchema.safeParse(raw);
  if (!parsed.success) {
    return parsed.error.issues.map((item) => `reading: schema ${item.path.join(".")}: ${item.message}`);
  }
  const seen = new Set<string>();
  const unique = (id: string) => {
    if (seen.has(id)) issues.push(`reading: id trùng "${id}"`);
    seen.add(id);
  };
  const checkText = (where: string, hanzi: string, pinyin: string) => {
    for (const char of new Set(hanzi.match(/\p{Script=Han}/gu) ?? [])) {
      if (!ctx.allowedHan.has(char)) issues.push(`reading: ${where}: chữ "${char}" ngoài tập cho phép`);
    }
    const mismatch = pinyinMismatch(hanzi, pinyin, ctx.pinyinOf);
    if (mismatch) issues.push(`reading: ${where}: ${mismatch}`);
  };
  for (const passage of parsed.data.passages) {
    unique(passage.id);
    checkText(`${passage.id} tiêu đề`, passage.title.hanzi, passage.title.pinyin);
    for (const sentence of passage.sentences) {
      unique(sentence.id);
      checkText(sentence.id, sentence.hanzi, sentence.pinyin);
      if (sentence.tokens.map((token) => token.text).join("") !== sentence.hanzi) {
        issues.push(`reading: ${sentence.id}: tokens nối lại không khớp hanzi`);
      }
      for (const token of sentence.tokens) {
        if (token.senseId && !ctx.senseIds.has(token.senseId)) issues.push(`reading: ${sentence.id}: senseId "${token.senseId}" không tồn tại`);
      }
    }
    for (const question of passage.questions) {
      unique(question.id);
      const ids = question.choices.map((choice) => choice.id);
      if (new Set(ids).size !== ids.length) issues.push(`reading: ${question.id}: id lựa chọn trùng`);
      if (!ids.includes(question.answerId)) issues.push(`reading: ${question.id}: answerId không thuộc choices`);
    }
  }
  return issues;
}
