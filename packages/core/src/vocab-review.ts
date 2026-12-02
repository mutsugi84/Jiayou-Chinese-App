import type { Card } from "ts-fsrs";

/** Bảy loại thẻ của một mục từ (kiểu Anki). Mặc định bật `recognize`, `listen`, `cloze`, `collocation`. */
export const cardKinds = ["recognize", "listen", "recall", "cloze", "collocation", "speak", "write"] as const;
export type CardKind = (typeof cardKinds)[number];
export const defaultKinds: readonly CardKind[] = ["recognize", "listen", "cloze", "collocation"];

export const cardKey = (senseId: string, kind: CardKind) => `${senseId}:${kind}`;

export function parseCardKey(key: string): { senseId: string; kind: CardKind } | null {
  const index = key.lastIndexOf(":");
  if (index <= 0) return null;
  const kind = key.slice(index + 1);
  return (cardKinds as readonly string[]).includes(kind) ? { senseId: key.slice(0, index), kind: kind as CardKind } : null;
}

export type SavedSense = { senseId: string; savedAt: string; suspended: boolean };
export type DailyCounts = { new: number; review: number };
export type QueueCard = { senseId: string; kind: CardKind; isNew: boolean; due: Date };
export type QueueOptions = { newLimit: number; reviewLimit: number; today: DailyCounts };
export type QueueResult = {
  queue: QueueCard[];
  /** Số thẻ đến hạn (chưa tính trần). */
  dueTotal: number;
  /** Số thẻ mới đang chờ (chưa tính trần). */
  newTotal: number;
  /** Số thẻ bị hoãn sang ngày khác vì chạm trần hôm nay. */
  deferredReviews: number;
  deferredNew: number;
};

/**
 * Dựng hàng đợi ôn hôm nay. Hàm thuần: cùng đầu vào cho cùng đầu ra.
 * Thẻ ôn đến hạn đi trước (cũ nhất trước), rồi thẻ mới theo thứ tự lưu.
 * "Chôn thẻ anh em": mỗi mục từ chỉ xuất hiện một lần trong một phiên.
 */
export function buildQueue(input: {
  cards: Record<string, { due: Date }>;
  saved: readonly SavedSense[];
  kindsFor: (senseId: string) => readonly CardKind[];
  now: Date;
  options: QueueOptions;
}): QueueResult {
  const { cards, saved, kindsFor, now, options } = input;
  const due: QueueCard[] = [];
  const fresh: QueueCard[] = [];
  const ordered = [...saved].filter((item) => !item.suspended)
    .sort((a, b) => a.savedAt.localeCompare(b.savedAt) || a.senseId.localeCompare(b.senseId));
  for (const item of ordered) {
    const kinds = kindsFor(item.senseId);
    for (const kind of cardKinds) {
      if (!kinds.includes(kind)) continue;
      const card = cards[cardKey(item.senseId, kind)];
      if (!card) fresh.push({ senseId: item.senseId, kind, isNew: true, due: new Date(item.savedAt) });
      else if (card.due.getTime() <= now.getTime()) due.push({ senseId: item.senseId, kind, isNew: false, due: card.due });
    }
  }
  due.sort((a, b) => a.due.getTime() - b.due.getTime() || a.senseId.localeCompare(b.senseId) || a.kind.localeCompare(b.kind));
  const reviewSlots = Math.max(0, options.reviewLimit - options.today.review);
  const newSlots = Math.max(0, options.newLimit - options.today.new);
  const taken = [...due.slice(0, reviewSlots), ...fresh.slice(0, newSlots)];
  const seen = new Set<string>();
  const queue = taken.filter((card) => {
    if (seen.has(card.senseId)) return false;
    seen.add(card.senseId);
    return true;
  });
  return {
    queue, dueTotal: due.length, newTotal: fresh.length,
    deferredReviews: Math.max(0, due.length - reviewSlots), deferredNew: Math.max(0, fresh.length - newSlots),
  };
}

/** Khi thẻ đến hạn nhiều hơn trần hôm nay, giao diện giải thích nhẹ nhàng (không nhắc "bạn bỏ lỡ"). */
export function backlogNote(result: Pick<QueueResult, "dueTotal" | "deferredReviews">): "none" | "split" {
  return result.deferredReviews > 0 && result.dueTotal > 0 ? "split" : "none";
}

/** Ngày học theo múi giờ của người học: số ngày kể từ epoch, dùng để đếm trần mỗi ngày. */
export function studyDayNumber(date: Date, timezoneOffsetMinutes: number): number {
  return Math.floor((date.getTime() - timezoneOffsetMinutes * 60_000) / 86_400_000);
}

export type ReviewCardLike = Pick<Card, "due" | "state" | "reps">;
