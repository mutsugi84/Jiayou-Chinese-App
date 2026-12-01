import { NextResponse } from "next/server";
import { supabaseServer } from "@/platform/supabase";

const tables = {
  profiles: ["user_id"],
  progress: ["pack_id", "pack_revision"],
  study_events: ["event_id"],
  review_cards: ["card_id"],
  review_logs: ["id"],
  reports: ["id"],
  consents: ["consent_type", "version"],
};

export async function GET() {
  const client = await supabaseServer();
  const user = client && (await client.auth.getUser()).data.user;
  if (!client || !user) return new Response(null, { status: 401 });
  const exported = [];
  for (const [table, order] of Object.entries(tables)) {
    const records: object[] = [];
    for (let offset = 0;; offset += 500) {
      let query = client.from(table).select("*").eq("user_id", user.id);
      for (const column of order) query = query.order(column);
      const { data, error } = await query.range(offset, offset + 499);
      if (error) return new Response(null, { status: 503 });
      records.push(...data);
      if (data.length < 500) break;
    }
    exported.push([table, records]);
  }
  return NextResponse.json({
    account: { id: user.id, email: user.email ?? null, createdAt: user.created_at },
    data: Object.fromEntries(exported),
  }, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": 'attachment; filename="jiayou-data.json"',
    },
  });
}
