import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { grammarSchema } from "./phase2-grammar.ts";
import { pinyinMismatch } from "./phase2-content.ts";

interface Ctx {
  root: string;
  allowedHan: Set<string>;
  pinyinOf: (hanzi: string) => string[];
  senseIds: Set<string>;
}

/** Chữ chức năng/số đếm mà chính các điểm ngữ pháp cần dạy nhưng chưa nằm trong từ khóa HSK 1 của bộ từ vựng. */
const GRAMMAR_EXTRA_HAN = new Set([..."吗呢的在很都也了会能可请几和跟两二三四五六七八九十"]);
const MIN_POINTS = 16;
const han = (value: string) => value.match(/\p{Script=Han}/gu) ?? [];
const sortedHan = (value: string) => han(value).sort().join("");

export default async function checkGrammar(ctx: Ctx): Promise<string[]> {
  const issues: string[] = [];
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(join(ctx.root, "content", "zh", "phase2", "grammar-hsk1.json"), "utf8"));
  } catch (error) {
    return [`không đọc được grammar-hsk1.json (${error instanceof Error ? error.message : String(error)})`];
  }
  const parsed = grammarSchema.safeParse(raw);
  if (!parsed.success) {
    return parsed.error.issues.map((issue) => `schema: ${issue.path.join(".")}: ${issue.message}`);
  }
  const { points } = parsed.data;
  if (points.length < MIN_POINTS) issues.push(`chỉ có ${points.length} điểm ngữ pháp (cần ≥ ${MIN_POINTS})`);

  const ids = points.map((point) => point.id);
  for (const dup of new Set(ids.filter((value, index) => ids.indexOf(value) !== index))) issues.push(`${dup}: id trùng`);
  const idSet = new Set(ids);

  const scope = (pointId: string, where: string, value: string) => {
    for (const char of new Set(han(value))) {
      if (!ctx.allowedHan.has(char) && !GRAMMAR_EXTRA_HAN.has(char)) issues.push(`${pointId}: ${where}: character "${char}" not in allowed scope ("${value}")`);
    }
  };
  const pinyin = (pointId: string, where: string, hanzi: string, written: string) => {
    const mismatch = pinyinMismatch(hanzi, written, ctx.pinyinOf);
    if (mismatch) issues.push(`${pointId}: ${where} "${hanzi}" ${mismatch}`);
  };

  for (const point of points) {
    const pid = point.id;
    point.examples.forEach((example, index) => {
      pinyin(pid, `ví dụ ${index + 1}`, example.hanzi, example.pinyin);
      scope(pid, `ví dụ ${index + 1}`, example.hanzi);
    });
    for (const mistake of point.commonMistakes) {
      pinyin(pid, "câu đúng", mistake.right.hanzi, mistake.right.pinyin);
      scope(pid, "câu đúng", mistake.right.hanzi);
      scope(pid, "câu sai", mistake.wrong.hanzi);
      if (mistake.wrong.hanzi === mistake.right.hanzi) issues.push(`${pid}: câu sai trùng câu đúng ("${mistake.wrong.hanzi}")`);
    }
    for (const senseId of point.relatedSenseIds) {
      if (!ctx.senseIds.has(senseId)) issues.push(`${pid}: relatedSenseId "${senseId}" không có trong từ vựng`);
    }
    if (point.contrast?.withPointId && !idSet.has(point.contrast.withPointId)) issues.push(`${pid}: contrast.withPointId "${point.contrast.withPointId}" không tồn tại`);

    const practiceIds = point.practice.map((item) => item.id);
    if (new Set(practiceIds).size !== practiceIds.length) issues.push(`${pid}: id bài luyện trùng`);
    for (const item of point.practice) {
      const where = `bài ${item.id}`;
      scope(pid, where, item.prompt);
      if (item.kind === "choose") {
        const choiceIds = item.choices.map((choice) => choice.id);
        if (new Set(choiceIds).size !== choiceIds.length) issues.push(`${pid}: ${where}: id lựa chọn trùng`);
        for (const answer of item.answerIds) if (!choiceIds.includes(answer)) issues.push(`${pid}: ${where}: answerId "${answer}" không nằm trong choices`);
        if (item.answerIds.length >= item.choices.length) issues.push(`${pid}: ${where}: mọi lựa chọn đều là đáp án`);
        for (const choice of item.choices) scope(pid, where, choice.text);
      } else if (item.kind === "reorder") {
        const want = sortedHan(item.tokens.join(""));
        item.tokens.forEach((token) => scope(pid, where, token));
        for (const answer of item.accepted) {
          scope(pid, where, answer);
          if (sortedHan(answer) !== want) issues.push(`${pid}: ${where}: đáp án "${answer}" không phải hoán vị của tokens`);
        }
      } else {
        scope(pid, where, item.given);
        for (const answer of item.accepted) {
          scope(pid, where, answer);
          if (answer === item.given) issues.push(`${pid}: ${where}: đáp án trùng câu đề`);
        }
      }
    }
  }
  return issues;
}
