import { NextResponse } from "next/server";
import { getSensesByIds } from "@/modules/vocab/catalog.server";
import { isSenseId } from "@/modules/vocab/events";

export function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("ids") ?? "";
  const ids = [...new Set(raw.split(",").map((id) => id.trim()).filter(Boolean))];
  if (!ids.length || ids.length > 40 || !ids.every(isSenseId)) return NextResponse.json({ error: "ids" }, { status: 400 });
  return NextResponse.json({ senses: getSensesByIds(ids) }, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" } });
}
