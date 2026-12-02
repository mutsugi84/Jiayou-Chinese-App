import { createReviewCard, reviewCard } from "@jiayou/core/srs";
import { cardKey, studyDayNumber } from "@jiayou/core/vocab-review";
import type { StudyEvent } from "@jiayou/content-schema/study";
import { decodeVocabEvent } from "./events.ts";

type Card = Extract<ReturnType<typeof createReviewCard>, { ok: true }>["value"];
export type VocabProgress = {
  /** Mục từ đang học (đã lưu). Đã bỏ khỏi bộ thì không còn ở đây, thẻ cũ vẫn được giữ trong `cards`. */
  saved: Record<string, { savedAt: string; suspended: boolean }>;
  /** Trạng thái FSRS của từng thẻ đã ôn ít nhất một lần, khóa dạng `senseId:loại`. */
  cards: Record<string, Card>;
  /** Số thẻ mới/ôn đã làm mỗi ngày học. */
  daily: Record<number, { new: number; review: number }>;
  /** Các ngày có hoạt động (mới nhất trước) để dựng lịch và chuỗi ngày. */
  days: number[];
  reviews: number;
  /** Sự kiện chấm gần nhất còn hiệu lực, dùng cho nút "Hoàn tác". */
  lastRate?: { id: string; senseId: string; card: string; at: string };
};

export function emptyVocabProgress(): VocabProgress {
  return { saved: {}, cards: {}, daily: {}, days: [], reviews: 0 };
}

/**
 * Phát lại toàn bộ sự kiện thành trạng thái. Xác định: cùng chuỗi sự kiện cho cùng kết quả.
 * - Chấm hai lần cùng một thẻ khi thẻ chưa đến hạn bị bỏ qua (chống bấm đúp, gửi lại).
 * - Sự kiện `undo` hủy sự kiện chấm được trỏ tới; thẻ quay về đúng trạng thái trước đó.
 */
export function replayVocab(events: readonly StudyEvent[], timezoneOffsetMinutes: number): VocabProgress {
  const decoded = events.flatMap((event) => {
    const action = decodeVocabEvent(event);
    return action ? [{ event, action }] : [];
  }).sort((a, b) => a.event.occurredAt.localeCompare(b.event.occurredAt) || a.event.id.localeCompare(b.event.id));
  const undone = new Set<string>();
  for (const { action } of decoded) if (action.kind === "undo") undone.add(action.target);

  const state = emptyVocabProgress();
  const activity = new Set<number>();
  for (const { event, action } of decoded) {
    const at = new Date(event.occurredAt);
    if (action.kind === "undo") continue;
    if (action.kind === "save") {
      state.saved[action.senseId] ??= { savedAt: event.occurredAt, suspended: false };
    } else if (action.kind === "drop") {
      delete state.saved[action.senseId];
    } else if (action.kind === "hold" || action.kind === "resume") {
      const item = state.saved[action.senseId];
      if (item) item.suspended = action.kind === "hold";
    } else {
      if (undone.has(event.id) || !state.saved[action.senseId]) continue;
      if (action.kind !== "rate") continue;
      const key = cardKey(action.senseId, action.card);
      const current = state.cards[key];
      const isNew = !current;
      if (current && current.due.getTime() > at.getTime()) continue;
      const base = current ?? (() => { const created = createReviewCard(at); return created.ok ? created.value : undefined; })();
      if (!base) continue;
      const result = reviewCard(base, action.rating, at);
      if (!result.ok) continue;
      state.cards[key] = result.value.card;
      state.reviews++;
      const day = studyDayNumber(at, timezoneOffsetMinutes);
      const counts = state.daily[day] ??= { new: 0, review: 0 };
      counts[isNew ? "new" : "review"]++;
      activity.add(day);
      state.lastRate = { id: event.id, senseId: action.senseId, card: action.card, at: event.occurredAt };
    }
  }
  state.days = [...activity].sort((a, b) => b - a);
  return state;
}
