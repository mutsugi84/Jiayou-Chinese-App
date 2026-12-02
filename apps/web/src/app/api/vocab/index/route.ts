import { NextResponse } from "next/server";
import { vocabIndex } from "@/modules/vocab/catalog.server";

// Danh mục rút gọn, công khai và tĩnh: dùng để duyệt, tìm kiếm và tách từ trong câu.
export const dynamic = "force-static";

export function GET() {
  return NextResponse.json({ version: 1, items: vocabIndex }, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" },
  });
}
