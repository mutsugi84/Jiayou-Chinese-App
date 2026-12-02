import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";

const manifestSchema = z.object({
  version: z.literal(1),
  images: z.array(
    z.object({
      senseId: z.string().min(1),
      file: z.string().min(1),
      alt: z.string(),
      width: z.number(),
      height: z.number(),
      source: z.string(),
      license: z.string(),
    }),
  ),
});

type Ctx = { root: string; senseIds: Set<string> };

export default async function checkImages(ctx: Ctx): Promise<string[]> {
  const issues: string[] = [];
  let raw: string;
  try {
    raw = await readFile(join(ctx.root, "content", "zh", "phase2", "images-hsk1.json"), "utf8");
  } catch {
    return ["thiếu tệp images-hsk1.json"];
  }
  const parsed = manifestSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) return [`images-hsk1.json sai cấu trúc: ${parsed.error.message.slice(0, 200)}`];
  const images = parsed.data.images;
  if (images.length < 30) issues.push(`chỉ có ${images.length} ảnh, cần ít nhất 30`);
  const seen = new Set<string>();
  for (const image of images) {
    const tag = image.senseId;
    if (seen.has(image.senseId)) issues.push(`${tag}: trùng senseId`);
    seen.add(image.senseId);
    if (!ctx.senseIds.has(image.senseId)) issues.push(`${tag}: senseId không tồn tại trong từ vựng`);
    if (image.alt.trim() === "") issues.push(`${tag}: alt rỗng`);
    let svg: string;
    try {
      svg = await readFile(join(ctx.root, "apps", "web", "public", "img", "vocab", image.file), "utf8");
    } catch {
      issues.push(`${tag}: thiếu tệp ${image.file}`);
      continue;
    }
    if (Buffer.byteLength(svg) > 3072) issues.push(`${tag}: SVG lớn hơn 3 KB`);
    if (!svg.trimStart().startsWith("<svg")) issues.push(`${tag}: không bắt đầu bằng <svg`);
    if (!svg.includes('viewBox="0 0 120 120"')) issues.push(`${tag}: thiếu viewBox 0 0 120 120`);
    if (!/<title>[^<]+<\/title>/.test(svg)) issues.push(`${tag}: thiếu <title>`);
    if (/<script/i.test(svg)) issues.push(`${tag}: chứa <script`);
    if (/<image/i.test(svg)) issues.push(`${tag}: chứa <image`);
    if (/href/i.test(svg)) issues.push(`${tag}: chứa href`);
    if (/\son[a-z]+\s*=/i.test(svg)) issues.push(`${tag}: chứa thuộc tính on*=`);
  }
  return issues;
}
