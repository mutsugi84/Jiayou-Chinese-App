import { NextResponse } from "next/server";
import { appOrigin, supabaseServer } from "@/platform/supabase";
import { parseStudyEvent, type StudyEvent } from "@jiayou/lang-zh/lesson";
import { studyBatchSchema } from "@jiayou/content-schema/study";
import { decodeCatalogEvent } from "@/modules/phase1/catalog";
import { isVocabEvent } from "@/modules/vocab/events";

function reply(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request: Request) {
  const client = await supabaseServer();
  if (!client) return reply({ scope: "guest" });
  const { data, error } = await client.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") return reply({}, 503);
  if (!data.user) return reply({ scope: "guest" });
  const params = new URL(request.url).searchParams;
  if (params.has("phase1") || params.has("vocab")) {
    const prefix = params.has("vocab") ? "vocab-%" : "phase1-%";
    const events: StudyEvent[] = [];
    for (let offset = 0;; offset += 500) {
      const result = await client.from("study_events")
        .select("event_id,pack_id,pack_revision,schema_version,choice_id,occurred_at")
        .eq("user_id", data.user.id).like("pack_id", prefix)
        .order("occurred_at").order("event_id").range(offset, offset + 499);
      if (result.error) return reply({}, 503);
      for (const row of result.data) {
        events.push({
          id: row.event_id, packId: row.pack_id, revision: row.pack_revision,
          schemaVersion: row.schema_version, choiceId: row.choice_id, occurredAt: new Date(row.occurred_at).toISOString(),
        });
      }
      if (result.data.length < 500) return reply({ scope: data.user.id, events });
    }
  }
  const { count, error: countError } = await client.from("study_events")
    .select("event_id", { count: "exact", head: true }).eq("user_id", data.user.id);
  return reply({ scope: data.user.id, syncedCount: countError ? null : count });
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
  const batch = studyBatchSchema.safeParse(payload);
  if (!batch.success) return reply({ error: "Dữ liệu lượt học không hợp lệ." }, 400);
  const events: StudyEvent[] = [];
  for (const input of batch.data.events) {
    const event = decodeCatalogEvent(input) || isVocabEvent(input) ? input : parseStudyEvent(input);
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
