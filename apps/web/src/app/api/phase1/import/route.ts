import { NextResponse } from "next/server";
import { phase1ImportSchema } from "@jiayou/content-schema/study";
import { appOrigin, supabaseServer } from "@/platform/supabase";

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  if (request.headers.get("origin") !== appOrigin()) return new Response(null, { status: 403 });
  const client = await supabaseServer();
  const user = client && (await client.auth.getUser()).data.user;
  if (!client || !user) return new Response(null, { status: 401 });

  const raw = await request.text();
  if (raw.length > 512) return new Response(null, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return new Response(null, { status: 400 }); }
  const parsed = phase1ImportSchema.safeParse(body);
  if (!parsed.success) return new Response(null, { status: 400 });
  if (parsed.data.scope !== user.id) return new Response(null, { status: 409 });

  const lesson = "p1-person-draft";
  const { error } = await client.from("progress").upsert({
    user_id: user.id,
    pack_id: lesson,
    pack_revision: 1,
    completed_lessons: parsed.data.completed ? [lesson] : [],
    current_lesson: parsed.data.completed ? null : lesson,
    current_step: parsed.data.completed ? 8 : parsed.data.step,
    last_studied_at: new Date().toISOString(),
  }, { onConflict: "user_id,pack_id,pack_revision", ignoreDuplicates: true });
  return error ? new Response(null, { status: 503 }) : NextResponse.json({ ok: true }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
