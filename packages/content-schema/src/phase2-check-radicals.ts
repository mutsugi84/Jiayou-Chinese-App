import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { radicalsSchema } from "./phase2-radicals.ts";
import { pinyinMismatch, type PinyinOf } from "./phase2-content.ts";

interface Context {
  root: string;
  allowedHan: Set<string>;
  pinyinOf: PinyinOf;
}

const oneHan = /^\p{Script=Han}$/u;

// Chữ đa âm mà từ điển mặc định chọn âm khác với nghĩa dùng trong HSK 1.
const readingOverrides: Record<string, string> = { "教": "jiāo" };

function pinyinIssue(char: string, written: string, pinyinOf: PinyinOf): string | null {
  if (readingOverrides[char] === written.normalize("NFC")) return null;
  return pinyinMismatch(char, written, pinyinOf);
}

export default async function checkRadicals(ctx: Context): Promise<string[]> {
  const issues: string[] = [];
  let raw: string;
  try {
    raw = await readFile(join(ctx.root, "content", "zh", "phase2", "radicals-hsk1.json"), "utf8");
  } catch {
    return [];
  }
  const parsed = radicalsSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    return parsed.error.issues.map((item) => `schema ${item.path.join(".")}: ${item.message}`);
  }
  const { radicals, families } = parsed.data;
  if (radicals.length < 30) issues.push(`cần ít nhất 30 bộ thủ, hiện có ${radicals.length}`);

  const radicalIds = new Set<string>();
  const radicalGlyphs = new Set<string>();
  for (const radical of radicals) {
    if (radicalIds.has(radical.id)) issues.push(`id bộ thủ trùng: ${radical.id}`);
    radicalIds.add(radical.id);
    radicalGlyphs.add(radical.glyph);
    for (const variant of radical.variants) radicalGlyphs.add(variant);
    const seen = new Set<string>();
    for (const example of radical.exampleChars) {
      const where = `${radical.id}/${example.char}`;
      if (!oneHan.test(example.char)) issues.push(`${where}: phải là đúng một chữ Hán`);
      else if (!ctx.allowedHan.has(example.char)) issues.push(`${where}: chữ không nằm trong từ khóa HSK 1`);
      if (seen.has(example.char)) issues.push(`${where}: chữ ví dụ trùng trong cùng bộ`);
      seen.add(example.char);
      const mismatch = pinyinIssue(example.char, example.pinyin, ctx.pinyinOf);
      if (mismatch) issues.push(`${where}: ${mismatch}`);
    }
    if (radical.exampleChars.length < 2 && !radical.noteVi) {
      issues.push(`${radical.id}: dưới 2 chữ ví dụ thì cần noteVi giải thích`);
    }
    if (radical.exampleChars.length === 0) issues.push(`${radical.id}: chưa có chữ ví dụ`);
  }

  const familyIds = new Set<string>();
  for (const family of families) {
    if (familyIds.has(family.id)) issues.push(`id họ chữ trùng: ${family.id}`);
    familyIds.add(family.id);
    if (family.members.length < 2) issues.push(`${family.id}: cần ít nhất 2 thành viên`);
    for (const member of family.members) {
      const where = `${family.id}/${member.char}`;
      if (!oneHan.test(member.char)) issues.push(`${where}: phải là đúng một chữ Hán`);
      else if (!ctx.allowedHan.has(member.char)) issues.push(`${where}: chữ không nằm trong từ khóa HSK 1`);
      const mismatch = pinyinIssue(member.char, member.pinyin, ctx.pinyinOf);
      if (mismatch) issues.push(`${where}: ${mismatch}`);
      if (!radicalGlyphs.has(member.semanticRadical)) issues.push(`${where}: semanticRadical "${member.semanticRadical}" không có trong danh sách bộ thủ`);
    }
  }
  return issues;
}
