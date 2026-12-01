import { catalog } from "@/modules/phase1/catalog";
import { appOrigin, supabaseServer } from "@/platform/supabase";
import { phase1ReportSchema } from "@jiayou/content-schema/study";
import { takeRateLimit } from "@/platform/rate-limit";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== appOrigin()) return new Response(null, { status: 403 });
  const client = await supabaseServer();
  const user = client && (await client.auth.getUser()).data.user;
  if (!client || !user) return new Response(null, { status: 401 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = phase1ReportSchema.safeParse(body);
  if (!parsed.success) return new Response(null, { status: 400 });
  const { lessonId, cardId, description } = parsed.data;
  const lesson = catalog.lessons.find(({ id }) => id === lessonId);
  if (!lesson?.introduces.includes(cardId)) return new Response(null, { status: 404 });
  if (!takeRateLimit("report:" + user.id, 5, 60_000)) {
    return new Response(null, { status: 429, headers: { "Retry-After": "60" } });
  }
  const { error } = await client.from("reports").insert({
    user_id: user.id,
    pack_id: "phase1",
    pack_revision: catalog.version,
    lesson_id: lessonId,
    card_id: cardId,
    issue_type: "other",
    description: description || "Người học báo lỗi nội dung từ thẻ.",
  });
  return new Response(null, { status: error ? 503 : 201 });
}
