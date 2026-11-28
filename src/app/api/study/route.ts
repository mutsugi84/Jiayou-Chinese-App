import { NextResponse } from "next/server";
import { appOrigin, supabaseServer } from "@/platform/supabase";
import { parseStudyEvent, type StudyEvent } from "@/modules/study/pack";

function reply(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET() {
  const client = await supabaseServer();
  if (!client) return reply({ scope: "guest" });
  const { data, error } = await client.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") return reply({}, 503);
  return reply({ scope: data.user?.id ?? "guest" });
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== appOrigin()) return reply({}, 403);
  const client = await supabaseServer();
  if (!client) return reply({}, 503);
  const { data } = await client.auth.getUser();
  const user = data.user;
  if (!user) return reply({}, 401);

  const reader = request.body?.getReader();
  if (!reader) return reply({}, 400);
  let body = "";
  let size = 0;
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 32_768) {
      await reader.cancel();
      return reply({}, 413);
    }
    body += decoder.decode(value, { stream: true });
  }
  let payload: { scope?: unknown; events?: unknown } | null;
  try { payload = JSON.parse(body + decoder.decode()); } catch { return reply({}, 400); }

  if (payload?.scope !== user.id) return reply({}, 409);
  if (!Array.isArray(payload.events) || payload.events.length < 1 || payload.events.length > 50) {
    return reply({}, 400);
  }
  const events: StudyEvent[] = [];
  for (const input of payload.events) {
    const event = parseStudyEvent(input);
    if (!event) return reply({}, 400);
    events.push(event);
  }
  const { error } = await client.from("study_events").upsert(
    events.map((event) => ({
      user_id: user.id, event_id: event.id, pack_id: event.packId,
      pack_revision: event.revision, schema_version: event.schemaVersion,
      choice_id: event.choiceId, occurred_at: event.occurredAt,
    })),
    { onConflict: "user_id,event_id", ignoreDuplicates: true },
  );
  return error ? reply({}, 503) : reply({ accepted: events.map(({ id }) => id) });
}
