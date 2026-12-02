import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";

const indexSchema = z.object({
  version: z.literal(1),
  source: z.object({ package: z.string().min(1), version: z.string().min(1), url: z.string().min(1), license: z.string().min(1) }).passthrough(),
  chars: z.array(z.string()),
  missing: z.array(z.string()),
}).strict();

const strokeSchema = z.object({
  char: z.string(),
  strokes: z.array(z.string().min(1)).min(1),
  medians: z.array(z.array(z.array(z.number()).length(2)).min(2)).min(1),
  radStrokes: z.array(z.number()).optional(),
  notice: z.string().optional(),
}).strict();

interface Context { root: string; allowedHan: Set<string> }

export default async function checkStrokes(ctx: Context): Promise<string[]> {
  const issues: string[] = [];
  const dir = join(ctx.root, "content", "zh", "strokes");
  let raw: string;
  try {
    raw = await readFile(join(dir, "index.json"), "utf8");
  } catch {
    return ["strokes: thiếu content/zh/strokes/index.json"];
  }
  const parsed = indexSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) return [`strokes: index.json không hợp lệ (${parsed.error.issues[0]?.message ?? "lỗi"})`];
  const index = parsed.data;
  const all = [...index.chars, ...index.missing];
  if (new Set(all).size !== all.length) issues.push("strokes: chars/missing có chữ trùng");
  for (const ch of index.chars) {
    if ([...ch].length !== 1) { issues.push(`strokes: mục "${ch}" trong chars không phải một chữ`); continue; }
    const hex = ch.codePointAt(0)?.toString(16) ?? "";
    let data: unknown;
    try {
      data = JSON.parse(await readFile(join(dir, `${hex}.json`), "utf8"));
    } catch {
      issues.push(`strokes: ${ch} thiếu tệp ${hex}.json`);
      continue;
    }
    const result = strokeSchema.safeParse(data);
    if (!result.success) { issues.push(`strokes: ${hex}.json không hợp lệ (${result.error.issues[0]?.message ?? "lỗi"})`); continue; }
    if (result.data.char !== ch) issues.push(`strokes: ${hex}.json có char "${result.data.char}" không khớp "${ch}"`);
    if (result.data.strokes.length !== result.data.medians.length) issues.push(`strokes: ${hex}.json strokes và medians khác độ dài`);
  }
  const listed = new Set(all);
  for (const ch of ctx.allowedHan) {
    if (!listed.has(ch)) issues.push(`strokes: chữ ${ch} của từ khóa HSK 1 không có trong chars hay missing`);
  }
  return issues;
}
