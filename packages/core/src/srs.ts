import { createEmptyCard, fsrs, Rating, type Card, type Grade, type RecordLogItem } from "ts-fsrs";

export type SrsError = "invalid_time" | "invalid_card" | "invalid_rating";
export type SrsResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: SrsError };

export const SrsRating = {
  Again: Rating.Again,
  Hard: Rating.Hard,
  Good: Rating.Good,
  Easy: Rating.Easy,
} as const;
export type SrsRating = Grade;

const scheduler = fsrs({ enable_fuzz: false });
const reviewRatings: ReadonlySet<number> = new Set(Object.values(SrsRating));

function validDate(value: unknown): value is Date {
  return value instanceof Date && Number.isFinite(value.getTime());
}

function failure<T>(error: SrsError): SrsResult<T> {
  return { ok: false, error };
}

export function createReviewCard(now: Date): SrsResult<Card> {
  if (!validDate(now)) return failure("invalid_time");
  return { ok: true, value: createEmptyCard(now) };
}

/** Dự báo ngày ôn kế tiếp cho từng nút (Quên/Khó/Nhớ/Dễ) để hiển thị trên giao diện. Không đổi thẻ. */
export function previewIntervals(card: Card, now: Date): SrsResult<Record<Grade, Date>> {
  if (!validDate(now)) return failure("invalid_time");
  if (!card || !validDate(card.due) || !Number.isFinite(card.stability) || !Number.isFinite(card.difficulty)) {
    return failure("invalid_card");
  }
  const log = scheduler.repeat(card, now);
  return {
    ok: true,
    value: {
      [Rating.Again]: log[Rating.Again].card.due,
      [Rating.Hard]: log[Rating.Hard].card.due,
      [Rating.Good]: log[Rating.Good].card.due,
      [Rating.Easy]: log[Rating.Easy].card.due,
    } as Record<Grade, Date>,
  };
}

export function reviewCard(card: Card, rating: Grade, now: Date): SrsResult<RecordLogItem> {
  if (!validDate(now)) return failure("invalid_time");
  if (!card || !validDate(card.due) || !Number.isFinite(card.stability) ||
      !Number.isFinite(card.difficulty)) {
    return failure("invalid_card");
  }
  if (typeof rating !== "number" || !reviewRatings.has(rating)) return failure("invalid_rating");

  return { ok: true, value: scheduler.next(card, now, rating) };
}
