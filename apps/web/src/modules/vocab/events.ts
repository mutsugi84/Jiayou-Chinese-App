import { cardKinds, type CardKind } from "@jiayou/core/vocab-review";
import type { StudyEvent } from "@jiayou/content-schema/study";

/**
 * Sự kiện từ vựng được đóng gói vào bảng `study_events` đã có (idempotent theo event id, RLS có sẵn):
 * packId = "vocab-<hành động>", choiceId ≤ 64 ký tự mang phần còn lại.
 */
export const vocabRevision = 1;
export const vocabSchemaVersion = 1;

export type VocabRating = 1 | 2 | 3 | 4;
export type VocabAction =
  | { kind: "save" | "drop" | "hold" | "resume"; senseId: string }
  | { kind: "rate"; senseId: string; card: CardKind; rating: VocabRating }
  | { kind: "undo"; target: string };

const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const isSenseId = (value: string) => value.length >= 1 && value.length <= 50 && idPattern.test(value);

const simpleKinds = ["save", "drop", "hold", "resume"] as const;

export function vocabEvent(action: VocabAction, now: Date = new Date(), id: string = globalThis.crypto.randomUUID()): StudyEvent {
  const base = { id, revision: vocabRevision, schemaVersion: vocabSchemaVersion, occurredAt: now.toISOString() };
  if (action.kind === "rate") {
    return { ...base, packId: "vocab-rate", choiceId: `${action.card}:${action.senseId}:${action.rating}` };
  }
  if (action.kind === "undo") return { ...base, packId: "vocab-undo", choiceId: action.target };
  return { ...base, packId: "vocab-" + action.kind, choiceId: action.senseId };
}

/** Giải mã và kiểm tra chặt; trả null cho mọi sự kiện không hợp lệ (máy chủ và trình duyệt dùng cùng hàm). */
export function decodeVocabEvent(event: StudyEvent): VocabAction | null {
  if (!event.packId.startsWith("vocab-") || event.revision !== vocabRevision || event.schemaVersion !== vocabSchemaVersion) return null;
  const verb = event.packId.slice("vocab-".length);
  if ((simpleKinds as readonly string[]).includes(verb)) {
    return isSenseId(event.choiceId) ? { kind: verb as (typeof simpleKinds)[number], senseId: event.choiceId } : null;
  }
  if (verb === "undo") return uuidPattern.test(event.choiceId) ? { kind: "undo", target: event.choiceId } : null;
  if (verb !== "rate") return null;
  const first = event.choiceId.indexOf(":");
  const last = event.choiceId.lastIndexOf(":");
  if (first <= 0 || last <= first) return null;
  const card = event.choiceId.slice(0, first);
  const senseId = event.choiceId.slice(first + 1, last);
  const rating = Number(event.choiceId.slice(last + 1));
  if (!(cardKinds as readonly string[]).includes(card) || !isSenseId(senseId)) return null;
  if (rating !== 1 && rating !== 2 && rating !== 3 && rating !== 4) return null;
  return { kind: "rate", senseId, card: card as CardKind, rating };
}

export const isVocabEvent = (event: StudyEvent) => decodeVocabEvent(event) !== null;
