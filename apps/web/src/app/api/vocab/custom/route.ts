import { NextResponse } from "next/server";
import { customCardsBodySchema } from "@jiayou/content-schema/phase2-content";
import { appOrigin, supabaseServer } from "@/platform/supabase";
import { takeRateLimit } from "@/platform/rate-limit";
import { type CustomSense } from "@/modules/vocab/types";

const defaultDeck = "Của tôi";
function reply(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET() {
  const client = await supabaseServer();
  if (!client) return reply({ scope: "guest", cards: [] });
  const { data } = await client.auth.getUser();
  if (!data.user) return reply({ scope: "guest", cards: [] });
  const result = await client.from("user_cards")
    .select("sense_id,custom_hanzi,custom_pinyin,custom_meaning_vi,custom_example,custom_note,created_at")
    .eq("user_id", data.user.id).like("sense_id", "custom-%").order("created_at").limit(500);
  if (result.error) return reply({}, 503);
  const cards: CustomSense[] = result.data.flatMap((row) => {
    if (!row.custom_hanzi || !row.custom_pinyin || !row.custom_meaning_vi) return [];
    return [{
      id: row.sense_id, hanzi: row.custom_hanzi, pinyin: row.custom_pinyin, meaning: row.custom_meaning_vi,
      example: row.custom_example ?? undefined, note: row.custom_note ?? undefined, createdAt: new Date(row.created_at).toISOString(),
    }];
  });
  return reply({ scope: data.user.id, cards });
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== appOrigin()) return reply({}, 403);
  const client = await supabaseServer();
  if (!client) return reply({}, 503);
  const { data } = await client.auth.getUser();
  const user = data.user;
  if (!user) return reply({}, 401);
  if (Number(request.headers.get("content-length") ?? 0) > 32_768) return reply({}, 413);
  const body: unknown = await request.json().catch(() => null);
  const parsed = customCardsBodySchema.safeParse(body);
  if (!parsed.success) return reply({ error: "invalid" }, 400);
  if (parsed.data.scope !== user.id) return reply({}, 409);
  if (!takeRateLimit("custom:" + user.id, 30, 60_000)) return reply({}, 429);

  const deck = await client.from("user_decks")
    .upsert({ user_id: user.id, name: defaultDeck }, { onConflict: "user_id,name" }).select("id").single();
  if (deck.error || !deck.data) return reply({}, 503);
  if (parsed.data.cards.length) {
    const saved = await client.from("user_cards").upsert(parsed.data.cards.map((card) => ({
      user_id: user.id, deck_id: deck.data.id, sense_id: card.id,
      custom_hanzi: card.hanzi, custom_pinyin: card.pinyin, custom_meaning_vi: card.meaning,
      custom_example: card.example ?? null, custom_note: card.note ?? null,
    })), { onConflict: "deck_id,sense_id" });
    if (saved.error) return reply({}, 503);
  }
  if (parsed.data.removed?.length) {
    const removed = await client.from("user_cards").delete().eq("user_id", user.id).in("sense_id", parsed.data.removed);
    if (removed.error) return reply({}, 503);
  }
  return reply({ accepted: parsed.data.cards.map(({ id }) => id) });
}
